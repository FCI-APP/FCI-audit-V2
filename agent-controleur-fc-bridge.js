/**
 * FCI V2 — Pont complet Agent Contrôleur IA (AC) pour la Feuille 3 : Fiche de Contrôle Terrain (FC)
 * Direction Contrôle Générale — Division Contrôle Permanent — Barid Al-Maghrib
 *
 * Particularités FC gérées nativement :
 * - Multi-PC : sélecteur de Point de Contrôle (PC #1, PC #2, ... ou « Tous les PC de la fiche »)
 * - Métriques par PC : POP, ECH, OK, KO, TC (%), Statut, Processus, Risque, Contrôle, PC
 * - Règle stricte : « Avis du Chef de Centre » (avisResponsable) est FACULTATIF, saisi par le
 *   Chef de Centre et JAMAIS rempli ni modifié par l'Agent IA (lu uniquement en lecture seule pour
 *   l'assistant Suivi 2ᵉ contrôle).
 * - Compatibilité complète : Moteur Expert Barid 100 % hors-ligne + IA Cloud Hybride optionnelle
 *   (configurée par l'Admin dans GestionAcces.html#tabAgentIA).
 */
(function () {
    'use strict';

    const PROPOSALS_SESSION_KEY = 'fci_v2_ac_active_proposals_v1';
    const undoStack = [];
    let reformulerIterCount = 0;
    let activeMicController = null;
    let activeAudioRecorder = null;
    let activeProposals = [];
    let chatHistory = [];
    let selectedPcValue = '0';

    function loadProposals() {
        try {
            const raw = sessionStorage.getItem(PROPOSALS_SESSION_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr.slice(0, 8) : [];
        } catch (e) {
            return [];
        }
    }

    function saveProposals(list) {
        activeProposals = Array.isArray(list) ? list.slice(0, 8) : [];
        try {
            sessionStorage.setItem(PROPOSALS_SESSION_KEY, JSON.stringify(activeProposals));
        } catch (e) {}
        renderActiveProposalsBar();
    }

    function esc(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getMission() {
        try {
            if (typeof window.getMissionDataFC === 'function') return window.getMissionDataFC();
        } catch (e) {}
        return null;
    }

    function getPoints() {
        const m = getMission();
        return (m && Array.isArray(m.pointsControle)) ? m.pointsControle : [];
    }

    function getItemValSafe(item, keys) {
        if (!item || typeof item !== 'object') return '';
        for (const k of keys) {
            if (item[k] !== undefined && item[k] !== null && String(item[k]).trim() !== '') {
                return String(item[k]).trim();
            }
        }
        return '';
    }

    function getSelectedPcIndices() {
        const pts = getPoints();
        if (pts.length === 0) return [];
        const sel = document.getElementById('ac-fc-pc-select');
        const val = sel ? sel.value : selectedPcValue;
        if (val === 'ALL') return pts.map((_, i) => i);
        const idx = parseInt(val, 10);
        if (!isNaN(idx) && idx >= 0 && idx < pts.length) return [idx];
        return [0];
    }

    function getPrimaryPcIndex() {
        const idxs = getSelectedPcIndices();
        return idxs.length > 0 ? idxs[0] : -1;
    }

    function getWritingOptions() {
        const level = document.getElementById('ac-writing-level')?.value || 'STANDARD';
        const style = document.getElementById('ac-writing-style')?.value || 'AUTO';
        return {
            niveauRedaction: level,
            styleExpression: style,
            styleTexte: style,
            directives: activeProposals.join(' ; '),
            propositionsActives: activeProposals.slice()
        };
    }

    function syncPcSelectorFromMission(forceIndex = null) {
        const sel = document.getElementById('ac-fc-pc-select');
        const ctxEl = document.getElementById('ac-fc-pc-context');
        if (!sel) return;

        const pts = getPoints();
        const prev = forceIndex !== null ? String(forceIndex) : (sel.value || selectedPcValue || '0');

        if (pts.length === 0) {
            sel.innerHTML = '<option value="">Aucun PC chargé sur la fiche (cliquez sur « Mode démo » ou chargez depuis Planification / BDD)</option>';
            selectedPcValue = '';
            if (ctxEl) {
                ctxEl.innerHTML = '<span style="color:#64748B;">Aucun point de contrôle actif. Sélectionnez une mission (Planification / BDD) ou utilisez le bouton <strong>Mode démo</strong> pour tester l\'Agent Contrôleur IA.</span>';
            }
            return;
        }

        let html = '';
        pts.forEach((p, idx) => {
            const proc = getItemValSafe(p, ['Processus', 'processus']) || 'Contrôle';
            const pcTitle = getItemValSafe(p, ['Points de contrôle', 'Point de contrôle', 'pc']) || `Point de contrôle #${idx + 1}`;
            const shortPc = pcTitle.length > 68 ? pcTitle.slice(0, 68) + '…' : pcTitle;
            const ev = p.eval || {};
            const tc = ev.tauxConformite !== undefined ? `${ev.tauxConformite}%` : '0%';
            html += `<option value="${idx}">PC #${idx + 1} — [${esc(proc)}] ${esc(shortPc)} (TC: ${esc(tc)} · KO: ${ev.nombreKo || 0})</option>`;
        });
        if (pts.length > 1) {
            html += `<option value="ALL">📋 Tous les PC de la fiche (${pts.length} PC — Traitement global)</option>`;
        }
        sel.innerHTML = html;

        if (prev === 'ALL' && pts.length > 1) {
            sel.value = 'ALL';
        } else {
            const num = parseInt(prev, 10);
            sel.value = (!isNaN(num) && num >= 0 && num < pts.length) ? String(num) : '0';
        }
        selectedPcValue = sel.value;
        renderPcContextStrip();
    }

    function renderPcContextStrip() {
        const ctxEl = document.getElementById('ac-fc-pc-context');
        if (!ctxEl) return;
        const pts = getPoints();
        if (pts.length === 0) return;

        const selVal = document.getElementById('ac-fc-pc-select')?.value || '0';
        if (selVal === 'ALL') {
            const totPop = pts.reduce((a, p) => a + (parseFloat(p.eval?.population) || 0), 0);
            const totEch = pts.reduce((a, p) => a + (parseFloat(p.eval?.echantillon) || 0), 0);
            const totOk = pts.reduce((a, p) => a + (parseFloat(p.eval?.nombreOk) || 0), 0);
            const totKo = pts.reduce((a, p) => a + (parseFloat(p.eval?.nombreKo) || 0), 0);
            const avgTc = pts.length > 0
                ? (pts.reduce((a, p) => a + (parseFloat(p.eval?.tauxConformite) || 0), 0) / pts.length).toFixed(1)
                : '0.0';
            ctxEl.innerHTML = `
                <span class="ac-fc-chip ac-fc-chip-main"><i class="fa-solid fa-layer-group"></i> Mode Global : ${pts.length} PC</span>
                <span class="ac-fc-chip">POP cumulée : <strong>${totPop}</strong></span>
                <span class="ac-fc-chip">ECH cumulé : <strong>${totEch}</strong></span>
                <span class="ac-fc-chip">OK : <strong style="color:#059669;">${totOk}</strong></span>
                <span class="ac-fc-chip">KO : <strong style="color:#DC2626;">${totKo}</strong></span>
                <span class="ac-fc-chip">TC moyen : <strong>${avgTc}%</strong></span>
                <span class="ac-fc-chip ac-fc-chip-lock"><i class="fa-solid fa-shield-halved"></i> Avis Chef de Centre : exclu IA (facultatif)</span>
            `;
            return;
        }

        const idx = parseInt(selVal, 10);
        const p = pts[idx];
        if (!p) return;
        const ev = p.eval || {};
        const proc = getItemValSafe(p, ['Processus', 'processus']) || '--';
        const pcTitle = getItemValSafe(p, ['Points de contrôle', 'Point de contrôle', 'pc']) || '--';
        ctxEl.innerHTML = `
            <span class="ac-fc-chip ac-fc-chip-main"><i class="fa-solid fa-crosshairs"></i> Cible : PC #${idx + 1}</span>
            <span class="ac-fc-chip">Processus : <strong>${esc(proc)}</strong></span>
            <span class="ac-fc-chip">POP : <strong>${ev.population || 0}</strong></span>
            <span class="ac-fc-chip">ECH : <strong>${ev.echantillon || 0}</strong></span>
            <span class="ac-fc-chip">OK : <strong style="color:#059669;">${ev.nombreOk || 0}</strong></span>
            <span class="ac-fc-chip">KO : <strong style="color:#DC2626;">${ev.nombreKo || 0}</strong></span>
            <span class="ac-fc-chip">TC : <strong>${ev.tauxConformite || '0.00'}%</strong></span>
            <span class="ac-fc-chip ac-fc-chip-lock"><i class="fa-solid fa-shield-halved"></i> Avis Chef de Centre : exclu IA</span>
            <div style="width:100%;font-size:0.74rem;color:#334155;margin-top:2px;"><strong>PC :</strong> ${esc(pcTitle)}</div>
        `;
    }

    function normaliserNombresDictee(texte) {
        let s = String(texte || '');
        // Convertir chiffres arabes orientaux ٠-٩ en 0-9
        s = s.replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));
        // Normaliser variantes vocales fréquentes de KO / OK
        s = s.replace(/\bk\s*[\.\-\s]\s*o\b/gi, 'KO')
             .replace(/\b(?:chaos|cao|khao|cas\s+o)\b/gi, 'KO')
             .replace(/\bo\s*[\.\-\s]\s*k\b/gi, 'OK')
             .replace(/\b(?:okay|okey)\b/gi, 'OK');
        // Convertir les nombres simples dictés en toutes lettres (français)
        const wordsMap = {
            'zéro': '0', 'zero': '0', 'aucun': '0', 'aucune': '0',
            'un': '1', 'une': '1', 'deux': '2', 'trois': '3', 'quatre': '4',
            'cinq': '5', 'six': '6', 'sept': '7', 'huit': '8', 'neuf': '9',
            'dix': '10', 'onze': '11', 'douze': '12', 'treize': '13', 'quatorze': '14',
            'quinze': '15', 'seize': '16', 'dix-sept': '17', 'dix-huit': '18', 'dix-neuf': '19',
            'vingt': '20', 'trente': '30', 'quarante': '40', 'cinquante': '50',
            'soixante': '60', 'soixante-dix': '70', 'quatre-vingt': '80', 'quatre-vingts': '80',
            'quatre-vingt-dix': '90', 'cent': '100', 'mille': '1000'
        };
        // Remplacer uniquement dans les contextes numériques (proches de pop/ech/ok/ko/dossiers/anomalies/conformes/sur/égal/de)
        // Note: en JS, \b ne fonctionne pas devant les lettres accentuées (é, à) -> utiliser (?<![a-zA-ZÀ-ÿ0-9_])
        const keysPattern = Object.keys(wordsMap).sort((a, b) => b.length - a.length).join('|');
        const ctxAfter = new RegExp(`((?:^|[^a-zA-ZÀ-ÿ0-9_])(?:pop(?:ulation)?|ech(?:antillon)?|[eé]chantillons?|ok|ko|conformes?|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?|sur|est\\s+de|[eé]gale?\\s*[aà]?|nombre\\s+de)(?![a-zA-ZÀ-ÿ0-9_])[^\\d\\n]{0,18}?)(?<![a-zA-ZÀ-ÿ0-9_])(${keysPattern})(?![a-zA-ZÀ-ÿ0-9_])`, 'gi');
        s = s.replace(ctxAfter, (_, pre, w) => `${pre}${wordsMap[w.toLowerCase()] || w}`);
        const ctxBefore = new RegExp(`(?<![a-zA-ZÀ-ÿ0-9_])(${keysPattern})(\\s+(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|ok\\b|ko\\b|conformes?|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?))`, 'gi');
        s = s.replace(ctxBefore, (_, w, post) => `${wordsMap[w.toLowerCase()] || w}${post}`);
        return s;
    }

    function completerMetriquesFC(rawMetrics, existingEval = null) {
        if (!rawMetrics || typeof rawMetrics !== 'object') return null;
        const ev = (existingEval && typeof existingEval === 'object') ? existingEval : {};
        const cardPop = parseInt(ev.population, 10) || 0;
        const cardEch = parseInt(ev.echantillon, 10) || 0;

        const cleanInt = (v) => (v !== null && v !== undefined && v !== '' && !isNaN(parseInt(v, 10)) && parseInt(v, 10) >= 0) ? parseInt(v, 10) : null;
        const pop = cleanInt(rawMetrics.population);
        const ech = cleanInt(rawMetrics.echantillon);
        const ok = cleanInt(rawMetrics.nombreOk);
        const ko = cleanInt(rawMetrics.nombreKo);

        if (pop === null && ech === null && ok === null && ko === null) return null;

        let fPop = pop !== null ? pop : (cardPop > 0 ? cardPop : null);
        let fEch = ech !== null ? ech : (cardEch > 0 ? cardEch : null);
        let fOk = ok;
        let fKo = ko;

        if (fEch === null && fOk !== null && fKo !== null) fEch = fOk + fKo;

        // Contrôle d'intégrité strict : l'échantillon (ECH) ne peut jamais dépasser la population (POP)
        if (fPop !== null && fEch !== null && fEch > fPop) {
            return {
                population: fPop,
                echantillon: fEch,
                nombreOk: fOk,
                nombreKo: fKo,
                tauxConformite: null,
                echExceedsPop: true,
                rawPop: fPop,
                rawEch: fEch
            };
        }

        if (fEch !== null && fOk === null && fKo !== null) fOk = Math.max(0, fEch - fKo);
        if (fEch !== null && fKo === null && fOk !== null) fKo = Math.max(0, fEch - fOk);
        if (fPop === null && fEch !== null) fPop = fEch;
        if (fEch !== null && fOk !== null && fOk > fEch) fOk = fEch;
        if (fEch !== null && fOk !== null) fKo = Math.max(0, fEch - fOk);

        const tc = (fEch && fEch > 0 && fOk !== null) ? ((fOk / fEch) * 100).toFixed(2) : null;
        return { population: fPop, echantillon: fEch, nombreOk: fOk, nombreKo: fKo, tauxConformite: tc, echExceedsPop: false };
    }

    /**
     * Extrait les chiffres POP / ECH / OK / KO éventuellement mentionnés dans un brouillon ou dictée vocale.
     * Si un seul élément (OK ou KO) est saisi, utilise l'ECH / POP déjà renseigné dans la carte PC pour déduire l'autre valeur et le TC (%).
     */
    function extraireChiffresFC(texte, existingEval = null) {
        const s = normaliserNombresDictee(texte).trim();
        if (!s) return null;

        const findNum = (regexList) => {
            for (const rx of regexList) {
                const m = s.match(rx);
                if (m && m[1] !== undefined) {
                    const n = parseInt(String(m[1]).replace(/\s+/g, ''), 10);
                    if (!isNaN(n) && n >= 0) return n;
                }
            }
            return null;
        };

        const sep = `(?:\\s*(?:[:=,\\-]|est\\s+de|est|[eé]gale?\\s*[aà]?|de|d'|du|[aà])\\s*|\\s+)`;
        const optUnit = `(?:\\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas))?`;
        const optParen = `(?:\\s*\\([^)]{1,18}\\))?`;
        const notNextOkKo = `(?!\\s*(?:ko|ok|conformes?|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?)\\b)`;
        const pop = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?(?:pop(?:ulation)?(?:\\s+totale)?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+(?:\\s\\d{3})*)`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?)\s*(?:au\s+total|en\s+population|global(?:e|ement)?)/i
        ]);
        const ech = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?(?:ech(?:antillon)?|[eé]chantillons?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+(?:\\s\\d{3})*)`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?)\s*(?:contr[oô]l[eé]s?|v[eé]rifi[eé]s?|examin[eé]s?|test[eé]s?|[eé]chantillonn[eé]s?)/i,
            /(?:^|[^a-zA-ZÀ-ÿ0-9_])sur\s+(?:un\s+[eé]chantillon\s+de\s+)?(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas)?(?![a-zA-ZÀ-ÿ0-9_])/i
        ]);
        let ok = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?${optUnit.replace('(?:\\s*', '(?:')}\\s*(?:ok|conformes?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+)${notNextOkKo}`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas)?\s*(?:sont\s+)?(?:conformes?|ok\b)/i
        ]);
        let ko = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?${optUnit.replace('(?:\\s*', '(?:')}\\s*(?:ko|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+)${notNextOkKo}`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas)?\s*(?:sont\s+)?(?:ko\b|non[\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?)/i
        ]);

        // Expressions courtes « RAS », « 100% ok », « tout conforme »
        if (ok === null && ko === null && /\b(ras|aucune?\s+anomalie|tout\s+(?:est\s+)?(?:ok|conforme)|100\s*%\s*(?:ok|conforme)?)\b/i.test(s)) {
            ko = 0;
        }

        return completerMetriquesFC({ population: pop, echantillon: ech, nombreOk: ok, nombreKo: ko }, existingEval);
    }

    function buildVirtualRecordFromPC(idx) {
        const m = getMission() || {};
        const meta = m.metadata || {};
        const pts = getPoints();
        const p = pts[idx];
        if (!p) return null;
        const ev = p.eval || {};
        const proc = getItemValSafe(p, ['Processus', 'processus']);
        const risque = getItemValSafe(p, ['Intitulé du risque', 'Intitulé risque', 'risque']);
        const controle = getItemValSafe(p, ['Intitulé Contrôle', 'Intitulé de contrôle', 'controle']);
        const pcTitle = getItemValSafe(p, ['Points de contrôle', 'Point de contrôle', 'pc']);
        const stMap = { CLOTURE: 'Clôturée', NON_CLOTURE: 'Non clôturée', EN_COURS: 'En cours' };
        const tcNum = parseFloat(ev.tauxConformite || 0);
        const niv = tcNum < 60 ? 'Critique' : (tcNum < 80 ? 'Élevé' : (tcNum < 95 ? 'Modéré' : 'Faible'));

        return {
            dateAlerte: p._bddDateControle || meta.dateControle || '',
            regionConcernee: meta.region || '',
            centreConcerne: meta.entite || '',
            controleur: meta.controleurs || '',
            etatAlerte: stMap[ev.statutConstat] || 'En cours',
            objet: `${proc} — ${pcTitle}`,
            description: ev.constat || '',
            niveauRisque: niv,
            risqueIdentifie: risque || controle || '',
            recommandation: ev.recommandation || '',
            avisResponsable: ev.avisResponsable || '',
            // Champs métier FC natifs
            processus: proc,
            controle: controle,
            pc: pcTitle,
            population: ev.population || 0,
            echantillon: ev.echantillon || 0,
            nombreOk: ev.nombreOk || 0,
            nombreKo: ev.nombreKo || 0,
            tauxConformite: ev.tauxConformite || '0.00',
            statutConstat: ev.statutConstat || 'EN_COURS'
        };
    }

    function pushUndoSnapshot(indices, label = '') {
        const pts = getPoints();
        const snap = {
            label,
            at: new Date().toISOString(),
            items: indices.map(i => ({
                idx: i,
                evalCopy: pts[i] && pts[i].eval ? JSON.parse(JSON.stringify(pts[i].eval)) : null
            }))
        };
        undoStack.push(snap);
        if (undoStack.length > 20) undoStack.shift();
        updateUndoButtons();
    }

    function updateUndoButtons() {
        const hasUndo = undoStack.length > 0;
        const b1 = document.getElementById('ac-btn-undo-reformuler');
        const b2 = document.getElementById('ac-chat-undo-inline');
        if (b1) b1.disabled = !hasUndo;
        if (b2) b2.disabled = !hasUndo;
    }

    function performUndo() {
        if (undoStack.length === 0) return;
        const snap = undoStack.pop();
        const pts = getPoints();
        (snap.items || []).forEach(({ idx, evalCopy }) => {
            if (pts[idx] && evalCopy) {
                // Préserver toujours avisResponsable courant (saisi par le Chef de Centre)
                const currentAvis = pts[idx].eval ? pts[idx].eval.avisResponsable : '';
                pts[idx].eval = Object.assign({}, evalCopy, { avisResponsable: currentAvis });
            }
        });
        persistAndRefreshFC();
        updateUndoButtons();
        showFeedback('ok', '↩ Version précédente restaurée', `Annulation de « ${snap.label || 'dernière modification IA'} » effectuée. L'avis du Chef de Centre reste intact.`);
    }

    /**
     * Applique un patch IA sur un PC donné — JAMAIS sur avisResponsable !
     */
    function applyPatchToPC(idx, patch, metricsOverride = null) {
        const pts = getPoints();
        const p = pts[idx];
        if (!p || !p.eval) return false;
        const IA = window.AgentControleurIA;
        const fmt = (txt) => (IA && typeof IA.formaterTexteNumerote === 'function') ? IA.formaterTexteNumerote(txt) : txt;
        let changed = false;

        if (metricsOverride && typeof metricsOverride === 'object') {
            if (metricsOverride.population !== null && metricsOverride.population !== undefined) {
                p.eval.population = metricsOverride.population; changed = true;
            }
            if (metricsOverride.echantillon !== null && metricsOverride.echantillon !== undefined) {
                p.eval.echantillon = metricsOverride.echantillon; changed = true;
            }
            if (metricsOverride.nombreOk !== null && metricsOverride.nombreOk !== undefined) {
                p.eval.nombreOk = metricsOverride.nombreOk; changed = true;
            }
            if (metricsOverride.nombreKo !== null && metricsOverride.nombreKo !== undefined) {
                p.eval.nombreKo = metricsOverride.nombreKo; changed = true;
            }
            const curEch = parseInt(p.eval.echantillon, 10) || 0;
            const curOk = parseInt(p.eval.nombreOk, 10) || 0;
            const curKo = parseInt(p.eval.nombreKo, 10) || 0;
            if (curEch > 0) {
                const effOk = Math.min(curEch, Math.max(0, curOk));
                p.eval.nombreOk = effOk;
                p.eval.nombreKo = Math.max(0, curEch - effOk);
                if (!p.eval.population || parseInt(p.eval.population, 10) < curEch) p.eval.population = curEch;
                p.eval.tauxConformite = ((p.eval.nombreOk / curEch) * 100).toFixed(2);
                if (p.eval.nombreKo === 0) p.eval.statutConstat = 'CLOTURE';
                else if (!p.eval.statutConstat || p.eval.statutConstat === 'CLOTURE') p.eval.statutConstat = 'EN_COURS';
                changed = true;
            } else if (curOk > 0 || curKo > 0) {
                const sumEch = curOk + curKo;
                p.eval.echantillon = sumEch;
                if (!p.eval.population || parseInt(p.eval.population, 10) < sumEch) p.eval.population = sumEch;
                p.eval.tauxConformite = sumEch > 0 ? ((curOk / sumEch) * 100).toFixed(2) : '0.00';
                if (curKo === 0) p.eval.statutConstat = 'CLOTURE';
                else if (!p.eval.statutConstat || p.eval.statutConstat === 'CLOTURE') p.eval.statutConstat = 'EN_COURS';
                changed = true;
            }
        }

        if (patch && typeof patch === 'object') {
            const newConstat = patch.constat || patch.description;
            const newReco = patch.recommandation;
            if (typeof newConstat === 'string' && newConstat.trim()) {
                p.eval.constat = fmt(newConstat.trim());
                changed = true;
            }
            if (typeof newReco === 'string' && newReco.trim()) {
                p.eval.recommandation = fmt(newReco.trim());
                changed = true;
            }
            // RÈGLE ABSOLUE : ne JAMAIS modifier p.eval.avisResponsable !
        }
        return changed;
    }

    function persistAndRefreshFC() {
        try {
            if (typeof window.sauvegarderLocalement === 'function') window.sauvegarderLocalement();
            if (typeof window.renderPage === 'function') window.renderPage();
        } catch (e) {}
        syncPcSelectorFromMission();
    }

    function showFeedback(level, title, bodyHtml, extraHtml = '') {
        const zone = document.getElementById('ac-feedback-zone');
        if (!zone) return;
        const cls = level === 'critique' ? 'ac-lvl-critique' : (level === 'warning' ? 'ac-lvl-warning' : 'ac-lvl-ok');
        zone.innerHTML = `
            <div class="ac-alert-card ${cls}">
                <div style="font-weight:800;font-size:0.86rem;margin-bottom:4px;">${title}</div>
                <div style="font-size:0.81rem;line-height:1.48;">${bodyHtml}</div>
                ${extraHtml || ''}
            </div>
        `;
    }

    function updateEngineBadge() {
        const IA = window.AgentControleurIA;
        const badge = document.getElementById('ac-engine-badge');
        const banner = document.getElementById('ac-chat-llm-banner');
        if (!IA) return;
        const cfg = IA.getHybridConfig ? IA.getHybridConfig() : { mode: 'EXPERT_LOCAL' };
        const isCloud = IA.isCloudModeReady ? IA.isCloudModeReady() : false;
        const isAdmin = Boolean(window.FCIAuth && typeof window.FCIAuth.isAdmin === 'function' && window.FCIAuth.isAdmin());

        if (badge) {
            if (isCloud) {
                badge.textContent = `IA Hybride (${cfg.provider} · ${cfg.model})`;
                badge.style.background = '#ECFDF5';
                badge.style.color = '#065F46';
                badge.style.borderColor = '#6EE7B7';
            } else {
                badge.textContent = 'Moteur Expert Barid (100 % Intégré)';
                badge.style.background = '#EFF6FF';
                badge.style.color = '#003366';
                badge.style.borderColor = '#BFDBFE';
            }
        }
        if (banner) {
            if (isCloud) {
                banner.style.background = '#ECFDF5';
                banner.style.color = '#065F46';
                banner.innerHTML = `<span><i class="fa-solid fa-bolt"></i> Mode IA Cloud Hybride actif (<strong>${esc(cfg.provider)} / ${esc(cfg.model)}</strong>) avec repli automatique Moteur Expert Barid.</span>${isAdmin ? '<a href="GestionAcces.html#tabAgentIA" style="color:#065F46;font-weight:800;text-decoration:underline;">Paramétrer ↗</a>' : ''}`;
            } else {
                banner.style.background = '#EFF6FF';
                banner.style.color = '#1E3A8A';
                banner.innerHTML = `<span><i class="fa-solid fa-microchip"></i> Moteur Expert Barid 100 % intégré actif (hors-ligne, 0 clé requise).</span>${isAdmin ? '<a href="GestionAcces.html#tabAgentIA" style="color:#1D4ED8;font-weight:800;text-decoration:underline;">Activer IA Cloud (Admin) ↗</a>' : ''}`;
            }
        }
    }

    function renderActiveProposalsBar() {
        const bar = document.getElementById('ac-active-proposals-bar');
        if (!bar) return;
        if (!activeProposals || activeProposals.length === 0) {
            bar.style.display = 'none';
            bar.innerHTML = '';
            return;
        }
        bar.style.display = 'flex';
        bar.innerHTML = `
            <span style="font-size:0.74rem;font-weight:800;color:#003366;"><i class="fa-solid fa-bookmark"></i> Consignes IA mémorisées (${activeProposals.length}) :</span>
            ${activeProposals.map((txt, idx) => `
                <span class="ac-active-pill">
                    ${esc(txt.length > 52 ? txt.slice(0, 52) + '…' : txt)}
                    <button type="button" data-remove-prop="${idx}" title="Retirer cette consigne" style="background:none;border:none;color:#991B1B;font-weight:800;cursor:pointer;margin-left:4px;">×</button>
                </span>
            `).join('')}
            <button type="button" id="ac-clear-all-props" class="ac-btn ac-btn-ghost" style="padding:2px 8px;font-size:0.71rem;">Tout effacer</button>
        `;
        bar.querySelectorAll('[data-remove-prop]').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.getAttribute('data-remove-prop'), 10);
                saveProposals(activeProposals.filter((_, k) => k !== i));
            });
        });
        const clr = document.getElementById('ac-clear-all-props');
        if (clr) clr.addEventListener('click', () => saveProposals([]));
    }

    function enrichirBrouillonAvecContextePC(brouillon, idx) {
        const rec = buildVirtualRecordFromPC(idx);
        if (!rec) return brouillon;
        const cleanDraft = String(brouillon || '').trim();
        const chiffrage = `POP=${rec.population || 0}, ECH=${rec.echantillon || 0}, OK=${rec.nombreOk || 0}, KO=${rec.nombreKo || 0}, TC=${rec.tauxConformite || '0.00'}%`;
        return `${cleanDraft}\n[Contexte PC : ${rec.processus || 'Contrôle'} — ${rec.pc || rec.controle || ''} | ${chiffrage}]`;
    }

    function construireNotesAutoDepuisMetriquesPC(idx) {
        const rec = buildVirtualRecordFromPC(idx);
        if (!rec) return '';
        const pop = parseInt(rec.population, 10) || 0;
        const ech = parseInt(rec.echantillon, 10) || 0;
        const ok = parseInt(rec.nombreOk, 10) || 0;
        const ko = parseInt(rec.nombreKo, 10) || 0;
        const tc = rec.tauxConformite || '0.00';
        const pcTxt = rec.pc || rec.controle || 'le point de contrôle examiné';
        if (ech > 0 && ko === 0) {
            return `Contrôle terrain sur « ${pcTxt} » : échantillon de ${ech} dossiers sur ${pop} (${ok} conformes, 0 anomalie KO, taux de conformité ${tc}%). Dispositif maîtrisé.`;
        }
        if (ech > 0 && ko > 0) {
            return `Contrôle terrain sur « ${pcTxt} » : ${ko} anomalie(s) non conforme(s) (KO) détectée(s) sur un échantillon de ${ech} dossiers (population ${pop}, ${ok} OK, taux de conformité ${tc}%). Risque : ${rec.risqueIdentifie || 'risque opérationnel et de conformité'}.`;
        }
        return `Contrôle terrain portant sur « ${pcTxt} » (Processus : ${rec.processus || '--'}). ${rec.description || ''}`.trim();
    }

    // ==================== 1. GÉNÉRER LE PC DE A À Z ====================
    async function handleGenerateAll() {
        const IA = window.AgentControleurIA;
        const pts = getPoints();
        if (pts.length === 0) {
            showFeedback('warning', 'Aucun Point de Contrôle (PC) chargé', 'Chargez d\'abord une fiche depuis la Planification, la BDD ou cliquez sur <strong>Mode démo</strong> avant de générer.');
            return;
        }
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const indices = getSelectedPcIndices();
        const baseOpts = getWritingOptions();

        const hasCardMetrics = indices.some(i => {
            const ev = pts[i] && pts[i].eval;
            return ev && ((parseInt(ev.echantillon, 10) || 0) > 0 || (parseInt(ev.population, 10) || 0) > 0 || String(ev.constat || '').trim().length > 0);
        });

        if (!rawDraft && !hasCardMetrics) {
            showFeedback('warning', 'Brouillon ou chiffres PC requis', 'Saisissez au moins un chiffre (<strong>OK</strong>, <strong>KO</strong> ou <strong>ECH</strong>) dans le brouillon ou sur la carte PC, ou dictez vos constats au micro.');
            return;
        }

        // Contrôle préalable : bloquer si ECH > POP dans le brouillon (saisie manuelle ou dictée vocale)
        for (const idx of indices) {
            const preCheck = extraireChiffresFC(rawDraft, pts[idx] ? pts[idx].eval : null);
            if (preCheck && preCheck.echExceedsPop) {
                showFeedback(
                    'critique',
                    '<span style="color:#DC2626;font-weight:800;">⛔ Génération bloquée : Échantillon supérieur à la Population</span>',
                    `<span style="color:#DC2626;font-weight:700;">L'échantillon saisi ou dicté (<strong>ECH = ${preCheck.rawEch}</strong>) doit être toujours inférieur ou égal à la population (<strong>POP = ${preCheck.rawPop}</strong>). Corrigez les chiffres puis cliquez à nouveau sur <strong>Générer</strong>.</span>`
                );
                return;
            }
        }

        const btn = document.getElementById('ac-btn-generate-all');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Rédaction IA en cours...'; }
        const t0 = Date.now();

        try {
            pushUndoSnapshot(indices, 'Génération IA de A à Z');
            let updatedCount = 0;
            let lastMetricsParsed = null;
            let engineUsed = 'MOTEUR_EXPERT_BARID';
            let engineLabel = '';
            let fallbackReason = '';

            const tasks = indices.map(async (idx) => {
                const metricsParsed = extraireChiffresFC(rawDraft, pts[idx] ? pts[idx].eval : null);
                const hasOkOrKo = Boolean(metricsParsed && (metricsParsed.nombreOk !== null || metricsParsed.nombreKo !== null));
                if (metricsParsed && hasOkOrKo && (indices.length === 1 || !(pts[idx] && pts[idx].eval && parseInt(pts[idx].eval.echantillon, 10) > 0))) {
                    lastMetricsParsed = metricsParsed;
                    applyPatchToPC(idx, null, metricsParsed);
                }

                const rec = buildVirtualRecordFromPC(idx);
                const popDisp = (metricsParsed && metricsParsed.population !== null) ? metricsParsed.population : (rec.population || '--');
                const echDisp = (metricsParsed && metricsParsed.echantillon !== null) ? metricsParsed.echantillon : (rec.echantillon || '--');
                const okDisp = hasOkOrKo ? rec.nombreOk : '--';
                const koDisp = hasOkOrKo ? rec.nombreKo : '--';
                const tcDisp = hasOkOrKo ? `${rec.tauxConformite || '--'}%` : '--';

                const autoFromMetrics = construireNotesAutoDepuisMetriquesPC(idx);
                const isOnlyShortNumbers = rawDraft && rawDraft.replace(/[^a-zA-ZÀ-ÿ]/g, '').length < 18;
                const draftToUse = !rawDraft
                    ? autoFromMetrics
                    : (isOnlyShortNumbers ? `${autoFromMetrics}\nPrécision contrôleur : ${rawDraft}` : rawDraft);

                const enrichedDraft = hasOkOrKo
                    ? enrichirBrouillonAvecContextePC(draftToUse, idx)
                    : `${String(draftToUse || '').trim()}\n[Contexte PC : ${rec.processus || 'Contrôle'} — ${rec.pc || rec.controle || ''} | POP=${popDisp}, ECH=${echDisp}]`;
                const fcDirective = `Rédige comme un Auditeur Interne & Contrôleur Permanent Senior de Barid Al-Maghrib (standards IIA / COSO / FRAP, niveau Direction Générale). INTERDICTION FORMELLE DE RÉPÉTER OU PARAPHRASER LE BROUILLON : élève chaque note brute en une analyse d'audit professionnelle approfondie (fait objectivé, écart au référentiel, cause racine probable, exposition au risque). Intègre avec élégance les indicateurs POP=${popDisp}, ECH=${echDisp}, OK=${okDisp}, KO=${koDisp}, TC=${tcDisp} (ou ceux extraits du brouillon) dans le Constat et formule une Recommandation SMART complète (mesure immédiate, action préventive structurelle, responsable, délai impératif, justificatif probant de clôture). Ne renseigne JAMAIS l'avis du chef de centre.`;
                const opts = Object.assign({}, baseOpts, {
                    isFicheControle: true,
                    cloudDirective: fcDirective,
                    processusForce: rec.processus || ''
                });

                const result = await IA.genererFicheDepuisBrouillon(enrichedDraft, opts);
                return { idx, result, localMetrics: metricsParsed };
            });

            const outcomes = await Promise.all(tasks);
            // Vérifier si l'IA Cloud a extrait un ECH > POP (ex: dictée en Darija ou toutes lettres) avant d'appliquer quoi que ce soit
            for (const { idx, result, localMetrics } of outcomes) {
                const cMet = (result && result.fcMetrics) ? result.fcMetrics : {};
                const mergedRaw = {
                    population: (localMetrics && localMetrics.population !== null) ? localMetrics.population : (cMet.population ?? null),
                    echantillon: (localMetrics && localMetrics.echantillon !== null) ? localMetrics.echantillon : (cMet.echantillon ?? null),
                    nombreOk: (localMetrics && localMetrics.nombreOk !== null) ? localMetrics.nombreOk : (cMet.nombreOk ?? null),
                    nombreKo: (localMetrics && localMetrics.nombreKo !== null) ? localMetrics.nombreKo : (cMet.nombreKo ?? null)
                };
                const checked = completerMetriquesFC(mergedRaw, pts[idx] ? pts[idx].eval : null);
                if (checked && checked.echExceedsPop) {
                    showFeedback(
                        'critique',
                        '<span style="color:#DC2626;font-weight:800;">⛔ Génération bloquée : Échantillon supérieur à la Population</span>',
                        `<span style="color:#DC2626;font-weight:700;">L'échantillon saisi ou dicté (<strong>ECH = ${checked.rawEch}</strong>) doit être toujours inférieur ou égal à la population (<strong>POP = ${checked.rawPop}</strong>). Corrigez les chiffres puis cliquez à nouveau sur <strong>Générer</strong>.</span>`
                    );
                    return;
                }
            }

            for (const { idx, result, localMetrics } of outcomes) {
                const meta = (result && result._meta) ? result._meta : {};
                if (meta.moteur) engineUsed = meta.moteur;
                else if (result && result.engine) engineUsed = result.engine;
                if (meta.moteurLabel) engineLabel = meta.moteurLabel;
                if (meta.fallbackReason && !fallbackReason) fallbackReason = meta.fallbackReason;

                // Fusionner les chiffres locaux et ceux extraits par l'IA Cloud (priorité aux valeurs non-nulles)
                let finalMetricsToApply = null;
                if (indices.length === 1 || !(pts[idx] && pts[idx].eval && parseInt(pts[idx].eval.echantillon, 10) > 0)) {
                    const cMet = (result && result.fcMetrics) ? result.fcMetrics : {};
                    const mergedRaw = {
                        population: (localMetrics && localMetrics.population !== null) ? localMetrics.population : (cMet.population ?? null),
                        echantillon: (localMetrics && localMetrics.echantillon !== null) ? localMetrics.echantillon : (cMet.echantillon ?? null),
                        nombreOk: (localMetrics && localMetrics.nombreOk !== null) ? localMetrics.nombreOk : (cMet.nombreOk ?? null),
                        nombreKo: (localMetrics && localMetrics.nombreKo !== null) ? localMetrics.nombreKo : (cMet.nombreKo ?? null)
                    };
                    finalMetricsToApply = completerMetriquesFC(mergedRaw, pts[idx] ? pts[idx].eval : null);
                    if (finalMetricsToApply) lastMetricsParsed = finalMetricsToApply;
                }

                const patch = (result && result.patch) ? result.patch : (result || {});
                if (applyPatchToPC(idx, patch, finalMetricsToApply)) updatedCount++;
            }

            persistAndRefreshFC();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            const isCloudUsed = String(engineUsed || '').startsWith('HYBRIDE_');
            const labelCible = indices.length > 1 ? `${updatedCount} PC de la fiche` : `PC #${indices[0] + 1}`;
            const mInfo = (indices.length === 1 && lastMetricsParsed)
                ? `<br><strong>Chiffres extraits &amp; calculés :</strong> POP=${lastMetricsParsed.population ?? '--'}, ECH=${lastMetricsParsed.echantillon ?? '--'}, OK=${lastMetricsParsed.nombreOk ?? '--'}, KO=${lastMetricsParsed.nombreKo ?? '--'}, TC=${lastMetricsParsed.tauxConformite ?? '--'}%`
                : '';
            const cloudHint = isCloudUsed
                ? `<br><span style="color:#059669;font-weight:700;">✨ Rédigé par ${esc(engineLabel || engineUsed)} en <strong>${elapsedSec} s</strong> — style Contrôle Permanent de haut niveau.</span>`
                : (fallbackReason
                    ? `<br><span style="color:#B45309;font-weight:700;">⚠️ Bascule moteur local (${elapsedSec} s) : ${esc(fallbackReason)}. Vérifiez votre clé API dans <a href="GestionAcces.html#tabAgentIA" style="color:#1D4ED8;text-decoration:underline;">Feuille 8 → Onglet 5</a>.</span>`
                    : `<br><span style="color:#1D4ED8;font-weight:700;">💡 Mode local actif (${elapsedSec} s) : pour une rédaction IA générative avancée (Gemini / ChatGPT), activez votre clé API dans <a href="GestionAcces.html#tabAgentIA" style="color:#1D4ED8;text-decoration:underline;">Feuille 8 → Onglet 5 (Agent Contrôleur IA)</a>.</span>`);
            showFeedback('ok', `⚡ Rédaction IA appliquée sur ${labelCible} (${elapsedSec} s)`,
                `Constat et Recommandation SMART générés (Niveau : <strong>${esc(baseOpts.niveauRedaction)}</strong> · Style : <strong>${esc(baseOpts.styleTexte)}</strong>). L'<strong>Avis du Chef de Centre</strong> reste strictement intact (facultatif).${mInfo}${cloudHint}`);
        } catch (err) {
            showFeedback('critique', 'Erreur lors de la génération IA', esc(err.message || err));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '⚡ Générer le PC de A à Z'; }
        }
    }

    // ==================== 2. AMÉLIORER SAISIE MANUELLE ====================
    async function handleImproveManual() {
        const IA = window.AgentControleurIA;
        const pts = getPoints();
        if (pts.length === 0) {
            showFeedback('warning', 'Aucun PC chargé', 'Chargez une fiche de contrôle ou cliquez sur Mode démo.');
            return;
        }
        const indices = getSelectedPcIndices();
        const opts = getWritingOptions();
        const btn = document.getElementById('ac-btn-improve-manual');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Amélioration...'; }
        const t0 = Date.now();

        try {
            pushUndoSnapshot(indices, 'Amélioration saisie manuelle');
            const fcImproveDirective = 'Élève nettement le niveau rédactionnel en style Contrôle Permanent / Audit Interne Senior (IIA/FRAP), sans jamais répéter mot pour mot le texte brut, et en préservant strictement l\'Avis du Chef de Centre.';
            const mergedOpts = Object.assign({}, opts, {
                cloudDirective: fcImproveDirective
            });
            const outcomes = await Promise.all(indices.map(async (idx) => {
                const snap = buildVirtualRecordFromPC(idx);
                if (!snap.description && !snap.recommandation) return { idx, res: null };
                const res = await IA.ameliorerSaisieManuelle(snap, mergedOpts);
                return { idx, res };
            }));

            let count = 0;
            for (const { idx, res } of outcomes) {
                if (!res) continue;
                const patch = (res && res.patch) ? res.patch : (res || {});
                if (applyPatchToPC(idx, patch)) count++;
            }
            persistAndRefreshFC();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            if (count === 0) {
                showFeedback('warning', 'Aucun texte manuel détecté', 'Saisissez au moins un début de Constat ou de Recommandation sur le PC ciblé, ou utilisez « Générer le PC de A à Z » depuis un brouillon.');
            } else {
                showFeedback('ok', `✨ Saisie manuelle améliorée (${count} PC · ${elapsedSec} s)`,
                    `Constat et Recommandation reformulés et structurés selon le niveau <strong>${esc(opts.niveauRedaction)}</strong>. L'Avis du Chef de Centre n'a pas été modifié.`);
            }
        } catch (err) {
            showFeedback('critique', 'Erreur amélioration saisie manuelle', esc(err.message || err));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '✨ Améliorer ma saisie manuelle'; }
        }
    }

    // ==================== 3. REFORMULATION ITÉRATIVE ====================
    async function handleReformuler(cible) {
        const IA = window.AgentControleurIA;
        const pts = getPoints();
        if (pts.length === 0) {
            showFeedback('warning', 'Aucun PC chargé', 'Chargez une fiche avant de reformuler.');
            return;
        }
        const indices = (cible === 'TOUS_PC') ? pts.map((_, i) => i) : getSelectedPcIndices();
        const iaCible = cible === 'CONSTAT' ? 'ALERTE' : (cible === 'RECOMMANDATION' ? 'RECOMMANDATION' : 'TOUT');
        const opts = getWritingOptions();
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const refBtns = Array.from(document.querySelectorAll('.ac-ref-target-btn'));
        const iterEl = document.getElementById('ac-reformuler-iter');
        refBtns.forEach(b => { b.disabled = true; });
        if (iterEl) iterEl.textContent = '⏳ Reformulation IA en cours...';
        const t0 = Date.now();

        try {
            pushUndoSnapshot(indices, `Reformulation (${cible})`);
            reformulerIterCount++;
            const fcRefDirective = 'Propose une formulation d\'audit senior nouvelle, fluide et à forte valeur ajoutée (IIA/FRAP), SANS répéter le brouillon ni copier le texte existant. Préserve strictement l\'Avis du Chef de Centre.';

            const outcomes = await Promise.all(indices.map(async (idx) => {
                const snap = buildVirtualRecordFromPC(idx);
                const callOpts = Object.assign({}, opts, {
                    cible: iaCible,
                    iteration: reformulerIterCount,
                    brouillon: rawDraft || snap.description || '',
                    cloudDirective: fcRefDirective
                });
                const res = await IA.reformulerChampOuFiche(snap, callOpts);
                return { idx, res };
            }));

            let count = 0;
            let engineUsed = 'MOTEUR_EXPERT_BARID';
            let engineLabel = '';
            let fallbackReason = '';
            for (const { idx, res } of outcomes) {
                const meta = (res && res._meta) ? res._meta : {};
                if (meta.moteur) engineUsed = meta.moteur;
                if (meta.moteurLabel) engineLabel = meta.moteurLabel;
                if (meta.fallbackReason && !fallbackReason) fallbackReason = meta.fallbackReason;
                const patch = (res && res.patch) ? res.patch : (res || {});
                // Filtrer strictement selon la cible demandée
                const filteredPatch = {};
                if (cible === 'CONSTAT') {
                    filteredPatch.description = patch.description || patch.constat;
                } else if (cible === 'RECOMMANDATION') {
                    filteredPatch.recommandation = patch.recommandation;
                } else {
                    filteredPatch.description = patch.description || patch.constat;
                    filteredPatch.recommandation = patch.recommandation;
                }
                if (applyPatchToPC(idx, filteredPatch)) count++;
            }
            persistAndRefreshFC();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            const isCloudUsed = String(engineUsed || '').startsWith('HYBRIDE_');
            if (iterEl) iterEl.textContent = `Itération #${reformulerIterCount} appliquée (${count} PC · ${elapsedSec} s)`;
            const engineInfo = isCloudUsed
                ? `<br><span style="color:#059669;font-weight:700;">✨ ${esc(engineLabel || engineUsed)} (${elapsedSec} s)</span>`
                : (fallbackReason ? `<br><span style="color:#B45309;font-weight:700;">⚠️ Moteur local (${elapsedSec} s) : ${esc(fallbackReason)}</span>` : '');
            showFeedback('ok', `🔄 Reformulation appliquée (Itération #${reformulerIterCount} · ${elapsedSec} s)`,
                `Cible : <strong>${esc(cible)}</strong> sur ${indices.length > 1 ? indices.length + ' PC' : 'PC #' + (indices[0] + 1)}. Cliquez de nouveau pour explorer une autre formulation ou utilisez <strong>↩ Version précédente</strong>.${engineInfo}`);
        } catch (err) {
            showFeedback('critique', 'Erreur lors de la reformulation', esc(err.message || err));
            if (iterEl) iterEl.textContent = 'Erreur reformulation';
        } finally {
            refBtns.forEach(b => { b.disabled = false; });
        }
    }

    // ==================== 4. RÉDIGER CONSTAT FCI ====================
    async function handleRedigerConstatFCI() {
        const IA = window.AgentControleurIA;
        const pts = getPoints();
        if (pts.length === 0) {
            showFeedback('warning', 'Aucun PC sélectionné', 'Chargez une fiche de contrôle ou cliquez sur Mode démo.');
            return;
        }
        const indices = getSelectedPcIndices();
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const btn = document.getElementById('ac-btn-constat');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Rédaction Constat...'; }
        const t0 = Date.now();
        try {
            pushUndoSnapshot(indices, 'Rédaction Constat FCI');
            const opts = Object.assign({}, getWritingOptions(), {
                isFicheControle: true,
                cloudDirective: 'Rédige UNIQUEMENT le Constat FCI en style Contrôle Permanent Senior / FRAP (fait objectivé, écart constaté, indicateurs POP/ECH/OK/KO/TC), sans répéter mot pour mot le brouillon et sans modifier ni la Recommandation ni l\'Avis du Chef de Centre.'
            });
            const outcomes = await Promise.all(indices.map(async (idx) => {
                const snap = buildVirtualRecordFromPC(idx);
                const notes = rawDraft
                    ? enrichirBrouillonAvecContextePC(rawDraft, idx)
                    : construireNotesAutoDepuisMetriquesPC(idx);
                const res = await IA.genererFicheDepuisBrouillon(notes, opts);
                return { idx, snap, res };
            }));
            let updated = 0;
            for (const { idx, res } of outcomes) {
                const patch = (res && res.patch) ? res.patch : (res || {});
                const txt = (patch.constat || patch.description || '').trim();
                if (txt && applyPatchToPC(idx, { description: txt })) updated++;
            }
            persistAndRefreshFC();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            showFeedback('ok', `📝 Constat FCI rédigé (${updated} PC · ${elapsedSec} s)`,
                'Le <strong>Constat</strong> a été rédigé en style Audit Senior FCI. La <strong>Recommandation</strong> et l\'<strong>Avis du Chef de Centre</strong> restent intacts.');
        } catch (err) {
            showFeedback('critique', 'Erreur rédaction Constat FCI', esc(err.message || err));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '📝 Rédiger Constat FCI'; }
        }
    }

    // ==================== 5. RECOMMANDATION SMART ====================
    async function handleRecommandationSMART() {
        const IA = window.AgentControleurIA;
        const indices = getSelectedPcIndices();
        if (indices.length === 0) {
            showFeedback('warning', 'Aucun PC sélectionné', 'Chargez une fiche de contrôle.');
            return;
        }
        pushUndoSnapshot(indices, 'Recommandation SMART');
        const opts = getWritingOptions();
        let count = 0;
        for (const idx of indices) {
            const snap = buildVirtualRecordFromPC(idx);
            const res = await IA.genererRecommandationSMART(snap, opts);
            const reco = (res && (res.recommandation || res.text)) || (typeof res === 'string' ? res : '');
            if (reco && applyPatchToPC(idx, { recommandation: reco })) count++;
        }
        persistAndRefreshFC();
        showFeedback('ok', `💡 Recommandation SMART générée (${count} PC)`,
            `Plan d'action mesurable et assorti d'un délai cible intégré dans le champ <strong>Recommandation</strong> (Avis Chef de Centre intact).`);
    }

    // ==================== 6. CONTRÔLE QUALITÉ & COHÉRENCE IA (SPÉCIFIQUE FC) ====================
    function auditerPointsFC(indices) {
        const pts = getPoints();
        const anomalies = [];
        let maxScore = 0;
        let earnedScore = 0;

        indices.forEach((idx) => {
            const p = pts[idx];
            if (!p || !p.eval) return;
            const ev = p.eval;
            const pcLabel = `PC #${idx + 1}`;
            const pop = parseFloat(ev.population) || 0;
            const ech = parseFloat(ev.echantillon) || 0;
            const ok = parseFloat(ev.nombreOk) || 0;
            const ko = parseFloat(ev.nombreKo) || 0;
            const tc = parseFloat(ev.tauxConformite) || 0;
            const constat = String(ev.constat || '').trim();
            const reco = String(ev.recommandation || '').trim();
            const statut = String(ev.statutConstat || 'EN_COURS').toUpperCase();

            maxScore += 100;
            let pcScore = 100;

            if (ech <= 0) {
                pcScore -= 25;
                anomalies.push({
                    level: 'critique', idx,
                    msg: `${pcLabel} : Échantillon (ECH) manquant ou nul.`,
                    fixType: null
                });
            }
            if (pop > 0 && ech > pop) {
                pcScore -= 30;
                anomalies.push({
                    level: 'critique', idx,
                    msg: `${pcLabel} : Incohérence mathématique — Échantillon (${ech}) > Population (${pop}).`,
                    fixType: 'FIX_ECH_POP'
                });
            }
            if (ech > 0 && (ok + ko !== ech)) {
                pcScore -= 20;
                anomalies.push({
                    level: 'critique', idx,
                    msg: `${pcLabel} : OK (${ok}) + KO (${ko}) ≠ Échantillon (${ech}).`,
                    fixType: 'FIX_OK_KO'
                });
            }
            if (ech > 0) {
                const expectedTc = Number(((ok / ech) * 100).toFixed(2));
                if (Math.abs(tc - expectedTc) > 0.2) {
                    pcScore -= 15;
                    anomalies.push({
                        level: 'warning', idx,
                        msg: `${pcLabel} : TC affiché (${tc}%) différent du calcul exact (${expectedTc}%).`,
                        fixType: 'FIX_TC'
                    });
                }
            }
            if (!constat || constat.length < 15) {
                pcScore -= 25;
                anomalies.push({
                    level: 'critique', idx,
                    msg: `${pcLabel} : Constat manquant ou trop bref (${constat.length} car.).`,
                    fixType: 'FIX_GEN_CONSTAT'
                });
            }
            if (!reco || reco.length < 15) {
                pcScore -= 20;
                anomalies.push({
                    level: 'critique', idx,
                    msg: `${pcLabel} : Recommandation manquante ou trop brève.`,
                    fixType: 'FIX_GEN_RECO'
                });
            }
            if (ech > 0 && ko === 0 && tc >= 99.9 && statut === 'NON_CLOTURE') {
                pcScore -= 10;
                anomalies.push({
                    level: 'warning', idx,
                    msg: `${pcLabel} : TC = 100 % (0 anomalie KO) mais statut « Non clôturé ».`,
                    fixType: 'FIX_STATUT_CLOTURE'
                });
            }
            if (ech > 0 && ko > 0 && statut === 'CLOTURE' && !String(ev.avisResponsable || '').trim()) {
                pcScore -= 5;
                anomalies.push({
                    level: 'warning', idx,
                    msg: `${pcLabel} : ${ko} anomalie(s) KO relevée(s) avec statut « Clôturé » — vérifiez que la régularisation est bien documentée dans le constat.`,
                    fixType: null
                });
            }
            earnedScore += Math.max(0, pcScore);
        });

        const score = maxScore > 0 ? Math.round((earnedScore / maxScore) * 100) : 0;
        return {
            score,
            anomalies,
            critiquesCount: anomalies.filter(a => a.level === 'critique').length
        };
    }

    async function applyAutoFixFC(fixType, idx) {
        const pts = getPoints();
        const p = pts[idx];
        if (!p || !p.eval) return;
        pushUndoSnapshot([idx], `Correction auto ${fixType}`);
        const ev = p.eval;

        if (fixType === 'FIX_ECH_POP') {
            ev.echantillon = ev.population;
            if (ev.nombreOk > ev.echantillon) ev.nombreOk = ev.echantillon;
            ev.nombreKo = Math.max(0, ev.echantillon - ev.nombreOk);
            ev.tauxConformite = ev.echantillon > 0 ? ((ev.nombreOk / ev.echantillon) * 100).toFixed(2) : '0.00';
        } else if (fixType === 'FIX_OK_KO' || fixType === 'FIX_TC') {
            if (ev.nombreOk > ev.echantillon) ev.nombreOk = ev.echantillon;
            ev.nombreKo = Math.max(0, ev.echantillon - ev.nombreOk);
            ev.tauxConformite = ev.echantillon > 0 ? ((ev.nombreOk / ev.echantillon) * 100).toFixed(2) : '0.00';
        } else if (fixType === 'FIX_STATUT_CLOTURE') {
            ev.statutConstat = 'CLOTURE';
        } else if (fixType === 'FIX_GEN_RECO' && window.AgentControleurIA) {
            const snap = buildVirtualRecordFromPC(idx);
            const res = await window.AgentControleurIA.genererRecommandationSMART(snap, getWritingOptions());
            const reco = (res && (res.recommandation || res.text)) || '';
            if (reco) applyPatchToPC(idx, { recommandation: reco });
        } else if (fixType === 'FIX_GEN_CONSTAT' && window.AgentControleurIA) {
            const draft = enrichirBrouillonAvecContextePC(ev.constat || 'Vérification terrain réalisée sur échantillon.', idx);
            const res = await window.AgentControleurIA.genererFicheDepuisBrouillon(draft, getWritingOptions());
            if (res && res.patch) applyPatchToPC(idx, { description: res.patch.description || res.patch.constat });
        }

        persistAndRefreshFC();
        handleQualityCheck();
    }

    function handleQualityCheck() {
        const indices = getSelectedPcIndices();
        if (indices.length === 0) {
            showFeedback('warning', 'Aucun PC chargé', 'Chargez une fiche de contrôle pour lancer l\'audit qualité.');
            return;
        }
        const audit = auditerPointsFC(indices);
        const lvl = audit.critiquesCount > 0 ? 'critique' : (audit.anomalies.length > 0 ? 'warning' : 'ok');
        const listHtml = audit.anomalies.length === 0
            ? '<div>✅ Aucune anomalie détectée. Cohérence mathématique (POP/ECH/OK/KO/TC) et rédactionnelle validée. <em>(L\'Avis du Chef de Centre reste facultatif et non contrôlé.)</em></div>'
            : `<ul style="margin:6px 0 0 18px;padding:0;">${audit.anomalies.map((a, i) => `
                <li style="margin-bottom:5px;">
                    <strong style="color:${a.level === 'critique' ? '#991B1B' : '#92400E'};">[${a.level === 'critique' ? 'CRITIQUE' : 'ALERTE'}]</strong>
                    ${esc(a.msg)}
                    ${a.fixType ? ` <button type="button" class="ac-btn ac-btn-primary ac-autofix-btn" data-fix-type="${a.fixType}" data-fix-idx="${a.idx}" style="padding:2px 8px;font-size:0.71rem;margin-left:6px;">⚡ Corriger en 1 clic</button>` : ''}
                </li>
            `).join('')}</ul>`;

        showFeedback(lvl, `✅ Contrôle Qualité IA FC — Score : ${audit.score}/100 (${indices.length} PC audité(s))`, listHtml);
        document.querySelectorAll('.ac-autofix-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                applyAutoFixFC(btn.getAttribute('data-fix-type'), parseInt(btn.getAttribute('data-fix-idx'), 10));
            });
        });
    }

    // ==================== 7. DOUBLONS & RÉCURRENCES MULTI-ANNÉES ====================
    function handleDuplicatesCheck() {
        const IA = window.AgentControleurIA;
        const idx = getPrimaryPcIndex();
        if (idx < 0) {
            showFeedback('warning', 'Aucun PC sélectionné', 'Chargez une fiche de contrôle.');
            return;
        }
        const snap = buildVirtualRecordFromPC(idx);
        const db = (typeof window.FCIDatabase !== 'undefined' && typeof window.FCIDatabase.getDB === 'function')
            ? window.FCIDatabase.getDB()
            : { constatsControle: [] };
        const history = (db.constatsControle || []).map(c => ({
            id: c.idConstat,
            dateAlerte: c.date || c.dateControle || '',
            regionConcernee: c.region || '',
            centreConcerne: c.entite || c.site || '',
            objet: `${c.processus || ''} — ${c.pc || ''}`,
            description: c.constat || '',
            etatAlerte: c.statut || ''
        }));

        const res = IA.detecterDoublonsEtRecurrences(snap, history);
        const matches = (res && (res.doublons || res.matches || res.recurrences)) || [];
        const total = matches.length;
        if (total === 0) {
            showFeedback('ok', `🔍 Aucun doublon ni récurrence détecté — PC #${idx + 1}`,
                `Scan complet de la BDD multi-années (${history.length} constat(s) FC analysé(s)) : aucune récurrence similaire trouvée sur ce site / PC.`);
        } else {
            const itemsHtml = matches.slice(0, 6).map(m => {
                const sim = m.similarite !== undefined ? `${Math.round(m.similarite * 100)}%` : (m.score ? `${m.score}%` : '--');
                const a = m.alerte || m;
                return `<li><strong>${esc(a.dateAlerte || '--')}</strong> · ${esc(a.centreConcerne || '--')} (${esc(a.regionConcernee || '--')}) — <strong>Similarité ${esc(sim)}</strong> : ${esc(String(a.description || a.objet || '').slice(0, 120))}</li>`;
            }).join('');
            showFeedback('warning', `⚠️ ${total} doublon(s) / récurrence(s) détecté(s) sur la BDD multi-années`,
                `<ul style="margin:6px 0 0 18px;">${itemsHtml}</ul>`);
        }
    }

    // ==================== 8. AIDE SUIVI 2ᵉ CONTRÔLE ====================
    async function handleAideSuivi() {
        const IA = window.AgentControleurIA;
        const idx = getPrimaryPcIndex();
        if (idx < 0) {
            showFeedback('warning', 'Aucun PC sélectionné', 'Chargez une fiche de contrôle.');
            return;
        }
        const snap = buildVirtualRecordFromPC(idx);
        const res = await IA.evaluerSuiviDeuxiemeControle(snap, getWritingOptions());
        const statutRec = (res && (res.statutRecommande || res.etatRecommande)) || (parseFloat(snap.tauxConformite) >= 95 ? 'Clôturée' : 'En cours');
        const note = (res && (res.noteSuivi || res.synthese || res.explication)) || 'Poursuivre le suivi jusqu\'à régularisation probante des anomalies KO.';
        const codeStatutFC = /cl[oô]tur/i.test(statutRec) && !/non/i.test(statutRec)
            ? 'CLOTURE'
            : (/non/i.test(statutRec) ? 'NON_CLOTURE' : 'EN_COURS');

        const actionsHtml = `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <button type="button" class="ac-btn ac-btn-primary" id="ac-apply-suivi-status" style="padding:4px 10px;font-size:0.75rem;">✓ Appliquer le statut « ${esc(statutRec)} » sur PC #${idx + 1}</button>
                <button type="button" class="ac-btn ac-btn-outline" id="ac-copy-suivi-note" style="padding:4px 10px;font-size:0.75rem;">📋 Copier la note de suivi</button>
            </div>
        `;
        showFeedback('ok', `🔁 Aide Suivi (2ᵉ contrôle) — PC #${idx + 1}`,
            `<strong>Statut recommandé :</strong> ${esc(statutRec)} (TC actuel : ${snap.tauxConformite}% · KO : ${snap.nombreKo})<br>` +
            `<strong>Avis Chef de Centre (lu en lecture seule) :</strong> ${esc(snap.avisResponsable || 'Non renseigné')}<br>` +
            `<strong>Analyse &amp; Note de suivi :</strong> ${esc(note)}`, actionsHtml);

        document.getElementById('ac-apply-suivi-status')?.addEventListener('click', () => {
            const pts = getPoints();
            if (pts[idx] && pts[idx].eval) {
                pushUndoSnapshot([idx], 'Application statut suivi IA');
                pts[idx].eval.statutConstat = codeStatutFC;
                persistAndRefreshFC();
                showFeedback('ok', 'Statut mis à jour', `Le statut du PC #${idx + 1} a été positionné sur <strong>${esc(statutRec)}</strong>.`);
            }
        });
        document.getElementById('ac-copy-suivi-note')?.addEventListener('click', () => {
            navigator.clipboard?.writeText(note).catch(() => {});
            showFeedback('ok', 'Note copiée', 'La note de suivi a été copiée dans le presse-papiers.');
        });
    }

    // ==================== 9. DIALOGUE INTERACTIF (CHAT) ====================
    function appendChatBubble(role, textHtml) {
        const box = document.getElementById('ac-chat-messages');
        if (!box) return;
        const isAgent = role === 'agent';
        const div = document.createElement('div');
        div.className = `ac-chat-msg ${isAgent ? 'ac-chat-msg-agent' : 'ac-chat-msg-user'}`;
        div.innerHTML = isAgent
            ? `<div style="display:flex;gap:8px;align-items:flex-start;"><img src="Agent_Controleur_AC_Sidebar.png?v=3" alt="AC" style="width:26px;height:52px;object-fit:contain;object-position:bottom center;background:transparent;flex-shrink:0;"><div style="flex:1;">${textHtml}</div></div>`
            : `<div><strong>Vous :</strong> ${textHtml}</div>`;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
    }

    async function handleChatValidate() {
        const IA = window.AgentControleurIA;
        const input = document.getElementById('ac-chat-input');
        const btnVal = document.getElementById('ac-chat-validate');
        const msg = (input?.value || '').trim();
        if (!msg) return;
        const pts = getPoints();
        if (pts.length === 0) {
            appendChatBubble('agent', 'Chargez d\'abord une Fiche de Contrôle (ou cliquez sur <strong>Mode démo</strong>) pour que je puisse l\'ajuster.');
            return;
        }

        input.value = '';
        appendChatBubble('user', esc(msg));

        // Mémoriser la consigne pour les prochaines générations / reformulations
        if (!activeProposals.includes(msg)) {
            saveProposals([msg, ...activeProposals]);
        }

        const cibleSel = document.getElementById('ac-chat-cible')?.value || 'AUTO';
        const iaCible = cibleSel === 'CONSTAT' ? 'ALERTE' : (cibleSel === 'RECOMMANDATION' ? 'RECOMMANDATION' : cibleSel);
        const indices = getSelectedPcIndices();
        const opts = getWritingOptions();
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const historyFormatted = chatHistory.map(h => ({ role: h.role, text: h.content }));
        const chatIter = Math.floor(chatHistory.length / 2) + 1;

        if (btnVal) { btnVal.disabled = true; btnVal.textContent = '⏳ Application...'; }
        const t0 = Date.now();

        try {
            pushUndoSnapshot(indices, `Instruction chat : ${msg.slice(0, 40)}`);
            const outcomes = await Promise.all(indices.map(async (idx) => {
                const snap = buildVirtualRecordFromPC(idx);
                const res = await IA.dialoguerAmeliorationFiche(snap, msg, {
                    ...opts,
                    cible: iaCible,
                    isFicheControle: true,
                    brouillon: rawDraft || snap.description || '',
                    activeProposals,
                    history: historyFormatted,
                    iteration: chatIter
                });
                return { idx, snap, res };
            }));

            let updated = 0;
            let replyText = '';
            const updatedFieldsSet = new Set();

            for (const { idx, snap, res } of outcomes) {
                const rawPatch = (res && res.patch) ? res.patch : {};
                const directPatch = {};
                const newConstat = (rawPatch.constat || rawPatch.description || '').trim();
                const newReco = (rawPatch.recommandation || '').trim();

                // Appliquer directement et strictement sur le champ ciblé (Constat et/ou Recommandation)
                if (cibleSel === 'CONSTAT') {
                    if (newConstat) {
                        directPatch.description = newConstat;
                        updatedFieldsSet.add('Constat');
                    } else if (rawPatch.risqueIdentifie) {
                        directPatch.description = snap.description
                            ? `${snap.description}\n${String(rawPatch.risqueIdentifie).trim()}`
                            : String(rawPatch.risqueIdentifie).trim();
                        updatedFieldsSet.add('Constat');
                    }
                } else if (cibleSel === 'RECOMMANDATION') {
                    if (newReco) {
                        directPatch.recommandation = newReco;
                        updatedFieldsSet.add('Recommandation');
                    }
                } else {
                    if (newConstat) {
                        directPatch.description = newConstat;
                        updatedFieldsSet.add('Constat');
                    }
                    if (newReco) {
                        directPatch.recommandation = newReco;
                        updatedFieldsSet.add('Recommandation');
                    }
                    if (!directPatch.description && !directPatch.recommandation && rawPatch.risqueIdentifie) {
                        directPatch.description = snap.description
                            ? `${snap.description}\n${String(rawPatch.risqueIdentifie).trim()}`
                            : String(rawPatch.risqueIdentifie).trim();
                        updatedFieldsSet.add('Constat');
                    }
                }

                if (applyPatchToPC(idx, directPatch)) updated++;
                if (!replyText && res && (res.reponseAgent || res.reply || res.message)) {
                    replyText = res.reponseAgent || res.reply || res.message;
                }
            }

            // Sauvegarde + rafraîchissement immédiat du DOM de la Fiche de Contrôle
            persistAndRefreshFC();

            // Mise en évidence visuelle directe des champs Constat / Recommandation mis à jour
            try {
                const updatedFields = Array.from(updatedFieldsSet);
                const firstPcIdx = indices[0];
                const pcCard = document.querySelector(`[data-pc-index="${firstPcIdx}"], #pc-card-${firstPcIdx}`);
                const targets = [];
                if (updatedFields.includes('Constat')) {
                    document.querySelectorAll(`textarea[id*="constat"], textarea[data-field="constat"]`).forEach(el => targets.push(el));
                }
                if (updatedFields.includes('Recommandation')) {
                    document.querySelectorAll(`textarea[id*="recommandation"], textarea[data-field="recommandation"], textarea[id*="reco"]`).forEach(el => targets.push(el));
                }
                targets.forEach(el => {
                    el.style.transition = 'box-shadow 0.35s ease, background-color 0.35s ease';
                    el.style.boxShadow = '0 0 0 3px rgba(16,185,129,0.55)';
                    el.style.backgroundColor = '#ECFDF5';
                    setTimeout(() => { el.style.boxShadow = ''; el.style.backgroundColor = ''; }, 1800);
                });
                if (pcCard && typeof pcCard.scrollIntoView === 'function') {
                    pcCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            } catch (e) {}

            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            const fieldsLabel = updatedFieldsSet.size > 0 ? Array.from(updatedFieldsSet).join(' + ') : 'Champ ciblé';
            const pcLabel = indices.length > 1 ? `${updated} PC` : `PC #${indices[0] + 1}`;
            chatHistory.push({ role: 'user', content: msg }, { role: 'agent', content: replyText || 'Modification appliquée.' });
            appendChatBubble('agent', `${esc(replyText || 'Instruction appliquée avec succès sur la Fiche de Contrôle.')}<br><span style="font-size:0.73rem;color:#059669;font-weight:800;">✔ ${esc(fieldsLabel)} mis à jour directement sur ${esc(pcLabel)} (${elapsedSec} s) · Consigne mémorisée · Avis Chef de Centre préservé.</span>`);
            showFeedback('ok', `✓ Proposition appliquée directement (${esc(fieldsLabel)} · ${elapsedSec} s)`,
                `La mise à jour a été appliquée directement sur <strong>${esc(fieldsLabel)}</strong> (${esc(pcLabel)}). L'<strong>Avis du Chef de Centre</strong> reste intact.`);
        } catch (err) {
            appendChatBubble('agent', `<span style="color:#991B1B;">Erreur : ${esc(err.message || err)}</span>`);
        } finally {
            if (btnVal) { btnVal.disabled = false; btnVal.textContent = '✓ Valider'; }
        }
    }

    // ==================== 10. DICTÉE VOCALE & IMPORT AUDIO (MODÈLE EXACT GA V2) ====================
    let micRunningBrowser = false;
    let micRunningGemini = false;
    let dicteeInstance = null;
    let recorderInstance = null;

    async function refreshMicDeviceList() {
        const meterDevSel = document.getElementById('ac-mic-device-select');
        if (!meterDevSel || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const mics = devices.filter(d => d.kind === 'audioinput');
            if (mics.length > 1) {
                const prev = meterDevSel.value || 'default';
                meterDevSel.innerHTML = mics.map((m, i) =>
                    `<option value="${esc(m.deviceId)}">${esc(m.label || ('Entrée audio ' + (i + 1)))}</option>`
                ).join('');
                if ([...meterDevSel.options].some(o => o.value === prev)) meterDevSel.value = prev;
                meterDevSel.style.display = '';
            } else {
                meterDevSel.style.display = 'none';
            }
        } catch (e) {}
    }

    async function traiterAudioAvecGemini(blobOrFile, labelSource = 'enregistrement micro') {
        const IA = window.AgentControleurIA;
        const statusEl = document.getElementById('ac-mic-status');
        const brouillonEl = document.getElementById('ac-brouillon-input');
        if (!blobOrFile || !IA || typeof IA.transcrireAudioViaGemini !== 'function') return;
        if (statusEl) statusEl.textContent = `⏳ Transcription IA (${labelSource}) en cours (Darija / Arabe / Français)...`;
        try {
            const res = await IA.transcrireAudioViaGemini(blobOrFile, {
                langHint: 'Darija marocaine, Arabe et/ou Français'
            });
            const txt = (res && (res.brouillonTirets || res.texteTranscrit || res.text)) || '';
            if (txt && brouillonEl) {
                brouillonEl.value = (brouillonEl.value ? brouillonEl.value.trimEnd() + '\n' : '') + txt.trim();
                brouillonEl.dispatchEvent(new Event('input', { bubbles: true }));
                brouillonEl.scrollTop = brouillonEl.scrollHeight;
                brouillonEl.focus();
                if (statusEl) statusEl.textContent = `✔ Audio transcrit avec succès (${labelSource}) — prêt pour « Générer le PC de A à Z ».`;
            } else if (statusEl) {
                statusEl.textContent = (res && (res.error || res.message)) || '⚠ Transcription impossible : vérifiez votre clé Gemini dans Feuille 8 → Onglet 5 (Agent Contrôleur IA).';
            }
        } catch (err) {
            if (statusEl) {
                const errMsg = esc(err && err.message ? err.message : String(err));
                statusEl.innerHTML = `<span style="color:#B91C1C;font-weight:700;">⚠ Erreur transcription audio : ${errMsg}</span> <button type="button" id="ac-switch-browser-mic" style="margin-left:6px;padding:2px 8px;border-radius:6px;border:1px solid #082567;background:#EFF6FF;color:#082567;font-weight:700;font-size:0.74rem;cursor:pointer;">🎤 Utiliser dictée directe FR</button>`;
                document.getElementById('ac-switch-browser-mic')?.addEventListener('click', () => {
                    const langSel = document.getElementById('ac-mic-lang');
                    if (langSel) langSel.value = 'fr-FR';
                    handleMicToggle();
                });
            }
        }
    }

    function ensureVoiceEngines() {
        const IA = window.AgentControleurIA;
        const btn = document.getElementById('ac-btn-mic');
        const statusEl = document.getElementById('ac-mic-status');
        const meterWrap = document.getElementById('ac-mic-meter-wrap');
        const meterFill = document.getElementById('ac-mic-meter-fill');
        const levelTxt = document.getElementById('ac-mic-level-txt');
        const langSel = document.getElementById('ac-mic-lang');
        const brouillonEl = document.getElementById('ac-brouillon-input');

        if (!dicteeInstance && IA && typeof IA.creerDicteeVocale === 'function') {
            dicteeInstance = IA.creerDicteeVocale({
                lang: (langSel && langSel.value === 'ar-MA') ? 'ar-MA' : 'fr-FR',
                onStatus: (st) => {
                    if (st === 'listening') {
                        micRunningBrowser = true;
                        if (btn) { btn.classList.add('recording'); btn.textContent = '⏹ Arrêter la dictée'; }
                        if (statusEl) statusEl.textContent = '🎤 Dictée navigateur active — parlez clairement dans votre microphone...';
                    } else if (st === 'waiting_speech') {
                        if (statusEl) statusEl.textContent = '🎤 En attente de votre voix... parlez près du micro.';
                    } else if (st === 'stopped') {
                        micRunningBrowser = false;
                        if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                    }
                },
                onResult: ({ finalText, interimText }) => {
                    if (interimText && statusEl) {
                        statusEl.textContent = `🎤 En cours : ${interimText}`;
                    }
                    if (finalText && brouillonEl) {
                        const clean = String(finalText).trim();
                        if (clean) {
                            const prefix = clean.startsWith('-') ? '' : '- ';
                            brouillonEl.value = (brouillonEl.value ? brouillonEl.value.trimEnd() + '\n' : '') + prefix + clean;
                            brouillonEl.dispatchEvent(new Event('input', { bubbles: true }));
                            brouillonEl.scrollTop = brouillonEl.scrollHeight;
                            if (statusEl) statusEl.textContent = '✔ Dictée ajoutée dans le brouillon — continuez à parler ou cliquez sur « Arrêter ».';
                        }
                    }
                },
                onFallbackNeeded: (reason) => {
                    micRunningBrowser = false;
                    if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                    const cfg = IA.getHybridConfig ? IA.getHybridConfig() : {};
                    const geminiReady = Boolean(IA.isCloudModeReady && IA.isCloudModeReady() && String(cfg.provider || '').toUpperCase() === 'GEMINI');
                    if (geminiReady && langSel) {
                        langSel.value = 'GEMINI_MIC';
                        if (statusEl) statusEl.textContent = `ℹ️ ${reason} Mode basculé automatiquement sur « Audio IA Darija + FR ». Cliquez à nouveau sur 🎤 Dictée vocale.`;
                    } else if (statusEl) {
                        statusEl.textContent = `⚠ ${reason} Activez Gemini dans Feuille 8 → Onglet 5 (Agent Contrôleur IA) pour « Audio IA Darija + FR » ou utilisez « 📎 Importer un audio vocal ».`;
                    }
                },
                onError: (msg) => {
                    micRunningBrowser = false;
                    if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                    if (statusEl) statusEl.textContent = '⚠ ' + msg;
                },
                onEnd: () => {
                    micRunningBrowser = false;
                    if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                }
            });
        }

        if (!recorderInstance && IA && typeof IA.creerEnregistreurAudioIA === 'function') {
            recorderInstance = IA.creerEnregistreurAudioIA({
                onStart: () => {
                    micRunningGemini = true;
                    if (meterWrap) meterWrap.style.display = 'flex';
                    if (btn) { btn.classList.add('recording'); btn.textContent = '⏹ Arrêter & Transcrire'; }
                    if (statusEl) statusEl.textContent = '🎙 Enregistrement audio en cours (Darija + FR)... Cliquez sur « Arrêter & Transcrire » quand vous avez terminé.';
                    refreshMicDeviceList();
                },
                onLevel: (pct, heardVoice) => {
                    if (meterFill) meterFill.style.width = `${Math.max(4, Math.min(100, Math.round(pct || 0)))}%`;
                    if (levelTxt) {
                        if ((pct || 0) >= 5) {
                            levelTxt.textContent = '✓ Voix détectée !';
                            levelTxt.style.color = '#15803D';
                        } else {
                            levelTxt.textContent = heardVoice ? 'En écoute...' : 'Signal faible — vérifiez le micro Windows / kit';
                            levelTxt.style.color = heardVoice ? '#475569' : '#B45309';
                        }
                    }
                },
                onStop: async (audioBlob, durSec) => {
                    micRunningGemini = false;
                    if (meterWrap) meterWrap.style.display = 'none';
                    if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                    if (!audioBlob || audioBlob.size < 400) {
                        if (statusEl) statusEl.textContent = '⚠ Enregistrement trop court ou silencieux. Vérifiez votre micro Windows et réessayez.';
                        return;
                    }
                    await traiterAudioAvecGemini(audioBlob, `micro ${Math.max(1, Math.round(durSec || 1))}s`);
                },
                onError: (msg) => {
                    micRunningGemini = false;
                    if (meterWrap) meterWrap.style.display = 'none';
                    if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                    if (statusEl) statusEl.textContent = '⚠ ' + msg;
                }
            });
        }
    }

    async function handleMicToggle() {
        const IA = window.AgentControleurIA;
        const statusEl = document.getElementById('ac-mic-status');
        const langSel = document.getElementById('ac-mic-lang');
        const meterDevSel = document.getElementById('ac-mic-device-select');
        const langMode = (langSel && langSel.value) || 'GEMINI_MIC';

        ensureVoiceEngines();

        // Arrêt si déjà actif
        if (micRunningGemini && recorderInstance) {
            recorderInstance.stop();
            return;
        }
        if (micRunningBrowser && dicteeInstance) {
            dicteeInstance.stop();
            return;
        }

        if (langMode === 'GEMINI_MIC') {
            const cloudReady = Boolean(IA && IA.isCloudModeReady && IA.isCloudModeReady());
            if (!cloudReady) {
                // Bascule douce : si dictée navigateur supportée, proposer FR direct ou config IA Cloud
                if (dicteeInstance && dicteeInstance.supported && langSel) {
                    langSel.value = 'fr-FR';
                    if (statusEl) statusEl.textContent = 'ℹ️ Clé IA Cloud non configurée : bascule automatique sur la dictée directe navigateur (fr-FR).';
                    dicteeInstance.setLang && dicteeInstance.setLang('fr-FR');
                    dicteeInstance.start();
                    return;
                }
                if (statusEl) statusEl.textContent = '⚠ Pour utiliser « Audio IA Darija + FR », enregistrez votre clé API dans Feuille 8 (Gestion des Accès) → Onglet 5 (Agent Contrôleur IA).';
                return;
            }
            if (!recorderInstance || !recorderInstance.supported) {
                if (statusEl) statusEl.textContent = '⚠ Enregistrement micro non supporté par ce navigateur. Utilisez « 📎 Importer un audio vocal ».';
                return;
            }
            const chosenDevId = (meterDevSel && meterDevSel.style.display !== 'none' && meterDevSel.value) ? meterDevSel.value : 'default';
            recorderInstance.start(chosenDevId);
            return;
        }

        // Mode navigateur (fr-FR ou ar-MA)
        if (!dicteeInstance || !dicteeInstance.supported) {
            if (statusEl) statusEl.textContent = '⚠ La dictée navigateur nécessite Google Chrome ou Microsoft Edge. Utilisez « Audio IA Darija + FR » ou « 📎 Importer un audio vocal ».';
            return;
        }
        if (typeof dicteeInstance.setLang === 'function') {
            dicteeInstance.setLang(langMode === 'ar-MA' ? 'ar-MA' : 'fr-FR');
        }
        dicteeInstance.start();
    }

    async function handleAudioFileImport(file) {
        if (!file) return;
        await traiterAudioAvecGemini(file, file.name);
    }

    // ==================== 11. STUDIO RAPPORTS & PRÉSENTATIONS ====================
    function handleOpenStudio() {
        const LIV = window.AgentControleurLivrables;
        if (!LIV || typeof LIV.ouvrirStudioRapports !== 'function') {
            showFeedback('warning', 'Studio indisponible', 'Le module Centre de rapports et présentation n\'est pas chargé.');
            return;
        }
        const pts = getPoints();
        const currentMissionAlerts = pts.map((_, idx) => buildVirtualRecordFromPC(idx)).filter(Boolean);
        const idx = getPrimaryPcIndex();
        const ficheCourante = idx >= 0 ? buildVirtualRecordFromPC(idx) : null;
        LIV.ouvrirStudioRapports({
            ficheCourante,
            alertesSupplementaires: currentMissionAlerts,
            sourcePage: 'FC'
        });
    }

    // ==================== 12. COACH Q&R ====================
    async function handleCoachAsk(questionText) {
        const IA = window.AgentControleurIA;
        const q = String(questionText || document.getElementById('ac-coach-input')?.value || '').trim();
        const replyEl = document.getElementById('ac-coach-reply');
        if (!q || !replyEl) return;
        replyEl.style.display = 'block';
        replyEl.innerHTML = '⏳ Analyse de votre question métier...';
        try {
            const ans = IA && typeof IA.repondreCoachQuestionAsync === 'function'
                ? await IA.repondreCoachQuestionAsync(q)
                : (IA && typeof IA.repondreCoachQuestion === 'function' ? IA.repondreCoachQuestion(q) : 'Réponse indisponible.');
            replyEl.innerHTML = typeof ans === 'string' ? ans.replace(/\n/g, '<br>') : esc(JSON.stringify(ans));
        } catch (e) {
            replyEl.innerHTML = esc(e.message || e);
        }
    }

    // ==================== SÉLECTION RAPIDE D'UN PC DEPUIS SA CARTE ====================
    window.acSelectPcForCopilot = function (idx) {
        const panel = document.getElementById('ac-copilot-panel');
        const body = document.getElementById('ac-copilot-body');
        const toggleBtn = document.getElementById('ac-toggle-body');
        if (body && body.style.display === 'none') {
            body.style.display = 'block';
            if (toggleBtn) toggleBtn.textContent = 'Réduire ▲';
        }
        syncPcSelectorFromMission(idx);
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document.getElementById('ac-brouillon-input');
        if (input) setTimeout(() => input.focus(), 300);
    };

    // ==================== GARDE NON-DESTRUCTIVE AVANT ARCHIVAGE ====================
    window.acVerifyBeforeArchiveFC = function (idx) {
        const audit = auditerPointsFC([idx]);
        if (audit.critiquesCount > 0) {
            const summary = audit.anomalies.filter(a => a.level === 'critique').map(a => '• ' + a.msg).join('\n');
            const ok = confirm(
                `🤖 Agent Contrôleur IA — ${audit.critiquesCount} anomalie(s) critique(s) détectée(s) sur PC #${idx + 1} (Score : ${audit.score}/100) :\n\n${summary}\n\nCliquez sur « Annuler » pour laisser AC corriger en 1 clic, ou « OK » pour archiver quand même.`
            );
            if (!ok) {
                window.acSelectPcForCopilot(idx);
                handleQualityCheck();
                return false;
            }
        }
        return true;
    };

    // ==================== INITIALISATION DU PONT AC POUR FC ====================
    function initBridgeFC() {
        const IA = window.AgentControleurIA;
        if (!IA) return;
        if (typeof IA.configure === 'function') IA.configure({ profile: 'FCI' });

        activeProposals = loadProposals();
        renderActiveProposalsBar();
        updateEngineBadge();
        if (typeof IA.loadHybridConfigFromCloud === 'function') {
            IA.loadHybridConfigFromCloud().then(updateEngineBadge).catch(() => {});
        }

        // Peupler les exemples multi-processus
        const demoSel = document.getElementById('ac-demo-select');
        if (demoSel && Array.isArray(IA.EXEMPLES_PROCESSUS)) {
            demoSel.innerHTML = IA.EXEMPLES_PROCESSUS.map((ex, i) =>
                `<option value="${i}">${esc(ex.label || ex.processus || ('Exemple ' + (i + 1)))}</option>`
            ).join('');
        }

        // Peupler les 20 directives rapides du chat
        const chipsBox = document.getElementById('ac-directives-chips');
        if (chipsBox && Array.isArray(IA.DIRECTIVES_AMELIORATION_CATALOG)) {
            chipsBox.innerHTML = IA.DIRECTIVES_AMELIORATION_CATALOG.map(d =>
                `<button type="button" class="ac-btn ac-btn-ghost ac-dir-chip" style="padding:3px 8px;font-size:0.72rem;" data-dir="${esc(d.instruction || d.label)}">${esc(d.label)}</button>`
            ).join('');
            chipsBox.querySelectorAll('.ac-dir-chip').forEach(btn => {
                btn.addEventListener('click', () => {
                    const inp = document.getElementById('ac-chat-input');
                    if (inp) { inp.value = btn.getAttribute('data-dir') || ''; inp.focus(); }
                });
            });
        }

        // Écouteurs UI
        document.getElementById('ac-toggle-body')?.addEventListener('click', () => {
            const body = document.getElementById('ac-copilot-body');
            const btn = document.getElementById('ac-toggle-body');
            if (!body || !btn) return;
            const hidden = body.style.display === 'none';
            body.style.display = hidden ? 'block' : 'none';
            btn.textContent = hidden ? 'Réduire ▲' : 'Déplier ▼';
        });

        document.getElementById('ac-fc-pc-select')?.addEventListener('change', (e) => {
            selectedPcValue = e.target.value;
            renderPcContextStrip();
        });

        document.getElementById('ac-btn-demo-brouillon')?.addEventListener('click', () => {
            const idx = parseInt(document.getElementById('ac-demo-select')?.value || '0', 10);
            const ex = (IA.EXEMPLES_PROCESSUS || [])[idx];
            const ta = document.getElementById('ac-brouillon-input');
            if (ex && ta) {
                ta.value = `POP 120, ECH 30, OK 24, KO 6\n${ex.brouillon || ex.texte || ''}`;
            }
        });

        document.getElementById('ac-btn-clear-brouillon')?.addEventListener('click', () => {
            const ta = document.getElementById('ac-brouillon-input');
            if (ta) ta.value = '';
        });

        document.getElementById('ac-btn-generate-all')?.addEventListener('click', handleGenerateAll);
        document.getElementById('ac-btn-improve-manual')?.addEventListener('click', handleImproveManual);
        document.getElementById('ac-btn-constat')?.addEventListener('click', handleRedigerConstatFCI);
        document.getElementById('ac-btn-reco')?.addEventListener('click', handleRecommandationSMART);
        document.getElementById('ac-btn-quality')?.addEventListener('click', handleQualityCheck);
        document.getElementById('ac-btn-duplicates')?.addEventListener('click', handleDuplicatesCheck);
        document.getElementById('ac-btn-suivi')?.addEventListener('click', handleAideSuivi);
        document.getElementById('ac-btn-dossier')?.addEventListener('click', handleOpenStudio);
        document.getElementById('ac-btn-mic')?.addEventListener('click', handleMicToggle);

        document.getElementById('ac-btn-import-audio')?.addEventListener('click', () => {
            document.getElementById('ac-audio-file-input')?.click();
        });
        document.getElementById('ac-audio-file-input')?.addEventListener('change', (e) => {
            const f = e.target.files && e.target.files[0];
            if (f) handleAudioFileImport(f);
            e.target.value = '';
        });

        document.getElementById('ac-btn-reformuler-toggle')?.addEventListener('click', () => {
            const p = document.getElementById('ac-reformuler-panel');
            if (p) p.style.display = p.style.display === 'none' ? 'block' : 'none';
        });
        document.querySelectorAll('.ac-ref-target-btn').forEach(btn => {
            btn.addEventListener('click', () => handleReformuler(btn.getAttribute('data-ref-cible')));
        });
        document.getElementById('ac-btn-undo-reformuler')?.addEventListener('click', performUndo);
        document.getElementById('ac-chat-undo-inline')?.addEventListener('click', performUndo);

        // Chat
        document.getElementById('ac-btn-open-chat')?.addEventListener('click', () => {
            const cw = document.getElementById('ac-chat-workspace');
            if (cw) {
                cw.style.display = 'block';
                const msgs = document.getElementById('ac-chat-messages');
                if (msgs && msgs.children.length === 0) {
                    appendChatBubble('agent', 'Bonjour ! Je suis <strong>Agent Contrôleur IA (AC)</strong> adapté à la <strong>Fiche de Contrôle (FC)</strong>. Sélectionnez le PC cible ci-dessus et indiquez-moi l\'amélioration souhaitée (Constat, Recommandation, ton, délai, format FRAP…). L\'<em>Avis du Chef de Centre</em> reste toujours préservé.');
                }
                document.getElementById('ac-chat-input')?.focus();
            }
        });
        document.getElementById('ac-chat-close')?.addEventListener('click', () => {
            const cw = document.getElementById('ac-chat-workspace');
            if (cw) cw.style.display = 'none';
        });
        document.getElementById('ac-chat-clear')?.addEventListener('click', () => {
            chatHistory = [];
            const msgs = document.getElementById('ac-chat-messages');
            if (msgs) msgs.innerHTML = '';
        });
        document.getElementById('ac-toggle-chips')?.addEventListener('click', () => {
            const box = document.getElementById('ac-directives-chips');
            if (box) box.style.display = box.style.display === 'none' ? 'flex' : 'none';
        });
        document.getElementById('ac-chat-validate')?.addEventListener('click', handleChatValidate);
        document.getElementById('ac-chat-input')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleChatValidate();
            }
        });

        // Coach Q&R
        document.getElementById('ac-btn-coach-toggle')?.addEventListener('click', () => {
            const cp = document.getElementById('ac-coach-panel');
            if (cp) cp.style.display = cp.style.display === 'none' ? 'block' : 'none';
        });
        document.getElementById('ac-coach-ask')?.addEventListener('click', () => handleCoachAsk());
        document.getElementById('ac-coach-input')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); handleCoachAsk(); }
        });
        document.querySelectorAll('.ac-coach-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                const q = btn.getAttribute('data-q') || '';
                const inp = document.getElementById('ac-coach-input');
                if (inp) inp.value = q;
                handleCoachAsk(q);
            });
        });

        // Synchro permanente avec les re-renders de FicheControle.html
        window.addEventListener('fci-fc-rendered', () => syncPcSelectorFromMission());
        window.addEventListener('fci-auth-ready', () => {
            updateEngineBadge();
            if (typeof IA.loadHybridConfigFromCloud === 'function') {
                IA.loadHybridConfigFromCloud().then(updateEngineBadge).catch(() => {});
            }
        });

        syncPcSelectorFromMission();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBridgeFC);
    } else {
        initBridgeFC();
    }
})();
