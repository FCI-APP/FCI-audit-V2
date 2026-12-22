/**
 * FCI V2 — Pont complet Agent Contrôleur IA (AC) pour la Feuille 4 : Fiche de la vérification des encaisses (FV)
 * Direction Contrôle Générale — Division Contrôle Permanent — Barid Al-Maghrib
 *
 * Particularités FV gérées nativement :
 * - Multi-PC ET Multi-Constats par PC : sélecteur ciblant un Constat précis (PC #i · Constat #j),
 *   tous les constats d'un PC (PC #i), ou tous les PC & Constats de la fiche (ALL).
 * - Métriques par Constat : POP, ECH, OK, KO, TC (%), Statut (EN_COURS / CLOTURE / NON_CLOTURE),
 *   écarts de caisse / encaisse (DH / MAD), Processus, Risque, Contrôle, Point de contrôle.
 * - Contrôle d'intégrité strict : blocage de « Générer » si ECH > POP (saisie manuelle et dictée vocale).
 * - Règle stricte : « Avis du chef de centre / responsable » (avisText / avisResponsable) est FACULTATIF,
 *   saisi uniquement par le Chef de Centre et JAMAIS rempli ni modifié par l'Agent IA.
 * - Compatibilité complète : Moteur Expert Barid 100 % hors-ligne + IA Cloud Hybride (gemini-3.1-flash-lite-preview + cache).
 */
(function () {
    'use strict';

    const PROPOSALS_SESSION_KEY = 'fci_v2_ac_fv_active_proposals_v1';
    const undoStack = [];
    let reformulerIterCount = 0;
    let activeProposals = [];
    let chatHistory = [];
    let selectedTargetValue = '0:0';

    const FV_EXEMPLES_ENCAISSES = [
        {
            label: 'Trésorerie — Arrêté journalier & Écart de caisse (DH)',
            brouillon: 'POP 45, ECH 30, OK 26, KO 4\n- Écart de caisse négatif de 1 250 DH constaté lors de l\'arrêté journalier du guichet 2\n- Absence de visa contradictoire du chef de centre sur le PV d\'arrêté de caisse\n- Justificatif de régularisation non annexé au registre des encaisses'
        },
        {
            label: 'Trésorerie — Versement BAM J+1 & Fonds CRBT',
            brouillon: 'POP 60, ECH 25, OK 20, KO 5\n- Retard de 3 jours sur 5 versements de recettes budgétaires au compte BAM 8515743 (montant total 18 400 DH)\n- Bordereaux de remise CRBT non rapprochés avec SI COMMERCIAL en fin de journée'
        },
        {
            label: 'Philatélie — Stock Valeurs Postales',
            brouillon: 'POP 120, ECH 40, OK 37, KO 3\n- Écart d\'inventaire physique de 420 DH sur les valeurs postales au guichet philatélie\n- Fiche de stock manuelle non mise à jour depuis 48h par rapport à SI COMMERCIAL'
        },
        {
            label: 'Sûreté — Stock Emballages & Approvisionnement',
            brouillon: 'POP 80, ECH 20, OK 20, KO 0\n- Stock d\'emballages conforme aux quantités saisies sur SI COMMERCIAL, aucun écart détecté, RAS'
        }
    ];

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

    function getPoints() {
        try {
            if (typeof window.getPointsFV === 'function') {
                const pts = window.getPointsFV();
                return Array.isArray(pts) ? pts : [];
            }
        } catch (e) {}
        return [];
    }

    function getMissionMeta() {
        try {
            if (typeof window.getMissionMetaFV === 'function') {
                return window.getMissionMetaFV() || {};
            }
        } catch (e) {}
        return {};
    }

    function getAllTargets() {
        const pts = getPoints();
        const list = [];
        pts.forEach((p, pIndex) => {
            const constats = Array.isArray(p.constats) ? p.constats : [];
            constats.forEach((c, cIndex) => {
                list.push({ pIndex, cIndex, point: p, constat: c });
            });
        });
        return list;
    }

    function getSelectedTargets() {
        const pts = getPoints();
        if (pts.length === 0) return [];
        const sel = document.getElementById('ac-fv-pc-select');
        const val = sel ? sel.value : selectedTargetValue;

        if (val === 'ALL') {
            return getAllTargets();
        }
        if (String(val).startsWith('PC:')) {
            const pIdx = parseInt(String(val).slice(3), 10);
            const p = pts[pIdx];
            if (!p || !Array.isArray(p.constats)) return [];
            return p.constats.map((c, cIndex) => ({ pIndex: pIdx, cIndex, point: p, constat: c }));
        }
        const parts = String(val || '0:0').split(':');
        const pIdx = parseInt(parts[0], 10);
        const cIdx = parseInt(parts[1] ?? '0', 10);
        if (!isNaN(pIdx) && pts[pIdx] && Array.isArray(pts[pIdx].constats)) {
            const effC = (!isNaN(cIdx) && pts[pIdx].constats[cIdx]) ? cIdx : 0;
            if (pts[pIdx].constats[effC]) {
                return [{ pIndex: pIdx, cIndex: effC, point: pts[pIdx], constat: pts[pIdx].constats[effC] }];
            }
        }
        const all = getAllTargets();
        return all.length > 0 ? [all[0]] : [];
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

    function syncTargetSelectorFromFV(forceValue = null) {
        const sel = document.getElementById('ac-fv-pc-select');
        const ctxEl = document.getElementById('ac-fv-pc-context');
        if (!sel) return;

        const pts = getPoints();
        const all = getAllTargets();
        const prev = forceValue !== null ? String(forceValue) : (sel.value || selectedTargetValue || '0:0');

        if (pts.length === 0 || all.length === 0) {
            sel.innerHTML = '<option value="">Aucun PC chargé sur la fiche (ajoutez un PC ou cliquez sur « Mode démo FV »)</option>';
            selectedTargetValue = '';
            if (ctxEl) {
                ctxEl.innerHTML = '<span style="color:#64748B;">Aucun point de contrôle d\'encaisse actif. Ajoutez un PC depuis « Sélection de la Référence (Encaisses.json) », chargez depuis la BDD ou utilisez <strong>Mode démo FV</strong>.</span>';
            }
            return;
        }

        let html = '';
        pts.forEach((p, pIdx) => {
            const constats = Array.isArray(p.constats) ? p.constats : [];
            const procShort = String(p.processus || 'Encaisse').slice(0, 28);
            constats.forEach((c, cIdx) => {
                const tc = (typeof c.rate === 'number') ? `${c.rate.toFixed(1)}%` : '--%';
                const ko = c.ko !== undefined ? c.ko : 0;
                const val = `${pIdx}:${cIdx}`;
                html += `<option value="${val}">PC #${pIdx + 1} · Constat #${cIdx + 1} — ${esc(procShort)} (TC: ${esc(tc)} · KO: ${esc(ko)})</option>`;
            });
            if (constats.length > 1) {
                html += `<option value="PC:${pIdx}">📌 Tout le PC #${pIdx + 1} (${constats.length} constats — ${esc(procShort)})</option>`;
            }
        });

        if (all.length > 1) {
            html += `<option value="ALL">📋 Tous les PC &amp; Constats de la fiche (${pts.length} PC · ${all.length} constats — Traitement global)</option>`;
        }

        sel.innerHTML = html;
        const validValues = new Set([...sel.options].map(o => o.value));
        selectedTargetValue = validValues.has(prev) ? prev : (all[0] ? `${all[0].pIndex}:${all[0].cIndex}` : '');
        sel.value = selectedTargetValue;
        renderTargetContextStrip();
    }

    function extraireEcartsEncaisseFV(texte) {
        const s = String(texte || '');
        if (!s.trim()) return [];
        const matches = [];
        const rx = /(?:[eé]cart(?:\s+de\s+caisse|\s+d'encaisse|\s+d'inventaire)?|manquant|exc[eé]dent|d[eé]ficit|versement|montant|solde|caisse)\s*(?:de|:|=)?\s*(\d[\d\s.,]*\s*(?:dh|mad|dirhams?))/gi;
        let m;
        while ((m = rx.exec(s)) !== null) {
            if (m[0]) matches.push(m[0].trim());
            if (matches.length >= 4) break;
        }
        if (matches.length === 0) {
            const rxGeneric = /(\d[\d\s.,]*\s*(?:dh|mad|dirhams?))/gi;
            while ((m = rxGeneric.exec(s)) !== null) {
                if (m[1]) matches.push(m[1].trim());
                if (matches.length >= 3) break;
            }
        }
        return Array.from(new Set(matches));
    }

    function renderTargetContextStrip() {
        const ctxEl = document.getElementById('ac-fv-pc-context');
        if (!ctxEl) return;
        const targets = getSelectedTargets();
        if (targets.length === 0) {
            ctxEl.innerHTML = '';
            return;
        }

        const selVal = document.getElementById('ac-fv-pc-select')?.value || selectedTargetValue;
        if (selVal === 'ALL' || String(selVal).startsWith('PC:')) {
            let sumPop = 0, sumEch = 0, sumOk = 0, sumKo = 0, sumTc = 0, tcCount = 0;
            const pcSet = new Set();
            targets.forEach(({ pIndex, constat }) => {
                pcSet.add(pIndex);
                sumPop += parseInt(constat.population, 10) || 0;
                sumEch += parseInt(constat.echantillon, 10) || 0;
                sumOk += parseInt(constat.ok, 10) || 0;
                sumKo += parseInt(constat.ko, 10) || 0;
                if ((parseInt(constat.echantillon, 10) || 0) > 0) {
                    sumTc += parseFloat(constat.rate || 0);
                    tcCount++;
                }
            });
            const avgTc = tcCount > 0 ? (sumTc / tcCount).toFixed(1) : '100.0';
            const modeLabel = String(selVal).startsWith('PC:')
                ? `PC #${targets[0].pIndex + 1} (${targets.length} constats)`
                : `Mode Global : ${pcSet.size} PC · ${targets.length} constats`;
            ctxEl.innerHTML = `
                <span class="ac-fv-chip ac-fv-chip-main">${esc(modeLabel)}</span>
                <span class="ac-fv-chip">POP cumulée : ${sumPop}</span>
                <span class="ac-fv-chip">ECH cumulé : ${sumEch}</span>
                <span class="ac-fv-chip">OK : ${sumOk}</span>
                <span class="ac-fv-chip">KO : ${sumKo}</span>
                <span class="ac-fv-chip">TC moyen : ${avgTc}%</span>
                <span class="ac-fv-chip ac-fv-chip-lock">🔒 Avis Chef de Centre : exclu IA (facultatif)</span>
            `;
            return;
        }

        const { pIndex, cIndex, point, constat } = targets[0];
        const tc = typeof constat.rate === 'number' ? `${constat.rate.toFixed(1)}%` : '100.0%';
        const ecarts = extraireEcartsEncaisseFV(constat.constatText || '');
        const ecartChip = ecarts.length > 0
            ? `<span class="ac-fv-chip" style="background:#FEF2F2;color:#991B1B;border-color:#FCA5A5;">💰 ${esc(ecarts[0])}</span>`
            : '';
        ctxEl.innerHTML = `
            <span class="ac-fv-chip ac-fv-chip-main">Cible : PC #${pIndex + 1} · Constat #${cIndex + 1}</span>
            <span class="ac-fv-chip">Processus : ${esc(point.processus || '--')}</span>
            <span class="ac-fv-chip">POP : ${constat.population || 0}</span>
            <span class="ac-fv-chip">ECH : ${constat.echantillon || 0}</span>
            <span class="ac-fv-chip">OK : ${constat.ok || 0}</span>
            <span class="ac-fv-chip">KO : ${constat.ko || 0}</span>
            <span class="ac-fv-chip">TC : ${esc(tc)}</span>
            <span class="ac-fv-chip">Statut : ${esc(constat.statut || 'EN_COURS')}</span>
            ${ecartChip}
            <span class="ac-fv-chip ac-fv-chip-lock">🔒 Avis Chef de Centre : exclu IA</span>
            <div style="width:100%;font-size:0.74rem;color:#334155;margin-top:2px;"><strong>PC :</strong> ${esc(point.pointDeControle || point.controle || '--')}</div>
        `;
    }

    function normaliserNombresDictee(texte) {
        let s = String(texte || '');
        s = s.replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));
        s = s.replace(/\bk\s*[\.\-\s]\s*o\b/gi, 'KO')
             .replace(/\b(?:chaos|cao|khao|cas\s+o)\b/gi, 'KO')
             .replace(/\bo\s*[\.\-\s]\s*k\b/gi, 'OK')
             .replace(/\b(?:okay|okey)\b/gi, 'OK');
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
        const keysPattern = Object.keys(wordsMap).sort((a, b) => b.length - a.length).join('|');
        const ctxAfter = new RegExp(`((?:^|[^a-zA-ZÀ-ÿ0-9_])(?:pop(?:ulation)?|ech(?:antillon)?|[eé]chantillons?|ok|ko|conformes?|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?|sur|est\\s+de|[eé]gale?\\s*[aà]?|nombre\\s+de)(?![a-zA-ZÀ-ÿ0-9_])[^\\d\\n]{0,18}?)(?<![a-zA-ZÀ-ÿ0-9_])(${keysPattern})(?![a-zA-ZÀ-ÿ0-9_])`, 'gi');
        s = s.replace(ctxAfter, (_, pre, w) => `${pre}${wordsMap[w.toLowerCase()] || w}`);
        const ctxBefore = new RegExp(`(?<![a-zA-ZÀ-ÿ0-9_])(${keysPattern})(\\s+(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|encaisses?|caisses?|ok\\b|ko\\b|conformes?|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?))`, 'gi');
        s = s.replace(ctxBefore, (_, w, post) => `${wordsMap[w.toLowerCase()] || w}${post}`);
        return s;
    }

    function completerMetriquesFV(rawMetrics, existingConstat = null) {
        if (!rawMetrics || typeof rawMetrics !== 'object') return null;
        const c = (existingConstat && typeof existingConstat === 'object') ? existingConstat : {};
        const cardPop = parseInt(c.population, 10) || 0;
        const cardEch = parseInt(c.echantillon, 10) || 0;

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

        // Contrôle d'intégrité strict : ECH doit toujours être <= POP
        if (fPop !== null && fEch !== null && fEch > fPop) {
            return {
                population: fPop,
                echantillon: fEch,
                nombreOk: fOk,
                nombreKo: fKo,
                rate: null,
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

        const rate = (fEch && fEch > 0 && fOk !== null) ? Number(((fOk / fEch) * 100).toFixed(2)) : 100;
        return { population: fPop, echantillon: fEch, nombreOk: fOk, nombreKo: fKo, rate, echExceedsPop: false };
    }

    function extraireChiffresFV(texte, existingConstat = null) {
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
        const optUnit = `(?:\\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas|encaisses?|caisses?|bordereaux?))?`;
        const optParen = `(?:\\s*\\([^)]{1,18}\\))?`;
        const notNextOkKo = `(?!\\s*(?:ko|ok|conformes?|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?)\\b)`;

        const pop = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?(?:pop(?:ulation)?(?:\\s+totale)?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+(?:\\s\\d{3})*)`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|encaisses?|caisses?)\s*(?:au\s+total|en\s+population|global(?:e|ement)?)/i
        ]);
        const ech = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?(?:ech(?:antillon)?|[eé]chantillons?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+(?:\\s\\d{3})*)`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|encaisses?|caisses?)\s*(?:contr[oô]l[eé]s?|v[eé]rifi[eé]s?|examin[eé]s?|test[eé]s?|[eé]chantillonn[eé]s?)/i,
            /(?:^|[^a-zA-ZÀ-ÿ0-9_])sur\s+(?:un\s+[eé]chantillon\s+de\s+)?(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas|encaisses?|caisses?)?(?![a-zA-ZÀ-ÿ0-9_])/i
        ]);
        let ok = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?${optUnit.replace('(?:\\s*', '(?:')}\\s*(?:ok|conformes?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+)${notNextOkKo}`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas|encaisses?)?\s*(?:sont\s+)?(?:conformes?|ok\b)/i
        ]);
        let ko = findNum([
            new RegExp(`(?:^|[^a-zA-ZÀ-ÿ0-9_])(?:(?:nombre|nb|nbr|nbre)\\s+(?:de\\s+|des\\s+|d')?)?${optUnit.replace('(?:\\s*', '(?:')}\\s*(?:ko|non[\\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?)${optParen}(?![a-zA-ZÀ-ÿ0-9_])${sep}(\\d+)${notNextOkKo}`, 'i'),
            /(\d+)\s*(?:dossiers?|op[eé]rations?|envois?|pi[eè]ces?|articles?|[eé]l[eé]ments?|cas|encaisses?)?\s*(?:sont\s+)?(?:ko\b|non[\s-]?conformes?|anomalies?|[eé]carts?|irr[eé]gularit[eé]s?)/i
        ]);

        if (ok === null && ko === null && /\b(ras|aucune?\s+anomalie|tout\s+(?:est\s+)?(?:ok|conforme)|100\s*%\s*(?:ok|conforme)?)\b/i.test(s)) {
            ko = 0;
        }

        return completerMetriquesFV({ population: pop, echantillon: ech, nombreOk: ok, nombreKo: ko }, existingConstat);
    }

    function dedupliquerLignesDictee(existingVal, newText) {
        const cleanNew = String(newText || '').trim();
        if (!cleanNew) return existingVal || '';
        const existingLines = String(existingVal || '')
            .split(/\r?\n/)
            .map(l => l.trim())
            .filter(Boolean);
        const norm = (l) => l.replace(/^[-•*]\s*/, '').replace(/\s+/g, ' ').trim().toLowerCase();
        const seen = new Set(existingLines.map(norm));

        const incomingLines = cleanNew.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        for (const rawLine of incomingLines) {
            const formatted = rawLine.startsWith('-') ? rawLine : `- ${rawLine}`;
            const key = norm(formatted);
            if (key && !seen.has(key)) {
                seen.add(key);
                existingLines.push(formatted);
            }
        }
        return existingLines.join('\n');
    }

    function buildVirtualRecordFromTarget(pIndex, cIndex) {
        const meta = getMissionMeta();
        const pts = getPoints();
        const p = pts[pIndex];
        const c = p && Array.isArray(p.constats) ? p.constats[cIndex] : null;
        if (!p || !c) return null;

        const stMap = { CLOTURE: 'Clôturée', NON_CLOTURE: 'Non clôturée', EN_COURS: 'En cours' };
        const tcNum = typeof c.rate === 'number' ? c.rate : 100;
        const niv = tcNum < 60 ? 'Critique' : (tcNum < 80 ? 'Élevé' : (tcNum < 95 ? 'Modéré' : 'Faible'));

        return {
            dateAlerte: c.dateVerification || p.dateVerification || meta.dateVerification || '',
            regionConcernee: meta.region || '',
            centreConcerne: meta.site || '',
            controleur: meta.controleur || '',
            etatAlerte: stMap[c.statut] || 'En cours',
            objet: `${p.processus || ''} — ${p.pointDeControle || p.controle || ''}`,
            description: c.constatText || '',
            niveauRisque: niv,
            risqueIdentifie: p.risque || p.controle || '',
            recommandation: c.recoText || '',
            avisResponsable: c.avisText || '',
            // Champs métier FV natifs
            processus: p.processus || '',
            controle: p.controle || '',
            pc: p.pointDeControle || '',
            population: c.population || 0,
            echantillon: c.echantillon || 0,
            nombreOk: c.ok || 0,
            nombreKo: c.ko || 0,
            tauxConformite: tcNum.toFixed(2),
            statutConstat: c.statut || 'EN_COURS'
        };
    }

    function pushUndoSnapshot(targets, label = '') {
        const pts = getPoints();
        const snap = {
            label,
            at: new Date().toISOString(),
            items: targets.map(({ pIndex, cIndex }) => ({
                pIndex,
                cIndex,
                constatCopy: (pts[pIndex] && pts[pIndex].constats && pts[pIndex].constats[cIndex])
                    ? JSON.parse(JSON.stringify(pts[pIndex].constats[cIndex]))
                    : null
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
        (snap.items || []).forEach(({ pIndex, cIndex, constatCopy }) => {
            if (pts[pIndex] && pts[pIndex].constats && pts[pIndex].constats[cIndex] && constatCopy) {
                // RÈGLE ABSOLUE : préserver toujours avisText courant (saisi par le Chef de Centre)
                const currentAvis = pts[pIndex].constats[cIndex].avisText || '';
                pts[pIndex].constats[cIndex] = Object.assign({}, constatCopy, { avisText: currentAvis });
            }
        });
        persistAndRefreshFV();
        updateUndoButtons();
        showFeedback('ok', '↩ Version précédente restaurée', `Annulation de « ${esc(snap.label || 'dernière modification IA')} » effectuée. L'avis du Chef de Centre reste intact.`);
    }

    /**
     * Applique un patch IA sur un (pIndex, cIndex) donné — JAMAIS sur avisText !
     */
    function applyPatchToConstat(pIndex, cIndex, patch, metricsOverride = null) {
        const pts = getPoints();
        const p = pts[pIndex];
        const c = p && Array.isArray(p.constats) ? p.constats[cIndex] : null;
        if (!c) return false;
        const IA = window.AgentControleurIA;
        const fmt = (txt) => (IA && typeof IA.formaterTexteNumerote === 'function') ? IA.formaterTexteNumerote(txt) : txt;
        let changed = false;

        if (metricsOverride && typeof metricsOverride === 'object') {
            if (metricsOverride.population !== null && metricsOverride.population !== undefined) {
                c.population = metricsOverride.population; changed = true;
            }
            if (metricsOverride.echantillon !== null && metricsOverride.echantillon !== undefined) {
                c.echantillon = metricsOverride.echantillon; changed = true;
            }
            if (metricsOverride.nombreOk !== null && metricsOverride.nombreOk !== undefined) {
                c.ok = metricsOverride.nombreOk; changed = true;
            }
            if (metricsOverride.nombreKo !== null && metricsOverride.nombreKo !== undefined) {
                c.ko = metricsOverride.nombreKo; changed = true;
            }
            const curEch = parseInt(c.echantillon, 10) || 0;
            const curOk = parseInt(c.ok, 10) || 0;
            const curKo = parseInt(c.ko, 10) || 0;
            if (curEch > 0) {
                const effOk = Math.min(curEch, Math.max(0, curOk));
                c.ok = effOk;
                c.ko = Math.max(0, curEch - effOk);
                if (!c.population || parseInt(c.population, 10) < curEch) c.population = curEch;
                c.rate = Number(((c.ok / curEch) * 100).toFixed(2));
                if (c.ko === 0) c.statut = 'CLOTURE';
                else if (!c.statut || c.statut === 'CLOTURE') c.statut = 'EN_COURS';
                changed = true;
            } else if (curOk > 0 || curKo > 0) {
                const sumEch = curOk + curKo;
                c.echantillon = sumEch;
                if (!c.population || parseInt(c.population, 10) < sumEch) c.population = sumEch;
                c.rate = sumEch > 0 ? Number(((curOk / sumEch) * 100).toFixed(2)) : 100;
                if (curKo === 0) c.statut = 'CLOTURE';
                else if (!c.statut || c.statut === 'CLOTURE') c.statut = 'EN_COURS';
                changed = true;
            }
        }

        if (patch && typeof patch === 'object') {
            const newConstat = patch.constat || patch.description;
            const newReco = patch.recommandation;
            if (typeof newConstat === 'string' && newConstat.trim()) {
                c.constatText = fmt(newConstat.trim());
                changed = true;
            }
            if (typeof newReco === 'string' && newReco.trim()) {
                c.recoText = fmt(newReco.trim());
                changed = true;
            }
            // RÈGLE ABSOLUE : ne JAMAIS modifier c.avisText !
        }
        return changed;
    }

    function persistAndRefreshFV() {
        try {
            if (typeof window.renderPoints === 'function') window.renderPoints();
        } catch (e) {}
        syncTargetSelectorFromFV();
    }

    function showFeedback(type, title, bodyHtml) {
        const zone = document.getElementById('ac-feedback-zone');
        if (!zone) return;
        const map = { ok: 'ac-card-ok', warning: 'ac-card-warn', critique: 'ac-card-critique', info: '' };
        const cls = map[type] || '';
        zone.innerHTML = `
            <div class="ac-card ${cls}">
                <div class="ac-card-title">${title}</div>
                <div class="ac-card-body">${bodyHtml}</div>
            </div>
        `;
    }

    function updateEngineBadge() {
        const badge = document.getElementById('ac-engine-badge');
        const banner = document.getElementById('ac-chat-llm-banner');
        const IA = window.AgentControleurIA;
        if (!IA) return;
        const cfg = IA.getHybridConfig ? IA.getHybridConfig() : {};
        const ready = IA.isCloudModeReady ? IA.isCloudModeReady() : false;
        if (badge) {
            if (ready) {
                badge.textContent = `IA Hybride (${String(cfg.provider || 'GEMINI').toUpperCase()} · ${cfg.model || 'gemini-3.1-flash-lite-preview'})`;
                badge.style.background = 'linear-gradient(135deg,#059669,#047857)';
            } else {
                badge.textContent = 'Moteur Expert Barid (100 % Intégré)';
                badge.style.background = '';
            }
        }
        if (banner) {
            if (ready) {
                banner.style.background = '#ECFDF5';
                banner.style.color = '#065F46';
                banner.innerHTML = `<span>✨ <strong>Mode IA Cloud actif</strong> (${esc(cfg.provider)} · ${esc(cfg.model || 'gemini-3.1-flash-lite-preview')}) — Rédaction Contrôle Permanent &amp; Darija activés</span><span>Avis Chef de Centre : exclu</span>`;
            } else {
                banner.style.background = '#EFF6FF';
                banner.style.color = '#1E3A8A';
                banner.innerHTML = `<span>🛡️ <strong>Moteur Expert Barid 100 % hors-ligne</strong> — Pour activer Gemini / ChatGPT, configurez votre clé dans <a href="GestionAcces.html#tabAgentIA" style="color:#1D4ED8;text-decoration:underline;font-weight:700;">Feuille 8 → Onglet 5</a>.</span><span>Avis Chef de Centre : exclu</span>`;
            }
        }
    }

    function renderActiveProposalsBar() {
        const bar = document.getElementById('ac-active-proposals-bar');
        if (!bar) return;
        if (activeProposals.length === 0) {
            bar.style.display = 'none';
            bar.innerHTML = '';
            return;
        }
        bar.style.display = 'flex';
        bar.innerHTML = `
            <span style="font-size:0.74rem;font-weight:800;color:#082567;">📌 Consignes mémorisées (${activeProposals.length}) :</span>
            ${activeProposals.map((p, idx) => `
                <span class="ac-prop-pill">${esc(p.slice(0, 60))}${p.length > 60 ? '…' : ''} <button type="button" data-remove-prop="${idx}" title="Supprimer cette consigne">✕</button></span>
            `).join('')}
            <button type="button" class="ac-btn ac-btn-ghost" id="ac-clear-all-props" style="padding:2px 8px;font-size:0.71rem;">Tout effacer</button>
        `;
        bar.querySelectorAll('[data-remove-prop]').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.getAttribute('data-remove-prop'), 10);
                saveProposals(activeProposals.filter((_, k) => k !== i));
            });
        });
        document.getElementById('ac-clear-all-props')?.addEventListener('click', () => saveProposals([]));
    }

    function enrichirBrouillonAvecContexteFV(brouillon, pIndex, cIndex) {
        const rec = buildVirtualRecordFromTarget(pIndex, cIndex);
        if (!rec) return brouillon;
        const cleanDraft = String(brouillon || '').trim();
        const ecarts = extraireEcartsEncaisseFV(`${cleanDraft}\n${rec.description || ''}`);
        const ecartStr = ecarts.length > 0 ? ` | Écarts/Montants : ${ecarts.join(', ')}` : '';
        const chiffrage = `POP=${rec.population || 0}, ECH=${rec.echantillon || 0}, OK=${rec.nombreOk || 0}, KO=${rec.nombreKo || 0}, TC=${rec.tauxConformite || '100.00'}%${ecartStr}`;
        return `${cleanDraft}\n[Contexte FV Encaisses (PC #${pIndex + 1} · Constat #${cIndex + 1}) : ${rec.processus || 'Encaisses'} — ${rec.pc || rec.controle || ''} | ${chiffrage}]`;
    }

    function construireNotesAutoDepuisMetriquesFV(pIndex, cIndex) {
        const rec = buildVirtualRecordFromTarget(pIndex, cIndex);
        if (!rec) return '';
        const pop = parseInt(rec.population, 10) || 0;
        const ech = parseInt(rec.echantillon, 10) || 0;
        const ok = parseInt(rec.nombreOk, 10) || 0;
        const ko = parseInt(rec.nombreKo, 10) || 0;
        const tc = rec.tauxConformite || '100.00';
        const pcTxt = rec.pc || rec.controle || 'le point de vérification d\'encaisse examiné';
        if (ech > 0 && ko === 0) {
            return `Vérification d'encaisse sur « ${pcTxt} » : échantillon de ${ech} opérations/unités sur ${pop} (${ok} conformes, 0 anomalie KO, taux de conformité ${tc}%). Dispositif maîtrisé.`;
        }
        if (ech > 0 && ko > 0) {
            return `Vérification d'encaisse sur « ${pcTxt} » : ${ko} anomalie(s) non conforme(s) (KO) détectée(s) sur un échantillon de ${ech} (population ${pop}, ${ok} OK, taux de conformité ${tc}%). Risque : ${rec.risqueIdentifie || 'risque financier et de conformité caisse'}.`;
        }
        return `Vérification d'encaisse portant sur « ${pcTxt} » (Processus : ${rec.processus || '--'}). ${rec.description || ''}`.trim();
    }

    // ==================== 1. GÉNÉRER DE A À Z ====================
    async function handleGenerateAll() {
        const IA = window.AgentControleurIA;
        const targets = getSelectedTargets();
        if (targets.length === 0) {
            showFeedback('warning', 'Aucun Point de Contrôle (PC) chargé', 'Ajoutez d\'abord un PC depuis « Sélection de la Référence (Encaisses.json) » ou cliquez sur <strong>Mode démo FV</strong> avant de générer.');
            return;
        }
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const baseOpts = getWritingOptions();

        const hasCardMetrics = targets.some(({ constat }) =>
            (parseInt(constat.echantillon, 10) || 0) > 0 ||
            (parseInt(constat.population, 10) || 0) > 0 ||
            String(constat.constatText || '').trim().length > 0
        );

        if (!rawDraft && !hasCardMetrics) {
            showFeedback('warning', 'Brouillon ou chiffres requis', 'Saisissez au moins un chiffre (<strong>OK</strong>, <strong>KO</strong> ou <strong>ECH</strong>) ou un écart dans le brouillon ou sur le constat ciblé, ou dictez au micro.');
            return;
        }

        // Contrôle préalable : bloquer si ECH > POP (saisie manuelle sur carte OU brouillon / dictée vocale)
        for (const { pIndex, cIndex, constat } of targets) {
            const preCheck = extraireChiffresFV(rawDraft, constat);
            if (preCheck && preCheck.echExceedsPop) {
                showFeedback(
                    'critique',
                    '<span style="color:#DC2626;font-weight:800;">⛔ Génération bloquée : Échantillon supérieur à la Population</span>',
                    `<span style="color:#DC2626;font-weight:700;">Sur <strong>PC #${pIndex + 1} · Constat #${cIndex + 1}</strong>, l'échantillon saisi ou dicté (<strong>ECH = ${preCheck.rawEch}</strong>) doit être toujours inférieur ou égal à la population (<strong>POP = ${preCheck.rawPop}</strong>). Corrigez les chiffres puis cliquez à nouveau sur <strong>Générer</strong>.</span>`
                );
                return;
            }
            const cardPop = parseInt(constat.population, 10) || 0;
            const cardEch = parseInt(constat.echantillon, 10) || 0;
            if (!preCheck && cardEch > cardPop && (cardPop > 0 || cardEch > 0)) {
                showFeedback(
                    'critique',
                    '<span style="color:#DC2626;font-weight:800;">⛔ Génération bloquée : Échantillon supérieur à la Population</span>',
                    `<span style="color:#DC2626;font-weight:700;">Sur <strong>PC #${pIndex + 1} · Constat #${cIndex + 1}</strong>, l'échantillon saisi (<strong>ECH = ${cardEch}</strong>) doit être toujours inférieur ou égal à la population (<strong>POP = ${cardPop}</strong>). Corrigez les chiffres puis cliquez à nouveau sur <strong>Générer</strong>.</span>`
                );
                return;
            }
        }

        const btn = document.getElementById('ac-btn-generate-all');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Rédaction IA en cours...'; }
        const t0 = Date.now();

        try {
            pushUndoSnapshot(targets, 'Génération IA FV de A à Z');
            let updatedCount = 0;
            let lastMetricsParsed = null;
            let engineUsed = 'MOTEUR_EXPERT_BARID';
            let engineLabel = '';
            let fallbackReason = '';

            const tasks = targets.map(async ({ pIndex, cIndex, constat }) => {
                const metricsParsed = extraireChiffresFV(rawDraft, constat);
                const hasOkOrKo = Boolean(metricsParsed && (metricsParsed.nombreOk !== null || metricsParsed.nombreKo !== null));
                if (metricsParsed && hasOkOrKo && (targets.length === 1 || (parseInt(constat.echantillon, 10) || 0) === 0)) {
                    lastMetricsParsed = metricsParsed;
                    applyPatchToConstat(pIndex, cIndex, null, metricsParsed);
                }

                const rec = buildVirtualRecordFromTarget(pIndex, cIndex);
                const popDisp = (metricsParsed && metricsParsed.population !== null) ? metricsParsed.population : (rec.population || '--');
                const echDisp = (metricsParsed && metricsParsed.echantillon !== null) ? metricsParsed.echantillon : (rec.echantillon || '--');
                const okDisp = hasOkOrKo ? rec.nombreOk : (rec.echantillon > 0 ? rec.nombreOk : '--');
                const koDisp = hasOkOrKo ? rec.nombreKo : (rec.echantillon > 0 ? rec.nombreKo : '--');
                const tcDisp = (hasOkOrKo || rec.echantillon > 0) ? `${rec.tauxConformite || '--'}%` : '--';

                const autoFromMetrics = construireNotesAutoDepuisMetriquesFV(pIndex, cIndex);
                const isOnlyShortNumbers = rawDraft && rawDraft.replace(/[^a-zA-ZÀ-ÿ]/g, '').length < 18;
                const draftToUse = !rawDraft
                    ? autoFromMetrics
                    : (isOnlyShortNumbers ? `${autoFromMetrics}\nPrécision vérificateur : ${rawDraft}` : rawDraft);

                const enrichedDraft = (hasOkOrKo || rec.echantillon > 0)
                    ? enrichirBrouillonAvecContexteFV(draftToUse, pIndex, cIndex)
                    : `${String(draftToUse || '').trim()}\n[Contexte FV Encaisses : ${rec.processus || 'Encaisses'} — ${rec.pc || rec.controle || ''} | POP=${popDisp}, ECH=${echDisp}]`;

                const ecarts = extraireEcartsEncaisseFV(enrichedDraft);
                const ecartDirective = ecarts.length > 0 ? ` Mets en évidence les montants et écarts financiers relevés (${ecarts.join(', ')}).` : '';
                const fvDirective = `Rédige comme un Auditeur Interne & Contrôleur Permanent Senior de Barid Al-Maghrib (standards IIA / COSO / FRAP, spécialité Trésorerie & Vérification des Encaisses). INTERDICTION FORMELLE DE RÉPÉTER MOT POUR MOT LE BROUILLON : élève chaque note brute en une analyse d'audit professionnelle approfondie (fait objectivé, écart au référentiel caisse/encaisse, cause racine probable, exposition au risque financier ou de détournement). Intègre avec élégance les indicateurs POP=${popDisp}, ECH=${echDisp}, OK=${okDisp}, KO=${koDisp}, TC=${tcDisp}.${ecartDirective} Formule une Recommandation SMART complète (mesure immédiate de régularisation, action préventive structurelle, responsable, délai impératif, pièce probante de clôture). Ne renseigne JAMAIS l'avis du chef de centre.`;

                const opts = Object.assign({}, baseOpts, {
                    isFicheControle: true,
                    cloudDirective: fvDirective,
                    processusForce: rec.processus || ''
                });

                const result = await IA.genererFicheDepuisBrouillon(enrichedDraft, opts);
                return { pIndex, cIndex, constat, result, localMetrics: metricsParsed };
            });

            const outcomes = await Promise.all(tasks);

            // Vérification post-IA (si extraction Darija / toutes lettres a produit ECH > POP)
            for (const { pIndex, cIndex, constat, result, localMetrics } of outcomes) {
                const cMet = (result && result.fcMetrics) ? result.fcMetrics : {};
                const mergedRaw = {
                    population: (localMetrics && localMetrics.population !== null) ? localMetrics.population : (cMet.population ?? null),
                    echantillon: (localMetrics && localMetrics.echantillon !== null) ? localMetrics.echantillon : (cMet.echantillon ?? null),
                    nombreOk: (localMetrics && localMetrics.nombreOk !== null) ? localMetrics.nombreOk : (cMet.nombreOk ?? null),
                    nombreKo: (localMetrics && localMetrics.nombreKo !== null) ? localMetrics.nombreKo : (cMet.nombreKo ?? null)
                };
                const checked = completerMetriquesFV(mergedRaw, constat);
                if (checked && checked.echExceedsPop) {
                    showFeedback(
                        'critique',
                        '<span style="color:#DC2626;font-weight:800;">⛔ Génération bloquée : Échantillon supérieur à la Population</span>',
                        `<span style="color:#DC2626;font-weight:700;">Sur <strong>PC #${pIndex + 1} · Constat #${cIndex + 1}</strong>, l'échantillon saisi ou dicté (<strong>ECH = ${checked.rawEch}</strong>) doit être toujours inférieur ou égal à la population (<strong>POP = ${checked.rawPop}</strong>). Corrigez les chiffres puis cliquez à nouveau sur <strong>Générer</strong>.</span>`
                    );
                    return;
                }
            }

            for (const { pIndex, cIndex, constat, result, localMetrics } of outcomes) {
                const meta = (result && result._meta) ? result._meta : {};
                if (meta.moteur) engineUsed = meta.moteur;
                else if (result && result.engine) engineUsed = result.engine;
                if (meta.moteurLabel) engineLabel = meta.moteurLabel;
                if (meta.fallbackReason && !fallbackReason) fallbackReason = meta.fallbackReason;

                let finalMetricsToApply = null;
                if (targets.length === 1 || (parseInt(constat.echantillon, 10) || 0) === 0) {
                    const cMet = (result && result.fcMetrics) ? result.fcMetrics : {};
                    const mergedRaw = {
                        population: (localMetrics && localMetrics.population !== null) ? localMetrics.population : (cMet.population ?? null),
                        echantillon: (localMetrics && localMetrics.echantillon !== null) ? localMetrics.echantillon : (cMet.echantillon ?? null),
                        nombreOk: (localMetrics && localMetrics.nombreOk !== null) ? localMetrics.nombreOk : (cMet.nombreOk ?? null),
                        nombreKo: (localMetrics && localMetrics.nombreKo !== null) ? localMetrics.nombreKo : (cMet.nombreKo ?? null)
                    };
                    finalMetricsToApply = completerMetriquesFV(mergedRaw, constat);
                    if (finalMetricsToApply) lastMetricsParsed = finalMetricsToApply;
                }

                const patch = (result && result.patch) ? result.patch : (result || {});
                if (applyPatchToConstat(pIndex, cIndex, patch, finalMetricsToApply)) updatedCount++;
            }

            persistAndRefreshFV();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            const isCloudUsed = String(engineUsed || '').startsWith('HYBRIDE_');
            const labelCible = targets.length > 1
                ? `${updatedCount} constat(s) ciblé(s)`
                : `PC #${targets[0].pIndex + 1} · Constat #${targets[0].cIndex + 1}`;
            const mInfo = (targets.length === 1 && lastMetricsParsed)
                ? `<br><strong>Chiffres extraits &amp; calculés :</strong> POP=${lastMetricsParsed.population ?? '--'}, ECH=${lastMetricsParsed.echantillon ?? '--'}, OK=${lastMetricsParsed.nombreOk ?? '--'}, KO=${lastMetricsParsed.nombreKo ?? '--'}, TC=${lastMetricsParsed.rate ?? '--'}%`
                : '';
            const cloudHint = isCloudUsed
                ? `<br><span style="color:#059669;font-weight:700;">✨ Rédigé par ${esc(engineLabel || engineUsed)} en <strong>${elapsedSec} s</strong> — style Audit Senior Encaisses.</span>`
                : (fallbackReason
                    ? `<br><span style="color:#B45309;font-weight:700;">⚠️ Bascule moteur local (${elapsedSec} s) : ${esc(fallbackReason)}. Vérifiez votre clé API dans <a href="GestionAcces.html#tabAgentIA" style="color:#1D4ED8;text-decoration:underline;">Feuille 8 → Onglet 5</a>.</span>`
                    : `<br><span style="color:#1D4ED8;font-weight:700;">💡 Mode local actif (${elapsedSec} s) : pour une rédaction IA générative avancée (Gemini / ChatGPT), activez votre clé API dans <a href="GestionAcces.html#tabAgentIA" style="color:#1D4ED8;text-decoration:underline;">Feuille 8 → Onglet 5</a>.</span>`);
            showFeedback('ok', `⚡ Rédaction IA appliquée sur ${labelCible} (${elapsedSec} s)`,
                `Constat et Recommandation SMART générés (Niveau : <strong>${esc(baseOpts.niveauRedaction)}</strong> · Style : <strong>${esc(baseOpts.styleTexte)}</strong>). L'<strong>Avis du Chef de Centre</strong> reste strictement intact (facultatif).${mInfo}${cloudHint}`);
        } catch (err) {
            showFeedback('critique', 'Erreur lors de la génération IA', esc(err.message || err));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '⚡ Générer le Constat de A à Z'; }
        }
    }

    // ==================== 2. AMÉLIORER SAISIE MANUELLE ====================
    async function handleImproveManual() {
        const IA = window.AgentControleurIA;
        const targets = getSelectedTargets();
        if (targets.length === 0) {
            showFeedback('warning', 'Aucun constat ciblé', 'Ajoutez un PC ou cliquez sur Mode démo FV.');
            return;
        }
        const opts = getWritingOptions();
        const btn = document.getElementById('ac-btn-improve-manual');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Amélioration...'; }
        const t0 = Date.now();
        try {
            pushUndoSnapshot(targets, 'Amélioration saisie manuelle FV');
            const fvImproveDirective = 'Reformule et élève la rédaction en style Contrôle Permanent Senior / FRAP / IIA pour la vérification des encaisses (Barid Al-Maghrib), sans répéter mot pour mot la saisie brute. Préserve les montants/écarts et chiffres POP/ECH/OK/KO/TC. Ne modifie jamais avisResponsable.';
            const mergedOpts = Object.assign({}, opts, { isFicheControle: true, cloudDirective: fvImproveDirective });
            const outcomes = await Promise.all(targets.map(async ({ pIndex, cIndex }) => {
                const snap = buildVirtualRecordFromTarget(pIndex, cIndex);
                const res = await IA.ameliorerSaisieManuelle(snap, mergedOpts);
                return { pIndex, cIndex, res };
            }));
            let updated = 0;
            for (const { pIndex, cIndex, res } of outcomes) {
                const patch = (res && res.patch) ? res.patch : (res || {});
                if (applyPatchToConstat(pIndex, cIndex, patch)) updated++;
            }
            persistAndRefreshFV();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            showFeedback('ok', `✨ Saisie manuelle améliorée (${updated} constat(s) · ${elapsedSec} s)`,
                'Le Constat et la Recommandation ont été reformulés en style Audit Senior. L\'Avis du Chef de Centre n\'a pas été modifié.');
        } catch (err) {
            showFeedback('critique', 'Erreur amélioration manuelle', esc(err.message || err));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '✨ Améliorer ma saisie manuelle'; }
        }
    }

    // ==================== 3. REFORMULER ====================
    async function handleReformuler(cible) {
        const IA = window.AgentControleurIA;
        const pts = getPoints();
        if (pts.length === 0) {
            showFeedback('warning', 'Aucun PC chargé', 'Ajoutez d\'abord un PC ou cliquez sur Mode démo FV.');
            return;
        }
        const targets = cible === 'TOUS_PC' ? getAllTargets() : getSelectedTargets();
        if (targets.length === 0) return;

        const iaCible = cible === 'CONSTAT' ? 'ALERTE' : (cible === 'RECOMMANDATION' ? 'RECOMMANDATION' : 'TOUT');
        reformulerIterCount++;
        const iterEl = document.getElementById('ac-reformuler-iter');
        if (iterEl) iterEl.textContent = `Itération #${reformulerIterCount} en cours...`;

        const baseOpts = getWritingOptions();
        const t0 = Date.now();
        try {
            pushUndoSnapshot(targets, `Reformulation (${cible})`);
            const fvRefDirective = 'Reformule en style Audit Interne / Contrôle Permanent Senior (FRAP / IIA) spécialisé Encaisses & Trésorerie, avec une formulation distincte et plus percutante. Ne modifie jamais avisResponsable.';
            const callOpts = Object.assign({}, baseOpts, {
                iteration: reformulerIterCount,
                isFicheControle: true,
                cloudDirective: fvRefDirective
            });
            const outcomes = await Promise.all(targets.map(async ({ pIndex, cIndex }) => {
                const snap = buildVirtualRecordFromTarget(pIndex, cIndex);
                const res = await IA.reformulerChampOuFiche(snap, iaCible, callOpts);
                return { pIndex, cIndex, res };
            }));

            let updated = 0;
            for (const { pIndex, cIndex, res } of outcomes) {
                const patch = (res && res.patch) ? res.patch : (res || {});
                const filteredPatch = {};
                if (cible === 'CONSTAT') {
                    filteredPatch.description = patch.constat || patch.description;
                } else if (cible === 'RECOMMANDATION') {
                    filteredPatch.recommandation = patch.recommandation;
                } else {
                    filteredPatch.description = patch.constat || patch.description;
                    filteredPatch.recommandation = patch.recommandation;
                }
                if (applyPatchToConstat(pIndex, cIndex, filteredPatch)) updated++;
            }
            persistAndRefreshFV();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            if (iterEl) iterEl.textContent = `Itération #${reformulerIterCount} appliquée (${elapsedSec} s)`;
            showFeedback('ok', `🔄 Reformulation appliquée (${cible} · ${updated} constat(s) · ${elapsedSec} s)`,
                'Nouvelle formulation Audit Senior appliquée. Utilisez <strong>↩ Version précédente</strong> si vous souhaitez revenir en arrière.');
        } catch (err) {
            if (iterEl) iterEl.textContent = 'Erreur reformulation';
            showFeedback('critique', 'Erreur lors de la reformulation', esc(err.message || err));
        }
    }

    // ==================== 4. RÉDIGER CONSTAT FCI ====================
    async function handleRedigerConstatFCI() {
        const IA = window.AgentControleurIA;
        const targets = getSelectedTargets();
        if (targets.length === 0) {
            showFeedback('warning', 'Aucun constat ciblé', 'Ajoutez un PC sur la fiche FV ou cliquez sur Mode démo FV.');
            return;
        }
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const btn = document.getElementById('ac-btn-constat');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Rédaction Constat...'; }
        const t0 = Date.now();
        try {
            pushUndoSnapshot(targets, 'Rédaction Constat FCI FV');
            const opts = Object.assign({}, getWritingOptions(), {
                isFicheControle: true,
                cloudDirective: 'Rédige UNIQUEMENT le Constat FCI (Vérification des Encaisses) en style Contrôle Permanent Senior / FRAP (fait objectivé, écart constaté, indicateurs POP/ECH/OK/KO/TC et montants/écarts DH/MAD), sans répéter mot pour mot le brouillon et sans modifier ni la Recommandation ni l\'Avis du Chef de Centre.'
            });
            const outcomes = await Promise.all(targets.map(async ({ pIndex, cIndex }) => {
                const notes = rawDraft
                    ? enrichirBrouillonAvecContexteFV(rawDraft, pIndex, cIndex)
                    : construireNotesAutoDepuisMetriquesFV(pIndex, cIndex);
                const res = await IA.genererFicheDepuisBrouillon(notes, opts);
                return { pIndex, cIndex, res };
            }));
            let updated = 0;
            for (const { pIndex, cIndex, res } of outcomes) {
                const patch = (res && res.patch) ? res.patch : (res || {});
                const txt = (patch.constat || patch.description || '').trim();
                if (txt && applyPatchToConstat(pIndex, cIndex, { description: txt })) updated++;
            }
            persistAndRefreshFV();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            showFeedback('ok', `📝 Constat FCI rédigé (${updated} constat(s) · ${elapsedSec} s)`,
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
        const targets = getSelectedTargets();
        if (targets.length === 0) return;
        const btn = document.getElementById('ac-btn-reco');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Reco SMART...'; }
        const t0 = Date.now();
        try {
            pushUndoSnapshot(targets, 'Recommandation SMART FV');
            const opts = Object.assign({}, getWritingOptions(), { isFicheControle: true });
            const outcomes = await Promise.all(targets.map(async ({ pIndex, cIndex }) => {
                const snap = buildVirtualRecordFromTarget(pIndex, cIndex);
                const res = await IA.genererRecommandationSMART(snap, opts);
                return { pIndex, cIndex, res };
            }));
            let updated = 0;
            for (const { pIndex, cIndex, res } of outcomes) {
                const reco = (res && (res.recommandation || (res.patch && res.patch.recommandation))) || '';
                if (reco && applyPatchToConstat(pIndex, cIndex, { recommandation: reco })) updated++;
            }
            persistAndRefreshFV();
            const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
            showFeedback('ok', `💡 Recommandation SMART générée (${updated} constat(s) · ${elapsedSec} s)`,
                'Action corrective Spécifique, Mesurable, Atteignable, Réaliste et Temporellement définie appliquée. Avis Chef de Centre préservé.');
        } catch (err) {
            showFeedback('critique', 'Erreur Recommandation SMART', esc(err.message || err));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '💡 Recommandation SMART'; }
        }
    }

    // ==================== 6. CONTRÔLE QUALITÉ IA (FV) ====================
    function auditerPointsFV(targets) {
        const pts = getPoints();
        const anomalies = [];
        let score = 100;

        targets.forEach(({ pIndex, cIndex }) => {
            const p = pts[pIndex];
            const c = p && p.constats ? p.constats[cIndex] : null;
            if (!c) return;
            const prefix = `PC #${pIndex + 1} · Constat #${cIndex + 1}`;
            const pop = parseInt(c.population, 10) || 0;
            const ech = parseInt(c.echantillon, 10) || 0;
            const ok = parseInt(c.ok, 10) || 0;
            const ko = parseInt(c.ko, 10) || 0;
            const tc = parseFloat(c.rate ?? 100);
            const constatTxt = String(c.constatText || '').trim();
            const recoTxt = String(c.recoText || '').trim();
            const st = c.statut || 'EN_COURS';

            if (ech <= 0) {
                score -= 15;
                anomalies.push({ level: 'warning', pIndex, cIndex, msg: `${prefix} : Échantillon (ECH) non renseigné (0).`, fixType: null });
            }
            if (ech > pop) {
                score -= 30;
                anomalies.push({ level: 'critique', pIndex, cIndex, msg: `${prefix} : Échantillon (${ech}) supérieur à la Population (${pop}).`, fixType: 'FIX_ECH_POP' });
            }
            if (ech > 0 && (ok + ko !== ech)) {
                score -= 20;
                anomalies.push({ level: 'critique', pIndex, cIndex, msg: `${prefix} : OK (${ok}) + KO (${ko}) ≠ ECH (${ech}).`, fixType: 'FIX_OK_KO' });
            }
            if (ech > 0) {
                const expectedTc = (ok / ech) * 100;
                if (Math.abs(tc - expectedTc) > 0.2) {
                    score -= 10;
                    anomalies.push({ level: 'warning', pIndex, cIndex, msg: `${prefix} : Taux de conformité (${tc.toFixed(1)}%) incohérent avec OK/ECH (${expectedTc.toFixed(1)}%).`, fixType: 'FIX_TC' });
                }
            }
            if (constatTxt.length < 15) {
                score -= 15;
                anomalies.push({ level: 'critique', pIndex, cIndex, msg: `${prefix} : Constat manquant ou trop court (< 15 caractères).`, fixType: 'FIX_GEN_CONSTAT' });
            }
            if (recoTxt.length < 15 && ko > 0) {
                score -= 15;
                anomalies.push({ level: 'critique', pIndex, cIndex, msg: `${prefix} : Recommandation manquante ou trop courte alors que KO = ${ko}.`, fixType: 'FIX_GEN_RECO' });
            }
            if (ech > 0 && tc >= 99.9 && st === 'NON_CLOTURE') {
                score -= 10;
                anomalies.push({ level: 'warning', pIndex, cIndex, msg: `${prefix} : TC = 100% mais statut = Non clôturé.`, fixType: 'FIX_STATUT_CLOTURE' });
            }
            if (ko > 0 && st === 'CLOTURE' && !String(c.avisText || '').trim()) {
                score -= 10;
                anomalies.push({ level: 'warning', pIndex, cIndex, msg: `${prefix} : KO = ${ko} mais statut = Clôturé sans avis du Chef de Centre.`, fixType: null });
            }
        });

        score = Math.max(0, Math.min(100, score));
        const critiquesCount = anomalies.filter(a => a.level === 'critique').length;
        return { score, critiquesCount, anomalies };
    }

    async function applyAutoFixFV(pIndex, cIndex, fixType) {
        const pts = getPoints();
        const c = pts[pIndex] && pts[pIndex].constats ? pts[pIndex].constats[cIndex] : null;
        if (!c) return;
        pushUndoSnapshot([{ pIndex, cIndex }], `Auto-fix ${fixType}`);
        if (fixType === 'FIX_ECH_POP') {
            c.echantillon = c.population;
            if (c.ok > c.echantillon) c.ok = c.echantillon;
            c.ko = Math.max(0, c.echantillon - c.ok);
            c.rate = c.echantillon > 0 ? Number(((c.ok / c.echantillon) * 100).toFixed(2)) : 100;
        } else if (fixType === 'FIX_OK_KO') {
            if (c.ok > c.echantillon) c.ok = c.echantillon;
            c.ko = Math.max(0, c.echantillon - c.ok);
            c.rate = c.echantillon > 0 ? Number(((c.ok / c.echantillon) * 100).toFixed(2)) : 100;
        } else if (fixType === 'FIX_TC') {
            c.rate = c.echantillon > 0 ? Number(((c.ok / c.echantillon) * 100).toFixed(2)) : 100;
        } else if (fixType === 'FIX_STATUT_CLOTURE') {
            c.statut = 'CLOTURE';
        } else if (fixType === 'FIX_GEN_RECO') {
            const snap = buildVirtualRecordFromTarget(pIndex, cIndex);
            const res = await window.AgentControleurIA.genererRecommandationSMART(snap, getWritingOptions());
            if (res && res.recommandation) applyPatchToConstat(pIndex, cIndex, { recommandation: res.recommandation });
        } else if (fixType === 'FIX_GEN_CONSTAT') {
            const notes = construireNotesAutoDepuisMetriquesFV(pIndex, cIndex);
            const res = await window.AgentControleurIA.genererFicheDepuisBrouillon(notes, Object.assign({}, getWritingOptions(), { isFicheControle: true }));
            const patch = (res && res.patch) ? res.patch : res;
            if (patch) applyPatchToConstat(pIndex, cIndex, { description: patch.constat || patch.description });
        }
        persistAndRefreshFV();
        handleQualityCheck();
    }

    function handleQualityCheck() {
        const targets = getSelectedTargets();
        if (targets.length === 0) {
            showFeedback('warning', 'Aucun constat à auditer', 'Ajoutez au moins un PC sur la fiche FV.');
            return;
        }
        const audit = auditerPointsFV(targets);
        const type = audit.critiquesCount > 0 ? 'critique' : (audit.anomalies.length > 0 ? 'warning' : 'ok');
        const listHtml = audit.anomalies.length === 0
            ? '<p style="margin:0;color:#065F46;font-weight:700;">✔ Cohérence mathématique (POP/ECH/OK/KO/TC) et qualité rédactionnelle conformes à 100 %.</p>'
            : `<ul style="margin:4px 0 0 18px;padding:0;">${audit.anomalies.map(a => `
                <li style="margin-bottom:5px;">
                    <strong>${a.level === 'critique' ? '⛔' : '⚠️'}</strong> ${esc(a.msg)}
                    ${a.fixType ? `<button type="button" class="ac-btn ac-btn-ghost ac-autofix-btn" data-p="${a.pIndex}" data-c="${a.cIndex}" data-fix="${a.fixType}" style="padding:2px 8px;font-size:0.72rem;margin-left:6px;">🔧 Corriger</button>` : ''}
                </li>`).join('')}</ul>`;

        showFeedback(type, `✅ Contrôle qualité IA — Score : ${audit.score}/100 (${audit.anomalies.length} point(s))`, listHtml);
        document.querySelectorAll('.ac-autofix-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                applyAutoFixFV(parseInt(btn.getAttribute('data-p'), 10), parseInt(btn.getAttribute('data-c'), 10), btn.getAttribute('data-fix'));
            });
        });
    }

    // ==================== 7. DOUBLONS & RÉCURRENCES ====================
    async function handleDuplicatesCheck() {
        const IA = window.AgentControleurIA;
        const targets = getSelectedTargets();
        if (targets.length === 0) return;
        const t = targets[0];
        const snap = buildVirtualRecordFromTarget(t.pIndex, t.cIndex);
        let history = [];
        try {
            if (window.FCIDatabase && typeof window.FCIDatabase.getDB === 'function') {
                const db = window.FCIDatabase.getDB();
                history = Array.isArray(db.constatsEncaisses) ? db.constatsEncaisses : [];
            }
        } catch (e) {}
        try {
            const res = await IA.detecterDoublonsEtRecurrences(snap, history);
            const matches = (res && Array.isArray(res.correspondances)) ? res.correspondances : [];
            if (matches.length === 0) {
                showFeedback('ok', '🔍 Aucun doublon ni récurrence détecté', `Le constat ciblé (PC #${t.pIndex + 1} · Constat #${t.cIndex + 1}) est inédit dans l'historique des encaisses (${history.length} ligne(s) analysée(s)).`);
            } else {
                const rows = matches.slice(0, 5).map(m => `<li><strong>${esc(m.centre || m.centreConcerne || '--')}</strong> (${esc(m.date || m.dateVerification || '--')}) — Similitude ${esc(m.score || m.similarite || '--')}% : ${esc(String(m.extrait || m.constat || '').slice(0, 120))}</li>`).join('');
                showFeedback('warning', `🔍 ${matches.length} récurrence(s) détectée(s) dans la BDD Encaisses`, `<ul style="margin:4px 0 0 18px;">${rows}</ul>`);
            }
        } catch (err) {
            showFeedback('critique', 'Erreur détection doublons', esc(err.message || err));
        }
    }

    // ==================== 8. AIDE SUIVI (2e CONTRÔLE) ====================
    async function handleAideSuivi() {
        const IA = window.AgentControleurIA;
        const targets = getSelectedTargets();
        if (targets.length === 0) return;
        const t = targets[0];
        const snap = buildVirtualRecordFromTarget(t.pIndex, t.cIndex);
        try {
            const res = await IA.evaluerSuiviDeuxiemeControle(snap, getWritingOptions());
            const statutRec = res.statutRecommande || 'EN_COURS';
            const note = res.noteSuivi || res.justification || '';
            const avisRO = snap.avisResponsable ? esc(snap.avisResponsable) : '<em>(Non renseigné par le Chef de Centre)</em>';
            showFeedback('info', `🔁 Aide au Suivi (2ᵉ contrôle) — PC #${t.pIndex + 1} · Constat #${t.cIndex + 1}`,
                `<p style="margin:0 0 6px;"><strong>Avis Chef de Centre (lecture seule) :</strong> ${avisRO}</p>
                 <p style="margin:0 0 6px;"><strong>Statut recommandé par AC :</strong> <code>${esc(statutRec)}</code></p>
                 <p style="margin:0 0 8px;">${esc(note)}</p>
                 <button type="button" class="ac-btn ac-btn-primary" id="ac-apply-suivi-status" style="padding:4px 10px;font-size:0.76rem;">Appliquer le statut recommandé</button>`);
            document.getElementById('ac-apply-suivi-status')?.addEventListener('click', () => {
                const pts = getPoints();
                if (pts[t.pIndex] && pts[t.pIndex].constats && pts[t.pIndex].constats[t.cIndex]) {
                    pts[t.pIndex].constats[t.cIndex].statut = statutRec;
                    persistAndRefreshFV();
                    showFeedback('ok', 'Statut de suivi appliqué', `Statut mis à jour sur <strong>PC #${t.pIndex + 1} · Constat #${t.cIndex + 1}</strong> : <code>${esc(statutRec)}</code>.`);
                }
            });
        } catch (err) {
            showFeedback('critique', 'Erreur aide suivi', esc(err.message || err));
        }
    }

    // ==================== 9. DIALOGUE INTERACTIF (« PROPOSER VOTRE AMÉLIORATION ») ====================
    function appendChatBubble(role, htmlBody) {
        const box = document.getElementById('ac-chat-messages');
        if (!box) return;
        const div = document.createElement('div');
        div.className = `ac-chat-msg ${role === 'user' ? 'ac-chat-user' : 'ac-chat-agent'}`;
        div.innerHTML = `<div class="ac-chat-bubble">${htmlBody}</div>`;
        box.appendChild(div);
        box.scrollTop = box.scrollHeight;
    }

    async function handleChatValidate() {
        const IA = window.AgentControleurIA;
        const input = document.getElementById('ac-chat-input');
        const btnVal = document.getElementById('ac-chat-validate');
        const msg = (input?.value || '').trim();
        if (!msg) return;
        const targets = getSelectedTargets();
        if (targets.length === 0) {
            appendChatBubble('agent', 'Ajoutez d\'abord un PC sur la Fiche Encaisses (ou cliquez sur <strong>Mode démo FV</strong>) pour que je puisse l\'ajuster.');
            return;
        }

        input.value = '';
        appendChatBubble('user', esc(msg));

        if (!activeProposals.includes(msg)) {
            saveProposals([msg, ...activeProposals]);
        }

        const cibleSel = document.getElementById('ac-chat-cible')?.value || 'AUTO';
        const iaCible = cibleSel === 'CONSTAT' ? 'ALERTE' : (cibleSel === 'RECOMMANDATION' ? 'RECOMMANDATION' : cibleSel);
        const opts = getWritingOptions();
        const rawDraft = (document.getElementById('ac-brouillon-input')?.value || '').trim();
        const historyFormatted = chatHistory.map(h => ({ role: h.role, text: h.content }));
        const chatIter = Math.floor(chatHistory.length / 2) + 1;

        if (btnVal) { btnVal.disabled = true; btnVal.textContent = '⏳ Application...'; }
        const t0 = Date.now();

        try {
            pushUndoSnapshot(targets, `Instruction chat : ${msg.slice(0, 40)}`);
            const outcomes = await Promise.all(targets.map(async ({ pIndex, cIndex }) => {
                const snap = buildVirtualRecordFromTarget(pIndex, cIndex);
                const res = await IA.dialoguerAmeliorationFiche(snap, msg, {
                    ...opts,
                    cible: iaCible,
                    isFicheControle: true,
                    brouillon: rawDraft || snap.description || '',
                    activeProposals,
                    history: historyFormatted,
                    iteration: chatIter
                });
                return { pIndex, cIndex, snap, res };
            }));

            let updated = 0;
            let replyText = '';
            const updatedFieldsSet = new Set();

            for (const { pIndex, cIndex, snap, res } of outcomes) {
                const rawPatch = (res && res.patch) ? res.patch : {};
                const directPatch = {};
                const newConstat = (rawPatch.constat || rawPatch.description || '').trim();
                const newReco = (rawPatch.recommandation || '').trim();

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

                if (applyPatchToConstat(pIndex, cIndex, directPatch)) updated++;
                if (!replyText && res && (res.reponseAgent || res.reply || res.message)) {
                    replyText = res.reponseAgent || res.reply || res.message;
                }
            }

            persistAndRefreshFV();

            // Mise en évidence visuelle directe des champs Constat / Recommandation mis à jour
            try {
                const updatedFields = Array.from(updatedFieldsSet);
                const firstTarget = targets[0];
                const pcCard = document.getElementById(`pc-card-${firstTarget.pIndex}`);
                const highlightEls = [];
                targets.forEach(({ pIndex, cIndex }) => {
                    if (updatedFields.includes('Constat')) {
                        const el = document.getElementById(`constat-textarea-constat-${pIndex}-${cIndex}`);
                        if (el) highlightEls.push(el);
                    }
                    if (updatedFields.includes('Recommandation')) {
                        const el = document.getElementById(`constat-textarea-reco-${pIndex}-${cIndex}`);
                        if (el) highlightEls.push(el);
                    }
                });
                highlightEls.forEach(el => {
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
            const targetLabel = targets.length > 1 ? `${updated} constat(s)` : `PC #${targets[0].pIndex + 1} · Constat #${targets[0].cIndex + 1}`;
            chatHistory.push({ role: 'user', content: msg }, { role: 'agent', content: replyText || 'Modification appliquée.' });
            appendChatBubble('agent', `${esc(replyText || 'Instruction appliquée avec succès sur la Fiche Encaisses (FV).')}<br><span style="font-size:0.73rem;color:#059669;font-weight:800;">✔ ${esc(fieldsLabel)} mis à jour directement sur ${esc(targetLabel)} (${elapsedSec} s) · Consigne mémorisée · Avis Chef de Centre préservé.</span>`);
            showFeedback('ok', `✓ Proposition appliquée directement (${esc(fieldsLabel)} · ${elapsedSec} s)`,
                `La mise à jour a été appliquée directement sur <strong>${esc(fieldsLabel)}</strong> (${esc(targetLabel)}). L'<strong>Avis du Chef de Centre</strong> reste intact.`);
        } catch (err) {
            appendChatBubble('agent', `<span style="color:#991B1B;">Erreur : ${esc(err.message || err)}</span>`);
        } finally {
            if (btnVal) { btnVal.disabled = false; btnVal.textContent = '✓ Valider'; }
        }
    }

    // ==================== 10. DICTÉE VOCALE & IMPORT AUDIO ====================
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
                langHint: 'Darija marocaine, Arabe et/ou Français (contexte vérification des encaisses, caisse, DH/MAD, POP/ECH/OK/KO)'
            });
            const txt = (res && (res.brouillonTirets || res.texteTranscrit || res.text)) || '';
            if (txt && brouillonEl) {
                brouillonEl.value = dedupliquerLignesDictee(brouillonEl.value, txt);
                brouillonEl.dispatchEvent(new Event('input', { bubbles: true }));
                brouillonEl.scrollTop = brouillonEl.scrollHeight;
                brouillonEl.focus();
                if (statusEl) statusEl.textContent = `✔ Audio transcrit avec succès (${labelSource}) — prêt pour « Générer le Constat de A à Z ».`;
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
                            brouillonEl.value = dedupliquerLignesDictee(brouillonEl.value, clean);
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
                            levelTxt.textContent = heardVoice ? 'En écoute...' : 'Signal faible — vérifiez le micro';
                            levelTxt.style.color = heardVoice ? '#475569' : '#B45309';
                        }
                    }
                },
                onStop: async (audioBlob, durSec) => {
                    micRunningGemini = false;
                    if (meterWrap) meterWrap.style.display = 'none';
                    if (btn) { btn.classList.remove('recording'); btn.textContent = '🎤 Dictée vocale'; }
                    if (!audioBlob || audioBlob.size < 400) {
                        if (statusEl) statusEl.textContent = '⚠ Enregistrement trop court ou silencieux. Vérifiez votre micro et réessayez.';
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

    function handleMicToggle() {
        const IA = window.AgentControleurIA;
        const langSel = document.getElementById('ac-mic-lang');
        const statusEl = document.getElementById('ac-mic-status');
        ensureVoiceEngines();

        if (micRunningGemini && recorderInstance) {
            recorderInstance.stop();
            return;
        }
        if (micRunningBrowser && dicteeInstance) {
            dicteeInstance.stop();
            return;
        }

        const mode = langSel ? langSel.value : 'GEMINI_MIC';
        if (mode === 'GEMINI_MIC') {
            const geminiReady = Boolean(IA && IA.isCloudModeReady && IA.isCloudModeReady());
            if (!geminiReady) {
                if (dicteeInstance && dicteeInstance.isSupported && dicteeInstance.isSupported()) {
                    if (langSel) langSel.value = 'fr-FR';
                    if (statusEl) statusEl.textContent = 'ℹ️ Mode Cloud Gemini non activé — bascule automatique vers la dictée directe FR du navigateur.';
                    dicteeInstance.start('fr-FR');
                } else if (statusEl) {
                    statusEl.textContent = '⚠ Activez Gemini dans Feuille 8 → Onglet 5 pour « Audio IA Darija + FR » ou utilisez « 📎 Importer un audio vocal ».';
                }
                return;
            }
            const devId = document.getElementById('ac-mic-device-select')?.value || '';
            if (recorderInstance) recorderInstance.start(devId || undefined);
        } else {
            if (dicteeInstance) dicteeInstance.start(mode);
        }
    }

    async function handleAudioFileImport(file) {
        if (!file) return;
        await traiterAudioAvecGemini(file, `fichier ${file.name}`);
    }

    // ==================== 11. STUDIO RAPPORTS & COACH Q&R ====================
    function handleOpenStudio() {
        const Liv = window.AgentControleurLivrables;
        if (!Liv || typeof Liv.ouvrirStudioRapports !== 'function') {
            showFeedback('warning', 'Studio Rapports indisponible', 'Le module agent-controleur-livrables.js n\'est pas chargé.');
            return;
        }
        const targets = getSelectedTargets();
        const t = targets[0];
        const snap = t ? buildVirtualRecordFromTarget(t.pIndex, t.cIndex) : null;
        const allAlerts = getAllTargets().map(({ pIndex, cIndex }) => buildVirtualRecordFromTarget(pIndex, cIndex)).filter(Boolean);
        Liv.ouvrirStudioRapports({
            ficheCourante: snap,
            alertesSupplementaires: allAlerts,
            sourcePage: 'FV'
        });
    }

    async function handleCoachAsk(explicitQ = null) {
        const IA = window.AgentControleurIA;
        const inp = document.getElementById('ac-coach-input');
        const replyEl = document.getElementById('ac-coach-reply');
        const q = (explicitQ !== null ? explicitQ : (inp?.value || '')).trim();
        if (!q || !replyEl) return;
        replyEl.style.display = 'block';
        replyEl.innerHTML = '⏳ Réflexion d\'Agent Contrôleur IA...';
        try {
            const ans = typeof IA.repondreCoachQuestionAsync === 'function'
                ? await IA.repondreCoachQuestionAsync(q)
                : IA.repondreCoachQuestion(q);
            replyEl.innerHTML = `<div style="white-space:pre-line;">${esc(ans)}</div>`;
        } catch (err) {
            replyEl.innerHTML = `<span style="color:#991B1B;">Erreur : ${esc(err.message || err)}</span>`;
        }
    }

    // ==================== 12. SÉLECTION DEPUIS LES CARTES PC / CONSTATS FV ====================
    window.acSelectTargetForCopilot = function (pIndex, cIndex = null) {
        const body = document.getElementById('ac-copilot-body');
        const toggleBtn = document.getElementById('ac-toggle-body');
        if (body && body.style.display === 'none') {
            body.style.display = 'block';
            if (toggleBtn) toggleBtn.textContent = 'Réduire ▲';
        }
        const pts = getPoints();
        const p = pts[pIndex];
        let val = `${pIndex}:0`;
        if (cIndex === null && p && Array.isArray(p.constats) && p.constats.length > 1) {
            val = `PC:${pIndex}`;
        } else if (cIndex !== null) {
            val = `${pIndex}:${cIndex}`;
        }
        syncTargetSelectorFromFV(val);
        const panel = document.getElementById('ac-copilot-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document.getElementById('ac-brouillon-input');
        if (input) setTimeout(() => input.focus(), 300);
    };

    // ==================== GARDE NON-DESTRUCTIVE AVANT ARCHIVAGE FV ====================
    window.acVerifyBeforeArchiveFV = function (pIndex) {
        const pts = getPoints();
        const p = pts[pIndex];
        if (!p || !Array.isArray(p.constats)) return true;
        const targets = p.constats.map((_, cIndex) => ({ pIndex, cIndex }));
        const audit = auditerPointsFV(targets);
        if (audit.critiquesCount > 0) {
            const summary = audit.anomalies.filter(a => a.level === 'critique').map(a => '• ' + a.msg).join('\n');
            const ok = confirm(
                `🤖 Agent Contrôleur IA — ${audit.critiquesCount} anomalie(s) critique(s) détectée(s) sur PC #${pIndex + 1} (Score : ${audit.score}/100) :\n\n${summary}\n\nCliquez sur « Annuler » pour laisser AC corriger en 1 clic, ou « OK » pour archiver quand même.`
            );
            if (!ok) {
                window.acSelectTargetForCopilot(pIndex, null);
                handleQualityCheck();
                return false;
            }
        }
        return true;
    };

    // Exposer quelques helpers pour les tests E2E & diagnostics
    window.AgentControleurFVBridge = {
        extraireChiffresFV,
        completerMetriquesFV,
        extraireEcartsEncaisseFV,
        dedupliquerLignesDictee,
        getSelectedTargets,
        syncTargetSelectorFromFV
    };

    // ==================== INITIALISATION DU PONT AC POUR FV ====================
    function initBridgeFV() {
        const IA = window.AgentControleurIA;
        if (!IA) return;
        if (typeof IA.configure === 'function') IA.configure({ profile: 'FCI' });

        activeProposals = loadProposals();
        renderActiveProposalsBar();
        updateEngineBadge();
        if (typeof IA.loadHybridConfigFromCloud === 'function') {
            IA.loadHybridConfigFromCloud().then(updateEngineBadge).catch(() => {});
        }

        // Peupler les exemples FV + multi-processus
        const demoSel = document.getElementById('ac-demo-select');
        const allExamples = [
            ...FV_EXEMPLES_ENCAISSES,
            ...(Array.isArray(IA.EXEMPLES_PROCESSUS) ? IA.EXEMPLES_PROCESSUS : [])
        ];
        if (demoSel) {
            demoSel.innerHTML = allExamples.map((ex, i) =>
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

        document.getElementById('ac-fv-pc-select')?.addEventListener('change', (e) => {
            selectedTargetValue = e.target.value;
            renderTargetContextStrip();
        });

        document.getElementById('ac-btn-demo-brouillon')?.addEventListener('click', () => {
            const idx = parseInt(document.getElementById('ac-demo-select')?.value || '0', 10);
            const ex = allExamples[idx];
            const ta = document.getElementById('ac-brouillon-input');
            if (ex && ta) {
                const raw = ex.brouillon || ex.texte || '';
                ta.value = /\bPOP\b/i.test(raw) ? raw : `POP 120, ECH 30, OK 24, KO 6\n${raw}`;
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

        // Chat « Proposer votre amélioration »
        document.getElementById('ac-btn-open-chat')?.addEventListener('click', () => {
            const cw = document.getElementById('ac-chat-workspace');
            if (cw) {
                cw.style.display = 'block';
                const msgs = document.getElementById('ac-chat-messages');
                if (msgs && msgs.children.length === 0) {
                    appendChatBubble('agent', 'Bonjour ! Je suis <strong>Agent Contrôleur IA (AC)</strong> adapté à la <strong>Fiche Vérification des Encaisses (FV)</strong>. Sélectionnez le PC &amp; Constat cible ci-dessus et indiquez-moi l\'amélioration souhaitée (Constat, Recommandation, écarts de caisse, délai, format FRAP…). L\'<em>Avis du Chef de Centre</em> reste toujours préservé.');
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

        // Synchro permanente avec les re-renders de FicheEncaisses.html
        window.addEventListener('fci-fv-rendered', () => syncTargetSelectorFromFV());
        window.addEventListener('fci-auth-ready', () => {
            updateEngineBadge();
            if (typeof IA.loadHybridConfigFromCloud === 'function') {
                IA.loadHybridConfigFromCloud().then(updateEngineBadge).catch(() => {});
            }
        });

        syncTargetSelectorFromFV();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBridgeFV);
    } else {
        initBridgeFV();
    }
})();
