/**
 * FCI v1.0 - Module d'Authentification & Cloisonnement Deux Espaces (Siège / Régional)
 * Gestion interrégionale & Diffusion ciblée des planifications Siège -> Contrôleurs désignés.
 * Direction Contrôle Générale - Division Contrôle Permanent - Barid Al-Maghrib
 * Session volatile (sessionStorage uniquement) : fermer/quitter déconnecte automatiquement.
 */
(function () {
    const SESSION_KEY = 'fci_auth_session_v1';

    // Purge systématique de toute session persistante résiduelle dans localStorage
    try {
        localStorage.removeItem(SESSION_KEY);
    } catch (e) {}

    // Annuaire des 41 comptes FCI (AUCUN mot de passe stocké dans le code — authentification 100 % Firebase Auth)
    const FCI_USERS = [
        // ================= 7 COMPTES SIÈGE =================
        { username: 'admin-siege',      authEmail: 'aitbaba74@gmail.com',             fonction: 'Administrateur',       role: 'ADMIN',        region: 'SIEGE' },
        { username: 'directeur-001',    authEmail: 'directeur-001@fci-audit.local',   fonction: 'Directeur',            role: 'DIRECTEUR',    region: 'SIEGE' },
        { username: 'chef service-001', authEmail: 'chef_service-001@fci-audit.local',fonction: 'Chef de service 1',    role: 'CHEF_SERVICE', region: 'SIEGE' },
        { username: 'chef service-002', authEmail: 'chef_service-002@fci-audit.local',fonction: 'Chef de service 2',    role: 'CHEF_SERVICE', region: 'SIEGE' },
        { username: 'chef service-003', authEmail: 'chef_service-003@fci-audit.local',fonction: 'Chef de service 3',    role: 'CHEF_SERVICE', region: 'SIEGE' },
        { username: 'chef service-004', authEmail: 'chef_service-004@fci-audit.local',fonction: 'Chef de service 4',    role: 'CHEF_SERVICE', region: 'SIEGE' },
        { username: 'chef service-005', authEmail: 'chef_service-005@fci-audit.local',fonction: 'Chef de service 5',    role: 'CHEF_SERVICE', region: 'SIEGE' },

        // ================= 34 COMPTES CONTRÔLEURS RÉGIONAUX =================
        // Casablanca (5)
        { username: 'CASA-001',         authEmail: 'casa-001@fci-audit.local',        fonction: 'Contrôleur Casablanca', role: 'CONTROLEUR',  region: 'CASA' },
        { username: 'CASA-002',         authEmail: 'casa-002@fci-audit.local',        fonction: 'Contrôleur Casablanca', role: 'CONTROLEUR',  region: 'CASA' },
        { username: 'CASA-003',         authEmail: 'casa-003@fci-audit.local',        fonction: 'Contrôleur Casablanca', role: 'CONTROLEUR',  region: 'CASA' },
        { username: 'CASA-004',         authEmail: 'casa-004@fci-audit.local',        fonction: 'Contrôleur Casablanca', role: 'CONTROLEUR',  region: 'CASA' },
        { username: 'CASA-005',         authEmail: 'casa-005@fci-audit.local',        fonction: 'Contrôleur Casablanca', role: 'CONTROLEUR',  region: 'CASA' },

        // Settat (3)
        { username: 'SETTAT-001',       authEmail: 'settat-001@fci-audit.local',      fonction: 'Contrôleur Settat',     role: 'CONTROLEUR',  region: 'SETTAT' },
        { username: 'SETTAT-002',       authEmail: 'settat-002@fci-audit.local',      fonction: 'Contrôleur Settat',     role: 'CONTROLEUR',  region: 'SETTAT' },
        { username: 'SETTAT-003',       authEmail: 'settat-003@fci-audit.local',      fonction: 'Contrôleur Settat',     role: 'CONTROLEUR',  region: 'SETTAT' },

        // Rabat (5)
        { username: 'RABAT-001',        authEmail: 'rabat-001@fci-audit.local',       fonction: 'Contrôleur Rabat',      role: 'CONTROLEUR',  region: 'RABAT' },
        { username: 'RABAT-002',        authEmail: 'rabat-002@fci-audit.local',       fonction: 'Contrôleur Rabat',      role: 'CONTROLEUR',  region: 'RABAT' },
        { username: 'RABAT-003',        authEmail: 'rabat-003@fci-audit.local',       fonction: 'Contrôleur Rabat',      role: 'CONTROLEUR',  region: 'RABAT' },
        { username: 'RABAT-004',        authEmail: 'rabat-004@fci-audit.local',       fonction: 'Contrôleur Rabat',      role: 'CONTROLEUR',  region: 'RABAT' },
        { username: 'RABAT-005',        authEmail: 'rabat-005@fci-audit.local',       fonction: 'Contrôleur Rabat',      role: 'CONTROLEUR',  region: 'RABAT' },

        // Tanger (3)
        { username: 'TANGER-001',       authEmail: 'tanger-001@fci-audit.local',      fonction: 'Contrôleur Tanger',     role: 'CONTROLEUR',  region: 'TANGER' },
        { username: 'TANGER-002',       authEmail: 'tanger-002@fci-audit.local',      fonction: 'Contrôleur Tanger',     role: 'CONTROLEUR',  region: 'TANGER' },
        { username: 'TANGER-003',       authEmail: 'tanger-003@fci-audit.local',      fonction: 'Contrôleur Tanger',     role: 'CONTROLEUR',  region: 'TANGER' },

        // Marrakech (3)
        { username: 'MARRAKECH-001',    authEmail: 'marrakech-001@fci-audit.local',   fonction: 'Contrôleur Marrakech',  role: 'CONTROLEUR',  region: 'MARRAKECH' },
        { username: 'MARRAKECH-002',    authEmail: 'marrakech-002@fci-audit.local',   fonction: 'Contrôleur Marrakech',  role: 'CONTROLEUR',  region: 'MARRAKECH' },
        { username: 'MARRAKECH-003',    authEmail: 'marrakech-003@fci-audit.local',   fonction: 'Contrôleur Marrakech',  role: 'CONTROLEUR',  region: 'MARRAKECH' },

        // Agadir (3)
        { username: 'AGADIR-001',       authEmail: 'agadir-001@fci-audit.local',      fonction: 'Contrôleur Agadir',     role: 'CONTROLEUR',  region: 'AGADIR' },
        { username: 'AGADIR-002',       authEmail: 'agadir-002@fci-audit.local',      fonction: 'Contrôleur Agadir',     role: 'CONTROLEUR',  region: 'AGADIR' },
        { username: 'AGADIR-003',       authEmail: 'agadir-003@fci-audit.local',      fonction: 'Contrôleur Agadir',     role: 'CONTROLEUR',  region: 'AGADIR' },

        // Fès (3)
        { username: 'FES-001',          authEmail: 'fes-001@fci-audit.local',         fonction: 'Contrôleur Fès',        role: 'CONTROLEUR',  region: 'FES' },
        { username: 'FES-002',          authEmail: 'fes-002@fci-audit.local',         fonction: 'Contrôleur Fès',        role: 'CONTROLEUR',  region: 'FES' },
        { username: 'FES-003',          authEmail: 'fes-003@fci-audit.local',         fonction: 'Contrôleur Fès',        role: 'CONTROLEUR',  region: 'FES' },

        // Meknès (3)
        { username: 'MEKNES-001',       authEmail: 'meknes-001@fci-audit.local',      fonction: 'Contrôleur Meknès',     role: 'CONTROLEUR',  region: 'MEKNES' },
        { username: 'MEKNES-002',       authEmail: 'meknes-002@fci-audit.local',      fonction: 'Contrôleur Meknès',     role: 'CONTROLEUR',  region: 'MEKNES' },
        { username: 'MEKNES-003',       authEmail: 'meknes-003@fci-audit.local',      fonction: 'Contrôleur Meknès',     role: 'CONTROLEUR',  region: 'MEKNES' },

        // Laâyoune (3)
        { username: 'LAYOUNE-001',      authEmail: 'layoune-001@fci-audit.local',     fonction: 'Contrôleur Laâyoune',   role: 'CONTROLEUR',  region: 'LAAYOUNE' },
        { username: 'LAYOUNE-002',      authEmail: 'layoune-002@fci-audit.local',     fonction: 'Contrôleur Laâyoune',   role: 'CONTROLEUR',  region: 'LAAYOUNE' },
        { username: 'LAYOUNE-003',      authEmail: 'layoune-003@fci-audit.local',     fonction: 'Contrôleur Laâyoune',   role: 'CONTROLEUR',  region: 'LAAYOUNE' },

        // Oujda (3)
        { username: 'OUJDA-001',        authEmail: 'oujda-001@fci-audit.local',       fonction: 'Contrôleur Oujda',      role: 'CONTROLEUR',  region: 'OUEJDA' },
        { username: 'OUJDA-002',        authEmail: 'oujda-002@fci-audit.local',       fonction: 'Contrôleur Oujda',      role: 'CONTROLEUR',  region: 'OUEJDA' },
        { username: 'OUJDA-003',        authEmail: 'oujda-003@fci-audit.local',       fonction: 'Contrôleur Oujda',      role: 'CONTROLEUR',  region: 'OUEJDA' }
    ];

    const SIEGE_ROLES = new Set(['ADMIN', 'DIRECTEUR', 'CHEF_SERVICE']);
    const SIEGE_USERNAMES = new Set(
        FCI_USERS.filter(u => u.region === 'SIEGE').map(u => u.username.toLowerCase())
    );
    const SIEGE_FONCTIONS = new Set(
        FCI_USERS.filter(u => u.region === 'SIEGE').map(u => u.fonction.toLowerCase())
    );

    function normaliserRegion(val) {
        let reg = String(val || '').toUpperCase().trim();
        if (reg === 'OUJDA' || reg === 'OUJEDA') reg = 'OUEJDA';
        if (reg === 'LAYOUNE') reg = 'LAAYOUNE';
        if (reg === 'SIÈGE' || reg === 'SIÉGE') reg = 'SIEGE';
        return reg;
    }

    function getCurrentUser() {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.username) return null;
            return parsed;
        } catch (e) {
            return null;
        }
    }

    function isSiegeUser(user = getCurrentUser()) {
        if (!user) return false;
        return normaliserRegion(user.region) === 'SIEGE' || SIEGE_ROLES.has(String(user.role || '').toUpperCase());
    }

    function isAdmin(user = getCurrentUser()) {
        if (!user) return false;
        return String(user.role || '').toUpperCase() === 'ADMIN';
    }

    function isDirecteur(user = getCurrentUser()) {
        if (!user) return false;
        return String(user.role || '').toUpperCase() === 'DIRECTEUR' ||
               String(user.username || '').toLowerCase().trim() === 'directeur-001';
    }

    function isChefService(user = getCurrentUser()) {
        if (!user) return false;
        return String(user.role || '').toUpperCase() === 'CHEF_SERVICE';
    }

    function isControleur(user = getCurrentUser()) {
        if (!user) return false;
        return String(user.role || '').toUpperCase() === 'CONTROLEUR';
    }

    function getSpace(user = getCurrentUser()) {
        if (!user) return 'NONE';
        return isSiegeUser(user) ? 'SIEGE' : 'REGIONAL';
    }

    /**
     * Retourne la liste des comptes contrôleurs régionaux (sans mot de passe),
     * filtrée par région si un code région est fourni.
     * Si la région est 'SIEGE', retourne les 5 Chefs de service.
     */
    function getControllersByRegion(region = '') {
        const targetReg = normaliserRegion(region);
        if (targetReg === 'SIEGE') {
            return getChefsDeService();
        }
        return FCI_USERS
            .filter(u => u.role === 'CONTROLEUR' && (!targetReg || normaliserRegion(u.region) === targetReg))
            .map(u => ({
                username: u.username,
                fonction: u.fonction,
                region: normaliserRegion(u.region),
                role: u.role
            }));
    }

    /**
     * Retourne tous les comptes contrôleurs régionaux (34 comptes, toutes régions confondues).
     */
    function getAllControllers() {
        return FCI_USERS
            .filter(u => u.role === 'CONTROLEUR')
            .map(u => ({
                username: u.username,
                fonction: u.fonction,
                region: normaliserRegion(u.region),
                role: u.role
            }));
    }

    /**
     * Retourne tous les utilisateurs affectables à une mission (contrôleurs régionaux + chefs de service).
     */
    function getAllAssignableUsers() {
        return FCI_USERS
            .filter(u => u.role === 'CONTROLEUR' || u.role === 'CHEF_SERVICE')
            .map(u => ({
                username: u.username,
                fonction: u.fonction,
                region: normaliserRegion(u.region),
                role: u.role
            }));
    }

    /**
     * Retourne tous les collaborateurs du Siège (7 comptes : Admin, Directeur, 5 Chefs de service).
     */
    function getSiegeUsers() {
        return FCI_USERS
            .filter(u => u.region === 'SIEGE' || SIEGE_ROLES.has(u.role))
            .map(u => ({
                username: u.username,
                fonction: u.fonction,
                region: 'SIEGE',
                role: u.role
            }));
    }

    /**
     * Retourne la liste des comptes Chefs de service du Siège (sans mot de passe)
     * pouvant effectuer des contrôles ou vérifications à la demande du Siège.
     */
    function getChefsDeService() {
        return FCI_USERS
            .filter(u => u.role === 'CHEF_SERVICE')
            .map(u => ({
                username: u.username,
                fonction: u.fonction,
                region: normaliserRegion(u.region || 'SIEGE'),
                role: u.role
            }));
    }

    /**
     * Détermine si un enregistrement (mission, constat FC, constat FV, planification)
     * appartient aux données internes du Siège.
     */
    function isRecordFromSiege(record) {
        if (!record || typeof record !== 'object') return false;

        // 1. Marqueur explicite d'espace
        const espace = String(record.espaceSaisie || record.espace || record.scope || '').toUpperCase().trim();
        if (espace === 'SIEGE') return true;
        if (espace === 'REGIONAL') return false;

        // 2. Région de l'auteur ou du contrôleur marquée SIEGE
        const auteurRegion = normaliserRegion(record.auteurRegion || record.controleurRegion || record.creeParRegion || '');
        if (auteurRegion === 'SIEGE') return true;

        // 3. Rôle de l'auteur appartenant au Siège
        const roleAuteur = String(record.creeParRole || record.auteurRole || record.role || '').toUpperCase().trim();
        if (SIEGE_ROLES.has(roleAuteur)) return true;

        // 4. Identifiant de l'auteur appartenant aux comptes Siège
        const candidatsIds = [
            record.creeParId,
            record.auteurId,
            record.controleurId,
            record.username,
            record.identifiant
        ].map(v => String(v || '').toLowerCase().trim()).filter(Boolean);

        if (candidatsIds.some(id => SIEGE_USERNAMES.has(id))) {
            return true;
        }

        // 5. Fallback rétroactif : nom/fonction d'un compte Siège dans controleur / controleurs / auteurFonction
        const candidatsTexte = [
            record.auteurFonction,
            record.controleur,
            Array.isArray(record.controleurs) ? record.controleurs.join(',') : record.controleurs
        ].map(v => String(v || '').toLowerCase().trim()).filter(Boolean);

        for (const txt of candidatsTexte) {
            for (const uSiege of SIEGE_USERNAMES) {
                if (txt.includes(uSiege)) return true;
            }
            for (const fSiege of SIEGE_FONCTIONS) {
                if (txt.includes(fSiege)) return true;
            }
        }

        // 6. Région cible marquée SIEGE
        if (normaliserRegion(record.region) === 'SIEGE') {
            return true;
        }

        return false;
    }

    /**
     * Vérifie si un enregistrement a été vidé/masqué individuellement pour un compte non-admin.
     * L'administrateur voit toujours tous les enregistrements présents en base (son vidage est global).
     */
    function isRecordHiddenForUser(record, user = getCurrentUser()) {
        if (!record || !user) return false;
        if (isAdmin(user)) return false;
        if (!Array.isArray(record.masquePar) || record.masquePar.length === 0) return false;
        const uKey = String(user.username || user.identifiant || '').trim().toLowerCase();
        if (!uKey) return false;
        return record.masquePar.some(id => String(id || '').trim().toLowerCase() === uKey);
    }

    /**
     * Règle d'accès spécifique aux lignes de planification (Feuille 2 - Fiche de Contrôle) :
     * - Tous les membres du Siège (7 comptes) voient toutes les planifications (Siège + Régions).
     * - Une planification émise par le Siège (planifiePar === 'SIEGE') n'est visible côté régional
     *   QUE par les contrôleurs nommément désignés dans controleursAssignes (ex. MARRAKECH-001).
     * - Une planification régionale standard est visible par les contrôleurs de la région concernée.
     */
    function isRecordDeleted(record) {
        return Boolean(record && record.supprime === true);
    }

    function canAccessPlanification(plan, user = getCurrentUser()) {
        if (!user || !plan) return false;
        if (isRecordDeleted(plan)) return false;
        if (isRecordHiddenForUser(plan, user)) return false;
        if (isSiegeUser(user)) return true;

        // Une planification issue du circuit de validation Siège n'est visible par les contrôleurs
        // qu'après sa diffusion officielle (statutWorkflow === 'DIFFUSEE').
        const wf = String(plan.statutWorkflow || '').toUpperCase().trim();
        if (wf && wf !== 'DIFFUSEE') {
            return false;
        }

        const userId = String(user.username || user.identifiant || '').toUpperCase().trim();
        const userRegion = normaliserRegion(user.region);
        const assignes = Array.isArray(plan.controleursAssignes)
            ? plan.controleursAssignes.map(c => String(c || '').toUpperCase().trim()).filter(Boolean)
            : [];
        const ctrlId = String(plan.controleurId || '').toUpperCase().trim();

        const isSiegePlan = String(plan.planifiePar || '').toUpperCase() === 'SIEGE' || isRecordFromSiege(plan);
        if (isSiegePlan) {
            return Boolean(userId) && (assignes.includes(userId) || ctrlId === userId);
        }

        if (!userRegion) return false;
        const targetRegion = normaliserRegion(plan.region || '');
        const homeRegion = normaliserRegion(plan.controleurRegion || plan.auteurRegion || '');

        return (Boolean(targetRegion) && targetRegion === userRegion) ||
               (Boolean(homeRegion) && homeRegion === userRegion) ||
               (Boolean(userId) && (assignes.includes(userId) || ctrlId === userId));
    }

    /**
     * Règle d'accès interrégionale pour les constats et missions exécutées :
     * - Espace Siège : accès global à toutes les données régionales et aux données internes du Siège.
     * - Données internes du Siège : exclusivement accessibles aux utilisateurs autorisés du Siège.
     * - Espace Régional : accès aux données de leur région d'affectation (y compris contrôles hors région)
     *   ET aux contrôles effectués dans leur région par d'autres contrôleurs régionaux.
     */
    function canAccessRecord(record, user = getCurrentUser()) {
        if (!user || !record) return false;
        if (isRecordDeleted(record)) return false;
        if (isRecordHiddenForUser(record, user)) return false;

        if (isSiegeUser(user)) {
            return true;
        }

        if (isRecordFromSiege(record)) {
            return false;
        }

        const userRegion = normaliserRegion(user.region);
        if (!userRegion) return false;

        const targetRegion = normaliserRegion(record.region || '');
        const homeRegion = normaliserRegion(
            record.controleurRegion || record.auteurRegion || record.creeParRegion || ''
        );

        return (Boolean(targetRegion) && targetRegion === userRegion) ||
               (Boolean(homeRegion) && homeRegion === userRegion);
    }

    /**
     * Déduit la région d'appartenance de l'utilisateur ayant réalisé le contrôle
     * (via champs dédiés ou lookup sur FCI_USERS à partir de controleurId / creeParId / auteurId).
     */
    function resolveRecordHomeRegion(record) {
        if (!record || typeof record !== 'object') return '';
        const direct = normaliserRegion(
            record.controleurRegion || record.auteurRegion || record.creeParRegion || ''
        );
        if (direct) return direct;
        const candidates = [
            record.controleurId,
            record.creeParId,
            record.auteurId,
            record.controleur,
            record.creePar
        ].map(v => String(v || '').trim().toLowerCase()).filter(Boolean);
        for (const cand of candidates) {
            const matched = FCI_USERS.find(u =>
                String(u.username || '').toLowerCase() === cand ||
                String(u.fonction || '').toLowerCase() === cand
            );
            if (matched && matched.region) return normaliserRegion(matched.region);
        }
        return '';
    }

    /**
     * Règle stricte des actions Modifier / Suivi / Supprimer (calquée sur GA + interrégional FCI) :
     * Autorisées UNIQUEMENT par :
     *  1) Le Siège (Administrateur, Directeur, 5 Chefs de service)
     *  2) L'utilisateur qui réalise le contrôle (controleurId / creeParId / auteurId / controleur / assigné)
     *  3) La région d'appartenance de l'utilisateur qui réalise le contrôle
     *  4) La région concernée par le contrôle (y compris lors d'un contrôle interrégional)
     */
    function canManageRecord(record, user = getCurrentUser()) {
        if (!record || !user) return false;
        if (isSiegeUser(user)) return true;

        const uName = String(user.username || user.identifiant || '').trim().toLowerCase();
        const uFonc = String(user.fonction || '').trim().toLowerCase();
        const actorFields = [
            record.controleurId,
            record.creeParId,
            record.auteurId,
            record.controleur,
            record.creePar
        ].map(v => String(v || '').trim().toLowerCase()).filter(Boolean);

        if (uName && actorFields.includes(uName)) return true;
        if (uFonc && actorFields.includes(uFonc)) return true;

        if (Array.isArray(record.controleursAssignes)) {
            const assignes = record.controleursAssignes.map(x => String(x || '').trim().toLowerCase());
            if ((uName && assignes.includes(uName)) || (uFonc && assignes.includes(uFonc))) return true;
        }

        // Un enregistrement interne créé par le Siège reste protégé vis-à-vis des comptes régionaux non assignés
        if (isRecordFromSiege(record)) return false;

        const userRegion = normaliserRegion(user.region);
        if (!userRegion) return false;

        const homeRegion = resolveRecordHomeRegion(record);
        const targetRegion = normaliserRegion(record.region || record.regionConcernee || '');

        return (Boolean(homeRegion) && homeRegion === userRegion) ||
               (Boolean(targetRegion) && targetRegion === userRegion);
    }

    function getManageLockMessage(record) {
        const actor = (record && (record.controleurId || record.creeParId || record.controleur || record.creePar)) || 'le contrôleur';
        const homeReg = resolveRecordHomeRegion(record) || 'sa région d\'appartenance';
        const targetReg = normaliserRegion((record && (record.region || record.regionConcernee)) || '') || 'la région contrôlée';
        const regText = (homeReg && targetReg && homeReg !== targetReg)
            ? `sa région (${homeReg}), la région contrôlée (${targetReg})`
            : `la région (${targetReg || homeReg})`;
        return `Action verrouillée (lecture seule) : seuls le contrôleur (${actor}), ${regText} et le Siège peuvent Modifier, faire un Suivi ou Supprimer.`;
    }

    function filterVisibleRecords(records, user = getCurrentUser()) {
        if (!Array.isArray(records)) return [];
        if (!user) return [];
        if (isSiegeUser(user)) return records.filter(item => !isRecordDeleted(item) && !isRecordHiddenForUser(item, user));
        return records.filter(item => canAccessRecord(item, user));
    }

    function filterNotifications(notifications, user = getCurrentUser()) {
        if (!Array.isArray(notifications) || !user) return [];
        const siege = isSiegeUser(user);
        const userId = String(user.username || user.identifiant || '').toUpperCase().trim();
        return notifications.filter(n => {
            if (!n) return false;
            if (isRecordDeleted(n)) return false;
            if (isRecordHiddenForUser(n, user)) return false;
            const dest = String(n.destinataires || 'SIEGE').toUpperCase().trim();
            if (dest === 'SIEGE') return siege;
            if (dest === 'TOUS') return true;
            if (Array.isArray(n.destinatairesIds)) {
                return n.destinatairesIds.some(id => String(id || '').toUpperCase().trim() === userId);
            }
            return siege;
        });
    }

    function filterDatabase(db, user = getCurrentUser()) {
        const safeDb = (db && typeof db === 'object') ? db : {};
        const siege = isSiegeUser(user);
        const rawCamps = Array.isArray(safeDb.campagnesPlanification) ? safeDb.campagnesPlanification : [];
        return {
            ...safeDb,
            missions: filterVisibleRecords(safeDb.missions || [], user),
            constatsControle: filterVisibleRecords(safeDb.constatsControle || [], user),
            constatsEncaisses: filterVisibleRecords(safeDb.constatsEncaisses || [], user),
            planifications: (safeDb.planifications || []).filter(p => canAccessPlanification(p, user)),
            campagnesPlanification: siege ? rawCamps.filter(c => !isRecordDeleted(c) && !isRecordHiddenForUser(c, user)) : [],
            notifications: filterNotifications(safeDb.notifications || [], user)
        };
    }

    function tagRecordWithSpace(record, user = getCurrentUser()) {
        if (!record || typeof record !== 'object') return record;
        if (!user) return record;

        const siege = isSiegeUser(user);
        const userReg = normaliserRegion(user.region);
        const targetReg = normaliserRegion(record.region || '');
        const homeReg = normaliserRegion(record.controleurRegion || record.auteurRegion || userReg);

        return {
            ...record,
            espaceSaisie: siege ? 'SIEGE' : 'REGIONAL',
            auteurId: record.auteurId || user.identifiant || user.username,
            auteurFonction: record.auteurFonction || user.fonction || '',
            auteurRole: record.auteurRole || user.role || '',
            auteurRegion: homeReg,
            controleurRegion: homeReg,
            creeParId: record.creeParId || user.identifiant || user.username,
            creeParRole: record.creeParRole || user.role || '',
            region: targetReg || (siege ? 'SIEGE' : userReg)
        };
    }

    // =========================================================================
    // AUTHENTIFICATION FIREBASE AUTH & LICENCES FIRESTORE (fci-audit-auth)
    // Zéro mot de passe dans le code · Exception permanente : admin-siege
    // État par défaut des 40 comptes collaborateurs : Désactivé (fail-closed)
    // =========================================================================

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyCNf8cxY2IX4iQA5QkvFhd3YgrLloB9CxY",
        authDomain: "fci-audit-auth.firebaseapp.com",
        projectId: "fci-audit-auth",
        storageBucket: "fci-audit-auth.firebasestorage.app",
        messagingSenderId: "270808708",
        appId: "1:270808708:web:cf9ed710bb843ada7534d1"
    };
    const FIREBASE_ADMIN_UID = 'Ma7nq1ZbgxQpGeLczBPEZApWRMr1';
    const FIREBASE_ADMIN_UIDS = ['Ma7nq1ZbgxQpGeLczBPEZApWRMr1', 'p0EWIjwjCSMdROeJayVMpaF1Tf92'];
    const LICENSE_COLLECTION = 'access_licenses';
    const USERS_COLLECTION = 'utilisateurs';
    const DEFAULT_COLLAB_ACTIVE = false;
    const FIREBASE_ADMIN_SESSION_KEY = 'fci_firebase_admin_session_v1';
    const FIREBASE_ADMIN_EMAIL_KEY = 'fci_firebase_admin_email';
    const ACCESS_DENIED_NOTICE_KEY = 'fci_access_denied_msg';
    // Intervalle 60 s : ~19 200 lectures/j max pour 40 comptes sur 8 h (sous quota gratuit Spark 50 000/j)
    const LICENSE_CHECK_INTERVAL_MS = 60000;
    const LICENSE_FETCH_TIMEOUT_MS = 8000;

    const BLOCKED_ACCOUNT_MESSAGE = "Votre compte n'est actuellement pas autorisé à accéder à l'application. Veuillez contacter l'administrateur pour demander son activation.";
    const SERVICE_UNAVAILABLE_MESSAGE = "Le service de vérification des accès est temporairement indisponible. L'accès ne peut pas être accordé par défaut. Veuillez vérifier votre connexion et réessayer.";

    const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;
    const IDENTITY_TOOLKIT_SIGNIN_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`;
    const IDENTITY_TOOLKIT_SIGNUP_URL = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`;
    const IDENTITY_TOOLKIT_UPDATE_URL = `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`;
    const SECURE_TOKEN_REFRESH_URL = `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(FIREBASE_CONFIG.apiKey)}`;

    const REGION_DISPLAY_LABELS = {
        SIEGE: 'Siège',
        CASA: 'Région Casablanca',
        SETTAT: 'Région Settat',
        RABAT: 'Région Rabat',
        TANGER: 'Région Tanger',
        MARRAKECH: 'Région Marrakech',
        AGADIR: 'Région Agadir',
        FES: 'Région Fès',
        MEKNES: 'Région Meknès',
        LAAYOUNE: 'Région Laâyoune',
        OUEJDA: 'Région Oujda'
    };

    function toLicenseDocId(username) {
        return String(username || '').trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_-]/g, '_');
    }

    function getAffectationLabel(region) {
        const key = normaliserRegion(region);
        return REGION_DISPLAY_LABELS[key] || region || 'Région';
    }

    function findDirectoryAccount(identifierInput) {
        const clean = String(identifierInput || '').trim().toLowerCase();
        if (!clean) return null;
        return FCI_USERS.find(u =>
            u.username.toLowerCase() === clean ||
            String(u.authEmail || '').toLowerCase() === clean
        ) || null;
    }

    /**
     * Retourne strictement les 40 comptes collaborateurs gérés (admin-siege exclu, AUCUN mot de passe).
     */
    function getManagedAccounts() {
        return FCI_USERS
            .filter(u => u.role !== 'ADMIN')
            .map((u, idx) => ({
                num: idx + 1,
                docId: toLicenseDocId(u.username),
                username: u.username,
                authEmail: u.authEmail,
                fonction: u.fonction,
                role: u.role,
                region: u.region,
                affectation: getAffectationLabel(u.region),
                espace: u.region === 'SIEGE' ? 'Siège' : 'Région'
            }));
    }

    function getAllDirectoryAccounts() {
        return FCI_USERS.map((u, idx) => ({
            num: idx + 1,
            docId: toLicenseDocId(u.username),
            username: u.username,
            authEmail: u.authEmail,
            fonction: u.fonction,
            role: u.role,
            region: u.region,
            affectation: getAffectationLabel(u.region),
            espace: u.region === 'SIEGE' ? 'Siège' : 'Région'
        }));
    }

    function getManagedAccountByUsername(username) {
        const clean = String(username || '').trim().toLowerCase();
        return getManagedAccounts().find(a => a.username.toLowerCase() === clean) || null;
    }

    async function fetchWithTimeout(url, options = {}, timeoutMs = LICENSE_FETCH_TIMEOUT_MS) {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        try {
            const resp = await fetch(url, {
                cache: 'no-store',
                ...options,
                signal: controller ? controller.signal : undefined
            });
            return resp;
        } finally {
            if (timer) clearTimeout(timer);
        }
    }

    function parseFirestoreLicenseDoc(docJson) {
        const f = docJson && docJson.fields ? docJson.fields : {};
        const active = f.active && typeof f.active.booleanValue === 'boolean'
            ? f.active.booleanValue
            : DEFAULT_COLLAB_ACTIVE;
        const updatedAt = f.updatedAt && f.updatedAt.stringValue ? f.updatedAt.stringValue : null;
        const updatedBy = f.updatedBy && f.updatedBy.stringValue ? f.updatedBy.stringValue : null;
        return { active, updatedAt, updatedBy };
    }

    // --- Gestion JWT Firebase (session volatile utilisateur + session Admin) ---

    function saveUserSessionObject(sessionData) {
        try {
            localStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(ACCESS_DENIED_NOTICE_KEY);
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        } catch (e) {}
    }

    function getFirebaseAdminSession() {
        try {
            const raw = sessionStorage.getItem(FIREBASE_ADMIN_SESSION_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.idToken && parsed.uid) return parsed;
            }
            const cur = getCurrentUser();
            if (cur && isAdmin(cur) && cur.idToken && cur.uid) {
                return {
                    uid: cur.uid,
                    email: cur.authEmail || '',
                    idToken: cur.idToken,
                    refreshToken: cur.refreshToken || '',
                    expiresAt: cur.expiresAt || 0
                };
            }
            return null;
        } catch (e) {
            return null;
        }
    }

    function saveFirebaseAdminSession(data) {
        try {
            sessionStorage.setItem(FIREBASE_ADMIN_SESSION_KEY, JSON.stringify(data));
            if (data && data.email) {
                localStorage.setItem(FIREBASE_ADMIN_EMAIL_KEY, data.email);
            }
            const cur = getCurrentUser();
            if (cur && isAdmin(cur) && data && data.idToken) {
                saveUserSessionObject({
                    ...cur,
                    uid: data.uid || cur.uid,
                    authEmail: data.email || cur.authEmail,
                    idToken: data.idToken,
                    refreshToken: data.refreshToken || cur.refreshToken || '',
                    expiresAt: data.expiresAt || cur.expiresAt || 0
                });
            }
        } catch (e) {}
    }

    function clearFirebaseAdminSession() {
        try {
            sessionStorage.removeItem(FIREBASE_ADMIN_SESSION_KEY);
        } catch (e) {}
    }

    function getSavedFirebaseAdminEmail() {
        try {
            return localStorage.getItem(FIREBASE_ADMIN_EMAIL_KEY) || 'aitbaba74@gmail.com';
        } catch (e) {
            return 'aitbaba74@gmail.com';
        }
    }

    async function refreshFirebaseToken(refreshToken) {
        const resp = await fetchWithTimeout(SECURE_TOKEN_REFRESH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`
        });
        if (!resp.ok) {
            throw new Error("Session Firebase expirée. Veuillez vous reconnecter.");
        }
        const refreshed = await resp.json();
        return {
            idToken: refreshed.id_token,
            refreshToken: refreshed.refresh_token || refreshToken,
            expiresAt: Date.now() + (Number(refreshed.expires_in || 3600) * 1000)
        };
    }

    /**
     * Retourne un JWT Firebase Auth valide pour l'utilisateur connecté (Admin ou Collaborateur),
     * avec rafraîchissement transparent avant expiration.
     */
    async function ensureValidUserIdToken() {
        const cur = getCurrentUser();
        if (!cur) return null;
        if (cur.idToken && Date.now() < (cur.expiresAt || 0) - 60000) {
            return cur.idToken;
        }
        if (isAdmin(cur)) {
            const adminSess = getFirebaseAdminSession();
            if (adminSess && adminSess.idToken && Date.now() < (adminSess.expiresAt || 0) - 60000) {
                return adminSess.idToken;
            }
            if (adminSess && adminSess.refreshToken) {
                const ref = await refreshFirebaseToken(adminSess.refreshToken);
                saveFirebaseAdminSession({ ...adminSess, ...ref });
                return ref.idToken;
            }
        }
        if (cur.refreshToken) {
            const ref = await refreshFirebaseToken(cur.refreshToken);
            saveUserSessionObject({ ...cur, ...ref });
            return ref.idToken;
        }
        return cur.idToken || null;
    }

    async function ensureValidAdminIdToken() {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Accès refusé : opération réservée exclusivement à l'administrateur.");
        }
        const sess = getFirebaseAdminSession();
        if (!sess || !sess.idToken) {
            throw new Error("Session Administrateur Firebase non déverrouillée.");
        }
        if (Date.now() < (sess.expiresAt || 0) - 60000) {
            return sess.idToken;
        }
        if (!sess.refreshToken) {
            clearFirebaseAdminSession();
            throw new Error("Session Firebase expirée. Veuillez vous réauthentifier.");
        }
        try {
            const ref = await refreshFirebaseToken(sess.refreshToken);
            const updated = { ...sess, ...ref };
            saveFirebaseAdminSession(updated);
            return updated.idToken;
        } catch (e) {
            clearFirebaseAdminSession();
            throw e;
        }
    }

    /**
     * Vérifie l'état de licence d'un compte collaborateur dans Firebase Firestore.
     * - Compte Administrateur : toujours autorisé (exception permanente, sans requête).
     * - Document absent (404) : traité comme Désactivé (DEFAULT_COLLAB_ACTIVE = false).
     * - Indisponibilité réseau / erreur serveur : fail-closed (ok: false, active: false).
     */
    async function checkAccountLicense(username, explicitIdToken = null) {
        const cleanUser = String(username || '').trim();
        const userRec = FCI_USERS.find(u => u.username.toLowerCase() === cleanUser.toLowerCase());
        if (userRec && userRec.role === 'ADMIN') {
            return { ok: true, active: true, adminExempt: true, exists: true, updatedAt: null, updatedBy: null };
        }
        const docId = toLicenseDocId(userRec ? userRec.username : cleanUser);
        if (!docId) {
            return { ok: true, active: false, exists: false, updatedAt: null, updatedBy: null };
        }

        let token = explicitIdToken;
        if (!token) {
            try { token = await ensureValidUserIdToken(); } catch (e) { token = null; }
        }

        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const url = `${FIRESTORE_BASE_URL}/${LICENSE_COLLECTION}/${encodeURIComponent(docId)}`;
        try {
            const resp = await fetchWithTimeout(url, { method: 'GET', headers });
            if (resp.status === 404) {
                return { ok: true, active: DEFAULT_COLLAB_ACTIVE, exists: false, updatedAt: null, updatedBy: null };
            }
            if (resp.ok) {
                const json = await resp.json();
                const parsed = parseFirestoreLicenseDoc(json);
                return { ok: true, active: parsed.active, exists: true, updatedAt: parsed.updatedAt, updatedBy: parsed.updatedBy };
            }
            return {
                ok: false,
                active: false,
                unavailable: true,
                status: resp.status,
                message: SERVICE_UNAVAILABLE_MESSAGE
            };
        } catch (err) {
            return {
                ok: false,
                active: false,
                unavailable: true,
                error: err && err.message ? err.message : 'Network error',
                message: SERVICE_UNAVAILABLE_MESSAGE
            };
        }
    }

    async function fetchUserProfileFromFirestore(uid, idToken) {
        if (!uid || !idToken) return null;
        try {
            const resp = await fetchWithTimeout(
                `${FIRESTORE_BASE_URL}/${USERS_COLLECTION}/${encodeURIComponent(uid)}`,
                { method: 'GET', headers: { Authorization: `Bearer ${idToken}` } }
            );
            if (!resp.ok) return null;
            const docJson = await resp.json();
            const f = docJson.fields || {};
            return {
                uid,
                username: f.username?.stringValue || f.identifiant?.stringValue || '',
                fonction: f.fonction?.stringValue || f.nomComplet?.stringValue || '',
                role: f.role?.stringValue || '',
                region: f.region?.stringValue || '',
                authEmail: f.authEmail?.stringValue || '',
                licenseDocId: f.licenseDocId?.stringValue || '',
                actif: f.actif ? Boolean(f.actif.booleanValue) : true
            };
        } catch (e) {
            return null;
        }
    }

    async function signInFirebaseAdmin(emailInput, passwordInput) {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            return { success: false, message: "Accès refusé : authentification réservée à l'administrateur." };
        }
        const email = String(emailInput || '').trim();
        const password = String(passwordInput || '');
        if (!email || !password) {
            return { success: false, message: "Veuillez saisir votre adresse e-mail et votre mot de passe Administrateur Firebase." };
        }
        try {
            const resp = await fetchWithTimeout(IDENTITY_TOOLKIT_SIGNIN_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, returnSecureToken: true })
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok) {
                const errCode = data && data.error && data.error.message ? data.error.message : '';
                if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/i.test(errCode)) {
                    return { success: false, message: "Adresse e-mail ou mot de passe Administrateur Firebase incorrect." };
                }
                if (/TOO_MANY_ATTEMPTS/i.test(errCode)) {
                    return { success: false, message: "Trop de tentatives. Veuillez patienter quelques instants avant de réessayer." };
                }
                return { success: false, message: `Échec de l'authentification Firebase (${errCode || resp.status}).` };
            }

            let isAuthorizedAdmin = FIREBASE_ADMIN_UIDS.includes(data.localId);
            if (!isAuthorizedAdmin && data.localId && data.idToken) {
                const profile = await fetchUserProfileFromFirestore(data.localId, data.idToken);
                if (profile && profile.role === 'ADMIN' && profile.actif === true) {
                    isAuthorizedAdmin = true;
                }
            }

            if (!isAuthorizedAdmin) {
                clearFirebaseAdminSession();
                return { success: false, message: "Ce compte Firebase n'est pas autorisé comme Administrateur FCI." };
            }

            const sessionObj = {
                uid: data.localId,
                email: data.email || email,
                idToken: data.idToken,
                refreshToken: data.refreshToken || '',
                expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000)
            };
            saveFirebaseAdminSession(sessionObj);
            return { success: true, email: sessionObj.email, uid: sessionObj.uid };
        } catch (err) {
            return { success: false, message: SERVICE_UNAVAILABLE_MESSAGE };
        }
    }

    async function fetchAllManagedLicenses() {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Accès refusé : liste réservée à l'administrateur.");
        }
        const accounts = getManagedAccounts();
        const adminSess = getFirebaseAdminSession();
        const remoteMap = {};

        if (adminSess && adminSess.idToken) {
            const idToken = await ensureValidAdminIdToken();
            const resp = await fetchWithTimeout(`${FIRESTORE_BASE_URL}/${LICENSE_COLLECTION}?pageSize=100`, {
                method: 'GET',
                headers: { Authorization: `Bearer ${idToken}` }
            });
            if (resp.status === 401 || resp.status === 403) {
                clearFirebaseAdminSession();
                throw new Error(
                    resp.status === 403
                        ? "Accès refusé par les Règles Firestore (403 PERMISSION_DENIED sur access_licenses). Vérifiez que les Règles Firestore sont bien publiées."
                        : "Session Firebase expirée (401). Veuillez déverrouiller à nouveau."
                );
            }
            if (!resp.ok) {
                throw new Error(`Erreur Firestore (${resp.status}) lors de la lecture des licences.`);
            }
            const json = await resp.json();
            const docs = Array.isArray(json.documents) ? json.documents : [];
            docs.forEach(doc => {
                const nameParts = String(doc.name || '').split('/');
                const docId = decodeURIComponent(nameParts[nameParts.length - 1] || '');
                if (docId) {
                    const parsed = parseFirestoreLicenseDoc(doc);
                    remoteMap[docId] = { ...parsed, synced: true };
                }
            });
        } else {
            // Aperçu en lecture seule si l'admin n'a pas encore de jeton Firebase actif
            const results = await Promise.all(accounts.map(acc => checkAccountLicense(acc.username)));
            results.forEach((res, i) => {
                if (res.ok) {
                    remoteMap[accounts[i].docId] = {
                        active: res.active,
                        updatedAt: res.updatedAt,
                        updatedBy: res.updatedBy,
                        synced: res.exists
                    };
                }
            });
        }

        return accounts.map(acc => {
            const st = remoteMap[acc.docId];
            return {
                ...acc,
                active: st ? Boolean(st.active) : DEFAULT_COLLAB_ACTIVE,
                syncedInFirestore: Boolean(st && st.synced),
                updatedAt: st ? st.updatedAt : null,
                updatedBy: st ? st.updatedBy : null
            };
        });
    }

    async function setAccountLicense(username, targetActive) {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Opération refusée : seul l'administrateur peut modifier les accès.");
        }
        const acc = getManagedAccountByUsername(username);
        if (!acc) {
            throw new Error("Compte introuvable ou exclu de la gestion des licences (le compte Administrateur ne peut pas être modifié).");
        }
        const idToken = await ensureValidAdminIdToken();
        const nowIso = new Date().toISOString();
        const body = {
            fields: {
                username: { stringValue: acc.username },
                fonction: { stringValue: acc.fonction },
                role: { stringValue: acc.role },
                region: { stringValue: acc.region },
                affectation: { stringValue: acc.affectation },
                active: { booleanValue: Boolean(targetActive) },
                updatedAt: { stringValue: nowIso },
                updatedBy: { stringValue: curUser.username }
            }
        };

        const url = `${FIRESTORE_BASE_URL}/${LICENSE_COLLECTION}/${encodeURIComponent(acc.docId)}`;
        const resp = await fetchWithTimeout(url, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${idToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (resp.status === 401 || resp.status === 403) {
            throw new Error("Modification refusée par les règles de sécurité Firestore (PERMISSION_DENIED).");
        }
        if (!resp.ok) {
            throw new Error(`Erreur Firestore (${resp.status}) lors de l'enregistrement.`);
        }
        return {
            success: true,
            username: acc.username,
            docId: acc.docId,
            active: Boolean(targetActive),
            updatedAt: nowIso,
            updatedBy: curUser.username
        };
    }

    async function initializeMissingLicenses(onProgress) {
        const list = await fetchAllManagedLicenses();
        const missing = list.filter(item => !item.syncedInFirestore);
        let done = 0;
        for (const item of missing) {
            await setAccountLicense(item.username, DEFAULT_COLLAB_ACTIVE);
            done++;
            if (typeof onProgress === 'function') {
                try { onProgress(done, missing.length, item.username); } catch (e) {}
            }
        }
        return { initialized: done, total: list.length };
    }

    async function setAllManagedLicenses(targetActive, onProgress) {
        const accounts = getManagedAccounts();
        let done = 0;
        for (const acc of accounts) {
            await setAccountLicense(acc.username, Boolean(targetActive));
            done++;
            if (typeof onProgress === 'function') {
                try { onProgress(done, accounts.length, acc.username); } catch (e) {}
            }
        }
        return { updated: done, active: Boolean(targetActive) };
    }

    // --- Assistant Administrateur : Provisionnement des 40 comptes dans Firebase Auth ---

    function generateStrongPassword(username) {
        const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        const lower = 'abcdefghijkmnopqrstuvwxyz';
        const digits = '23456789';
        const syms = '@#*!';
        const all = upper + lower + digits + syms;
        const pick = (pool) => {
            if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
                const arr = new Uint32Array(1);
                crypto.getRandomValues(arr);
                return pool[arr[0] % pool.length];
            }
            return pool[Math.floor(Math.random() * pool.length)];
        };
        const prefix = String(username || 'FCI').replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'FCI';
        let body = pick(upper) + pick(lower) + pick(digits) + pick(syms);
        for (let i = 0; i < 6; i++) body += pick(all);
        return `${prefix}-${body}`;
    }

    async function fetchProvisionedProfiles() {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Accès refusé : liste des profils réservée à l'administrateur.");
        }
        const idToken = await ensureValidAdminIdToken();
        const resp = await fetchWithTimeout(`${FIRESTORE_BASE_URL}/${USERS_COLLECTION}?pageSize=100`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${idToken}` }
        });
        if (!resp.ok) {
            throw new Error(`Erreur Firestore (${resp.status}) lors de la lecture des profils.`);
        }
        const json = await resp.json();
        const docs = Array.isArray(json.documents) ? json.documents : [];
        const byUsername = {};
        docs.forEach(doc => {
            const parts = String(doc.name || '').split('/');
            const uid = decodeURIComponent(parts[parts.length - 1] || '');
            const f = doc.fields || {};
            const uname = f.username?.stringValue || f.identifiant?.stringValue || '';
            if (uname) {
                byUsername[uname.toLowerCase()] = {
                    uid,
                    username: uname,
                    authEmail: f.authEmail?.stringValue || '',
                    role: f.role?.stringValue || '',
                    region: f.region?.stringValue || '',
                    licenseDocId: f.licenseDocId?.stringValue || '',
                    actif: f.actif ? Boolean(f.actif.booleanValue) : true,
                    createdAt: f.createdAt?.stringValue || f.dateCreation?.stringValue || null
                };
            }
        });
        return getManagedAccounts().map(acc => {
            const existing = byUsername[acc.username.toLowerCase()] || null;
            return {
                ...acc,
                provisioned: Boolean(existing),
                uid: existing ? existing.uid : null,
                createdAt: existing ? existing.createdAt : null
            };
        });
    }

    async function provisionSingleAccount(username, customPassword) {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Opération refusée : provisionnement réservé à l'administrateur.");
        }
        const acc = getManagedAccountByUsername(username);
        if (!acc) {
            throw new Error("Compte collaborateur introuvable.");
        }
        const adminToken = await ensureValidAdminIdToken();
        const password = String(customPassword || '').trim() || generateStrongPassword(acc.username);

        const signUpResp = await fetchWithTimeout(IDENTITY_TOOLKIT_SIGNUP_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: acc.authEmail,
                password: password,
                returnSecureToken: true
            })
        });
        const signUpData = await signUpResp.json().catch(() => ({}));
        if (!signUpResp.ok) {
            const errCode = signUpData?.error?.message || '';
            if (/EMAIL_EXISTS/i.test(errCode)) {
                return { status: 'ALREADY_EXISTS', username: acc.username, authEmail: acc.authEmail, fonction: acc.fonction, affectation: acc.affectation };
            }
            throw new Error(`Erreur création Firebase Auth pour ${acc.username} : ${errCode || signUpResp.status}`);
        }

        const newUid = signUpData.localId;
        const nowIso = new Date().toISOString();
        const profilePayload = {
            fields: {
                username: { stringValue: acc.username },
                identifiant: { stringValue: acc.username },
                fonction: { stringValue: acc.fonction },
                nomComplet: { stringValue: acc.fonction },
                role: { stringValue: acc.role },
                region: { stringValue: acc.region },
                espace: { stringValue: acc.region === 'SIEGE' ? 'SIEGE' : 'REGIONAL' },
                authEmail: { stringValue: acc.authEmail },
                licenseDocId: { stringValue: acc.docId },
                actif: { booleanValue: true },
                createdAt: { stringValue: nowIso },
                createdBy: { stringValue: curUser.username }
            }
        };

        const profResp = await fetchWithTimeout(
            `${FIRESTORE_BASE_URL}/${USERS_COLLECTION}/${encodeURIComponent(newUid)}`,
            {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(profilePayload)
            }
        );
        if (!profResp.ok) {
            throw new Error(`Compte Auth créé (${newUid}) mais échec écriture profil Firestore (${profResp.status}).`);
        }

        // Initialiser la licence à Désactivé uniquement si le document n'existe pas encore
        const licCheck = await checkAccountLicense(acc.username, adminToken);
        if (licCheck.ok && !licCheck.exists) {
            await setAccountLicense(acc.username, DEFAULT_COLLAB_ACTIVE);
        }

        return {
            status: 'CREATED',
            num: acc.num,
            username: acc.username,
            authEmail: acc.authEmail,
            fonction: acc.fonction,
            affectation: acc.affectation,
            uid: newUid,
            password: password
        };
    }

    async function provisionAllMissingAccounts(onProgress) {
        const list = await fetchProvisionedProfiles();
        const targets = list.filter(a => !a.provisioned);
        const created = [];
        const skipped = [];
        let done = 0;

        for (const acc of targets) {
            const res = await provisionSingleAccount(acc.username);
            if (res.status === 'CREATED') {
                created.push(res);
            } else {
                skipped.push(res);
            }
            done++;
            if (typeof onProgress === 'function') {
                try { onProgress(done, targets.length, acc.username, res.status); } catch (e) {}
            }
        }
        return { created, skipped, totalTargets: targets.length };
    }

    /**
     * Liste les 41 comptes (Admin + 40 collaborateurs) avec la date de dernier changement
     * de mot de passe enregistrée dans Firestore (sans jamais stocker aucun mot de passe).
     * Réservé exclusivement à l'administrateur.
     */
    async function fetchPasswordManagementStatus() {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Accès refusé : gestion des mots de passe réservée exclusivement à l'administrateur.");
        }
        const idToken = await ensureValidAdminIdToken();
        const resp = await fetchWithTimeout(`${FIRESTORE_BASE_URL}/${USERS_COLLECTION}?pageSize=100`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${idToken}` }
        });
        if (!resp.ok) {
            throw new Error(`Erreur Firestore (${resp.status}) lors de la lecture des profils.`);
        }
        const json = await resp.json();
        const docs = Array.isArray(json.documents) ? json.documents : [];
        const byUsername = {};
        const byEmail = {};
        const byUid = {};
        docs.forEach(doc => {
            const parts = String(doc.name || '').split('/');
            const uid = decodeURIComponent(parts[parts.length - 1] || '');
            const f = doc.fields || {};
            const entry = {
                uid,
                username: f.username?.stringValue || f.identifiant?.stringValue || '',
                authEmail: f.authEmail?.stringValue || f.email?.stringValue || '',
                passwordUpdatedAt: f.passwordUpdatedAt?.stringValue || null,
                passwordUpdatedBy: f.passwordUpdatedBy?.stringValue || null
            };
            if (uid) byUid[uid] = entry;
            if (entry.username) byUsername[entry.username.toLowerCase()] = entry;
            if (entry.authEmail) byEmail[entry.authEmail.toLowerCase()] = entry;
        });

        const adminSession = getFirebaseAdminSession();
        const activeAdminEmail = (adminSession && adminSession.email) || getSavedFirebaseAdminEmail() || 'aitbaba74@gmail.com';

        return getAllDirectoryAccounts().map(acc => {
            const isAdm = acc.role === 'ADMIN' || acc.username.toLowerCase() === 'admin-siege';
            const resolvedEmail = isAdm ? activeAdminEmail : acc.authEmail;
            const existing = byUsername[acc.username.toLowerCase()]
                || byEmail[resolvedEmail.toLowerCase()]
                || (isAdm && adminSession && adminSession.uid ? byUid[adminSession.uid] : null)
                || null;
            return {
                ...acc,
                isAdminAccount: isAdm,
                authEmail: resolvedEmail,
                uid: existing ? existing.uid : (isAdm && adminSession ? adminSession.uid : null),
                provisioned: isAdm ? true : Boolean(existing),
                passwordUpdatedAt: existing ? existing.passwordUpdatedAt : null,
                passwordUpdatedBy: existing ? existing.passwordUpdatedBy : null
            };
        });
    }

    /**
     * Permet EXCLUSIVEMENT à l'Administrateur de modifier le mot de passe d'un compte
     * via Google Firebase Auth (vérification de l'ancien mot de passe puis mise à jour
     * sécurisée par accounts:update). Ne stocke jamais le mot de passe en clair.
     */
    async function adminChangeAccountPassword(username, oldPassword, newPassword) {
        const curUser = getCurrentUser();
        if (!curUser || !isAdmin(curUser)) {
            throw new Error("Opération refusée : seul l'administrateur peut modifier les mots de passe.");
        }
        const adminToken = await ensureValidAdminIdToken();
        const adminSession = getFirebaseAdminSession();

        const acc = findDirectoryAccount(username);
        if (!acc) {
            throw new Error("Compte introuvable dans l'annuaire FCI.");
        }

        const oldPwd = String(oldPassword || '').trim();
        const newPwd = String(newPassword || '').trim();
        if (!oldPwd) {
            throw new Error("Veuillez saisir l'ancien mot de passe du compte.");
        }
        if (!newPwd) {
            throw new Error("Veuillez saisir le nouveau mot de passe.");
        }
        if (newPwd.length < 6) {
            throw new Error("Le nouveau mot de passe doit contenir au moins 6 caractères (8+ recommandés).");
        }
        if (newPwd === oldPwd) {
            throw new Error("Le nouveau mot de passe doit être différent de l'ancien mot de passe.");
        }

        const isAdmTarget = acc.role === 'ADMIN' || acc.username.toLowerCase() === 'admin-siege';
        const targetEmail = isAdmTarget
            ? ((adminSession && adminSession.email) || getSavedFirebaseAdminEmail() || 'aitbaba74@gmail.com')
            : acc.authEmail;

        // Étape 1 : Vérifier l'ancien mot de passe auprès de Google Firebase Auth
        const signInResp = await fetchWithTimeout(IDENTITY_TOOLKIT_SIGNIN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: targetEmail,
                password: oldPwd,
                returnSecureToken: true
            })
        });
        const signInData = await signInResp.json().catch(() => ({}));
        if (!signInResp.ok || !signInData.idToken) {
            const errCode = signInData?.error?.message || '';
            if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|USER_NOT_FOUND/i.test(errCode)) {
                throw new Error(`Ancien mot de passe incorrect pour « ${acc.username} » (ou compte non encore provisionné).`);
            }
            if (/TOO_MANY_ATTEMPTS_TRY_LATER/i.test(errCode)) {
                throw new Error("Trop de tentatives pour ce compte. Veuillez patienter quelques minutes.");
            }
            throw new Error(`Vérification impossible pour « ${acc.username} » (${errCode || signInResp.status}).`);
        }

        const targetUid = signInData.localId;

        // Étape 2 : Appliquer le nouveau mot de passe sur le serveur Google Firebase Auth
        const updateResp = await fetchWithTimeout(IDENTITY_TOOLKIT_UPDATE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                idToken: signInData.idToken,
                password: newPwd,
                returnSecureToken: true
            })
        });
        const updateData = await updateResp.json().catch(() => ({}));
        if (!updateResp.ok) {
            const errCode = updateData?.error?.message || '';
            if (/WEAK_PASSWORD/i.test(errCode)) {
                throw new Error("Mot de passe trop faible : utilisez au moins 6 caractères (8+ recommandés avec lettres et chiffres).");
            }
            throw new Error(`Échec de la mise à jour Firebase Auth (${errCode || updateResp.status}).`);
        }

        // Si l'administrateur change son propre mot de passe, rafraîchir sa session active sans déconnexion
        let activeAdminToken = adminToken;
        if (isAdmTarget && updateData.idToken) {
            const newExpiresAt = Date.now() + (Number(updateData.expiresIn || 3600) * 1000);
            const newRefresh = updateData.refreshToken || (adminSession ? adminSession.refreshToken : '');
            const refreshedAdmin = {
                uid: targetUid,
                email: targetEmail,
                idToken: updateData.idToken,
                refreshToken: newRefresh,
                expiresAt: newExpiresAt
            };
            saveFirebaseAdminSession(refreshedAdmin);
            saveUserSessionObject({
                ...curUser,
                idToken: updateData.idToken,
                refreshToken: newRefresh,
                expiresAt: newExpiresAt
            });
            activeAdminToken = updateData.idToken;
        }

        // Étape 3 : Enregistrer uniquement la date et l'opérateur dans Firestore (ZÉRO mot de passe stocké)
        const nowIso = new Date().toISOString();
        if (targetUid && activeAdminToken) {
            const maskQuery = 'updateMask.fieldPaths=passwordUpdatedAt&updateMask.fieldPaths=passwordUpdatedBy';
            await fetchWithTimeout(
                `${FIRESTORE_BASE_URL}/${USERS_COLLECTION}/${encodeURIComponent(targetUid)}?${maskQuery}`,
                {
                    method: 'PATCH',
                    headers: { Authorization: `Bearer ${activeAdminToken}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        fields: {
                            passwordUpdatedAt: { stringValue: nowIso },
                            passwordUpdatedBy: { stringValue: curUser.username }
                        }
                    })
                }
            ).catch(() => {});

            // Journal d'audit Administrateur (sans jamais écrire aucun mot de passe)
            const logId = `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            await fetchWithTimeout(
                `${FIRESTORE_BASE_URL}/fci_audit_logs/${encodeURIComponent(logId)}`,
                {
                    method: 'PATCH',
                    headers: { Authorization: `Bearer ${activeAdminToken}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        fields: {
                            logId: { stringValue: logId },
                            action: { stringValue: 'PASSWORD_CHANGED' },
                            operator: { stringValue: curUser.username },
                            targetUser: { stringValue: acc.username },
                            details: { stringValue: `Mot de passe modifié par l'administrateur (${targetEmail})` },
                            timestamp: { stringValue: nowIso }
                        }
                    })
                }
            ).catch(() => {});
        }

        return {
            success: true,
            username: acc.username,
            authEmail: targetEmail,
            fonction: acc.fonction,
            affectation: getAffectationLabel(acc.region),
            uid: targetUid,
            updatedAt: nowIso,
            updatedBy: curUser.username
        };
    }

    // =========================================================================
    // AUTHENTIFICATION 100 % FIREBASE AUTH (ZÉRO MOT DE PASSE LOCAL)
    // =========================================================================

    function createSessionForUser(accountMeta, authData) {
        const espace = accountMeta.region === 'SIEGE' ? 'SIEGE' : 'REGIONAL';
        const expiresAt = authData && authData.expiresIn
            ? Date.now() + (Number(authData.expiresIn) * 1000)
            : (Date.now() + 3600 * 1000);

        const sessionData = {
            uid: authData ? authData.localId : '',
            username: accountMeta.username,
            identifiant: accountMeta.username,
            authEmail: (authData && authData.email) || accountMeta.authEmail || '',
            fonction: accountMeta.fonction,
            role: accountMeta.role,
            region: accountMeta.region,
            espace: espace,
            licenseDocId: toLicenseDocId(accountMeta.username),
            idToken: authData ? authData.idToken : '',
            refreshToken: authData ? (authData.refreshToken || '') : '',
            expiresAt: expiresAt,
            loginTime: new Date().toISOString()
        };

        saveUserSessionObject(sessionData);

        if (accountMeta.role === 'ADMIN' && authData && authData.idToken) {
            saveFirebaseAdminSession({
                uid: authData.localId,
                email: authData.email || accountMeta.authEmail,
                idToken: authData.idToken,
                refreshToken: authData.refreshToken || '',
                expiresAt: expiresAt
            });
        }
        return sessionData;
    }

    function login() {
        return {
            success: false,
            code: 'ASYNC_REQUIRED',
            message: "Utilisez la connexion sécurisée Firebase (loginAsync)."
        };
    }

    /**
     * Connexion 100 % Firebase Auth + contrôle de licence Firestore :
     * 1. Convertit l'identifiant habituel (ex. CASA-001, admin-siege) vers son authEmail Firebase.
     * 2. Vérifie les identifiants côté serveur Google Firebase (signInWithPassword).
     * 3. Exception permanente pour admin-siege (accès direct + déverrouillage automatique Feuille 8).
     * 4. Pour les 40 comptes collaborateurs : contrôle Firestore obligatoire (fail-closed).
     */
    async function loginAsync(usernameInput, passwordInput) {
        const cleanUser = String(usernameInput || '').trim();
        const cleanPass = String(passwordInput || '');
        if (!cleanUser || !cleanPass) {
            return { success: false, code: 'INVALID_CREDENTIALS', message: "Nom d'utilisateur ou mot de passe incorrect." };
        }

        const dirAccount = findDirectoryAccount(cleanUser);
        let candidateEmail = dirAccount ? dirAccount.authEmail : (cleanUser.includes('@') ? cleanUser : '');
        if (!candidateEmail) {
            return { success: false, code: 'INVALID_CREDENTIALS', message: "Nom d'utilisateur ou mot de passe incorrect." };
        }

        let authData = null;
        try {
            const resp = await fetchWithTimeout(IDENTITY_TOOLKIT_SIGNIN_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: candidateEmail,
                    password: cleanPass,
                    returnSecureToken: true
                })
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok) {
                const errCode = data?.error?.message || '';
                if (/TOO_MANY_ATTEMPTS/i.test(errCode)) {
                    return { success: false, code: 'TOO_MANY_ATTEMPTS', message: "Trop de tentatives infructueuses. Veuillez patienter quelques instants." };
                }
                if (/USER_DISABLED/i.test(errCode)) {
                    return { success: false, code: 'ACCOUNT_DISABLED', disabled: true, message: BLOCKED_ACCOUNT_MESSAGE };
                }
                return { success: false, code: 'INVALID_CREDENTIALS', message: "Nom d'utilisateur ou mot de passe incorrect." };
            }
            authData = data;
        } catch (err) {
            return {
                success: false,
                code: 'SERVICE_UNAVAILABLE',
                unavailable: true,
                message: SERVICE_UNAVAILABLE_MESSAGE
            };
        }

        // Récupérer le profil officiel Firestore si disponible
        const remoteProfile = await fetchUserProfileFromFirestore(authData.localId, authData.idToken);
        const isAdminUid = FIREBASE_ADMIN_UIDS.includes(authData.localId) ||
            (remoteProfile && remoteProfile.role === 'ADMIN' && remoteProfile.actif === true);

        let resolvedAccount = dirAccount;
        if (!resolvedAccount && isAdminUid) {
            resolvedAccount = FCI_USERS.find(u => u.role === 'ADMIN');
        } else if (!resolvedAccount && remoteProfile && remoteProfile.username) {
            resolvedAccount = findDirectoryAccount(remoteProfile.username) || {
                username: remoteProfile.username,
                authEmail: authData.email || candidateEmail,
                fonction: remoteProfile.fonction || remoteProfile.username,
                role: remoteProfile.role || 'CONTROLEUR',
                region: remoteProfile.region || 'CASA'
            };
        }

        if (!resolvedAccount) {
            return { success: false, code: 'INVALID_CREDENTIALS', message: "Ce compte n'est associé à aucun profil FCI autorisé." };
        }

        // Règle particulière Administrateur : toujours actif, jamais soumis au contrôle de licence
        if (isAdminUid || resolvedAccount.role === 'ADMIN') {
            if (!isAdminUid) {
                return { success: false, code: 'INVALID_CREDENTIALS', message: "Ce compte n'est pas autorisé comme Administrateur FCI." };
            }
            const adminMeta = {
                ...FCI_USERS.find(u => u.role === 'ADMIN'),
                authEmail: authData.email || candidateEmail
            };
            const sessionData = createSessionForUser(adminMeta, authData);
            return { success: true, user: sessionData, adminExempt: true };
        }

        // Contrôle obligatoire de la licence dans Firestore avec le JWT de l'utilisateur
        const licenseRes = await checkAccountLicense(resolvedAccount.username, authData.idToken);
        if (!licenseRes.ok) {
            return {
                success: false,
                code: 'SERVICE_UNAVAILABLE',
                unavailable: true,
                message: licenseRes.message || SERVICE_UNAVAILABLE_MESSAGE
            };
        }

        if (!licenseRes.active) {
            return {
                success: false,
                code: 'ACCOUNT_DISABLED',
                disabled: true,
                message: BLOCKED_ACCOUNT_MESSAGE
            };
        }

        const sessionData = createSessionForUser(resolvedAccount, authData);
        return { success: true, user: sessionData, license: licenseRes };
    }

    function logout(deniedMessage) {
        try {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(FIREBASE_ADMIN_SESSION_KEY);
            localStorage.removeItem(SESSION_KEY);
            if (deniedMessage) {
                sessionStorage.setItem(ACCESS_DENIED_NOTICE_KEY, String(deniedMessage));
            }
        } catch (e) {}
        const loginTarget = window.location.pathname.toLowerCase().includes('/video-fci-v2/') ? '../login.html' : 'login.html';
        window.location.replace(loginTarget);
    }

    function consumeAccessDeniedNotice() {
        try {
            const msg = sessionStorage.getItem(ACCESS_DENIED_NOTICE_KEY);
            if (msg) {
                sessionStorage.removeItem(ACCESS_DENIED_NOTICE_KEY);
                return msg;
            }
        } catch (e) {}
        return '';
    }

    // =========================================================================
    // GARDE DE SESSION TEMPS RÉEL (FAIL-CLOSED) & INJECTION MENU ADMIN
    // =========================================================================

    function injectColorPreservationStyle() {
        if (document.getElementById('fciColorPreservationStyle')) return;
        try {
            const style = document.createElement('style');
            style.id = 'fciColorPreservationStyle';
            style.textContent = [
                'html, :root, body { color-scheme: light only !important; forced-color-adjust: none !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }',
                '*, *::before, *::after { forced-color-adjust: none !important; }',
                'button, .btn, .tdb-blue-btn, .workflow-step-btn, .admin-tab-btn, .sidebar-sublink, .profile-pill, .tab-btn { -webkit-appearance: none; appearance: none; forced-color-adjust: none !important; }'
            ].join('\n');
            (document.head || document.documentElement).appendChild(style);
        } catch (e) {}
    }
    injectColorPreservationStyle();

    function injectPrehideStyle() {
        if (document.getElementById('fciLicensePrehideStyle')) return;
        try {
            const style = document.createElement('style');
            style.id = 'fciLicensePrehideStyle';
            style.textContent = 'body > *:not(#fciLicenseGuardOverlay) { visibility: hidden !important; }';
            (document.head || document.documentElement).appendChild(style);
        } catch (e) {}
    }

    function removePrehideStyle() {
        const s = document.getElementById('fciLicensePrehideStyle');
        if (s && s.parentNode) s.parentNode.removeChild(s);
    }

    function showGuardOverlay(mode, message, retryCallback) {
        let overlay = document.getElementById('fciLicenseGuardOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'fciLicenseGuardOverlay';
            overlay.style.cssText = [
                'position:fixed', 'inset:0', 'z-index:2147483647',
                'background:linear-gradient(135deg,#002244 0%,#003366 100%)',
                'display:flex', 'align-items:center', 'justify-content:center',
                'padding:24px', 'font-family:"Plus Jakarta Sans",system-ui,sans-serif',
                'color:#FFFFFF', 'visibility:visible'
            ].join(';');
            (document.body || document.documentElement).appendChild(overlay);
        }

        if (mode === 'loading') {
            overlay.innerHTML = `
                <div style="background:#FFFFFF;color:#1E293B;max-width:440px;width:100%;border-radius:12px;padding:28px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.35);border-top:5px solid #EAAA00;">
                    <div style="font-size:1.8rem;color:#003366;margin-bottom:12px;">
                        <i class="fa-solid fa-shield-halved"></i>
                    </div>
                    <h2 style="font-size:1.05rem;font-weight:800;color:#003366;margin-bottom:8px;">Vérification de l'autorisation d'accès...</h2>
                    <p style="font-size:0.84rem;color:#64748B;line-height:1.5;">Contrôle sécurisé de votre compte en cours. Veuillez patienter.</p>
                </div>`;
        } else {
            overlay.innerHTML = `
                <div style="background:#FFFFFF;color:#1E293B;max-width:480px;width:100%;border-radius:12px;padding:28px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.35);border-top:5px solid #DC2626;">
                    <div style="font-size:2rem;color:#DC2626;margin-bottom:12px;">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                    </div>
                    <h2 style="font-size:1.08rem;font-weight:800;color:#991B1B;margin-bottom:10px;">Vérification des accès indisponible</h2>
                    <p style="font-size:0.86rem;color:#334155;line-height:1.6;margin-bottom:20px;">${String(message || SERVICE_UNAVAILABLE_MESSAGE)}</p>
                    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                        <button type="button" id="btnFciRetryLicense" style="padding:10px 18px;border:none;border-radius:7px;background:#003366;color:#FFFFFF;font-family:inherit;font-size:0.85rem;font-weight:700;cursor:pointer;">
                            Réessayer
                        </button>
                        <button type="button" id="btnFciBackLogin" style="padding:10px 18px;border:1px solid #CBD5E1;border-radius:7px;background:#F8FAFC;color:#334155;font-family:inherit;font-size:0.85rem;font-weight:700;cursor:pointer;">
                            Retour à la connexion
                        </button>
                    </div>
                </div>`;
            const btnRetry = document.getElementById('btnFciRetryLicense');
            const btnBack = document.getElementById('btnFciBackLogin');
            if (btnRetry && typeof retryCallback === 'function') {
                btnRetry.addEventListener('click', () => {
                    showGuardOverlay('loading');
                    retryCallback();
                });
            }
            if (btnBack) {
                btnBack.addEventListener('click', () => logout());
            }
        }
    }

    function removeGuardOverlay() {
        removePrehideStyle();
        const overlay = document.getElementById('fciLicenseGuardOverlay');
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }

    function injecterProfilSidebar(user) {
        const sidebar = document.querySelector('.sidebar');
        if (!sidebar || document.getElementById('fciUserSessionBox')) return;

        const footer = sidebar.querySelector('.sidebar-footer');
        const box = document.createElement('div');
        box.id = 'fciUserSessionBox';
        box.style.cssText = [
            'margin: 10px 12px;',
            'padding: 10px 12px;',
            'background: rgba(0, 0, 0, 0.28);',
            'border: 1px solid rgba(234, 170, 0, 0.45);',
            'border-radius: 6px;',
            'color: #FFFFFF;',
            'font-size: 0.76rem;',
            'line-height: 1.4;'
        ].join('');

        const badgePerimetre = isSiegeUser(user)
            ? '<span style="display:inline-block;margin-top:4px;padding:2px 7px;border-radius:4px;background:#EAAA00;color:#002244;font-weight:800;font-size:0.68rem;">ESPACE SIÈGE · VISIBILITÉ GLOBALE</span>'
            : `<span style="display:inline-block;margin-top:4px;padding:2px 7px;border-radius:4px;background:#0284C7;color:#FFFFFF;font-weight:800;font-size:0.68rem;">ESPACE RÉGIONAL · ${user.region}</span>`;

        box.innerHTML = `
            <div style="display:flex;align-items:center;gap:7px;font-weight:800;color:#FDE68A;">
                <i class="fa-solid fa-user-shield"></i>
                <span>${user.username}</span>
            </div>
            <div style="color:rgba(255,255,255,0.85);font-size:0.72rem;margin-top:2px;">${user.fonction}</div>
            <div>${badgePerimetre}</div>
            <button type="button" id="btnFciLogout" style="margin-top:9px;width:100%;padding:6px 10px;border:none;border-radius:5px;background:#DC2626;color:#FFFFFF;font-family:inherit;font-size:0.74rem;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;">
                <i class="fa-solid fa-right-from-bracket"></i> Déconnexion
            </button>
        `;

        if (footer) {
            sidebar.insertBefore(box, footer);
        } else {
            sidebar.appendChild(box);
        }

        document.getElementById('btnFciLogout').addEventListener('click', () => logout());
    }

    /**
     * Injecte dynamiquement le lien « 8. Gestion des accès » dans le menu latéral
     * EXCLUSIVEMENT pour l'administrateur (sans modifier aucune des 7 feuilles HTML existantes).
     */
    function injecterLienGestionAccesAdmin(user) {
        if (!user || !isAdmin(user)) return;
        try {
            if (document.querySelector('.sidebar a[href="GestionAcces.html"]')) return;
            const guideLink = document.querySelector('.sidebar a[href="GuideUtilisation.html"]');
            const navList = guideLink ? guideLink.closest('ul') : document.querySelector('.sidebar ul');
            if (!navList) return;

            const li = document.createElement('li');
            if (window.location.pathname.toLowerCase().endsWith('gestionacces.html')) {
                li.className = 'active';
            }
            li.innerHTML = `<a href="GestionAcces.html" data-fci-admin-only="true"><span>8. Gestion des accès</span><span class="badge-status badge-active badge-actif" style="background:#EAAA00;color:#002244;font-weight:800;">Admin</span></a>`;
            navList.appendChild(li);
        } catch (e) {}
    }

    function masquerPagesAdminSiNonAdmin(user) {
        if (!user || isAdmin(user)) return;
        try {
            const links = document.querySelectorAll('.sidebar a[href]');
            links.forEach(a => {
                const href = String(a.getAttribute('href') || '').trim().toLowerCase();
                if (
                    href === 'index.html' || href.endsWith('/index.html') ||
                    href === 'gestionacces.html' || href.endsWith('/gestionacces.html')
                ) {
                    const li = a.closest('li');
                    if (li) {
                        li.remove();
                    } else {
                        a.remove();
                    }
                }
            });
        } catch (e) {}
    }

    let licenseMonitorTimer = null;
    let licenseCheckInFlight = false;

    async function enforceCollaboratorLicense(user, isInitial) {
        if (!user || isAdmin(user)) return true;
        if (licenseCheckInFlight) return true;
        licenseCheckInFlight = true;
        try {
            // Vérification de la présence d'un jeton Firebase Auth valide (empêche les sessions forgées)
            let token = null;
            try { token = await ensureValidUserIdToken(); } catch (e) { token = null; }
            if (!token) {
                injectPrehideStyle();
                logout("Votre session sécurisée a expiré. Veuillez vous reconnecter.");
                return false;
            }
            const res = await checkAccountLicense(user.username, token);
            if (!res.ok) {
                injectPrehideStyle();
                showGuardOverlay('unavailable', res.message || SERVICE_UNAVAILABLE_MESSAGE, () => {
                    enforceCollaboratorLicense(user, isInitial);
                });
                return false;
            }
            if (!res.active) {
                injectPrehideStyle();
                logout(BLOCKED_ACCOUNT_MESSAGE);
                return false;
            }
            removeGuardOverlay();
            return true;
        } finally {
            licenseCheckInFlight = false;
        }
    }

    function startCollaboratorLicenseMonitor(user) {
        if (!user || isAdmin(user)) return;
        if (licenseMonitorTimer) clearInterval(licenseMonitorTimer);
        licenseMonitorTimer = setInterval(() => {
            if (getCurrentUser()) {
                enforceCollaboratorLicense(user, false);
            }
        }, LICENSE_CHECK_INTERVAL_MS);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && getCurrentUser()) {
                enforceCollaboratorLicense(user, false);
            }
        });
    }

    const pathLower = window.location.pathname.toLowerCase();
    const isLoginPage = pathLower.endsWith('login.html');
    const isVideoPage = pathLower.includes('/video-fci-v2/');
    const isReferentielPage = !isVideoPage && (pathLower.endsWith('index.html') || pathLower.endsWith('/'));
    const isGestionAccesPage = pathLower.endsWith('gestionacces.html');
    const currentUser = getCurrentUser();

    if (!isLoginPage && !isVideoPage && !currentUser) {
        window.location.replace('login.html');
    } else if (!isLoginPage && currentUser && (isReferentielPage || isGestionAccesPage) && !isAdmin(currentUser)) {
        injectPrehideStyle();
        window.location.replace('Planification.html');
    } else if (!isLoginPage && currentUser) {
        if (!isAdmin(currentUser)) {
            // Masquage immédiat avant affichage des données métier tant que Firestore n'a pas confirmé l'accès
            injectPrehideStyle();
        }
        document.addEventListener('DOMContentLoaded', async () => {
            masquerPagesAdminSiNonAdmin(currentUser);
            injecterLienGestionAccesAdmin(currentUser);
            injecterProfilSidebar(currentUser);

            if (isAdmin(currentUser)) {
                window.dispatchEvent(new CustomEvent('fci-auth-ready', { detail: currentUser }));
            } else {
                showGuardOverlay('loading');
                const allowed = await enforceCollaboratorLicense(currentUser, true);
                if (allowed) {
                    startCollaboratorLicenseMonitor(currentUser);
                    window.dispatchEvent(new CustomEvent('fci-auth-ready', { detail: currentUser }));
                }
            }
        });
    }

    window.FCILicenseService = {
        FIREBASE_CONFIG,
        FIREBASE_ADMIN_UID,
        FIREBASE_ADMIN_UIDS,
        FIRESTORE_BASE_URL,
        LICENSE_COLLECTION,
        USERS_COLLECTION,
        LICENSE_CHECK_INTERVAL_MS,
        DEFAULT_COLLAB_ACTIVE,
        BLOCKED_ACCOUNT_MESSAGE,
        SERVICE_UNAVAILABLE_MESSAGE,
        toLicenseDocId,
        getManagedAccounts,
        getAllDirectoryAccounts,
        checkAccountLicense,
        ensureValidUserIdToken,
        ensureValidAdminIdToken,
        getFirebaseAdminSession,
        clearFirebaseAdminSession,
        getSavedFirebaseAdminEmail,
        signInFirebaseAdmin,
        fetchAllManagedLicenses,
        setAccountLicense,
        initializeMissingLicenses,
        setAllManagedLicenses,
        generateStrongPassword,
        fetchProvisionedProfiles,
        provisionSingleAccount,
        provisionAllMissingAccounts,
        fetchPasswordManagementStatus,
        adminChangeAccountPassword,
        verifyActiveSessionNow: () => enforceCollaboratorLicense(getCurrentUser(), false)
    };

    window.FCIAuth = {
        getCurrentUser,
        getSpace,
        login,
        loginAsync,
        logout,
        consumeAccessDeniedNotice,
        ensureValidUserIdToken,
        isSiege: (u) => isSiegeUser(u),
        isAdmin: (u) => isAdmin(u),
        isDirecteur: (u) => isDirecteur(u),
        isChefService: (u) => isChefService(u),
        isControleur: (u) => isControleur(u),
        isRecordHiddenForUser,
        isRecordFromSiege,
        canAccessRecord,
        canManageRecord,
        getManageLockMessage,
        resolveRecordHomeRegion,
        canAccessPlanification,
        filterVisibleRecords,
        filterDatabase,
        tagRecordWithSpace,
        normaliserRegion,
        getControllersByRegion,
        getAllControllers,
        getAllAssignableUsers,
        getSiegeUsers,
        getChefsDeService,
        getManagedAccounts,
        getAllDirectoryAccounts,
        getAllUsersCount: () => FCI_USERS.length
    };

    // ==================== PROTECTION ANTI-CAPTURE & ANTI-IMPRESSION (NON-ADMIN UNIQUEMENT) ====================
    function initSecurityProtectionFCI() {
        try {
            const u = getCurrentUser();
            if (!u || isAdmin(u) || String(u.username || '').toLowerCase() === 'admin-siege') {
                return; // Aucune restriction pour l'administrateur
            }
            if (window.__fciSecurityProtected) return;
            window.__fciSecurityProtected = true;

            const styleEl = document.createElement('style');
            styleEl.id = 'fci-sec-style';
            styleEl.textContent = `
                body.fci-sec-blurred > *:not(#fci-sec-watermark) {
                    filter: blur(14px) !important;
                    transition: filter 0.12s ease !important;
                }
                #fci-sec-watermark {
                    position: fixed;
                    inset: 0;
                    pointer-events: none !important;
                    z-index: 99999;
                    overflow: hidden;
                    user-select: none;
                    -webkit-user-select: none;
                }
                #fci-sec-watermark-grid {
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 90px 40px;
                    transform: rotate(-28deg);
                    align-items: center;
                    justify-items: center;
                }
                .fci-wm-item {
                    font-family: 'Plus Jakarta Sans', Arial, sans-serif;
                    font-size: 13px;
                    font-weight: 800;
                    color: rgba(15, 23, 42, 0.085);
                    white-space: nowrap;
                    letter-spacing: 0.04em;
                    text-align: center;
                    pointer-events: none !important;
                }
                @media print {
                    body > * { display: none !important; }
                    body::before {
                        content: "Impression désactivée — Document protégé FCI V2 (Accès réservé à l'Administrateur)";
                        display: block !important;
                        padding: 48px;
                        text-align: center;
                        font-size: 18pt;
                        font-weight: 800;
                        color: #DC2626;
                        font-family: Arial, sans-serif;
                    }
                }
            `;
            (document.head || document.documentElement).appendChild(styleEl);

            const fullName = String(u.fullName || u.nom || u.username || 'Utilisateur').trim();
            const roleLabel = String(u.roleLabel || u.role || u.profile || 'Utilisateur').trim();

            const mountWatermark = () => {
                if (!document.body || document.getElementById('fci-sec-watermark')) return;
                const wm = document.createElement('div');
                wm.id = 'fci-sec-watermark';
                wm.setAttribute('aria-hidden', 'true');
                const grid = document.createElement('div');
                grid.id = 'fci-sec-watermark-grid';
                wm.appendChild(grid);
                document.body.appendChild(wm);

                const updateWmText = () => {
                    const nowStr = new Date().toLocaleString('fr-FR', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                    });
                    const txt = `${fullName} · ${roleLabel} · ${nowStr}`;
                    grid.innerHTML = Array.from({ length: 24 }, () => `<div class="fci-wm-item">${txt.replace(/</g, '&lt;')}</div>`).join('');
                };
                updateWmText();
                setInterval(updateWmText, 30000);
            };

            if (document.body) mountWatermark();
            else document.addEventListener('DOMContentLoaded', mountWatermark);

            let tempBlurTimer = null;
            const triggerTempBlur = (ms = 2500) => {
                if (!document.body) return;
                document.body.classList.add('fci-sec-blurred');
                clearTimeout(tempBlurTimer);
                tempBlurTimer = setTimeout(() => {
                    if (!document.hidden && document.hasFocus()) {
                        document.body.classList.remove('fci-sec-blurred');
                    }
                }, ms);
            };

            // Blocage copie, couper, clic droit, Ctrl+C, Ctrl+P, PrintScreen
            document.addEventListener('copy', (e) => e.preventDefault(), true);
            document.addEventListener('cut', (e) => e.preventDefault(), true);
            document.addEventListener('contextmenu', (e) => e.preventDefault(), true);

            const handleKey = (e) => {
                const key = String(e.key || '').toLowerCase();
                if ((e.ctrlKey || e.metaKey) && (key === 'c' || key === 'p' || key === 's')) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                }
                if (e.key === 'PrintScreen' || e.keyCode === 44) {
                    e.preventDefault();
                    triggerTempBlur(2500);
                    try { navigator.clipboard && navigator.clipboard.writeText && navigator.clipboard.writeText(''); } catch (_) {}
                }
            };
            document.addEventListener('keydown', handleKey, true);
            document.addEventListener('keyup', handleKey, true);

            // Floutage automatique lorsque l'onglet perd le focus
            window.addEventListener('blur', () => {
                if (document.body) document.body.classList.add('fci-sec-blurred');
            });
            window.addEventListener('focus', () => {
                if (document.body && !document.hidden) document.body.classList.remove('fci-sec-blurred');
            });
            document.addEventListener('visibilitychange', () => {
                if (!document.body) return;
                if (document.hidden) document.body.classList.add('fci-sec-blurred');
                else if (document.hasFocus()) document.body.classList.remove('fci-sec-blurred');
            });
        } catch (err) {}
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSecurityProtectionFCI);
    } else {
        initSecurityProtectionFCI();
    }
})();
