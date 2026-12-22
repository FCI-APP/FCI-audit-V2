/**
 * FCI v2.0 - Gestionnaire Central de Base de Données Haute Capacité (IndexedDB + localStorage)
 * & Archivage Automatique GitHub par Année / Mois (archives/AAAA/MM/)
 * Gestion interrégionale, diffusion ciblée des planifications Siège & Cloisonnement Deux Espaces
 * Direction Contrôle Générale - Division Contrôle Permanent - Barid Al-Maghrib
 */
(function () {
    const LOCAL_DB_KEY = 'fci_v2_database';
    const GITHUB_TOKEN_KEY = 'fci_v2_github_pat';
    const GITHUB_CONFIG_KEY = 'fci_v2_github_config_v2';
    const GITHUB_PROMPT_DISMISSED_KEY = 'fci_v2_github_prompt_dismissed';

    const IDB_NAME = 'FCI_V2_Audit_LargeDB';
    const IDB_VERSION = 1;
    const IDB_STORE = 'kv';
    const IDB_RECORD_KEY = 'fci_v2_database';

    // Seuil de sécurité localStorage (~4 Mo pour éviter QuotaExceededError à 5 Mo)
    const LOCALSTORAGE_SAFE_CHAR_LIMIT = 4000000;
    // Seuil d'auto-partitionnement mensuel GitHub (12 Mo brut -> bien en dessous de la limite GitHub 50/100 Mo)
    const GITHUB_SHARD_MAX_BYTES = 12 * 1024 * 1024;

    const DEFAULT_GITHUB_CONFIG = {
        owner: 'FCI-APP',
        repo: 'FCI-audit-V2-archives',
        branch: 'main',
        archiveFolder: 'archives'
    };

    function getDefaultSchema() {
        return {
            missions: [],
            constatsControle: [],
            constatsEncaisses: [],
            planifications: [],
            campagnesPlanification: [],
            notifications: [],
            lastSync: null
        };
    }

    function normalizeDbObject(parsed) {
        return {
            ...getDefaultSchema(),
            ...(parsed && typeof parsed === 'object' ? parsed : {}),
            missions: Array.isArray(parsed?.missions) ? parsed.missions : [],
            constatsControle: Array.isArray(parsed?.constatsControle) ? parsed.constatsControle : [],
            constatsEncaisses: Array.isArray(parsed?.constatsEncaisses) ? parsed.constatsEncaisses : [],
            planifications: Array.isArray(parsed?.planifications) ? parsed.planifications : [],
            campagnesPlanification: Array.isArray(parsed?.campagnesPlanification) ? parsed.campagnesPlanification : [],
            notifications: Array.isArray(parsed?.notifications) ? parsed.notifications : []
        };
    }

    // =========================================================================
    // MOTEUR HAUTE CAPACITÉ LOCAL : INDEXEDDB + CACHE MÉMOIRE + BROADCAST
    // =========================================================================

    let memoryRawDb = null;
    let storedInIndexedDBOnly = false;
    let idbInstancePromise = null;
    let githubWriteQueue = Promise.resolve();

    let broadcastChannel = null;
    try {
        if (typeof BroadcastChannel !== 'undefined') {
            broadcastChannel = new BroadcastChannel('fci_v2_database_sync');
            broadcastChannel.onmessage = (event) => {
                if (event?.data?.type === 'DB_UPDATED') {
                    hydraterDepuisIndexedDB(true);
                }
            };
        }
    } catch (e) {}

    function openIndexedDB() {
        if (idbInstancePromise) return idbInstancePromise;
        idbInstancePromise = new Promise((resolve) => {
            if (typeof indexedDB === 'undefined') {
                resolve(null);
                return;
            }
            try {
                const req = indexedDB.open(IDB_NAME, IDB_VERSION);
                req.onupgradeneeded = (e) => {
                    const db = e.target.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE);
                    }
                };
                req.onsuccess = (e) => resolve(e.target.result);
                req.onerror = () => resolve(null);
            } catch (e) {
                resolve(null);
            }
        });
        return idbInstancePromise;
    }

    async function idbGet(key) {
        const db = await openIndexedDB();
        if (!db) return null;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readonly');
                const req = tx.objectStore(IDB_STORE).get(key);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch (e) {
                resolve(null);
            }
        });
    }

    async function idbSet(key, value) {
        const db = await openIndexedDB();
        if (!db) return false;
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                tx.objectStore(IDB_STORE).put(value, key);
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) {
                resolve(false);
            }
        });
    }

    function readLocalStorageRaw() {
        try {
            const raw = localStorage.getItem(LOCAL_DB_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.__storedInIndexedDB) {
                storedInIndexedDBOnly = true;
                return null;
            }
            return normalizeDbObject(parsed);
        } catch (e) {
            return null;
        }
    }

    function mergeCollectionArrays(baseArr, incomingArr, keyField) {
        const result = Array.isArray(baseArr) ? baseArr.map(x => ({ ...x })) : [];
        const getKey = (obj) => {
            if (!obj || typeof obj !== 'object') return '';
            if (keyField && obj[keyField]) return String(obj[keyField]);
            return String(obj.idEncaisse || obj.idConstat || obj.idMission || obj.idPlanification || obj.idCampagne || obj.idNotification || obj.id || '');
        };
        (Array.isArray(incomingArr) ? incomingArr : []).forEach(item => {
            if (!item || typeof item !== 'object') return;
            const keyVal = getKey(item);
            const idx = keyVal
                ? result.findIndex(e => getKey(e) === keyVal)
                : -1;
            if (idx === -1) {
                result.push(item);
            } else {
                const existant = result[idx];
                const dOld = String(existant.updatedAt || existant.deletedAt || existant.dateModification || existant.createdAt || '');
                const dNew = String(item.updatedAt || item.deletedAt || item.dateModification || item.createdAt || '');
                if (!dOld || (dNew && dNew >= dOld) || (!dNew && item.supprime && !existant.supprime) || (!dNew && item.isModifie && !existant.isModifie)) {
                    result[idx] = { ...existant, ...item };
                }
            }
        });
        return result;
    }

    function readRawDatabase() {
        if (memoryRawDb) return memoryRawDb;
        const fromLS = readLocalStorageRaw();
        memoryRawDb = fromLS || getDefaultSchema();
        return memoryRawDb;
    }

    function persistRawDatabase(fullDb, notifyTabs = true) {
        const normalized = normalizeDbObject(fullDb);
        normalized.lastSync = normalized.lastSync || new Date().toISOString();
        memoryRawDb = normalized;

        // 1. Écriture principale haute capacité dans IndexedDB (plusieurs centaines de Mo / Go)
        idbSet(IDB_RECORD_KEY, normalized).catch(() => {});

        // 2. Miroir localStorage si la taille reste sous le seuil sûr (< 4 Mo)
        try {
            const serialized = JSON.stringify(normalized);
            if (serialized.length <= LOCALSTORAGE_SAFE_CHAR_LIMIT) {
                localStorage.setItem(LOCAL_DB_KEY, serialized);
                storedInIndexedDBOnly = false;
            } else {
                storedInIndexedDBOnly = true;
                localStorage.setItem(LOCAL_DB_KEY, JSON.stringify({
                    __storedInIndexedDB: true,
                    lastSync: normalized.lastSync,
                    counts: {
                        missions: normalized.missions.length,
                        constatsControle: normalized.constatsControle.length,
                        constatsEncaisses: normalized.constatsEncaisses.length,
                        planifications: normalized.planifications.length,
                        campagnesPlanification: normalized.campagnesPlanification.length,
                        notifications: normalized.notifications.length
                    }
                }));
            }
        } catch (e) {
            // Quota localStorage dépassé -> bascule transparente en mode IndexedDB exclusif sans blocage
            storedInIndexedDBOnly = true;
            try {
                localStorage.setItem(LOCAL_DB_KEY, JSON.stringify({
                    __storedInIndexedDB: true,
                    lastSync: normalized.lastSync
                }));
            } catch (_) {}
        }

        if (notifyTabs && broadcastChannel) {
            try {
                broadcastChannel.postMessage({ type: 'DB_UPDATED', lastSync: normalized.lastSync });
            } catch (e) {}
        }

        return normalized;
    }

    async function hydraterDepuisIndexedDB(forceReplace = false) {
        try {
            const fromIDB = await idbGet(IDB_RECORD_KEY);
            const fromLS = readLocalStorageRaw();

            if (fromIDB && typeof fromIDB === 'object') {
                const idbNorm = normalizeDbObject(fromIDB);
                if (forceReplace || !memoryRawDb) {
                    const lsTs = fromLS ? String(fromLS.lastSync || '') : '';
                    const idbTs = String(idbNorm.lastSync || '');
                    if (!forceReplace && fromLS && lsTs && (!idbTs || lsTs > idbTs)) {
                        memoryRawDb = fromLS;
                        await idbSet(IDB_RECORD_KEY, fromLS);
                    } else {
                        memoryRawDb = idbNorm;
                    }
                } else {
                    const current = memoryRawDb;
                    const idbTs = String(idbNorm.lastSync || '');
                    const curTs = String(current.lastSync || '');
                    if (curTs && (!idbTs || curTs > idbTs)) {
                        memoryRawDb = current;
                        await idbSet(IDB_RECORD_KEY, current);
                    } else if (idbTs && (!curTs || idbTs >= curTs)) {
                        memoryRawDb = idbNorm;
                    } else {
                        memoryRawDb = {
                            missions: mergeCollectionArrays(current.missions, idbNorm.missions, 'idMission'),
                            constatsControle: mergeCollectionArrays(current.constatsControle, idbNorm.constatsControle, 'idConstat'),
                            constatsEncaisses: mergeCollectionArrays(current.constatsEncaisses, idbNorm.constatsEncaisses, 'idEncaisse'),
                            planifications: mergeCollectionArrays(current.planifications, idbNorm.planifications, 'idPlanification'),
                            campagnesPlanification: mergeCollectionArrays(current.campagnesPlanification, idbNorm.campagnesPlanification, 'idCampagne'),
                            notifications: mergeCollectionArrays(current.notifications, idbNorm.notifications, 'idNotification'),
                            lastSync: idbNorm.lastSync || current.lastSync || new Date().toISOString()
                        };
                    }
                }
                window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));
            } else if (fromLS) {
                // Migration transparente initiale localStorage -> IndexedDB
                memoryRawDb = fromLS;
                await idbSet(IDB_RECORD_KEY, fromLS);
            }
        } catch (e) {
            console.warn('[FCI IndexedDB] Hydratation différée ignorée :', e);
        }
        return getDB();
    }

    const readyPromise = hydraterDepuisIndexedDB(false);

    // =========================================================================
    // AUTHENTIFICATION & CLOISONNEMENT DEUX ESPACES (SIÈGE / RÉGIONAL)
    // =========================================================================

    function getCurrentUser() {
        if (window.FCIAuth && typeof window.FCIAuth.getCurrentUser === 'function') {
            return window.FCIAuth.getCurrentUser();
        }
        return null;
    }

    function isSiegeUser(user = getCurrentUser()) {
        if (!user) return false;
        if (window.FCIAuth && typeof window.FCIAuth.isSiege === 'function') {
            return window.FCIAuth.isSiege();
        }
        return String(user.region || '').toUpperCase() === 'SIEGE';
    }

    function tagRecord(record, user = getCurrentUser()) {
        if (!record || typeof record !== 'object') return record;
        if (window.FCIAuth && typeof window.FCIAuth.tagRecordWithSpace === 'function') {
            return window.FCIAuth.tagRecordWithSpace(record, user);
        }
        return record;
    }

    function canAccess(record, user = getCurrentUser()) {
        if (!record || typeof record !== 'object') return false;
        if (window.FCIAuth && typeof window.FCIAuth.canAccessRecord === 'function') {
            return window.FCIAuth.canAccessRecord(record, user);
        }
        return true;
    }

    function canAccessPlan(plan, user = getCurrentUser()) {
        if (!plan || typeof plan !== 'object') return false;
        if (window.FCIAuth && typeof window.FCIAuth.canAccessPlanification === 'function') {
            return window.FCIAuth.canAccessPlanification(plan, user);
        }
        return canAccess(plan, user);
    }

    /**
     * Retourne uniquement les données visibles selon les règles d'accès de l'utilisateur connecté.
     */
    function getDB() {
        const rawDb = readRawDatabase();
        const user = getCurrentUser();
        if (!user) return getDefaultSchema();

        if (window.FCIAuth && typeof window.FCIAuth.filterDatabase === 'function') {
            const filtered = window.FCIAuth.filterDatabase(rawDb, user);
            return {
                ...filtered,
                controles: filtered.constatsControle,
                encaisses: filtered.constatsEncaisses,
                bdd: [...filtered.constatsControle, ...filtered.constatsEncaisses]
            };
        }

        return rawDb;
    }

    function isAdminUser(user = getCurrentUser()) {
        if (!user) return false;
        if (window.FCIAuth && typeof window.FCIAuth.isAdmin === 'function') {
            return window.FCIAuth.isAdmin(user);
        }
        return String(user.role || '').toUpperCase() === 'ADMIN' ||
               String(user.username || '').toLowerCase() === 'admin-siege';
    }

    function isHiddenForUser(record, user = getCurrentUser()) {
        if (!record || !user) return false;
        if (window.FCIAuth && typeof window.FCIAuth.isRecordHiddenForUser === 'function') {
            return window.FCIAuth.isRecordHiddenForUser(record, user);
        }
        return false;
    }

    function canAccessNotif(notif, user = getCurrentUser()) {
        if (!notif || typeof notif !== 'object') return false;
        if (!user) return true;
        if (isHiddenForUser(notif, user)) return false;
        const siege = isSiegeUser(user);
        const dest = String(notif.destinataires || 'SIEGE').toUpperCase().trim();
        if (dest === 'SIEGE') return siege;
        if (dest === 'TOUS') return true;
        if (Array.isArray(notif.destinatairesIds)) {
            const uId = String(user.username || user.identifiant || '').toUpperCase().trim();
            return Boolean(uId) && notif.destinatairesIds.some(id => String(id || '').toUpperCase().trim() === uId);
        }
        return siege;
    }

    let pendingFirestoreWritesPromise = null;

    function trackFirestoreWrite(promise) {
        if (!promise || typeof promise.then !== 'function') return promise;
        const chained = (pendingFirestoreWritesPromise
            ? pendingFirestoreWritesPromise.catch(() => {}).then(() => promise)
            : promise
        ).catch(() => {});
        pendingFirestoreWritesPromise = chained;
        chained.finally(() => {
            if (pendingFirestoreWritesPromise === chained) pendingFirestoreWritesPromise = null;
        });
        return chained;
    }

    function recordFingerprintForDiff(item) {
        if (!item || typeof item !== 'object') return '';
        const clean = {};
        Object.keys(item).sort().forEach(k => {
            if (k === 'masquePar' || k === 'hiddenForUsers' || k === '__fsDocId' || k === 'updatedAt') return;
            clean[k] = item[k];
        });
        try { return JSON.stringify(clean); } catch (e) { return ''; }
    }

    /**
     * Sauvegarde la base dans IndexedDB (+ miroir localStorage) ET synchronise immédiatement
     * vers Google Cloud Firestore tous les ajouts (Archiver / Suivi), modifications (Modifier)
     * et suppressions (Supprimer) afin que tous les comptes autorisés (Admin, Directeur,
     * 5 Chefs de service, contrôleurs de la même région) reçoivent la mise à jour en temps réel.
     */
    function saveDB(updatedScopedDb) {
        const user = getCurrentUser();
        const admin = isAdminUser(user);
        const fullRawDb = readRawDatabase();
        const incoming = (updatedScopedDb && typeof updatedScopedDb === 'object') ? updatedScopedDb : {};
        const nowIso = new Date().toISOString();
        const firestoreUpserts = [];

        const collections = ['missions', 'constatsControle', 'constatsEncaisses', 'planifications'];
        const mergedDb = { ...fullRawDb };

        collections.forEach(colName => {
            if (!Array.isArray(incoming[colName])) return;

            const accessFn = colName === 'planifications' ? canAccessPlan : canAccess;
            const prevList = Array.isArray(fullRawDb[colName]) ? fullRawDb[colName] : [];
            const prevTombstones = prevList.filter(e => e && e.supprime === true);
            const prevActiveInScope = prevList.filter(e => {
                if (!e || e.supprime === true) return false;
                if (!user || admin) return true;
                return !isHiddenForUser(e, user) && accessFn(e, user);
            });
            const prevMap = new Map();
            prevActiveInScope.forEach(e => {
                const rid = getRecordPrimaryId(colName, e);
                if (rid) prevMap.set(rid, e);
            });

            const nextMap = new Map();
            const taggedIncoming = incoming[colName].map(item => {
                let normalizedItem = item;
                if (item && (item.espaceSaisie === 'SIEGE' || item.espaceSaisie === 'REGIONAL')) {
                    if (!item.controleurRegion && item.auteurRegion) {
                        normalizedItem = { ...item, controleurRegion: item.auteurRegion };
                    }
                } else {
                    normalizedItem = tagRecord(item, user);
                }

                const rid = getRecordPrimaryId(colName, normalizedItem);
                if (rid) {
                    const prevItem = prevMap.get(rid);
                    if (!prevItem || recordFingerprintForDiff(prevItem) !== recordFingerprintForDiff(normalizedItem)) {
                        normalizedItem = { ...normalizedItem, updatedAt: nowIso };
                        firestoreUpserts.push({ colName, record: normalizedItem });
                    }
                    nextMap.set(rid, normalizedItem);
                }
                return normalizedItem;
            });

            // Détecter les suppressions explicites (bouton « Supprimer ») dans le périmètre actif
            const newlyDeletedTombstones = [];
            prevMap.forEach((prevItem, rid) => {
                if (!nextMap.has(rid)) {
                    const tombstone = {
                        ...prevItem,
                        supprime: true,
                        deletedAt: nowIso,
                        deletedBy: user ? user.username : 'system',
                        updatedAt: nowIso
                    };
                    newlyDeletedTombstones.push(tombstone);
                    firestoreUpserts.push({ colName, record: tombstone });
                }
            });

            // Fusionner tombstones existants + nouveaux tombstones (en évitant les doublons si ré-inséré)
            const mergedTombstones = prevTombstones.filter(t => {
                const tid = getRecordPrimaryId(colName, t);
                return tid && !nextMap.has(tid);
            }).concat(newlyDeletedTombstones);

            if (!user || admin) {
                mergedDb[colName] = [...taggedIncoming, ...mergedTombstones];
            } else {
                const horsPerimetre = prevList.filter(existing =>
                    existing && existing.supprime !== true && (!accessFn(existing, user) || isHiddenForUser(existing, user))
                );
                mergedDb[colName] = [...horsPerimetre, ...taggedIncoming, ...mergedTombstones];
            }
        });

        // Collections campagnesPlanification (Siège) & notifications (Siège + notifications ciblées contrôleurs) :
        // - Admin : maîtrise totale sur campagnes ; préserve les notifications ciblées hors périmètre
        // - Directeur / Chefs de service : préserve les éléments masqués et les notifications ciblées d'autres comptes
        // - Contrôleur régional : ne peut jamais écraser les campagnes/notifications du Siège
        if (!user || admin) {
            if (Array.isArray(incoming.campagnesPlanification)) {
                mergedDb.campagnesPlanification = incoming.campagnesPlanification;
            }
            if (Array.isArray(incoming.notifications)) {
                if (!user) {
                    mergedDb.notifications = incoming.notifications;
                } else {
                    const incomingIds = new Set(incoming.notifications.map(n => n && n.idNotification).filter(Boolean));
                    const horsPerimetreNotifs = (fullRawDb.notifications || []).filter(existing =>
                        existing && !incomingIds.has(existing.idNotification) && !canAccessNotif(existing, user)
                    );
                    mergedDb.notifications = [...horsPerimetreNotifs, ...incoming.notifications];
                }
            }
        } else if (isSiegeUser(user)) {
            if (Array.isArray(incoming.campagnesPlanification)) {
                const hiddenCamps = (fullRawDb.campagnesPlanification || []).filter(existing => isHiddenForUser(existing, user));
                mergedDb.campagnesPlanification = [...hiddenCamps, ...incoming.campagnesPlanification];
            }
            if (Array.isArray(incoming.notifications)) {
                const incomingIds = new Set(incoming.notifications.map(n => n && n.idNotification).filter(Boolean));
                const horsPerimetreNotifs = (fullRawDb.notifications || []).filter(existing =>
                    existing && !incomingIds.has(existing.idNotification) && !canAccessNotif(existing, user)
                );
                mergedDb.notifications = [...horsPerimetreNotifs, ...incoming.notifications];
            }
        } else {
            mergedDb.campagnesPlanification = Array.isArray(fullRawDb.campagnesPlanification) ? fullRawDb.campagnesPlanification : [];
            mergedDb.notifications = Array.isArray(fullRawDb.notifications) ? fullRawDb.notifications : [];
        }

        mergedDb.lastSync = nowIso;
        persistRawDatabase(mergedDb, true);

        // Synchronisation Cloud Firestore immédiate en arrière-plan pour chaque création, modification, suivi ou suppression
        if (user && firestoreUpserts.length > 0) {
            trackFirestoreWrite(
                Promise.all(
                    firestoreUpserts.map(({ colName, record }) =>
                        pushRecordToFirestore(colName, record).catch(() => {})
                    )
                )
            );
        }

        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));
        return getDB();
    }

    function estItemFV(item) {
        if (!item || typeof item !== 'object') return false;
        const src = String(item.sourceFeuille || item.moduleSource || '').toUpperCase().trim();
        if (src === 'FV') return true;
        const nat = String(item.natureMission || item.typeMission || item.typeControle || '').toUpperCase().trim();
        if (nat.includes('VERIF') || nat.includes('VÉRIF')) return true;
        const idM = String(item.idMission || '').toUpperCase().trim();
        if (idM.startsWith('MIS-ENC')) return true;
        return false;
    }

    function matchScopeForVider(colName, item, scope) {
        const sc = String(scope || 'ALL').toUpperCase().trim();
        if (sc === 'ALL') return true;
        if (sc === 'CONSTATS') {
            return colName === 'missions' || colName === 'constatsControle' || colName === 'constatsEncaisses';
        }
        if (sc === 'FC') {
            if (colName === 'constatsControle') return true;
            if (colName === 'missions') return !estItemFV(item);
            return false;
        }
        if (sc === 'FV') {
            if (colName === 'constatsEncaisses') return true;
            if (colName === 'missions') return estItemFV(item);
            return false;
        }
        if (sc === 'PLANIFICATIONS_ALL') {
            return colName === 'planifications' || colName === 'campagnesPlanification' || colName === 'notifications';
        }
        if (sc === 'PLANIFICATION_FC') {
            if (colName === 'planifications' || colName === 'campagnesPlanification' || colName === 'notifications') {
                return !estItemFV(item);
            }
            return false;
        }
        if (sc === 'NOTIFICATIONS_FC') {
            return colName === 'notifications' && !estItemFV(item);
        }
        if (sc === 'CAMPAGNES_FC') {
            return colName === 'campagnesPlanification' && !estItemFV(item);
        }
        if (sc === 'SUIVI_PLANIF_FC') {
            return colName === 'planifications' && !estItemFV(item);
        }
        if (sc === 'PLANIFICATION_FV') {
            if (colName === 'planifications' || colName === 'campagnesPlanification' || colName === 'notifications') {
                return estItemFV(item);
            }
            return false;
        }
        if (sc === 'NOTIFICATIONS_FV') {
            return colName === 'notifications' && estItemFV(item);
        }
        if (sc === 'CAMPAGNES_FV') {
            return colName === 'campagnesPlanification' && estItemFV(item);
        }
        if (sc === 'SUIVI_PLANIF_FV') {
            return colName === 'planifications' && estItemFV(item);
        }
        return false;
    }

    let pendingHiddenMaskPromise = null;

    function markItemHiddenForUser(item, userKey) {
        if (!item || typeof item !== 'object' || !userKey) return item;
        const key = String(userKey).trim().toLowerCase();
        const existing = Array.isArray(item.masquePar) ? item.masquePar : [];
        if (existing.some(x => String(x || '').trim().toLowerCase() === key)) {
            return item;
        }
        return { ...item, masquePar: [...existing, key] };
    }

    function unmarkItemHiddenForUser(item, userKey) {
        if (!item || typeof item !== 'object' || !userKey) return item;
        const key = String(userKey).trim().toLowerCase();
        let changed = false;
        const next = { ...item };
        if (Array.isArray(next.masquePar) && next.masquePar.some(x => String(x || '').trim().toLowerCase() === key)) {
            next.masquePar = next.masquePar.filter(x => String(x || '').trim().toLowerCase() !== key);
            changed = true;
        }
        if (Array.isArray(next.hiddenForUsers) && next.hiddenForUsers.some(x => String(x || '').trim().toLowerCase() === key)) {
            next.hiddenForUsers = next.hiddenForUsers.filter(x => String(x || '').trim().toLowerCase() !== key);
            changed = true;
        }
        return changed ? next : item;
    }

    /**
     * Vide les données d'un espace selon le profil connecté :
     * - Compte ADMIN (admin-siege) : suppression définitive dans le compte Admin ET dans TOUS les autres comptes (Siège et Régions).
     * - Autres comptes (Directeur, Chefs de service, Contrôleurs) : vidage STRICTEMENT limité au compte connecté (les autres comptes conservent leurs données intactes).
     */
    function viderDonneesEspace(scope = 'ALL', options = {}) {
        const user = getCurrentUser();
        if (!user) return { cleared: false, cancelled: true, isAdmin: false, scope };

        const admin = isAdminUser(user);
        const uName = String(user.username || user.identifiant || '').trim();
        const uKey = uName.toLowerCase();
        const label = options && options.label ? String(options.label) : 'cet espace';

        if (!options || !options.skipConfirm) {
            const msg = admin
                ? `MODE ADMINISTRATEUR (${uName})\n\nVoulez-vous vraiment vider les données de « ${label} » ?\n\nCette action supprimera définitivement ces données dans le compte Administrateur ET dans TOUS les autres comptes (Siège et Régions).`
                : `Compte connecté : ${uName}\n\nVoulez-vous vider les données de « ${label} » dans votre compte uniquement ?\n\nLes données des autres comptes (Administrateur, Directeur, Chefs de service, Contrôleurs) resteront intactes.`;
            if (typeof window.confirm === 'function' && !window.confirm(msg)) {
                return { cleared: false, cancelled: true, isAdmin: admin, scope };
            }
        }

        const fullRawDb = readRawDatabase();
        const allCols = ['missions', 'constatsControle', 'constatsEncaisses', 'planifications', 'campagnesPlanification', 'notifications'];
        const removedByCol = {};
        const hiddenByCol = {};
        let countAffected = 0;

        if (admin) {
            // Administrateur : snapshot de sécurité automatique + suppression globale (Siège + Régions)
            const snapshotBeforeWipe = JSON.parse(JSON.stringify(fullRawDb));
            allCols.forEach(colName => {
                const list = Array.isArray(fullRawDb[colName]) ? fullRawDb[colName] : [];
                const removed = [];
                const kept = [];
                list.forEach(item => {
                    if (matchScopeForVider(colName, item, scope)) {
                        removed.push(item);
                    } else {
                        kept.push(item);
                    }
                });
                if (removed.length > 0) removedByCol[colName] = removed;
                countAffected += removed.length;
                fullRawDb[colName] = kept;
            });

            if (typeof syncAdminWipeToFirestore === 'function') {
                trackFirestoreWrite(
                    syncAdminWipeToFirestore(removedByCol, label, snapshotBeforeWipe, scope).catch(() => {})
                );
            }

            const sc = String(scope || 'ALL').toUpperCase();
            if (sc === 'ALL' || sc === 'PLANIFICATION_FC' || sc === 'PLANIFICATIONS_ALL' || sc === 'SUIVI_PLANIF_FC') {
                try {
                    localStorage.removeItem('fci_planification_pc');
                    localStorage.removeItem('fci_planification_active');
                    localStorage.removeItem('fci_selected_points');
                } catch (e) {}
            }
            if (sc === 'ALL' || sc === 'FC') {
                try {
                    localStorage.removeItem('fci_planification_active');
                    localStorage.removeItem('fci_selected_points');
                    localStorage.removeItem('fci_current_mission');
                } catch (e) {}
            }
        } else {
            // Compte non-admin (Directeur, Chef de service, Contrôleur) : vidage strictement isolé au compte connecté (fci_user_hidden)
            allCols.forEach(colName => {
                const list = Array.isArray(fullRawDb[colName]) ? fullRawDb[colName] : [];
                const newlyHiddenIds = [];
                fullRawDb[colName] = list.map(item => {
                    if (!matchScopeForVider(colName, item, scope)) return item;
                    let visiblePourCompte = false;
                    if (colName === 'planifications') {
                        visiblePourCompte = canAccessPlan(item, user);
                    } else if (colName === 'campagnesPlanification') {
                        visiblePourCompte = isSiegeUser(user) && !isHiddenForUser(item, user);
                    } else if (colName === 'notifications') {
                        visiblePourCompte = canAccessNotif(item, user);
                    } else {
                        visiblePourCompte = canAccess(item, user);
                    }
                    if (!visiblePourCompte) return item;
                    countAffected++;
                    const recId = getRecordPrimaryId(colName, item);
                    if (recId) newlyHiddenIds.push(recId);
                    return markItemHiddenForUser(item, uKey);
                });
                if (newlyHiddenIds.length > 0) hiddenByCol[colName] = newlyHiddenIds;
            });

            if (countAffected > 0 && typeof syncUserHiddenMaskToFirestore === 'function') {
                const p = syncUserHiddenMaskToFirestore(user, hiddenByCol).catch(() => {});
                pendingHiddenMaskPromise = p;
                p.finally(() => {
                    if (pendingHiddenMaskPromise === p) pendingHiddenMaskPromise = null;
                });
            }
        }

        fullRawDb.lastSync = new Date().toISOString();
        persistRawDatabase(fullRawDb, true);
        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));

        return { cleared: true, cancelled: false, isAdmin: admin, scope, countAffected };
    }

    function viderBDD() {
        viderDonneesEspace('ALL', { skipConfirm: true });
        return getDB();
    }

    // =========================================================================
    // CONFIGURATION GITHUB (DÉPÔT, BRANCHE, DOSSIER ARCHIVES & TOKEN)
    // =========================================================================

    function getGitHubConfig() {
        try {
            const raw = localStorage.getItem(GITHUB_CONFIG_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    return {
                        owner: String(parsed.owner || DEFAULT_GITHUB_CONFIG.owner).trim(),
                        repo: String(parsed.repo || DEFAULT_GITHUB_CONFIG.repo).trim(),
                        branch: String(parsed.branch || DEFAULT_GITHUB_CONFIG.branch).trim(),
                        archiveFolder: String(parsed.archiveFolder || DEFAULT_GITHUB_CONFIG.archiveFolder).replace(/^\/+|\/+$/g, '') || 'archives'
                    };
                }
            }
        } catch (e) {}
        return { ...DEFAULT_GITHUB_CONFIG };
    }

    function setGitHubConfig(cfg = {}) {
        const current = getGitHubConfig();
        const next = {
            owner: String(cfg.owner || current.owner).trim(),
            repo: String(cfg.repo || current.repo).trim(),
            branch: String(cfg.branch || current.branch).trim(),
            archiveFolder: String(cfg.archiveFolder || current.archiveFolder).replace(/^\/+|\/+$/g, '') || 'archives'
        };
        localStorage.setItem(GITHUB_CONFIG_KEY, JSON.stringify(next));
        return next;
    }

    function configurerStockageGitHub() {
        const cfg = getGitHubConfig();
        const repoActuel = `${cfg.owner}/${cfg.repo}`;
        const saisieRepo = prompt(
            "Configuration de l'espace d'archivage GitHub (Multi-années / Haute capacité)\n\n" +
            "Dépôt cible au format proprietaire/depot :\n" +
            "• Par défaut (recommandé, privé) : FCI-APP/FCI-audit-V2-archives\n" +
            "• Dépôt applicatif : FCI-APP/FCI-audit",
            repoActuel
        );
        if (saisieRepo === null) return cfg;

        const cleanRepo = saisieRepo.trim();
        let owner = cfg.owner;
        let repo = cfg.repo;
        if (cleanRepo.includes('/')) {
            const parts = cleanRepo.split('/').map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
                owner = parts[0];
                repo = parts[1];
            }
        }

        const saisieBranche = prompt(
            `Branche GitHub pour les archives (${owner}/${repo}) :\n` +
            "• Par défaut : main",
            cfg.branch
        );
        if (saisieBranche === null) return setGitHubConfig({ owner, repo });

        const branch = saisieBranche.trim() || 'main';
        const updated = setGitHubConfig({ owner, repo, branch, archiveFolder: 'archives' });
        return updated;
    }

    function getGitHubToken() {
        try {
            return String(localStorage.getItem(GITHUB_TOKEN_KEY) || '').trim();
        } catch (e) {
            return '';
        }
    }

    function setGitHubToken(token) {
        const clean = String(token || '').trim();
        if (clean) {
            localStorage.setItem(GITHUB_TOKEN_KEY, clean);
            try { sessionStorage.removeItem(GITHUB_PROMPT_DISMISSED_KEY); } catch (e) {}
            setTimeout(() => { viderFileAttenteGitHub().catch(() => {}); }, 100);
        }
        return clean;
    }

    function configurerGitHubToken() {
        const cfg = getGitHubConfig();
        const actuel = getGitHubToken();
        const saisie = prompt(
            `Configuration Archivage GitHub (${cfg.owner}/${cfg.repo} — dossier ${cfg.archiveFolder}/AAAA/MM/)\n` +
            "Veuillez coller votre Fine-grained Personal Access Token (droits Contents : Read & Write) :",
            actuel
        );
        if (saisie !== null && saisie.trim() !== '') {
            return setGitHubToken(saisie.trim());
        }
        if (saisie === null) {
            try { sessionStorage.setItem(GITHUB_PROMPT_DISMISSED_KEY, '1'); } catch (e) {}
        }
        return actuel;
    }

    function obtenirTokenPourSyncAuto() {
        let token = getGitHubToken();
        if (token) return token;
        let dismissed = false;
        try { dismissed = sessionStorage.getItem(GITHUB_PROMPT_DISMISSED_KEY) === '1'; } catch (e) {}
        if (!dismissed && typeof prompt === 'function') {
            token = configurerGitHubToken();
        }
        return token;
    }

    // =========================================================================
    // UTILITAIRES UTF-8 / BASE64 / EXTRACTION ANNÉE-MOIS (AAAA/MM)
    // =========================================================================

    function encodeBase64UTF8(str) {
        const bytes = new TextEncoder().encode(str);
        const chunkSize = 0x8000;
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i += chunkSize) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
        }
        return btoa(binary);
    }

    function decodeBase64UTF8(base64) {
        const binary = atob(String(base64 || '').replace(/\s/g, ''));
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
    }

    function extraireAnneeMois(itemOrArray) {
        const cible = Array.isArray(itemOrArray) ? itemOrArray[0] : itemOrArray;
        const candidats = [];
        if (cible && typeof cible === 'object') {
            candidats.push(
                cible.date,
                cible.dateControle,
                cible.dateVerification,
                cible.datePrevue,
                cible.dateDebut,
                cible.dateArchivage,
                cible.createdAt
            );
        } else if (typeof itemOrArray === 'string') {
            candidats.push(itemOrArray);
        }

        for (const raw of candidats) {
            let str = String(raw || '').trim();
            if (!str) continue;
            if (str.includes('T')) str = str.split('T')[0];

            // Format jj/mm/aaaa
            if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
                const [, m, y] = str.split('/');
                const mois = m.padStart(2, '0');
                if (Number(mois) >= 1 && Number(mois) <= 12) {
                    return { annee: y, mois, dossier: `${y}/${mois}`, tag: `${y}-${mois}` };
                }
            }
            // Format aaaa-mm-jj ou aaaa-mm
            if (/^\d{4}-\d{1,2}(-\d{1,2})?$/.test(str)) {
                const [y, m] = str.split('-');
                const mois = m.padStart(2, '0');
                if (Number(mois) >= 1 && Number(mois) <= 12) {
                    return { annee: y, mois, dossier: `${y}/${mois}`, tag: `${y}-${mois}` };
                }
            }
        }

        const now = new Date();
        const annee = String(now.getFullYear());
        const mois = String(now.getMonth() + 1).padStart(2, '0');
        return { annee, mois, dossier: `${annee}/${mois}`, tag: `${annee}-${mois}` };
    }

    // =========================================================================
    // MOTEUR API REST GITHUB (ARCHIVAGE CONSOLIDÉ PAR ANNÉE/MOIS + SHARDING)
    // =========================================================================

    function buildGitHubHeaders(token, withJsonContent = false) {
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28'
        };
        if (withJsonContent) {
            headers['Content-Type'] = 'application/json';
        }
        return headers;
    }

    /**
     * Lit un fichier JSON sur GitHub quelle que soit sa taille (<= 1 Mo via Contents API,
     * > 1 Mo jusqu'à 100 Mo via Git Blobs API).
     */
    async function lireFichierGitHub(cfg, token, cheminGitHub, knownSha = '') {
        const headers = buildGitHubHeaders(token, false);
        const contentsUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${cheminGitHub}?ref=${encodeURIComponent(cfg.branch)}`;

        if (knownSha) {
            const blobUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/git/blobs/${knownSha}`;
            const blobRes = await fetch(blobUrl, { headers });
            if (blobRes.ok) {
                const blobData = await blobRes.json();
                const texte = blobData.encoding === 'base64'
                    ? decodeBase64UTF8(blobData.content || '')
                    : String(blobData.content || '');
                return { exists: true, sha: knownSha, json: texte ? JSON.parse(texte) : null };
            }
        }

        const res = await fetch(contentsUrl, { headers });
        if (res.status === 404) {
            return { exists: false, sha: null, json: null };
        }

        if (res.ok) {
            const fileData = await res.json();
            if (fileData.content) {
                const texte = decodeBase64UTF8(fileData.content);
                return { exists: true, sha: fileData.sha, json: texte ? JSON.parse(texte) : null };
            }
            if (fileData.sha) {
                const blobUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/git/blobs/${fileData.sha}`;
                const blobRes = await fetch(blobUrl, { headers });
                if (blobRes.ok) {
                    const blobData = await blobRes.json();
                    const texte = blobData.encoding === 'base64'
                        ? decodeBase64UTF8(blobData.content || '')
                        : String(blobData.content || '');
                    return { exists: true, sha: fileData.sha, json: texte ? JSON.parse(texte) : null };
                }
            }
            return { exists: true, sha: fileData.sha || null, json: null };
        }

        // Si HTTP 403 too_large (> 1 Mo sur Contents API), récupérer le SHA depuis le dossier parent
        if (res.status === 403) {
            const parentDir = cheminGitHub.split('/').slice(0, -1).join('/');
            const fileName = cheminGitHub.split('/').pop();
            const dirUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${parentDir}?ref=${encodeURIComponent(cfg.branch)}`;
            const dirRes = await fetch(dirUrl, { headers });
            if (dirRes.ok) {
                const entries = await dirRes.json();
                const entry = Array.isArray(entries) ? entries.find(e => e.name === fileName) : null;
                if (entry && entry.sha) {
                    return lireFichierGitHub(cfg, token, cheminGitHub, entry.sha);
                }
            }
        }

        const errData = await res.json().catch(() => ({}));
        throw new Error(`HTTP ${res.status} : ${errData.message || 'Lecture impossible'}`);
    }

    function cheminFichierMensuel(cfg, typeFiche, infoPeriode, partie = 1) {
        const suffixePartie = partie > 1 ? `_part${partie}` : '';
        return `${cfg.archiveFolder}/${infoPeriode.dossier}/${typeFiche}_${infoPeriode.tag}${suffixePartie}.json`;
    }

    function compterEnregistrementsArchive(typeFiche, donnees) {
        if (typeFiche === 'PLAN' && donnees && !Array.isArray(donnees)) {
            return (donnees.missions?.length || 0) +
                   (donnees.planifications?.length || 0) +
                   (donnees.campagnesPlanification?.length || 0) +
                   (donnees.notifications?.length || 0);
        }
        return Array.isArray(donnees) ? donnees.length : (donnees ? 1 : 0);
    }

    function fusionnerDonneesArchive(typeFiche, existant, entrant) {
        if (typeFiche === 'FC') {
            const baseArr = Array.isArray(existant) ? existant : (existant ? [existant] : []);
            const incArr = Array.isArray(entrant) ? entrant : (entrant ? [entrant] : []);
            return mergeCollectionArrays(baseArr, incArr, 'idConstat');
        }
        if (typeFiche === 'FV') {
            const baseArr = Array.isArray(existant) ? existant : (existant ? [existant] : []);
            const incArr = Array.isArray(entrant) ? entrant : (entrant ? [entrant] : []);
            return mergeCollectionArrays(baseArr, incArr, 'idEncaisse');
        }
        if (typeFiche === 'HISTORIQUE' || typeFiche === 'HISTORIQUE_FC' || typeFiche === 'HISTORIQUE_FV') {
            const baseArr = Array.isArray(existant) ? existant : (existant ? [existant] : []);
            const incArr = Array.isArray(entrant) ? entrant : (entrant ? [entrant] : []);
            return mergeCollectionArrays(baseArr, incArr, 'id');
        }
        // PLAN : missions + planifications + campagnesPlanification + notifications regroupées proprement
        const isPlanContainer = (obj) => obj && !Array.isArray(obj) && (
            Array.isArray(obj.missions) ||
            Array.isArray(obj.planifications) ||
            Array.isArray(obj.campagnesPlanification) ||
            Array.isArray(obj.notifications)
        );
        const baseObj = isPlanContainer(existant)
            ? existant
            : {
                missions: existant && existant.idMission ? [existant] : [],
                planifications: existant && existant.idPlanification ? [existant] : [],
                campagnesPlanification: existant && existant.idCampagne ? [existant] : [],
                notifications: existant && existant.idNotification ? [existant] : []
            };
        const incObj = isPlanContainer(entrant)
            ? entrant
            : {
                missions: entrant && entrant.idMission ? [entrant] : [],
                planifications: entrant && entrant.idPlanification ? [entrant] : [],
                campagnesPlanification: entrant && entrant.idCampagne ? [entrant] : [],
                notifications: entrant && entrant.idNotification ? [entrant] : []
            };
        return {
            missions: mergeCollectionArrays(baseObj.missions || [], incObj.missions || [], 'idMission'),
            planifications: mergeCollectionArrays(baseObj.planifications || [], incObj.planifications || [], 'idPlanification'),
            campagnesPlanification: mergeCollectionArrays(baseObj.campagnesPlanification || [], incObj.campagnesPlanification || [], 'idCampagne'),
            notifications: mergeCollectionArrays(baseObj.notifications || [], incObj.notifications || [], 'idNotification')
        };
    }

    /**
     * Archive un lot de données dans le dossier mensuel archives/AAAA/MM/{TYPE}_AAAA-MM.json
     * avec fusion sans écrasement, gestion des conflits HTTP 409/422 et auto-partitionnement (> 12 Mo).
     */
    async function upsertMensuelGitHub(typeFiche, infoPeriode, donneesEntrantes, commitContext = '', tokenForce = '') {
        const token = tokenForce || obtenirTokenPourSyncAuto();
        if (!token) {
            return { success: false, reason: 'NO_TOKEN', message: 'Token GitHub non configuré.' };
        }

        const cfg = getGitHubConfig();
        const headers = buildGitHubHeaders(token, true);
        let partie = 1;

        while (partie <= 25) {
            const cheminGitHub = cheminFichierMensuel(cfg, typeFiche, infoPeriode, partie);
            const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${cheminGitHub}`;

            for (let tentative = 1; tentative <= 4; tentative++) {
                try {
                    const lecture = await lireFichierGitHub(cfg, token, cheminGitHub);
                    const existantDonnees = lecture.json && lecture.json.donnees !== undefined ? lecture.json.donnees : null;
                    const fusionne = fusionnerDonneesArchive(typeFiche, existantDonnees, donneesEntrantes);

                    const enveloppe = {
                        application: "Fiche de contrôle intelligente (FCI) v1.0 © 2026 - 2027",
                        organisme: "Barid Al-Maghrib - Direction Contrôle Générale",
                        formatVersion: "2.0-monthly",
                        typeArchive: typeFiche,
                        periode: infoPeriode.tag,
                        partie,
                        dateArchivage: new Date().toISOString(),
                        nbEnregistrements: compterEnregistrementsArchive(typeFiche, fusionne),
                        donnees: fusionne
                    };

                    const jsonText = (() => {
                        const { donnees, ...metaOnly } = enveloppe;
                        const metaStr = JSON.stringify(metaOnly, null, 2).slice(0, -1).trimEnd();
                        if (Array.isArray(donnees)) {
                            const lines = donnees.map(d => '    ' + JSON.stringify(d));
                            return `${metaStr},\n  "donnees": [\n${lines.join(',\n')}\n  ]\n}\n`;
                        }
                        if (donnees && typeof donnees === 'object') {
                            const sections = Object.keys(donnees).map(k => {
                                const arr = Array.isArray(donnees[k]) ? donnees[k] : [];
                                const lines = arr.map(d => '      ' + JSON.stringify(d));
                                return `    "${k}": [\n${lines.join(',\n')}\n    ]`;
                            });
                            return `${metaStr},\n  "donnees": {\n${sections.join(',\n')}\n  }\n}\n`;
                        }
                        return JSON.stringify(enveloppe);
                    })();

                    // Si le fichier mensuel existant + nouvelles données dépasse 12 Mo, passer au volume suivant (_part2, _part3...)
                    if (lecture.exists && jsonText.length > GITHUB_SHARD_MAX_BYTES) {
                        partie++;
                        break;
                    }

                    const bodyPayload = {
                        message: `[FCI Archive ${infoPeriode.dossier}] ${typeFiche}${commitContext ? ' - ' + commitContext : ''} (${enveloppe.nbEnregistrements} élément(s))`,
                        content: encodeBase64UTF8(jsonText),
                        branch: cfg.branch
                    };
                    if (lecture.sha) {
                        bodyPayload.sha = lecture.sha;
                    }

                    const putRes = await fetch(apiUrl, {
                        method: 'PUT',
                        headers,
                        body: JSON.stringify(bodyPayload)
                    });

                    if (putRes.status === 409 || putRes.status === 422) {
                        // Conflit SHA concurrent : nouvel essai avec lecture fraîche
                        await new Promise(r => setTimeout(r, 250 * tentative));
                        continue;
                    }

                    if (!putRes.ok) {
                        const err = await putRes.json().catch(() => ({}));
                        throw new Error(`HTTP ${putRes.status} : ${err.message || 'Échec PUT GitHub'}`);
                    }

                    const result = await putRes.json();
                    console.info(`[FCI GitHub] Archivé : ${cheminGitHub} (${enveloppe.nbEnregistrements} enregistrements)`);

                    // Générer en parallèle un fichier lisible .md (puce + point + retour à la ligne par date, sans virgules) pour les historiques FC / FV
                    if ((typeFiche === 'HISTORIQUE_FC' || typeFiche === 'HISTORIQUE_FV' || typeFiche === 'HISTORIQUE') && Array.isArray(enveloppe.donnees)) {
                        try {
                            const mdPath = cheminGitHub.replace(/\.json$/i, '.md');
                            const titre = typeFiche === 'HISTORIQUE_FC' ? 'Historique FC' : (typeFiche === 'HISTORIQUE_FV' ? 'Historique FV' : 'Historique');
                            const fmtDate = (iso) => {
                                try {
                                    const d = new Date(iso);
                                    return isNaN(d.getTime()) ? String(iso || '') : d.toLocaleString('fr-FR', { timeZone: 'Africa/Casablanca' });
                                } catch (e) { return String(iso || ''); }
                            };
                            const mdLines = enveloppe.donnees.map(d => {
                                const dt = fmtDate(d.date);
                                const regSite = [d.regionConcernee || d.region, d.centreConcerne || d.site].filter(Boolean).join(' / ') || '--';
                                const usr = [d.auteur || d.utilisateur, d.fonctionPar || d.auteurRole].filter(Boolean).join(' - ');
                                const det = d.details || d.pc || '';
                                return `- ${dt} — ${d.action || 'Action'} — ${regSite} — ${usr}${det ? ' : ' + det : ''}.`;
                            });
                            const mdContent = `# ${titre} — ${infoPeriode.tag} (FCI V2)\n\n${mdLines.join('\n')}\n`;
                            const mdLecture = await lireFichierGitHub(cfg, token, mdPath).catch(() => ({ exists: false, sha: null }));
                            const mdBody = {
                                message: `[FCI ${titre} ${infoPeriode.dossier}] Mise à jour lisible (${mdLines.length} date(s))`,
                                content: encodeBase64UTF8(mdContent),
                                branch: cfg.branch
                            };
                            if (mdLecture && mdLecture.sha) mdBody.sha = mdLecture.sha;
                            await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${mdPath}`, {
                                method: 'PUT',
                                headers,
                                body: JSON.stringify(mdBody)
                            }).catch(() => {});
                        } catch (mdErr) {}
                    }

                    return {
                        success: true,
                        path: cheminGitHub,
                        url: result?.content?.html_url || '',
                        count: enveloppe.nbEnregistrements
                    };
                } catch (error) {
                    if (tentative === 4) {
                        console.error(`[FCI GitHub] Erreur d'archivage (${cheminGitHub}) :`, error);
                        return { success: false, path: cheminGitHub, error: error.message };
                    }
                    await new Promise(r => setTimeout(r, 250 * tentative));
                }
            }
        }

        return { success: false, error: 'Nombre maximal de partitions mensuelles atteint.' };
    }

    function enfilerEcritureGitHub(taskFn) {
        const next = githubWriteQueue.then(taskFn, taskFn);
        githubWriteQueue = next.catch(() => {});
        return next;
    }

    async function archiverSurGitHub(typeFiche, entite, identifiant, donnees) {
        const typeNorm = String(typeFiche || 'FC').toUpperCase();

        if (typeNorm === 'PLAN') {
            const info = extraireAnneeMois(donnees);
            const payload = (donnees && (donnees.missions || donnees.planifications || donnees.campagnesPlanification || donnees.notifications))
                ? donnees
                : (donnees?.idCampagne
                    ? { campagnesPlanification: [donnees] }
                    : (donnees?.idNotification
                        ? { notifications: [donnees] }
                        : (donnees?.idPlanification ? { planifications: [donnees] } : { missions: [donnees] })));
            const res = await enfilerEcritureGitHub(() =>
                upsertMensuelGitHub('PLAN', info, payload, entite || identifiant || '')
            );
            return { ...res, paths: res.path ? [res.path] : [] };
        }

        const items = Array.isArray(donnees) ? donnees : (donnees ? [donnees] : []);
        if (items.length === 0) return { success: true, paths: [] };

        // Regrouper automatiquement par sous-dossier AAAA/MM selon la date de chaque constat
        const parPeriode = new Map();
        items.forEach(item => {
            const info = extraireAnneeMois(item);
            if (!parPeriode.has(info.dossier)) {
                parPeriode.set(info.dossier, { info, items: [] });
            }
            parPeriode.get(info.dossier).items.push(item);
        });

        const paths = [];
        let lastError = '';
        for (const { info, items: lot } of parPeriode.values()) {
            const res = await enfilerEcritureGitHub(() =>
                upsertMensuelGitHub(typeNorm, info, lot, entite || identifiant || '')
            );
            if (res.success && res.path) {
                paths.push(res.path);
            } else if (res.reason === 'NO_TOKEN') {
                return res;
            } else {
                lastError = res.error || 'Erreur inconnue';
            }
        }

        return {
            success: paths.length > 0 && !lastError,
            path: paths[0] || '',
            paths,
            error: lastError || undefined
        };
    }

    const LOCAL_ARCHIVES_V2_KEY = 'fci_v2_archives_local';

    function enregistrerArchiveLocaleV2(typeFiche, entite, identifiant, donnees) {
        try {
            const typeNorm = String(typeFiche || 'FC').toUpperCase();
            const cfg = getGitHubConfig();
            const items = Array.isArray(donnees) ? donnees : (donnees ? [donnees] : []);
            if (items.length === 0) return { success: true, paths: [] };

            let store = {};
            try {
                const raw = localStorage.getItem(LOCAL_ARCHIVES_V2_KEY);
                store = raw ? JSON.parse(raw) : {};
                if (!store || typeof store !== 'object') store = {};
            } catch (e) { store = {}; }

            const paths = [];
            if (typeNorm === 'PLAN') {
                const info = extraireAnneeMois(donnees);
                const chemin = cheminFichierMensuel(cfg, 'PLAN', info, 1);
                const existant = store[chemin] && store[chemin].donnees ? store[chemin].donnees : null;
                const fusionne = fusionnerDonneesArchive('PLAN', existant, donnees);
                store[chemin] = {
                    application: 'FCI V2 — Dossier Archive V2',
                    typeArchive: 'PLAN',
                    periode: info.tag,
                    dateArchivage: new Date().toISOString(),
                    nbEnregistrements: compterEnregistrementsArchive('PLAN', fusionne),
                    donnees: fusionne
                };
                paths.push(chemin);
            } else {
                const parPeriode = new Map();
                items.forEach(item => {
                    const info = extraireAnneeMois(item);
                    if (!parPeriode.has(info.dossier)) parPeriode.set(info.dossier, { info, items: [] });
                    parPeriode.get(info.dossier).items.push(item);
                });
                for (const { info, items: lot } of parPeriode.values()) {
                    const chemin = cheminFichierMensuel(cfg, typeNorm, info, 1);
                    const existant = store[chemin] && store[chemin].donnees ? store[chemin].donnees : null;
                    const fusionne = fusionnerDonneesArchive(typeNorm, existant, lot);
                    store[chemin] = {
                        application: 'FCI V2 — Dossier Archive V2',
                        typeArchive: typeNorm,
                        periode: info.tag,
                        entite: entite || identifiant || '',
                        dateArchivage: new Date().toISOString(),
                        nbEnregistrements: compterEnregistrementsArchive(typeNorm, fusionne),
                        donnees: fusionne
                    };
                    paths.push(chemin);
                }
            }

            try {
                localStorage.setItem(LOCAL_ARCHIVES_V2_KEY, JSON.stringify(store));
            } catch (quotaErr) {
                console.warn('[FCI Archive V2 locale] Espace localStorage saturé :', quotaErr);
            }
            return { success: true, path: paths[0] || '', paths, localOnly: true };
        } catch (e) {
            return { success: false, error: e.message || String(e), paths: [] };
        }
    }

    const PENDING_GITHUB_QUEUE_KEY = 'fci_v2_archives_pending_github';

    function ajouterFileAttenteGitHub(typeFiche, entite, identifiant, donnees) {
        try {
            const raw = localStorage.getItem(PENDING_GITHUB_QUEUE_KEY);
            const q = raw ? JSON.parse(raw) : [];
            const arr = Array.isArray(q) ? q : [];
            arr.push({
                typeFiche: String(typeFiche || 'FC').toUpperCase(),
                entite: entite || '',
                identifiant: identifiant || '',
                donnees,
                queuedAt: new Date().toISOString()
            });
            localStorage.setItem(PENDING_GITHUB_QUEUE_KEY, JSON.stringify(arr.slice(-50)));
        } catch (e) {}
    }

    async function viderFileAttenteGitHub() {
        const token = getGitHubToken();
        if (!token) return { success: false, reason: 'NO_TOKEN', flushed: 0 };
        let arr = [];
        try {
            const raw = localStorage.getItem(PENDING_GITHUB_QUEUE_KEY);
            arr = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(arr) || arr.length === 0) return { success: true, flushed: 0 };
        } catch (e) {
            return { success: false, flushed: 0 };
        }
        const remaining = [];
        let flushed = 0;
        for (const item of arr) {
            const res = await archiverSurGitHub(item.typeFiche, item.entite, item.identifiant, item.donnees).catch(() => ({ success: false }));
            if (res && res.success) {
                flushed++;
            } else {
                remaining.push(item);
            }
        }
        try {
            if (remaining.length > 0) localStorage.setItem(PENDING_GITHUB_QUEUE_KEY, JSON.stringify(remaining));
            else localStorage.removeItem(PENDING_GITHUB_QUEUE_KEY);
        } catch (e) {}
        return { success: remaining.length === 0, flushed, remaining: remaining.length };
    }

    async function archiverEnParalleleV2(typeFiche, entite, identifiant, donnees) {
        const localRes = enregistrerArchiveLocaleV2(typeFiche, entite, identifiant, donnees);
        let githubRes = null;
        const token = obtenirTokenPourSyncAuto();
        if (token) {
            githubRes = await archiverSurGitHub(typeFiche, entite, identifiant, donnees).catch(err => ({
                success: false,
                error: err && err.message ? err.message : String(err)
            }));
            if (githubRes && githubRes.success) {
                viderFileAttenteGitHub().catch(() => {});
            } else {
                ajouterFileAttenteGitHub(typeFiche, entite, identifiant, donnees);
            }
        } else {
            ajouterFileAttenteGitHub(typeFiche, entite, identifiant, donnees);
            githubRes = { success: false, reason: 'NO_TOKEN', error: 'Token GitHub non configuré sur ce navigateur.' };
        }
        return {
            success: Boolean(localRes.success || (githubRes && githubRes.success)),
            localArchive: localRes,
            githubArchive: githubRes,
            path: (githubRes && githubRes.path) || localRes.path || '',
            paths: (githubRes && Array.isArray(githubRes.paths) && githubRes.paths.length > 0) ? githubRes.paths : (localRes.paths || [])
        };
    }

    /**
     * Supprime des identifiants donnés dans le fichier mensuel GitHub correspondant
     * afin d'éviter qu'un élément supprimé ne réapparaisse lors d'une restauration.
     */
    async function supprimerDeArchiveGitHub(typeFiche, idsASupprimer = [], dateRef = '') {
        const token = getGitHubToken();
        if (!token) return { success: false, reason: 'NO_TOKEN' };

        const idsSet = new Set((Array.isArray(idsASupprimer) ? idsASupprimer : [idsASupprimer]).filter(Boolean));
        if (idsSet.size === 0) return { success: true, removed: 0 };

        const typeNorm = String(typeFiche || '').toUpperCase();
        const cfg = getGitHubConfig();
        const headers = buildGitHubHeaders(token, true);

        return enfilerEcritureGitHub(async () => {
            try {
                const info = extraireAnneeMois(dateRef);
                const fichiers = await listerArchivesGitHub({ annee: info.annee, mois: info.mois });
                const cibles = fichiers.filter(f => f.name.startsWith(`${typeNorm}_${info.tag}`));

                let totalRemoved = 0;
                for (const fichier of cibles) {
                    const lecture = await lireFichierGitHub(cfg, token, fichier.path, fichier.sha);
                    if (!lecture.exists || !lecture.json || lecture.json.donnees === undefined) continue;

                    let modifie = false;
                    let donneesMaj = lecture.json.donnees;

                    if (typeNorm === 'FC' && Array.isArray(donneesMaj)) {
                        const avant = donneesMaj.length;
                        donneesMaj = donneesMaj.filter(x => !idsSet.has(x.idConstat));
                        totalRemoved += (avant - donneesMaj.length);
                        modifie = donneesMaj.length !== avant;
                    } else if (typeNorm === 'FV' && Array.isArray(donneesMaj)) {
                        const avant = donneesMaj.length;
                        donneesMaj = donneesMaj.filter(x => !idsSet.has(x.idEncaisse));
                        totalRemoved += (avant - donneesMaj.length);
                        modifie = donneesMaj.length !== avant;
                    } else if (typeNorm === 'PLAN' && donneesMaj && !Array.isArray(donneesMaj)) {
                        const mAvant = (donneesMaj.missions || []).length;
                        const pAvant = (donneesMaj.planifications || []).length;
                        donneesMaj = {
                            missions: (donneesMaj.missions || []).filter(m => !idsSet.has(m.idMission)),
                            planifications: (donneesMaj.planifications || []).filter(p => !idsSet.has(p.idPlanification))
                        };
                        const diff = (mAvant - donneesMaj.missions.length) + (pAvant - donneesMaj.planifications.length);
                        totalRemoved += diff;
                        modifie = diff > 0;
                    }

                    if (modifie) {
                        const enveloppe = {
                            ...lecture.json,
                            dateArchivage: new Date().toISOString(),
                            nbEnregistrements: compterEnregistrementsArchive(typeNorm, donneesMaj),
                            donnees: donneesMaj
                        };
                        const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${fichier.path}`;
                        await fetch(apiUrl, {
                            method: 'PUT',
                            headers,
                            body: JSON.stringify({
                                message: `[FCI Suppression ${info.dossier}] ${typeNorm} (${totalRemoved} supprimé(s))`,
                                content: encodeBase64UTF8(JSON.stringify(enveloppe)),
                                branch: cfg.branch,
                                sha: lecture.sha
                            })
                        });
                    }
                }
                return { success: true, removed: totalRemoved };
            } catch (e) {
                console.warn('[FCI GitHub] Suppression archive ignorée :', e);
                return { success: false, error: e.message };
            }
        });
    }

    /**
     * Liste récursivement toutes les archives JSON sous archives/AAAA/MM/ via l'API Git Trees.
     * Supporte le filtrage optionnel par année et/ou mois : { annee: '2026', mois: '11' }.
     */
    async function listerArchivesGitHub(filtre = {}) {
        const token = getGitHubToken();
        if (!token) return [];

        const cfg = getGitHubConfig();
        const headers = buildGitHubHeaders(token, false);
        const prefixeBase = `${cfg.archiveFolder}/`;
        let prefixeCible = prefixeBase;
        if (filtre?.annee) {
            prefixeCible += `${String(filtre.annee).trim()}/`;
            if (filtre?.mois) {
                prefixeCible += `${String(filtre.mois).trim().padStart(2, '0')}/`;
            }
        }

        const treeUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/git/trees/${encodeURIComponent(cfg.branch)}?recursive=1`;
        const treeRes = await fetch(treeUrl, { headers });

        if (treeRes.ok) {
            const treeData = await treeRes.json();
            const allowMd = Boolean(filtre && filtre.includeMarkdown);
            return (treeData.tree || [])
                .filter(item =>
                    item.type === 'blob' &&
                    item.path.startsWith(prefixeCible) &&
                    (item.path.endsWith('.json') || (allowMd && item.path.endsWith('.md')))
                )
                .map(item => ({
                    name: item.path.split('/').pop(),
                    path: item.path,
                    sha: item.sha,
                    size: item.size || 0
                }))
                .sort((a, b) => a.path.localeCompare(b.path));
        }

        return [];
    }

    /**
     * Vide les fichiers archivés (.json et .md) sur GitHub pour un mois ou une année donnée (Admin uniquement),
     * tout en préservant les .gitkeep et la structure des dossiers archives/AAAA/MM/.
     */
    async function viderArchivesGitHub(filtre = {}, onProgress = null) {
        if (!isAdminUser()) {
            throw new Error("Opération refusée : la suppression des archives GitHub est réservée à l'administrateur.");
        }
        let token = getGitHubToken();
        if (!token) {
            token = configurerGitHubToken();
        }
        if (!token) {
            return { success: false, reason: 'NO_TOKEN', deleted: 0, message: 'Token GitHub requis pour vider les archives GitHub.' };
        }

        const cfg = getGitHubConfig();
        const headers = buildGitHubHeaders(token, true);
        const annee = filtre && filtre.annee ? String(filtre.annee).trim() : '';
        const mois = (filtre && filtre.mois && String(filtre.mois).toUpperCase() !== 'TOUS')
            ? String(filtre.mois).trim().padStart(2, '0')
            : '';

        const fichiers = await listerArchivesGitHub({ annee, mois, includeMarkdown: true });
        let deleted = 0;
        let errors = [];

        for (let i = 0; i < fichiers.length; i++) {
            const f = fichiers[i];
            if (!f || !f.path || f.name === '.gitkeep') continue;
            const res = await enfilerEcritureGitHub(async () => {
                try {
                    const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${f.path}`;
                    const delRes = await fetch(apiUrl, {
                        method: 'DELETE',
                        headers,
                        body: JSON.stringify({
                            message: `[FCI Archive Purge] Suppression ${f.path} par ${getCurrentUser()?.username || 'admin-siege'}`,
                            sha: f.sha,
                            branch: cfg.branch
                        })
                    });
                    if (!delRes.ok) {
                        const err = await delRes.json().catch(() => ({}));
                        return { success: false, error: err.message || `HTTP ${delRes.status}` };
                    }
                    return { success: true };
                } catch (e) {
                    return { success: false, error: e.message || String(e) };
                }
            });
            if (res && res.success) {
                deleted++;
            } else {
                errors.push(`${f.path}: ${(res && res.error) || 'Erreur'}`);
            }
            if (typeof onProgress === 'function') {
                try { onProgress(i + 1, fichiers.length, f.path); } catch (e) {}
            }
        }

        // Nettoyer aussi le miroir local fci_v2_archives_local pour la période ciblée
        try {
            const prefixeLocal = `${cfg.archiveFolder}/${annee ? annee + '/' : ''}${mois ? mois + '/' : ''}`;
            const rawLocal = localStorage.getItem(LOCAL_ARCHIVES_V2_KEY);
            if (rawLocal) {
                const store = JSON.parse(rawLocal);
                if (store && typeof store === 'object') {
                    Object.keys(store).forEach(k => {
                        if (k.startsWith(prefixeLocal)) delete store[k];
                    });
                    localStorage.setItem(LOCAL_ARCHIVES_V2_KEY, JSON.stringify(store));
                }
            }
            localStorage.removeItem(PENDING_GITHUB_QUEUE_KEY);
        } catch (e) {}

        await appendAuditLog('PURGE_GITHUB_ARCHIVES', annee || 'ALL', { annee, mois: mois || 'TOUS', deleted, errorsCount: errors.length }).catch(() => {});

        const cibleLabel = annee ? (mois ? `${annee}/${mois}` : `l'année ${annee}`) : 'toutes les archives';
        return {
            success: errors.length === 0,
            deleted,
            totalFound: fichiers.length,
            errors,
            message: fichiers.length === 0
                ? `Aucun fichier archivé trouvé dans ${cfg.archiveFolder}/${annee ? annee + '/' : ''}${mois ? mois + '/' : ''}.`
                : `${deleted}/${fichiers.length} fichier(s) archivé(s) supprimé(s) sur GitHub pour ${cibleLabel}.` + (errors.length ? ` (${errors.length} erreur(s))` : '')
        };
    }

    /**
     * Restaure les archives GitHub (toutes années/mois ou période filtrée) dans IndexedDB + localStorage,
     * compatible avec les fichiers mensuels v2 (FC_AAAA-MM.json, FV_AAAA-MM.json, PLAN_AAAA-MM.json)
     * et les anciens fichiers individuels v1.
     */
    async function restaurerDepuisGitHub(filtre = {}) {
        await readyPromise;

        let token = getGitHubToken();
        if (!token) {
            token = configurerGitHubToken();
        }
        if (!token) {
            return { success: false, message: "Token GitHub requis pour charger les archives." };
        }

        const cfg = getGitHubConfig();
        const fichiers = await listerArchivesGitHub(filtre);
        if (fichiers.length === 0) {
            return {
                success: true,
                count: 0,
                message: `Aucune archive JSON trouvée dans ${cfg.owner}/${cfg.repo}/${cfg.archiveFolder}/.`
            };
        }

        const fullRawDb = normalizeDbObject(readRawDatabase());
        const stats = { fichiers: 0, missions: 0, planifications: 0, constatsControle: 0, constatsEncaisses: 0 };

        for (const f of fichiers) {
            try {
                const lecture = await lireFichierGitHub(cfg, token, f.path, f.sha);
                const archive = lecture.json;
                if (!archive || archive.donnees === undefined) continue;

                const typeArch = String(archive.typeArchive || '').toUpperCase();
                const d = archive.donnees;

                if (typeArch === 'PLAN') {
                    if (d && !Array.isArray(d) && (Array.isArray(d.missions) || Array.isArray(d.planifications) || Array.isArray(d.campagnesPlanification) || Array.isArray(d.notifications))) {
                        const incM = d.missions || [];
                        const incP = d.planifications || [];
                        const incC = d.campagnesPlanification || [];
                        const incN = d.notifications || [];
                        fullRawDb.missions = mergeCollectionArrays(fullRawDb.missions, incM, 'idMission');
                        fullRawDb.planifications = mergeCollectionArrays(fullRawDb.planifications, incP, 'idPlanification');
                        fullRawDb.campagnesPlanification = mergeCollectionArrays(fullRawDb.campagnesPlanification, incC, 'idCampagne');
                        fullRawDb.notifications = mergeCollectionArrays(fullRawDb.notifications, incN, 'idNotification');
                        stats.missions += incM.length;
                        stats.planifications += incP.length;
                    } else if (d && typeof d === 'object') {
                        if (d.idCampagne) {
                            fullRawDb.campagnesPlanification = mergeCollectionArrays(fullRawDb.campagnesPlanification, [d], 'idCampagne');
                        } else if (d.idNotification) {
                            fullRawDb.notifications = mergeCollectionArrays(fullRawDb.notifications, [d], 'idNotification');
                        } else if (d.idPlanification) {
                            fullRawDb.planifications = mergeCollectionArrays(fullRawDb.planifications, [d], 'idPlanification');
                            stats.planifications += 1;
                        } else {
                            fullRawDb.missions = mergeCollectionArrays(fullRawDb.missions, [d], 'idMission');
                            stats.missions += 1;
                        }
                    }
                    stats.fichiers++;
                } else if (typeArch === 'FC') {
                    const incFC = Array.isArray(d) ? d : [d];
                    fullRawDb.constatsControle = mergeCollectionArrays(fullRawDb.constatsControle, incFC, 'idConstat');
                    stats.constatsControle += incFC.length;
                    stats.fichiers++;
                } else if (typeArch === 'FV') {
                    const incFV = Array.isArray(d) ? d : [d];
                    fullRawDb.constatsEncaisses = mergeCollectionArrays(fullRawDb.constatsEncaisses, incFV, 'idEncaisse');
                    stats.constatsEncaisses += incFV.length;
                    stats.fichiers++;
                }
            } catch (e) {
                console.warn(`[FCI GitHub] Lecture ignorée pour ${f.path} :`, e);
            }
        }

        fullRawDb.lastSync = new Date().toISOString();
        persistRawDatabase(fullRawDb, true);
        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));

        return {
            success: true,
            count: stats.fichiers,
            stats,
            message: `${stats.fichiers} archive(s) mensuelle(s) chargée(s) depuis ${cfg.owner}/${cfg.repo}/${cfg.archiveFolder}/ (${stats.constatsControle} FC, ${stats.constatsEncaisses} FV, ${stats.missions + stats.planifications} Planifications) vers la BDD haute capacité.`
        };
    }

    /**
     * Archive en masse toutes les données présentes en BDD locale vers GitHub
     * en les rangeant automatiquement dans archives/AAAA/MM/.
     */
    async function archiverTouteLaBDDSurGitHub(onProgress = null) {
        await readyPromise;

        let token = getGitHubToken();
        if (!token) {
            token = configurerGitHubToken();
        }
        if (!token) {
            return { success: false, message: "Token GitHub requis pour archiver la BDD sur GitHub." };
        }

        const db = getDB();
        const cfg = getGitHubConfig();

        // Regroupement par (type, AAAA/MM)
        const buckets = new Map();
        const addBucket = (type, item, subKey = '') => {
            if (!item || typeof item !== 'object') return;
            const info = extraireAnneeMois(item);
            const k = `${type}__${info.dossier}`;
            if (!buckets.has(k)) {
                buckets.set(k, {
                    type,
                    info,
                    data: type === 'PLAN' ? { missions: [], planifications: [], campagnesPlanification: [], notifications: [] } : []
                });
            }
            const entry = buckets.get(k);
            if (type === 'PLAN') {
                entry.data[subKey].push(item);
            } else {
                entry.data.push(item);
            }
        };

        (db.constatsControle || []).forEach(c => addBucket('FC', c));
        (db.constatsEncaisses || []).forEach(e => addBucket('FV', e));
        (db.missions || []).forEach(m => addBucket('PLAN', m, 'missions'));
        (db.planifications || []).forEach(p => addBucket('PLAN', p, 'planifications'));
        (db.campagnesPlanification || []).forEach(c => addBucket('PLAN', c, 'campagnesPlanification'));
        (db.notifications || []).forEach(n => addBucket('PLAN', n, 'notifications'));

        if (buckets.size === 0) {
            return { success: true, filesUpdated: 0, paths: [], message: "Aucune donnée en BDD locale à archiver." };
        }

        const totalBuckets = buckets.size;
        let done = 0;
        const paths = [];
        const erreurs = [];

        for (const bucket of buckets.values()) {
            const res = await enfilerEcritureGitHub(() =>
                upsertMensuelGitHub(bucket.type, bucket.info, bucket.data, 'Sync BDD complète', token)
            );
            done++;
            if (typeof onProgress === 'function') {
                try { onProgress(done, totalBuckets, res.path || ''); } catch (e) {}
            }
            if (res.success && res.path) {
                paths.push(res.path);
            } else {
                erreurs.push(`${bucket.type} ${bucket.info.dossier}: ${res.error || 'Erreur'}`);
            }
        }

        if (erreurs.length > 0 && paths.length === 0) {
            return {
                success: false,
                filesUpdated: 0,
                paths,
                message: `Échec de l'archivage GitHub : ${erreurs[0]}`
            };
        }

        return {
            success: erreurs.length === 0,
            filesUpdated: paths.length,
            paths,
            message: `${paths.length} dossier(s)/fichier(s) mensuel(s) archivé(s) dans ${cfg.owner}/${cfg.repo}/${cfg.archiveFolder}/AAAA/MM/` +
                (erreurs.length > 0 ? ` (${erreurs.length} erreur(s) partielle(s))` : '.')
        };
    }

    // =========================================================================
    // MÉTHODES MÉTIER (BDD HAUTE CAPACITÉ + ARCHIVAGE AUTOMATIQUE GITHUB)
    // =========================================================================

    async function enregistrerMission(mission, syncGitHub = true) {
        if (!mission || typeof mission !== 'object') return getDB();
        const user = getCurrentUser();
        const db = getDB();

        const taggedMission = tagRecord({
            ...mission,
            idMission: mission.idMission || ('MISS-' + Date.now())
        }, user);

        const missions = db.missions || [];
        const idx = missions.findIndex(m => m.idMission === taggedMission.idMission);
        if (idx !== -1) {
            missions[idx] = { ...missions[idx], ...taggedMission };
        } else {
            missions.push(taggedMission);
        }

        db.missions = missions;
        const saved = saveDB(db);
        pushRecordToFirestore('missions', taggedMission).catch(() => {});

        if (syncGitHub && getGitHubToken()) {
            const entite = taggedMission.entite || taggedMission.site || taggedMission.agence || 'Mission';
            const ghRes = await archiverSurGitHub('PLAN', entite, taggedMission.idMission, { missions: [taggedMission] });
            saved._githubArchive = ghRes;
        }
        return saved;
    }

    async function enregistrerLotControle(lotConstats, site = '', idMission = '', syncGitHub = true) {
        if (!Array.isArray(lotConstats) || lotConstats.length === 0) return getDB();
        const user = getCurrentUser();
        const db = getDB();

        const taggedLot = lotConstats.map((item, idx) => tagRecord({
            ...item,
            idConstat: item.idConstat || item.id || (`FC-${Date.now()}-${idx}`),
            sourceFeuille: 'FC',
            site: item.site || site,
            idMission: item.idMission || idMission
        }, user));

        const existants = db.constatsControle || [];
        taggedLot.forEach(item => {
            const idx = existants.findIndex(e =>
                (item.idConstat && e.idConstat === item.idConstat) ||
                (item.id && e.id === item.id)
            );
            if (idx !== -1) {
                existants[idx] = { ...existants[idx], ...item };
            } else {
                existants.push(item);
            }
        });

        db.constatsControle = existants;
        const saved = saveDB(db);
        Promise.all(taggedLot.map(item => pushRecordToFirestore('constatsControle', item))).catch(() => {});

        if (syncGitHub && taggedLot.length > 0 && getGitHubToken()) {
            const premier = taggedLot[0];
            const entiteCible = site || premier.entite || premier.site || 'Controle';
            const missionCible = idMission || premier.idMission || premier.idConstat || Date.now();
            const ghRes = await archiverSurGitHub('FC', entiteCible, missionCible, taggedLot);
            saved._githubArchive = ghRes;
        }
        return saved;
    }

    async function enregistrerConstatsControle(lotConstats, syncGitHub = true) {
        return enregistrerLotControle(lotConstats, '', '', syncGitHub);
    }

    async function enregistrerLotEncaisses(lotEncaisses, site = '', idMission = '', syncGitHub = true) {
        if (!Array.isArray(lotEncaisses) || lotEncaisses.length === 0) return getDB();
        const user = getCurrentUser();
        const db = getDB();

        const taggedLot = lotEncaisses.map((item, idx) => tagRecord({
            ...item,
            idEncaisse: item.idEncaisse || item.id || (`FV-${Date.now()}-${idx}`),
            sourceFeuille: 'FV',
            site: item.site || site,
            idMission: item.idMission || idMission
        }, user));

        const existants = db.constatsEncaisses || [];
        taggedLot.forEach(item => {
            const idx = existants.findIndex(e =>
                (item.idEncaisse && e.idEncaisse === item.idEncaisse) ||
                (item.id && e.id === item.id)
            );
            if (idx !== -1) {
                existants[idx] = { ...existants[idx], ...item };
            } else {
                existants.push(item);
            }
        });

        db.constatsEncaisses = existants;
        const saved = saveDB(db);
        Promise.all(taggedLot.map(item => pushRecordToFirestore('constatsEncaisses', item))).catch(() => {});

        if (syncGitHub && taggedLot.length > 0 && getGitHubToken()) {
            const premier = taggedLot[0];
            const siteCible = site || premier.site || premier.entite || 'Encaisse';
            const missionCible = idMission || premier.idMission || premier.idEncaisse || Date.now();
            const ghRes = await archiverSurGitHub('FV', siteCible, missionCible, taggedLot);
            saved._githubArchive = ghRes;
        }
        return saved;
    }

    async function enregistrerConstatEncaisse(encaisse, syncGitHub = true) {
        if (!encaisse) return getDB();
        return enregistrerLotEncaisses([encaisse], encaisse.site || '', encaisse.idMission || '', syncGitHub);
    }

    /**
     * Enregistre ou met à jour une ligne de planification (FC Contrôle ou FV Vérification)
     * avec diffusion ciblée aux contrôleurs désignés + synchronisation Cloud Firestore.
     */
    async function enregistrerPlanification(plan, syncGitHub = true) {
        if (!plan || typeof plan !== 'object') return getDB();
        const user = getCurrentUser();
        const db = getDB();

        const sourceFeuille = String(plan.sourceFeuille || (String(plan.natureMission || '').toUpperCase().includes('VERIF') ? 'FV' : 'FC')).toUpperCase();
        const basePlan = {
            ...plan,
            sourceFeuille,
            idPlanification: plan.idPlanification || ((sourceFeuille === 'FV' ? 'PLAN-FV-' : 'PLAN-') + Date.now())
        };

        const taggedPlan = (plan.espaceSaisie === 'SIEGE' || plan.espaceSaisie === 'REGIONAL')
            ? basePlan
            : tagRecord(basePlan, user);

        const plans = db.planifications || [];
        const idx = plans.findIndex(p => p.idPlanification === taggedPlan.idPlanification);
        if (idx !== -1) {
            plans[idx] = { ...plans[idx], ...taggedPlan };
        } else {
            plans.push(taggedPlan);
        }

        db.planifications = plans;
        const saved = saveDB(db);
        pushRecordToFirestore('planifications', taggedPlan).catch(() => {});

        if (syncGitHub && getGitHubToken()) {
            const entite = taggedPlan.entite || taggedPlan.site || taggedPlan.centre || 'Planification';
            const ghRes = await archiverSurGitHub('PLAN', entite, taggedPlan.idPlanification, { planifications: [taggedPlan] });
            saved._githubArchive = ghRes;
        }
        return saved;
    }

    /**
     * Supprime une planification autorisée par son identifiant (+ sync Firestore / archive GitHub si token actif).
     */
    function supprimerPlanification(idPlanification) {
        if (!idPlanification) return getDB();
        const db = getDB();
        const cible = (db.planifications || []).find(p => p.idPlanification === idPlanification);
        db.planifications = (db.planifications || []).filter(p => p.idPlanification !== idPlanification);
        const saved = saveDB(db);
        if (isAdminUser()) {
            deleteRecordFromFirestore('planifications', idPlanification).catch(() => {});
        }

        if (cible && getGitHubToken()) {
            supprimerDeArchiveGitHub('PLAN', [idPlanification], cible).catch(() => {});
        }
        return saved;
    }

    /**
     * Met à jour l'état d'avancement d'une planification (EN_COURS <-> CLOTURE / REALISEE)
     * visible immédiatement par le Siège et par le contrôleur concerné.
     */
    function marquerPlanificationStatut(idPlanification, statut, extra = {}) {
        if (!idPlanification) return getDB();
        const fullRawDb = normalizeDbObject(readRawDatabase());
        const idx = (fullRawDb.planifications || []).findIndex(p => p.idPlanification === idPlanification);
        if (idx !== -1) {
            const maj = {
                ...fullRawDb.planifications[idx],
                statutExecution: statut,
                statutAvancement: (statut === 'CLOTURE' || statut === 'REALISEE') ? 'Clôturé' : 'En cours',
                ...extra,
                updatedAt: new Date().toISOString()
            };
            fullRawDb.planifications[idx] = maj;
            fullRawDb.lastSync = new Date().toISOString();
            persistRawDatabase(fullRawDb, true);
            window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));
            pushRecordToFirestore('planifications', maj).catch(() => {});

            if (getGitHubToken()) {
                const entite = maj.entite || maj.site || maj.centre || 'Planification';
                archiverSurGitHub('PLAN', entite, maj.idPlanification, { planifications: [maj] }).catch(() => {});
            }
        }
        return getDB();
    }

    /**
     * Enregistre ou met à jour une campagne de planification hiérarchique
     * (séparant campagne, processus/référentiel partagés et affectations individuelles + historique).
     */
    async function enregistrerCampagnePlanification(campagne, syncGitHub = true) {
        if (!campagne || typeof campagne !== 'object') return getDB();
        const db = getDB();
        const list = Array.isArray(db.campagnesPlanification) ? [...db.campagnesPlanification] : [];
        const nowIso = new Date().toISOString();

        const item = {
            ...campagne,
            idCampagne: campagne.idCampagne || ('CAMP-' + Date.now()),
            espaceSaisie: 'SIEGE',
            updatedAt: nowIso,
            createdAt: campagne.createdAt || nowIso
        };

        const idx = list.findIndex(c => c.idCampagne === item.idCampagne);
        if (idx !== -1) {
            list[idx] = { ...list[idx], ...item };
        } else {
            list.push(item);
        }

        db.campagnesPlanification = list;
        const saved = saveDB(db);
        pushRecordToFirestore('campagnesPlanification', item).catch(() => {});

        if (syncGitHub && getGitHubToken()) {
            const label = item.titre || item.idCampagne;
            const ghRes = await archiverSurGitHub('PLAN', label, item.idCampagne, { campagnesPlanification: [item] });
            saved._githubArchive = ghRes;
        }
        return saved;
    }

    function supprimerCampagnePlanification(idCampagne) {
        if (!idCampagne) return getDB();
        const db = getDB();
        db.campagnesPlanification = (db.campagnesPlanification || []).filter(c => c.idCampagne !== idCampagne);
        if (isAdminUser()) {
            deleteRecordFromFirestore('campagnesPlanification', idCampagne).catch(() => {});
        }
        return saveDB(db);
    }

    /**
     * Ajoute une notification (ex. notification Directeur -> tous les collaborateurs du Siège,
     * ou notification Siège -> contrôleur concerné pour lancement de vérification).
     */
    async function ajouterNotification(notif, syncGitHub = true) {
        if (!notif || typeof notif !== 'object') return getDB();
        const fullRawDb = normalizeDbObject(readRawDatabase());
        const list = Array.isArray(fullRawDb.notifications) ? [...fullRawDb.notifications] : [];
        const nowIso = new Date().toISOString();

        const item = {
            idNotification: notif.idNotification || ('NOTIF-' + Date.now()),
            destinataires: notif.destinataires || 'SIEGE',
            lusPar: Array.isArray(notif.lusPar) ? notif.lusPar : [],
            ...notif,
            createdAt: notif.createdAt || nowIso,
            updatedAt: nowIso
        };

        const idx = list.findIndex(n => n.idNotification === item.idNotification);
        if (idx !== -1) {
            list[idx] = { ...list[idx], ...item };
        } else {
            list.push(item);
        }

        fullRawDb.notifications = list;
        fullRawDb.lastSync = nowIso;
        persistRawDatabase(fullRawDb, true);
        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));
        pushRecordToFirestore('notifications', item).catch(() => {});

        if (syncGitHub && getGitHubToken()) {
            archiverSurGitHub('PLAN', 'Notification', item.idNotification, { notifications: [item] }).catch(() => {});
        }
        return getDB();
    }

    function marquerNotificationLue(idNotification, username = '') {
        if (!idNotification) return getDB();
        const user = getCurrentUser();
        const uId = String(username || user?.username || '').trim();
        if (!uId) return getDB();

        const fullRawDb = normalizeDbObject(readRawDatabase());
        const list = Array.isArray(fullRawDb.notifications) ? [...fullRawDb.notifications] : [];
        const idx = list.findIndex(n => n.idNotification === idNotification);
        if (idx !== -1) {
            const lus = Array.isArray(list[idx].lusPar) ? [...list[idx].lusPar] : [];
            if (!lus.some(x => String(x || '').toLowerCase() === uId.toLowerCase())) {
                lus.push(uId);
                list[idx] = { ...list[idx], lusPar: lus, updatedAt: new Date().toISOString() };
                fullRawDb.notifications = list;
                fullRawDb.lastSync = new Date().toISOString();
                persistRawDatabase(fullRawDb, true);
                window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));
                pushRecordToFirestore('notifications', list[idx]).catch(() => {});
            }
        }
        return getDB();
    }

    function exporterBDD() {
        const scopedDb = getDB();
        const payload = {
            missions: scopedDb.missions || [],
            constatsControle: scopedDb.constatsControle || [],
            constatsEncaisses: scopedDb.constatsEncaisses || [],
            planifications: scopedDb.planifications || [],
            campagnesPlanification: scopedDb.campagnesPlanification || [],
            notifications: scopedDb.notifications || [],
            exportDate: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FCI_BDD_Backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function importerBDD(importedData) {
        if (!importedData || typeof importedData !== 'object') return getDB();
        const user = getCurrentUser();
        const currentScoped = getDB();

        const mergeByKey = (existingArr, incomingArr, keyField, accessCheckFn = canAccess) => {
            const result = [...existingArr];
            (Array.isArray(incomingArr) ? incomingArr : []).forEach(item => {
                if (!item || typeof item !== 'object') return;
                if (user && !isSiegeUser(user) && !accessCheckFn(item, user)) return;

                const tagged = (item.espaceSaisie === 'SIEGE' || item.espaceSaisie === 'REGIONAL')
                    ? item
                    : tagRecord(item, user);

                const idx = keyField && tagged[keyField]
                    ? result.findIndex(e => e[keyField] === tagged[keyField])
                    : -1;

                if (idx !== -1) {
                    result[idx] = { ...result[idx], ...tagged };
                } else {
                    result.push(tagged);
                }
            });
            return result;
        };

        const payloadSave = {
            missions: mergeByKey(currentScoped.missions, importedData.missions, 'idMission', canAccess),
            constatsControle: mergeByKey(currentScoped.constatsControle, importedData.constatsControle, 'idConstat', canAccess),
            constatsEncaisses: mergeByKey(currentScoped.constatsEncaisses, importedData.constatsEncaisses, 'idEncaisse', canAccess),
            planifications: mergeByKey(currentScoped.planifications, importedData.planifications, 'idPlanification', canAccessPlan)
        };
        if (!user || isSiegeUser(user)) {
            if (Array.isArray(importedData.campagnesPlanification)) {
                payloadSave.campagnesPlanification = mergeCollectionArrays(
                    currentScoped.campagnesPlanification || [],
                    importedData.campagnesPlanification,
                    'idCampagne'
                );
            }
            if (Array.isArray(importedData.notifications)) {
                payloadSave.notifications = mergeCollectionArrays(
                    currentScoped.notifications || [],
                    importedData.notifications,
                    'idNotification'
                );
            }
        }
        return saveDB(payloadSave);
    }

    async function getStorageStats() {
        await readyPromise;
        const raw = normalizeDbObject(readRawDatabase());
        const cfg = getGitHubConfig();
        const bytesApprox = JSON.stringify(raw).length;
        let quotaBytes = null;
        let usageBytes = null;
        try {
            if (navigator.storage && typeof navigator.storage.estimate === 'function') {
                const est = await navigator.storage.estimate();
                quotaBytes = est.quota || null;
                usageBytes = est.usage || null;
            }
        } catch (e) {}

        return {
            engine: storedInIndexedDBOnly ? 'IndexedDB (Haute Capacité)' : 'IndexedDB + Cache Local',
            totalRecords: raw.missions.length + raw.constatsControle.length + raw.constatsEncaisses.length + raw.planifications.length + raw.campagnesPlanification.length,
            counts: {
                missions: raw.missions.length,
                constatsControle: raw.constatsControle.length,
                constatsEncaisses: raw.constatsEncaisses.length,
                planifications: raw.planifications.length,
                campagnesPlanification: raw.campagnesPlanification.length,
                notifications: raw.notifications.length
            },
            bytesApprox,
            quotaBytes,
            usageBytes,
            githubConfig: cfg,
            githubTokenConfigured: Boolean(getGitHubToken())
        };
    }

    // =========================================================================
    // MOTEUR CLOUD FIRESTORE TEMPS RÉEL & SAUVEGARDE / RESTAURATION ADMIN
    // =========================================================================

    const FS_COLLECTIONS = {
        missions: 'fci_v2_missions',
        constatsControle: 'fci_v2_constats_controle',
        constatsEncaisses: 'fci_v2_constats_encaisses',
        planifications: 'fci_v2_planifications',
        campagnesPlanification: 'fci_v2_campagnes',
        notifications: 'fci_v2_notifications'
    };
    const FS_KEY_FIELDS = {
        missions: 'idMission',
        constatsControle: 'idConstat',
        constatsEncaisses: 'idEncaisse',
        planifications: 'idPlanification',
        campagnesPlanification: 'idCampagne',
        notifications: 'idNotification'
    };
    const FS_USER_HIDDEN_COL = 'fci_v2_user_hidden';
    const FS_BACKUPS_COL = 'fci_v2_backups';
    const FS_AUDIT_LOGS_COL = 'fci_v2_audit_logs';
    const FS_BG_SYNC_INTERVAL_MS = 12000;

    function getFirestoreBaseUrl() {
        if (window.FCILicenseService && window.FCILicenseService.FIRESTORE_BASE_URL) {
            return window.FCILicenseService.FIRESTORE_BASE_URL;
        }
        return 'https://firestore.googleapis.com/v1/projects/fci-audit-auth/databases/(default)/documents';
    }

    async function getActiveFirebaseIdToken() {
        if (window.FCIAuth && typeof window.FCIAuth.ensureValidUserIdToken === 'function') {
            try { return await window.FCIAuth.ensureValidUserIdToken(); } catch (e) { return null; }
        }
        return null;
    }

    function getRecordPrimaryId(colName, item) {
        if (!item || typeof item !== 'object') return '';
        const kf = FS_KEY_FIELDS[colName];
        const raw = (kf && item[kf]) || item.id || '';
        return String(raw || '').trim();
    }

    function sanitizeFirestoreDocId(rawId) {
        return String(rawId || ('DOC-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7)))
            .trim()
            .replace(/\//g, '_')
            .slice(0, 140);
    }

    function toFsValue(val) {
        if (val === null || val === undefined) return { nullValue: null };
        if (typeof val === 'boolean') return { booleanValue: val };
        if (typeof val === 'number') {
            if (!Number.isFinite(val)) return { nullValue: null };
            return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
        }
        if (typeof val === 'string') return { stringValue: val };
        if (Array.isArray(val)) {
            return val.length > 0
                ? { arrayValue: { values: val.map(v => toFsValue(v)) } }
                : { arrayValue: {} };
        }
        if (typeof val === 'object') {
            const fields = {};
            Object.keys(val).forEach(k => {
                if (val[k] !== undefined && typeof val[k] !== 'function') {
                    fields[k] = toFsValue(val[k]);
                }
            });
            return { mapValue: { fields } };
        }
        return { stringValue: String(val) };
    }

    function fromFsValue(fv) {
        if (!fv || typeof fv !== 'object') return null;
        if ('nullValue' in fv) return null;
        if ('booleanValue' in fv) return Boolean(fv.booleanValue);
        if ('integerValue' in fv) return Number(fv.integerValue);
        if ('doubleValue' in fv) return Number(fv.doubleValue);
        if ('stringValue' in fv) return fv.stringValue;
        if ('timestampValue' in fv) return fv.timestampValue;
        if ('arrayValue' in fv) {
            const vals = Array.isArray(fv.arrayValue.values) ? fv.arrayValue.values : [];
            return vals.map(fromFsValue);
        }
        if ('mapValue' in fv) {
            const out = {};
            const fields = fv.mapValue.fields || {};
            Object.keys(fields).forEach(k => { out[k] = fromFsValue(fields[k]); });
            return out;
        }
        return null;
    }

    function docToJsObject(doc) {
        if (!doc || !doc.fields) return null;
        const out = {};
        Object.keys(doc.fields).forEach(k => { out[k] = fromFsValue(doc.fields[k]); });
        return out;
    }

    function prepareRecordForFirestore(colName, item) {
        const user = getCurrentUser();
        const copy = { ...item };
        delete copy.masquePar;
        delete copy.hiddenForUsers;
        delete copy.__fsDocId;
        const recId = sanitizeFirestoreDocId(getRecordPrimaryId(colName, copy));
        const kf = FS_KEY_FIELDS[colName];
        if (kf && !copy[kf]) copy[kf] = recId;

        // Normalisation des champs de sécurité pour firestore.rules
        const normReg = (r) => (window.FCIAuth && typeof window.FCIAuth.normaliserRegion === 'function')
            ? window.FCIAuth.normaliserRegion(r)
            : String(r || '').toUpperCase().trim();

        const rawReg = copy.region || copy.regionCentre || copy.regionSite || (user ? user.region : 'SIEGE');
        copy.region = normReg(rawReg) || 'SIEGE';
        if (!copy.espaceSaisie) {
            copy.espaceSaisie = copy.region === 'SIEGE' ? 'SIEGE' : 'REGIONAL';
        }
        if (!copy.creePar && user && user.username) {
            copy.creePar = user.username;
        }
        if (!copy.controleur) {
            copy.controleur = copy.controleurAssigne || copy.controleurCible || copy.creePar || '';
        }
        if (colName === 'notifications' && !copy.destinataire) {
            copy.destinataire = String(copy.destinataire || copy.controleurCible || copy.destinataires || '');
        }
        copy.updatedAt = copy.updatedAt || new Date().toISOString();
        return { docId: recId, record: copy };
    }

    async function pushRecordToFirestore(colName, item) {
        const fsCol = FS_COLLECTIONS[colName];
        if (!fsCol || !item) return { ok: false, skipped: true };
        const token = await getActiveFirebaseIdToken();
        if (!token) return { ok: false, skipped: true };

        const { docId, record } = prepareRecordForFirestore(colName, item);
        const fields = {};
        Object.keys(record).forEach(k => {
            if (record[k] !== undefined && typeof record[k] !== 'function') {
                fields[k] = toFsValue(record[k]);
            }
        });

        const url = `${getFirestoreBaseUrl()}/${fsCol}/${encodeURIComponent(docId)}`;
        const resp = await fetch(url, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields })
        });
        return { ok: resp.ok, status: resp.status, docId };
    }

    async function deleteRecordFromFirestore(colName, rawId) {
        const fsCol = FS_COLLECTIONS[colName];
        if (!fsCol || !rawId || !isAdminUser()) return { ok: false, skipped: true };
        const token = await getActiveFirebaseIdToken();
        if (!token) return { ok: false, skipped: true };

        const docId = sanitizeFirestoreDocId(rawId);
        const url = `${getFirestoreBaseUrl()}/${fsCol}/${encodeURIComponent(docId)}`;
        const resp = await fetch(url, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        return { ok: resp.ok || resp.status === 404, status: resp.status };
    }

    async function fsListCollectionAllWithStatus(fsCol, token) {
        const results = [];
        let pageToken = '';
        try {
            for (let page = 0; page < 20; page++) {
                const q = pageToken ? `?pageSize=300&pageToken=${encodeURIComponent(pageToken)}` : '?pageSize=300';
                const resp = await fetch(`${getFirestoreBaseUrl()}/${fsCol}${q}`, {
                    method: 'GET',
                    cache: 'no-store',
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (!resp.ok) return { ok: false, docs: results };
                const json = await resp.json();
                const docs = Array.isArray(json.documents) ? json.documents : [];
                docs.forEach(d => {
                    const obj = docToJsObject(d);
                    if (obj) {
                        const parts = String(d.name || '').split('/');
                        obj.__fsDocId = decodeURIComponent(parts[parts.length - 1] || '');
                        results.push(obj);
                    }
                });
                if (!json.nextPageToken) break;
                pageToken = json.nextPageToken;
            }
            return { ok: true, docs: results };
        } catch (e) {
            return { ok: false, docs: results };
        }
    }

    async function fsListCollectionAll(fsCol, token) {
        const res = await fsListCollectionAllWithStatus(fsCol, token);
        return res.docs;
    }

    async function fsRunQueryWithStatus(fsCol, whereClause, token) {
        const body = {
            structuredQuery: {
                from: [{ collectionId: fsCol }],
                where: whereClause,
                limit: 500
            }
        };
        try {
            const resp = await fetch(`${getFirestoreBaseUrl()}:runQuery`, {
                method: 'POST',
                cache: 'no-store',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (!resp.ok) return { ok: false, docs: [] };
            const rows = await resp.json();
            if (!Array.isArray(rows)) return { ok: true, docs: [] };
            const out = [];
            rows.forEach(r => {
                if (r && r.document) {
                    const obj = docToJsObject(r.document);
                    if (obj) {
                        const parts = String(r.document.name || '').split('/');
                        obj.__fsDocId = decodeURIComponent(parts[parts.length - 1] || '');
                        out.push(obj);
                    }
                }
            });
            return { ok: true, docs: out };
        } catch (e) {
            return { ok: false, docs: [] };
        }
    }

    async function fsRunQuery(fsCol, whereClause, token) {
        const res = await fsRunQueryWithStatus(fsCol, whereClause, token);
        return res.docs;
    }

    function fieldEq(fieldPath, value) {
        return {
            fieldFilter: {
                field: { fieldPath },
                op: 'EQUAL',
                value: { stringValue: String(value || '') }
            }
        };
    }

    async function fetchUserHiddenDocFromFirestore(uid, token) {
        if (!uid || !token) return { status: 'error', doc: null };
        try {
            const resp = await fetch(`${getFirestoreBaseUrl()}/${FS_USER_HIDDEN_COL}/${encodeURIComponent(uid)}`, {
                method: 'GET',
                cache: 'no-store',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (resp.status === 404) return { status: 'missing', doc: null };
            if (!resp.ok) return { status: 'error', doc: null };
            return { status: 'ok', doc: docToJsObject(await resp.json()) };
        } catch (e) {
            return { status: 'error', doc: null };
        }
    }

    async function syncUserHiddenMaskToFirestore(user, newlyHiddenByCol) {
        if (!user || !user.uid || isAdminUser(user)) return { ok: false, skipped: true };
        const token = await getActiveFirebaseIdToken();
        if (!token) return { ok: false, skipped: true };

        const existingRes = await fetchUserHiddenDocFromFirestore(user.uid, token);
        const existing = (existingRes && existingRes.doc) || {};
        const hiddenIds = {
            missions: [],
            constatsControle: [],
            constatsEncaisses: [],
            planifications: [],
            campagnesPlanification: [],
            notifications: [],
            ...(existing.hiddenIds && typeof existing.hiddenIds === 'object' ? existing.hiddenIds : {})
        };

        Object.keys(newlyHiddenByCol || {}).forEach(col => {
            const prev = Array.isArray(hiddenIds[col]) ? hiddenIds[col] : [];
            const add = Array.isArray(newlyHiddenByCol[col]) ? newlyHiddenByCol[col] : [];
            hiddenIds[col] = Array.from(new Set([...prev, ...add]));
        });

        const payload = {
            uid: user.uid,
            username: user.username,
            region: user.region || '',
            hiddenIds,
            updatedAt: new Date().toISOString()
        };
        const fields = {};
        Object.keys(payload).forEach(k => { fields[k] = toFsValue(payload[k]); });

        const resp = await fetch(`${getFirestoreBaseUrl()}/${FS_USER_HIDDEN_COL}/${encodeURIComponent(user.uid)}`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields })
        });
        return { ok: resp.ok, status: resp.status };
    }

    async function appendAuditLog(action, targetUser, details = {}) {
        if (!isAdminUser()) return;
        const token = await getActiveFirebaseIdToken();
        if (!token) return;
        const user = getCurrentUser();
        const logId = `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const entry = {
            logId,
            action: String(action || ''),
            operator: user ? user.username : 'admin-siege',
            targetUser: String(targetUser || 'ALL'),
            details: typeof details === 'string' ? details : JSON.stringify(details),
            timestamp: new Date().toISOString()
        };
        const fields = {};
        Object.keys(entry).forEach(k => { fields[k] = toFsValue(entry[k]); });
        await fetch(`${getFirestoreBaseUrl()}/${FS_AUDIT_LOGS_COL}/${encodeURIComponent(logId)}`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields })
        }).catch(() => {});
    }

    async function syncAdminWipeToFirestore(removedByCol, label, snapshotBeforeWipe, scope = 'ALL') {
        if (!isAdminUser()) return;
        const token = await getActiveFirebaseIdToken();
        if (!token) return;

        // Collecter aussi tout document Cloud correspondant au périmètre même si le cache local Admin n'était pas à jour
        const idsToDeleteByCol = {};
        const allCols = ['missions', 'constatsControle', 'constatsEncaisses', 'planifications', 'campagnesPlanification', 'notifications'];
        const cloudSnap = normalizeDbObject(snapshotBeforeWipe || getDefaultSchema());

        for (const colName of allCols) {
            const setIds = new Set();
            (removedByCol && Array.isArray(removedByCol[colName]) ? removedByCol[colName] : []).forEach(item => {
                const rid = getRecordPrimaryId(colName, item);
                if (rid) setIds.add(sanitizeFirestoreDocId(rid));
            });
            const cloudRes = await fsListCollectionAllWithStatus(FS_COLLECTIONS[colName], token);
            if (cloudRes.ok && cloudRes.docs.length > 0) {
                cloudRes.docs.forEach(doc => {
                    if (matchScopeForVider(colName, doc, scope)) {
                        const docId = doc.__fsDocId || sanitizeFirestoreDocId(getRecordPrimaryId(colName, doc));
                        if (docId) setIds.add(docId);
                    }
                });
                cloudSnap[colName] = mergeCollectionArrays(cloudSnap[colName] || [], cloudRes.docs, FS_KEY_FIELDS[colName]);
            }
            if (setIds.size > 0) idsToDeleteByCol[colName] = Array.from(setIds);
        }

        const totalToDelete = Object.values(idsToDeleteByCol).reduce((s, arr) => s + arr.length, 0);
        if (totalToDelete === 0) return;

        try {
            await creerSnapshotBackup(`Auto-snapshot avant Vider (${label})`, cloudSnap);
        } catch (e) {}

        // Suppression rapide par lots parallèles de 15 documents sur Cloud Firestore
        for (const colName of Object.keys(idsToDeleteByCol)) {
            const docIds = idsToDeleteByCol[colName];
            for (let i = 0; i < docIds.length; i += 15) {
                const batch = docIds.slice(i, i + 15);
                await Promise.all(
                    batch.map(docId => deleteRecordFromFirestore(colName, docId).catch(() => {}))
                );
            }
        }
        await appendAuditLog('ADMIN_WIPE', 'ALL', { label, scope, deletedCount: totalToDelete, cols: Object.keys(idsToDeleteByCol) });
    }

    let firestoreSyncInFlight = false;
    let firestoreMonitorTimer = null;

    async function hydraterDepuisFirestore(forceNotify = true) {
        if (firestoreSyncInFlight) return getDB();
        const user = getCurrentUser();
        if (!user) return getDB();
        const token = await getActiveFirebaseIdToken();
        if (!token) return getDB();

        firestoreSyncInFlight = true;
        try {
            await readyPromise.catch(() => {});
            if (pendingHiddenMaskPromise) {
                await pendingHiddenMaskPromise.catch(() => {});
            }
            if (pendingFirestoreWritesPromise) {
                await pendingFirestoreWritesPromise.catch(() => {});
            }

            const siege = isSiegeUser(user);
            const fetched = {
                missions: [],
                constatsControle: [],
                constatsEncaisses: [],
                planifications: [],
                campagnesPlanification: [],
                notifications: []
            };
            const fetchedOk = {
                missions: false,
                constatsControle: false,
                constatsEncaisses: false,
                planifications: false,
                campagnesPlanification: false,
                notifications: false
            };

            if (siege) {
                const [m, fc, fv, pl, cp, nt] = await Promise.all([
                    fsListCollectionAllWithStatus(FS_COLLECTIONS.missions, token),
                    fsListCollectionAllWithStatus(FS_COLLECTIONS.constatsControle, token),
                    fsListCollectionAllWithStatus(FS_COLLECTIONS.constatsEncaisses, token),
                    fsListCollectionAllWithStatus(FS_COLLECTIONS.planifications, token),
                    fsListCollectionAllWithStatus(FS_COLLECTIONS.campagnesPlanification, token),
                    fsListCollectionAllWithStatus(FS_COLLECTIONS.notifications, token)
                ]);
                fetched.missions = m.docs; fetchedOk.missions = m.ok;
                fetched.constatsControle = fc.docs; fetchedOk.constatsControle = fc.ok;
                fetched.constatsEncaisses = fv.docs; fetchedOk.constatsEncaisses = fv.ok;
                fetched.planifications = pl.docs; fetchedOk.planifications = pl.ok;
                fetched.campagnesPlanification = cp.docs; fetchedOk.campagnesPlanification = cp.ok;
                fetched.notifications = nt.docs; fetchedOk.notifications = nt.ok;
            } else {
                const normReg = (window.FCIAuth && typeof window.FCIAuth.normaliserRegion === 'function')
                    ? window.FCIAuth.normaliserRegion(user.region)
                    : String(user.region || '').toUpperCase().trim();
                const uname = user.username;

                const queryScopedCol = async (colName) => {
                    const fsCol = FS_COLLECTIONS[colName];
                    const regFilter = {
                        compositeFilter: {
                            op: 'AND',
                            filters: [fieldEq('region', normReg), fieldEq('espaceSaisie', 'REGIONAL')]
                        }
                    };
                    const homeRegFilter = {
                        compositeFilter: {
                            op: 'AND',
                            filters: [fieldEq('controleurRegion', normReg), fieldEq('espaceSaisie', 'REGIONAL')]
                        }
                    };
                    const [byReg, byHomeReg, byCreator, byCtrl] = await Promise.all([
                        fsRunQueryWithStatus(fsCol, regFilter, token),
                        fsRunQueryWithStatus(fsCol, homeRegFilter, token),
                        fsRunQueryWithStatus(fsCol, fieldEq('creePar', uname), token),
                        fsRunQueryWithStatus(fsCol, fieldEq('controleur', uname), token)
                    ]);
                    const kf = FS_KEY_FIELDS[colName];
                    let docs = mergeCollectionArrays(byReg.docs, byHomeReg.docs, kf);
                    docs = mergeCollectionArrays(docs, byCreator.docs, kf);
                    docs = mergeCollectionArrays(docs, byCtrl.docs, kf);
                    return { ok: Boolean(byReg.ok && byCreator.ok && byCtrl.ok), docs };
                };

                const [m, fc, fv, pl, nDest, nReg] = await Promise.all([
                    queryScopedCol('missions'),
                    queryScopedCol('constatsControle'),
                    queryScopedCol('constatsEncaisses'),
                    queryScopedCol('planifications'),
                    fsRunQueryWithStatus(FS_COLLECTIONS.notifications, fieldEq('destinataire', uname), token),
                    fsRunQueryWithStatus(FS_COLLECTIONS.notifications, fieldEq('region', normReg), token)
                ]);
                fetched.missions = m.docs; fetchedOk.missions = m.ok;
                fetched.constatsControle = fc.docs; fetchedOk.constatsControle = fc.ok;
                fetched.constatsEncaisses = fv.docs; fetchedOk.constatsEncaisses = fv.ok;
                fetched.planifications = pl.docs; fetchedOk.planifications = pl.ok;
                fetched.notifications = mergeCollectionArrays(nDest.docs, nReg.docs, 'idNotification');
                fetchedOk.notifications = Boolean(nDest.ok && nReg.ok);
            }

            // Appliquer le masque personnel fci_user_hidden/{uid} pour les comptes non-admin
            const hiddenRes = (!isAdminUser(user) && user.uid)
                ? await fetchUserHiddenDocFromFirestore(user.uid, token)
                : { status: 'error', doc: null };
            const cloudMaskAuthoritative = hiddenRes && (hiddenRes.status === 'ok' || hiddenRes.status === 'missing');
            const hiddenMap = (hiddenRes && hiddenRes.doc && hiddenRes.doc.hiddenIds) ? hiddenRes.doc.hiddenIds : {};
            const uKey = String(user.username || '').trim().toLowerCase();

            const fullRawDb = normalizeDbObject(readRawDatabase());
            const cols = ['missions', 'constatsControle', 'constatsEncaisses', 'planifications', 'campagnesPlanification', 'notifications'];
            cols.forEach(col => {
                const kf = FS_KEY_FIELDS[col];
                let baseList;
                if (fetchedOk[col]) {
                    // Vérité serveur Firestore : reflète immédiatement les suppressions et vidages Admin sur TOUS les PC
                    if (siege) {
                        baseList = fetched[col] || [];
                    } else {
                        // Pour un contrôleur régional : remplacer son périmètre complet par la vérité Firestore
                        // (préserve uniquement d'éventuelles données hors périmètre d'un autre compte sur un PC partagé)
                        const accessFn = col === 'planifications'
                            ? canAccessPlan
                            : (col === 'notifications' ? canAccessNotif : canAccess);
                        const horsPerimetre = (fullRawDb[col] || []).filter(existing =>
                            existing && existing.supprime !== true && !accessFn(existing, user) && !isHiddenForUser(existing, user)
                        );
                        baseList = mergeCollectionArrays(horsPerimetre, fetched[col] || [], kf);
                    }
                } else {
                    // Hors-ligne ou erreur réseau : conserver le cache local sans perte
                    baseList = mergeCollectionArrays(fullRawDb[col] || [], fetched[col] || [], kf);
                }

                if (!isAdminUser(user) && uKey && cloudMaskAuthoritative) {
                    const hiddenSet = new Set((Array.isArray(hiddenMap[col]) ? hiddenMap[col] : []).map(String));
                    fullRawDb[col] = baseList.map(item => {
                        const rid = getRecordPrimaryId(col, item);
                        if (hiddenSet.has(rid)) {
                            return markItemHiddenForUser(item, uKey);
                        }
                        // Vérité serveur Firestore : si l'ID n'est plus masqué dans fci_user_hidden/{uid},
                        // retirer tout marqueur local masquePar / hiddenForUsers (fonctionne dès la 1ère, 2ème, Nème restauration)
                        return unmarkItemHiddenForUser(item, uKey);
                    });
                } else {
                    fullRawDb[col] = baseList;
                }
            });

            fullRawDb.lastSync = new Date().toISOString();
            persistRawDatabase(fullRawDb, false);
            if (forceNotify) {
                window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));
            }
        } catch (e) {
            console.warn('[FCI Firestore] Synchronisation ignorée (mode cache local actif) :', e);
        } finally {
            firestoreSyncInFlight = false;
        }
        return getDB();
    }

    let lastFocusSyncAt = 0;
    function startFirestoreSyncMonitor() {
        if (firestoreMonitorTimer) clearInterval(firestoreMonitorTimer);
        firestoreMonitorTimer = setInterval(() => {
            if (document.visibilityState === 'visible' && getCurrentUser()) {
                hydraterDepuisFirestore(true);
            }
        }, FS_BG_SYNC_INTERVAL_MS);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && getCurrentUser()) {
                hydraterDepuisFirestore(true);
            }
        });

        window.addEventListener('focus', () => {
            const now = Date.now();
            if (now - lastFocusSyncAt < 3000) return;
            lastFocusSyncAt = now;
            if (getCurrentUser()) hydraterDepuisFirestore(true);
        });
    }

    if (typeof window !== 'undefined') {
        window.addEventListener('fci-auth-ready', () => {
            hydraterDepuisFirestore(true);
            startFirestoreSyncMonitor();
        });
    }

    // --- API CENTRALISÉE ADMIN : SAUVEGARDE & RESTAURATION PAR COMPTE ---

    function recordBelongsToUser(colName, item, targetUsername) {
        if (!item || typeof item !== 'object' || item.supprime === true) return false;
        const target = String(targetUsername || '').trim().toLowerCase();
        if (!target) return false;
        const candidates = [
            item.creePar,
            item.controleur,
            item.controleurAssigne,
            item.controleurCible,
            item.auteur,
            item.soumisPar,
            item.diffusePar,
            item.destinataire,
            item.username,
            item.identifiant
        ];
        if (candidates.some(v => String(v || '').trim().toLowerCase() === target)) return true;
        if (colName === 'campagnesPlanification' && Array.isArray(item.affectations)) {
            if (item.affectations.some(a => String(a.controleur || '').trim().toLowerCase() === target)) return true;
        }
        return false;
    }

    function extraireDonneesUtilisateur(username, sourceDb = null) {
        if (!isAdminUser()) {
            throw new Error("Accès refusé : extraction individuelle réservée à l'administrateur.");
        }
        const raw = normalizeDbObject(sourceDb || readRawDatabase());
        const target = String(username || '').trim();
        const extracted = {
            targetUser: target,
            extractedAt: new Date().toISOString(),
            missions: raw.missions.filter(r => recordBelongsToUser('missions', r, target)),
            constatsControle: raw.constatsControle.filter(r => recordBelongsToUser('constatsControle', r, target)),
            constatsEncaisses: raw.constatsEncaisses.filter(r => recordBelongsToUser('constatsEncaisses', r, target)),
            planifications: raw.planifications.filter(r => recordBelongsToUser('planifications', r, target)),
            campagnesPlanification: raw.campagnesPlanification.filter(r => recordBelongsToUser('campagnesPlanification', r, target)),
            notifications: raw.notifications.filter(r => recordBelongsToUser('notifications', r, target))
        };
        extracted.totalCount = extracted.missions.length + extracted.constatsControle.length +
            extracted.constatsEncaisses.length + extracted.planifications.length +
            extracted.campagnesPlanification.length + extracted.notifications.length;
        return extracted;
    }

    async function creerSnapshotBackup(motif = 'Sauvegarde manuelle Administrateur', explicitDb = null) {
        if (!isAdminUser()) {
            throw new Error("Opération refusée : création de sauvegarde réservée à l'administrateur.");
        }
        const token = await getActiveFirebaseIdToken();
        if (!token) throw new Error("Jeton Administrateur Firebase requis pour créer une sauvegarde.");

        if (!explicitDb) {
            await hydraterDepuisFirestore(false);
        }
        const raw = normalizeDbObject(explicitDb || readRawDatabase());
        const activeOnly = (arr) => (Array.isArray(arr) ? arr.filter(r => r && r.supprime !== true) : []);
        const snapCols = {
            missions: activeOnly(raw.missions),
            constatsControle: activeOnly(raw.constatsControle),
            constatsEncaisses: activeOnly(raw.constatsEncaisses),
            planifications: activeOnly(raw.planifications),
            campagnesPlanification: activeOnly(raw.campagnesPlanification),
            notifications: activeOnly(raw.notifications)
        };
        const nowIso = new Date().toISOString();
        const backupId = `BKP-${nowIso.replace(/[:.]/g, '-')}`;
        const jsonPayload = JSON.stringify(snapCols);

        const counts = {
            missions: snapCols.missions.length,
            constatsControle: snapCols.constatsControle.length,
            constatsEncaisses: snapCols.constatsEncaisses.length,
            planifications: snapCols.planifications.length,
            campagnesPlanification: snapCols.campagnesPlanification.length,
            notifications: snapCols.notifications.length
        };
        const totalRecords = Object.values(counts).reduce((a, b) => a + b, 0);

        // Auto-découpage si le snapshot dépasse 700 Ko (limite Firestore 1 Mo/doc)
        const CHUNK_SIZE = 650000;
        const chunks = [];
        for (let i = 0; i < jsonPayload.length; i += CHUNK_SIZE) {
            chunks.push(jsonPayload.slice(i, i + CHUNK_SIZE));
        }

        const metaObj = {
            backupId,
            motif: String(motif || 'Sauvegarde manuelle'),
            createdAt: nowIso,
            createdBy: getCurrentUser()?.username || 'admin-siege',
            totalRecords,
            counts,
            bytes: jsonPayload.length,
            chunkCount: chunks.length,
            payloadJson: chunks.length === 1 ? chunks[0] : ''
        };

        const metaFields = {};
        Object.keys(metaObj).forEach(k => { metaFields[k] = toFsValue(metaObj[k]); });
        const resp = await fetch(`${getFirestoreBaseUrl()}/${FS_BACKUPS_COL}/${encodeURIComponent(backupId)}`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields: metaFields })
        });
        if (!resp.ok) {
            throw new Error(`Échec enregistrement snapshot Firestore (${resp.status}).`);
        }

        if (chunks.length > 1) {
            for (let idx = 0; idx < chunks.length; idx++) {
                const partId = `${backupId}__part_${idx}`;
                const pf = {
                    parentBackupId: toFsValue(backupId),
                    partIndex: toFsValue(idx),
                    payloadJson: toFsValue(chunks[idx])
                };
                await fetch(`${getFirestoreBaseUrl()}/${FS_BACKUPS_COL}/${encodeURIComponent(partId)}`, {
                    method: 'PATCH',
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ fields: pf })
                });
            }
        }

        await appendAuditLog('CREATE_BACKUP', 'ALL', { backupId, motif, totalRecords });
        return metaObj;
    }

    async function listerSnapshotsBackup() {
        if (!isAdminUser()) {
            throw new Error("Accès refusé : liste des sauvegardes réservée à l'administrateur.");
        }
        const token = await getActiveFirebaseIdToken();
        if (!token) throw new Error("Jeton Administrateur Firebase requis.");
        const docs = await fsListCollectionAll(FS_BACKUPS_COL, token);
        return docs
            .filter(d => d && d.backupId && !d.parentBackupId)
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    }

    async function chargerSnapshotBackup(backupId) {
        if (!isAdminUser()) throw new Error("Accès refusé.");
        const token = await getActiveFirebaseIdToken();
        if (!token) throw new Error("Jeton Administrateur Firebase requis.");
        const resp = await fetch(`${getFirestoreBaseUrl()}/${FS_BACKUPS_COL}/${encodeURIComponent(backupId)}`, {
            method: 'GET',
            cache: 'no-store',
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!resp.ok) throw new Error(`Snapshot introuvable (${resp.status}).`);
        const meta = docToJsObject(await resp.json());
        let rawJson = meta.payloadJson || '';
        if (!rawJson && meta.chunkCount > 1) {
            const parts = [];
            for (let i = 0; i < meta.chunkCount; i++) {
                const pr = await fetch(`${getFirestoreBaseUrl()}/${FS_BACKUPS_COL}/${encodeURIComponent(`${backupId}__part_${i}`)}`, {
                    method: 'GET',
                    cache: 'no-store',
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (pr.ok) {
                    const pObj = docToJsObject(await pr.json());
                    parts.push(pObj.payloadJson || '');
                }
            }
            rawJson = parts.join('');
        }
        return { meta, data: normalizeDbObject(JSON.parse(rawJson || '{}')) };
    }

    async function listerMasquesUtilisateurs() {
        if (!isAdminUser()) throw new Error("Accès refusé.");
        const token = await getActiveFirebaseIdToken();
        if (!token) return [];
        const docs = await fsListCollectionAll(FS_USER_HIDDEN_COL, token);
        return docs.map(d => {
            const h = d.hiddenIds || {};
            const count = Object.values(h).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
            return {
                uid: d.uid || d.__fsDocId || '',
                username: d.username || '',
                region: d.region || '',
                hiddenIds: h,
                hiddenCount: count,
                updatedAt: d.updatedAt || null
            };
        });
    }

    async function reinitialiserMasqueUtilisateur(username) {
        if (!isAdminUser()) {
            throw new Error("Opération refusée : restauration de masque réservée à l'administrateur.");
        }
        const target = String(username || '').trim();
        const targetKey = target.toLowerCase();
        const token = await getActiveFirebaseIdToken();
        if (!token) throw new Error("Jeton Administrateur Firebase requis.");

        const masks = await listerMasquesUtilisateurs();
        const match = masks.find(m => String(m.username || '').toLowerCase() === targetKey);
        if (match && match.uid) {
            const emptyPayload = {
                uid: match.uid,
                username: match.username,
                region: match.region || '',
                hiddenIds: {
                    missions: [],
                    constatsControle: [],
                    constatsEncaisses: [],
                    planifications: [],
                    campagnesPlanification: [],
                    notifications: []
                },
                updatedAt: new Date().toISOString(),
                restoredBy: getCurrentUser()?.username || 'admin-siege'
            };
            const fields = {};
            Object.keys(emptyPayload).forEach(k => { fields[k] = toFsValue(emptyPayload[k]); });
            const resp = await fetch(`${getFirestoreBaseUrl()}/${FS_USER_HIDDEN_COL}/${encodeURIComponent(match.uid)}`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ fields })
            });
            if (!resp.ok) {
                throw new Error(`Échec de la réinitialisation du masque Firestore (${resp.status}).`);
            }
        }

        // Retirer aussi tout marqueur local masquePar / hiddenForUsers pour cet utilisateur
        const fullRawDb = normalizeDbObject(readRawDatabase());
        const cols = ['missions', 'constatsControle', 'constatsEncaisses', 'planifications', 'campagnesPlanification', 'notifications'];
        let unmaskedLocal = 0;
        cols.forEach(col => {
            fullRawDb[col] = (fullRawDb[col] || []).map(item => {
                const updated = unmarkItemHiddenForUser(item, targetKey);
                if (updated !== item) unmaskedLocal++;
                return updated;
            });
        });
        fullRawDb.lastSync = new Date().toISOString();
        persistRawDatabase(fullRawDb, true);
        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));

        await appendAuditLog('UNMASK_USER_DATA', target, { cloudUnmasked: match ? match.hiddenCount : 0, localUnmasked: unmaskedLocal });

        let restoredSnapshotCount = 0;
        let restoredFromSnapshot = '';
        if ((targetKey === 'admin-siege' || isAdminUser({ username: target })) && (!match || match.hiddenCount === 0) && unmaskedLocal === 0) {
            try {
                const snaps = await listerSnapshotsBackup();
                if (Array.isArray(snaps) && snaps.length > 0) {
                    const wipeSnap = snaps.find(s => /vidage\s+admin|avant\s+vidage/i.test(String(s.motif || ''))) || snaps[0];
                    const loaded = await chargerSnapshotBackup(wipeSnap.backupId);
                    if (loaded && loaded.data) {
                        const rSnap = await restaurerDonneesUtilisateur(target, loaded.data, { skipUnmask: true });
                        restoredSnapshotCount = rSnap.restoredCount || 0;
                        restoredFromSnapshot = wipeSnap.backupId;
                    }
                }
            } catch (snapErr) {}
        }

        return {
            success: true,
            username: target,
            restoredHiddenCount: Math.max(match ? match.hiddenCount : 0, unmaskedLocal, restoredSnapshotCount),
            restoredFromSnapshot
        };
    }

    async function restaurerDonneesUtilisateur(username, backupSource, options = {}) {
        if (!isAdminUser()) {
            throw new Error("Opération refusée : restauration individuelle réservée à l'administrateur.");
        }
        const target = String(username || '').trim();
        if (!target) throw new Error("Utilisateur cible requis.");
        const targetKey = target.toLowerCase();
        const isTargetAdmin = (targetKey === 'admin-siege' || isAdminUser({ username: target }));
        const cols = ['missions', 'constatsControle', 'constatsEncaisses', 'planifications', 'campagnesPlanification', 'notifications'];

        let extracted;
        if (isTargetAdmin && backupSource && typeof backupSource === 'object') {
            const srcObj = normalizeDbObject(backupSource);
            extracted = { totalCount: 0 };
            cols.forEach(col => {
                extracted[col] = (srcObj[col] || []).filter(r => r && r.supprime !== true);
                extracted.totalCount += extracted[col].length;
            });
        } else {
            extracted = extraireDonneesUtilisateur(target, backupSource);
        }

        const fullRawDb = normalizeDbObject(readRawDatabase());
        const nowIso = new Date().toISOString();
        let pushed = 0;

        for (const col of cols) {
            const kf = FS_KEY_FIELDS[col];
            const items = (extracted[col] || []).map(item => {
                const clean = unmarkItemHiddenForUser({ ...item }, targetKey);
                delete clean.supprime;
                clean.dateRestauration = nowIso;
                clean.derniereActionDate = nowIso;
                return clean;
            });
            if (items.length === 0) continue;
            // Retirer les éventuels tombstones (supprime: true) locaux correspondant aux éléments restaurés
            const restoredKeys = new Set(items.map(it => it && kf && it[kf] ? String(it[kf]) : '').filter(Boolean));
            const baseWithoutTombstones = (fullRawDb[col] || []).filter(e => !(e && e.supprime === true && kf && e[kf] && restoredKeys.has(String(e[kf]))));
            fullRawDb[col] = mergeCollectionArrays(baseWithoutTombstones, items, kf);
            for (const item of items) {
                const r = await pushRecordToFirestore(col, item);
                if (r.ok) pushed++;
            }
        }

        fullRawDb.lastSync = nowIso;
        persistRawDatabase(fullRawDb, true);
        if (!options || !options.skipUnmask) {
            await reinitialiserMasqueUtilisateur(target).catch(() => {});
        }
        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));

        await appendAuditLog('RESTORE_USER_BACKUP', target, { totalExtracted: extracted.totalCount, pushedToCloud: pushed });
        return { success: true, username: target, restoredCount: extracted.totalCount, pushedToCloud: pushed };
    }

    function telechargerBackupUtilisateur(username, format = 'json', sourceDb = null) {
        const extracted = extraireDonneesUtilisateur(username, sourceDb);
        const safeName = String(username || 'user').replace(/[^a-zA-Z0-9_-]/g, '_');
        const dateTag = new Date().toISOString().slice(0, 10);

        if (format === 'xlsx' && typeof XLSX !== 'undefined') {
            const wb = XLSX.utils.book_new();
            const addSheet = (name, rows) => {
                const data = rows.length > 0 ? rows : [{ Info: 'Aucun enregistrement' }];
                const ws = XLSX.utils.json_to_sheet(data);
                XLSX.utils.book_append_sheet(wb, ws, name);
            };
            addSheet('1_Constats_FC', extracted.constatsControle);
            addSheet('2_Constats_FV', extracted.constatsEncaisses);
            addSheet('3_Planifications', extracted.planifications);
            addSheet('4_Missions', extracted.missions);
            XLSX.writeFile(wb, `FCI_Backup_${safeName}_${dateTag}.xlsx`);
            return extracted;
        }

        const blob = new Blob([JSON.stringify(extracted, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FCI_Backup_${safeName}_${dateTag}.json`;
        a.click();
        URL.revokeObjectURL(url);
        return extracted;
    }

    async function listerJournalAudit() {
        if (!isAdminUser()) throw new Error("Accès refusé.");
        const token = await getActiveFirebaseIdToken();
        if (!token) return [];
        const docs = await fsListCollectionAll(FS_AUDIT_LOGS_COL, token);
        return docs.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || ''))).slice(0, 50);
    }

    /**
     * Vide proprement l'ensemble des données de test affichées dans l'onglet
     * « 2. Sauvegarde & Restauration BDD » (collections métier Firestore, masques individuels,
     * points de sauvegarde snapshots, journal d'audit et caches locaux) afin de livrer une
     * version vierge et à jour à l'administration.
     * Préserve intégralement les 40 comptes Firebase Auth, les profils utilisateurs et les 40 licences.
     */
    async function viderDonneesTestSauvegardeRestauration() {
        if (!isAdminUser()) {
            throw new Error("Opération refusée : vidage réservé exclusivement à l'administrateur.");
        }
        const token = await getActiveFirebaseIdToken();
        if (!token) {
            throw new Error("Jeton Administrateur Firebase requis pour vider les données cloud.");
        }

        const deleteEntireCollection = async (fsCol) => {
            const docs = await fsListCollectionAll(fsCol, token);
            let deleted = 0;
            for (const d of docs) {
                const docId = d && d.__fsDocId ? d.__fsDocId : '';
                if (!docId) continue;
                const resp = await fetch(`${getFirestoreBaseUrl()}/${fsCol}/${encodeURIComponent(docId)}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (resp.ok || resp.status === 404) {
                    deleted++;
                } else {
                    throw new Error(`Échec de suppression dans ${fsCol} (${resp.status}).`);
                }
            }
            return deleted;
        };

        let deletedBusiness = 0;
        for (const fsCol of Object.values(FS_COLLECTIONS)) {
            deletedBusiness += await deleteEntireCollection(fsCol);
        }
        const deletedMasks = await deleteEntireCollection(FS_USER_HIDDEN_COL);
        const deletedBackups = await deleteEntireCollection(FS_BACKUPS_COL);
        const deletedLogs = await deleteEntireCollection(FS_AUDIT_LOGS_COL);

        // Réinitialiser intégralement le cache local (IndexedDB + localStorage + brouillons de planification)
        const emptyDb = getDefaultSchema();
        emptyDb.lastSync = new Date().toISOString();
        memoryRawDb = emptyDb;
        await idbSet(IDB_RECORD_KEY, emptyDb).catch(() => {});
        persistRawDatabase(emptyDb, true);

        try {
            localStorage.removeItem('fci_planification_pc');
            localStorage.removeItem('fci_planification_active');
            localStorage.removeItem('fci_selected_points');
            localStorage.removeItem('fci_current_mission');
        } catch (e) {}

        window.dispatchEvent(new CustomEvent('fci-db-synced', { detail: getDB() }));

        return {
            success: true,
            deletedBusiness,
            deletedMasks,
            deletedBackups,
            deletedLogs,
            totalDeleted: deletedBusiness + deletedMasks + deletedBackups + deletedLogs
        };
    }

    // =========================================================================
    // HISTORIQUE NOMINATIF DES ACTIONS UTILISATEURS (MODÈLE GA)
    // Actions : Archivée, Modifiée, Suivi, Supprimée (FC, FV, Planification)
    // Persistance : IndexedDB + localStorage + Cloud Firestore (fci_actions_historique)
    //               + Archivage mensuel archives/AAAA/MM/FCI_HISTORIQUE_AAAA-MM.json
    // =========================================================================
    const ACTIONS_LOG_STORAGE_KEY = 'fci_v2_actions_historique_v1';
    const ACTIONS_LOG_IDB_KEY = 'fci_v2_actions_historique_main';
    const ACTIONS_LOG_FS_COLLECTION = 'fci_v2_actions_historique';

    const MOIS_FR_12 = [
        { code: '01', nom: 'Janvier' },
        { code: '02', nom: 'Février' },
        { code: '03', nom: 'Mars' },
        { code: '04', nom: 'Avril' },
        { code: '05', nom: 'Mai' },
        { code: '06', nom: 'Juin' },
        { code: '07', nom: 'Juillet' },
        { code: '08', nom: 'Août' },
        { code: '09', nom: 'Septembre' },
        { code: '10', nom: 'Octobre' },
        { code: '11', nom: 'Novembre' },
        { code: '12', nom: 'Décembre' }
    ];

    function appendRecordHistoryEntry(existingList, actionLabel, userOrDetails, nowIso, detailsArg) {
        let cur = null;
        let dateIso = '';
        let detailsText = '';
        if (userOrDetails && typeof userOrDetails === 'object') {
            cur = userOrDetails;
            dateIso = nowIso || new Date().toISOString();
            detailsText = detailsArg || '';
        } else {
            cur = getCurrentUser() || {};
            detailsText = (typeof userOrDetails === 'string') ? userOrDetails : (detailsArg || '');
            dateIso = (nowIso && /^\d{4}-/.test(String(nowIso))) ? nowIso : new Date().toISOString();
        }
        cur = cur || getCurrentUser() || {};
        const list = Array.isArray(existingList) ? existingList.slice() : [];
        const normReg = (window.FCIAuth && typeof window.FCIAuth.normaliserRegion === 'function')
            ? window.FCIAuth.normaliserRegion(cur.region || '')
            : String(cur.region || '').toUpperCase().trim();
        const username = String(cur.username || cur.identifiant || '').trim() || '—';
        const fonction = String(cur.fonction || cur.role || '').trim();
        list.push({
            action: String(actionLabel || 'Action'),
            utilisateur: username,
            auteurId: username,
            par: username,
            auteur: username,
            fonctionPar: fonction,
            auteurRole: fonction,
            regionPar: normReg,
            auteurRegion: normReg,
            details: String(detailsText || ''),
            date: dateIso
        });
        return list.slice(-50);
    }

    function readLocalActionsLog() {
        try {
            const raw = localStorage.getItem(ACTIONS_LOG_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function writeLocalActionsLog(entries) {
        const list = Array.isArray(entries) ? entries.slice() : [];
        list.sort((a, b) => String((b && b.date) || '').localeCompare(String((a && a.date) || '')));
        const trimmed = list.slice(0, 500);
        try {
            localStorage.setItem(ACTIONS_LOG_STORAGE_KEY, JSON.stringify(trimmed));
        } catch (e) {}
        idbSet(ACTIONS_LOG_IDB_KEY, trimmed).catch(() => {});
        return trimmed;
    }

    async function hydraterActionsLogDepuisIDB() {
        try {
            const cached = await idbGet(ACTIONS_LOG_IDB_KEY);
            if (Array.isArray(cached) && cached.length > 0) {
                const local = readLocalActionsLog();
                const merged = mergeCollectionArrays(local, cached, 'id');
                writeLocalActionsLog(merged);
            }
        } catch (e) {}
    }

    async function enregistrerActionHistorique(entry = {}) {
        const cur = getCurrentUser() || {};
        const nowIso = entry.date || new Date().toISOString();
        const norm = (v) => (window.FCIAuth && typeof window.FCIAuth.normaliserRegion === 'function')
            ? window.FCIAuth.normaliserRegion(v || '')
            : String(v || '').toUpperCase().trim();
        const docId = String(entry.id || ('act-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)));
        const usernameVal = String(entry.utilisateur || entry.auteurId || entry.par || cur.username || cur.identifiant || '—').trim() || '—';
        const auteurIdVal = usernameVal;
        const auteurVal = String(entry.auteur || cur.nom || usernameVal || '—').trim() || '—';
        const roleVal = String(entry.auteurRole || entry.fonctionPar || cur.fonction || cur.role || '');
        const auteurRegVal = norm(entry.auteurRegion || entry.regionPar || cur.region || '');
        const feuilleVal = String(entry.feuille || entry.sourceFeuille || 'FC');
        const regCibleVal = norm(entry.region || entry.regionConcernee || '');
        const siteCibleVal = String(entry.site || entry.centreConcerne || entry.centre || '');
        const doc = {
            id: docId,
            action: String(entry.action || 'Action'),
            utilisateur: usernameVal,
            par: usernameVal,
            auteur: auteurVal,
            auteurId: auteurIdVal,
            fonctionPar: roleVal,
            auteurRole: roleVal,
            regionPar: auteurRegVal,
            auteurRegion: auteurRegVal,
            date: nowIso,
            sourceFeuille: feuilleVal,
            feuille: feuilleVal,
            recordId: String(entry.recordId || ''),
            reference: String(entry.reference || entry.recordId || ''),
            regionConcernee: regCibleVal,
            region: regCibleVal,
            centreConcerne: siteCibleVal,
            site: siteCibleVal,
            processus: String(entry.processus || ''),
            pc: String(entry.pc || ''),
            details: String(entry.details || '')
        };

        const existing = readLocalActionsLog();
        const updated = writeLocalActionsLog([doc, ...existing.filter(x => x && x.id !== docId)]);
        try {
            window.dispatchEvent(new CustomEvent('fci-actions-synced', { detail: updated }));
        } catch (e) {}

        // Push asynchrone vers Cloud Firestore (fci_actions_historique)
        (async () => {
            try {
                const token = await getActiveFirebaseIdToken();
                if (!token) return;
                const url = `${getFirestoreBaseUrl()}/${encodeURIComponent(ACTIONS_LOG_FS_COLLECTION)}/${encodeURIComponent(docId)}`;
                const fsFields = {};
                Object.keys(doc).forEach(k => {
                    if (doc[k] !== undefined && typeof doc[k] !== 'function') {
                        fsFields[k] = toFsValue(doc[k]);
                    }
                });
                await fetch(url, {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ fields: fsFields })
                });
            } catch (e) {}
        })();

        // Auto-archivage mensuel séparé par feuille (HISTORIQUE_FC / HISTORIQUE_FV)
        try {
            const histType = feuilleVal === 'FC'
                ? 'HISTORIQUE_FC'
                : (feuilleVal === 'FV' ? 'HISTORIQUE_FV' : 'HISTORIQUE');
            const histLabel = feuilleVal === 'FC'
                ? 'Historique FC'
                : (feuilleVal === 'FV' ? 'Historique FV' : 'Historique');
            enregistrerArchiveLocaleV2(histType, histLabel, docId, [doc]);
            if (getGitHubToken()) {
                archiverSurGitHub(histType, histLabel, docId, [doc]).catch(() => {});
            }
        } catch (e) {}

        return doc;
    }

    let actionsSyncInFlight = false;
    async function syncActionsLogFromFirestore(silent = true) {
        if (actionsSyncInFlight) return readLocalActionsLog();
        const user = getCurrentUser();
        if (!user) return readLocalActionsLog();
        const token = await getActiveFirebaseIdToken();
        if (!token) return readLocalActionsLog();

        actionsSyncInFlight = true;
        try {
            const siege = isSiegeUser(user);
            let remoteDocs = [];
            if (siege) {
                const res = await fsListCollectionAllWithStatus(ACTIONS_LOG_FS_COLLECTION, token);
                if (res.ok) remoteDocs = res.docs;
            } else {
                const normReg = (window.FCIAuth && typeof window.FCIAuth.normaliserRegion === 'function')
                    ? window.FCIAuth.normaliserRegion(user.region)
                    : String(user.region || '').toUpperCase().trim();
                const uname = user.username || '';
                const [byPar, byRegPar, byRegC] = await Promise.all([
                    fsRunQueryWithStatus(ACTIONS_LOG_FS_COLLECTION, fieldEq('par', uname), token),
                    fsRunQueryWithStatus(ACTIONS_LOG_FS_COLLECTION, fieldEq('regionPar', normReg), token),
                    fsRunQueryWithStatus(ACTIONS_LOG_FS_COLLECTION, fieldEq('regionConcernee', normReg), token)
                ]);
                remoteDocs = mergeCollectionArrays(
                    mergeCollectionArrays(byPar.docs, byRegPar.docs, 'id'),
                    byRegC.docs,
                    'id'
                );
            }

            if (remoteDocs.length > 0) {
                const merged = mergeCollectionArrays(readLocalActionsLog(), remoteDocs, 'id');
                const saved = writeLocalActionsLog(merged);
                try {
                    window.dispatchEvent(new CustomEvent('fci-actions-synced', { detail: saved }));
                } catch (e) {}
                return saved;
            }
            return readLocalActionsLog();
        } catch (e) {
            if (!silent) console.warn('[FCI-DB] syncActionsLogFromFirestore:', e);
            return readLocalActionsLog();
        } finally {
            actionsSyncInFlight = false;
        }
    }

    // Hydratation initiale du journal local + synchro périodique légère
    hydraterActionsLogDepuisIDB();
    readyPromise.then(() => {
        setTimeout(() => { syncActionsLogFromFirestore(true).catch(() => {}); }, 1200);
    });

    // =========================================================================
    // ARCHIVES 12 MOIS COMPLETS (MODÈLE GA : JANVIER -> DÉCEMBRE)
    // =========================================================================
    function construireResume12Mois(anneeCible) {
        const db = getDB();
        const actions = readLocalActionsLog();
        const targetYear = String(anneeCible || new Date().getFullYear());

        const buckets = {};
        MOIS_FR_12.forEach(m => {
            const key = `${targetYear}/${m.code}`;
            buckets[key] = {
                annee: targetYear,
                mois: m.code,
                moisNom: m.nom,
                dossier: key,
                tag: `${targetYear}-${m.code}`,
                fc: 0,
                fv: 0,
                planifications: 0,
                historique: 0,
                total: 0
            };
        });

        const addToBucket = (dateVal, field) => {
            const per = extraireAnneeMois(dateVal);
            if (!per || String(per.annee) !== targetYear) return;
            const key = `${per.annee}/${per.mois}`;
            if (buckets[key]) {
                buckets[key][field]++;
                buckets[key].total++;
            }
        };

        (db.constatsControle || []).forEach(c => addToBucket(c.dateControle || c.date || c.dateArchivage, 'fc'));
        (db.constatsEncaisses || []).forEach(e => addToBucket(e.dateVerification || e.date || e.dateArchivage, 'fv'));
        (db.planifications || []).forEach(p => addToBucket(p.dateDebut || p.dateCreation, 'planifications'));
        actions.forEach(a => addToBucket(a && a.date, 'historique'));

        return MOIS_FR_12.map(m => buckets[`${targetYear}/${m.code}`]);
    }

    function listerAnneesDisponiblesArchives() {
        const db = getDB();
        const actions = readLocalActionsLog();
        const years = new Set([String(new Date().getFullYear()), '2026']);
        const scan = (val) => {
            if (!val) return;
            const per = extraireAnneeMois(val);
            if (per && per.annee) years.add(String(per.annee));
        };
        (db.constatsControle || []).forEach(c => scan(c.dateControle || c.date || c.dateArchivage));
        (db.constatsEncaisses || []).forEach(e => scan(e.dateVerification || e.date || e.dateArchivage));
        (db.planifications || []).forEach(p => scan(p.dateDebut || p.dateCreation));
        actions.forEach(a => scan(a && a.date));
        return Array.from(years).sort((a, b) => b.localeCompare(a));
    }

    function exporterBackupJsonParMois(anneeCible) {
        const db = getDB();
        const actions = readLocalActionsLog();
        const targetYear = String(anneeCible || new Date().getFullYear());
        const archivesParMois = {};
        MOIS_FR_12.forEach(m => {
            archivesParMois[`${targetYear}/${m.code}`] = {
                mois: `${m.code} - ${m.nom}`,
                constatsControle: [],
                constatsEncaisses: [],
                planifications: [],
                historiqueActions: []
            };
        });

        let totalItems = 0;
        const put = (dateVal, keyArr, item) => {
            const per = extraireAnneeMois(dateVal);
            if (!per || String(per.annee) !== targetYear) return;
            const b = archivesParMois[`${per.annee}/${per.mois}`];
            if (b) {
                b[keyArr].push(item);
                totalItems++;
            }
        };

        (db.constatsControle || []).forEach(c => put(c.dateControle || c.date || c.dateArchivage, 'constatsControle', c));
        (db.constatsEncaisses || []).forEach(e => put(e.dateVerification || e.date || e.dateArchivage, 'constatsEncaisses', e));
        (db.planifications || []).forEach(p => put(p.dateDebut || p.dateCreation, 'planifications', p));
        actions.forEach(a => put(a && a.date, 'historiqueActions', a));

        const payload = {
            formatVersion: '2.0-fci-12-mois',
            application: 'Fiche de Contrôle Intelligente (FCI v1.0)',
            annee: targetYear,
            dateExport: new Date().toISOString(),
            totaux: {
                moisStructures: 12,
                enregistrementsAnnee: totalItems
            },
            archivesParAnneeMois: archivesParMois
        };

        const stamp = new Date().toISOString().slice(0, 10);
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FCI_Archives_12Mois_${targetYear}_${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        return { annee: targetYear, moisStructures: 12, totalItems };
    }

    async function initialiserDossiers12MoisGitHub(anneeCible, onProgress) {
        const token = getGitHubToken();
        if (!token) throw new Error('Token d\'archivage requis pour initialiser les 12 dossiers mensuels.');
        const cfg = getGitHubConfig();
        const year = String(anneeCible || new Date().getFullYear());
        let created = 0;
        let existingCount = 0;

        for (let i = 0; i < MOIS_FR_12.length; i++) {
            const m = MOIS_FR_12[i];
            const path = `${cfg.archiveFolder || 'archives'}/${year}/${m.code}/.gitkeep`;
            if (typeof onProgress === 'function') onProgress(i + 1, 12, path);
            const apiUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}?ref=${encodeURIComponent(cfg.branch || 'main')}`;
            const checkRes = await fetch(apiUrl, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github+json' }
            });
            if (checkRes.status === 200) {
                existingCount++;
                continue;
            }
            const putUrl = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
            const putRes = await fetch(putUrl, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/vnd.github+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: `Init dossier archive FCI ${year}/${m.code} (${m.nom})`,
                    content: btoa(''),
                    branch: cfg.branch || 'main'
                })
            });
            if (putRes.ok) created++;
        }
        return {
            annee: year,
            created,
            existingCount,
            message: `Structure des 12 mois (${year}/01 → ${year}/12) vérifiée : ${created} créé(s), ${existingCount} déjà présent(s).`
        };
    }

    window.FCIDatabase = {
        ready: readyPromise,
        init: () => hydraterDepuisIndexedDB(false),
        syncFromFirestore: (force = true) => hydraterDepuisFirestore(force),
        getDB,
        saveDB,
        viderBDD,
        viderDonneesEspace,
        isAdminUser,
        getGitHubConfig,
        setGitHubConfig,
        configurerStockageGitHub,
        getGitHubToken,
        setGitHubToken,
        configurerGitHubToken,
        extraireAnneeMois,
        archiverSurGitHub,
        enregistrerArchiveLocaleV2,
        archiverEnParalleleV2,
        viderFileAttenteGitHub,
        archiverTouteLaBDDSurGitHub,
        supprimerDeArchiveGitHub,
        listerArchivesGitHub,
        viderArchivesGitHub,
        restaurerDepuisGitHub,
        enregistrerMission,
        enregistrerLotControle,
        enregistrerConstatsControle,
        enregistrerLotEncaisses,
        enregistrerConstatEncaisse,
        enregistrerPlanification,
        supprimerPlanification,
        marquerPlanificationStatut,
        enregistrerCampagnePlanification,
        supprimerCampagnePlanification,
        ajouterNotification,
        marquerNotificationLue,
        exporterBDD,
        importerBDD,
        getStorageStats,
        creerSnapshotBackup,
        listerSnapshotsBackup,
        chargerSnapshotBackup,
        extraireDonneesUtilisateur,
        listerMasquesUtilisateurs,
        reinitialiserMasqueUtilisateur,
        restaurerDonneesUtilisateur,
        telechargerBackupUtilisateur,
        listerJournalAudit,
        viderDonneesTestSauvegardeRestauration,
        canAccessRecord: canAccess,
        canAccessPlanification: canAccessPlan,
        ACTIONS_LOG_STORAGE_KEY,
        MOIS_FR_12,
        appendRecordHistoryEntry,
        readLocalActionsLog,
        writeLocalActionsLog,
        enregistrerActionHistorique,
        syncActionsLogFromFirestore,
        construireResume12Mois,
        listerAnneesDisponiblesArchives,
        exporterBackupJsonParMois,
        initialiserDossiers12MoisGitHub
    };

    window.FCIDBManager = {
        getLocalDatabase: getDB,
        saveLocalDatabase: saveDB,
        upsertFCIMission: enregistrerMission,
        upsertFCIRecord: async (record, moduleSource = 'FC') => {
            if (moduleSource === 'FV') {
                return enregistrerLotEncaisses([record], record.site || '', record.idMission || '');
            }
            return enregistrerLotControle([record], record.site || '', record.idMission || '');
        },
        upsertFCIPlanification: enregistrerPlanification
    };
})();
