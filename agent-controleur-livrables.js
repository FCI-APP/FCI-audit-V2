/**
 * ============================================================================
 * AGENT CONTRÔLEUR IA (AC) — MOTEUR UNIVERSEL DE RAPPORTS & PRÉSENTATIONS V2.1
 * ============================================================================
 * Module autonome (Tâche 9 & Section 4 du Cahier des Charges + Types_de_Rapports_Professionnels) :
 *   - 7 périodicités / types de livrables (Journalier, Hebdomadaire, Mensuel,
 *     Trimestriel/Semestriel/Annuel, Personnalisé, Dossier Individuel, Présentation Comité)
 *   - 7 Modèles de Rapports Professionnels selon l'objectif (Descriptif, Analytique,
 *     Comparatif, De contrôle/d'audit, D'incident/d'enquête, De recommandation, Prévisionnel)
 *   - 3 Formes Destinataires (Synthèse / Exécutif, Détaillé / Technique, Suivi / Avancement)
 *   - Téléchargement de Modèles Types vierges (Word .doc / PDF / PowerPoint .pptx)
 *   - Import d'un Modèle officiel de la Direction (.docx, .doc, .html, .txt, .json)
 *     avec extraction native .docx côté navigateur et application dans Word / PDF / PPTX
 *   - Circuit obligatoire de Prévisualisation, Édition libre & Visa de Validation Humaine
 * ============================================================================
 */
(function (globalScope) {
    'use strict';

    const PPTXGEN_CDN_URL = 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';
    const DIRECTION_TEMPLATE_STORAGE_KEY = 'fci_v2_ac_direction_template_v1';

    const REPORT_TYPES = Object.freeze({
        JOURNALIER: {
            id: 'JOURNALIER',
            label: '1. Rapport Journalier (Quotidien)',
            shortLabel: 'Rapport Journalier',
            comparaisonDesc: 'Jour J vs Jour J-1',
            usage: 'Point quotidien rapide pour le Chef de service, Directeur ou Contrôleur régional.'
        },
        HEBDOMADAIRE: {
            id: 'HEBDOMADAIRE',
            label: '2. Rapport Hebdomadaire (7 jours)',
            shortLabel: 'Rapport Hebdomadaire',
            comparaisonDesc: 'Semaine S vs Semaine S-1',
            usage: "Suivi hebdomadaire d'activité des centres et relance des entités sans avis."
        },
        MENSUEL: {
            id: 'MENSUEL',
            label: '3. Rapport Mensuel (AAAA-MM)',
            shortLabel: 'Rapport Mensuel',
            comparaisonDesc: 'Mois M vs Mois M-1',
            usage: "Comité mensuel régional ou national : classements, causes racines, plan d'action."
        },
        TRIMESTRIEL: {
            id: 'TRIMESTRIEL',
            label: '4A. Rapport Trimestriel (T1–T4)',
            shortLabel: 'Rapport Trimestriel',
            comparaisonDesc: 'Trimestre N vs Trimestre N-1',
            usage: 'Revue trimestrielle des tendances structurelles & benchmark inter-régions.'
        },
        SEMESTRIEL: {
            id: 'SEMESTRIEL',
            label: '4B. Rapport Semestriel (S1–S2)',
            shortLabel: 'Rapport Semestriel',
            comparaisonDesc: 'Semestre N vs Semestre N-1',
            usage: 'Bilan semestriel consolidé pour la Direction Contrôle Générale.'
        },
        ANNUEL: {
            id: 'ANNUEL',
            label: '4C. Rapport Annuel (Année A)',
            shortLabel: 'Rapport Annuel',
            comparaisonDesc: 'Année N vs Année N-1',
            usage: 'Bilan annuel de gouvernance consolidé à destination de la Direction Générale.'
        },
        PERSONNALISE: {
            id: 'PERSONNALISE',
            label: '5. Rapport Période Personnalisée',
            shortLabel: 'Rapport Période Personnalisée',
            comparaisonDesc: 'Période choisie vs période précédente équivalente',
            usage: 'Analyses ponctuelles sur une campagne de contrôle ou un périmètre ciblé.'
        },
        DOSSIER_INDIVIDUEL: {
            id: 'DOSSIER_INDIVIDUEL',
            label: "6. Dossier d'Alerte Individuel",
            shortLabel: "Dossier d'Alerte Individuel",
            comparaisonDesc: 'Comparatif vs historique multi-années du même centre (récurrences)',
            usage: "Dossier complet d'instruction d'une anomalie critique ou d'un recontrôle."
        },
        PRESENTATION_COMITE: {
            id: 'PRESENTATION_COMITE',
            label: '7. Présentation Comité / Direction (.pptx)',
            shortLabel: 'Présentation Comité / Direction',
            comparaisonDesc: 'KPI clés, comparaisons N vs N-1, Matrice État × Risque, Top zones',
            usage: 'Support de présentation prêt à projeter et librement modifiable sous PowerPoint.'
        }
    });

    // 7 Modèles de Rapports Professionnels (Guide Types_de_Rapports_Professionnels.docx)
    const ALL_ANALYTICAL_SECTIONS = Object.freeze({
        kpiComparatif: true,
        graphiques: true,
        benchmark: true,
        matrice: true,
        domaines: true,
        regions: true,
        topZones: true,
        controleurs: true,
        tableauAlertes: true,
        recommandations: true
    });

    const REPORT_MODELS = Object.freeze({
        CONTROLE_AUDIT: {
            id: 'CONTROLE_AUDIT',
            label: "De contrôle / d'audit (Conformité & Risques)",
            shortLabel: 'Contrôle / Audit',
            objectif: 'Vérifie le respect des procédures et réglementations, relève les écarts (anomalies) et évalue le niveau de risque.',
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS),
            trameSections: ['1. Synthèse Exécutive & Jauges (%)', '2. Indicateurs & Comparatif N vs N-1 (%)', '3. Diagrammes État, Risque, Régions & Chronologie', '4. Matrice État × Risque (%) & Processus Pareto (%)', '5. Classements Territoriaux, Contrôleurs & Plan SMART']
        },
        DESCRIPTIF: {
            id: 'DESCRIPTIF',
            label: 'Descriptif (Informatif / Déclaratif)',
            shortLabel: 'Descriptif',
            objectif: 'Présente les faits, les chiffres et la situation tels quels, de manière objective et neutre, sans interprétation ni jugement.',
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS, { recommandations: false }),
            trameSections: ['1. Situation Factuelle, Volumétrie & Jauges (%)', '2. Diagrammes de Répartition par État & Risque (%)', '3. Répartition Géographique, Centres & Contrôleurs (%)', '4. Registre Déclaratif des Alertes de la Période']
        },
        ANALYTIQUE: {
            id: 'ANALYTIQUE',
            label: 'Analytique (Causes racines & Tendances)',
            shortLabel: 'Analytique',
            objectif: 'Explique les causes profondes de la situation, interprète les données chiffrées et dégage les tendances majeures.',
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS),
            trameSections: ['1. Synthèse Analytique & Jauges de Performance (%)', '2. Évolution N vs N-1 & Graphiques Chronologiques', '3. Diagrammes Anneaux, Matrice (%) & Processus Pareto (%)', '4. Foyers Territoriaux, Benchmark & Activité Contrôleurs (%)', '5. Pistes d\'Amélioration Structurelles & Registre']
        },
        COMPARATIF: {
            id: 'COMPARATIF',
            label: 'Comparatif (N vs N-1 & Benchmark Entités)',
            shortLabel: 'Comparatif',
            objectif: 'Met en parallèle plusieurs périodes, régions ou centres à partir de critères identiques pour mesurer les écarts.',
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS),
            trameSections: ['1. Synthèse Comparative N vs N-1 & Jauges (%)', '2. Tableau Comparatif des KPIs Clés (%)', '3. Graphiques Comparatifs Inter-Régions & Inter-Centres (%)', '4. Benchmark, Écarts de Clôture (%) & Contrôleurs', '5. Recommandations d\'Harmonisation']
        },
        INCIDENT_ENQUETE: {
            id: 'INCIDENT_ENQUETE',
            label: "D'incident (ou d'Enquête)",
            shortLabel: 'Incident / Enquête',
            objectif: "Retrace chronologiquement un événement anormal précis, détermine sa cause racine, mesure son impact et établit les responsabilités.",
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS),
            trameSections: ['1. Chronologie, Faits Établis & Jauges (%)', '2. Cause Racine & Diagrammes par Processus (%)', '3. Évaluation des Impacts & Matrice de Criticité (%)', '4. Historique Multi-Années, Centres & Contrôleurs (%)', '5. Mesures Conservatoires & Actions Correctives']
        },
        RECOMMANDATION: {
            id: 'RECOMMANDATION',
            label: 'De recommandation (Décisionnel & Arbitrage)',
            shortLabel: 'Recommandation / Décisionnel',
            objectif: "Évalue les priorités d'action et formule un plan d'action chiffré et arbitré pour aider la Direction à trancher.",
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS),
            trameSections: ['1. Note d\'Arbitrage Exécutive & Jauges (%)', '2. Diagnostic Chiffré & Graphiques des Enjeux (%)', '3. Cartographie Régions, Centres & Processus (%)', '4. Plan d\'Action S.M.A.R.T. Priorisé (Court / Moyen Terme)', '5. Décisions Attendues de la Direction']
        },
        PREVISIONNEL: {
            id: 'PREVISIONNEL',
            label: 'Prévisionnel (ou Prospectif — Cartographie Risques)',
            shortLabel: 'Prévisionnel / Prospectif',
            objectif: "Projette l'évolution des volumes d'anomalies et des risques futurs à partir de l'historique multi-années.",
            defaultSections: Object.assign({}, ALL_ANALYTICAL_SECTIONS),
            trameSections: ['1. Tendances Historiques, Courbes & Projection (%)', '2. Cartographie Prospective & Diagrammes des Risques (%)', '3. Processus & Entités sous Surveillance Renforcée (%)', '4. Programme Prévisionnel de Missions & 2e Contrôles', '5. Mesures Préventives Anticipées']
        }
    });

    // 3 Formes selon le destinataire (Section 03 de Types_de_Rapports_Professionnels.docx)
    const REPORT_FORMS = Object.freeze({
        SYNTHESE: {
            id: 'SYNTHESE',
            label: 'Rapport de synthèse / Exécutif (Comité de Direction · Tableaux + Graphiques clés)',
            shortLabel: 'Synthèse Exécutive',
            defaultPpt: 'STANDARD',
            maxAlertsInTable: 15
        },
        DETAILLE: {
            id: 'DETAILLE',
            label: 'Rapport détaillé / Technique (Complet : tous les tableaux, graphiques, diagrammes & analyses %)',
            shortLabel: 'Détaillé Technique',
            defaultPpt: 'COMPLET',
            maxAlertsInTable: 100
        },
        SUIVI: {
            id: 'SUIVI',
            label: "Rapport de suivi / d'Avancement (Clôtures, En cours, En retard, Graphiques & Échéances)",
            shortLabel: 'Suivi & Avancement',
            defaultPpt: 'COMPLET',
            maxAlertsInTable: 45
        }
    });

    const ETAT_LABELS = { NON_CLOTUREE: 'Non clôturée', EN_COURS: 'En cours', CLOTUREE: 'Clôturée' };
    const RISQUE_LABELS = { CRITIQUE: 'Critique', ELEVE: 'Élevé', MOYEN: 'Moyen', FAIBLE: 'Faible' };

    // =========================================================================
    // 1. GESTION DES MODÈLES DE LA DIRECTION (IMPORT .docx/.html/.txt + STOCKAGE)
    // =========================================================================

    function getSavedDirectionTemplate() {
        try {
            if (typeof localStorage === 'undefined') return null;
            const raw = localStorage.getItem(DIRECTION_TEMPLATE_STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function saveDirectionTemplate(tpl) {
        try {
            if (typeof localStorage === 'undefined') return;
            if (tpl) localStorage.setItem(DIRECTION_TEMPLATE_STORAGE_KEY, JSON.stringify(tpl));
            else localStorage.removeItem(DIRECTION_TEMPLATE_STORAGE_KEY);
        } catch (e) {}
    }

    // Extracteur ZIP/DOCX natif 100 % navigateur (zéro dépendance externe) via DecompressionStream
    async function extractDocxTextAndHeadings(arrayBuffer) {
        const bytes = new Uint8Array(arrayBuffer);
        const view = new DataView(arrayBuffer);
        // Recherche du End of Central Directory (0x06054b50)
        let eocdOffset = -1;
        for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
            if (view.getUint32(i, true) === 0x06054b50) { eocdOffset = i; break; }
        }
        if (eocdOffset < 0) throw new Error('Fichier .docx invalide (signature ZIP absente).');

        const cdSize = view.getUint32(eocdOffset + 12, true);
        const cdOffset = view.getUint32(eocdOffset + 16, true);
        const dec = new TextDecoder('utf-8');
        let ptr = cdOffset;
        let docEntry = null;

        while (ptr < cdOffset + cdSize) {
            if (view.getUint32(ptr, true) !== 0x02014b50) break;
            const compMethod = view.getUint16(ptr + 10, true);
            const compSize = view.getUint32(ptr + 20, true);
            const nameLen = view.getUint16(ptr + 28, true);
            const extraLen = view.getUint16(ptr + 30, true);
            const commentLen = view.getUint16(ptr + 32, true);
            const localHeaderOffset = view.getUint32(ptr + 42, true);
            const fileName = dec.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
            if (fileName === 'word/document.xml') {
                docEntry = { compMethod, compSize, localHeaderOffset };
                break;
            }
            ptr += 46 + nameLen + extraLen + commentLen;
        }
        if (!docEntry) throw new Error('Contenu word/document.xml introuvable dans le fichier .docx.');

        const lh = docEntry.localHeaderOffset;
        const lhNameLen = view.getUint16(lh + 26, true);
        const lhExtraLen = view.getUint16(lh + 28, true);
        const dataStart = lh + 30 + lhNameLen + lhExtraLen;
        const compressed = bytes.subarray(dataStart, dataStart + docEntry.compSize);

        let xmlText = '';
        if (docEntry.compMethod === 0) {
            xmlText = dec.decode(compressed);
        } else if (docEntry.compMethod === 8 && typeof DecompressionStream !== 'undefined') {
            const ds = new DecompressionStream('deflate-raw');
            const writer = ds.writable.getWriter();
            writer.write(compressed);
            writer.close();
            const outBuf = await new Response(ds.readable).arrayBuffer();
            xmlText = dec.decode(new Uint8Array(outBuf));
        } else {
            throw new Error('Navigateur non compatible avec la décompression .docx native (utilisez Chrome ou Edge).');
        }

        // Extraire paragraphes et rubriques du XML Word
        const paras = [];
        const pMatches = xmlText.match(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g) || [];
        pMatches.forEach((pXml) => {
            const texts = (pXml.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) || [])
                .map((t) => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'))
                .join('')
                .trim();
            if (texts) paras.push(texts);
        });
        return paras;
    }

    async function importerModeleDirection(file) {
        if (!file) throw new Error('Aucun fichier sélectionné.');
        const name = file.name || 'Modele_Direction';
        const lower = name.toLowerCase();
        let lignes = [];

        if (lower.endsWith('.docx')) {
            const buf = await file.arrayBuffer();
            lignes = await extractDocxTextAndHeadings(buf);
        } else if (lower.endsWith('.json')) {
            const txt = await file.text();
            const parsed = JSON.parse(txt);
            const tpl = {
                nom: parsed.nom || name,
                entete: parsed.entete || '',
                sections: Array.isArray(parsed.sections) ? parsed.sections : [],
                notesPied: parsed.notesPied || '',
                importedAt: new Date().toISOString()
            };
            saveDirectionTemplate(tpl);
            return tpl;
        } else {
            const rawText = await file.text();
            const stripped = rawText.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, '\n');
            lignes = stripped.split(/\r?\n+/).map((l) => l.trim()).filter((l) => l.length >= 3);
        }

        // Détecter automatiquement l'en-tête institutionnel et les rubriques / sections numérotées
        const entete = lignes.slice(0, 2).join(' — ').slice(0, 180);
        const sections = lignes
            .filter((l) => l.length >= 4 && l.length <= 120 && (/^(?:[0-9]{1,2}[.)\-\s]|[IVX]+\.|SECTION|CHAPITRE|PARTIE|ANNEXE)/i.test(l) || l === l.toUpperCase()))
            .slice(0, 12);

        const finalSections = sections.length >= 2
            ? sections
            : lignes.slice(0, 8).map((l, i) => `${i + 1}. ${l.slice(0, 90)}`);

        const tpl = {
            nom: name,
            entete: entete || 'Modèle Officiel Direction Contrôle Générale — Barid Al-Maghrib',
            sections: finalSections,
            extraitBrut: lignes.slice(0, 15).join('\n'),
            importedAt: new Date().toISOString()
        };
        saveDirectionTemplate(tpl);
        return tpl;
    }

    // =========================================================================
    // 2. UTILITAIRES DATES & PÉRIODES N vs N-1
    // =========================================================================

    function pad2(n) { return String(n).padStart(2, '0'); }
    function toISO(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
    function parseISO(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date();
        const [y, m, d] = iso.split('-').map(Number);
        return new Date(y, m - 1, d);
    }
    function addDays(d, days) {
        const out = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        out.setDate(out.getDate() + days);
        return out;
    }
    function formatDateFR(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
        const [y, m, d] = iso.split('-');
        return `${d}/${m}/${y}`;
    }
    function formatDateTimeFR(dObj) {
        const d = dObj instanceof Date ? dObj : new Date();
        return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} à ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }
    function escapeHtml(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function getDefaultDateRangeForType(type) {
        const now = new Date();
        const y = now.getFullYear();
        const m = now.getMonth(); // 0..11
        if (type === 'JOURNALIER') {
            const d = toISO(now);
            return { dateDebut: d, dateFin: d };
        }
        if (type === 'HEBDOMADAIRE') {
            return { dateDebut: toISO(addDays(now, -6)), dateFin: toISO(now) };
        }
        if (type === 'MENSUEL') {
            return { dateDebut: toISO(new Date(y, m, 1)), dateFin: toISO(new Date(y, m + 1, 0)) };
        }
        if (type === 'TRIMESTRIEL') {
            const sm = Math.floor(m / 3) * 3;
            return { dateDebut: toISO(new Date(y, sm, 1)), dateFin: toISO(new Date(y, sm + 3, 0)) };
        }
        if (type === 'SEMESTRIEL') {
            const sm = m < 6 ? 0 : 6;
            return { dateDebut: toISO(new Date(y, sm, 1)), dateFin: toISO(new Date(y, sm + 6, 0)) };
        }
        if (type === 'ANNUEL') {
            return { dateDebut: `${y}-01-01`, dateFin: `${y}-12-31` };
        }
        return { dateDebut: toISO(addDays(now, -29)), dateFin: toISO(now) };
    }

    function calculerPeriodes(type, params) {
        const p = params || {};

        // Mode unifié Agenda : dès que dateDebut et dateFin sont fournis, on calcule N et N-1 intelligemment
        if (p.dateDebut && p.dateFin) {
            const d1 = parseISO(p.dateDebut);
            const d2 = parseISO(p.dateFin);
            const s = d1 <= d2 ? d1 : d2;
            const e = d1 <= d2 ? d2 : d1;
            const startN = toISO(s);
            const endN = toISO(e);
            const dur = Math.max(1, Math.round((e - s) / 86400000) + 1);

            let startN1, endN1, labelN, labelN1;
            const lastDayOfEndMonth = new Date(e.getFullYear(), e.getMonth() + 1, 0).getDate();
            const isFullSingleMonth = s.getDate() === 1 && s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth() && e.getDate() === lastDayOfEndMonth;
            const isFullYear = s.getDate() === 1 && s.getMonth() === 0 && e.getDate() === 31 && e.getMonth() === 11 && s.getFullYear() === e.getFullYear();

            if (startN === endN) {
                const prev = addDays(s, -1);
                startN1 = endN1 = toISO(prev);
                labelN = `Journée du ${formatDateFR(startN)}`;
                labelN1 = `Jour J-1 (${formatDateFR(startN1)})`;
            } else if (isFullYear) {
                const py = s.getFullYear() - 1;
                startN1 = `${py}-01-01`;
                endN1 = `${py}-12-31`;
                labelN = `Du ${formatDateFR(startN)} au ${formatDateFR(endN)}`;
                labelN1 = `Année N-1 (${formatDateFR(startN1)} au ${formatDateFR(endN1)})`;
            } else if (isFullSingleMonth) {
                const pf = new Date(s.getFullYear(), s.getMonth() - 1, 1);
                const pl = new Date(s.getFullYear(), s.getMonth(), 0);
                startN1 = toISO(pf);
                endN1 = toISO(pl);
                labelN = `Du ${formatDateFR(startN)} au ${formatDateFR(endN)}`;
                labelN1 = `Mois M-1 (${formatDateFR(startN1)} au ${formatDateFR(endN1)})`;
            } else {
                const pe = addDays(s, -1);
                const ps = addDays(pe, -(dur - 1));
                startN1 = toISO(ps);
                endN1 = toISO(pe);
                labelN = `Du ${formatDateFR(startN)} au ${formatDateFR(endN)}`;
                labelN1 = `Période N-1 (${formatDateFR(startN1)} au ${formatDateFR(endN1)})`;
            }
            return { startN, endN, startN1, endN1, labelN, labelN1 };
        }

        // Compatibilité ascendante si appelé par programmation avec annee/mois/trimestre/dateRef
        const refDate = parseISO(p.dateRef || toISO(new Date()));
        const y = Number(p.annee || refDate.getFullYear());
        const m = Number(p.mois || (refDate.getMonth() + 1));
        let startN, endN, startN1, endN1, labelN, labelN1;

        if (type === 'JOURNALIER') {
            startN = endN = toISO(refDate);
            startN1 = endN1 = toISO(addDays(refDate, -1));
            labelN = `Journée du ${formatDateFR(startN)}`;
            labelN1 = `Jour J-1 (${formatDateFR(startN1)})`;
        } else if (type === 'HEBDOMADAIRE') {
            endN = toISO(refDate);
            const sN = addDays(refDate, -6);
            startN = toISO(sN);
            const eN1 = addDays(sN, -1);
            startN1 = toISO(addDays(eN1, -6));
            endN1 = toISO(eN1);
            labelN = `Semaine du ${formatDateFR(startN)} au ${formatDateFR(endN)}`;
            labelN1 = `Semaine S-1 (${formatDateFR(startN1)} au ${formatDateFR(endN1)})`;
        } else if (type === 'MENSUEL') {
            const first = new Date(y, m - 1, 1);
            const last = new Date(y, m, 0);
            const prevFirst = new Date(y, m - 2, 1);
            const prevLast = new Date(y, m - 1, 0);
            startN = toISO(first); endN = toISO(last);
            startN1 = toISO(prevFirst); endN1 = toISO(prevLast);
            labelN = `Mois ${pad2(m)}/${y}`;
            labelN1 = `Mois M-1 (${pad2(prevFirst.getMonth() + 1)}/${prevFirst.getFullYear()})`;
        } else if (type === 'TRIMESTRIEL') {
            const trim = Number(p.trimestre || Math.ceil(m / 3));
            const sm = (trim - 1) * 3;
            startN = toISO(new Date(y, sm, 1));
            endN = toISO(new Date(y, sm + 3, 0));
            const py = trim === 1 ? y - 1 : y;
            const pt = trim === 1 ? 4 : trim - 1;
            const psm = (pt - 1) * 3;
            startN1 = toISO(new Date(py, psm, 1));
            endN1 = toISO(new Date(py, psm + 3, 0));
            labelN = `T${trim} ${y}`;
            labelN1 = `T${pt} ${py}`;
        } else if (type === 'SEMESTRIEL') {
            const sem = Number(p.semestre || (m <= 6 ? 1 : 2));
            const sm = sem === 1 ? 0 : 6;
            startN = toISO(new Date(y, sm, 1));
            endN = toISO(new Date(y, sm + 6, 0));
            const py = sem === 1 ? y - 1 : y;
            const ps = sem === 1 ? 2 : 1;
            const psm = ps === 1 ? 0 : 6;
            startN1 = toISO(new Date(py, psm, 1));
            endN1 = toISO(new Date(py, psm + 6, 0));
            labelN = `S${sem} ${y}`;
            labelN1 = `S${ps} ${py}`;
        } else {
            startN = `${y}-01-01`; endN = `${y}-12-31`;
            startN1 = `${y - 1}-01-01`; endN1 = `${y - 1}-12-31`;
            labelN = `Année ${y}`;
            labelN1 = `Année ${y - 1}`;
        }
        return { startN, endN, startN1, endN1, labelN, labelN1 };
    }

    // =========================================================================
    // 3. AGRÉGATION MULTI-FEUILLES & CONTRÔLE STRICT DES PÉRIMÈTRES
    // =========================================================================

    function getCurrentUserSafe() {
        try {
            const auth = globalScope.FCIAuth || globalScope.GAAuth;
            return auth && auth.getCurrentUser ? auth.getCurrentUser() : null;
        }
        catch (e) { return null; }
    }

    function isSiegeUserSafe(user) {
        try {
            const auth = globalScope.FCIAuth || globalScope.GAAuth;
            if (auth && auth.isSiegeUser) return auth.isSiegeUser(user);
        }
        catch (e) {}
        return Boolean(user && (user.region === 'SIEGE' || ['ADMIN', 'DIRECTEUR', 'CHEF_SERVICE'].includes(user.role)));
    }

    function mapFciConstatToLivrableItem(c) {
        if (!c || typeof c !== 'object') return null;
        if (c.dateAlerte || c.objet || c.description) return c;
        const tcNum = parseFloat(c.tc);
        const niveauRisque = !isNaN(tcNum)
            ? (tcNum < 60 ? 'Critique' : (tcNum < 80 ? 'Élevé' : (tcNum < 95 ? 'Modéré' : 'Faible')))
            : 'Modéré';
        const stUp = String(c.statut || c.statutConstat || 'EN_COURS').toUpperCase();
        const etatAlerte = stUp === 'CLOTURE' ? 'Clôturée' : (stUp === 'NON_CLOTURE' ? 'Non clôturée' : 'En cours');
        return {
            id: c.idConstat || c.idEncaisse || c.id || '',
            dateAlerte: c.date || c.dateControle || c.dateVerification || '',
            regionConcernee: c.region || '',
            centreConcerne: c.entite || c.site || c.centre || '',
            controleur: c.controleur || c.controleurId || '',
            etatAlerte: etatAlerte,
            objet: `${c.processus || 'Contrôle'} — ${c.pc || c.controle || 'Point de contrôle'}`,
            description: `${c.constat || '--'} [POP: ${c.pop || 0} | ECH: ${c.ech || 0} | OK: ${c.ok || 0} | KO: ${c.ko || 0} | TC: ${c.tc || 0}%]`,
            niveauRisque: niveauRisque,
            risqueIdentifie: c.risque || '',
            recommandation: c.recommandation || '',
            avisResponsable: c.avisResponsable || '',
            processus: c.processus || '',
            pc: c.pc || '',
            pop: c.pop || 0,
            ech: c.ech || 0,
            ok: c.ok || 0,
            ko: c.ko || 0,
            tc: c.tc || 0
        };
    }

    function chargerAlertesDisponibles(sourceAlertes) {
        if (Array.isArray(sourceAlertes)) return sourceAlertes.map(mapFciConstatToLivrableItem).filter(Boolean);
        try {
            if (globalScope.FCIDatabase && typeof globalScope.FCIDatabase.getDB === 'function') {
                const db = globalScope.FCIDatabase.getDB() || {};
                const all = [...(db.constatsControle || []), ...(db.constatsEncaisses || [])];
                return all.map(mapFciConstatToLivrableItem).filter(Boolean);
            }
            if (globalScope.GADatabase && typeof globalScope.GADatabase.readLocalAlerts === 'function') {
                return globalScope.GADatabase.readLocalAlerts() || [];
            }
            if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem('fci_v2_database') || localStorage.getItem('fci_database');
                if (raw) {
                    const db = JSON.parse(raw) || {};
                    const all = [...(db.constatsControle || []), ...(db.constatsEncaisses || [])];
                    return all.map(mapFciConstatToLivrableItem).filter(Boolean);
                }
            }
        } catch (e) {}
        return [];
    }

    function filtrerParPerimetre(alertes, user, scopeOpts) {
        const opts = scopeOpts || {};
        const isSiege = isSiegeUserSafe(user);
        const userRegion = (user && user.region) || '';
        let niveau = opts.niveau || (isSiege ? 'NATIONAL' : 'REGION');
        let region = opts.region || (!isSiege ? userRegion : '');
        let centre = opts.centre || '';

        if (!isSiege && userRegion) {
            if (niveau === 'NATIONAL') niveau = 'REGION';
            region = userRegion;
        }

        const filtered = (alertes || []).filter((a) => {
            if (!a) return false;
            if (niveau === 'CENTRE' && centre) return String(a.centreConcerne || '').toUpperCase() === String(centre).toUpperCase();
            if (niveau === 'REGION' && region) return String(a.regionConcernee || '').toUpperCase() === String(region).toUpperCase();
            return true;
        });

        const IA = globalScope.AgentControleurIA;
        const regLabel = (IA && IA.REGION_LABELS && IA.REGION_LABELS[region]) || region;
        let perimetreLabel = 'National — Siège & 10 Directions Régionales';
        if (niveau === 'CENTRE' && centre) perimetreLabel = `Centre ${centre}${region ? ` (Région ${regLabel})` : ''}`;
        else if (niveau === 'REGION' && region) perimetreLabel = `Direction Régionale ${regLabel}`;

        return { alertes: filtered, niveau, region, centre, perimetreLabel };
    }

    function filterByDateRange(alertes, startISO, endISO) {
        return (alertes || []).filter((a) => {
            const d = String((a && a.dateAlerte) || '').slice(0, 10);
            return Boolean(d && d >= startISO && d <= endISO);
        });
    }

    // Adaptation du discours rédactionnel selon le Modèle Professionnel & la Forme choisis
    function adapterSyntheseAuModele(baseSynthese, modelInfo, formInfo, perimetreLabel, periodeLabel, periodePrevLabel) {
        const k = baseSynthese.kpi;
        const c = baseSynthese.comparatif;
        const prefixes = {
            DESCRIPTIF: `[Rapport Descriptif — ${formInfo.shortLabel}] État factuel et objectif sur le périmètre « ${perimetreLabel} » (${periodeLabel}) : ${k.total} alerte(s) enregistrée(s) (${k.parEtat.CLOTUREE} clôturée(s), ${k.parEtat.EN_COURS} en cours, ${k.parEtat.NON_CLOTUREE} non clôturée(s)) réparties sur ${k.centresUniques} centre(s).`,
            ANALYTIQUE: `[Rapport Analytique — ${formInfo.shortLabel}] Analyse des causes racines et tendances sur « ${perimetreLabel} » (${periodeLabel}) : ${baseSynthese.syntheseExecutive}`,
            COMPARATIF: `[Rapport Comparatif — ${formInfo.shortLabel}] Mise en parallèle ${periodeLabel} vs ${periodePrevLabel} sur « ${perimetreLabel} » : Volume ${c ? c.volume.formatted : k.total}, Alertes critiques ${c ? c.critiques.formatted : k.parRisque.CRITIQUE}, Taux de clôture ${k.tauxCloture} % (${c ? c.tauxCloture.formatted : 'base initiale'}).`,
            CONTROLE_AUDIT: `[Rapport de Contrôle / Audit — ${formInfo.shortLabel}] ${baseSynthese.syntheseExecutive}`,
            INCIDENT_ENQUETE: `[Rapport d'Incident / d'Enquête — ${formInfo.shortLabel}] Instruction factuelle des anomalies majeures sur « ${perimetreLabel} » (${periodeLabel}) : ${k.parRisque.CRITIQUE} événement(s) Critique(s) dont ${k.critiquesOuvertes} encore ouvert(s), nécessitant analyse de cause racine et mesures conservatoires.`,
            RECOMMANDATION: `[Note Décisionnelle & Recommandations — ${formInfo.shortLabel}] En vue d'arbitrage par la Direction sur « ${perimetreLabel} » (${periodeLabel}) : ${baseSynthese.syntheseExecutive}`,
            PREVISIONNEL: `[Rapport Prévisionnel / Prospectif — ${formInfo.shortLabel}] Projection des tendances de risque à partir des données observées sur « ${perimetreLabel} » (${periodeLabel}) : ${k.topDomaines.length ? `le processus « ${k.topDomaines[0].domaine} » (${k.topDomaines[0].part} %) constitue le principal axe de vigilance prospective` : 'surveillance préventive recommandée sur les zones sensibles'}, avec ${k.critiquesOuvertes} dossier(s) critique(s) à solder prioritairement.`
        };
        return prefixes[modelInfo.id] || baseSynthese.syntheseExecutive;
    }

    // =========================================================================
    // 3 BIS. MOTEUR ANALYTIQUE CHIFFRÉ & POURCENTAGES (%) — TOUS TABLEAUX, GRAPHIQUES & DIAGRAMMES
    // =========================================================================

    function pctNum(part, total) {
        return total > 0 ? Math.round((Number(part || 0) / Number(total)) * 1000) / 10 : 0;
    }

    function fmtNum1FR(val) {
        return Number(val || 0).toFixed(1).replace('.', ',');
    }

    function fmtPctFR(part, total) {
        return `${fmtNum1FR(pctNum(part, total))} %`;
    }

    function fmtCountPct(part, total) {
        return `${Number(part || 0)} (${fmtPctFR(part, total)})`;
    }

    function calculerAnalytiqueComplete(model) {
        const IA = globalScope.AgentControleurIA;
        const list = Array.isArray(model.alertesN) ? model.alertesN : [];
        const total = list.length;
        const niveau = model.niveau || (model.synthese && model.synthese.niveau) || 'NATIONAL';
        const regionScope = String(model.region || '').toUpperCase();

        const regionLabels = (IA && IA.REGION_LABELS) || {};
        const centresParRegion = (IA && IA.CENTRES_PAR_REGION) || {};
        const allRegKeys = Object.keys(centresParRegion).filter((rk) => rk !== 'SIEGE');
        const parcNational = allRegKeys.reduce((acc, rk) => acc + ((centresParRegion[rk] && centresParRegion[rk].length) || 0), 0) || 140;
        const parcRef = niveau === 'CENTRE'
            ? 1
            : (niveau === 'REGION' && centresParRegion[regionScope]
                ? (centresParRegion[regionScope].length || 1)
                : parcNational);

        let cloturees = 0, enCours = 0, nonCloturees = 0, suivis = 0, avecAvis = 0, sansAvisOuvertes = 0;
        const parRisque = { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 };
        const parEtat = { CLOTUREE: 0, EN_COURS: 0, NON_CLOTUREE: 0 };
        const matriceRaw = {
            NON_CLOTUREE: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 },
            EN_COURS: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 },
            CLOTUREE: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 }
        };

        const regMap = {};
        const centreMap = {};
        const ctrlMap = {};
        const domMap = {};
        const centresSet = new Set();
        const validDates = [];

        list.forEach((a) => {
            if (!a) return;
            const e = parEtat[a.etatAlerte] !== undefined ? a.etatAlerte : 'NON_CLOTUREE';
            const r = parRisque[a.niveauRisque] !== undefined ? a.niveauRisque : 'MOYEN';
            parEtat[e]++;
            parRisque[r]++;
            matriceRaw[e][r]++;

            if (e === 'CLOTUREE') cloturees++;
            else if (e === 'EN_COURS') enCours++;
            else nonCloturees++;

            if (a.estSuivi) suivis++;
            const hasAvis = String(a.avisResponsable || '').trim().length > 0;
            if (hasAvis) avecAvis++;
            else if (e !== 'CLOTUREE') sansAvisOuvertes++;

            const regCode = String(a.regionConcernee || 'NON_RENSEIGNEE').trim().toUpperCase() || 'NON_RENSEIGNEE';
            const regLabel = regionLabels[regCode] || regCode;
            const ctrName = String(a.centreConcerne || 'Non précisé').trim() || 'Non précisé';
            if (ctrName !== 'Non précisé') centresSet.add(ctrName);
            const ctrlName = String(a.controleur || a.creePar || 'Non renseigné').trim() || 'Non renseigné';

            // Agrégation par Région
            if (!regMap[regCode]) {
                regMap[regCode] = {
                    code: regCode,
                    region: regLabel,
                    total: 0, clot: 0, encours: 0, nonClot: 0, suivis: 0,
                    critiques: 0, majeurs: 0, centresSet: new Set()
                };
            }
            regMap[regCode].total++;
            if (e === 'CLOTUREE') regMap[regCode].clot++;
            else if (e === 'EN_COURS') regMap[regCode].encours++;
            else regMap[regCode].nonClot++;
            if (a.estSuivi) regMap[regCode].suivis++;
            if (r === 'CRITIQUE') regMap[regCode].critiques++;
            if (r === 'CRITIQUE' || r === 'ELEVE') regMap[regCode].majeurs++;
            if (ctrName !== 'Non précisé') regMap[regCode].centresSet.add(ctrName);

            // Agrégation par Centre
            if (!centreMap[ctrName]) {
                centreMap[ctrName] = {
                    centre: ctrName,
                    regionCode: regCode,
                    region: regLabel,
                    total: 0, clot: 0, encours: 0, nonClot: 0, suivis: 0,
                    critiques: 0, majeurs: 0, ouvertes: 0
                };
            }
            centreMap[ctrName].total++;
            if (e === 'CLOTUREE') centreMap[ctrName].clot++;
            else if (e === 'EN_COURS') { centreMap[ctrName].encours++; centreMap[ctrName].ouvertes++; }
            else { centreMap[ctrName].nonClot++; centreMap[ctrName].ouvertes++; }
            if (a.estSuivi) centreMap[ctrName].suivis++;
            if (r === 'CRITIQUE') centreMap[ctrName].critiques++;
            if (r === 'CRITIQUE' || r === 'ELEVE') centreMap[ctrName].majeurs++;

            // Agrégation par Contrôleur
            if (!ctrlMap[ctrlName]) {
                ctrlMap[ctrlName] = {
                    controleur: ctrlName,
                    regionsSet: new Set(),
                    centresSet: new Set(),
                    total: 0, clot: 0, encours: 0, nonClot: 0, suivis: 0, majeurs: 0
                };
            }
            ctrlMap[ctrlName].total++;
            if (e === 'CLOTUREE') ctrlMap[ctrlName].clot++;
            else if (e === 'EN_COURS') ctrlMap[ctrlName].encours++;
            else ctrlMap[ctrlName].nonClot++;
            if (a.estSuivi) ctrlMap[ctrlName].suivis++;
            if (r === 'CRITIQUE' || r === 'ELEVE') ctrlMap[ctrlName].majeurs++;
            ctrlMap[ctrlName].regionsSet.add(regLabel);
            if (ctrName !== 'Non précisé') ctrlMap[ctrlName].centresSet.add(ctrName);

            // Agrégation par Processus Métier Barid Al-Maghrib
            let domLabel = 'Opérations & Conformité Générale';
            try {
                if (IA && IA.utils && typeof IA.utils.detectDomains === 'function') {
                    const detected = IA.utils.detectDomains(`${a.objet || ''} ${a.description || ''}`);
                    if (detected && detected[0] && detected[0].domain) domLabel = detected[0].domain.label;
                }
            } catch (err) {}
            if (!domMap[domLabel]) {
                domMap[domLabel] = {
                    domaine: domLabel,
                    total: 0, clot: 0, ouvertes: 0, critiques: 0, majeurs: 0
                };
            }
            domMap[domLabel].total++;
            if (e === 'CLOTUREE') domMap[domLabel].clot++;
            else domMap[domLabel].ouvertes++;
            if (r === 'CRITIQUE') domMap[domLabel].critiques++;
            if (r === 'CRITIQUE' || r === 'ELEVE') domMap[domLabel].majeurs++;

            const dIso = String(a.dateAlerte || '').slice(0, 10);
            if (/^\d{4}-\d{2}-\d{2}$/.test(dIso)) validDates.push({ date: dIso, etat: e, risque: r });
        });

        const initiales = Math.max(0, total - suivis);
        const majeurs = parRisque.CRITIQUE + parRisque.ELEVE;
        const majeursOuverts = matriceRaw.NON_CLOTUREE.CRITIQUE + matriceRaw.NON_CLOTUREE.ELEVE + matriceRaw.EN_COURS.CRITIQUE + matriceRaw.EN_COURS.ELEVE;
        const critiquesOuvertes = matriceRaw.NON_CLOTUREE.CRITIQUE + matriceRaw.EN_COURS.CRITIQUE;
        const ouvertesTotal = nonCloturees + enCours;
        const sansAvisTotal = Math.max(0, total - avecAvis);
        const centresImpactes = centresSet.size;

        const tauxCloturePct = pctNum(cloturees, total);
        const enCoursPct = pctNum(enCours, total);
        const nonClotureesPct = pctNum(nonCloturees, total);
        const suivisPct = pctNum(suivis, total);
        const initialesPct = pctNum(initiales, total);
        const majeursPct = pctNum(majeurs, total);
        const majeursOuvertsPct = pctNum(majeursOuverts, total);
        const tauxAvisPct = pctNum(avecAvis, total);
        const sansAvisTotalPct = pctNum(sansAvisTotal, total);
        const couvertureParcPct = Math.min(100, pctNum(centresImpactes, parcRef));
        const centresSansAlerte = Math.max(0, parcRef - centresImpactes);
        const centresSansAlertePct = pctNum(centresSansAlerte, parcRef);

        // 1. Diagramme des 4 Jauges Analytiques (%)
        const jauges = [
            {
                id: 'cloture',
                label: 'Taux de clôture global',
                pct: tauxCloturePct,
                pctStr: `${fmtNum1FR(tauxCloturePct)} %`,
                detail: `${cloturees} clôturée(s) sur ${total} alerte(s) · Cible ≥ 75,0 %`,
                hex: '#16A34A',
                rgb: [22, 163, 74]
            },
            {
                id: 'majeurs',
                label: 'Poids des risques majeurs (Critique + Élevé)',
                pct: majeursPct,
                pctStr: `${fmtNum1FR(majeursPct)} %`,
                detail: `${majeurs} alerte(s) (${parRisque.CRITIQUE} Crit. + ${parRisque.ELEVE} Élev.) · ${majeursOuverts} ouverte(s)`,
                hex: '#DC2626',
                rgb: [220, 38, 38]
            },
            {
                id: 'avis',
                label: 'Taux de réponse entité (Avis chef de centre)',
                pct: tauxAvisPct,
                pctStr: `${fmtNum1FR(tauxAvisPct)} %`,
                detail: `${avecAvis} renseigné(s) sur ${total} · ${sansAvisOuvertes} ouverte(s) sans avis`,
                hex: '#1D4ED8',
                rgb: [29, 78, 216]
            },
            {
                id: 'couverture',
                label: 'Couverture territoriale (Centres impactés / Parc)',
                pct: couvertureParcPct,
                pctStr: `${fmtNum1FR(couvertureParcPct)} %`,
                detail: `${centresImpactes} centre(s) avec alertes sur ${parcRef} (${centresSansAlerte} sans alerte)`,
                hex: '#D97706',
                rgb: [217, 119, 6]
            }
        ];

        // 2. Diagramme Circulaire / Anneau n°1 : État de l'alerte
        const chartEtat = [
            { key: 'CLOTUREE', label: 'Clôturée', count: cloturees, pct: tauxCloturePct, pctStr: `${fmtNum1FR(tauxCloturePct)} %`, fullLabel: `${cloturees} (${fmtNum1FR(tauxCloturePct)} %)`, hex: '#16A34A', pptHex: '16A34A', rgb: [22, 163, 74] },
            { key: 'EN_COURS', label: 'En cours', count: enCours, pct: enCoursPct, pctStr: `${fmtNum1FR(enCoursPct)} %`, fullLabel: `${enCours} (${fmtNum1FR(enCoursPct)} %)`, hex: '#EAB308', pptHex: 'EAB308', rgb: [234, 179, 8] },
            { key: 'NON_CLOTUREE', label: 'Non clôturée', count: nonCloturees, pct: nonClotureesPct, pctStr: `${fmtNum1FR(nonClotureesPct)} %`, fullLabel: `${nonCloturees} (${fmtNum1FR(nonClotureesPct)} %)`, hex: '#DC2626', pptHex: 'DC2626', rgb: [220, 38, 38] }
        ];

        // 3. Diagramme Circulaire / Anneau n°2 : Niveau de risque
        const chartRisque = [
            { key: 'CRITIQUE', label: 'Critique', count: parRisque.CRITIQUE, pct: pctNum(parRisque.CRITIQUE, total), pctStr: fmtPctFR(parRisque.CRITIQUE, total), fullLabel: fmtCountPct(parRisque.CRITIQUE, total), hex: '#DC2626', pptHex: 'DC2626', rgb: [220, 38, 38] },
            { key: 'ELEVE', label: 'Élevé', count: parRisque.ELEVE, pct: pctNum(parRisque.ELEVE, total), pctStr: fmtPctFR(parRisque.ELEVE, total), fullLabel: fmtCountPct(parRisque.ELEVE, total), hex: '#EA580C', pptHex: 'EA580C', rgb: [234, 88, 12] },
            { key: 'MOYEN', label: 'Moyen', count: parRisque.MOYEN, pct: pctNum(parRisque.MOYEN, total), pctStr: fmtPctFR(parRisque.MOYEN, total), fullLabel: fmtCountPct(parRisque.MOYEN, total), hex: '#EAB308', pptHex: 'EAB308', rgb: [234, 179, 8] },
            { key: 'FAIBLE', label: 'Faible', count: parRisque.FAIBLE, pct: pctNum(parRisque.FAIBLE, total), pctStr: fmtPctFR(parRisque.FAIBLE, total), fullLabel: fmtCountPct(parRisque.FAIBLE, total), hex: '#16A34A', pptHex: '16A34A', rgb: [22, 163, 74] }
        ];

        // 4. Matrice Croisée État × Niveau de risque avec effectifs ET % dans chaque cellule
        const rowKeys = [
            { key: 'NON_CLOTUREE', label: 'Non clôturée' },
            { key: 'EN_COURS', label: 'En cours' },
            { key: 'CLOTUREE', label: 'Clôturée' }
        ];
        const colKeys = ['CRITIQUE', 'ELEVE', 'MOYEN', 'FAIBLE'];
        const matriceRows = rowKeys.map((rk) => {
            const rTot = parEtat[rk.key] || 0;
            const cells = {};
            colKeys.forEach((ck) => {
                const cnt = matriceRaw[rk.key][ck] || 0;
                cells[ck] = {
                    count: cnt,
                    pctTotal: pctNum(cnt, total),
                    pctRow: pctNum(cnt, rTot),
                    text: fmtCountPct(cnt, total)
                };
            });
            return {
                key: rk.key,
                label: rk.label,
                cells,
                total: rTot,
                totalPct: pctNum(rTot, total),
                totalText: fmtCountPct(rTot, total)
            };
        });
        const matriceColTotals = {};
        colKeys.forEach((ck) => {
            const cnt = parRisque[ck] || 0;
            matriceColTotals[ck] = { count: cnt, pctTotal: pctNum(cnt, total), text: fmtCountPct(cnt, total) };
        });

        // 5. Classement Territorial par Région (avec % de part, % risques majeurs, % parc & % clôture)
        const byRegion = Object.values(regMap)
            .map((r) => {
                const parcReg = (centresParRegion[r.code] && centresParRegion[r.code].length) || 0;
                const cImp = r.centresSet.size;
                return {
                    code: r.code,
                    region: r.region,
                    total: r.total,
                    partPct: pctNum(r.total, total),
                    partStr: fmtPctFR(r.total, total),
                    clot: r.clot,
                    encours: r.encours,
                    nonClot: r.nonClot,
                    suivis: r.suivis,
                    critiques: r.critiques,
                    majeurs: r.majeurs,
                    majeursPct: pctNum(r.majeurs, r.total),
                    majeursStr: fmtCountPct(r.majeurs, r.total),
                    centresImpactes: cImp,
                    parcRegion: parcReg,
                    couvertureRegPct: parcReg > 0 ? pctNum(cImp, parcReg) : 0,
                    couvertureRegStr: parcReg > 0 ? `${cImp}/${parcReg} (${fmtPctFR(cImp, parcReg)})` : `${cImp}`,
                    tauxCloture: pctNum(r.clot, r.total),
                    tauxClotureStr: fmtPctFR(r.clot, r.total)
                };
            })
            .sort((a, b) => b.total - a.total || b.majeurs - a.majeurs);

        // 6. Top Centres Exposés (avec Part %, Risques majeurs % et Taux de clôture %)
        const byCentre = Object.values(centreMap)
            .map((c) => ({
                centre: c.centre,
                regionCode: c.regionCode,
                region: c.region,
                total: c.total,
                partPct: pctNum(c.total, total),
                partStr: fmtPctFR(c.total, total),
                nonClot: c.nonClot,
                encours: c.encours,
                clot: c.clot,
                suivis: c.suivis,
                critiques: c.critiques,
                majeurs: c.majeurs,
                majeursPct: pctNum(c.majeurs, c.total),
                majeursStr: fmtCountPct(c.majeurs, c.total),
                ouvertes: c.ouvertes,
                tauxCloture: pctNum(c.clot, c.total),
                tauxClotureStr: fmtPctFR(c.clot, c.total)
            }))
            .sort((a, b) => b.total - a.total || b.majeurs - a.majeurs || b.nonClot - a.nonClot);

        // 7. Activité & Participation des Contrôleurs (avec Part %, Suivis % et Taux de clôture %)
        const byControleur = Object.values(ctrlMap)
            .map((ct) => ({
                controleur: ct.controleur,
                regions: Array.from(ct.regionsSet).join(', '),
                centresCount: ct.centresSet.size,
                total: ct.total,
                partPct: pctNum(ct.total, total),
                partStr: fmtPctFR(ct.total, total),
                suivis: ct.suivis,
                suivisPct: pctNum(ct.suivis, ct.total),
                suivisStr: fmtCountPct(ct.suivis, ct.total),
                clot: ct.clot,
                encours: ct.encours,
                nonClot: ct.nonClot,
                majeurs: ct.majeurs,
                tauxCloture: pctNum(ct.clot, ct.total),
                tauxClotureStr: fmtPctFR(ct.clot, ct.total)
            }))
            .sort((a, b) => b.total - a.total || b.suivis - a.suivis);

        // 8. Causes Racines par Processus Métier Barid Al-Maghrib (avec Part %, Cumul Pareto % et Taux clôture %)
        const rawDom = Object.values(domMap).sort((a, b) => b.total - a.total || b.critiques - a.critiques);
        let runningCumul = 0;
        const byDomaine = rawDom.map((d) => {
            const p = pctNum(d.total, total);
            runningCumul = Math.min(100, Math.round((runningCumul + p) * 10) / 10);
            return {
                domaine: d.domaine,
                total: d.total,
                partPct: p,
                partStr: `${fmtNum1FR(p)} %`,
                cumulPct: runningCumul,
                cumulStr: `${fmtNum1FR(runningCumul)} %`,
                critiques: d.critiques,
                majeurs: d.majeurs,
                ouvertes: d.ouvertes,
                clot: d.clot,
                tauxCloture: pctNum(d.clot, d.total),
                tauxClotureStr: fmtPctFR(d.clot, d.total)
            };
        });

        // 9. Série du Graphique à Barres Empilées (Régions / Centres / Contrôleurs selon le niveau)
        let chartGeoTitle = "Comparatif territorial des Régions par état d'alerte";
        let chartGeoAxisLabel = 'Région';
        let chartGeoItems = [];
        if (niveau === 'CENTRE') {
            chartGeoTitle = 'Répartition par Contrôleur et état sur le centre';
            chartGeoAxisLabel = 'Contrôleur';
            chartGeoItems = byControleur.slice(0, 10).map((x) => ({
                label: x.controleur, total: x.total, nonClot: x.nonClot, encours: x.encours, clot: x.clot, partPct: x.partPct, partStr: x.partStr, tauxClotureStr: x.tauxClotureStr
            }));
        } else if (niveau === 'REGION' || byRegion.length <= 1) {
            chartGeoTitle = "Comparatif des Centres les plus exposés par état d'alerte";
            chartGeoAxisLabel = 'Centre';
            chartGeoItems = byCentre.slice(0, 10).map((x) => ({
                label: x.centre, total: x.total, nonClot: x.nonClot, encours: x.encours, clot: x.clot, partPct: x.partPct, partStr: x.partStr, tauxClotureStr: x.tauxClotureStr
            }));
        } else {
            chartGeoItems = byRegion.slice(0, 10).map((x) => ({
                label: x.region, total: x.total, nonClot: x.nonClot, encours: x.encours, clot: x.clot, partPct: x.partPct, partStr: x.partStr, tauxClotureStr: x.tauxClotureStr
            }));
        }

        // 10. Série du Graphique Combiné Histogramme + Courbes (Évolution Chronologique)
        validDates.sort((a, b) => a.date.localeCompare(b.date));
        let useMonthly = false;
        if (validDates.length > 1) {
            const firstMs = new Date(validDates[0].date + 'T00:00:00').getTime();
            const lastMs = new Date(validDates[validDates.length - 1].date + 'T00:00:00').getTime();
            const spanDays = Math.round((lastMs - firstMs) / 86400000);
            const distinctDates = new Set(validDates.map((x) => x.date)).size;
            useMonthly = spanDays > 35 || distinctDates > 14;
        }
        const bucketMap = {};
        validDates.forEach((vd) => {
            const bKey = useMonthly ? vd.date.slice(0, 7) : vd.date;
            if (!bucketMap[bKey]) bucketMap[bKey] = { key: bKey, total: 0, clot: 0, majeurs: 0 };
            bucketMap[bKey].total++;
            if (vd.etat === 'CLOTUREE') bucketMap[bKey].clot++;
            if (vd.risque === 'CRITIQUE' || vd.risque === 'ELEVE') bucketMap[bKey].majeurs++;
        });
        const timelineBuckets = Object.keys(bucketMap).sort().map((bk) => {
            const b = bucketMap[bk];
            let lbl = bk;
            if (useMonthly) {
                const [yy, mm] = bk.split('-');
                lbl = `${mm}/${yy}`;
            } else {
                const [, mm, dd] = bk.split('-');
                lbl = `${dd}/${mm}`;
            }
            return {
                key: bk,
                label: lbl,
                total: b.total,
                partPct: pctNum(b.total, total),
                partStr: fmtPctFR(b.total, total),
                clot: b.clot,
                tauxCloture: pctNum(b.clot, b.total),
                tauxClotureStr: fmtPctFR(b.clot, b.total),
                majeurs: b.majeurs,
                majeursPct: pctNum(b.majeurs, b.total),
                majeursStr: fmtPctFR(b.majeurs, b.total)
            };
        });
        const peakBucket = timelineBuckets.slice().sort((a, b) => b.total - a.total)[0] || null;

        // 11. Tableau Positionnement, Benchmark Comparatif & Couverture Territoriale (%)
        const avgPerRegion = byRegion.length > 0 ? fmtNum1FR(total / byRegion.length) : '0,0';
        const avgPerCentre = centresImpactes > 0 ? fmtNum1FR(total / centresImpactes) : '0,0';
        const avgPerCtrl = byControleur.length > 0 ? fmtNum1FR(total / byControleur.length) : '0,0';
        const ecartCibleClot = Math.round((tauxCloturePct - 75) * 10) / 10;
        const benchmarkRows = [
            {
                indicateur: 'Couverture territoriale des contrôles (Centres impactés / Parc)',
                valeur: `${centresImpactes} / ${parcRef} centre(s) (${fmtNum1FR(couvertureParcPct)} %)`,
                repartition: `${centresSansAlerte} centre(s) sans alerte (${fmtNum1FR(centresSansAlertePct)} % du parc)`,
                lecture: couvertureParcPct >= 40 ? 'Maillage territorial étendu' : 'Concentration sur un sous-ensemble ciblé du parc'
            },
            {
                indicateur: 'Performance de clôture vs Cible institutionnelle (75,0 %)',
                valeur: `${fmtNum1FR(tauxCloturePct)} % (${cloturees}/${total} clôturées)`,
                repartition: `Écart à la cible : ${ecartCibleClot >= 0 ? '+' : ''}${fmtNum1FR(ecartCibleClot)} pts · Ouvertes : ${ouvertesTotal} (${fmtPctFR(ouvertesTotal, total)})`,
                lecture: tauxCloturePct >= 75 ? 'Conforme à la cible de maîtrise (≥ 75 %)' : (tauxCloturePct >= 50 ? 'En progression — relance requise' : 'Sous le seuil critique (< 50 %) — escalade requise')
            },
            {
                indicateur: 'Intensité moyenne de détection (Benchmark entités & contrôleurs)',
                valeur: `${avgPerCentre} alerte(s) / centre impacté`,
                repartition: `${avgPerRegion} alerte(s) / région active (${byRegion.length}) · ${avgPerCtrl} alerte(s) / contrôleur (${byControleur.length})`,
                lecture: Number(avgPerCentre.replace(',', '.')) >= 2.5 ? 'Forte densité / récurrence sur les centres touchés' : 'Dispersion modérée par entité contrôlée'
            },
            {
                indicateur: 'Taux de recontrôle (Suivi 2ᵉ contrôle vs Alertes initiales)',
                valeur: `${suivis} suivi(s) 2ᵉ contrôle (${fmtNum1FR(suivisPct)} %)`,
                repartition: `${initiales} alerte(s) initiale(s) (${fmtNum1FR(initialesPct)} %)`,
                lecture: suivis > 0 ? 'Dispositif de vérification 2ᵉ contrôle actif' : 'Aucun recontrôle enregistré sur la période'
            },
            {
                indicateur: 'Discipline de réponse des entités (Avis chef de centre)',
                valeur: `${avecAvis} avis renseigné(s) (${fmtNum1FR(tauxAvisPct)} %)`,
                repartition: `${sansAvisTotal} sans avis au total (${fmtNum1FR(sansAvisTotalPct)} %) dont ${sansAvisOuvertes} ouverte(s)`,
                lecture: tauxAvisPct >= 75 ? 'Forte réactivité des responsables de centre' : 'Relance nécessaire des chefs de centre sans avis'
            }
        ];

        // 12. Focus Portefeuille des Alertes Prioritaires Ouvertes
        const riskRank = { CRITIQUE: 4, ELEVE: 3, MOYEN: 2, FAIBLE: 1 };
        const etatRank = { NON_CLOTUREE: 2, EN_COURS: 1, CLOTUREE: 0 };
        const openPriorities = list
            .filter((a) => a && a.etatAlerte !== 'CLOTUREE')
            .sort((a, b) => (riskRank[b.niveauRisque] || 0) - (riskRank[a.niveauRisque] || 0)
                || (etatRank[b.etatAlerte] || 0) - (etatRank[a.etatAlerte] || 0)
                || String(b.dateAlerte || '').localeCompare(String(a.dateAlerte || '')));

        return {
            niveau,
            parcRef,
            total,
            cloturees, clotureesPct: tauxCloturePct,
            enCours, enCoursPct,
            nonCloturees, nonClotureesPct,
            ouvertesTotal, ouvertesPct: pctNum(ouvertesTotal, total),
            suivis, suivisPct,
            initiales, initialesPct,
            parRisque,
            parEtat,
            majeurs, majeursPct,
            majeursOuverts, majeursOuvertsPct,
            critiquesOuvertes, critiquesOuvertesPct: pctNum(critiquesOuvertes, total),
            avecAvis, tauxAvisPct,
            sansAvisTotal, sansAvisTotalPct,
            sansAvisOuvertes, sansAvisOuvertesPct: pctNum(sansAvisOuvertes, total),
            centresImpactes, couvertureParcPct,
            centresSansAlerte, centresSansAlertePct,
            jauges,
            chartEtat,
            chartRisque,
            matriceRows,
            matriceColTotals,
            byRegion,
            byCentre,
            byControleur,
            byDomaine,
            chartGeo: { title: chartGeoTitle, axisLabel: chartGeoAxisLabel, items: chartGeoItems },
            timeline: {
                granularity: useMonthly ? 'mensuelle' : 'journalière',
                title: useMonthly ? 'Évolution mensuelle des alertes, clôtures & risques majeurs' : 'Évolution journalière des alertes, clôtures & risques majeurs',
                buckets: timelineBuckets,
                peak: peakBucket
            },
            benchmarkRows,
            openPriorities
        };
    }

    // =========================================================================
    // 3 TER. GÉNÉRATEUR DE STRUCTURE DÉTAILLÉE (INTRO · ANALYSES CHIFFRÉES & % · CONCLUSION)
    // =========================================================================

    function construireStructureDetailleeRapport(model) {
        const an = model.analytics || calculerAnalytiqueComplete(model);
        model.analytics = an;
        const s = model.synthese || {};
        const k = s.kpi || { total: 0, parRisque: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 }, parEtat: { CLOTUREE: 0, EN_COURS: 0, NON_CLOTUREE: 0 }, matrice: { NON_CLOTUREE: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 }, EN_COURS: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 }, CLOTUREE: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 } }, tauxCloture: 0, sansAvis: 0, critiquesOuvertes: 0, suivisCount: 0, centresUniques: 0, couvertureParc: 0, topCentres: [], topRegions: [], topDomaines: [] };
        const c = s.comparatif || null;
        const prev = c ? c.precedent : null;
        const mInfo = model.modelInfo || REPORT_MODELS.CONTROLE_AUDIT;
        const fInfo = model.formInfo || REPORT_FORMS.DETAILLE;
        const tInfo = model.typeInfo || REPORT_TYPES.MENSUEL;
        const perim = model.perimetreLabel || 'Réseau Barid Al-Maghrib';
        const perN = model.periodeLabel || 'Période en cours';
        const perN1 = model.periodePrecedenteLabel || 'Période de référence N-1';
        const isIndiv = model.type === 'DOSSIER_INDIVIDUEL';

        const topDom1 = an.byDomaine[0] || null;
        const topDom2 = an.byDomaine[1] || null;
        const topC1 = an.byCentre[0] || null;
        const topC2 = an.byCentre[1] || null;
        const topC3 = an.byCentre[2] || null;

        const objectifsParModele = {
            DESCRIPTIF: "Ce rapport descriptif vise à restituer, de manière rigoureuse, factuelle et exhaustive, l'état consolidé des alertes de contrôle permanent enregistrées sur le périmètre retenu, avec l'intégralité des tableaux, graphiques, diagrammes et répartitions en pourcentages (%), afin d'offrir aux responsables une photographie fiable de la situation opérationnelle.",
            ANALYTIQUE: "Ce rapport analytique a pour vocation d'approfondir la compréhension des mécanismes générateurs d'anomalies à travers l'ensemble des tableaux, graphiques et diagrammes de pilotage (anneaux État/Risque, barres empilées territoriales, courbe chronologique, Pareto des processus et matrice croisée en %), afin d'éclairer les arbitrages techniques et organisationnels.",
            COMPARATIF: "Ce rapport comparatif met en perspective les performances, les parts relatives (%) et les niveaux d'exposition au risque entre la période analysée (N) et la période de référence (N-1), ainsi qu'entre régions, centres et contrôleurs, afin de détecter objectivement les améliorations durables et les écarts nécessitant un redressement immédiat.",
            CONTROLE_AUDIT: "Ce rapport de contrôle permanent et d'audit évalue la conformité des opérations par rapport au référentiel interne de Barid Al-Maghrib, croise les données chiffrées et les pourcentages (%) sur l'ensemble des graphiques, diagrammes et tableaux de la Feuille Analyse & Pilotage, et formalise des recommandations SMART vérifiables lors du 2ᵉ contrôle.",
            INCIDENT_ENQUETE: "Ce rapport d'incident et d'enquête instruit de manière chronologique, chiffrée et documentée les anomalies majeures ou critiques détectées, précise leur poids relatif (%) dans le portefeuille de risques et établit les mesures conservatoires et correctives urgentes à engager.",
            RECOMMANDATION: "Cette note décisionnelle et de recommandations s'appuie sur la batterie complète d'indicateurs chiffrés, de pourcentages (%), de graphiques et de classements territoriaux pour hiérarchiser les options d'arbitrage du Comité de Direction et sécuriser l'exécution des plans d'action.",
            PREVISIONNEL: "Ce rapport prévisionnel exploite les courbes d'évolution chronologique, les répartitions en pourcentages (%), les récurrences multi-années et la dynamique de clôture afin d'anticiper les zones de vulnérabilité futures et d'orienter la programmation des missions de contrôle permanent et d'inspection."
        };

        // 1. INTRODUCTION DÉTAILLÉE (3 sous-paragraphes)
        const introCtx = isIndiv && model.fiche
            ? `${objectifsParModele[mInfo.id] || objectifsParModele.CONTROLE_AUDIT} Il porte spécifiquement sur le dossier individuel d'alerte référencé « ${model.fiche.reference || 'Fiche en cours'} » concernant le centre ${model.fiche.centreConcerne || 'N/A'} (Région ${model.fiche.regionConcernee || 'N/A'}), instruit au format « ${fInfo.shortLabel} » sous la gouvernance de la Division Contrôle Permanent (Direction Contrôle Générale — Barid Al-Maghrib).`
            : `${objectifsParModele[mInfo.id] || objectifsParModele.CONTROLE_AUDIT} Élaboré au format « ${fInfo.label} » (${tInfo.shortLabel}) par le module Agent Contrôleur IA (AC) de Fiche de Contrôle Intelligente (FCI) V2, il s'inscrit dans la démarche d'excellence, de rigueur et de maîtrise des risques de la Direction Contrôle Générale — Division Contrôle Permanent de Barid Al-Maghrib.`;

        const introPerim = isIndiv && model.fiche
            ? `Le présent dossier couvre l'anomalie relevée le ${formatDateFR(model.fiche.dateAlerte)} sur l'entité ${model.fiche.centreConcerne || 'N/A'} (Région ${model.fiche.regionConcernee || 'N/A'}), complétée par l'analyse de son historique multi-années en base de données (${(model.historiqueCentre || []).length} autre(s) alerte(s) archivée(s) sur le même centre). Les données proviennent directement de la base Cloud Firestore GA V2 et du référentiel d'archives officielles.`
            : `Le périmètre étudié couvre « ${perim} » sur la période ${perN}, mis en comparaison automatique avec ${perN1}. Sur la période active, ${an.total} alerte(s) ont été recensées (${an.initiales} initiale(s) soit ${fmtNum1FR(an.initialesPct)} % et ${an.suivis} suivi(s) de 2ᵉ contrôle soit ${fmtNum1FR(an.suivisPct)} %) sur ${an.centresImpactes} centre(s) distinct(s), représentant ${fmtNum1FR(an.couvertureParcPct)} % du parc de référence de ${an.parcRef} centre(s)${prev ? `, contre ${prev.total} alerte(s) sur ${prev.centresUniques} centre(s) en N-1` : ''}.`;

        const introMethodo = isIndiv
            ? `La démarche d'instruction repose sur quatre axes complémentaires : (1) la vérification factuelle des constats, (2) la qualification objective du risque selon la grille à 4 niveaux, (3) le contrôle qualité rédactionnel et la détection de récurrences multi-années, et (4) l'évaluation de la recommandation SMART et du suivi de 2ᵉ contrôle.`
            : `La présentation intègre l'ensemble des tableaux, graphiques et diagrammes de la Feuille Analyse & Pilotage : (1) les 5 compteurs KPI et les 4 jauges analytiques en pourcentage (%), (2) le benchmark de positionnement et couverture territoriale (%), (3) les 2 diagrammes circulaires en anneau (répartition par État % et par Niveau de risque %), (4) le graphique à barres empilées territoriales, (5) le graphique combiné histogramme + courbes d'évolution chronologique, (6) la matrice croisée État × Risque chiffrée en effectifs et %, (7) le diagramme de Pareto des processus métiers (%) et (8) les classements des régions, centres, contrôleurs et alertes prioritaires, chacun accompagné d'une analyse chiffrée détaillée.`;

        const introduction = {
            titre: 'Introduction Générale & Cadrage de la Mission',
            sousParagraphes: [
                { titre: 'Contexte institutionnel et finalité du rapport', texte: introCtx },
                { titre: 'Périmètre analysé, volumétrie en pourcentages (%) et sources de données', texte: introPerim },
                { titre: 'Méthodologie analytique, dispositifs graphiques et structuration', texte: introMethodo }
            ]
        };

        // 2. ANALYSES CHIFFRÉES & POURCENTAGES (%) POUR CHAQUE TABLEAU, GRAPHIQUE ET DIAGRAMME
        const tableCommentaries = {};

        // 2a. Dossier Individuel
        if (isIndiv && model.fiche) {
            const f = model.fiche;
            const qScore = model.qualite ? model.qualite.score : 85;
            const histNb = (model.historiqueCentre || []).length;
            tableCommentaries.ficheDetail = `Analyse chiffrée de la fiche : le tableau récapitulatif consolide les 11 rubriques réglementaires de l'alerte « ${f.objet || 'Non précisé'} » détectée au centre ${f.centreConcerne || 'N/A'} le ${formatDateFR(f.dateAlerte)}. Criticité retenue : « ${RISQUE_LABELS[f.niveauRisque] || f.niveauRisque || 'Non qualifié'} » · Statut : « ${ETAT_LABELS[f.etatAlerte] || f.etatAlerte || 'Non précisé'} » · Indice qualité Agent Contrôleur IA : ${qScore}/100 (${qScore} %). L'historique multi-années fait apparaître ${histNb} alerte(s) antérieure(s) sur cette même entité${histNb >= 3 ? ', caractérisant un foyer récurrent qui appelle un 2ᵉ contrôle rapproché sur site' : ''}. ${f.avisResponsable ? "L'avis du chef de centre est renseigné (100 % complété)." : "L'avis du chef de centre reste en attente de saisie (0 % renseigné à ce stade)."}`;
        }

        // 2b. Diagramme des 4 Jauges Analytiques (%)
        tableCommentaries.jauges = `Analyse chiffrée des 4 jauges de pilotage : (1) le taux de clôture s'établit à ${fmtNum1FR(an.clotureesPct)} % (${an.cloturees}/${an.total} alertes soldées, soit un écart de ${an.clotureesPct - 75 >= 0 ? '+' : ''}${fmtNum1FR(an.clotureesPct - 75)} pts par rapport à la cible institutionnelle de 75,0 %) ; (2) le poids des risques majeurs (Critique + Élevé) atteint ${fmtNum1FR(an.majeursPct)} % du portefeuille (${an.majeurs}/${an.total} alertes, dont ${an.majeursOuverts} encore ouvertes soit ${fmtNum1FR(an.majeursOuvertsPct)} % du total) ; (3) le taux de réponse des responsables d'entité (avis chef de centre renseigné) ressort à ${fmtNum1FR(an.tauxAvisPct)} % (${an.avecAvis}/${an.total} dossiers renseignés, laissant ${an.sansAvisOuvertes} alerte(s) ouverte(s) sans avis soit ${fmtNum1FR(an.sansAvisOuvertesPct)} %) ; et (4) le taux de couverture territoriale couvre ${fmtNum1FR(an.couvertureParcPct)} % du parc (${an.centresImpactes} centre(s) impacté(s) sur ${an.parcRef}, tandis que ${an.centresSansAlerte} centre(s) soit ${fmtNum1FR(an.centresSansAlertePct)} % n'enregistrent aucune anomalie).`;

        // 2c. Tableau KPIs & Comparaison N vs N-1 (avec %)
        const volComment = c && prev
            ? `Le volume total s'établit à ${an.total} alerte(s) (100,0 %) contre ${prev.total} en N-1 (${c.volume.formatted}), dont ${an.initiales} alerte(s) initiale(s) (${fmtNum1FR(an.initialesPct)} %) et ${an.suivis} suivi(s) de 2ᵉ contrôle (${fmtNum1FR(an.suivisPct)} %).`
            : `Sur la période analysée, ${an.total} alerte(s) (100,0 %) ont été enregistrées, réparties entre ${an.initiales} alerte(s) initiale(s) (${fmtNum1FR(an.initialesPct)} %) et ${an.suivis} suivi(s) de 2ᵉ contrôle (${fmtNum1FR(an.suivisPct)} %).`;
        const etatPctComment = `La ventilation par statut fait ressortir ${an.cloturees} alerte(s) clôturée(s) (${fmtNum1FR(an.clotureesPct)} %${c && prev ? `, contre ${prev.tauxCloture} % en N-1 soit ${c.tauxCloture.formatted}` : ''}), ${an.enCours} alerte(s) en cours (${fmtNum1FR(an.enCoursPct)} %) et ${an.nonCloturees} alerte(s) non clôturée(s) (${fmtNum1FR(an.nonClotureesPct)} %), soit un portefeuille ouvert cumulé de ${an.ouvertesTotal} dossier(s) (${fmtNum1FR(an.ouvertesPct)} %).`;
        const critPctComment = `Les alertes Critiques représentent ${an.parRisque.CRITIQUE} dossier(s) (${fmtPctFR(an.parRisque.CRITIQUE, an.total)}${c && prev ? `, évolution ${c.critiques.formatted}` : ''}), dont ${an.critiquesOuvertes} encore ouverte(s) (${fmtNum1FR(an.critiquesOuvertesPct)} % du volume global).`;
        tableCommentaries.kpiComparatif = `${volComment} ${etatPctComment} ${critPctComment}`;

        // 2d. Tableau Positionnement, Benchmark & Couverture Territoriale (%)
        tableCommentaries.benchmark = `Analyse chiffrée du benchmark et de la couverture : les contrôles de la période ont touché ${an.centresImpactes} centre(s) sur un parc de référence de ${an.parcRef} (${fmtNum1FR(an.couvertureParcPct)} %), laissant ${an.centresSansAlerte} centre(s) (${fmtNum1FR(an.centresSansAlertePct)} %) indemnes d'alerte sur le créneau analysé. L'intensité moyenne ressort à ${an.centresImpactes > 0 ? fmtNum1FR(an.total / an.centresImpactes) : '0,0'} alerte(s) par centre impacté, ${an.byRegion.length > 0 ? fmtNum1FR(an.total / an.byRegion.length) : '0,0'} alerte(s) par région active (${an.byRegion.length} région(s)) et ${an.byControleur.length > 0 ? fmtNum1FR(an.total / an.byControleur.length) : '0,0'} alerte(s) par contrôleur actif (${an.byControleur.length} contrôleur(s)). La discipline documentaire affiche ${fmtNum1FR(an.tauxAvisPct)} % d'avis responsables renseignés et ${fmtNum1FR(an.suivisPct)} % de dossiers ayant fait l'objet d'un recontrôle formel (2ᵉ contrôle).`;

        // 2e. Double Diagramme Circulaire / Anneaux : État (%) & Niveau de Risque (%)
        tableCommentaries.chartEtatRisque = `Analyse chiffrée des 2 diagrammes en anneau : (1) Sur le diagramme circulaire des états d'avancement, les dossiers « Clôturée » représentent ${an.cloturees} unité(s) (${fmtNum1FR(an.clotureesPct)} %), les dossiers « En cours » ${an.enCours} unité(s) (${fmtNum1FR(an.enCoursPct)} %) et les dossiers « Non clôturée » ${an.nonCloturees} unité(s) (${fmtNum1FR(an.nonClotureesPct)} %), soit ${fmtNum1FR(an.ouvertesPct)} % d'alertes restant à solder. (2) Sur le diagramme circulaire de criticité, la distribution s'établit à ${an.parRisque.CRITIQUE} Critique(s) (${fmtPctFR(an.parRisque.CRITIQUE, an.total)}), ${an.parRisque.ELEVE} Élevée(s) (${fmtPctFR(an.parRisque.ELEVE, an.total)}), ${an.parRisque.MOYEN} Moyenne(s) (${fmtPctFR(an.parRisque.MOYEN, an.total)}) et ${an.parRisque.FAIBLE} Faible(s) (${fmtPctFR(an.parRisque.FAIBLE, an.total)}). Les niveaux Critique et Élevé pèsent ensemble ${fmtNum1FR(an.majeursPct)} % des constats contre ${fmtPctFR(an.parRisque.MOYEN + an.parRisque.FAIBLE, an.total)} pour les risques modérés ou faibles.`;

        // 2f. Graphique à Barres Empilées : Comparatif Territorial par État (%)
        if (an.chartGeo.items.length > 0) {
            const g1 = an.chartGeo.items[0];
            const g2 = an.chartGeo.items[1] || null;
            const top2GeoCnt = g1.total + (g2 ? g2.total : 0);
            const bestClotGeo = an.chartGeo.items.slice().sort((a, b) => pctNum(b.clot, b.total) - pctNum(a.clot, a.total))[0];
            const lowClotGeo = an.chartGeo.items.slice().sort((a, b) => pctNum(a.clot, a.total) - pctNum(b.clot, b.total))[0];
            tableCommentaries.chartGeo = `Analyse chiffrée du graphique à barres empilées (${an.chartGeo.title}) : l'entité de tête « ${g1.label} » concentre ${g1.total} alerte(s), soit ${g1.partStr} du volume total (${g1.nonClot} non clôturée(s), ${g1.encours} en cours, ${g1.clot} clôturée(s) — taux de clôture ${g1.tauxClotureStr})${g2 ? `, suivie de « ${g2.label} » avec ${g2.total} alerte(s) (${g2.partStr}, taux de clôture ${g2.tauxClotureStr}), ces deux premiers pôles regroupant ${fmtPctFR(top2GeoCnt, an.total)} des alertes` : ''}. L'écart de performance de traitement va de ${lowClotGeo.tauxClotureStr} sur « ${lowClotGeo.label} » à ${bestClotGeo.tauxClotureStr} sur « ${bestClotGeo.label} », mettant clairement en évidence les périmètres où concentrer l'appui managérial.`;
        } else {
            tableCommentaries.chartGeo = `Analyse du graphique comparatif territorial : aucune donnée comparative à afficher sur la sélection actuelle.`;
        }

        // 2g. Graphique Combiné Histogramme + Courbes : Évolution Chronologique (%)
        if (an.timeline.buckets.length > 0) {
            const pk = an.timeline.peak;
            const firstB = an.timeline.buckets[0];
            const lastB = an.timeline.buckets[an.timeline.buckets.length - 1];
            tableCommentaries.chartTimeline = `Analyse chiffrée du graphique combiné d'évolution ${an.timeline.granularity} (${an.timeline.buckets.length} séquence(s) temporelle(s)) : la distribution chronologique démarre à ${firstB.total} alerte(s) sur « ${firstB.label} » (${firstB.partStr} du total, clôture ${firstB.tauxClotureStr}) et s'établit à ${lastB.total} alerte(s) sur la dernière séquence « ${lastB.label} » (${lastB.partStr} du total, clôture ${lastB.tauxClotureStr}). Le pic d'activité est observé sur « ${pk.label} » avec ${pk.total} alerte(s), concentrant à lui seul ${pk.partStr} des émissions de la période, dont ${pk.majeurs} risque(s) majeur(s) (${pk.majeursStr} de ce pic) et ${pk.clot} dossier(s) clôturé(s) (${pk.tauxClotureStr}). Le croisement entre l'histogramme des volumes et les deux courbes (clôtures et risques majeurs) permet de vérifier le rythme d'absorption du stock au fil du temps.`;
        } else {
            tableCommentaries.chartTimeline = `Analyse du graphique d'évolution chronologique : aucune série temporelle exploitable sur la période sélectionnée.`;
        }

        // 2h. Tableau Matrice Croisée État × Risque (avec effectifs et %)
        const m = k.matrice;
        const critOuvertesNonClot = (m.NON_CLOTUREE.CRITIQUE || 0) + (m.NON_CLOTUREE.ELEVE || 0);
        const critEnCours = (m.EN_COURS.CRITIQUE || 0) + (m.EN_COURS.ELEVE || 0);
        const clotCritEleve = (m.CLOTUREE.CRITIQUE || 0) + (m.CLOTUREE.ELEVE || 0);
        tableCommentaries.matrice = `Analyse chiffrée et en pourcentages (%) de la matrice croisée : les risques majeurs (Critique + Élevé) représentent ${an.majeurs} alerte(s), soit ${fmtNum1FR(an.majeursPct)} % du portefeuille total. Dans le quadrant d'urgence absolue (« Non clôturée × Critique/Élevé »), on recense ${critOuvertesNonClot} dossier(s) (${fmtPctFR(critOuvertesNonClot, an.total)} du total), auxquels s'ajoutent ${critEnCours} dossier(s) Critique/Élevé « En cours » (${fmtPctFR(critEnCours, an.total)}), tandis que ${clotCritEleve} dossier(s) majeurs ont déjà été « Clôturés » (${fmtPctFR(clotCritEleve, an.total)}). Par ligne de statut : Non clôturées = ${an.nonCloturees} (${fmtNum1FR(an.nonClotureesPct)} %), En cours = ${an.enCours} (${fmtNum1FR(an.enCoursPct)} %), Clôturées = ${an.cloturees} (${fmtNum1FR(an.clotureesPct)} %).`;

        // 2i. Diagramme & Tableau Pareto des Processus Métiers (%)
        if (topDom1) {
            const cumul2 = topDom2 ? topDom2.cumulStr : topDom1.partStr;
            tableCommentaries.domaines = `Analyse chiffrée et Pareto (%) des processus métiers : le processus n°1 « ${topDom1.domaine} » concentre ${topDom1.total} alerte(s), soit ${topDom1.partStr} du volume global (dont ${topDom1.critiques} Critique(s) et ${topDom1.ouvertes} ouverte(s), avec un taux de clôture sectoriel de ${topDom1.tauxClotureStr})${topDom2 ? `, suivi du processus n°2 « ${topDom2.domaine} » avec ${topDom2.total} alerte(s) (${topDom2.partStr}, taux de clôture ${topDom2.tauxClotureStr}). Conformément à la loi de Pareto, ces deux premiers processus cumulent à eux seuls ${cumul2} de l'ensemble des anomalies` : ''}. Le ciblage prioritaire des contrôles de 1ᵉʳ niveau et des rappels procéduraux sur ces processus offre le gain de conformité le plus élevé.`;
        } else {
            tableCommentaries.domaines = `Analyse par processus métier : aucune concentration sectorielle détectée sur la période.`;
        }

        // 2j. Tableau Classement Territorial par Région (%)
        if (an.byRegion.length > 0) {
            const r1 = an.byRegion[0];
            const r2 = an.byRegion[1] || null;
            const r3 = an.byRegion[2] || null;
            const top3RegCnt = r1.total + (r2 ? r2.total : 0) + (r3 ? r3.total : 0);
            tableCommentaries.regions = `Analyse chiffrée par Région (${an.byRegion.length} région(s) représentée(s)) : la région « ${r1.region} » arrive en tête avec ${r1.total} alerte(s), soit ${r1.partStr} du total national/périmètre (dont ${r1.majeursStr} de risques majeurs, couverture de ${r1.couvertureRegStr} de son parc régional et taux de clôture de ${r1.tauxClotureStr})${r2 ? `, devant « ${r2.region} » (${r2.total} alerte(s), soit ${r2.partStr}, clôture ${r2.tauxClotureStr})` : ''}${r3 ? ` et « ${r3.region} » (${r3.total} alerte(s), soit ${r3.partStr}, clôture ${r3.tauxClotureStr})` : ''}. Les ${Math.min(3, an.byRegion.length)} première(s) région(s) concentrent ${top3RegCnt} alerte(s), soit ${fmtPctFR(top3RegCnt, an.total)} du volume global.`;
        } else {
            tableCommentaries.regions = `Analyse territoriale par Région : aucune donnée régionale enregistrée sur la période.`;
        }

        // 2k. Tableau Top Centres Exposés (%)
        if (topC1) {
            const top3Total = (topC1 ? topC1.total : 0) + (topC2 ? topC2.total : 0) + (topC3 ? topC3.total : 0);
            const top3List = [topC1, topC2, topC3].filter(Boolean).map((x) => `${x.centre} (${x.total} soit ${x.partStr}, clôt. ${x.tauxClotureStr})`).join(', ');
            tableCommentaries.topZones = `Analyse chiffrée des centres les plus exposés (${an.centresImpactes} centre(s) touché(s) soit ${fmtNum1FR(an.couvertureParcPct)} % du parc) : le peloton de tête se compose de ${top3List}. Les ${[topC1, topC2, topC3].filter(Boolean).length} premier(s) centre(s) concentrent ${top3Total} alerte(s), soit ${fmtPctFR(top3Total, an.total)} du portefeuille total. L'entité n°1 « ${topC1.centre} » (${topC1.region}) cumule ${topC1.total} alerte(s) (${topC1.partStr}), dont ${topC1.majeurs} majeure(s) (${topC1.majeursStr}) et ${topC1.ouvertes} ouverte(s) (taux de clôture ${topC1.tauxClotureStr})${topC1.total >= 3 || topC1.critiques >= 1 ? ', justifiant la programmation prioritaire d\'une visite de recontrôle approfondi' : ''}.`;
        } else {
            tableCommentaries.topZones = `Analyse des centres exposés : aucune concentration anormale par centre n'est relevée sur la période.`;
        }

        // 2l. Diagramme & Tableau Activité des Contrôleurs (%)
        if (an.byControleur.length > 0) {
            const ct1 = an.byControleur[0];
            const ct2 = an.byControleur[1] || null;
            tableCommentaries.controleurs = `Analyse chiffrée de l'activité des contrôleurs (${an.byControleur.length} contrôleur(s) actif(s), moyenne de ${fmtNum1FR(an.total / an.byControleur.length)} alerte(s)/contrôleur) : le contrôleur « ${ct1.controleur} » totalise ${ct1.total} alerte(s), soit ${ct1.partStr} des émissions (${ct1.centresCount} centre(s) couvert(s), ${ct1.suivisStr} de suivis 2ᵉ contrôle et ${ct1.tauxClotureStr} de dossiers clôturés)${ct2 ? `, suivi par « ${ct2.controleur} » avec ${ct2.total} alerte(s) (${ct2.partStr}, ${ct2.centresCount} centre(s) couvert(s), clôture ${ct2.tauxClotureStr})` : ''}. Au global, les opérations de suivi de 2ᵉ contrôle représentent ${fmtNum1FR(an.suivisPct)} % de l'activité totale (${an.suivis}/${an.total}).`;
        } else {
            tableCommentaries.controleurs = `Analyse de l'activité des contrôleurs : aucun contrôleur recensé sur la sélection actuelle.`;
        }

        // 2m. Tableau Alertes Prioritaires Ouvertes & Registre Détaillé (%)
        const listTable = isIndiv ? (model.historiqueCentre || []) : (model.alertesN || []);
        const maxRows = (fInfo && fInfo.maxAlertsInTable) || 60;
        const shownCount = Math.min(maxRows, listTable.length);
        if (isIndiv) {
            const histCrit = listTable.filter((a) => a && a.niveauRisque === 'CRITIQUE').length;
            const histOpen = listTable.filter((a) => a && a.etatAlerte !== 'CLOTUREE').length;
            tableCommentaries.tableauAlertes = `Analyse chiffrée de l'historique multi-années : le tableau recense ${shownCount} alerte(s) antérieure(s) archivée(s) sur le centre ${(model.fiche && model.fiche.centreConcerne) || 'N/A'}, dont ${histCrit} Critique(s) (${fmtPctFR(histCrit, listTable.length)}) et ${histOpen} toujours ouverte(s) (${fmtPctFR(histOpen, listTable.length)}). Cette profondeur historique éclaire le caractère ponctuel ou récurrent de l'écart constaté.`;
        } else {
            tableCommentaries.priorities = `Analyse chiffrée du portefeuille prioritaire ouvert : ${an.openPriorities.length} alerte(s) demeurent ouvertes (${fmtNum1FR(an.ouvertesPct)} % du volume total de ${an.total} alertes), comprenant ${an.nonCloturees} dossier(s) « Non clôturée » (${fmtPctFR(an.nonCloturees, an.openPriorities.length)} du stock ouvert) et ${an.enCours} dossier(s) « En cours » (${fmtPctFR(an.enCours, an.openPriorities.length)} du stock ouvert). Parmi ces dossiers ouverts, ${an.majeursOuverts} sont de criticité majeure Critique ou Élevé (${fmtPctFR(an.majeursOuverts, an.openPriorities.length)} du stock ouvert) et ${an.sansAvisOuvertes} n'ont pas encore reçu d'avis du chef de centre (${fmtPctFR(an.sansAvisOuvertes, an.openPriorities.length)} du stock ouvert).`;
            const openInList = listTable.filter((a) => a && a.etatAlerte !== 'CLOTUREE').length;
            const critInList = listTable.filter((a) => a && a.niveauRisque === 'CRITIQUE').length;
            tableCommentaries.tableauAlertes = `Analyse chiffrée du registre détaillé : ce registre consolide ${shownCount} dossier(s) affiché(s) sur ${listTable.length} recensé(s) (${fmtPctFR(shownCount, listTable.length)} de l'échantillon total) sur ${perN}. Il comporte ${critInList} alerte(s) Critique(s) (${fmtPctFR(critInList, listTable.length)}) et ${openInList} dossier(s) ouvert(s) (${fmtPctFR(openInList, listTable.length)}) contre ${listTable.length - openInList} clôturé(s) (${fmtPctFR(listTable.length - openInList, listTable.length)}), assurant une traçabilité nominative complète pour le pilotage opérationnel.`;
        }

        // 3. CONCLUSION GÉNÉRALE DÉTAILLÉE (3 sous-paragraphes)
        let appreciationGlobale = '';
        if (an.total === 0) {
            appreciationGlobale = `Au terme de l'analyse menée sur « ${perim} » (${perN}), aucune alerte n'est recensée sur la fenêtre retenue (0 anomalie sur ${an.parcRef} centre(s)). Il convient de maintenir la régularité des contrôles préventifs de 1ᵉʳ et 2ᵉ niveaux afin de pérenniser la conformité du réseau.`;
        } else if (an.critiquesOuvertes === 0 && an.clotureesPct >= 75) {
            appreciationGlobale = `Le bilan global sur « ${perim} » (${perN}) témoigne d'une maîtrise satisfaisante : 0 alerte Critique ouverte (0,0 %) et un taux de clôture de ${fmtNum1FR(an.clotureesPct)} % (${an.cloturees}/${an.total} dossiers soldés, supérieur à la norme de 75,0 %). Les efforts doivent se concentrer sur l'apurement des ${an.ouvertesTotal} dossier(s) résiduel(s) (${fmtNum1FR(an.ouvertesPct)} %).`;
        } else if (an.critiquesOuvertes > 0 || an.clotureesPct < 50) {
            appreciationGlobale = `Le bilan global sur « ${perim} » (${perN}) requiert une mobilisation managériale immédiate : ${an.critiquesOuvertes} alerte(s) Critique(s) demeure(nt) ouverte(s) (${fmtNum1FR(an.critiquesOuvertesPct)} % du total), les risques majeurs pèsent ${fmtNum1FR(an.majeursPct)} % (${an.majeurs} dossiers) et le taux de clôture se limite à ${fmtNum1FR(an.clotureesPct)} % (${an.ouvertesTotal} dossiers ouverts soit ${fmtNum1FR(an.ouvertesPct)} %). Une escalade ciblée et un suivi hebdomadaire resserré s'imposent.`;
        } else {
            appreciationGlobale = `Le bilan global sur « ${perim} » (${perN}) traduit un dispositif de contrôle actif mais perfectible : sur ${an.total} alerte(s) touchant ${an.centresImpactes} centre(s) (${fmtNum1FR(an.couvertureParcPct)} % du parc), le taux de clôture atteint ${fmtNum1FR(an.clotureesPct)} % tandis que ${an.ouvertesTotal} dossier(s) (${fmtNum1FR(an.ouvertesPct)} %) restent à régulariser, dont ${an.sansAvisOuvertes} sans avis chef de centre (${fmtNum1FR(an.sansAvisOuvertesPct)} %).`;
        }

        const feuilleRoute = [
            `• Court terme (J+7) : traiter en priorité absolue les ${an.critiquesOuvertes} alerte(s) Critique(s) ouverte(s) (${fmtNum1FR(an.critiquesOuvertesPct)} %) et exiger la saisie des avis sur les ${an.sansAvisOuvertes} dossier(s) ouvert(s) sans réponse entité (objectif : porter le taux de réponse de ${fmtNum1FR(an.tauxAvisPct)} % à 100 %).`,
            `• Moyen terme (J+30) : programmer les missions de 2ᵉ contrôle sur ${topDom1 ? `le processus n°1 « ${topDom1.domaine} » (${topDom1.total} alerte(s), ${topDom1.partStr})` : 'les processus exposés'} et sur ${topC1 ? `le centre « ${topC1.centre} » (${topC1.total} alerte(s), ${topC1.partStr})` : 'les entités en tête du classement'}, afin de franchir le cap de 75,0 % de taux de clôture.`,
            `• Structurant (J+90) : exploiter l'ensemble des graphiques, diagrammes et classements de ce ${mInfo.shortLabel.toLowerCase()} en Comité de Pilotage pour harmoniser les pratiques inter-régions et mesurer la baisse effective de sinistralité lors du prochain comparatif N vs N-1.`
        ].join('\n');

        const gouvernanceConclusion = `Conformément aux standards de gouvernance de Barid Al-Maghrib (Direction Contrôle Générale — Division Contrôle Permanent), l'ensemble des tableaux chiffrés, pourcentages, graphiques, diagrammes et recommandations SMART du présent livrable font l'objet d'un suivi traçable dans Fiche de Contrôle Intelligente (FCI) V2 jusqu'à clôture probante et archivage officiel. Ce document, généré via le Centre de rapports et présentation (Word-PDF-PPT), est authentifié par le Visa de validation humaine ci-après.`;

        const conclusion = {
            titre: 'Conclusion Générale, Arbitrages & Dispositif de Suivi',
            sousParagraphes: [
                { titre: 'Bilan chiffré global et appréciation du niveau de maîtrise des risques', texte: appreciationGlobale },
                { titre: 'Feuille de route prioritaire chiffrée et échéancier (J+7 · J+30 · J+90)', texte: feuilleRoute },
                { titre: 'Gouvernance, suivi de 2ᵉ contrôle et validation humaine', texte: gouvernanceConclusion }
            ]
        };

        return {
            introduction,
            tableCommentaries,
            conclusion,
            introTexteEditable: introduction.sousParagraphes.map((p, i) => `1.${i + 1} ${p.titre} :\n${p.texte}`).join('\n\n'),
            conclusionTexteEditable: conclusion.sousParagraphes.map((p, i) => `• ${p.titre} :\n${p.texte}`).join('\n\n')
        };
    }

    // =========================================================================
    // 4. COMPILATION COMPLÈTE D'UN LIVRABLE
    // =========================================================================

    function compilerLivrable(config) {
        const IA = globalScope.AgentControleurIA;
        if (!IA) throw new Error('AgentControleurIA (agent-controleur-ia.js) doit être chargé avant agent-controleur-livrables.js.');

        const cfg = config || {};
        const type = REPORT_TYPES[cfg.type] ? cfg.type : 'MENSUEL';
        const modeleRapport = REPORT_MODELS[cfg.modeleRapport] ? cfg.modeleRapport : 'CONTROLE_AUDIT';
        const formeRapport = REPORT_FORMS[cfg.formeRapport] ? cfg.formeRapport : 'DETAILLE';
        const modelInfo = REPORT_MODELS[modeleRapport];
        const formInfo = REPORT_FORMS[formeRapport];
        const directionTemplate = cfg.useDirectionTemplate !== false ? (cfg.directionTemplate || getSavedDirectionTemplate()) : null;

        const user = cfg.user || getCurrentUserSafe() || { username: 'utilisateur', fonction: 'Contrôleur Permanent', region: 'SIEGE', role: 'CONTROLEUR' };
        const allAlerts = chargerAlertesDisponibles(cfg.alertes);

        if (type === 'DOSSIER_INDIVIDUEL') {
            const fiche = cfg.fiche || allAlerts[0] || {};
            const dupInfo = IA.detecterDoublonsEtRecurrences(fiche, allAlerts);
            const qualite = IA.controlerQualiteFiche(fiche, allAlerts);
            const suivi = IA.evaluerSuiviDeuxiemeControle(fiche, fiche.avisResponsable);
            const historiqueCentre = allAlerts
                .filter((a) => a && a.centreConcerne === fiche.centreConcerne && a.id !== fiche.id)
                .sort((a, b) => String(b.dateAlerte || '').localeCompare(String(a.dateAlerte || '')))
                .slice(0, 15);

            const titre = cfg.titre || `${modelInfo.shortLabel} · Dossier d'Alerte — ${fiche.centreConcerne || 'Centre'} (${formatDateFR(fiche.dateAlerte)})`;
            const sousTitre = `${fiche.reference || 'Fiche en cours'} · Modèle : ${modelInfo.shortLabel} (${formInfo.shortLabel}) · Criticité : ${RISQUE_LABELS[fiche.niveauRisque] || fiche.niveauRisque || 'N/A'}`;
            const syntheseExecutive = `[${modelInfo.label}] Dossier individuel relatif à l'anomalie « ${fiche.objet || 'Non précisé'} » relevée au centre ${fiche.centreConcerne || 'N/A'} (Région ${fiche.regionConcernee || 'N/A'}) le ${formatDateFR(fiche.dateAlerte)}. Criticité : ${RISQUE_LABELS[fiche.niveauRisque] || fiche.niveauRisque}. Score qualité AC : ${qualite.score}/100. Historique multi-années du centre : ${dupInfo.statsCentre.totalHistorique} autre(s) alerte(s) enregistrée(s) en BDD.`;

            const pointsVigilance = [];
            if (dupInfo.recurrences) pointsVigilance.push(dupInfo.recurrences.message);
            if (dupInfo.doublons.length) pointsVigilance.push(`${dupInfo.doublons.length} doublon(s) potentiel(s) détecté(s) sur l'historique multi-années.`);
            qualite.anomalies.forEach((a) => pointsVigilance.push(`[Qualité ${a.gravite}] ${a.titre} : ${a.detail}`));
            if (!pointsVigilance.length) pointsVigilance.push('Fiche conforme aux standards rédactionnels et de cohérence Barid Al-Maghrib.');

            const recommandations = [
                fiche.recommandation || 'Recommandation à compléter.',
                `Analyse suivi (2e contrôle) — ${suivi.decisionLabel} : ${suivi.noteSuivi}`
            ];

            const indivModel = {
                type, typeInfo: REPORT_TYPES[type],
                modeleRapport, modelInfo,
                formeRapport, formInfo,
                directionTemplate,
                niveau: 'CENTRE',
                region: fiche.regionConcernee || '',
                centre: fiche.centreConcerne || '',
                modePpt: cfg.modePpt || formInfo.defaultPpt || 'FLASH',
                titre, sousTitre,
                perimetreLabel: `Centre ${fiche.centreConcerne || 'N/A'} (Région ${fiche.regionConcernee || 'N/A'})`,
                periodeLabel: `Date d'alerte : ${formatDateFR(fiche.dateAlerte)}`,
                periodePrecedenteLabel: `Historique multi-années (${dupInfo.statsCentre.totalHistorique} alerte(s))`,
                fiche, historiqueCentre, dupInfo, qualite, suivi,
                alertesN: [fiche], alertesN1: historiqueCentre,
                synthese: {
                    kpi: IA.utils.computeKpis([fiche]),
                    comparatif: null,
                    syntheseExecutive,
                    pointsVigilance,
                    prioritesManageriales: recommandations
                },
                sections: Object.assign({}, modelInfo.defaultSections, {
                    graphiques: false, benchmark: false, matrice: false, regions: false, topZones: false, controleurs: false, domaines: false, tableauAlertes: true
                }, cfg.sections || {}),
                validateur: { username: user.username || 'utilisateur', fonction: user.fonction || user.role || 'Contrôleur Permanent', region: user.region || 'SIEGE', dateValidation: '' }
            };
            indivModel.analytics = calculerAnalytiqueComplete(indivModel);
            indivModel.structureDetaillee = construireStructureDetailleeRapport(indivModel);
            return indivModel;
        }

        const periodes = calculerPeriodes(type, cfg);
        const scoped = filtrerParPerimetre(allAlerts, user, cfg);
        const alertesN = Array.isArray(cfg.alertesDirectesN)
            ? cfg.alertesDirectesN.slice()
            : filterByDateRange(scoped.alertes, periodes.startN, periodes.endN);
        const alertesN1 = Array.isArray(cfg.alertesDirectesN1)
            ? cfg.alertesDirectesN1.slice()
            : filterByDateRange(scoped.alertes, periodes.startN1, periodes.endN1);

        const perimetreEffectif = cfg.perimetreLabelOverride || scoped.perimetreLabel;
        const periodeEffective = cfg.periodeLabelOverride || periodes.labelN;
        const periodePrevEffective = cfg.periodePrecedenteLabelOverride || periodes.labelN1;

        const synthese = IA.genererSyntheseMultiNiveaux(alertesN, {
            niveau: scoped.niveau,
            perimetreLabel: perimetreEffectif,
            periodeLabel: periodeEffective,
            periodePrecedenteLabel: periodePrevEffective,
            alertesPrecedentes: alertesN1
        });
        synthese.syntheseExecutive = adapterSyntheseAuModele(synthese, modelInfo, formInfo, perimetreEffectif, periodeEffective, periodePrevEffective);

        const typeInfo = REPORT_TYPES[type];
        const titre = cfg.titre || `${typeInfo.shortLabel} (${modelInfo.shortLabel}) — ${perimetreEffectif}`;
        const sousTitre = `${periodeEffective} · Comparatif vs ${periodePrevEffective} · Forme : ${formInfo.shortLabel}`;

        const fullModel = {
            type, typeInfo,
            modeleRapport, modelInfo,
            formeRapport, formInfo,
            directionTemplate,
            niveau: scoped.niveau,
            region: scoped.region,
            centre: scoped.centre,
            modePpt: cfg.modePpt || formInfo.defaultPpt || 'COMPLET',
            titre, sousTitre,
            perimetreLabel: perimetreEffectif,
            periodeLabel: periodeEffective,
            periodePrecedenteLabel: periodePrevEffective,
            periodes, alertesN, alertesN1, synthese,
            sections: Object.assign({}, modelInfo.defaultSections, cfg.sections || {}),
            validateur: { username: user.username || 'utilisateur', fonction: user.fonction || user.role || 'Contrôleur Permanent', region: user.region || 'SIEGE', dateValidation: '' }
        };
        fullModel.analytics = calculerAnalytiqueComplete(fullModel);
        fullModel.structureDetaillee = construireStructureDetailleeRapport(fullModel);
        return fullModel;
    }

    // =========================================================================
    // 5. GÉNÉRATEUR DE MODÈLES TYPES VIERGES (TRAMES DIRECTION WORD / PDF / PPTX)
    // =========================================================================

    function buildBlankTemplateHtml(modeleId, formeId, forWord) {
        const mInfo = REPORT_MODELS[modeleId] || REPORT_MODELS.CONTROLE_AUDIT;
        const fInfo = REPORT_FORMS[formeId] || REPORT_FORMS.DETAILLE;
        const sectionsHtml = mInfo.trameSections.map((secTitle) => `
            <div class="doc-section">
                <h2>${escapeHtml(secTitle)}</h2>
                <div class="placeholder-box">
                    [Saisissez ici le contenu correspondant à cette rubrique selon les directives de la Direction Contrôle Générale — ou laissez Agent Contrôleur IA (AC) le pré-remplir automatiquement depuis vos données GA V2.]
                </div>
            </div>`).join('');

        const wordXmlHead = forWord
            ? `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`
            : `<html lang="fr">`;

        return `<!DOCTYPE html>
${wordXmlHead}
<head>
<meta charset="UTF-8">
<title>Modèle Type — ${escapeHtml(mInfo.shortLabel)} (${escapeHtml(fInfo.shortLabel)})</title>
<style>
    @page { size: A4 portrait; margin: 16mm 14mm; }
    body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; color: #1E293B; font-size: 10.5pt; line-height: 1.45; margin: 0; padding: ${forWord ? '0' : '18px'}; background: #FFFFFF; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .doc-banner { background: #1B365D; color: #FFFFFF; padding: 16px 20px; border-bottom: 4px solid #D4A017; margin-bottom: 16px; }
    .doc-org { font-size: 8.5pt; font-weight: 700; color: #F6E05E; text-transform: uppercase; margin-bottom: 4px; }
    .doc-title { font-size: 16pt; font-weight: 800; margin: 2px 0; }
    .doc-sub { font-size: 9.8pt; color: #E2E8F0; }
    .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 9.5pt; }
    .meta-table td, .meta-table th { border: 1px solid #CBD5E1; padding: 6px 8px; }
    .meta-table th { background: #F1F5F9; color: #1B365D; width: 25%; text-align: left; }
    h2 { font-size: 12pt; color: #1B365D; border-bottom: 2px solid #D4A017; padding-bottom: 3px; margin: 14px 0 8px; }
    .placeholder-box { border: 1.5px dashed #94A3B8; background: #F8FAFC; padding: 12px 14px; color: #475569; min-height: 55px; }
    .visa-box { margin-top: 20px; border: 2px solid #1B365D; background: #FFFBEB; padding: 10px 12px; }
</style>
</head>
<body>
    <div class="doc-banner">
        <div class="doc-org">BARID AL-MAGHRIB — DIRECTION CONTRÔLE GÉNÉRALE — DIVISION CONTRÔLE PERMANENT</div>
        <div class="doc-title">MODÈLE TYPE OFFICIEL : RAPPORT ${escapeHtml(mInfo.shortLabel.toUpperCase())}</div>
        <div class="doc-sub">Forme : ${escapeHtml(fInfo.label)} · Objectif : ${escapeHtml(mInfo.objectif)}</div>
    </div>
    <table class="meta-table">
        <tr><th>Entité / Périmètre</th><td>[Centre / Direction Régionale / National]</td><th>Période analysée</th><td>[Du JJ/MM/AAAA au JJ/MM/AAAA]</td></tr>
        <tr><th>Contrôleur / Rédacteur</th><td>[Nom &amp; Fonction]</td><th>Période comparée (N-1)</th><td>[Période N-1]</td></tr>
    </table>
    ${sectionsHtml}
    <div class="visa-box">
        <strong>VISA &amp; VALIDATION HIÉRARCHIQUE :</strong><br>
        Rédigé par : ______________________ &nbsp;|&nbsp; Validé par : ______________________ &nbsp;|&nbsp; Date : ____ / ____ / 2026
    </div>
</body>
</html>`;
    }

    async function telechargerModeleType(format, modeleId, formeId) {
        const mInfo = REPORT_MODELS[modeleId] || REPORT_MODELS.CONTROLE_AUDIT;
        const fInfo = REPORT_FORMS[formeId] || REPORT_FORMS.DETAILLE;
        const baseName = sanitizeFilename(`Modele_Type_${mInfo.shortLabel}_${fInfo.shortLabel}_Barid`);

        if (format === 'WORD') {
            const html = '\ufeff' + buildBlankTemplateHtml(modeleId, formeId, true);
            const blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${baseName}.doc`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
            return { success: true, filename: a.download };
        }

        if (format === 'PDF') {
            const html = buildBlankTemplateHtml(modeleId, formeId, false);
            const win = globalScope.open('', '_blank', 'width=940,height=760');
            if (!win) return { success: false, message: "Autorisez les pop-ups pour ouvrir le modèle PDF." };
            win.document.open(); win.document.write(html); win.document.close(); win.focus();
            setTimeout(() => { try { win.print(); } catch (e) {} }, 400);
            return { success: true };
        }

        if (format === 'PPTX') {
            const PptxGenJS = await ensurePptxGenJS();
            const pptx = new PptxGenJS();
            pptx.layout = 'LAYOUT_16x9';
            pptx.company = 'Barid Al-Maghrib — Direction Contrôle Générale';
            pptx.title = `Modèle Type — ${mInfo.shortLabel}`;
            const NAVY = '1B365D';
            const GOLD = 'D4A017';

            const s1 = pptx.addSlide();
            s1.background = { color: NAVY };
            s1.addShape(pptx.ShapeType.rect, { x: 0, y: 4.95, w: 10, h: 0.12, fill: { color: GOLD } });
            s1.addText('BARID AL-MAGHRIB — DIRECTION CONTRÔLE GÉNÉRALE\nMODÈLE TYPE DE PRÉSENTATION', { x: 0.6, y: 0.6, w: 8.8, h: 0.7, fontSize: 12, bold: true, color: 'F6E05E' });
            s1.addText(`RAPPORT ${mInfo.shortLabel.toUpperCase()}`, { x: 0.6, y: 1.7, w: 8.8, h: 1.0, fontSize: 28, bold: true, color: 'FFFFFF' });
            s1.addText(`${fInfo.label}\n${mInfo.objectif}`, { x: 0.6, y: 2.9, w: 8.8, h: 1.1, fontSize: 13, color: 'E2E8F0' });

            mInfo.trameSections.forEach((secTitle) => {
                const sl = pptx.addSlide();
                sl.background = { color: 'FFFFFF' };
                sl.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.78, fill: { color: NAVY } });
                sl.addShape(pptx.ShapeType.rect, { x: 0, y: 0.78, w: 10, h: 0.06, fill: { color: GOLD } });
                sl.addText(secTitle, { x: 0.4, y: 0.16, w: 8.2, h: 0.45, fontSize: 16, bold: true, color: 'FFFFFF' });
                sl.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.15, w: 9.0, h: 3.8, fill: { color: 'F8FAFC' }, line: { color: '94A3B8', pt: 1, dashType: 'dash' } });
                sl.addText('[Zone modifiable — Saisissez vos indicateurs, analyses et graphiques selon le modèle de la Direction]', { x: 0.8, y: 2.4, w: 8.4, h: 1.0, fontSize: 13, color: '475569', align: 'center' });
            });

            const filename = `${baseName}.pptx`;
            await pptx.writeFile({ fileName: filename });
            return { success: true, filename };
        }
        return { success: false, message: 'Format non supporté' };
    }

    // =========================================================================
    // 6. RENDU HTML INSTITUTIONNEL (WORD .doc & PDF A4) + INTÉGRATION MODÈLE DIRECTION
    // =========================================================================

    function parseStructuredParagraphs(editableText, fallbackSubParas, prefixBase) {
        const fallback = Array.isArray(fallbackSubParas) ? fallbackSubParas : [];
        const raw = String(editableText || '').trim();
        if (!raw) return fallback;
        const blocks = raw.split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean);
        if (!blocks.length) return fallback;
        return blocks.map((blk, idx) => {
            const lines = blk.split(/\r?\n/);
            const first = lines[0].trim();
            if (lines.length > 1 && /:\s*$/.test(first) && first.length <= 120) {
                const cleanTitle = first.replace(/^(?:\d+\.\d+\s*|[•\-–]\s*)/, '').replace(/:\s*$/, '').trim();
                return {
                    titre: cleanTitle || (fallback[idx] ? fallback[idx].titre : `${prefixBase}.${idx + 1} Sous-paragraphe`),
                    texte: lines.slice(1).join('\n').trim()
                };
            }
            return {
                titre: fallback[idx] ? fallback[idx].titre : `Sous-section ${idx + 1}`,
                texte: blk
            };
        });
    }

    function toRoman(num) {
        const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
        return romans[num - 1] || String(num);
    }

    function utf8ToBase64Safe(str) {
        if (typeof Buffer !== 'undefined') {
            return Buffer.from(String(str || ''), 'utf8').toString('base64');
        }
        const bytes = new TextEncoder().encode(String(str || ''));
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    }

    function wrapBase64Lines(b64) {
        return String(b64 || '').replace(/(.{76})/g, '$1\r\n').trim();
    }

    // Générateur Canvas 2D hors-écran haute définition (6 types de graphiques & diagrammes avec effectifs et %)
    function genererImagesGraphiquesCanvas(an) {
        const out = {};
        if (!an || typeof document === 'undefined' || typeof document.createElement !== 'function') return out;
        const probe = document.createElement('canvas');
        if (!probe || typeof probe.getContext !== 'function') return out;
        const probeCtx = probe.getContext('2d');
        if (!probeCtx || typeof probe.toDataURL !== 'function') return out;

        const FONT = 'Calibri, "Segoe UI", Arial, sans-serif';
        const makeCanvas = (w, h, titleText, subText) => {
            const cv = document.createElement('canvas');
            cv.width = w;
            cv.height = h;
            const ctx = cv.getContext('2d');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 2;
            ctx.strokeRect(1, 1, w - 2, h - 2);
            // Bandeau titre du graphique
            ctx.fillStyle = '#082567';
            ctx.fillRect(2, 2, w - 4, 46);
            ctx.fillStyle = '#FFD60A';
            ctx.fillRect(2, 48, w - 4, 4);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `bold 18px ${FONT}`;
            ctx.textAlign = 'left';
            ctx.fillText(titleText, 16, 26);
            ctx.fillStyle = '#E2E8F0';
            ctx.font = `13px ${FONT}`;
            ctx.fillText(subText || '', 16, 43);
            return { cv, ctx };
        };

        const savePart = (key, cv) => {
            try {
                const dataUrl = cv.toDataURL('image/png');
                const idx = dataUrl.indexOf('base64,');
                if (idx > 0) {
                    out[key] = {
                        dataUrl,
                        b64: wrapBase64Lines(dataUrl.slice(idx + 7)),
                        contentType: 'image/png',
                        contentLocation: `file:///C:/ga-v2-rapport/chart_${key}.png`
                    };
                }
            } catch (e) {}
        };

        // 1. DIAGRAMME DES 4 JAUGES ANALYTIQUES (%)
        {
            const { cv, ctx } = makeCanvas(940, 330, 'Diagramme des 4 Jauges Analytiques de Pilotage (%)', `Portefeuille analysé : ${an.total} alerte(s) · Parc de référence : ${an.parcRef} centre(s)`);
            an.jauges.forEach((jg, idx) => {
                const y = 70 + idx * 62;
                ctx.fillStyle = '#0F172A';
                ctx.font = `bold 15px ${FONT}`;
                ctx.textAlign = 'left';
                ctx.fillText(jg.label, 22, y + 14);
                ctx.fillStyle = '#475569';
                ctx.font = `12.5px ${FONT}`;
                ctx.fillText(jg.detail, 22, y + 32);

                // Piste de jauge
                const barX = 430, barY = y + 6, barW = 380, barH = 24;
                ctx.fillStyle = '#E2E8F0';
                ctx.fillRect(barX, barY, barW, barH);
                const fillW = Math.max(0, Math.min(barW, Math.round((jg.pct / 100) * barW)));
                ctx.fillStyle = jg.hex;
                if (fillW > 0) ctx.fillRect(barX, barY, fillW, barH);
                ctx.strokeStyle = '#94A3B8';
                ctx.lineWidth = 1;
                ctx.strokeRect(barX, barY, barW, barH);

                if (jg.id === 'cloture') {
                    const targetX = barX + Math.round(0.75 * barW);
                    ctx.strokeStyle = '#082567';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(targetX, barY - 4);
                    ctx.lineTo(targetX, barY + barH + 4);
                    ctx.stroke();
                }

                // Badge %
                ctx.fillStyle = jg.hex;
                ctx.font = `bold 18px ${FONT}`;
                ctx.textAlign = 'right';
                ctx.fillText(jg.pctStr, 915, y + 24);
            });
            savePart('jauges', cv);
        }

        // 2. DOUBLE DIAGRAMME CIRCULAIRE EN ANNEAU : ÉTAT (%) & NIVEAU DE RISQUE (%)
        {
            const { cv, ctx } = makeCanvas(940, 390, "Diagrammes Circulaires (Anneaux) — Répartition par État (%) & Niveau de Risque (%)", `Effectifs exacts et poids relatifs (%) sur ${an.total} alerte(s)`);
            const drawDoughnut = (cx, cy, rOut, rIn, slices, heading) => {
                ctx.fillStyle = '#082567';
                ctx.font = `bold 16px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.fillText(heading, cx, 78);

                const sum = slices.reduce((acc, s) => acc + s.count, 0);
                if (sum <= 0) {
                    ctx.strokeStyle = '#CBD5E1';
                    ctx.lineWidth = rOut - rIn;
                    ctx.beginPath();
                    ctx.arc(cx, cy, (rOut + rIn) / 2, 0, Math.PI * 2);
                    ctx.stroke();
                } else {
                    let startA = -Math.PI / 2;
                    slices.forEach((sl) => {
                        if (sl.count <= 0) return;
                        const sweep = (sl.count / sum) * Math.PI * 2;
                        ctx.beginPath();
                        ctx.arc(cx, cy, rOut, startA, startA + sweep);
                        ctx.arc(cx, cy, rIn, startA + sweep, startA, true);
                        ctx.closePath();
                        ctx.fillStyle = sl.hex;
                        ctx.fill();
                        ctx.strokeStyle = '#FFFFFF';
                        ctx.lineWidth = 2;
                        ctx.stroke();

                        if (sl.pct >= 7) {
                            const midA = startA + sweep / 2;
                            const rm = (rOut + rIn) / 2;
                            ctx.fillStyle = '#FFFFFF';
                            ctx.font = `bold 12px ${FONT}`;
                            ctx.textAlign = 'center';
                            ctx.fillText(`${Math.round(sl.pct)}%`, cx + Math.cos(midA) * rm, cy + Math.sin(midA) * rm + 4);
                        }
                        startA += sweep;
                    });
                }

                // Total au centre de l'anneau
                ctx.fillStyle = '#082567';
                ctx.font = `bold 22px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.fillText(String(sum), cx, cy + 2);
                ctx.fillStyle = '#475569';
                ctx.font = `11.5px ${FONT}`;
                ctx.fillText('100,0 %', cx, cy + 18);

                // Légende chiffrée + %
                slices.forEach((sl, idx) => {
                    const lx = cx + rOut + 24;
                    const ly = cy - 48 + idx * 32;
                    ctx.fillStyle = sl.hex;
                    ctx.fillRect(lx, ly - 11, 14, 14);
                    ctx.fillStyle = '#0F172A';
                    ctx.font = `bold 13.5px ${FONT}`;
                    ctx.textAlign = 'left';
                    ctx.fillText(`${sl.label} : ${sl.fullLabel}`, lx + 20, ly + 1);
                });
            };

            drawDoughnut(145, 225, 88, 46, an.chartEtat, "1. État d'avancement (%)");
            ctx.strokeStyle = '#E2E8F0';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(468, 65);
            ctx.lineTo(468, 372);
            ctx.stroke();
            drawDoughnut(605, 225, 88, 46, an.chartRisque, '2. Niveau de risque (%)');
            savePart('anneaux', cv);
        }

        // 3. GRAPHIQUE À BARRES EMPILÉES : COMPARATIF TERRITORIAL PAR ÉTAT (%)
        if (an.chartGeo.items.length > 0) {
            const items = an.chartGeo.items.slice(0, 10);
            const { cv, ctx } = makeCanvas(940, 410, `Graphique à Barres Empilées — ${an.chartGeo.title}`, 'Empilement : Non clôturée (Rouge) · En cours (Jaune) · Clôturée (Vert) + Part (%)');
            // Légende en haut
            const leg = [
                { lbl: 'Non clôturée', hex: '#DC2626' },
                { lbl: 'En cours', hex: '#EAB308' },
                { lbl: 'Clôturée', hex: '#16A34A' }
            ];
            leg.forEach((lg, i) => {
                const lx = 540 + i * 130;
                ctx.fillStyle = lg.hex;
                ctx.fillRect(lx, 62, 13, 13);
                ctx.fillStyle = '#1E293B';
                ctx.font = `bold 12.5px ${FONT}`;
                ctx.textAlign = 'left';
                ctx.fillText(lg.lbl, lx + 18, 73);
            });

            const plotX = 60, plotY = 96, plotW = 850, plotH = 235;
            const maxVal = Math.max(1, ...items.map((x) => x.total));
            for (let g = 0; g <= 4; g++) {
                const gy = plotY + plotH - (g / 4) * plotH;
                ctx.strokeStyle = '#E2E8F0';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(plotX, gy);
                ctx.lineTo(plotX + plotW, gy);
                ctx.stroke();
                ctx.fillStyle = '#64748B';
                ctx.font = `11.5px ${FONT}`;
                ctx.textAlign = 'right';
                ctx.fillText(String(Math.round((g / 4) * maxVal)), plotX - 8, gy + 4);
            }

            const slotW = plotW / items.length;
            const barW = Math.min(54, Math.max(22, slotW * 0.56));
            items.forEach((it, idx) => {
                const bx = plotX + idx * slotW + (slotW - barW) / 2;
                let curBottom = plotY + plotH;
                const segs = [
                    { v: it.nonClot, hex: '#DC2626' },
                    { v: it.encours, hex: '#EAB308' },
                    { v: it.clot, hex: '#16A34A' }
                ];
                segs.forEach((sg) => {
                    if (sg.v <= 0) return;
                    const sh = (sg.v / maxVal) * plotH;
                    ctx.fillStyle = sg.hex;
                    ctx.fillRect(bx, curBottom - sh, barW, sh);
                    curBottom -= sh;
                });
                ctx.fillStyle = '#082567';
                ctx.font = `bold 11.5px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.fillText(`${it.total} (${fmtNum1FR(it.partPct)}%)`, bx + barW / 2, curBottom - 6);

                ctx.fillStyle = '#1E293B';
                ctx.font = `bold 11.5px ${FONT}`;
                const shortLbl = String(it.label || '').slice(0, 13);
                ctx.fillText(shortLbl, bx + barW / 2, plotY + plotH + 18);
                ctx.fillStyle = '#166534';
                ctx.font = `10.5px ${FONT}`;
                ctx.fillText(`Clôt. ${it.tauxClotureStr}`, bx + barW / 2, plotY + plotH + 34);
            });
            savePart('geo', cv);
        }

        // 4. GRAPHIQUE COMBINÉ HISTOGRAMME + COURBES : ÉVOLUTION CHRONOLOGIQUE (%)
        if (an.timeline.buckets.length > 0) {
            const bks = an.timeline.buckets.slice(-14);
            const { cv, ctx } = makeCanvas(940, 400, `Graphique Combiné (Histogramme + Courbes) — ${an.timeline.title}`, 'Barres bleues : Total émis · Courbe verte : Clôturées · Courbe rouge pointillée : Risques majeurs (Crit.+Élev.)');
            const plotX = 60, plotY = 92, plotW = 850, plotH = 235;
            const maxVal = Math.max(1, ...bks.map((b) => b.total));

            for (let g = 0; g <= 4; g++) {
                const gy = plotY + plotH - (g / 4) * plotH;
                ctx.strokeStyle = '#E2E8F0';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(plotX, gy);
                ctx.lineTo(plotX + plotW, gy);
                ctx.stroke();
                ctx.fillStyle = '#64748B';
                ctx.font = `11.5px ${FONT}`;
                ctx.textAlign = 'right';
                ctx.fillText(String(Math.round((g / 4) * maxVal)), plotX - 8, gy + 4);
            }

            const slotW = plotW / bks.length;
            const barW = Math.min(44, Math.max(16, slotW * 0.48));
            const clotPts = [];
            const majPts = [];

            bks.forEach((b, idx) => {
                const cx = plotX + idx * slotW + slotW / 2;
                const bh = (b.total / maxVal) * plotH;
                ctx.fillStyle = 'rgba(13, 59, 142, 0.78)';
                ctx.fillRect(cx - barW / 2, plotY + plotH - bh, barW, bh);

                ctx.fillStyle = '#082567';
                ctx.font = `bold 11px ${FONT}`;
                ctx.textAlign = 'center';
                ctx.fillText(`${b.total} (${fmtNum1FR(b.partPct)}%)`, cx, plotY + plotH - bh - 6);

                ctx.fillStyle = '#1E293B';
                ctx.font = `11px ${FONT}`;
                ctx.fillText(b.label, cx, plotY + plotH + 18);

                clotPts.push({ x: cx, y: plotY + plotH - (b.clot / maxVal) * plotH });
                majPts.push({ x: cx, y: plotY + plotH - (b.majeurs / maxVal) * plotH });
            });

            // Courbe verte Clôturées
            ctx.strokeStyle = '#16A34A';
            ctx.lineWidth = 3;
            ctx.setLineDash([]);
            ctx.beginPath();
            clotPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
            clotPts.forEach((p) => {
                ctx.fillStyle = '#16A34A';
                ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
            });

            // Courbe rouge pointillée Risques majeurs
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 2.6;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            majPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
            ctx.setLineDash([]);
            majPts.forEach((p) => {
                ctx.fillStyle = '#DC2626';
                ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2); ctx.fill();
            });
            savePart('timeline', cv);
        }

        // 5. DIAGRAMME HORIZONTAL PARETO : PROCESSUS MÉTIERS (%)
        if (an.byDomaine.length > 0) {
            const doms = an.byDomaine.slice(0, 7);
            const h = Math.max(260, 95 + doms.length * 42);
            const { cv, ctx } = makeCanvas(940, h, 'Diagramme Horizontal & Pareto (%) — Causes Racines par Processus Métier', 'Poids individuel (%) de chaque processus et pourcentage cumulé de Pareto (%)');
            const maxDom = Math.max(1, doms[0].total);
            doms.forEach((d, idx) => {
                const y = 72 + idx * 40;
                ctx.fillStyle = '#0F172A';
                ctx.font = `bold 13px ${FONT}`;
                ctx.textAlign = 'left';
                ctx.fillText(`#${idx + 1} ${String(d.domaine).slice(0, 34)}`, 18, y + 18);

                const barX = 320, barW = 410, barH = 22;
                ctx.fillStyle = '#E2E8F0';
                ctx.fillRect(barX, y + 2, barW, barH);
                const wFill = Math.max(4, Math.round((d.total / maxDom) * barW));
                ctx.fillStyle = idx === 0 ? '#082567' : (idx === 1 ? '#1D4ED8' : '#3B82F6');
                ctx.fillRect(barX, y + 2, wFill, barH);

                ctx.fillStyle = '#082567';
                ctx.font = `bold 13px ${FONT}`;
                ctx.fillText(`${d.total} (${d.partStr}) · Cumul ${d.cumulStr}`, barX + barW + 14, y + 18);
            });
            savePart('domaines', cv);
        }

        // 6. DIAGRAMME HORIZONTAL EMPILÉ : ACTIVITÉ DES CONTRÔLEURS (%)
        if (an.byControleur.length > 0) {
            const ctrls = an.byControleur.slice(0, 8);
            const h = Math.max(260, 95 + ctrls.length * 40);
            const { cv, ctx } = makeCanvas(940, h, 'Diagramme Horizontal Empilé — Activité & Taux de Clôture (%) par Contrôleur', 'Empilement par contrôleur : Clôturée (Vert) · En cours (Jaune) · Non clôturée (Rouge)');
            const maxCt = Math.max(1, ctrls[0].total);
            ctrls.forEach((ct, idx) => {
                const y = 72 + idx * 38;
                ctx.fillStyle = '#0F172A';
                ctx.font = `bold 13px ${FONT}`;
                ctx.textAlign = 'left';
                ctx.fillText(`#${idx + 1} ${String(ct.controleur).slice(0, 28)}`, 18, y + 17);

                const barX = 275, barW = 415, barH = 20;
                ctx.fillStyle = '#F1F5F9';
                ctx.fillRect(barX, y + 2, barW, barH);
                let curX = barX;
                [
                    { v: ct.clot, hex: '#16A34A' },
                    { v: ct.encours, hex: '#EAB308' },
                    { v: ct.nonClot, hex: '#DC2626' }
                ].forEach((sg) => {
                    if (sg.v <= 0) return;
                    const sw = (sg.v / maxCt) * barW;
                    ctx.fillStyle = sg.hex;
                    ctx.fillRect(curX, y + 2, sw, barH);
                    curX += sw;
                });

                ctx.fillStyle = '#082567';
                ctx.font = `bold 12.5px ${FONT}`;
                ctx.fillText(`${ct.total} (${ct.partStr}) · Clôt. ${ct.tauxClotureStr}`, barX + barW + 14, y + 17);
            });
            savePart('controleurs', cv);
        }

        return out;
    }

    function buildInstitutionalHtml(model, forWord, chartImages) {
        if (!model.analytics) {
            model.analytics = calculerAnalytiqueComplete(model);
        }
        if (!model.structureDetaillee) {
            model.structureDetaillee = construireStructureDetailleeRapport(model);
        }
        const an = model.analytics;
        const st = model.structureDetaillee;
        const tc = st.tableCommentaries || {};
        const s = model.synthese;
        const k = s.kpi;
        const c = s.comparatif;
        const sec = model.sections || {};
        const v = model.validateur;
        const imgs = chartImages || {};
        const IA = globalScope.AgentControleurIA;
        const entite = (model.directionTemplate && model.directionTemplate.entete)
            || (IA && IA.IDENTITY.entite)
            || 'Barid Al-Maghrib — Direction Contrôle Générale — Division Contrôle Permanent';

        const introParas = parseStructuredParagraphs(
            model.customIntroText,
            st.introduction && st.introduction.sousParagraphes,
            '1'
        );
        const conclParas = parseStructuredParagraphs(
            model.customConclusionText,
            st.conclusion && st.conclusion.sousParagraphes,
            'C'
        );

        const chartImgTag = (key, altText) => {
            const part = imgs[key];
            if (!part) return '';
            const src = forWord ? part.contentLocation : part.dataUrl;
            return `<div class="chart-img-wrap"><img src="${escapeHtml(src)}" alt="${escapeHtml(altText)}" width="655" style="width:100%;max-width:655px;height:auto;border:1px solid #CBD5E1;display:block;margin:6px auto;"></div>`;
        };

        const htmlPctBar = (pct, hexColor) => {
            const w = Math.max(0, Math.min(100, Math.round(Number(pct || 0))));
            const rem = 100 - w;
            return `<table cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;height:10px;background:#E2E8F0;border:1px solid #CBD5E1;"><tr>` +
                (w > 0 ? `<td style="width:${w}%;background:${hexColor};height:10px;padding:0;border:none;font-size:1pt;line-height:1pt;">&nbsp;</td>` : '') +
                (rem > 0 ? `<td style="width:${rem}%;background:#E2E8F0;height:10px;padding:0;border:none;font-size:1pt;line-height:1pt;">&nbsp;</td>` : '') +
                `</tr></table>`;
        };

        const htmlStackedBar = (nonClot, encours, clot, tot) => {
            const d = Math.max(1, tot);
            const pNc = Math.round((nonClot / d) * 100);
            const pEc = Math.round((encours / d) * 100);
            const pCl = Math.max(0, 100 - pNc - pEc);
            return `<table cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;height:11px;background:#E2E8F0;border:1px solid #CBD5E1;"><tr>` +
                (pNc > 0 ? `<td style="width:${pNc}%;background:#DC2626;height:11px;padding:0;border:none;font-size:1pt;">&nbsp;</td>` : '') +
                (pEc > 0 ? `<td style="width:${pEc}%;background:#EAB308;height:11px;padding:0;border:none;font-size:1pt;">&nbsp;</td>` : '') +
                (pCl > 0 ? `<td style="width:${pCl}%;background:#16A34A;height:11px;padding:0;border:none;font-size:1pt;">&nbsp;</td>` : '') +
                `</tr></table>`;
        };

        const kpiRow = (label, valN, pctN, valN1, deltaStr) => `
            <tr>
                <td style="font-weight:700;color:#1B365D;">${escapeHtml(label)}</td>
                <td style="text-align:center;font-weight:800;font-size:11pt;color:#0F2744;">${escapeHtml(valN)}</td>
                <td style="text-align:center;font-weight:700;color:#0D3B8E;">${escapeHtml(pctN)}</td>
                <td style="text-align:center;color:#475569;">${escapeHtml(valN1)}</td>
                <td style="text-align:center;font-weight:700;color:#1B365D;">${escapeHtml(deltaStr)}</td>
            </tr>`;

        const renderTableAnalysis = (subNum, title, commentary) => `
            <h3 class="sub-heading">${escapeHtml(subNum)} ${escapeHtml(title)}</h3>
            <div class="table-analysis-box">
                <div class="table-analysis-label">📌 Analyse chiffrée et interprétation détaillée (%) :</div>
                <p style="margin:4px 0 0 0;text-align:justify;">${escapeHtml(commentary || '').replace(/\n/g, '<br>')}</p>
            </div>`;

        let chapIdx = 0;
        const nextChap = () => { chapIdx += 1; return { n: chapIdx, r: toRoman(chapIdx) }; };

        let bodySections = '';

        // Si un modèle officiel de la Direction a été importé, afficher sa référence & structure
        if (model.directionTemplate) {
            const tplSections = (model.directionTemplate.sections || []).map((stItem) => `<li>${escapeHtml(stItem)}</li>`).join('');
            bodySections += `
            <div class="doc-section" style="background:#EFF6FF;border:1.5px solid #93C5FD;padding:10px 14px;border-radius:6px;">
                <strong style="color:#1B365D;">Trame officielle de la Direction appliquée :</strong> ${escapeHtml(model.directionTemplate.nom)}
                ${tplSections ? `<ul style="margin:5px 0 0 18px;font-size:9pt;">${tplSections}</ul>` : ''}
            </div>`;
        }

        // CHAPITRE I : INTRODUCTION GÉNÉRALE DÉTAILLÉE (AVEC SOUS-PARAGRAPHES)
        const cIntro = nextChap();
        bodySections += `
            <div class="doc-section">
                <h2>${cIntro.r}. Introduction Générale &amp; Cadrage Méthodologique</h2>
                ${introParas.map((p, idx) => `
                    <div class="sub-para-block">
                        <h3 class="sub-heading">${cIntro.n}.${idx + 1}. ${escapeHtml(p.titre)}</h3>
                        <p class="para-text">${escapeHtml(p.texte).replace(/\n/g, '<br>')}</p>
                    </div>
                `).join('')}
            </div>`;

        // CHAPITRE II : SYNTHÈSE EXÉCUTIVE DÉCISIONNELLE & DIAGRAMME DES 4 JAUGES ANALYTIQUES (%)
        const cSynth = nextChap();
        const jaugesTableRows = an.jauges.map((jg) => `
            <tr>
                <td><strong>${escapeHtml(jg.label)}</strong><div style="font-size:8.3pt;color:#475569;">${escapeHtml(jg.detail)}</div></td>
                <td style="width:36%;vertical-align:middle;">${htmlPctBar(jg.pct, jg.hex)}</td>
                <td style="width:16%;text-align:center;font-weight:800;font-size:11pt;color:${jg.hex};">${escapeHtml(jg.pctStr)}</td>
            </tr>`).join('');
        bodySections += `
            <div class="doc-section">
                <h2>${cSynth.r}. Synthèse Exécutive Décisionnelle &amp; Jauges Analytiques (%) — ${escapeHtml(model.modelInfo ? model.modelInfo.shortLabel : 'Contrôle Permanent')}</h2>
                <h3 class="sub-heading">${cSynth.n}.1. Diagnostic exécutif consolidé</h3>
                <div class="exec-box">${escapeHtml(s.syntheseExecutive).replace(/\n/g, '<br>')}</div>
                <h3 class="sub-heading">${cSynth.n}.2. Bandeau des 5 compteurs KPI &amp; Diagramme des 4 jauges analytiques (%)</h3>
                <table class="doc-table" style="margin-bottom:8px;">
                    <thead>
                        <tr>
                            <th style="text-align:center;">Total alertes</th>
                            <th style="text-align:center;background:#166534;">Clôturées (%)</th>
                            <th style="text-align:center;background:#B45309;">En cours (%)</th>
                            <th style="text-align:center;background:#991B1B;">Non clôturées (%)</th>
                            <th style="text-align:center;background:#1D4ED8;">Suivis 2ᵉ contrôle (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style="text-align:center;font-weight:800;font-size:11pt;">${an.total} (100,0 %)</td>
                            <td style="text-align:center;font-weight:700;color:#166534;">${an.cloturees} (${fmtNum1FR(an.clotureesPct)} %)</td>
                            <td style="text-align:center;font-weight:700;color:#B45309;">${an.enCours} (${fmtNum1FR(an.enCoursPct)} %)</td>
                            <td style="text-align:center;font-weight:700;color:#991B1B;">${an.nonCloturees} (${fmtNum1FR(an.nonClotureesPct)} %)</td>
                            <td style="text-align:center;font-weight:700;color:#1D4ED8;">${an.suivis} (${fmtNum1FR(an.suivisPct)} %)</td>
                        </tr>
                    </tbody>
                </table>
                ${chartImgTag('jauges', 'Diagramme des 4 Jauges Analytiques de Pilotage (%)')}
                <table class="doc-table">${jaugesTableRows}</table>
                ${renderTableAnalysis(`${cSynth.n}.3.`, 'Analyse chiffrée et lecture en pourcentages (%) des 4 jauges de performance', tc.jauges)}
            </div>`;

        // CHAPITRE III : DOSSIER INDIVIDUEL OU INDICATEURS CLÉS N vs N-1 (+ PARAGRAPHE CHIFFRÉ & %)
        if (model.type === 'DOSSIER_INDIVIDUEL' && model.fiche) {
            const f = model.fiche;
            const cFiche = nextChap();
            bodySections += `
            <div class="doc-section">
                <h2>${cFiche.r}. Instruction Détaillée de la Fiche d'Alerte</h2>
                <h3 class="sub-heading">${cFiche.n}.1. Tableau récapitulatif des 11 rubriques de l'alerte</h3>
                <table class="doc-table">
                    <tr><th style="width:28%;">Référence / Date</th><td>${escapeHtml(f.reference || 'En cours')} — ${escapeHtml(formatDateFR(f.dateAlerte))}</td></tr>
                    <tr><th>Région / Centre</th><td>${escapeHtml(f.regionConcernee || '')} — <strong>${escapeHtml(f.centreConcerne || '')}</strong></td></tr>
                    <tr><th>Contrôleur / État / Risque</th><td>${escapeHtml(f.controleur || '')} · <strong>${escapeHtml(ETAT_LABELS[f.etatAlerte] || f.etatAlerte || '')}</strong> · <strong>${escapeHtml(RISQUE_LABELS[f.niveauRisque] || f.niveauRisque || '')}</strong></td></tr>
                    <tr><th>Objet</th><td><strong>${escapeHtml(f.objet || '')}</strong></td></tr>
                    <tr><th>Constat détaillé</th><td>${escapeHtml(f.description || '').replace(/\n/g, '<br>')}</td></tr>
                    <tr><th>Risque identifié</th><td>${escapeHtml(f.risqueIdentifie || '').replace(/\n/g, '<br>')}</td></tr>
                    <tr><th>Recommandation SMART</th><td>${escapeHtml(f.recommandation || '').replace(/\n/g, '<br>')}</td></tr>
                    <tr><th>Avis du chef de centre (facultatif)</th><td>${escapeHtml(f.avisResponsable || 'Réservé à la saisie du chef de centre (non renseigné).')}</td></tr>
                </table>
                ${renderTableAnalysis(`${cFiche.n}.2.`, 'Commentaire chiffré et lecture analytique de la fiche', tc.ficheDetail)}
            </div>`;
        } else if (sec.kpiComparatif !== false) {
            const prev = c ? c.precedent : null;
            const cKpi = nextChap();
            bodySections += `
            <div class="doc-section">
                <h2>${cKpi.r}. Indicateurs Clés, Répartition (%) &amp; Comparaison Automatique (N vs N-1)</h2>
                <h3 class="sub-heading">${cKpi.n}.1. Tableau comparatif des indicateurs chiffrés et poids relatifs (%) (${escapeHtml(model.periodeLabel)} vs ${escapeHtml(model.periodePrecedenteLabel)})</h3>
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>Indicateur de pilotage</th>
                            <th style="text-align:center;">Effectif N</th>
                            <th style="text-align:center;">Part / Taux (%)</th>
                            <th style="text-align:center;">Réf. N-1</th>
                            <th style="text-align:center;">Évolution N vs N-1</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${kpiRow("Volume total d'alertes", an.total, '100,0 %', prev ? prev.total : '—', c ? c.volume.formatted : '—')}
                        ${kpiRow('Alertes Initiales vs Suivis (2ᵉ contrôle)', `${an.initiales} init. / ${an.suivis} suivis`, `${fmtNum1FR(an.initialesPct)} % / ${fmtNum1FR(an.suivisPct)} %`, prev ? `${prev.suivisCount || 0} suivis` : '—', '—')}
                        ${kpiRow('Alertes Clôturées', an.cloturees, `${fmtNum1FR(an.clotureesPct)} %`, prev ? prev.parEtat.CLOTUREE : '—', c ? c.cloturees.formatted : '—')}
                        ${kpiRow('Alertes En cours', an.enCours, `${fmtNum1FR(an.enCoursPct)} %`, prev ? prev.parEtat.EN_COURS : '—', '—')}
                        ${kpiRow('Alertes Non clôturées', an.nonCloturees, `${fmtNum1FR(an.nonClotureesPct)} %`, prev ? prev.parEtat.NON_CLOTUREE : '—', '—')}
                        ${kpiRow('Risques Majeurs (Critique + Élevé)', an.majeurs, `${fmtNum1FR(an.majeursPct)} %`, prev ? ((prev.parRisque.CRITIQUE || 0) + (prev.parRisque.ELEVE || 0)) : '—', '—')}
                        ${kpiRow('Dont Alertes Critiques (ouvertes)', `${an.parRisque.CRITIQUE} (${an.critiquesOuvertes} ouv.)`, `${fmtPctFR(an.parRisque.CRITIQUE, an.total)}`, prev ? `${prev.parRisque.CRITIQUE} (${prev.critiquesOuvertes} ouv.)` : '—', c ? c.critiques.formatted : '—')}
                        ${kpiRow('Alertes avec Avis responsable / Ouvertes sans avis', `${an.avecAvis} / ${an.sansAvisOuvertes} sans avis`, `${fmtNum1FR(an.tauxAvisPct)} % rép.`, prev ? `${prev.sansAvis} sans avis` : '—', c ? c.sansAvis.formatted : '—')}
                        ${kpiRow(`Centres impactés / Parc de référence (${an.parcRef})`, `${an.centresImpactes} / ${an.parcRef}`, `${fmtNum1FR(an.couvertureParcPct)} %`, prev ? `${prev.centresUniques} (${prev.couvertureParc} %)` : '—', prev ? `${an.centresImpactes - prev.centresUniques >= 0 ? '+' : ''}${an.centresImpactes - prev.centresUniques} centre(s)` : '—')}
                    </tbody>
                </table>
                ${renderTableAnalysis(`${cKpi.n}.2.`, 'Analyse chiffrée et interprétation en pourcentages (%) des écarts N vs N-1', tc.kpiComparatif)}
            </div>`;
        }

        // CHAPITRE IV : POSITIONNEMENT, BENCHMARK COMPARATIF & COUVERTURE TERRITORIALE (%)
        if (sec.benchmark !== false && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cBench = nextChap();
            const bRows = an.benchmarkRows.map((br) => `
                <tr>
                    <td><strong>${escapeHtml(br.indicateur)}</strong></td>
                    <td style="text-align:center;font-weight:800;color:#082567;">${escapeHtml(br.valeur)}</td>
                    <td>${escapeHtml(br.repartition)}</td>
                    <td style="font-weight:700;color:#1E3A8A;">${escapeHtml(br.lecture)}</td>
                </tr>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cBench.r}. Positionnement, Benchmark Comparatif &amp; Couverture Territoriale (%)</h2>
                <h3 class="sub-heading">${cBench.n}.1. Tableau de benchmark multi-niveaux et taux de couverture du réseau</h3>
                <table class="doc-table">
                    <thead><tr><th>Axe de benchmark</th><th style="text-align:center;width:22%;">Ratio &amp; Pourcentage (%)</th><th>Détail comparatif &amp; Répartition</th><th style="width:24%;">Appréciation</th></tr></thead>
                    <tbody>${bRows}</tbody>
                </table>
                ${renderTableAnalysis(`${cBench.n}.2.`, 'Analyse chiffrée du positionnement et de la couverture territoriale (%)', tc.benchmark)}
            </div>`;
        }

        // CHAPITRE V : TOUS LES GRAPHIQUES & DIAGRAMMES DE LA FEUILLE ANALYSE (ANNEAUX ÉTAT/RISQUE, BARRES EMPILÉES, CHRONOLOGIE)
        if (sec.graphiques !== false && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cGr = nextChap();
            const etatRows = an.chartEtat.map((it) => `
                <tr>
                    <td><span style="display:inline-block;width:10px;height:10px;background:${it.hex};margin-right:6px;"></span><strong>${escapeHtml(it.label)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${it.count}</td>
                    <td style="text-align:center;font-weight:700;color:${it.hex};">${escapeHtml(it.pctStr)}</td>
                    <td style="width:36%;">${htmlPctBar(it.pct, it.hex)}</td>
                </tr>`).join('');
            const risqueRows = an.chartRisque.map((it) => `
                <tr>
                    <td><span style="display:inline-block;width:10px;height:10px;background:${it.hex};margin-right:6px;"></span><strong>${escapeHtml(it.label)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${it.count}</td>
                    <td style="text-align:center;font-weight:700;color:${it.hex};">${escapeHtml(it.pctStr)}</td>
                    <td style="width:36%;">${htmlPctBar(it.pct, it.hex)}</td>
                </tr>`).join('');

            const geoBarRows = an.chartGeo.items.map((it) => `
                <tr>
                    <td><strong>${escapeHtml(it.label)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${it.total} (${escapeHtml(it.partStr)})</td>
                    <td style="width:38%;">${htmlStackedBar(it.nonClot, it.encours, it.clot, it.total)}</td>
                    <td style="text-align:center;font-size:8.6pt;">NC:${it.nonClot} · EC:${it.encours} · CL:${it.clot}</td>
                    <td style="text-align:center;font-weight:700;color:#166534;">${escapeHtml(it.tauxClotureStr)}</td>
                </tr>`).join('');

            const timeRows = an.timeline.buckets.slice(-14).map((b) => `
                <tr>
                    <td><strong>${escapeHtml(b.label)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${b.total}</td>
                    <td style="text-align:center;color:#0D3B8E;font-weight:700;">${escapeHtml(b.partStr)}</td>
                    <td style="text-align:center;color:#166534;font-weight:700;">${b.clot} (${escapeHtml(b.tauxClotureStr)})</td>
                    <td style="text-align:center;color:#991B1B;font-weight:700;">${b.majeurs} (${escapeHtml(b.majeursStr)})</td>
                </tr>`).join('');

            bodySections += `
            <div class="doc-section">
                <h2>${cGr.r}. Graphiques &amp; Diagrammes Analytiques (État, Niveau de Risque, Comparatif Territorial &amp; Chronologie)</h2>

                <h3 class="sub-heading">${cGr.n}.1. Diagrammes circulaires en anneau — Répartition par État (%) et par Niveau de risque (%)</h3>
                ${chartImgTag('anneaux', 'Diagrammes Circulaires État et Niveau de Risque (%)')}
                <table style="width:100%;border-collapse:collapse;margin-top:4px;">
                    <tr>
                        <td style="width:49%;vertical-align:top;padding-right:6px;">
                            <table class="doc-table doc-table-compact">
                                <thead><tr><th>État de l'alerte</th><th style="text-align:center;">Nb</th><th style="text-align:center;">Part (%)</th><th>Diagramme (%)</th></tr></thead>
                                <tbody>${etatRows}</tbody>
                            </table>
                        </td>
                        <td style="width:49%;vertical-align:top;padding-left:6px;">
                            <table class="doc-table doc-table-compact">
                                <thead><tr><th>Niveau de risque</th><th style="text-align:center;">Nb</th><th style="text-align:center;">Part (%)</th><th>Diagramme (%)</th></tr></thead>
                                <tbody>${risqueRows}</tbody>
                            </table>
                        </td>
                    </tr>
                </table>
                ${renderTableAnalysis(`${cGr.n}.2.`, 'Analyse chiffrée et en pourcentages (%) des 2 diagrammes circulaires', tc.chartEtatRisque)}

                ${an.chartGeo.items.length > 0 ? `
                <h3 class="sub-heading">${cGr.n}.3. Graphique à barres empilées — ${escapeHtml(an.chartGeo.title)}</h3>
                ${chartImgTag('geo', an.chartGeo.title)}
                <table class="doc-table doc-table-compact">
                    <thead><tr><th>${escapeHtml(an.chartGeo.axisLabel)}</th><th style="text-align:center;">Total (Part %)</th><th>Barres empilées (NC / EC / Clôt.)</th><th style="text-align:center;">Détail États</th><th style="text-align:center;">Taux clôture (%)</th></tr></thead>
                    <tbody>${geoBarRows}</tbody>
                </table>
                ${renderTableAnalysis(`${cGr.n}.4.`, 'Analyse chiffrée du graphique comparatif à barres empilées (%)', tc.chartGeo)}` : ''}

                ${an.timeline.buckets.length > 0 ? `
                <h3 class="sub-heading">${cGr.n}.5. Graphique combiné (Histogramme + Courbes) — ${escapeHtml(an.timeline.title)}</h3>
                ${chartImgTag('timeline', an.timeline.title)}
                <table class="doc-table doc-table-compact">
                    <thead><tr><th>Séquence (${escapeHtml(an.timeline.granularity)})</th><th style="text-align:center;">Total émis</th><th style="text-align:center;">Poids période (%)</th><th style="text-align:center;">Clôturées (Taux %)</th><th style="text-align:center;">Critique + Élevé (%)</th></tr></thead>
                    <tbody>${timeRows}</tbody>
                </table>
                ${renderTableAnalysis(`${cGr.n}.6.`, "Analyse chiffrée de la dynamique d'évolution chronologique (%)", tc.chartTimeline)}` : ''}
            </div>`;
        }

        // CHAPITRE VI : MATRICE CROISÉE ÉTAT × RISQUE (AVEC EFFECTIFS ET % DANS CHAQUE CELLULE)
        if (sec.matrice && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cMat = nextChap();
            const matHtmlRows = an.matriceRows.map((mr) => `
                <tr>
                    <td><strong>${escapeHtml(mr.label)}</strong></td>
                    <td style="text-align:center;font-weight:800;color:#991B1B;">${escapeHtml(mr.cells.CRITIQUE.text)}</td>
                    <td style="text-align:center;font-weight:700;color:#C2410C;">${escapeHtml(mr.cells.ELEVE.text)}</td>
                    <td style="text-align:center;">${escapeHtml(mr.cells.MOYEN.text)}</td>
                    <td style="text-align:center;color:#166534;">${escapeHtml(mr.cells.FAIBLE.text)}</td>
                    <td style="text-align:center;font-weight:800;background:#F1F5F9;">${escapeHtml(mr.totalText)}</td>
                </tr>`).join('');
            const ct = an.matriceColTotals;
            bodySections += `
            <div class="doc-section">
                <h2>${cMat.r}. Cartographie &amp; Matrice Croisée État × Niveau de Risque (Effectifs &amp; %)</h2>
                <h3 class="sub-heading">${cMat.n}.1. Tableau matriciel État d'avancement × Criticité (chaque cellule indique N et % du total)</h3>
                <table class="doc-table">
                    <thead>
                        <tr>
                            <th>État de l'alerte</th>
                            <th style="text-align:center;background:#991B1B;color:#fff;">Critique (N · %)</th>
                            <th style="text-align:center;background:#C2410C;color:#fff;">Élevé (N · %)</th>
                            <th style="text-align:center;background:#B45309;color:#fff;">Moyen (N · %)</th>
                            <th style="text-align:center;background:#166534;color:#fff;">Faible (N · %)</th>
                            <th style="text-align:center;">Total État (N · %)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${matHtmlRows}
                        <tr style="background:#EFF6FF;font-weight:800;">
                            <td><strong>Total par risque</strong></td>
                            <td style="text-align:center;color:#991B1B;">${escapeHtml(ct.CRITIQUE.text)}</td>
                            <td style="text-align:center;color:#C2410C;">${escapeHtml(ct.ELEVE.text)}</td>
                            <td style="text-align:center;color:#B45309;">${escapeHtml(ct.MOYEN.text)}</td>
                            <td style="text-align:center;color:#166534;">${escapeHtml(ct.FAIBLE.text)}</td>
                            <td style="text-align:center;color:#082567;">${an.total} (100,0 %)</td>
                        </tr>
                    </tbody>
                </table>
                ${renderTableAnalysis(`${cMat.n}.2.`, "Analyse chiffrée et en pourcentages (%) de la matrice d'exposition aux risques", tc.matrice)}
            </div>`;
        }

        // CHAPITRE VII : DIAGRAMME PARETO & TABLEAU CAUSES RACINES PAR PROCESSUS (%)
        if (sec.domaines && an.byDomaine.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cDom = nextChap();
            const rows = an.byDomaine.map((d, idx) => `
                <tr>
                    <td style="text-align:center;font-weight:700;">#${idx + 1}</td>
                    <td><strong>${escapeHtml(d.domaine)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${d.total}</td>
                    <td style="text-align:center;font-weight:700;color:#0D3B8E;">${escapeHtml(d.partStr)}</td>
                    <td style="text-align:center;font-weight:700;">${escapeHtml(d.cumulStr)}</td>
                    <td style="text-align:center;color:#991B1B;font-weight:700;">${d.critiques}</td>
                    <td style="text-align:center;">${d.ouvertes}</td>
                    <td style="text-align:center;color:#166534;font-weight:700;">${escapeHtml(d.tauxClotureStr)}</td>
                </tr>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cDom.r}. Diagramme de Pareto &amp; Causes Racines par Processus Métier Barid Al-Maghrib (%)</h2>
                <h3 class="sub-heading">${cDom.n}.1. Diagramme horizontal &amp; tableau de concentration Pareto par processus (%)</h3>
                ${chartImgTag('domaines', 'Diagramme Pareto des Causes Racines par Processus Métier (%)')}
                <table class="doc-table">
                    <thead><tr><th style="text-align:center;width:7%;">Rang</th><th>Processus / Domaine métier</th><th style="text-align:center;">Alertes</th><th style="text-align:center;">Part (%)</th><th style="text-align:center;">Cumul Pareto (%)</th><th style="text-align:center;">Critiques</th><th style="text-align:center;">Ouvertes</th><th style="text-align:center;">Taux clôture (%)</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
                ${renderTableAnalysis(`${cDom.n}.2.`, 'Analyse chiffrée des vulnérabilités sectorielles et loi de Pareto (%)', tc.domaines)}
            </div>`;
        }

        // CHAPITRE VIII : SYNTHÈSE & CLASSEMENT TERRITORIAL PAR RÉGION (%)
        if (sec.regions !== false && an.byRegion.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cReg = nextChap();
            const regRows = an.byRegion.map((r, idx) => `
                <tr>
                    <td style="text-align:center;font-weight:700;">#${idx + 1}</td>
                    <td><strong>${escapeHtml(r.region)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${r.total}</td>
                    <td style="text-align:center;font-weight:700;color:#0D3B8E;">${escapeHtml(r.partStr)}</td>
                    <td style="text-align:center;color:#166534;">${r.clot}</td>
                    <td style="text-align:center;color:#B45309;">${r.encours}</td>
                    <td style="text-align:center;color:#991B1B;font-weight:700;">${r.nonClot}</td>
                    <td style="text-align:center;">${r.suivis}</td>
                    <td style="text-align:center;color:#991B1B;font-weight:700;">${escapeHtml(r.majeursStr)}</td>
                    <td style="text-align:center;">${escapeHtml(r.couvertureRegStr)}</td>
                    <td style="text-align:center;font-weight:800;color:#166534;">${escapeHtml(r.tauxClotureStr)}</td>
                </tr>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cReg.r}. Synthèse &amp; Classement Territorial par Région (Effectifs &amp; %)</h2>
                <h3 class="sub-heading">${cReg.n}.1. Tableau comparatif complet des Directions Régionales</h3>
                <table class="doc-table doc-table-compact">
                    <thead><tr><th style="text-align:center;">Rang</th><th>Région</th><th style="text-align:center;">Total</th><th style="text-align:center;">Part (%)</th><th style="text-align:center;">Clôt.</th><th style="text-align:center;">En cours</th><th style="text-align:center;">Non clôt.</th><th style="text-align:center;">Suivis 2ᵉ</th><th style="text-align:center;">Crit.+Élev. (%)</th><th style="text-align:center;">Centres (% parc)</th><th style="text-align:center;">Clôture (%)</th></tr></thead>
                    <tbody>${regRows}</tbody>
                </table>
                ${renderTableAnalysis(`${cReg.n}.2.`, 'Analyse chiffrée et comparative inter-régionale (%)', tc.regions)}
            </div>`;
        }

        // CHAPITRE IX : TOP CENTRES LES PLUS EXPOSÉS (%)
        if (sec.topZones && an.byCentre.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cTop = nextChap();
            const maxCentres = model.formeRapport === 'SYNTHESE' ? 10 : 20;
            const rows = an.byCentre.slice(0, maxCentres).map((ct, idx) => `
                <tr>
                    <td style="text-align:center;font-weight:700;">#${idx + 1}</td>
                    <td><strong>${escapeHtml(ct.centre)}</strong></td>
                    <td>${escapeHtml(ct.region)}</td>
                    <td style="text-align:center;font-weight:800;">${ct.total}</td>
                    <td style="text-align:center;font-weight:700;color:#0D3B8E;">${escapeHtml(ct.partStr)}</td>
                    <td style="text-align:center;color:#991B1B;font-weight:700;">${ct.nonClot}</td>
                    <td style="text-align:center;color:#B45309;">${ct.encours}</td>
                    <td style="text-align:center;color:#166534;">${ct.clot}</td>
                    <td style="text-align:center;color:#991B1B;font-weight:700;">${escapeHtml(ct.majeursStr)}</td>
                    <td style="text-align:center;font-weight:800;color:#166534;">${escapeHtml(ct.tauxClotureStr)}</td>
                </tr>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cTop.r}. Classement des Top Centres les Plus Exposés (Effectifs &amp; %)</h2>
                <h3 class="sub-heading">${cTop.n}.1. Tableau de classement des centres par volume, poids relatif (%) et taux de clôture (%)</h3>
                <table class="doc-table doc-table-compact">
                    <thead><tr><th style="text-align:center;">Rang</th><th>Centre / Agence</th><th>Région</th><th style="text-align:center;">Total</th><th style="text-align:center;">Part (%)</th><th style="text-align:center;">Non clôt.</th><th style="text-align:center;">En cours</th><th style="text-align:center;">Clôt.</th><th style="text-align:center;">Crit.+Élev. (%)</th><th style="text-align:center;">Taux clôture (%)</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
                ${renderTableAnalysis(`${cTop.n}.2.`, 'Analyse chiffrée de la concentration par centre et ciblage des missions (%)', tc.topZones)}
            </div>`;
        }

        // CHAPITRE X : DIAGRAMME & TABLEAU ACTIVITÉ ET PARTICIPATION DES CONTRÔLEURS (%)
        if (sec.controleurs !== false && an.byControleur.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cCtrl = nextChap();
            const ctrlRows = an.byControleur.slice(0, 15).map((ct, idx) => `
                <tr>
                    <td style="text-align:center;font-weight:700;">#${idx + 1}</td>
                    <td><strong>${escapeHtml(ct.controleur)}</strong></td>
                    <td style="text-align:center;font-weight:800;">${ct.total}</td>
                    <td style="text-align:center;font-weight:700;color:#0D3B8E;">${escapeHtml(ct.partStr)}</td>
                    <td style="text-align:center;">${escapeHtml(ct.suivisStr)}</td>
                    <td style="text-align:center;color:#166534;">${ct.clot}</td>
                    <td style="text-align:center;color:#B45309;">${ct.encours}</td>
                    <td style="text-align:center;color:#991B1B;">${ct.nonClot}</td>
                    <td style="text-align:center;">${ct.centresCount}</td>
                    <td style="text-align:center;font-weight:800;color:#166534;">${escapeHtml(ct.tauxClotureStr)}</td>
                </tr>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cCtrl.r}. Diagramme &amp; Tableau d'Activité des Contrôleurs (Effectifs &amp; %)</h2>
                <h3 class="sub-heading">${cCtrl.n}.1. Diagramme horizontal empilé &amp; répartition de la production par contrôleur (%)</h3>
                ${chartImgTag('controleurs', 'Diagramme Horizontal Activité des Contrôleurs (%)')}
                <table class="doc-table doc-table-compact">
                    <thead><tr><th style="text-align:center;">Rang</th><th>Contrôleur</th><th style="text-align:center;">Alertes</th><th style="text-align:center;">Part (%)</th><th style="text-align:center;">Suivis 2ᵉ (%)</th><th style="text-align:center;">Clôt.</th><th style="text-align:center;">En cours</th><th style="text-align:center;">Non clôt.</th><th style="text-align:center;">Centres</th><th style="text-align:center;">Taux clôture (%)</th></tr></thead>
                    <tbody>${ctrlRows}</tbody>
                </table>
                ${renderTableAnalysis(`${cCtrl.n}.2.`, "Analyse chiffrée de la participation et du suivi 2ᵉ contrôle (%)", tc.controleurs)}
            </div>`;
        }

        // CHAPITRE XI : POINTS DE VIGILANCE & PLAN D'ACTION RECOMMANDÉ (AVEC SOUS-PARAGRAPHES)
        if (sec.recommandations) {
            const cRec = nextChap();
            const vigHtml = (s.pointsVigilance || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('');
            const prioHtml = (s.prioritesManageriales || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cRec.r}. Points de Vigilance &amp; Plan d'Action Managérial Recommandé</h2>
                <h3 class="sub-heading" style="color:#991B1B;">${cRec.n}.1. Diagnostic détaillé des zones de vigilance prioritaire</h3>
                <div class="vigilance-box"><ul>${vigHtml}</ul></div>
                <h3 class="sub-heading">${cRec.n}.2. Dispositif correctif, recommandations SMART et priorités managériales</h3>
                <div class="reco-box"><ul>${prioHtml}</ul></div>
            </div>`;
        }

        // CHAPITRE XII : FOCUS ALERTES PRIORITAIRES OUVERTES & REGISTRE DÉTAILLÉ (+ PARAGRAPHES CHIFFRÉS & %)
        const maxRows = (model.formInfo && model.formInfo.maxAlertsInTable) || 60;
        const listTable = model.type === 'DOSSIER_INDIVIDUEL' ? (model.historiqueCentre || []) : (model.alertesN || []);
        if (sec.tableauAlertes && listTable.length > 0) {
            if (model.type !== 'DOSSIER_INDIVIDUEL' && an.openPriorities.length > 0) {
                const cPrio = nextChap();
                const prioRows = an.openPriorities.slice(0, Math.min(25, maxRows)).map((a, idx) => `
                    <tr>
                        <td style="text-align:center;font-weight:700;">${idx + 1}</td>
                        <td>${escapeHtml(formatDateFR(a.dateAlerte))}</td>
                        <td>${escapeHtml(a.regionConcernee || '')}</td>
                        <td><strong>${escapeHtml(a.centreConcerne || '')}</strong></td>
                        <td style="text-align:center;font-weight:700;color:${a.niveauRisque === 'CRITIQUE' ? '#991B1B' : '#C2410C'};">${escapeHtml(RISQUE_LABELS[a.niveauRisque] || a.niveauRisque || '')}</td>
                        <td style="text-align:center;">${escapeHtml(ETAT_LABELS[a.etatAlerte] || a.etatAlerte || '')}</td>
                        <td><strong>${escapeHtml(a.objet || '')}</strong>${a.recommandation ? `<div style="font-size:8pt;color:#334155;margin-top:2px;">Rec. : ${escapeHtml(String(a.recommandation).slice(0, 140))}</div>` : ''}</td>
                        <td style="text-align:center;">${String(a.avisResponsable || '').trim() ? '✓ Renseigné' : 'En attente'}</td>
                    </tr>`).join('');
                bodySections += `
                <div class="doc-section">
                    <h2>${cPrio.r}. Focus Portefeuille des Alertes Prioritaires Ouvertes (${Math.min(25, maxRows, an.openPriorities.length)} / ${an.openPriorities.length} — ${fmtNum1FR(an.ouvertesPct)} % du total)</h2>
                    <h3 class="sub-heading">${cPrio.n}.1. Tableau des dossiers ouverts classés par criticité décroissante</h3>
                    <table class="doc-table doc-table-compact">
                        <thead><tr><th style="text-align:center;width:4%;">N°</th><th style="width:10%;">Date</th><th style="width:11%;">Région</th><th style="width:15%;">Centre</th><th style="text-align:center;width:9%;">Risque</th><th style="text-align:center;width:10%;">État</th><th>Objet &amp; Recommandation</th><th style="text-align:center;width:10%;">Avis Chef</th></tr></thead>
                        <tbody>${prioRows}</tbody>
                    </table>
                    ${renderTableAnalysis(`${cPrio.n}.2.`, 'Analyse chiffrée et en pourcentages (%) du portefeuille prioritaire ouvert', tc.priorities)}
                </div>`;
            }

            const cTab = nextChap();
            const tableTitle = model.type === 'DOSSIER_INDIVIDUEL'
                ? 'Historique Multi-Années du Même Centre (Analyse de Récurrence)'
                : `Registre Détaillé des Alertes de la Période (${Math.min(maxRows, listTable.length)} / ${listTable.length})`;
            const rows = listTable.slice(0, maxRows).map((a, idx) => `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td>${escapeHtml(formatDateFR(a.dateAlerte))}</td>
                    <td>${escapeHtml(a.regionConcernee || '')}</td>
                    <td><strong>${escapeHtml(a.centreConcerne || '')}</strong></td>
                    <td>${escapeHtml(a.controleur || '')}</td>
                    <td>${escapeHtml(a.objet || '')}</td>
                    <td style="text-align:center;font-weight:700;">${escapeHtml(RISQUE_LABELS[a.niveauRisque] || a.niveauRisque || '')}</td>
                    <td style="text-align:center;">${escapeHtml(ETAT_LABELS[a.etatAlerte] || a.etatAlerte || '')}</td>
                </tr>`).join('');
            bodySections += `
            <div class="doc-section">
                <h2>${cTab.r}. ${escapeHtml(tableTitle)}</h2>
                <h3 class="sub-heading">${cTab.n}.1. Tableau nominatif détaillé des dossiers enregistrés</h3>
                <table class="doc-table doc-table-compact">
                    <thead><tr><th style="text-align:center;width:4%;">N°</th><th style="width:10%;">Date</th><th style="width:12%;">Région</th><th style="width:16%;">Centre</th><th style="width:12%;">Contrôleur</th><th>Objet de l'alerte</th><th style="text-align:center;width:10%;">Risque</th><th style="text-align:center;width:11%;">État</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
                ${renderTableAnalysis(`${cTab.n}.2.`, 'Lecture analytique chiffrée et synthèse (%) du registre détaillé', tc.tableauAlertes)}
            </div>`;
        }

        // CHAPITRE FINAL : CONCLUSION GÉNÉRALE DÉTAILLÉE (AVEC SOUS-PARAGRAPHES)
        const cConcl = nextChap();
        bodySections += `
            <div class="doc-section">
                <h2>${cConcl.r}. Conclusion Générale, Arbitrages &amp; Dispositif de Suivi</h2>
                ${conclParas.map((p, idx) => `
                    <div class="sub-para-block">
                        <h3 class="sub-heading">${cConcl.n}.${idx + 1}. ${escapeHtml(p.titre)}</h3>
                        <div class="concl-para-box">${escapeHtml(p.texte).replace(/\n/g, '<br>')}</div>
                    </div>
                `).join('')}
            </div>`;

        const visaBlock = `
            <div class="visa-box">
                <div class="visa-title">VISA DE VALIDATION HUMAINE &amp; TRAÇABILITÉ OFFICIELLE</div>
                <table class="visa-table">
                    <tr><td><strong>Source :</strong> Agent Contrôleur IA (AC) — Centre de rapports et présentation (Word-PDF-PPT)</td><td><strong>Modèle &amp; Forme :</strong> ${escapeHtml(model.modelInfo ? model.modelInfo.shortLabel : 'Contrôle')} / ${escapeHtml(model.formInfo ? model.formInfo.shortLabel : 'Standard')}</td></tr>
                    <tr><td><strong>Périmètre :</strong> ${escapeHtml(model.perimetreLabel)}</td><td><strong>Validé par :</strong> ${escapeHtml(v.username)} (${escapeHtml(v.fonction)} — ${escapeHtml(v.region)})</td></tr>
                    <tr><td colspan="2"><strong>Période comparée :</strong> ${escapeHtml(model.periodeLabel)} vs ${escapeHtml(model.periodePrecedenteLabel)} &nbsp;|&nbsp; <strong>Validé le :</strong> ${escapeHtml(v.dateValidation || formatDateTimeFR(new Date()))}</td></tr>
                </table>
            </div>`;

        const wordXmlHead = forWord
            ? `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`
            : `<html lang="fr">`;

        return `<!DOCTYPE html>
${wordXmlHead}
<head>
<meta charset="UTF-8">
<title>${escapeHtml(model.titre)}</title>
<style>
    @page { size: A4 portrait; margin: 15mm 14mm; }
    body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; color: #1E293B; font-size: 10.5pt; line-height: 1.5; margin: 0; padding: ${forWord ? '0' : '18px'}; background: #FFFFFF; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .doc-banner { background: #082567; color: #FFFFFF; padding: 18px 22px; border-bottom: 5px solid #FFD60A; margin-bottom: 14px; }
    .doc-org { font-size: 8.5pt; font-weight: 700; letter-spacing: 0.6px; color: #FFD60A; text-transform: uppercase; margin-bottom: 5px; }
    .doc-title { font-size: 16.5pt; font-weight: 800; margin: 2px 0 4px; color: #FFFFFF; }
    .doc-subtitle { font-size: 10pt; color: #E2E8F0; margin: 0; }
    .meta-bar { background: #F1F5F9; border: 1px solid #CBD5E1; border-left: 4px solid #082567; padding: 8px 12px; font-size: 9.2pt; margin-bottom: 16px; }
    .doc-section { margin-bottom: 18px; }
    .chart-img-wrap { margin: 8px 0; text-align: center; page-break-inside: avoid; }
    h2 { font-size: 12.5pt; font-weight: 800; color: #082567; background: #F8FAFC; border-left: 5px solid #082567; border-bottom: 2px solid #D4A017; padding: 6px 10px; margin: 0 0 10px 0; }
    h3.sub-heading { font-size: 10.6pt; font-weight: 800; color: #0D3B8E; margin: 10px 0 5px 0; padding-left: 6px; border-left: 3px solid #D4A017; }
    .para-text { margin: 4px 0 8px 0; text-align: justify; color: #1E293B; }
    .sub-para-block { margin-bottom: 8px; }
    .exec-box { background: #F8FAFC; border: 1px solid #CBD5E1; border-left: 4px solid #082567; padding: 10px 14px; text-align: justify; margin-bottom: 8px; }
    .table-analysis-box { background: #EFF6FF; border: 1px solid #BFDBFE; border-left: 4px solid #1D4ED8; padding: 9px 13px; margin-top: 6px; font-size: 9.8pt; color: #0F172A; }
    .table-analysis-label { font-weight: 800; color: #082567; font-size: 9.6pt; }
    .vigilance-box { background: #FEF2F2; border: 1px solid #FECACA; border-left: 4px solid #991B1B; padding: 8px 12px; margin-bottom: 8px; }
    .reco-box { background: #F0FDF4; border: 1px solid #BBF7D0; border-left: 4px solid #166534; padding: 8px 12px; }
    .concl-para-box { background: #FFFDF5; border: 1px solid #FDE68A; border-left: 4px solid #D4A017; padding: 9px 13px; text-align: justify; }
    .doc-table { width: 100%; border-collapse: collapse; font-size: 9.4pt; margin-top: 4px; }
    .doc-table th { background: #082567; color: #FFFFFF; padding: 6px 8px; text-align: left; border: 1px solid #082567; font-weight: 700; }
    .doc-table td { padding: 6px 8px; border: 1px solid #CBD5E1; vertical-align: top; }
    .doc-table tbody tr:nth-child(even) { background: #F8FAFC; }
    .doc-table-compact td, .doc-table-compact th { font-size: 8.3pt; padding: 4px 5px; }
    ul { margin: 4px 0 4px 18px; padding: 0; } li { margin-bottom: 4px; text-align: justify; }
    .visa-box { margin-top: 20px; border: 2px solid #082567; background: #FFFBEB; padding: 10px 12px; page-break-inside: avoid; }
    .visa-title { font-size: 9.5pt; font-weight: 800; color: #082567; border-bottom: 1px solid #D4A017; padding-bottom: 4px; margin-bottom: 6px; }
    .visa-table { width: 100%; border-collapse: collapse; font-size: 9pt; }
    .visa-table td { padding: 3px 6px; border: none; }
</style>
</head>
<body>
    <div class="doc-banner">
        <div class="doc-org">${escapeHtml(entite)}</div>
        <div class="doc-title">${escapeHtml(model.titre)}</div>
        <div class="doc-subtitle">${escapeHtml(model.sousTitre)}</div>
    </div>
    <div class="meta-bar">
        <strong>Centre de rapports et présentation (Word-PDF-PPT)</strong> &nbsp;|&nbsp;
        <strong>Modèle :</strong> ${escapeHtml(model.modelInfo ? model.modelInfo.label : 'Contrôle / Audit')} &nbsp;|&nbsp;
        <strong>Forme :</strong> ${escapeHtml(model.formInfo ? model.formInfo.shortLabel : 'Détaillé')} &nbsp;|&nbsp;
        <strong>Périmètre :</strong> ${escapeHtml(model.perimetreLabel)}
    </div>
    ${bodySections}
    ${visaBlock}
</body>
</html>`;
    }

    // =========================================================================
    // 7. EXPORTS NATIFS : WORD (.doc MHTML AVEC GRAPHIQUES), PDF (A4 VECTORIEL) & POWERPOINT (.pptx)
    // =========================================================================

    function sanitizeFilename(name) {
        return String(name || 'Rapport_AC_FCI_V2').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 75);
    }

    function logExportAudit(model, format) {
        try {
            const db = globalScope.GADatabase || globalScope.GADBManager;
            if (db && typeof db.enregistrerActionHistorique === 'function') {
                db.enregistrerActionHistorique({
                    action: 'EXPORT_RAPPORT_AC',
                    type: 'EXPORT_RAPPORT_AC',
                    objet: model.titre || model.typeInfo.shortLabel,
                    details: `Export ${format} validé (${model.modelInfo ? model.modelInfo.shortLabel : 'Contrôle'}) — ${model.perimetreLabel} · ${model.periodeLabel}`,
                    regionConcernee: (model.validateur && model.validateur.region) || 'SIEGE'
                });
            }
        } catch (e) {}
    }

    function exporterWord(model) {
        model.validateur.dateValidation = formatDateTimeFR(new Date());
        if (!model.analytics) model.analytics = calculerAnalytiqueComplete(model);
        const chartImages = model.type === 'DOSSIER_INDIVIDUEL' ? {} : genererImagesGraphiquesCanvas(model.analytics);
        const rawHtml = buildInstitutionalHtml(model, true, chartImages);
        const imageKeys = Object.keys(chartImages);

        let payload;
        if (imageKeys.length > 0) {
            const boundary = '----=_NextPart_FCI_V2_AC_WORD_EXPORT';
            const parts = [
                'MIME-Version: 1.0',
                `Content-Type: multipart/related; boundary="${boundary}"`,
                '',
                `--${boundary}`,
                'Content-Location: file:///C:/ga-v2-rapport/rapport.htm',
                'Content-Transfer-Encoding: base64',
                'Content-Type: text/html; charset="utf-8"',
                '',
                wrapBase64Lines(utf8ToBase64Safe(rawHtml))
            ];
            imageKeys.forEach((k) => {
                const img = chartImages[k];
                parts.push(
                    '',
                    `--${boundary}`,
                    `Content-Location: ${img.contentLocation}`,
                    'Content-Transfer-Encoding: base64',
                    `Content-Type: ${img.contentType}`,
                    '',
                    img.b64
                );
            });
            parts.push('', `--${boundary}--`, '');
            payload = parts.join('\r\n');
        } else {
            payload = '\ufeff' + rawHtml;
        }

        const blob = new Blob([payload], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const filename = `${sanitizeFilename(model.titre)}_${toISO(new Date())}.doc`;
        a.download = filename;
        document.body.appendChild(a); a.click();
        if (typeof a.remove === 'function') a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        logExportAudit(model, 'WORD (.doc)');
        return { success: true, format: 'WORD', filename, embeddedCharts: imageKeys.length };
    }

    function exporterPDF(model) {
        model.validateur.dateValidation = formatDateTimeFR(new Date());
        const res = genererRapportPdfDirect(model);
        logExportAudit(model, 'PDF (.pdf)');
        return res;
    }

    function ensurePptxGenJS() {
        return new Promise((resolve, reject) => {
            if (typeof globalScope.PptxGenJS === 'function') { resolve(globalScope.PptxGenJS); return; }
            if (typeof document === 'undefined') { reject(new Error('PptxGenJS requiert un navigateur.')); return; }
            const existing = document.querySelector('script[data-ac-pptx="1"]');
            if (existing) {
                existing.addEventListener('load', () => resolve(globalScope.PptxGenJS));
                existing.addEventListener('error', () => reject(new Error('Impossible de charger PptxGenJS.')));
                return;
            }
            const sc = document.createElement('script');
            sc.src = PPTXGEN_CDN_URL; sc.async = true; sc.setAttribute('data-ac-pptx', '1');
            sc.onload = () => (typeof globalScope.PptxGenJS === 'function' ? resolve(globalScope.PptxGenJS) : reject(new Error('PptxGenJS indisponible.')));
            sc.onerror = () => reject(new Error('Échec de chargement PptxGenJS (vérifiez la connexion internet).'));
            document.head.appendChild(sc);
        });
    }

    async function exporterPowerPoint(model) {
        model.validateur.dateValidation = formatDateTimeFR(new Date());
        if (!model.analytics) {
            model.analytics = calculerAnalytiqueComplete(model);
        }
        if (!model.structureDetaillee) {
            model.structureDetaillee = construireStructureDetailleeRapport(model);
        }
        const an = model.analytics;
        const st = model.structureDetaillee;
        const tc = st.tableCommentaries || {};
        const introParas = parseStructuredParagraphs(
            model.customIntroText,
            st.introduction && st.introduction.sousParagraphes,
            '1'
        );
        const conclParas = parseStructuredParagraphs(
            model.customConclusionText,
            st.conclusion && st.conclusion.sousParagraphes,
            'C'
        );

        const PptxGenJS = await ensurePptxGenJS();
        const pptx = new PptxGenJS();
        pptx.layout = 'LAYOUT_16x9';
        pptx.author = model.validateur.username || 'Agent Contrôleur IA (AC)';
        pptx.company = 'Barid Al-Maghrib — Direction Contrôle Générale';
        pptx.title = model.titre;
        if (!pptx.ChartType) {
            pptx.ChartType = {
                doughnut: (pptx.charts && pptx.charts.DOUGHNUT) || 'doughnut',
                bar: (pptx.charts && pptx.charts.BAR) || 'bar',
                line: (pptx.charts && pptx.charts.LINE) || 'line'
            };
        }
        if (!pptx.ShapeType) {
            pptx.ShapeType = {
                rect: (pptx.shapes && pptx.shapes.RECTANGLE) || 'rect',
                roundRect: (pptx.shapes && pptx.shapes.ROUNDED_RECTANGLE) || 'roundRect',
                line: (pptx.shapes && pptx.shapes.LINE) || 'line'
            };
        }

        const NAVY = '082567', NAVY_SOFT = '1B365D', GOLD = 'D4A017', LIGHT = 'F8FAFC', INFO_BG = 'EFF6FF', INFO_BORDER = '93C5FD', BORDER = 'CBD5E1', RED = '991B1B', GREEN = '166534', AMBER = 'B45309', DARK = '1E293B';

        let pptChap = 0;
        const nextPptChap = () => { pptChap += 1; return { n: pptChap, r: toRoman(pptChap) }; };

        const addHeader = (slide, title, subtitle) => {
            slide.background = { color: 'FFFFFF' };
            slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.74, fill: { color: NAVY } });
            slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0.74, w: 10, h: 0.06, fill: { color: GOLD } });
            slide.addText(title, { x: 0.35, y: 0.07, w: 7.55, h: 0.35, fontSize: 14.2, bold: true, color: 'FFFFFF', fontFace: 'Calibri' });
            if (subtitle) slide.addText(subtitle, { x: 0.35, y: 0.43, w: 7.55, h: 0.23, fontSize: 8.9, color: 'E2E8F0', fontFace: 'Calibri' });
            slide.addText('BARID AL-MAGHRIB · GA V2 · AC', { x: 7.9, y: 0.21, w: 1.8, h: 0.28, fontSize: 8.1, bold: true, color: 'FFD60A', align: 'right', fontFace: 'Calibri' });
            slide.addText(`Centre de rapports et présentation (Word-PDF-PPT) · Modèle : ${model.modelInfo ? model.modelInfo.shortLabel : 'Contrôle'} · Validé par ${model.validateur.username} (${model.validateur.region}) · ${model.validateur.dateValidation}`, {
                x: 0.35, y: 5.34, w: 9.3, h: 0.20, fontSize: 7.4, color: '64748B', fontFace: 'Calibri'
            });
        };

        const addTableAnalysisBox = (slide, subTitle, commentary, yPos, boxH) => {
            const y = yPos || 3.88;
            const h = boxH || 1.34;
            slide.addShape(pptx.ShapeType.roundRect, { x: 0.35, y, w: 9.3, h, fill: { color: INFO_BG }, line: { color: INFO_BORDER, pt: 1 } });
            slide.addShape(pptx.ShapeType.rect, { x: 0.35, y, w: 0.09, h, fill: { color: '1D4ED8' } });
            slide.addText(`📌 ${subTitle}`, { x: 0.50, y: y + 0.05, w: 9.0, h: 0.22, fontSize: 9.2, bold: true, color: NAVY, fontFace: 'Calibri' });
            slide.addText(String(commentary || '').trim(), {
                x: 0.50, y: y + 0.27, w: 9.0, h: h - 0.31, fontSize: 8.2, color: DARK, fontFace: 'Calibri', valign: 'top', breakLine: true
            });
        };

        const s = model.synthese, c = s.comparatif, sec = model.sections || {};

        // SLIDE 1 : Couverture & Architecture détaillée complète
        const slide1 = pptx.addSlide();
        slide1.background = { color: NAVY };
        slide1.addShape(pptx.ShapeType.rect, { x: 0, y: 4.98, w: 10, h: 0.12, fill: { color: GOLD } });
        slide1.addText((model.directionTemplate && model.directionTemplate.entete) || 'BARID AL-MAGHRIB — DIRECTION CONTRÔLE GÉNÉRALE\nDIVISION CONTRÔLE PERMANENT · CENTRE DE RAPPORTS ET PRÉSENTATION (WORD-PDF-PPT)', {
            x: 0.55, y: 0.38, w: 8.9, h: 0.60, fontSize: 10.3, bold: true, color: 'FFD60A', fontFace: 'Calibri'
        });
        slide1.addText(model.titre, { x: 0.55, y: 1.10, w: 8.9, h: 1.20, fontSize: 22, bold: true, color: 'FFFFFF', fontFace: 'Calibri', valign: 'middle' });
        slide1.addText(model.sousTitre, { x: 0.55, y: 2.38, w: 8.9, h: 0.42, fontSize: 11.5, color: 'E2E8F0', fontFace: 'Calibri' });
        slide1.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 2.95, w: 8.9, h: 1.82, fill: { color: '14377A' }, line: { color: GOLD, pt: 1.2 } });
        slide1.addText(
            `ARCHITECTURE COMPLÈTE DE LA PRÉSENTATION (TABLEAUX + GRAPHIQUES + DIAGRAMMES + ANALYSES CHIFFRÉES & %) :\n` +
            `• Introduction Générale détaillée (3 sous-paragraphes) · Synthèse Exécutive · 5 Compteurs KPI & Diagramme des 4 Jauges (%)\n` +
            `• Tableau Comparatif N vs N-1 (%) · Benchmark & Couverture Territoriale (%) · 2 Diagrammes en Anneau (État % & Risque %)\n` +
            `• Graphique à Barres Empilées (Régions/Centres) · Graphique Combiné Histogramme + Courbes Chronologiques · Matrice Croisée (%)\n` +
            `• Diagramme Pareto Processus (%) · Classements Régions, Centres & Contrôleurs (%) · Plan SMART · Conclusion & Visa (${model.validateur.username})`,
            { x: 0.72, y: 3.03, w: 8.55, h: 1.66, fontSize: 8.8, color: 'FFFFFF', fontFace: 'Calibri', valign: 'middle' }
        );

        // SLIDE 2 : I. Introduction Générale Détaillée (3 sous-paragraphes)
        const chIntro = nextPptChap();
        const slideIntro = pptx.addSlide();
        addHeader(slideIntro, `${chIntro.r}. Introduction Générale & Cadrage Méthodologique`, `${model.perimetreLabel} · ${model.periodeLabel}`);
        introParas.slice(0, 3).forEach((p, idx) => {
            const y = 0.94 + idx * 1.43;
            slideIntro.addShape(pptx.ShapeType.roundRect, { x: 0.35, y, w: 9.3, h: 1.31, fill: { color: idx % 2 === 0 ? LIGHT : INFO_BG }, line: { color: BORDER, pt: 1 } });
            slideIntro.addShape(pptx.ShapeType.rect, { x: 0.35, y, w: 0.09, h: 1.31, fill: { color: idx === 0 ? NAVY : (idx === 1 ? GOLD : '1D4ED8') } });
            slideIntro.addText(`${chIntro.n}.${idx + 1}. ${p.titre}`, { x: 0.54, y: y + 0.06, w: 8.9, h: 0.24, fontSize: 10.0, bold: true, color: NAVY, fontFace: 'Calibri' });
            slideIntro.addText(p.texte, { x: 0.54, y: y + 0.31, w: 8.9, h: 0.92, fontSize: 8.5, color: DARK, fontFace: 'Calibri', valign: 'top', breakLine: true });
        });

        // SLIDE 3 : II. Synthèse Exécutive, 5 Compteurs KPI & Diagramme des 4 Jauges Analytiques (%)
        const chSynth = nextPptChap();
        const slide2 = pptx.addSlide();
        addHeader(slide2, `${chSynth.r}. Synthèse Exécutive, 5 Compteurs KPI & Diagramme des 4 Jauges (%)`, `${model.perimetreLabel} · ${model.periodeLabel}`);
        const cards5 = [
            { label: 'TOTAL ALERTES', val: `${an.total}`, sub: '100,0 % du périmètre', color: NAVY },
            { label: 'CLÔTURÉES (%)', val: `${an.cloturees}`, sub: `${fmtNum1FR(an.clotureesPct)} % du total`, color: GREEN },
            { label: 'EN COURS (%)', val: `${an.enCours}`, sub: `${fmtNum1FR(an.enCoursPct)} % du total`, color: AMBER },
            { label: 'NON CLÔTURÉES (%)', val: `${an.nonCloturees}`, sub: `${fmtNum1FR(an.nonClotureesPct)} % du total`, color: RED },
            { label: 'SUIVIS 2E CTRL (%)', val: `${an.suivis}`, sub: `${fmtNum1FR(an.suivisPct)} % recontrôlés`, color: '1D4ED8' }
        ];
        cards5.forEach((cd, idx) => {
            const x = 0.35 + idx * 1.89;
            slide2.addShape(pptx.ShapeType.roundRect, { x, y: 0.90, w: 1.77, h: 0.92, fill: { color: LIGHT }, line: { color: BORDER, pt: 1 } });
            slide2.addShape(pptx.ShapeType.rect, { x, y: 0.90, w: 1.77, h: 0.06, fill: { color: cd.color } });
            slide2.addText(cd.label, { x: x + 0.05, y: 0.98, w: 1.67, h: 0.18, fontSize: 7.4, bold: true, color: '475569', align: 'center' });
            slide2.addText(cd.val, { x: x + 0.05, y: 1.16, w: 1.67, h: 0.36, fontSize: 16.5, bold: true, color: cd.color, align: 'center' });
            slide2.addText(cd.sub, { x: x + 0.05, y: 1.54, w: 1.67, h: 0.20, fontSize: 7.5, bold: true, color: '334155', align: 'center' });
        });

        // Colonne gauche : Diagnostic exécutif
        slide2.addShape(pptx.ShapeType.roundRect, { x: 0.35, y: 1.94, w: 4.45, h: 1.92, fill: { color: LIGHT }, line: { color: NAVY_SOFT, pt: 1 } });
        slide2.addText(`${chSynth.n}.1. DIAGNOSTIC EXÉCUTIF CONSOLIDÉ`, { x: 0.48, y: 2.00, w: 4.2, h: 0.22, fontSize: 9.2, bold: true, color: NAVY });
        slide2.addText(s.syntheseExecutive, { x: 0.48, y: 2.24, w: 4.2, h: 1.56, fontSize: 8.3, color: DARK, valign: 'top', breakLine: true });

        // Colonne droite : Diagramme vectoriel des 4 Jauges Analytiques (%)
        slide2.addShape(pptx.ShapeType.roundRect, { x: 4.95, y: 1.94, w: 4.70, h: 1.92, fill: { color: 'FFFFFF' }, line: { color: BORDER, pt: 1 } });
        slide2.addText(`${chSynth.n}.2. DIAGRAMME DES 4 JAUGES ANALYTIQUES (%)`, { x: 5.08, y: 2.00, w: 4.45, h: 0.22, fontSize: 9.2, bold: true, color: NAVY });
        an.jauges.forEach((jg, idx) => {
            const gy = 2.28 + idx * 0.39;
            const cHex = jg.hex.replace('#', '');
            slide2.addText(jg.label.slice(0, 40), { x: 5.08, y: gy, w: 2.35, h: 0.18, fontSize: 7.6, bold: true, color: DARK });
            slide2.addShape(pptx.ShapeType.rect, { x: 7.45, y: gy + 0.03, w: 1.40, h: 0.13, fill: { color: 'E2E8F0' } });
            const wBar = Math.max(0.02, Math.min(1.40, (jg.pct / 100) * 1.40));
            if (jg.pct > 0) slide2.addShape(pptx.ShapeType.rect, { x: 7.45, y: gy + 0.03, w: wBar, h: 0.13, fill: { color: cHex } });
            slide2.addText(jg.pctStr, { x: 8.88, y: gy - 0.01, w: 0.70, h: 0.20, fontSize: 8.2, bold: true, color: cHex, align: 'right' });
            slide2.addText(jg.detail.slice(0, 56), { x: 5.08, y: gy + 0.17, w: 4.45, h: 0.15, fontSize: 6.9, color: '64748B' });
        });
        addTableAnalysisBox(slide2, `${chSynth.n}.3. Analyse chiffrée et en pourcentages (%) des 4 jauges de pilotage`, tc.jauges, 3.96, 1.30);

        // SLIDE 4 : Dossier Individuel OU Indicateurs Clés, Parts (%) & Comparatif N vs N-1
        if (model.type === 'DOSSIER_INDIVIDUEL' && model.fiche) {
            const f = model.fiche;
            const chF = nextPptChap();
            const slideIndiv = pptx.addSlide();
            addHeader(slideIndiv, `${chF.r}. Instruction Détaillée de la Fiche d'Alerte`, `${f.centreConcerne || ''} · ${formatDateFR(f.dateAlerte)}`);
            const fRows = [
                [{ text: 'Rubrique', options: { bold: true, fill: NAVY, color: 'FFFFFF' } }, { text: 'Détail constaté & qualification', options: { bold: true, fill: NAVY, color: 'FFFFFF' } }],
                ['Référence / Date / Centre', `${f.reference || 'En cours'} · ${formatDateFR(f.dateAlerte)} · ${f.regionConcernee || ''} — ${f.centreConcerne || ''}`],
                ['État / Criticité / Contrôleur', `${ETAT_LABELS[f.etatAlerte] || f.etatAlerte || ''} · ${RISQUE_LABELS[f.niveauRisque] || f.niveauRisque || ''} · ${f.controleur || ''}`],
                ['Objet', String(f.objet || '').slice(0, 160)],
                ['Constat résumé', String(f.description || '').slice(0, 220)],
                ['Recommandation SMART', String(f.recommandation || '').slice(0, 200)]
            ];
            slideIndiv.addTable(fRows, { x: 0.35, y: 0.92, w: 9.3, colW: [2.3, 7.0], rowH: 0.40, fontSize: 8.7, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slideIndiv, `${chF.n}.2. Analyse chiffrée et lecture détaillée de la fiche`, tc.ficheDetail, 3.74, 1.48);
        } else if (sec.kpiComparatif !== false) {
            const chK = nextPptChap();
            const slide3 = pptx.addSlide();
            addHeader(slide3, `${chK.r}. Indicateurs Clés, Parts (%) & Comparaison Automatique N vs N-1`, `${model.periodeLabel} vs ${model.periodePrecedenteLabel}`);
            const prev = c ? c.precedent : null;
            const tableRows = [
                [
                    { text: `${chK.n}.1. Indicateur de pilotage`, options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                    { text: 'Effectif N', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Part / Taux (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Réf. N-1', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Évolution N vs N-1', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } }
                ],
                ["Volume total d'alertes", String(an.total), '100,0 %', prev ? String(prev.total) : '—', c ? c.volume.formatted : '—'],
                ['Initiales / Suivis 2ᵉ contrôle', `${an.initiales} / ${an.suivis}`, `${fmtNum1FR(an.initialesPct)} % / ${fmtNum1FR(an.suivisPct)} %`, prev ? `${prev.suivisCount || 0} suivis` : '—', '—'],
                ['Alertes Clôturées', String(an.cloturees), `${fmtNum1FR(an.clotureesPct)} %`, prev ? String(prev.parEtat.CLOTUREE) : '—', c ? c.cloturees.formatted : '—'],
                ['En cours / Non clôturées', `${an.enCours} / ${an.nonCloturees}`, `${fmtNum1FR(an.enCoursPct)} % / ${fmtNum1FR(an.nonClotureesPct)} %`, prev ? `${prev.parEtat.EN_COURS} / ${prev.parEtat.NON_CLOTUREE}` : '—', '—'],
                ['Risques Majeurs (Crit.+Élev.)', `${an.majeurs} (${an.majeursOuverts} ouv.)`, `${fmtNum1FR(an.majeursPct)} %`, prev ? String((prev.parRisque.CRITIQUE || 0) + (prev.parRisque.ELEVE || 0)) : '—', c ? c.critiques.formatted : '—'],
                ['Avis renseignés / Sans avis ouv.', `${an.avecAvis} / ${an.sansAvisOuvertes}`, `${fmtNum1FR(an.tauxAvisPct)} % rép.`, prev ? `${prev.sansAvis} sans avis` : '—', c ? c.sansAvis.formatted : '—'],
                [`Centres impactés (/ ${an.parcRef})`, `${an.centresImpactes} / ${an.parcRef}`, `${fmtNum1FR(an.couvertureParcPct)} %`, prev ? `${prev.centresUniques} (${prev.couvertureParc} %)` : '—', prev ? `${an.centresImpactes - prev.centresUniques >= 0 ? '+' : ''}${an.centresImpactes - prev.centresUniques}` : '—']
            ];
            slide3.addTable(tableRows, { x: 0.35, y: 0.90, w: 9.3, colW: [3.1, 1.35, 1.55, 1.50, 1.80], rowH: 0.33, fontSize: 8.6, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slide3, `${chK.n}.2. Analyse chiffrée et interprétation en pourcentages (%) du comparatif N vs N-1`, tc.kpiComparatif, 3.82, 1.40);
        }

        // SLIDE 5 : Positionnement, Benchmark Comparatif & Couverture Territoriale (%)
        if (sec.benchmark !== false && model.type !== 'DOSSIER_INDIVIDUEL') {
            const chB = nextPptChap();
            const slBench = pptx.addSlide();
            addHeader(slBench, `${chB.r}. Positionnement, Benchmark Comparatif & Couverture Territoriale (%)`, model.perimetreLabel);
            const bRows = [[
                { text: `${chB.n}.1. Axe de benchmark`, options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Ratio & Pourcentage (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Répartition & Détail comparatif', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Lecture analytique', options: { bold: true, fill: NAVY, color: 'FFFFFF' } }
            ]];
            an.benchmarkRows.forEach((br) => bRows.push([br.indicateur, br.valeur, br.repartition, br.lecture]));
            slBench.addTable(bRows, { x: 0.35, y: 0.92, w: 9.3, colW: [2.7, 1.9, 2.7, 2.0], rowH: 0.43, fontSize: 8.3, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slBench, `${chB.n}.2. Analyse chiffrée du benchmark et de la couverture territoriale (%)`, tc.benchmark, 3.84, 1.38);
        }

        // SLIDE 6 : Double Diagramme Circulaire / Anneaux Éditables (État % & Niveau de Risque %)
        if (sec.graphiques !== false && model.type !== 'DOSSIER_INDIVIDUEL') {
            const chA = nextPptChap();
            const slDonut = pptx.addSlide();
            addHeader(slDonut, `${chA.r}. Diagrammes Circulaires (Anneaux) — État (%) & Niveau de Risque (%)`, `${an.total} alerte(s) · Graphiques natifs modifiables sous PowerPoint`);

            if (an.total > 0) {
                slDonut.addChart(pptx.ChartType.doughnut, [{
                    name: "État de l'alerte",
                    labels: an.chartEtat.map((x) => `${x.label} (${x.fullLabel})`),
                    values: an.chartEtat.map((x) => x.count)
                }], {
                    x: 0.35, y: 0.90, w: 4.50, h: 2.86,
                    holeSize: 50,
                    chartColors: an.chartEtat.map((x) => x.pptHex),
                    showTitle: true, title: `${chA.n}.1. Répartition par État (%)`, titleFontSize: 10.5, titleColor: NAVY,
                    showPercent: true, showLegend: true, legendPos: 'b', legendFontSize: 8, dataLabelFontSize: 8.5, dataLabelColor: 'FFFFFF'
                });

                slDonut.addChart(pptx.ChartType.doughnut, [{
                    name: 'Niveau de risque',
                    labels: an.chartRisque.map((x) => `${x.label} (${x.fullLabel})`),
                    values: an.chartRisque.map((x) => x.count)
                }], {
                    x: 5.15, y: 0.90, w: 4.50, h: 2.86,
                    holeSize: 50,
                    chartColors: an.chartRisque.map((x) => x.pptHex),
                    showTitle: true, title: `${chA.n}.2. Répartition par Niveau de Risque (%)`, titleFontSize: 10.5, titleColor: NAVY,
                    showPercent: true, showLegend: true, legendPos: 'b', legendFontSize: 8, dataLabelFontSize: 8.5, dataLabelColor: 'FFFFFF'
                });
            } else {
                slDonut.addText('Aucune alerte enregistrée sur la période sélectionnée (0 alerte — 0,0 %).', { x: 0.5, y: 1.9, w: 9.0, h: 0.8, fontSize: 12, color: '64748B', align: 'center' });
            }
            addTableAnalysisBox(slDonut, `${chA.n}.3. Analyse chiffrée et en pourcentages (%) des 2 diagrammes circulaires`, tc.chartEtatRisque, 3.86, 1.36);

            // SLIDE 7 : Graphique à Barres Empilées — Comparatif Territorial par État (%)
            if (an.chartGeo.items.length > 0) {
                const chG = nextPptChap();
                const slGeo = pptx.addSlide();
                addHeader(slGeo, `${chG.r}. Graphique à Barres Empilées — ${an.chartGeo.title}`, 'Empilement par État (Non clôturée · En cours · Clôturée) + Tableau des parts (%)');
                const gItems = an.chartGeo.items.slice(0, 8);
                const gLabels = gItems.map((x) => String(x.label || '').slice(0, 15));
                slGeo.addChart(pptx.ChartType.bar, [
                    { name: 'Non clôturée', labels: gLabels, values: gItems.map((x) => x.nonClot) },
                    { name: 'En cours', labels: gLabels, values: gItems.map((x) => x.encours) },
                    { name: 'Clôturée', labels: gLabels, values: gItems.map((x) => x.clot) }
                ], {
                    x: 0.35, y: 0.90, w: 5.35, h: 2.86,
                    barDir: 'col', barGrouping: 'stacked',
                    chartColors: ['DC2626', 'EAB308', '16A34A'],
                    showLegend: true, legendPos: 't', legendFontSize: 8,
                    showValue: true, dataLabelFontSize: 7.5, dataLabelColor: 'FFFFFF',
                    catAxisLabelFontSize: 7.5, valAxisLabelFontSize: 7.5
                });

                const gTbl = [[
                    { text: an.chartGeo.axisLabel, options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                    { text: 'Total', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Part (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Clôt. (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } }
                ]];
                gItems.slice(0, 7).forEach((it) => gTbl.push([String(it.label).slice(0, 18), String(it.total), it.partStr, it.tauxClotureStr]));
                slGeo.addTable(gTbl, { x: 5.82, y: 0.92, w: 3.83, colW: [1.55, 0.65, 0.80, 0.83], rowH: 0.32, fontSize: 7.9, border: { pt: 1, color: BORDER } });
                addTableAnalysisBox(slGeo, `${chG.n}.2. Analyse chiffrée du graphique comparatif à barres empilées (%)`, tc.chartGeo, 3.86, 1.36);
            }

            // SLIDE 8 : Graphique Combiné (Histogramme + Courbes) — Évolution Chronologique (%)
            if (an.timeline.buckets.length > 0) {
                const chT = nextPptChap();
                const slTime = pptx.addSlide();
                addHeader(slTime, `${chT.r}. Graphique Combiné — ${an.timeline.title}`, `Granularité ${an.timeline.granularity} · Volumes émis, Clôturées & Risques majeurs (%)`);
                const tItems = an.timeline.buckets.slice(-12);
                const tLabels = tItems.map((b) => b.label);
                const serTotal = { name: 'Total alertes', labels: tLabels, values: tItems.map((b) => b.total) };
                const serClot = { name: 'Clôturées', labels: tLabels, values: tItems.map((b) => b.clot) };
                const serMaj = { name: 'Critique + Élevé', labels: tLabels, values: tItems.map((b) => b.majeurs) };

                try {
                    slTime.addChart([
                        { type: pptx.ChartType.bar, data: [serTotal], options: { chartColors: ['0D3B8E'] } },
                        { type: pptx.ChartType.line, data: [serClot, serMaj], options: { chartColors: ['16A34A', 'DC2626'], lineSize: 2.5, lineDataSymbol: 'circle', lineDataSymbolSize: 5 } }
                    ], {
                        x: 0.35, y: 0.90, w: 5.35, h: 2.86,
                        barDir: 'col', showLegend: true, legendPos: 't', legendFontSize: 8,
                        catAxisLabelFontSize: 7.5, valAxisLabelFontSize: 7.5
                    });
                } catch (comboErr) {
                    slTime.addChart(pptx.ChartType.line, [serTotal, serClot, serMaj], {
                        x: 0.35, y: 0.90, w: 5.35, h: 2.86,
                        chartColors: ['0D3B8E', '16A34A', 'DC2626'],
                        lineSize: 2.5, showLegend: true, legendPos: 't', legendFontSize: 8
                    });
                }

                const tTbl = [[
                    { text: 'Période', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                    { text: 'Total', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Part (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                    { text: 'Clôt. (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } }
                ]];
                tItems.slice(-7).forEach((b) => tTbl.push([b.label, String(b.total), b.partStr, b.tauxClotureStr]));
                slTime.addTable(tTbl, { x: 5.82, y: 0.92, w: 3.83, colW: [1.15, 0.70, 0.98, 1.00], rowH: 0.32, fontSize: 7.9, border: { pt: 1, color: BORDER } });
                addTableAnalysisBox(slTime, `${chT.n}.2. Analyse chiffrée de l'évolution chronologique (%)`, tc.chartTimeline, 3.86, 1.36);
            }
        }

        // SLIDE 9 : Matrice Croisée État × Niveau de Risque (avec Effectifs ET % dans chaque cellule)
        if (sec.matrice && model.type !== 'DOSSIER_INDIVIDUEL') {
            const chM = nextPptChap();
            const slide4 = pptx.addSlide();
            addHeader(slide4, `${chM.r}. Matrice Croisée État × Niveau de Risque (Effectifs & %)`, model.perimetreLabel);
            const ct = an.matriceColTotals;
            const matRows = [
                [
                    { text: `${chM.n}.1. État de l'alerte`, options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                    { text: 'Critique (N · %)', options: { bold: true, fill: RED, color: 'FFFFFF', align: 'center' } },
                    { text: 'Élevé (N · %)', options: { bold: true, fill: 'C2410C', color: 'FFFFFF', align: 'center' } },
                    { text: 'Moyen (N · %)', options: { bold: true, fill: AMBER, color: 'FFFFFF', align: 'center' } },
                    { text: 'Faible (N · %)', options: { bold: true, fill: GREEN, color: 'FFFFFF', align: 'center' } },
                    { text: 'Total État (N · %)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } }
                ]
            ];
            an.matriceRows.forEach((mr) => {
                matRows.push([
                    { text: mr.label, options: { bold: true } },
                    { text: mr.cells.CRITIQUE.text, options: { bold: true, color: RED, align: 'center' } },
                    { text: mr.cells.ELEVE.text, options: { align: 'center' } },
                    { text: mr.cells.MOYEN.text, options: { align: 'center' } },
                    { text: mr.cells.FAIBLE.text, options: { align: 'center' } },
                    { text: mr.totalText, options: { bold: true, fill: 'F1F5F9', align: 'center' } }
                ]);
            });
            matRows.push([
                { text: 'Total par risque', options: { bold: true, fill: INFO_BG, color: NAVY } },
                { text: ct.CRITIQUE.text, options: { bold: true, fill: INFO_BG, color: RED, align: 'center' } },
                { text: ct.ELEVE.text, options: { bold: true, fill: INFO_BG, color: 'C2410C', align: 'center' } },
                { text: ct.MOYEN.text, options: { bold: true, fill: INFO_BG, color: AMBER, align: 'center' } },
                { text: ct.FAIBLE.text, options: { bold: true, fill: INFO_BG, color: GREEN, align: 'center' } },
                { text: `${an.total} (100,0 %)`, options: { bold: true, fill: INFO_BG, color: NAVY, align: 'center' } }
            ]);
            slide4.addTable(matRows, { x: 0.35, y: 0.94, w: 9.3, rowH: 0.47, fontSize: 9.2, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slide4, `${chM.n}.2. Analyse chiffrée et en pourcentages (%) de la matrice des risques`, tc.matrice, 3.56, 1.66);
        }

        // SLIDE 10 : Diagramme Pareto & Tableau des Causes Racines par Processus (%)
        if (sec.domaines && model.type !== 'DOSSIER_INDIVIDUEL' && an.byDomaine.length > 0) {
            const chD = nextPptChap();
            const slideDom = pptx.addSlide();
            addHeader(slideDom, `${chD.r}. Diagramme de Pareto & Causes Racines par Processus Métier (%)`, model.perimetreLabel);
            const topD = an.byDomaine.slice(0, 6);
            slideDom.addChart(pptx.ChartType.bar, [{
                name: 'Alertes',
                labels: topD.map((d) => `${d.domaine.slice(0, 20)} (${d.partStr})`),
                values: topD.map((d) => d.total)
            }], {
                x: 0.35, y: 0.92, w: 4.35, h: 2.80, barDir: 'bar', chartColors: [NAVY_SOFT], showLegend: false,
                showValue: true, dataLabelFontSize: 8, title: `${chD.n}.1. Diagramme par processus (%)`, showTitle: true, titleFontSize: 10
            });
            const domRows = [[
                { text: 'Processus métier', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Nb', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Part (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Cumul (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Clôt. (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } }
            ]];
            topD.forEach((d) => domRows.push([d.domaine.slice(0, 26), String(d.total), d.partStr, d.cumulStr, d.tauxClotureStr]));
            slideDom.addTable(domRows, { x: 4.82, y: 0.94, w: 4.83, colW: [1.95, 0.55, 0.78, 0.78, 0.77], rowH: 0.35, fontSize: 8.1, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slideDom, `${chD.n}.2. Analyse chiffrée des vulnérabilités sectorielles et Pareto (%)`, tc.domaines, 3.84, 1.38);
        }

        // SLIDE 11 : Synthèse & Classement Territorial par Région (Effectifs & %)
        if (sec.regions !== false && model.type !== 'DOSSIER_INDIVIDUEL' && an.byRegion.length > 0 && model.modePpt !== 'FLASH') {
            const chR = nextPptChap();
            const slReg = pptx.addSlide();
            addHeader(slReg, `${chR.r}. Synthèse & Classement Territorial par Région (Effectifs & %)`, model.perimetreLabel);
            const rRows = [[
                { text: 'Rang', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Région', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Total', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Part (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Clôt.', options: { bold: true, fill: GREEN, color: 'FFFFFF', align: 'center' } },
                { text: 'EC', options: { bold: true, fill: AMBER, color: 'FFFFFF', align: 'center' } },
                { text: 'Non cl.', options: { bold: true, fill: RED, color: 'FFFFFF', align: 'center' } },
                { text: 'Crit.+Él. (%)', options: { bold: true, fill: RED, color: 'FFFFFF', align: 'center' } },
                { text: 'Centres (% parc)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Clôture (%)', options: { bold: true, fill: GREEN, color: 'FFFFFF', align: 'center' } }
            ]];
            an.byRegion.slice(0, 8).forEach((r, idx) => {
                rRows.push([`#${idx + 1}`, r.region.slice(0, 18), String(r.total), r.partStr, String(r.clot), String(r.encours), String(r.nonClot), r.majeursStr, r.couvertureRegStr, r.tauxClotureStr]);
            });
            slReg.addTable(rRows, { x: 0.35, y: 0.90, w: 9.3, colW: [0.55, 1.55, 0.65, 0.85, 0.60, 0.55, 0.65, 1.30, 1.55, 1.05], rowH: 0.31, fontSize: 7.8, border: { pt: 1, color: BORDER }, align: 'center' });
            addTableAnalysisBox(slReg, `${chR.n}.2. Analyse chiffrée et comparative inter-régionale (%)`, tc.regions, 3.86, 1.36);
        }

        // SLIDE 12 : Top Centres les Plus Exposés (Effectifs & %)
        if (sec.topZones && model.type !== 'DOSSIER_INDIVIDUEL' && an.byCentre.length > 0) {
            const chC = nextPptChap();
            const slideTop = pptx.addSlide();
            addHeader(slideTop, `${chC.r}. Classement des Top Centres les Plus Exposés (Effectifs & %)`, model.perimetreLabel);
            const rows = [[
                { text: 'Rang', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Centre / Agence', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Région', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Total', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Part (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Non cl.', options: { bold: true, fill: RED, color: 'FFFFFF', align: 'center' } },
                { text: 'Crit.+Él. (%)', options: { bold: true, fill: RED, color: 'FFFFFF', align: 'center' } },
                { text: 'Clôture (%)', options: { bold: true, fill: GREEN, color: 'FFFFFF', align: 'center' } }
            ]];
            an.byCentre.slice(0, 7).forEach((ct, idx) => rows.push([`#${idx + 1}`, ct.centre.slice(0, 26), String(ct.region || '').slice(0, 16), String(ct.total), ct.partStr, String(ct.nonClot), ct.majeursStr, ct.tauxClotureStr]));
            slideTop.addTable(rows, { x: 0.35, y: 0.92, w: 9.3, colW: [0.60, 2.35, 1.45, 0.70, 0.95, 0.75, 1.40, 1.10], rowH: 0.33, fontSize: 8.2, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slideTop, `${chC.n}.2. Analyse chiffrée de la concentration territoriale par centre (%)`, tc.topZones, 3.84, 1.38);
        }

        // SLIDE 13 : Diagramme & Tableau Activité des Contrôleurs (Effectifs & %)
        if (sec.controleurs !== false && model.type !== 'DOSSIER_INDIVIDUEL' && an.byControleur.length > 0 && model.modePpt !== 'FLASH') {
            const chCt = nextPptChap();
            const slCtrl = pptx.addSlide();
            addHeader(slCtrl, `${chCt.r}. Diagramme & Tableau d'Activité des Contrôleurs (Effectifs & %)`, model.perimetreLabel);
            const topCt = an.byControleur.slice(0, 7);
            const ctLabels = topCt.map((x) => String(x.controleur).slice(0, 16));
            slCtrl.addChart(pptx.ChartType.bar, [
                { name: 'Clôturée', labels: ctLabels, values: topCt.map((x) => x.clot) },
                { name: 'En cours', labels: ctLabels, values: topCt.map((x) => x.encours) },
                { name: 'Non clôturée', labels: ctLabels, values: topCt.map((x) => x.nonClot) }
            ], {
                x: 0.35, y: 0.90, w: 4.35, h: 2.84,
                barDir: 'bar', barGrouping: 'stacked',
                chartColors: ['16A34A', 'EAB308', 'DC2626'],
                showLegend: true, legendPos: 't', legendFontSize: 7.8, showValue: true, dataLabelFontSize: 7.5
            });

            const ctRows = [[
                { text: 'Contrôleur', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Alertes', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Part (%)', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Suivis 2ᵉ', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } },
                { text: 'Clôt. (%)', options: { bold: true, fill: GREEN, color: 'FFFFFF', align: 'center' } }
            ]];
            topCt.forEach((ct) => ctRows.push([ct.controleur.slice(0, 20), String(ct.total), ct.partStr, ct.suivisStr, ct.tauxClotureStr]));
            slCtrl.addTable(ctRows, { x: 4.82, y: 0.92, w: 4.83, colW: [1.55, 0.65, 0.80, 1.03, 0.80], rowH: 0.33, fontSize: 7.9, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slCtrl, `${chCt.n}.2. Analyse chiffrée de l'activité et du taux de recontrôle (%)`, tc.controleurs, 3.86, 1.36);
        }

        // SLIDE 14 : Vigilance & Plan d'Action Managérial SMART
        if (sec.recommandations) {
            const chRec = nextPptChap();
            const slide6 = pptx.addSlide();
            addHeader(slide6, `${chRec.r}. Points de Vigilance & Plan d'Action Managérial Recommandé`, model.perimetreLabel);
            slide6.addShape(pptx.ShapeType.roundRect, { x: 0.35, y: 0.98, w: 4.5, h: 4.18, fill: { color: 'FEF2F2' }, line: { color: RED, pt: 1 } });
            slide6.addText(`${chRec.n}.1. DIAGNOSTIC DES ZONES DE VIGILANCE`, { x: 0.5, y: 1.10, w: 4.2, h: 0.28, fontSize: 10.0, bold: true, color: RED });
            slide6.addText((s.pointsVigilance || []).map((t) => `• ${t}`).join('\n\n'), { x: 0.5, y: 1.44, w: 4.2, h: 3.58, fontSize: 9.2, color: DARK, valign: 'top' });

            slide6.addShape(pptx.ShapeType.roundRect, { x: 5.05, y: 0.98, w: 4.6, h: 4.18, fill: { color: 'F0FDF4' }, line: { color: GREEN, pt: 1 } });
            slide6.addText(`${chRec.n}.2. RECOMMANDATIONS SMART & PRIORITÉS`, { x: 5.2, y: 1.10, w: 4.3, h: 0.28, fontSize: 10.0, bold: true, color: GREEN });
            slide6.addText((s.prioritesManageriales || []).map((t) => `• ${t}`).join('\n\n'), { x: 5.2, y: 1.44, w: 4.3, h: 3.58, fontSize: 9.2, color: DARK, valign: 'top' });
        }

        // SLIDE 15 : Focus Portefeuille des Alertes Prioritaires Ouvertes & Registre (%)
        const pptTableSource = model.type === 'DOSSIER_INDIVIDUEL'
            ? (model.historiqueCentre || [])
            : (an.openPriorities.length > 0 ? an.openPriorities : (model.alertesN || []));
        if (sec.tableauAlertes && model.modePpt !== 'FLASH' && pptTableSource.length > 0) {
            const chTb = nextPptChap();
            const slide7 = pptx.addSlide();
            addHeader(
                slide7,
                model.type === 'DOSSIER_INDIVIDUEL'
                    ? `${chTb.r}. Historique Multi-Années du Centre`
                    : `${chTb.r}. Focus Portefeuille des Alertes Prioritaires (${an.openPriorities.length} ouvertes — ${fmtNum1FR(an.ouvertesPct)} %)`,
                `${Math.min(6, pptTableSource.length)} dossier(s) affiché(s) sur ${pptTableSource.length}`
            );
            const sorted = pptTableSource.slice(0, 6);
            const rows = [[
                { text: 'Date', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Région', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Centre', options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: "Objet de l'alerte", options: { bold: true, fill: NAVY, color: 'FFFFFF' } },
                { text: 'Risque', options: { bold: true, fill: RED, color: 'FFFFFF', align: 'center' } },
                { text: 'État', options: { bold: true, fill: NAVY, color: 'FFFFFF', align: 'center' } }
            ]];
            sorted.forEach((a) => rows.push([
                formatDateFR(a.dateAlerte),
                String(a.regionConcernee || '').slice(0, 14),
                String(a.centreConcerne || '').slice(0, 20),
                String(a.objet || '').slice(0, 44),
                RISQUE_LABELS[a.niveauRisque] || '',
                ETAT_LABELS[a.etatAlerte] || ''
            ]));
            slide7.addTable(rows, { x: 0.35, y: 0.94, w: 9.3, colW: [1.05, 1.25, 1.75, 3.35, 0.90, 1.00], rowH: 0.36, fontSize: 8.3, border: { pt: 1, color: BORDER } });
            addTableAnalysisBox(slide7, `${chTb.n}.2. Analyse chiffrée et en pourcentages (%) du portefeuille prioritaire`, tc.priorities || tc.tableauAlertes, 3.78, 1.44);
        }

        // SLIDE AVANT-DERNIÈRE : Conclusion Générale Détaillée & Feuille de Route (3 sous-paragraphes)
        const chEnd = nextPptChap();
        const slideConcl = pptx.addSlide();
        addHeader(slideConcl, `${chEnd.r}. Conclusion Générale, Arbitrages & Dispositif de Suivi`, `${model.perimetreLabel} · Échéancier chiffré J+7 · J+30 · J+90`);
        conclParas.slice(0, 3).forEach((p, idx) => {
            const y = 0.94 + idx * 1.43;
            slideConcl.addShape(pptx.ShapeType.roundRect, { x: 0.35, y, w: 9.3, h: 1.32, fill: { color: idx === 1 ? 'FFFDF5' : LIGHT }, line: { color: idx === 1 ? GOLD : BORDER, pt: 1 } });
            slideConcl.addShape(pptx.ShapeType.rect, { x: 0.35, y, w: 0.09, h: 1.32, fill: { color: idx === 0 ? NAVY : (idx === 1 ? GOLD : GREEN) } });
            slideConcl.addText(`${chEnd.n}.${idx + 1}. ${p.titre}`, { x: 0.54, y: y + 0.06, w: 8.9, h: 0.24, fontSize: 9.8, bold: true, color: NAVY, fontFace: 'Calibri' });
            slideConcl.addText(p.texte, { x: 0.54, y: y + 0.31, w: 8.9, h: 0.95, fontSize: 8.4, color: DARK, fontFace: 'Calibri', valign: 'top', breakLine: true });
        });

        // SLIDE FINALE : Visa & Traçabilité
        const slideLast = pptx.addSlide();
        addHeader(slideLast, 'Visa de Validation Humaine & Traçabilité Officielle', 'Gouvernance Humaine Souveraine — Barid Al-Maghrib');
        slideLast.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 1.30, w: 8.6, h: 3.35, fill: { color: 'FFFBEB' }, line: { color: GOLD, pt: 2 } });
        slideLast.addText(
            `VISA OFFICIEL DE VALIDATION\n\n` +
            `• Source : Agent Contrôleur IA (AC) — Centre de rapports et présentation (Word-PDF-PPT)\n` +
            `• Modèle & Forme : ${model.modelInfo ? model.modelInfo.label : 'Contrôle'} (${model.formInfo ? model.formInfo.shortLabel : 'Standard'})\n` +
            `• Périmètre : ${model.perimetreLabel}\n` +
            `• Période comparée : ${model.periodeLabel} vs ${model.periodePrecedenteLabel}\n` +
            `• Validateur : ${model.validateur.username} (${model.validateur.fonction} — ${model.validateur.region})\n` +
            `• Date et heure de validation : ${model.validateur.dateValidation}`,
            { x: 1.0, y: 1.48, w: 8.0, h: 2.95, fontSize: 11.2, color: NAVY, fontFace: 'Calibri', valign: 'middle' }
        );

        const filename = `${sanitizeFilename(model.titre)}_${toISO(new Date())}.pptx`;
        await pptx.writeFile({ fileName: filename });
        logExportAudit(model, 'POWERPOINT (.pptx)');
        return { success: true, format: 'PPTX', filename };
    }

    // =========================================================================
    // 8. ATELIER MODAL INTERACTIF — CENTRE DE RAPPORTS ET PRÉSENTATION (WORD-PDF-PPT)
    // =========================================================================

    function ouvrirStudioRapports(options) {
        if (typeof document === 'undefined') return;
        const IA = globalScope.AgentControleurIA;
        if (!IA) { alert('Module AgentControleurIA non chargé.'); return; }

        const opts = options || {};
        const user = opts.user || getCurrentUserSafe() || { username: 'utilisateur', fonction: 'Contrôleur Permanent', region: 'SIEGE', role: 'CONTROLEUR' };
        const isSiege = isSiegeUserSafe(user);
        const allAlerts = chargerAlertesDisponibles(opts.alertes);
        const initialType = opts.type && REPORT_TYPES[opts.type] ? opts.type : (opts.fiche ? 'DOSSIER_INDIVIDUEL' : 'MENSUEL');
        const initialModel = opts.modeleRapport && REPORT_MODELS[opts.modeleRapport] ? opts.modeleRapport : (opts.fiche ? 'INCIDENT_ENQUETE' : 'CONTROLE_AUDIT');
        const initialForm = opts.formeRapport && REPORT_FORMS[opts.formeRapport] ? opts.formeRapport : 'DETAILLE';

        const prev = document.getElementById('ac-studio-overlay');
        if (prev) prev.remove();

        const initDates = getDefaultDateRangeForType(initialType);
        const initDebut = opts.dateDebut || initDates.dateDebut;
        const initFin = opts.dateFin || initDates.dateFin;
        const regionKeys = Object.keys(IA.CENTRES_PAR_REGION).filter((r) => r !== 'SIEGE');
        let activeDirectionTpl = getSavedDirectionTemplate();

        const overlay = document.createElement('div');
        overlay.id = 'ac-studio-overlay';
        overlay.className = 'ac-modal-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');

        overlay.innerHTML = `
        <div class="ac-studio-modal">
            <div class="ac-studio-header">
                <div class="ac-studio-brand">
                    <img src="${escapeHtml(IA.IDENTITY.avatarPath)}" alt="Agent Contrôleur IA" class="ac-avatar-sm">
                    <div>
                        <div class="ac-studio-title">Centre de rapports et présentation (Word-PDF-PPT) — Agent Contrôleur IA (AC)</div>
                        <div class="ac-studio-sub">Tous les tableaux + graphiques + diagrammes (Anneaux, Barres empilées, Chronologie, Jauges, Pareto) + analyses chiffrées &amp; pourcentages (%) · Word · PDF · PPTX</div>
                    </div>
                </div>
                <button type="button" class="ac-btn-close" id="ac-studio-close" title="Fermer">✕</button>
            </div>

            <div class="ac-stepper">
                <div class="ac-step active" data-step="1"><span>1</span> Modèle &amp; Périmètre</div>
                <div class="ac-step" data-step="2"><span>2</span> Compilation &amp; N vs N-1</div>
                <div class="ac-step" data-step="3"><span>3</span> Prévisualisation &amp; Édition</div>
                <div class="ac-step" data-step="4"><span>4</span> Visa &amp; Export</div>
            </div>

            <div class="ac-studio-body">
                <div id="ac-studio-step1">
                    <div class="ac-form-grid">
                        <div class="ac-field">
                            <label for="ac-rep-modele">Modèle de rapport professionnel (Objectif)</label>
                            <select id="ac-rep-modele" class="ac-input">
                                ${Object.values(REPORT_MODELS).map((m) => `<option value="${m.id}" ${m.id === initialModel ? 'selected' : ''}>${escapeHtml(m.label)}</option>`).join('')}
                            </select>
                            <small id="ac-rep-modele-hint" class="ac-hint"></small>
                        </div>

                        <div class="ac-field">
                            <label for="ac-rep-forme">Forme &amp; Destinataire</label>
                            <select id="ac-rep-forme" class="ac-input">
                                ${Object.values(REPORT_FORMS).map((f) => `<option value="${f.id}" ${f.id === initialForm ? 'selected' : ''}>${escapeHtml(f.label)}</option>`).join('')}
                            </select>
                        </div>

                        <div class="ac-field">
                            <label for="ac-rep-type">Périodicité / Type de livrable</label>
                            <select id="ac-rep-type" class="ac-input">
                                ${Object.values(REPORT_TYPES).map((t) => `<option value="${t.id}" ${t.id === initialType ? 'selected' : ''}>${escapeHtml(t.label)}</option>`).join('')}
                            </select>
                            <small id="ac-rep-type-hint" class="ac-hint"></small>
                        </div>

                        <div class="ac-field">
                            <label for="ac-rep-niveau">Périmètre d'analyse ${!isSiege ? '(verrouillé à votre région)' : ''}</label>
                            <select id="ac-rep-niveau" class="ac-input">
                                ${isSiege ? `<option value="NATIONAL" ${(!opts.niveau || opts.niveau === 'NATIONAL') ? 'selected' : ''}>National (Siège &amp; 10 Régions)</option>` : ''}
                                <option value="REGION" ${(opts.niveau === 'REGION' || (!isSiege && opts.niveau !== 'CENTRE')) ? 'selected' : ''}>Direction Régionale</option>
                                <option value="CENTRE" ${opts.niveau === 'CENTRE' ? 'selected' : ''}>Centre spécifique</option>
                            </select>
                        </div>

                        <div class="ac-field" id="ac-rep-region-wrap">
                            <label for="ac-rep-region">Région</label>
                            <select id="ac-rep-region" class="ac-input" ${!isSiege ? 'disabled' : ''}>
                                ${regionKeys.map((rk) => `<option value="${rk}" ${(opts.region || user.region) === rk ? 'selected' : ''}>${escapeHtml(IA.REGION_LABELS[rk] || rk)}</option>`).join('')}
                            </select>
                        </div>

                        <div class="ac-field" id="ac-rep-centre-wrap" style="display:none;">
                            <label for="ac-rep-centre">Centre</label>
                            <select id="ac-rep-centre" class="ac-input"></select>
                        </div>

                        <div class="ac-field" id="ac-rep-debut-wrap">
                            <label for="ac-rep-debut">📅 Date début (Agenda)</label>
                            <input type="date" id="ac-rep-debut" class="ac-input" value="${initDebut}">
                            <small id="ac-rep-n1-preview" class="ac-hint" style="color:#1B365D;font-weight:700;"></small>
                        </div>

                        <div class="ac-field" id="ac-rep-fin-wrap">
                            <label for="ac-rep-fin">📅 Date fin (Agenda)</label>
                            <input type="date" id="ac-rep-fin" class="ac-input" value="${initFin}">
                            <small class="ac-hint">Modifiable librement depuis l'agenda ; le comparatif N-1 est recalculé automatiquement.</small>
                        </div>

                        <div class="ac-field">
                            <label for="ac-rep-ppt-mode">Format PowerPoint (.pptx)</label>
                            <select id="ac-rep-ppt-mode" class="ac-input">
                                <option value="FLASH">Flash (10–12 slides : Graphiques clés + Synthèse %)</option>
                                <option value="STANDARD">Standard (14–16 slides : Comité + Graphiques &amp; Tableaux %)</option>
                                <option value="COMPLET" selected>Complet (16–17 slides : Tous tableaux, graphiques, diagrammes &amp; analyses %)</option>
                            </select>
                        </div>
                    </div>

                    <!-- ESPACE MODÈLE TYPE DIRECTION (TÉLÉCHARGER VIERGE OU IMPORTER MODÈLE DIRECTION) -->
                    <div class="ac-edit-block" style="margin-top:10px;background:#EFF6FF;border-color:#93C5FD;">
                        <div style="font-size:0.84rem;font-weight:800;color:#1B365D;margin-bottom:6px;">
                            Modèles Types de la Direction (Word / PDF / PowerPoint)
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
                            <span style="font-size:0.78rem;font-weight:700;color:#334155;">Télécharger la trame vierge du modèle choisi :</span>
                            <button type="button" class="ac-btn ac-btn-word" id="ac-dl-tpl-word" style="padding:5px 10px;font-size:0.76rem;">⬇ Modèle Word (.doc)</button>
                            <button type="button" class="ac-btn ac-btn-pdf" id="ac-dl-tpl-pdf" style="padding:5px 10px;font-size:0.76rem;">⬇ Modèle PDF</button>
                            <button type="button" class="ac-btn ac-btn-ppt" id="ac-dl-tpl-ppt" style="padding:5px 10px;font-size:0.76rem;">⬇ Modèle PowerPoint (.pptx)</button>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px dashed #93C5FD;padding-top:8px;">
                            <label style="font-size:0.78rem;font-weight:700;color:#1B365D;">Importer un modèle officiel fourni par votre Direction (.docx, .doc, .html, .txt) :</label>
                            <input type="file" id="ac-upload-dir-tpl" accept=".docx,.doc,.html,.htm,.txt,.md,.json" style="font-size:0.78rem;">
                            <button type="button" class="ac-btn ac-btn-ghost" id="ac-clear-dir-tpl" style="padding:4px 9px;font-size:0.74rem;display:${activeDirectionTpl ? '' : 'none'};">Retirer le modèle importé</button>
                        </div>
                        <div id="ac-dir-tpl-status" class="ac-hint" style="margin-top:5px;font-weight:700;color:#1B365D;">
                            ${activeDirectionTpl ? `✓ Modèle Direction actif : ${escapeHtml(activeDirectionTpl.nom)} (${(activeDirectionTpl.sections || []).length} rubriques détectées)` : 'Aucun modèle Direction personnalisé importé (la trame Barid Al-Maghrib du modèle choisi sera utilisée).'}
                        </div>
                    </div>

                    <div class="ac-studio-actions" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;">
                        <button type="button" class="ac-btn ac-btn-gold" id="ac-btn-open-improve-from-step1" title="Compiler le rapport (directement ou avec votre modèle Direction importé) et ouvrir l'espace de dialogue avec l'Agent IA pour proposer vos améliorations">
                            💬 Proposer votre amélioration (avec l'Agent IA)
                        </button>
                        <button type="button" class="ac-btn ac-btn-primary" id="ac-btn-compile">
                            Compiler les données &amp; Prévisualiser (Étape 2 → 3)
                        </button>
                    </div>
                </div>

                <!-- ÉTAPES 3 & 4 : PRÉVISUALISATION DÉTAILLÉE, ÉDITION LIBRE & VISA -->
                <div id="ac-studio-preview" style="display:none;">
                    <div class="ac-preview-toolbar" style="flex-wrap:wrap;gap:8px;">
                        <button type="button" class="ac-btn ac-btn-ghost" id="ac-btn-back-step1">← Modifier modèle / paramètres</button>
                        <button type="button" class="ac-btn ac-btn-gold" id="ac-btn-propose-report-improve" style="font-weight:800;border-width:2px;" title="Ouvrir l'espace de dialogue avec Agent Contrôleur IA pour proposer vos améliorations sur ce rapport ou l'adapter à un modèle importé">💬 Proposer votre amélioration</button>
                        <span class="ac-badge-info" id="ac-preview-meta-pill"></span>
                    </div>

                    <!-- ESPACE DIALOGUE INTERACTIF : PROPOSER VOTRE AMÉLIORATION AVEC AGENT CONTRÔLEUR IA -->
                    <div id="ac-report-improve-box" style="display:none;margin:10px 0 12px;padding:12px 14px;background:#F8FAFC;border:2px solid #0D3B8E;border-radius:12px;box-shadow:0 6px 18px rgba(8,37,103,0.12);">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;padding-bottom:7px;border-bottom:1.5px solid #CBD5E1;">
                            <div>
                                <div style="font-size:0.88rem;font-weight:800;color:#082567;">💬 Proposer votre amélioration — Dialogue interactif avec Agent Contrôleur IA (AC)</div>
                                <div id="ac-rep-imp-sub" style="font-size:0.75rem;color:#334155;font-weight:600;margin-top:2px;">Communiquez librement avec l'Agent IA pour perfectionner ce rapport directement ou l'aligner sur votre modèle importé (Word · PDF · PPTX).</div>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                <span id="ac-rep-imp-tpl-badge" style="display:none;font-size:0.71rem;font-weight:800;padding:3px 8px;border-radius:999px;background:#FEF3C7;color:#92400E;border:1px solid #F59E0B;"></span>
                                <span id="ac-rep-imp-engine-badge" style="font-size:0.71rem;font-weight:800;padding:3px 8px;border-radius:999px;background:#EFF6FF;color:#1E3A8A;border:1px solid #93C5FD;"></span>
                                <button type="button" class="ac-btn ac-btn-ghost" id="ac-rep-imp-close" style="padding:3px 9px;font-size:0.74rem;">Masquer ▲</button>
                            </div>
                        </div>

                        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
                            <label for="ac-rep-imp-target" style="font-size:0.77rem;font-weight:800;color:#082567;">Zone à améliorer :</label>
                            <select id="ac-rep-imp-target" class="ac-input" style="max-width:340px;padding:5px 8px;font-size:0.78rem;">
                                <option value="TOUT">Tout le rapport (Intro + Synthèse + Analyses + Plan d'action + Conclusion)</option>
                                <option value="MODELE_IMPORTE">Adapter tout le rapport au modèle Direction importé</option>
                                <option value="INTRO">Introduction générale uniquement</option>
                                <option value="SYNTHESE">Synthèse exécutive uniquement</option>
                                <option value="ANALYSES">Analyses chiffrées (%) des graphiques &amp; tableaux</option>
                                <option value="PLAN_ACTION">Points de vigilance &amp; Recommandations SMART</option>
                                <option value="CONCLUSION">Conclusion générale &amp; Feuille de route (J+7 / J+30 / J+90)</option>
                            </select>
                            <button type="button" class="ac-btn ac-btn-ghost" id="ac-rep-imp-undo" style="display:none;padding:5px 10px;font-size:0.75rem;margin-left:auto;">↩ Annuler dernière amélioration</button>
                        </div>

                        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:9px;">
                            <button type="button" class="ac-btn ac-btn-outline" data-imp-chip="Rends ce rapport plus détaillé, structuré et approfondi pour une présentation en Comité de Direction." style="padding:4px 9px;font-size:0.73rem;">+ Plus détaillé (Comité Direction)</button>
                            <button type="button" class="ac-btn ac-btn-outline" data-imp-chip="Adapte intégralement la structure, les titres et le style du rapport au modèle officiel importé par la Direction." style="padding:4px 9px;font-size:0.73rem;">+ Adapter au modèle importé</button>
                            <button type="button" class="ac-btn ac-btn-outline" data-imp-chip="Renforce l'analyse chiffrée en intégrant le taux de conformité, les pourcentages clés et des indicateurs de performance." style="padding:4px 9px;font-size:0.73rem;">+ Taux de conformité &amp; %</button>
                            <button type="button" class="ac-btn ac-btn-outline" data-imp-chip="Adopte un ton plus formel et institutionnel Barid Al-Maghrib avec un plan d'action SMART chiffré (responsables et échéances J+7 / J+30 / J+90)." style="padding:4px 9px;font-size:0.73rem;">+ Ton institutionnel &amp; Plan SMART</button>
                            <button type="button" class="ac-btn ac-btn-outline" data-imp-chip="Mets davantage l'accent sur les risques critiques ouverts, les récurrences multi-années et les actions d'inspection immédiates." style="padding:4px 9px;font-size:0.73rem;">+ Focus risques critiques</button>
                            <button type="button" class="ac-btn ac-btn-outline" data-imp-chip="Propose une synthèse exécutive plus concise et percutante (format Executive Summary) orientée décision." style="padding:4px 9px;font-size:0.73rem;">+ Plus concis (Executive)</button>
                        </div>

                        <div id="ac-rep-imp-history" style="max-height:175px;overflow-y:auto;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:0.79rem;line-height:1.45;">
                            <div style="color:#475569;"><strong>🤖 Agent Contrôleur IA (AC) :</strong> Votre rapport est prêt. Décrivez ci-dessous toute amélioration souhaitée (style, ajout d'indicateurs, adaptation à votre modèle importé, approfondissement d'une section…) et je mettrai le rapport à jour immédiatement pour vos exports Word, PDF et PowerPoint.</div>
                        </div>

                        <div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;">
                            <textarea id="ac-rep-imp-input" class="ac-textarea" rows="2" style="flex:1;min-width:240px;font-size:0.82rem;" placeholder="Écrivez votre proposition d'amélioration à l'Agent IA (ex. : « Ajoute une analyse du taux de conformité par région, respecte les rubriques de mon modèle importé, renforce la conclusion… ») — Ctrl+Entrée pour valider"></textarea>
                            <button type="button" class="ac-btn ac-btn-primary" id="ac-rep-imp-send" style="padding:9px 15px;font-weight:800;white-space:nowrap;">✅ Valider &amp; Améliorer</button>
                        </div>
                    </div>

                    <div class="ac-preview-kpi-grid" id="ac-preview-kpis"></div>

                    <div class="ac-edit-block">
                        <div class="ac-field">
                            <label for="ac-edit-titre">Titre du document (modifiable librement)</label>
                            <input type="text" id="ac-edit-titre" class="ac-input">
                        </div>
                        <div class="ac-field">
                            <label for="ac-edit-intro">I. Introduction Générale détaillée (3 sous-paragraphes structurés — modifiable librement)</label>
                            <textarea id="ac-edit-intro" class="ac-textarea" rows="5"></textarea>
                        </div>
                        <div class="ac-field">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                                <label for="ac-edit-synthese" style="margin:0;">II. Synthèse Exécutive rédigée par AC selon le modèle choisi (modifiable librement)</label>
                                <button type="button" class="ac-btn ac-btn-gold" id="ac-btn-enrich-report-ai" style="padding:4px 10px;font-size:0.74rem;" title="Utiliser l'IA Générative (Gemini / ChatGPT / Groq) pour élever la rédaction de la synthèse, des points de vigilance et des priorités">🧠 Enrichir par IA Générative</button>
                            </div>
                            <textarea id="ac-edit-synthese" class="ac-textarea" rows="4"></textarea>
                        </div>
                        <div class="ac-field">
                            <label>III–XII. Analyses chiffrées &amp; pourcentages (%) intégrés sous chaque graphique, diagramme et tableau (Word · PDF · PPTX)</label>
                            <div id="ac-preview-table-analyses" style="background:#EFF6FF;border:1px solid #BFDBFE;border-left:4px solid #1D4ED8;border-radius:8px;padding:10px 12px;font-size:0.79rem;color:#0F172A;max-height:195px;overflow-y:auto;line-height:1.48;"></div>
                        </div>
                        <div class="ac-form-grid">
                            <div class="ac-field">
                                <label for="ac-edit-vigilance">Points de vigilance (1 point par ligne)</label>
                                <textarea id="ac-edit-vigilance" class="ac-textarea" rows="4"></textarea>
                            </div>
                            <div class="ac-field">
                                <label for="ac-edit-recos">Recommandations &amp; priorités (1 point par ligne)</label>
                                <textarea id="ac-edit-recos" class="ac-textarea" rows="4"></textarea>
                            </div>
                        </div>
                        <div class="ac-field">
                            <label for="ac-edit-conclusion">XIII. Conclusion Générale détaillée &amp; Feuille de route chiffrée J+7 · J+30 · J+90 (3 sous-paragraphes — modifiable librement)</label>
                            <textarea id="ac-edit-conclusion" class="ac-textarea" rows="5"></textarea>
                        </div>
                    </div>

                    <div class="ac-sections-check">
                        <strong>Tableaux, graphiques, diagrammes &amp; analyses (%) à inclure :</strong>
                        <label><input type="checkbox" id="ac-sec-kpi" checked> KPIs, 4 Jauges (%) &amp; Comparatif N vs N-1</label>
                        <label><input type="checkbox" id="ac-sec-graphiques" checked> Graphiques &amp; Diagrammes (Anneaux État/Risque %, Barres empilées, Chronologie)</label>
                        <label><input type="checkbox" id="ac-sec-benchmark" checked> Benchmark &amp; Couverture territoriale (%)</label>
                        <label><input type="checkbox" id="ac-sec-matrice" checked> Matrice État × Risque (Effectifs &amp; %)</label>
                        <label><input type="checkbox" id="ac-sec-domaines" checked> Diagramme Pareto &amp; Processus (%)</label>
                        <label><input type="checkbox" id="ac-sec-regions" checked> Classement par Région (%)</label>
                        <label><input type="checkbox" id="ac-sec-top" checked> Top Centres exposés (%)</label>
                        <label><input type="checkbox" id="ac-sec-controleurs" checked> Diagramme &amp; Activité Contrôleurs (%)</label>
                        <label><input type="checkbox" id="ac-sec-recos" checked> Vigilance &amp; Plan d'action SMART</label>
                        <label><input type="checkbox" id="ac-sec-table" checked> Alertes prioritaires ouvertes (%) &amp; Registre</label>
                    </div>

                    <div class="ac-visa-panel">
                        <div class="ac-visa-head">Étape 4 — Validation Humaine Obligatoire avant tout Export</div>
                        <label class="ac-visa-check">
                            <input type="checkbox" id="ac-visa-confirm">
                            <span>Je confirme avoir relu, vérifié et validé ce livrable en tant que <strong>${escapeHtml(user.username)}</strong> (${escapeHtml(user.fonction || user.role)} — ${escapeHtml(user.region)}). Mon visa figurera officiellement sur le document généré.</span>
                        </label>
                        <div class="ac-export-buttons">
                            <button type="button" class="ac-btn ac-btn-word" id="ac-export-word" disabled>Valider &amp; Générer Word (.doc)</button>
                            <button type="button" class="ac-btn ac-btn-pdf" id="ac-export-pdf" disabled>Valider &amp; Générer PDF (.pdf)</button>
                            <button type="button" class="ac-btn ac-btn-ppt" id="ac-export-ppt" disabled>Valider &amp; Générer PowerPoint (.pptx)</button>
                        </div>
                        <div id="ac-export-status" class="ac-export-status"></div>
                    </div>
                </div>
            </div>
        </div>`;

        document.body.appendChild(overlay);

        const elModele = overlay.querySelector('#ac-rep-modele');
        const elModeleHint = overlay.querySelector('#ac-rep-modele-hint');
        const elForme = overlay.querySelector('#ac-rep-forme');
        const elType = overlay.querySelector('#ac-rep-type');
        const elHint = overlay.querySelector('#ac-rep-type-hint');
        const elNiveau = overlay.querySelector('#ac-rep-niveau');
        const elRegionWrap = overlay.querySelector('#ac-rep-region-wrap');
        const elRegion = overlay.querySelector('#ac-rep-region');
        const elCentreWrap = overlay.querySelector('#ac-rep-centre-wrap');
        const elCentre = overlay.querySelector('#ac-rep-centre');
        const elDebutWrap = overlay.querySelector('#ac-rep-debut-wrap');
        const elFinWrap = overlay.querySelector('#ac-rep-fin-wrap');
        const elDebut = overlay.querySelector('#ac-rep-debut');
        const elFin = overlay.querySelector('#ac-rep-fin');
        const elN1Preview = overlay.querySelector('#ac-rep-n1-preview');
        const elPptMode = overlay.querySelector('#ac-rep-ppt-mode');
        const elDirStatus = overlay.querySelector('#ac-dir-tpl-status');
        const btnClearTpl = overlay.querySelector('#ac-clear-dir-tpl');
        const step1Div = overlay.querySelector('#ac-studio-step1');
        const previewDiv = overlay.querySelector('#ac-studio-preview');
        const visaCheck = overlay.querySelector('#ac-visa-confirm');
        const btnWord = overlay.querySelector('#ac-export-word');
        const btnPdf = overlay.querySelector('#ac-export-pdf');
        const btnPpt = overlay.querySelector('#ac-export-ppt');
        const exportStatus = overlay.querySelector('#ac-export-status');

        let compiledModel = null;
        let userChangedScopeOrDates = false;

        function setStepActive(stepNum) {
            overlay.querySelectorAll('.ac-step').forEach((st) => {
                const n = Number(st.getAttribute('data-step'));
                st.classList.toggle('active', n === stepNum);
                st.classList.toggle('done', n < stepNum);
            });
        }

        function populateCentres() {
            const reg = elRegion.value;
            const list = (IA.CENTRES_PAR_REGION && IA.CENTRES_PAR_REGION[reg]) || [];
            elCentre.innerHTML = list.map((c) => `<option value="${escapeHtml(c)}" ${opts.centre === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');
        }

        function updateN1Preview() {
            if (!elN1Preview || !elDebut || !elFin) return;
            if (!elDebut.value || !elFin.value) { elN1Preview.textContent = ''; return; }
            const per = calculerPeriodes(elType.value, { dateDebut: elDebut.value, dateFin: elFin.value });
            elN1Preview.textContent = `Comparatif auto : ${per.labelN1}`;
        }

        function syncVisibility(resetDatesFromType) {
            const mInfo = REPORT_MODELS[elModele.value];
            elModeleHint.textContent = mInfo ? mInfo.objectif : '';
            const fInfo = REPORT_FORMS[elForme.value];
            if (fInfo && elPptMode && !opts.modePpt) elPptMode.value = fInfo.defaultPpt;

            const t = elType.value;
            const info = REPORT_TYPES[t];
            elHint.textContent = info ? `${info.comparaisonDesc} — ${info.usage}` : '';

            const niv = elNiveau.value;
            elRegionWrap.style.display = niv === 'NATIONAL' ? 'none' : '';
            elCentreWrap.style.display = niv === 'CENTRE' ? '' : 'none';
            if (niv === 'CENTRE') populateCentres();

            const isIndiv = t === 'DOSSIER_INDIVIDUEL';
            elDebutWrap.style.display = isIndiv ? 'none' : '';
            elFinWrap.style.display = isIndiv ? 'none' : '';
            if (resetDatesFromType && !isIndiv) {
                const def = getDefaultDateRangeForType(t);
                elDebut.value = def.dateDebut;
                elFin.value = def.dateFin;
            }
            updateN1Preview();
        }

        elModele.addEventListener('change', () => syncVisibility(false));
        elForme.addEventListener('change', () => syncVisibility(false));
        elType.addEventListener('change', () => { userChangedScopeOrDates = true; syncVisibility(true); });
        elNiveau.addEventListener('change', () => { userChangedScopeOrDates = true; syncVisibility(false); });
        elRegion.addEventListener('change', () => { userChangedScopeOrDates = true; populateCentres(); });
        elCentre.addEventListener('change', () => { userChangedScopeOrDates = true; });
        elDebut.addEventListener('change', () => { userChangedScopeOrDates = true; updateN1Preview(); });
        elFin.addEventListener('change', () => { userChangedScopeOrDates = true; updateN1Preview(); });
        if (opts.modePpt && elPptMode) elPptMode.value = opts.modePpt;
        syncVisibility(false);

        // Télécharger modèle vierge (Word / PDF / PPTX)
        overlay.querySelector('#ac-dl-tpl-word').addEventListener('click', () => telechargerModeleType('WORD', elModele.value, elForme.value));
        overlay.querySelector('#ac-dl-tpl-pdf').addEventListener('click', () => telechargerModeleType('PDF', elModele.value, elForme.value));
        overlay.querySelector('#ac-dl-tpl-ppt').addEventListener('click', async () => {
            elDirStatus.textContent = 'Génération du modèle type PowerPoint (.pptx)...';
            try {
                const r = await telechargerModeleType('PPTX', elModele.value, elForme.value);
                elDirStatus.textContent = r.success ? `✓ Modèle type PowerPoint téléchargé : ${r.filename}` : 'Erreur génération modèle PPTX.';
            } catch (err) {
                elDirStatus.textContent = `Erreur : ${err.message}`;
            }
        });

        // Importer modèle officiel de la Direction
        overlay.querySelector('#ac-upload-dir-tpl').addEventListener('change', async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            elDirStatus.textContent = `Lecture du modèle Direction « ${file.name} » en cours...`;
            try {
                activeDirectionTpl = await importerModeleDirection(file);
                elDirStatus.textContent = `✓ Modèle Direction importé & activé : ${activeDirectionTpl.nom} (${(activeDirectionTpl.sections || []).length} rubriques détectées)`;
                btnClearTpl.style.display = '';
            } catch (err) {
                elDirStatus.textContent = `⚠ Impossible de lire le modèle : ${err.message}`;
            }
        });

        btnClearTpl.addEventListener('click', () => {
            activeDirectionTpl = null;
            saveDirectionTemplate(null);
            btnClearTpl.style.display = 'none';
            overlay.querySelector('#ac-upload-dir-tpl').value = '';
            elDirStatus.textContent = 'Modèle personnalisé retiré (trame Barid Al-Maghrib par défaut active).';
        });

        function applyEditsToModel() {
            if (!compiledModel) return;
            compiledModel.titre = overlay.querySelector('#ac-edit-titre').value.trim() || compiledModel.titre;
            compiledModel.customIntroText = overlay.querySelector('#ac-edit-intro').value.trim();
            compiledModel.synthese.syntheseExecutive = overlay.querySelector('#ac-edit-synthese').value.trim();
            compiledModel.synthese.pointsVigilance = overlay.querySelector('#ac-edit-vigilance').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
            compiledModel.synthese.prioritesManageriales = overlay.querySelector('#ac-edit-recos').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
            compiledModel.customConclusionText = overlay.querySelector('#ac-edit-conclusion').value.trim();
            compiledModel.sections = {
                kpiComparatif: overlay.querySelector('#ac-sec-kpi').checked,
                graphiques: overlay.querySelector('#ac-sec-graphiques').checked,
                benchmark: overlay.querySelector('#ac-sec-benchmark').checked,
                matrice: overlay.querySelector('#ac-sec-matrice').checked,
                domaines: overlay.querySelector('#ac-sec-domaines').checked,
                regions: overlay.querySelector('#ac-sec-regions').checked,
                topZones: overlay.querySelector('#ac-sec-top').checked,
                controleurs: overlay.querySelector('#ac-sec-controleurs').checked,
                recommandations: overlay.querySelector('#ac-sec-recos').checked,
                tableauAlertes: overlay.querySelector('#ac-sec-table').checked
            };
        }

        overlay.querySelector('#ac-btn-compile').addEventListener('click', () => {
            const useDirectFromCaller = !userChangedScopeOrDates && Array.isArray(opts.alertesDirectesN);
            compiledModel = compilerLivrable({
                type: elType.value,
                modeleRapport: elModele.value,
                formeRapport: elForme.value,
                directionTemplate: activeDirectionTpl,
                niveau: elNiveau.value,
                region: elRegion.value,
                centre: elCentre.value,
                dateDebut: elDebut.value,
                dateFin: elFin.value,
                modePpt: elPptMode.value,
                fiche: opts.fiche || null,
                alertes: allAlerts,
                alertesDirectesN: useDirectFromCaller ? opts.alertesDirectesN : undefined,
                alertesDirectesN1: useDirectFromCaller ? opts.alertesDirectesN1 : undefined,
                perimetreLabelOverride: useDirectFromCaller ? opts.perimetreLabelOverride : undefined,
                periodeLabelOverride: useDirectFromCaller ? opts.periodeLabelOverride : undefined,
                periodePrecedenteLabelOverride: useDirectFromCaller ? opts.periodePrecedenteLabelOverride : undefined,
                sections: opts.sections || undefined,
                user
            });

            const k = compiledModel.synthese.kpi, c = compiledModel.synthese.comparatif;
            const st = compiledModel.structureDetaillee || construireStructureDetailleeRapport(compiledModel);
            const tc = st.tableCommentaries || {};

            overlay.querySelector('#ac-preview-meta-pill').textContent = `${compiledModel.modelInfo.shortLabel} (${compiledModel.formInfo.shortLabel}) · ${compiledModel.perimetreLabel}`;
            overlay.querySelector('#ac-preview-kpis').innerHTML = `
                <div class="ac-kpi-card"><div class="ac-kpi-lbl">Total alertes (100 %)</div><div class="ac-kpi-val">${k.total}</div><div class="ac-kpi-delta">${c ? escapeHtml(c.volume.formatted) : 'Fiche ciblée'}</div></div>
                <div class="ac-kpi-card ac-kpi-red"><div class="ac-kpi-lbl">Critiques (ouvertes)</div><div class="ac-kpi-val">${k.parRisque.CRITIQUE} (${k.critiquesOuvertes})</div><div class="ac-kpi-delta">${c ? escapeHtml(c.critiques.formatted) : '—'}</div></div>
                <div class="ac-kpi-card ac-kpi-green"><div class="ac-kpi-lbl">Taux de clôture</div><div class="ac-kpi-val">${k.tauxCloture} %</div><div class="ac-kpi-delta">${c ? escapeHtml(c.tauxCloture.formatted) : '—'}</div></div>
                <div class="ac-kpi-card ac-kpi-amber"><div class="ac-kpi-lbl">Sans avis chef</div><div class="ac-kpi-val">${k.sansAvis}</div><div class="ac-kpi-delta">Parc : ${k.couvertureParc} %</div></div>`;

            overlay.querySelector('#ac-edit-titre').value = compiledModel.titre;
            overlay.querySelector('#ac-edit-intro').value = st.introTexteEditable || '';
            overlay.querySelector('#ac-edit-synthese').value = compiledModel.synthese.syntheseExecutive;
            overlay.querySelector('#ac-edit-vigilance').value = (compiledModel.synthese.pointsVigilance || []).join('\n');
            overlay.querySelector('#ac-edit-recos').value = (compiledModel.synthese.prioritesManageriales || []).join('\n');
            overlay.querySelector('#ac-edit-conclusion').value = st.conclusionTexteEditable || '';

            const analysesItems = compiledModel.type === 'DOSSIER_INDIVIDUEL'
                ? [
                    ['Tableau Fiche d\'alerte', tc.ficheDetail],
                    ['Tableau Historique multi-années (%)', tc.tableauAlertes]
                ]
                : [
                    ['Diagramme des 4 Jauges Analytiques (%)', tc.jauges],
                    ['Tableau KPIs, Parts (%) & Comparaison N vs N-1', tc.kpiComparatif],
                    ['Benchmark & Couverture Territoriale (%)', tc.benchmark],
                    ['Diagrammes Circulaires (Anneaux État % & Risque %)', tc.chartEtatRisque],
                    ['Graphique à Barres Empilées (Régions / Centres %)', tc.chartGeo],
                    ['Graphique Combiné d\'Évolution Chronologique (%)', tc.chartTimeline],
                    ['Matrice Croisée État × Risque (Effectifs & %)', tc.matrice],
                    ['Diagramme Pareto & Causes Racines par Processus (%)', tc.domaines],
                    ['Classement Territorial par Région (%)', tc.regions],
                    ['Top Centres les Plus Exposés (%)', tc.topZones],
                    ['Diagramme & Activité des Contrôleurs (%)', tc.controleurs],
                    ['Portefeuille Alertes Prioritaires Ouvertes (%)', tc.priorities],
                    ['Registre Détaillé des Alertes (%)', tc.tableauAlertes]
                ];
            overlay.querySelector('#ac-preview-table-analyses').innerHTML = analysesItems
                .filter((x) => x[1])
                .map((x) => `<div style="margin-bottom:8px;"><strong style="color:#082567;">📌 ${escapeHtml(x[0])} :</strong> ${escapeHtml(x[1])}</div>`)
                .join('');

            // Appliquer les cases cochées recommandées par le modèle choisi
            overlay.querySelector('#ac-sec-kpi').checked = compiledModel.sections.kpiComparatif !== false;
            overlay.querySelector('#ac-sec-graphiques').checked = compiledModel.sections.graphiques !== false;
            overlay.querySelector('#ac-sec-benchmark').checked = compiledModel.sections.benchmark !== false;
            overlay.querySelector('#ac-sec-matrice').checked = Boolean(compiledModel.sections.matrice);
            overlay.querySelector('#ac-sec-domaines').checked = Boolean(compiledModel.sections.domaines);
            overlay.querySelector('#ac-sec-regions').checked = compiledModel.sections.regions !== false;
            overlay.querySelector('#ac-sec-top').checked = Boolean(compiledModel.sections.topZones);
            overlay.querySelector('#ac-sec-controleurs').checked = compiledModel.sections.controleurs !== false;
            overlay.querySelector('#ac-sec-recos').checked = Boolean(compiledModel.sections.recommandations);
            overlay.querySelector('#ac-sec-table').checked = Boolean(compiledModel.sections.tableauAlertes);

            visaCheck.checked = false;
            btnWord.disabled = true; btnPdf.disabled = true; btnPpt.disabled = true;
            exportStatus.textContent = '';
            step1Div.style.display = 'none';
            previewDiv.style.display = '';
            setStepActive(3);
        });

        overlay.querySelector('#ac-btn-back-step1').addEventListener('click', () => {
            previewDiv.style.display = 'none';
            step1Div.style.display = '';
            setStepActive(1);
        });

        // === DIALOGUE INTERACTIF « PROPOSER VOTRE AMÉLIORATION » AVEC AGENT CONTRÔLEUR IA ===
        const impBox = overlay.querySelector('#ac-report-improve-box');
        const btnOpenImp = overlay.querySelector('#ac-btn-propose-report-improve');
        const btnOpenImpStep1 = overlay.querySelector('#ac-btn-open-improve-from-step1');
        const btnCloseImp = overlay.querySelector('#ac-rep-imp-close');
        const impTarget = overlay.querySelector('#ac-rep-imp-target');
        const impInput = overlay.querySelector('#ac-rep-imp-input');
        const impSend = overlay.querySelector('#ac-rep-imp-send');
        const impUndo = overlay.querySelector('#ac-rep-imp-undo');
        const impHistoryDiv = overlay.querySelector('#ac-rep-imp-history');
        const impEngineBadge = overlay.querySelector('#ac-rep-imp-engine-badge');
        const impTplBadge = overlay.querySelector('#ac-rep-imp-tpl-badge');

        const improveHistory = [];
        let lastSnapshot = null;

        function syncImproveBadges() {
            if (impEngineBadge) {
                const cfg = typeof IA.getHybridConfig === 'function' ? IA.getHybridConfig() : {};
                impEngineBadge.textContent = (typeof IA.isCloudModeReady === 'function' && IA.isCloudModeReady())
                    ? `🧠 IA Générative (${cfg.provider || 'Cloud'} · ${cfg.model || ''})`
                    : '⚙️ Moteur Expert Barid';
            }
            if (impTplBadge) {
                if (activeDirectionTpl && activeDirectionTpl.nom) {
                    impTplBadge.style.display = '';
                    impTplBadge.textContent = `📎 Modèle importé : ${activeDirectionTpl.nom}`;
                } else {
                    impTplBadge.style.display = 'none';
                }
            }
        }

        function appendChatBubble(role, text, meta) {
            if (!impHistoryDiv) return;
            const isUser = role === 'user';
            const div = document.createElement('div');
            div.style.cssText = isUser
                ? 'margin:6px 0;padding:7px 10px;background:#EFF6FF;border:1px solid #93C5FD;border-left:4px solid #0D3B8E;border-radius:8px;color:#082567;'
                : 'margin:6px 0;padding:7px 10px;background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #D9A61E;border-radius:8px;color:#0F172A;';
            div.innerHTML = `<div style="font-weight:800;font-size:0.75rem;margin-bottom:2px;">${isUser ? `👤 ${escapeHtml(user.username || 'Vous')}` : '🤖 Agent Contrôleur IA (AC)'}${meta ? ` <span style="font-weight:600;color:#475569;">· ${escapeHtml(meta)}</span>` : ''}</div><div>${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;
            impHistoryDiv.appendChild(div);
            impHistoryDiv.scrollTop = impHistoryDiv.scrollHeight;
        }

        function openImproveDrawer(focusInput) {
            if (!impBox) return;
            syncImproveBadges();
            impBox.style.display = '';
            if (activeDirectionTpl && impTarget && impTarget.value === 'TOUT') {
                // Conserver TOUT mais l'utilisateur peut aussi choisir MODELE_IMPORTE en 1 clic
            }
            if (focusInput && impInput) {
                setTimeout(() => { try { impInput.focus(); } catch (e) {} }, 40);
            }
        }

        if (btnOpenImp && impBox) {
            btnOpenImp.addEventListener('click', () => {
                if (impBox.style.display === 'none') openImproveDrawer(true);
                else impBox.style.display = 'none';
            });
        }
        if (btnCloseImp && impBox) {
            btnCloseImp.addEventListener('click', () => { impBox.style.display = 'none'; });
        }
        if (btnOpenImpStep1) {
            btnOpenImpStep1.addEventListener('click', () => {
                overlay.querySelector('#ac-btn-compile').click();
                openImproveDrawer(true);
            });
        }

        overlay.querySelectorAll('[data-imp-chip]').forEach((chip) => {
            chip.addEventListener('click', () => {
                const txt = chip.getAttribute('data-imp-chip') || '';
                if (!impInput) return;
                impInput.value = txt;
                if (txt.toLowerCase().includes('modèle officiel importé') && impTarget) {
                    impTarget.value = 'MODELE_IMPORTE';
                }
                impInput.focus();
            });
        });

        function takeReportSnapshot() {
            return {
                titre: overlay.querySelector('#ac-edit-titre').value,
                intro: overlay.querySelector('#ac-edit-intro').value,
                synthese: overlay.querySelector('#ac-edit-synthese').value,
                vigilance: overlay.querySelector('#ac-edit-vigilance').value,
                recos: overlay.querySelector('#ac-edit-recos').value,
                conclusion: overlay.querySelector('#ac-edit-conclusion').value
            };
        }

        if (impUndo) {
            impUndo.addEventListener('click', () => {
                if (!lastSnapshot) return;
                overlay.querySelector('#ac-edit-titre').value = lastSnapshot.titre;
                overlay.querySelector('#ac-edit-intro').value = lastSnapshot.intro;
                overlay.querySelector('#ac-edit-synthese').value = lastSnapshot.synthese;
                overlay.querySelector('#ac-edit-vigilance').value = lastSnapshot.vigilance;
                overlay.querySelector('#ac-edit-recos').value = lastSnapshot.recos;
                overlay.querySelector('#ac-edit-conclusion').value = lastSnapshot.conclusion;
                applyEditsToModel();
                lastSnapshot = null;
                impUndo.style.display = 'none';
                appendChatBubble('assistant', 'La dernière amélioration a été annulée et la version précédente du rapport a été restaurée.');
                exportStatus.textContent = '↩ Dernière amélioration annulée.';
            });
        }

        async function submitReportImprovement() {
            if (!compiledModel || !impInput || typeof IA.dialoguerAmeliorationRapport !== 'function') return;
            const instruction = impInput.value.trim();
            if (!instruction) {
                impInput.focus();
                return;
            }
            const cible = (impTarget && impTarget.value) || 'TOUT';
            applyEditsToModel();
            lastSnapshot = takeReportSnapshot();

            appendChatBubble('user', instruction, cible === 'MODELE_IMPORTE' ? 'Modèle importé' : cible);
            improveHistory.push({ role: 'user', text: instruction });
            impInput.value = '';

            const origBtnTxt = impSend ? impSend.textContent : '';
            if (impSend) { impSend.disabled = true; impSend.textContent = '⏳ Agent IA améliore...'; }
            exportStatus.textContent = 'Agent Contrôleur IA analyse votre proposition et met à jour le rapport...';

            try {
                const payload = {
                    titre: overlay.querySelector('#ac-edit-titre').value,
                    intro: overlay.querySelector('#ac-edit-intro').value,
                    synthese: overlay.querySelector('#ac-edit-synthese').value,
                    vigilance: overlay.querySelector('#ac-edit-vigilance').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
                    recos: overlay.querySelector('#ac-edit-recos').value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
                    conclusion: overlay.querySelector('#ac-edit-conclusion').value,
                    kpi: (compiledModel.synthese && compiledModel.synthese.kpi) || {},
                    comparatif: (compiledModel.synthese && compiledModel.synthese.comparatif) || null,
                    perimetreLabel: compiledModel.perimetreLabel,
                    periodeLabel: compiledModel.periodeLabel,
                    modelLabel: compiledModel.modelInfo ? compiledModel.modelInfo.shortLabel : 'Analytique',
                    formLabel: compiledModel.formInfo ? compiledModel.formInfo.shortLabel : 'Détaillé',
                    directionTemplate: activeDirectionTpl || null,
                    history: improveHistory.slice(-6)
                };

                const res = await IA.dialoguerAmeliorationRapport(payload, instruction, { cible });
                if (res && res.success && res.patch) {
                    const p = res.patch;
                    if (p.titre) overlay.querySelector('#ac-edit-titre').value = p.titre;
                    if (p.intro) overlay.querySelector('#ac-edit-intro').value = p.intro;
                    if (p.synthese) overlay.querySelector('#ac-edit-synthese').value = p.synthese;
                    if (Array.isArray(p.vigilance) && p.vigilance.length) overlay.querySelector('#ac-edit-vigilance').value = p.vigilance.join('\n');
                    if (Array.isArray(p.recos) && p.recos.length) overlay.querySelector('#ac-edit-recos').value = p.recos.join('\n');
                    if (p.conclusion) overlay.querySelector('#ac-edit-conclusion').value = p.conclusion;
                    if (p.commentaireSupplementaire && compiledModel.structureDetaillee && compiledModel.structureDetaillee.tableCommentaries) {
                        const prevKpiComm = compiledModel.structureDetaillee.tableCommentaries.kpiComparatif || '';
                        compiledModel.structureDetaillee.tableCommentaries.kpiComparatif = `${prevKpiComm} ${p.commentaireSupplementaire}`.trim();
                        const analysesEl = overlay.querySelector('#ac-preview-table-analyses');
                        if (analysesEl) {
                            analysesEl.insertAdjacentHTML('afterbegin', `<div style="margin-bottom:8px;padding:6px 8px;background:#FEFCE8;border:1px solid #FDE047;border-radius:6px;"><strong style="color:#082567;">✨ Amélioration intégrée (Agent IA) :</strong> ${escapeHtml(p.commentaireSupplementaire)}</div>`);
                        }
                    }
                    applyEditsToModel();
                    if (impUndo) impUndo.style.display = '';

                    const secList = (res.appliedSections && res.appliedSections.length) ? `Sections mises à jour : ${res.appliedSections.join(', ')}` : '';
                    appendChatBubble('assistant', res.reponseAgent || 'Améliorations appliquées au rapport.', [res.moteurLabel, secList].filter(Boolean).join(' · '));
                    improveHistory.push({ role: 'assistant', text: res.reponseAgent || '' });
                    exportStatus.textContent = `✓ Rapport amélioré (${(res.appliedSections || []).join(', ') || 'Synthèse'}). Vous pouvez poursuivre le dialogue ou valider et exporter en Word / PDF / PPTX.`;
                } else {
                    appendChatBubble('assistant', (res && res.reponseAgent) || 'Aucune modification appliquée. Précisez votre demande.');
                }
            } catch (err) {
                appendChatBubble('assistant', `Erreur lors de l'amélioration : ${(err && err.message) || err}`);
            } finally {
                if (impSend) { impSend.disabled = false; impSend.textContent = origBtnTxt; }
            }
        }

        if (impSend) impSend.addEventListener('click', submitReportImprovement);
        if (impInput) {
            impInput.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    submitReportImprovement();
                }
            });
        }

        const btnEnrichAI = overlay.querySelector('#ac-btn-enrich-report-ai');
        if (btnEnrichAI) {
            btnEnrichAI.addEventListener('click', async () => {
                if (!compiledModel || typeof IA.genererSyntheseMultiNiveauxAsync !== 'function') return;
                if (!IA.isCloudModeReady()) {
                    exportStatus.textContent = 'ℹ️ IA Générative Cloud non activée : synthèse et analyses détaillées rédigées par le Moteur Expert Barid intégré. Activez Gemini dans Feuille 4 (Onglet 5) pour enrichir par IA Cloud.';
                    return;
                }
                const origTxt = btnEnrichAI.textContent;
                btnEnrichAI.disabled = true;
                btnEnrichAI.textContent = '⏳ Gemini enrichit le rapport...';
                exportStatus.textContent = 'Enrichissement du rapport par IA Générative en cours...';
                try {
                    const enhanced = await IA.genererSyntheseMultiNiveauxAsync(compiledModel.alertesN || [], {
                        niveau: (compiledModel.synthese && compiledModel.synthese.niveau) || 'NATIONAL',
                        perimetreLabel: compiledModel.perimetreLabel,
                        periodeLabel: compiledModel.periodeLabel,
                        alertesPrecedentes: compiledModel.alertesN1 || [],
                        periodePrecedenteLabel: compiledModel.periodePrecedenteLabel || ''
                    });
                    compiledModel.synthese = enhanced;
                    compiledModel.structureDetaillee = construireStructureDetailleeRapport(compiledModel);
                    overlay.querySelector('#ac-edit-intro').value = compiledModel.structureDetaillee.introTexteEditable || '';
                    overlay.querySelector('#ac-edit-synthese').value = enhanced.syntheseExecutive || '';
                    overlay.querySelector('#ac-edit-vigilance').value = (enhanced.pointsVigilance || []).join('\n');
                    overlay.querySelector('#ac-edit-recos').value = (enhanced.prioritesManageriales || []).join('\n');
                    overlay.querySelector('#ac-edit-conclusion').value = compiledModel.structureDetaillee.conclusionTexteEditable || '';
                    exportStatus.textContent = enhanced.isOfflineMode
                        ? 'Bascule automatique vers le Moteur Expert Barid (service Cloud temporairement indisponible).'
                        : `✓ Rapport détaillé enrichi avec succès par ${enhanced.moteurLabel || 'IA Générative'}. Relisez puis cochez votre visa avant export.`;
                } finally {
                    btnEnrichAI.disabled = false;
                    btnEnrichAI.textContent = origTxt;
                }
            });
        }

        visaCheck.addEventListener('change', () => {
            const ok = visaCheck.checked;
            btnWord.disabled = !ok; btnPdf.disabled = !ok; btnPpt.disabled = !ok;
            setStepActive(ok ? 4 : 3);
        });

        btnWord.addEventListener('click', () => {
            applyEditsToModel();
            const res = exporterWord(compiledModel);
            exportStatus.textContent = res.success ? `✓ Document Word détaillé validé et téléchargé : ${res.filename}` : (res.message || 'Erreur export Word');
        });

        btnPdf.addEventListener('click', () => {
            applyEditsToModel();
            const res = exporterPDF(compiledModel);
            exportStatus.textContent = res.success ? `✓ Document PDF détaillé validé et téléchargé : ${res.filename || 'Rapport.pdf'}` : (res.message || 'Erreur export PDF');
        });

        btnPpt.addEventListener('click', async () => {
            applyEditsToModel();
            btnPpt.disabled = true;
            exportStatus.textContent = 'Génération de la présentation PowerPoint modifiable (.pptx) en cours...';
            try {
                const res = await exporterPowerPoint(compiledModel);
                exportStatus.textContent = `✓ Présentation PowerPoint modifiable validée et téléchargée : ${res.filename}`;
            } catch (err) {
                exportStatus.textContent = `Erreur PowerPoint : ${err && err.message ? err.message : 'Échec de génération.'}`;
            } finally {
                btnPpt.disabled = !visaCheck.checked;
            }
        });

        const closeModal = () => overlay.remove();
        overlay.querySelector('#ac-studio-close').addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

        if (opts.autoCompile && opts.fiche) {
            overlay.querySelector('#ac-btn-compile').click();
        }
    }

    // =========================================================================
    // 10. MOTEUR PDF 1.4 NATIF HORS-LIGNE (0 CDN, 0 POP-UP) & EXPORT SYNTHÈSE
    // =========================================================================

    const WINANSI_SPECIAL_MAP = {
        0x20AC: 0x80, // €
        0x201A: 0x82,
        0x0192: 0x83,
        0x201E: 0x84,
        0x2026: 0x85, // …
        0x2020: 0x86,
        0x2021: 0x87,
        0x02C6: 0x88,
        0x2030: 0x89,
        0x0160: 0x8A,
        0x2039: 0x8B,
        0x0152: 0x8C, // Œ
        0x017D: 0x8E,
        0x2018: 0x91, // ‘
        0x2019: 0x92, // ’
        0x201C: 0x93, // “
        0x201D: 0x94, // ”
        0x2022: 0x95, // •
        0x2013: 0x96, // –
        0x2014: 0x97, // —
        0x02DC: 0x98,
        0x2122: 0x99,
        0x0161: 0x9A,
        0x203A: 0x9B,
        0x0153: 0x9C, // œ
        0x017E: 0x9E,
        0x0178: 0x9F  // Ÿ
    };

    function pdfSafeText(str) {
        return String(str == null ? '' : str)
            .replace(/[\u00A0\u202F]/g, ' ')
            .replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F]/gu, '')
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/[ \t]{2,}/g, ' ')
            .trim();
    }

    function encodePdfWinAnsi(str) {
        let out = '';
        for (let i = 0; i < str.length; i++) {
            const code = str.charCodeAt(i);
            let b = -1;
            if (code >= 0x20 && code <= 0x7E) {
                b = code;
            } else if (code >= 0xA0 && code <= 0xFF) {
                b = code;
            } else if (WINANSI_SPECIAL_MAP[code] !== undefined) {
                b = WINANSI_SPECIAL_MAP[code];
            } else if (code === 0x09) {
                b = 0x20;
            }
            if (b < 0) continue;
            if (b === 0x28) out += '\\(';
            else if (b === 0x29) out += '\\)';
            else if (b === 0x5C) out += '\\\\';
            else if (b >= 0x20 && b <= 0x7E) out += String.fromCharCode(b);
            else out += '\\' + b.toString(8).padStart(3, '0');
        }
        return out;
    }

    function estimatePdfTextWidthPt(text, fontSize, isBold) {
        const s = String(text || '');
        const boldFactor = isBold ? 1.06 : 1.0;
        let units = 0;
        for (let i = 0; i < s.length; i++) {
            const ch = s[i];
            if (ch === ' ') units += 0.28;
            else if ("ilIjtfr1.,:;!'|()[]".indexOf(ch) >= 0) units += 0.30;
            else if ('mwMW@%€Œœ'.indexOf(ch) >= 0) units += 0.84;
            else if (ch >= 'A' && ch <= 'Z') units += 0.68;
            else if ('ÉÈÊËÀÂÄÇÙÛÜÎÏÔÖ'.indexOf(ch) >= 0) units += 0.68;
            else if (ch >= '0' && ch <= '9') units += 0.56;
            else units += 0.53;
        }
        return units * fontSize * boldFactor;
    }

    function createNativePdfWriter() {
        const MM = 2.83464567;
        const PAGE_W_MM = 210;
        const PAGE_H_MM = 297;
        const PAGE_W_PT = 595.28;
        const PAGE_H_PT = 841.89;
        const pages = [[]];
        let currentPageIdx = 0;

        const f2 = (n) => Number(n).toFixed(2);
        const rgb = (arr) => `${(arr[0] / 255).toFixed(3)} ${(arr[1] / 255).toFixed(3)} ${(arr[2] / 255).toFixed(3)}`;

        function pushOp(op) {
            pages[currentPageIdx].push(op);
        }

        function addPage() {
            pages.push([]);
            currentPageIdx = pages.length - 1;
            return currentPageIdx;
        }

        function setPage(idx) {
            if (idx >= 0 && idx < pages.length) currentPageIdx = idx;
        }

        function rect(xMm, yMm, wMm, hMm, opts) {
            const o = opts || {};
            const rx = f2(xMm * MM);
            const ry = f2(PAGE_H_PT - (yMm + hMm) * MM);
            const rw = f2(wMm * MM);
            const rh = f2(hMm * MM);
            let cmd = 'q ';
            if (o.fill) cmd += `${rgb(o.fill)} rg `;
            if (o.stroke) cmd += `${rgb(o.stroke)} RG `;
            if (o.lineWidth) cmd += `${f2(o.lineWidth)} w `;
            const op = o.fill && o.stroke ? 'B' : (o.stroke ? 'S' : 'f');
            cmd += `${rx} ${ry} ${rw} ${rh} re ${op} Q`;
            pushOp(cmd);
        }

        function line(x1Mm, y1Mm, x2Mm, y2Mm, colorRgb, widthPt) {
            const x1 = f2(x1Mm * MM);
            const y1 = f2(PAGE_H_PT - y1Mm * MM);
            const x2 = f2(x2Mm * MM);
            const y2 = f2(PAGE_H_PT - y2Mm * MM);
            pushOp(`q ${rgb(colorRgb || [203, 213, 225])} RG ${f2(widthPt || 0.6)} w ${x1} ${y1} m ${x2} ${y2} l S Q`);
        }

        function polygon(ptsMm, opts) {
            if (!Array.isArray(ptsMm) || ptsMm.length < 3) return;
            const o = opts || {};
            let cmd = 'q ';
            if (o.fill) cmd += `${rgb(o.fill)} rg `;
            if (o.stroke) cmd += `${rgb(o.stroke)} RG `;
            if (o.lineWidth) cmd += `${f2(o.lineWidth)} w `;
            ptsMm.forEach((pt, idx) => {
                const px = f2(pt[0] * MM);
                const py = f2(PAGE_H_PT - pt[1] * MM);
                cmd += idx === 0 ? `${px} ${py} m ` : `${px} ${py} l `;
            });
            const op = o.fill && o.stroke ? 'B' : (o.stroke ? 'S' : 'f');
            cmd += `h ${op} Q`;
            pushOp(cmd);
        }

        function polyline(ptsMm, colorRgb, widthPt, dashed) {
            if (!Array.isArray(ptsMm) || ptsMm.length < 2) return;
            let cmd = `q ${rgb(colorRgb || [8, 37, 103])} RG ${f2(widthPt || 1.2)} w `;
            if (dashed) cmd += '[3 2] 0 d ';
            ptsMm.forEach((pt, idx) => {
                const px = f2(pt[0] * MM);
                const py = f2(PAGE_H_PT - pt[1] * MM);
                cmd += idx === 0 ? `${px} ${py} m ` : `${px} ${py} l `;
            });
            cmd += 'S Q';
            pushOp(cmd);
        }

        function annulusSector(cxMm, cyMm, rOutMm, rInMm, a0Rad, a1Rad, fillRgb, strokeRgb) {
            const sweep = a1Rad - a0Rad;
            if (sweep <= 0.0005) return;
            const steps = Math.max(10, Math.ceil((sweep / (Math.PI * 2)) * 44));
            const pts = [];
            for (let i = 0; i <= steps; i++) {
                const a = a0Rad + (sweep * i) / steps;
                pts.push([cxMm + Math.cos(a) * rOutMm, cyMm + Math.sin(a) * rOutMm]);
            }
            for (let i = steps; i >= 0; i--) {
                const a = a0Rad + (sweep * i) / steps;
                pts.push([cxMm + Math.cos(a) * rInMm, cyMm + Math.sin(a) * rInMm]);
            }
            polygon(pts, { fill: fillRgb, stroke: strokeRgb || [255, 255, 255], lineWidth: 0.7 });
        }

        function wrapText(text, maxWidthMm, fontSize, isBold) {
            const maxPt = maxWidthMm * MM;
            const paragraphs = pdfSafeText(text).split('\n');
            const out = [];
            paragraphs.forEach((para) => {
                const trimmed = para.trim();
                if (!trimmed) { out.push(''); return; }
                const words = trimmed.split(/\s+/);
                let lineStr = '';
                words.forEach((word) => {
                    const candidate = lineStr ? `${lineStr} ${word}` : word;
                    if (estimatePdfTextWidthPt(candidate, fontSize, isBold) <= maxPt) {
                        lineStr = candidate;
                    } else {
                        if (lineStr) out.push(lineStr);
                        // Couper les mots exceptionnellement longs
                        if (estimatePdfTextWidthPt(word, fontSize, isBold) > maxPt) {
                            let chunk = '';
                            for (let c = 0; c < word.length; c++) {
                                if (estimatePdfTextWidthPt(chunk + word[c], fontSize, isBold) > maxPt && chunk) {
                                    out.push(chunk);
                                    chunk = word[c];
                                } else {
                                    chunk += word[c];
                                }
                            }
                            lineStr = chunk;
                        } else {
                            lineStr = word;
                        }
                    }
                });
                if (lineStr) out.push(lineStr);
            });
            return out.length ? out : [''];
        }

        function drawText(textOrLines, xMm, yMm, opts) {
            const o = opts || {};
            const size = o.size || 10;
            const bold = !!o.bold;
            const color = o.color || [15, 23, 42];
            const align = o.align || 'left';
            const lineHeightMm = o.lineHeightMm || (size * 0.44);
            const fontKey = bold ? '/F2' : '/F1';
            const lines = Array.isArray(textOrLines) ? textOrLines : [String(textOrLines || '')];

            lines.forEach((ln, idx) => {
                const clean = pdfSafeText(ln);
                if (!clean) return;
                const encoded = encodePdfWinAnsi(clean);
                if (!encoded) return;
                const wPt = estimatePdfTextWidthPt(clean, size, bold);
                let tx = xMm * MM;
                if (align === 'center') tx -= wPt / 2;
                else if (align === 'right') tx -= wPt;
                const ty = PAGE_H_PT - (yMm + idx * lineHeightMm) * MM;
                pushOp(`BT ${fontKey} ${f2(size)} Tf ${rgb(color)} rg ${f2(tx)} ${f2(ty)} Td (${encoded}) Tj ET`);
            });
        }

        function buildPdfString() {
            const objs = [];
            const pageIds = [];
            // Obj 1: Catalog, Obj 2: Pages, Obj 3: Helvetica, Obj 4: Helvetica-Bold
            for (let i = 0; i < pages.length; i++) {
                pageIds.push(5 + i * 2);
            }
            objs.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
            objs.push(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`);
            objs.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
            objs.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');

            pages.forEach((ops, i) => {
                const pageObjId = 5 + i * 2;
                const contentObjId = 6 + i * 2;
                const stream = ops.join('\n');
                objs.push(`${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W_PT} ${PAGE_H_PT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`);
                objs.push(`${contentObjId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
            });

            let pdf = '%PDF-1.4\n%GA-V2-AC\n';
            const offsets = [0];
            objs.forEach((objStr) => {
                offsets.push(pdf.length);
                pdf += objStr;
            });

            const xrefPos = pdf.length;
            pdf += `xref\n0 ${objs.length + 1}\n`;
            pdf += '0000000000 65535 f \n';
            for (let i = 1; i < offsets.length; i++) {
                pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
            }
            pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
            return pdf;
        }

        function addFooters(leftLabel) {
            const total = pages.length;
            for (let i = 0; i < total; i++) {
                setPage(i);
                line(14, PAGE_H_MM - 13, PAGE_W_MM - 14, PAGE_H_MM - 13, [203, 213, 225], 0.5);
                drawText(leftLabel || 'Barid Al-Maghrib — Fiche de Contrôle Intelligente (FCI) V2 — Agent Contrôleur IA (AC)', 14, PAGE_H_MM - 8.5, {
                    size: 7.8, color: [100, 116, 139]
                });
                drawText(`Page ${i + 1} / ${total}`, PAGE_W_MM - 14, PAGE_H_MM - 8.5, {
                    size: 7.8, bold: true, color: [71, 85, 105], align: 'right'
                });
            }
        }

        return {
            PAGE_W_MM, PAGE_H_MM,
            addPage, setPage, rect, line, polygon, polyline, annulusSector, wrapText, drawText, addFooters, buildPdfString,
            getPageCount: () => pages.length
        };
    }

    function downloadPdfString(pdfStr, filename) {
        const bytes = new Uint8Array(pdfStr.length);
        for (let i = 0; i < pdfStr.length; i++) bytes[i] = pdfStr.charCodeAt(i) & 0xFF;
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { document.body.removeChild(a); } catch (e) {} URL.revokeObjectURL(url); }, 1000);
        return { success: true, format: 'PDF', filename, directDownload: true, byteLength: bytes.length };
    }

    function genererSynthesePdfDirect(synthese, opts) {
        const pdf = createNativePdfWriter();
        const marginX = 14;
        const contentW = 210 - marginX * 2; // 182 mm
        const bottomLimit = 278;
        const user = (opts && opts.user) || getCurrentUserSafe() || { username: 'utilisateur', fonction: 'Contrôleur Permanent', region: 'SIEGE' };
        const recurrences = Array.isArray(opts && opts.recurrences) ? opts.recurrences : [];
        const titreDoc = (opts && opts.titre) || `Synthèse Décisionnelle — ${synthese.perimetreLabel || 'Barid Al-Maghrib'}`;
        const k = synthese.kpi;
        const c = synthese.comparatif;
        const nowStr = new Date().toLocaleString('fr-FR');
        const dateFile = new Date().toISOString().slice(0, 10);

        let y = 12;
        function ensureSpace(mm) {
            if (y + mm > bottomLimit) {
                pdf.addPage();
                y = 16;
            }
        }
        function sectionTitle(title, isAlert) {
            ensureSpace(14);
            pdf.drawText(title, marginX, y, {
                size: 11, bold: true, color: isAlert ? [153, 27, 27] : [27, 54, 93]
            });
            y += 2.2;
            pdf.line(marginX, y, 210 - marginX, y, isAlert ? [220, 38, 38] : [217, 166, 30], 1.2);
            y += 5.5;
        }

        // 1. Bannière officielle Barid Al-Maghrib
        const titleLines = pdf.wrapText(titreDoc, contentW - 10, 13.5, true);
        const subLines = pdf.wrapText(`Périmètre : ${synthese.perimetreLabel || ''}  |  Période : ${synthese.periodeLabel || ''}`, contentW - 10, 8.8, false);
        const bannerH = 11 + titleLines.length * 5.6 + subLines.length * 4.2 + 4;
        pdf.rect(marginX, y, contentW, bannerH, { fill: [27, 54, 93] });
        pdf.rect(marginX, y + bannerH, contentW, 1.5, { fill: [217, 166, 30] });
        pdf.drawText('BARID AL-MAGHRIB · DIRECTION CONTRÔLE GÉNÉRALE · DIVISION CONTRÔLE PERMANENT', marginX + 5, y + 6.5, {
            size: 7.8, bold: true, color: [253, 230, 138]
        });
        pdf.drawText(titleLines, marginX + 5, y + 13, { size: 13.5, bold: true, color: [255, 255, 255], lineHeightMm: 5.6 });
        pdf.drawText(subLines, marginX + 5, y + 13 + titleLines.length * 5.6 + 1, { size: 8.8, color: [226, 232, 240], lineHeightMm: 4.2 });
        y += bannerH + 5;

        // 2. Barre métadonnées
        const metaStr = `Généré le : ${nowStr}   |   Contrôleur : ${user.username || ''} (${user.fonction || user.role || ''} — ${user.region || ''})   |   Moteur : ${synthese.moteurLabel || 'Agent Contrôleur IA (AC)'}`;
        const metaLines = pdf.wrapText(metaStr, contentW - 6, 8.2, false);
        const metaH = metaLines.length * 4.0 + 4.5;
        pdf.rect(marginX, y, contentW, metaH, { fill: [248, 250, 252], stroke: [203, 213, 225], lineWidth: 0.6 });
        pdf.drawText(metaLines, marginX + 3, y + 5, { size: 8.2, color: [51, 65, 85], lineHeightMm: 4.0 });
        y += metaH + 5;

        // 3. 4 Cartes KPI
        const kpiCards = [
            { lbl: 'ALERTES PÉRIMÈTRE', val: String(k.total), sub: c ? c.volume.formatted : `${k.centresUniques} centre(s)`, rgb: [27, 54, 93] },
            { lbl: 'CRITIQUES (OUVERTES)', val: `${k.parRisque.CRITIQUE} (${k.critiquesOuvertes})`, sub: c ? c.critiques.formatted : `${k.parRisque.ELEVE} élevée(s)`, rgb: [185, 28, 28] },
            { lbl: 'TAUX DE CLÔTURE', val: `${k.tauxCloture} %`, sub: c ? c.tauxCloture.formatted : `${k.parEtat.CLOTUREE} clôturée(s)`, rgb: [4, 120, 87] },
            { lbl: 'OUVERTES SANS AVIS', val: String(k.sansAvis), sub: `Couverture : ${k.couvertureParc} %`, rgb: [180, 83, 9] }
        ];
        const cardW = (contentW - 6) / 4;
        const cardH = 20;
        kpiCards.forEach((item, idx) => {
            const cx = marginX + idx * (cardW + 2);
            pdf.rect(cx, y, cardW, cardH, { fill: [248, 250, 252], stroke: [203, 213, 225], lineWidth: 0.5 });
            pdf.rect(cx, y, cardW, 1.3, { fill: item.rgb });
            pdf.drawText(item.lbl, cx + cardW / 2, y + 5.6, { size: 7.0, bold: true, color: [71, 85, 105], align: 'center' });
            pdf.drawText(item.val, cx + cardW / 2, y + 12.2, { size: 12.5, bold: true, color: item.rgb, align: 'center' });
            pdf.drawText(pdfSafeText(item.sub).slice(0, 26), cx + cardW / 2, y + 17.5, { size: 7.2, color: [51, 65, 85], align: 'center' });
        });
        y += cardH + 7;

        // 4. Synthèse Exécutive
        sectionTitle('1. Note de Synthèse Exécutive', false);
        const execParas = pdfSafeText(synthese.syntheseExecutive || '').split(/\n+/).filter(Boolean);
        execParas.forEach((para) => {
            const lines = pdf.wrapText(para, contentW - 8, 9.6, false);
            const boxH = lines.length * 4.6 + 4.5;
            ensureSpace(boxH + 2);
            pdf.rect(marginX, y - 3.2, contentW, boxH, { fill: [248, 250, 252] });
            pdf.rect(marginX, y - 3.2, 1.5, boxH, { fill: [27, 54, 93] });
            pdf.drawText(lines, marginX + 4.5, y + 1.2, { size: 9.6, color: [15, 23, 42], lineHeightMm: 4.6 });
            y += boxH + 2.5;
        });
        y += 2;

        // 5. Points de Vigilance
        sectionTitle('2. Points de Vigilance', false);
        (synthese.pointsVigilance || []).forEach((pt) => {
            const lines = pdf.wrapText(`• ${pt}`, contentW - 4, 9.4, false);
            ensureSpace(lines.length * 4.5 + 2);
            pdf.drawText(lines, marginX + 2, y, { size: 9.4, color: [15, 23, 42], lineHeightMm: 4.5 });
            y += lines.length * 4.5 + 1.8;
        });
        y += 2;

        // 6. Priorités Managériales
        sectionTitle("3. Priorités Managériales & Plan d'Action Recommandé", false);
        (synthese.prioritesManageriales || []).forEach((pt) => {
            const lines = pdf.wrapText(`• ${pt}`, contentW - 4, 9.4, false);
            ensureSpace(lines.length * 4.5 + 2);
            pdf.drawText(lines, marginX + 2, y, { size: 9.4, color: [15, 23, 42], lineHeightMm: 4.5 });
            y += lines.length * 4.5 + 1.8;
        });
        y += 2;

        // 7. Processus les plus exposés
        if (k.topDomaines && k.topDomaines.length) {
            sectionTitle('4. Processus les plus exposés', false);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 7, { fill: [27, 54, 93] });
            pdf.drawText('Processus / Domaine métier', marginX + 3, y + 1.2, { size: 8.8, bold: true, color: [255, 255, 255] });
            pdf.drawText('Alertes', marginX + contentW - 42, y + 1.2, { size: 8.8, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Part (%)', marginX + contentW - 14, y + 1.2, { size: 8.8, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.5;

            k.topDomaines.slice(0, 6).forEach((d, idx) => {
                ensureSpace(7);
                pdf.rect(marginX, y - 1, contentW, 6.5, {
                    fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255],
                    stroke: [203, 213, 225],
                    lineWidth: 0.4
                });
                pdf.drawText(pdfSafeText(d.domaine).slice(0, 62), marginX + 3, y + 3.2, { size: 8.8, color: [15, 23, 42] });
                pdf.drawText(String(d.total), marginX + contentW - 42, y + 3.2, { size: 8.8, bold: true, color: [27, 54, 93], align: 'center' });
                pdf.drawText(`${d.part} %`, marginX + contentW - 14, y + 3.2, { size: 8.8, color: [51, 65, 85], align: 'center' });
                y += 6.5;
            });
            y += 4;
        }

        // 8. Récurrences multi-années
        if (recurrences.length) {
            sectionTitle("5. Récurrences Multi-Années Détectées (Mission d'inspection conseillée)", true);
            recurrences.forEach((r) => {
                const txt = `• ${r.centre} (${r.region || ''}) : ${r.total} alerte(s) cumulées sur l'historique BDD dont ${r.critiques} critique(s).`;
                const lines = pdf.wrapText(txt, contentW - 6, 9.2, false);
                const boxH = lines.length * 4.5 + 2.5;
                ensureSpace(boxH + 2);
                pdf.rect(marginX, y - 3.2, contentW, boxH, { fill: [254, 242, 242], stroke: [252, 165, 165], lineWidth: 0.4 });
                pdf.drawText(lines, marginX + 3, y + 0.8, { size: 9.2, color: [127, 29, 29], lineHeightMm: 4.5 });
                y += boxH + 1.5;
            });
            y += 3;
        }

        // 9. Bloc Visa Contrôle Permanent
        ensureSpace(20);
        pdf.rect(marginX, y, contentW, 15, { fill: [255, 251, 235], stroke: [27, 54, 93], lineWidth: 0.8 });
        pdf.drawText(`Visa Contrôle Permanent : ${user.username || ''} (${user.region || ''})`, marginX + 4, y + 6, {
            size: 9, bold: true, color: [27, 54, 93]
        });
        pdf.drawText('Date & Signature : _____________________________', 210 - marginX - 4, y + 11.5, {
            size: 8.8, color: [51, 65, 85], align: 'right'
        });

        pdf.addFooters('Barid Al-Maghrib — Fiche de Contrôle Intelligente (FCI) V2 — Agent Contrôleur IA (AC)');
        const safeSlug = sanitizeFilename(synthese.perimetreLabel || synthese.niveau || 'Synthese');
        const filename = `FCI_V2_Synthese_${safeSlug}_${dateFile}.pdf`;
        return downloadPdfString(pdf.buildPdfString(), filename);
    }

    function genererRapportPdfDirect(model) {
        if (!model.analytics) {
            model.analytics = calculerAnalytiqueComplete(model);
        }
        if (!model.structureDetaillee) {
            model.structureDetaillee = construireStructureDetailleeRapport(model);
        }
        const an = model.analytics;
        const st = model.structureDetaillee;
        const tc = st.tableCommentaries || {};
        const introParas = parseStructuredParagraphs(
            model.customIntroText,
            st.introduction && st.introduction.sousParagraphes,
            '1'
        );
        const conclParas = parseStructuredParagraphs(
            model.customConclusionText,
            st.conclusion && st.conclusion.sousParagraphes,
            'C'
        );

        const s = model.synthese;
        const c = s.comparatif;
        const sec = model.sections || {};
        const v = model.validateur || {};
        const pdf = createNativePdfWriter();
        const marginX = 14;
        const contentW = 210 - marginX * 2; // 182 mm
        const bottomLimit = 278;
        let y = 12;
        let chapNum = 0;

        function nextChap() {
            chapNum += 1;
            return { n: chapNum, r: toRoman(chapNum) };
        }
        function ensureSpace(mm) {
            if (y + mm > bottomLimit) { pdf.addPage(); y = 16; }
        }
        function sectionTitle(title) {
            ensureSpace(15);
            pdf.rect(marginX, y - 4.2, contentW, 7.2, { fill: [248, 250, 252] });
            pdf.rect(marginX, y - 4.2, 1.6, 7.2, { fill: [8, 37, 103] });
            pdf.drawText(title, marginX + 3.8, y + 0.8, { size: 10.2, bold: true, color: [8, 37, 103] });
            y += 3.2;
            pdf.line(marginX, y, 210 - marginX, y, [217, 166, 30], 1.0);
            y += 5.2;
        }
        function subHeading(subLabel, colorRgb) {
            ensureSpace(10);
            pdf.rect(marginX, y - 3.2, 1.2, 4.8, { fill: [217, 166, 30] });
            pdf.drawText(subLabel, marginX + 3.0, y + 0.4, { size: 9.1, bold: true, color: colorRgb || [13, 59, 142] });
            y += 4.6;
        }
        function drawParagraphBox(text, bgRgb, barRgb) {
            pdfSafeText(text || '').split(/\n+/).filter(Boolean).forEach((para) => {
                const lines = pdf.wrapText(para, contentW - 8, 8.7, false);
                const boxH = lines.length * 4.0 + 3.4;
                ensureSpace(boxH + 2);
                pdf.rect(marginX, y - 2.8, contentW, boxH, { fill: bgRgb || [248, 250, 252], stroke: [226, 232, 240], lineWidth: 0.35 });
                pdf.rect(marginX, y - 2.8, 1.4, boxH, { fill: barRgb || [8, 37, 103] });
                pdf.drawText(lines, marginX + 4.2, y + 0.9, { size: 8.7, color: [15, 23, 42], lineHeightMm: 4.0 });
                y += boxH + 1.8;
            });
        }
        function drawTableAnalysis(subNum, heading, commentary) {
            if (!commentary) return;
            subHeading(`${subNum} ${heading}`);
            drawParagraphBox(`Analyse chiffrée et interprétation détaillée (%) : ${commentary}`, [239, 246, 255], [29, 78, 216]);
            y += 1.4;
        }

        // Bannière institutionnelle
        const titleLines = pdf.wrapText(model.titre || 'Rapport de Contrôle Permanent', contentW - 10, 13.0, true);
        const subLines = pdf.wrapText(model.sousTitre || `${model.perimetreLabel} · ${model.periodeLabel}`, contentW - 10, 8.6, false);
        const bannerH = 11 + titleLines.length * 5.4 + subLines.length * 4.1 + 4;
        pdf.rect(marginX, y, contentW, bannerH, { fill: [8, 37, 103] });
        pdf.rect(marginX, y + bannerH, contentW, 1.6, { fill: [255, 214, 10] });
        pdf.drawText('BARID AL-MAGHRIB · DIRECTION CONTRÔLE GÉNÉRALE · DIVISION CONTRÔLE PERMANENT', marginX + 5, y + 6.5, {
            size: 7.7, bold: true, color: [255, 214, 10]
        });
        pdf.drawText(titleLines, marginX + 5, y + 12.8, { size: 13.0, bold: true, color: [255, 255, 255], lineHeightMm: 5.4 });
        pdf.drawText(subLines, marginX + 5, y + 12.8 + titleLines.length * 5.4 + 1, { size: 8.6, color: [226, 232, 240], lineHeightMm: 4.1 });
        y += bannerH + 5;

        // Meta bar
        const metaLines = pdf.wrapText(
            `Centre de rapports et présentation (Word-PDF-PPT)  |  Modèle : ${model.modelInfo ? model.modelInfo.shortLabel : 'Contrôle'}  |  Forme : ${model.formInfo ? model.formInfo.shortLabel : 'Standard'}  |  Périmètre : ${model.perimetreLabel}`,
            contentW - 6, 8.0, false
        );
        const metaH = metaLines.length * 4 + 4.5;
        pdf.rect(marginX, y, contentW, metaH, { fill: [241, 245, 249], stroke: [203, 213, 225], lineWidth: 0.5 });
        pdf.drawText(metaLines, marginX + 3, y + 5, { size: 8.0, color: [51, 65, 85], lineHeightMm: 4 });
        y += metaH + 5;

        // CHAPITRE I : INTRODUCTION GÉNÉRALE DÉTAILLÉE
        const cIntro = nextChap();
        sectionTitle(`${cIntro.r}. Introduction Générale & Cadrage Méthodologique`);
        introParas.forEach((p, idx) => {
            subHeading(`${cIntro.n}.${idx + 1}. ${p.titre}`);
            drawParagraphBox(p.texte, [248, 250, 252], [8, 37, 103]);
        });
        y += 1.2;

        // CHAPITRE II : SYNTHÈSE EXÉCUTIVE, 5 COMPTEURS KPI & DIAGRAMME VECTORIEL DES 4 JAUGES (%)
        const cSynth = nextChap();
        sectionTitle(`${cSynth.r}. Synthèse Exécutive, 5 Compteurs KPI & Jauges Analytiques (%)`);
        subHeading(`${cSynth.n}.1. Diagnostic exécutif consolidé`);
        drawParagraphBox(s.syntheseExecutive || '', [248, 250, 252], [8, 37, 103]);

        subHeading(`${cSynth.n}.2. Bandeau des 5 compteurs KPI & Diagramme vectoriel des 4 jauges (%)`);
        ensureSpace(22);
        const kpiStrip5 = [
            { lbl: 'TOTAL ALERTES', val: `${an.total}`, sub: '100,0 %', rgb: [8, 37, 103] },
            { lbl: 'CLÔTURÉES', val: `${an.cloturees}`, sub: `${fmtNum1FR(an.clotureesPct)} %`, rgb: [22, 101, 52] },
            { lbl: 'EN COURS', val: `${an.enCours}`, sub: `${fmtNum1FR(an.enCoursPct)} %`, rgb: [180, 83, 9] },
            { lbl: 'NON CLÔTURÉES', val: `${an.nonCloturees}`, sub: `${fmtNum1FR(an.nonClotureesPct)} %`, rgb: [153, 27, 27] },
            { lbl: 'SUIVIS 2E CTRL', val: `${an.suivis}`, sub: `${fmtNum1FR(an.suivisPct)} %`, rgb: [29, 78, 216] }
        ];
        const w5 = (contentW - 8) / 5;
        kpiStrip5.forEach((kc, idx) => {
            const kx = marginX + idx * (w5 + 2);
            pdf.rect(kx, y - 2, w5, 16.5, { fill: [248, 250, 252], stroke: [203, 213, 225], lineWidth: 0.4 });
            pdf.rect(kx, y - 2, w5, 1.3, { fill: kc.rgb });
            pdf.drawText(kc.lbl, kx + w5 / 2, y + 2.4, { size: 6.4, bold: true, color: [71, 85, 105], align: 'center' });
            pdf.drawText(kc.val, kx + w5 / 2, y + 8.3, { size: 11.5, bold: true, color: kc.rgb, align: 'center' });
            pdf.drawText(kc.sub, kx + w5 / 2, y + 12.6, { size: 7.4, bold: true, color: [51, 65, 85], align: 'center' });
        });
        y += 18;

        // Diagramme vectoriel des 4 jauges
        ensureSpace(44);
        pdf.rect(marginX, y - 2, contentW, 40, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.5 });
        an.jauges.forEach((jg, idx) => {
            const gy = y + 2.5 + idx * 9.3;
            pdf.drawText(jg.label.slice(0, 44), marginX + 3, gy, { size: 7.8, bold: true, color: [15, 23, 42] });
            pdf.drawText(jg.detail.slice(0, 56), marginX + 3, gy + 3.4, { size: 6.7, color: [100, 116, 139] });
            const bx = marginX + 86, bw = 72, bh = 4.2;
            pdf.rect(bx, gy - 2.2, bw, bh, { fill: [226, 232, 240], stroke: [203, 213, 225], lineWidth: 0.3 });
            const fw = Math.max(0, Math.min(bw, (jg.pct / 100) * bw));
            if (fw > 0) pdf.rect(bx, gy - 2.2, fw, bh, { fill: jg.rgb });
            if (jg.id === 'cloture') {
                pdf.line(bx + 0.75 * bw, gy - 3.0, bx + 0.75 * bw, gy + bh - 1.4, [8, 37, 103], 1.0);
            }
            pdf.drawText(jg.pctStr, marginX + contentW - 3, gy + 1.0, { size: 8.6, bold: true, color: jg.rgb, align: 'right' });
        });
        y += 41.5;
        drawTableAnalysis(`${cSynth.n}.3.`, 'Analyse chiffrée et en pourcentages (%) des 4 jauges de performance', tc.jauges);

        // CHAPITRE III : DOSSIER INDIVIDUEL OU INDICATEURS CLÉS N vs N-1 (+ PARTS %)
        if (model.type === 'DOSSIER_INDIVIDUEL' && model.fiche) {
            const f = model.fiche;
            const cFiche = nextChap();
            sectionTitle(`${cFiche.r}. Instruction Détaillée de la Fiche d'Alerte`);
            subHeading(`${cFiche.n}.1. Tableau récapitulatif des rubriques de l'alerte`);
            const fPairs = [
                ['Référence / Date', `${f.reference || 'En cours'} — ${formatDateFR(f.dateAlerte)}`],
                ['Région / Centre', `${f.regionConcernee || ''} — ${f.centreConcerne || ''}`],
                ['Contrôleur / État / Risque', `${f.controleur || ''} · ${ETAT_LABELS[f.etatAlerte] || f.etatAlerte || ''} · ${RISQUE_LABELS[f.niveauRisque] || f.niveauRisque || ''}`],
                ['Objet', f.objet || ''],
                ['Constat détaillé', f.description || ''],
                ['Risque identifié', f.risqueIdentifie || ''],
                ['Recommandation SMART', f.recommandation || ''],
                ['Avis chef de centre', f.avisResponsable || 'Réservé à la saisie du chef de centre (non renseigné).']
            ];
            fPairs.forEach((pair, idx) => {
                const valLines = pdf.wrapText(pdfSafeText(pair[1]), contentW - 54, 8.5, false);
                const rowH = Math.max(6.5, valLines.length * 4.0 + 2.5);
                ensureSpace(rowH + 1);
                pdf.rect(marginX, y - 2.5, 48, rowH, { fill: [241, 245, 249], stroke: [203, 213, 225], lineWidth: 0.4 });
                pdf.rect(marginX + 48, y - 2.5, contentW - 48, rowH, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.4 });
                pdf.drawText(pair[0], marginX + 2.5, y + 1.5, { size: 8.2, bold: true, color: [8, 37, 103] });
                pdf.drawText(valLines, marginX + 50.5, y + 1.5, { size: 8.5, color: [15, 23, 42], lineHeightMm: 4.0 });
                y += rowH;
            });
            y += 3;
            drawTableAnalysis(`${cFiche.n}.2.`, 'Commentaire chiffré et lecture analytique de la fiche', tc.ficheDetail);
        } else if (sec.kpiComparatif !== false) {
            const cKpi = nextChap();
            sectionTitle(`${cKpi.r}. Indicateurs Clés, Parts (%) & Comparaison Automatique (N vs N-1)`);
            subHeading(`${cKpi.n}.1. Tableau comparatif des indicateurs chiffrés et poids relatifs (%)`);
            const prev = c ? c.precedent : null;
            const rows = [
                ["Volume total d'alertes", String(an.total), '100,0 %', prev ? String(prev.total) : '—', c ? c.volume.formatted : '—'],
                ['Initiales / Suivis 2ᵉ contrôle', `${an.initiales} / ${an.suivis}`, `${fmtNum1FR(an.initialesPct)}% / ${fmtNum1FR(an.suivisPct)}%`, prev ? `${prev.suivisCount || 0} suiv.` : '—', '—'],
                ['Alertes Clôturées', String(an.cloturees), `${fmtNum1FR(an.clotureesPct)} %`, prev ? String(prev.parEtat.CLOTUREE) : '—', c ? c.cloturees.formatted : '—'],
                ['Alertes En cours', String(an.enCours), `${fmtNum1FR(an.enCoursPct)} %`, prev ? String(prev.parEtat.EN_COURS) : '—', '—'],
                ['Alertes Non clôturées', String(an.nonCloturees), `${fmtNum1FR(an.nonClotureesPct)} %`, prev ? String(prev.parEtat.NON_CLOTUREE) : '—', '—'],
                ['Risques Majeurs (Crit.+Élev.)', `${an.majeurs} (${an.majeursOuverts} ouv.)`, `${fmtNum1FR(an.majeursPct)} %`, prev ? String((prev.parRisque.CRITIQUE || 0) + (prev.parRisque.ELEVE || 0)) : '—', c ? c.critiques.formatted : '—'],
                ['Avis renseignés / Sans avis ouv.', `${an.avecAvis} / ${an.sansAvisOuvertes}`, `${fmtNum1FR(an.tauxAvisPct)} %`, prev ? `${prev.sansAvis} s.avis` : '—', c ? c.sansAvis.formatted : '—'],
                [`Centres impactés (/ ${an.parcRef})`, `${an.centresImpactes}/${an.parcRef}`, `${fmtNum1FR(an.couvertureParcPct)} %`, prev ? `${prev.centresUniques} (${prev.couvertureParc}%)` : '—', prev ? `${an.centresImpactes - prev.centresUniques >= 0 ? '+' : ''}${an.centresImpactes - prev.centresUniques}` : '—']
            ];
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Indicateur de pilotage', marginX + 2.5, y + 1.1, { size: 8.1, bold: true, color: [255, 255, 255] });
            pdf.drawText('Effectif N', marginX + 86, y + 1.1, { size: 8.1, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Part / Taux (%)', marginX + 114, y + 1.1, { size: 8.1, bold: true, color: [255, 214, 10], align: 'center' });
            pdf.drawText('Réf. N-1', marginX + 141, y + 1.1, { size: 8.1, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Évolution', marginX + 166, y + 1.1, { size: 8.1, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.3;
            rows.forEach((r, idx) => {
                ensureSpace(6.5);
                pdf.rect(marginX, y - 1, contentW, 6.2, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(r[0], marginX + 2.5, y + 3.0, { size: 8.0, bold: true, color: [8, 37, 103] });
                pdf.drawText(r[1], marginX + 86, y + 3.0, { size: 8.0, bold: true, color: [15, 23, 42], align: 'center' });
                pdf.drawText(r[2], marginX + 114, y + 3.0, { size: 8.0, bold: true, color: [13, 59, 142], align: 'center' });
                pdf.drawText(r[3], marginX + 141, y + 3.0, { size: 7.9, color: [71, 85, 105], align: 'center' });
                pdf.drawText(r[4].slice(0, 18), marginX + 166, y + 3.0, { size: 7.8, bold: true, color: [8, 37, 103], align: 'center' });
                y += 6.2;
            });
            y += 3.2;
            drawTableAnalysis(`${cKpi.n}.2.`, 'Analyse chiffrée et en pourcentages (%) des écarts N vs N-1', tc.kpiComparatif);
        }

        // CHAPITRE IV : BENCHMARK COMPARATIF & COUVERTURE TERRITORIALE (%)
        if (sec.benchmark !== false && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cBench = nextChap();
            sectionTitle(`${cBench.r}. Positionnement, Benchmark Comparatif & Couverture Territoriale (%)`);
            subHeading(`${cBench.n}.1. Tableau de benchmark multi-niveaux et ratios de couverture (%)`);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Axe de benchmark', marginX + 2.5, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255] });
            pdf.drawText('Ratio & %', marginX + 82, y + 1.1, { size: 8.0, bold: true, color: [255, 214, 10], align: 'center' });
            pdf.drawText('Répartition & Lecture analytique', marginX + 106, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255] });
            y += 4.3;
            an.benchmarkRows.forEach((br, idx) => {
                const col1Lines = pdf.wrapText(br.indicateur, 58, 7.8, true).slice(0, 3);
                const col3Lines = pdf.wrapText(`${br.repartition} — ${br.lecture}`, 73, 7.6, false).slice(0, 3);
                const maxL = Math.max(col1Lines.length, col3Lines.length, 1);
                const rH = maxL * 3.7 + 2.8;
                ensureSpace(rH + 1);
                pdf.rect(marginX, y - 1, contentW, rH, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(col1Lines, marginX + 2.5, y + 2.6, { size: 7.8, bold: true, color: [8, 37, 103], lineHeightMm: 3.7 });
                pdf.drawText(br.valeur.slice(0, 26), marginX + 82, y + 2.6, { size: 7.8, bold: true, color: [15, 23, 42], align: 'center' });
                pdf.drawText(col3Lines, marginX + 106, y + 2.6, { size: 7.6, color: [51, 65, 85], lineHeightMm: 3.7 });
                y += rH;
            });
            y += 3.2;
            drawTableAnalysis(`${cBench.n}.2.`, 'Analyse chiffrée du positionnement et de la couverture territoriale (%)', tc.benchmark);
        }

        // CHAPITRE V : GRAPHIQUES & DIAGRAMMES VECTORIELS PDF (2 ANNEAUX + BARRES EMPILÉES + CHRONOLOGIE)
        if (sec.graphiques !== false && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cGr = nextChap();
            sectionTitle(`${cGr.r}. Graphiques & Diagrammes Vectoriels (Anneaux, Barres Empilées & Chronologie)`);

            // V.1. Double Diagramme Circulaire en Anneau Vectoriel (État % & Niveau de Risque %)
            subHeading(`${cGr.n}.1. Diagrammes circulaires en anneau — Répartition par État (%) et Niveau de risque (%)`);
            ensureSpace(50);
            pdf.rect(marginX, y - 2, contentW, 46, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.5 });

            const drawVectorDonut = (cxMm, cyMm, rOut, rIn, slices, titleStr) => {
                pdf.drawText(titleStr, cxMm + 22, y + 3.2, { size: 8.5, bold: true, color: [8, 37, 103], align: 'center' });
                const sum = slices.reduce((acc, sl) => acc + sl.count, 0);
                if (sum <= 0) {
                    pdf.annulusSector(cxMm, cyMm, rOut, rIn, 0, Math.PI * 2, [226, 232, 240], [203, 213, 225]);
                } else {
                    let a0 = -Math.PI / 2;
                    slices.forEach((sl) => {
                        if (sl.count <= 0) return;
                        const sw = (sl.count / sum) * Math.PI * 2;
                        pdf.annulusSector(cxMm, cyMm, rOut, rIn, a0, a0 + sw, sl.rgb, [255, 255, 255]);
                        a0 += sw;
                    });
                }
                pdf.drawText(String(sum), cxMm, cyMm + 0.6, { size: 9.8, bold: true, color: [8, 37, 103], align: 'center' });
                pdf.drawText('100%', cxMm, cyMm + 4.0, { size: 6.5, color: [100, 116, 139], align: 'center' });

                slices.forEach((sl, idx) => {
                    const lx = cxMm + rOut + 5;
                    const ly = cyMm - 11 + idx * 7.2;
                    pdf.rect(lx, ly - 2.6, 3.2, 3.2, { fill: sl.rgb });
                    pdf.drawText(`${sl.label} : ${sl.fullLabel}`, lx + 4.8, ly, { size: 7.7, bold: true, color: [15, 23, 42] });
                });
            };

            drawVectorDonut(marginX + 21, y + 24, 15.5, 8.2, an.chartEtat, "1. État de l'alerte (%)");
            pdf.line(marginX + contentW / 2, y + 2, marginX + contentW / 2, y + 41, [226, 232, 240], 0.6);
            drawVectorDonut(marginX + contentW / 2 + 21, y + 24, 15.5, 8.2, an.chartRisque, '2. Niveau de risque (%)');
            y += 47.5;
            drawTableAnalysis(`${cGr.n}.2.`, 'Analyse chiffrée et en pourcentages (%) des 2 diagrammes circulaires', tc.chartEtatRisque);

            // V.3. Graphique Vectoriel à Barres Empilées (Régions / Centres / Contrôleurs par État)
            if (an.chartGeo.items.length > 0) {
                subHeading(`${cGr.n}.3. Graphique à barres empilées — ${an.chartGeo.title}`);
                ensureSpace(56);
                const gItems = an.chartGeo.items.slice(0, 8);
                pdf.rect(marginX, y - 2, contentW, 52, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.5 });

                // Légende
                const legG = [
                    { lbl: 'Non clôturée', rgb: [220, 38, 38] },
                    { lbl: 'En cours', rgb: [234, 179, 8] },
                    { lbl: 'Clôturée', rgb: [22, 163, 74] }
                ];
                legG.forEach((lg, i) => {
                    const lx = marginX + 96 + i * 28;
                    pdf.rect(lx, y + 0.5, 3, 3, { fill: lg.rgb });
                    pdf.drawText(lg.lbl, lx + 4.2, y + 3.0, { size: 6.9, bold: true, color: [30, 41, 59] });
                });

                const px = marginX + 12, py = y + 8, pw = contentW - 18, ph = 31;
                const maxG = Math.max(1, ...gItems.map((x) => x.total));
                for (let g = 0; g <= 4; g++) {
                    const gy = py + ph - (g / 4) * ph;
                    pdf.line(px, gy, px + pw, gy, [226, 232, 240], 0.4);
                    pdf.drawText(String(Math.round((g / 4) * maxG)), px - 2, gy + 1, { size: 6.5, color: [100, 116, 139], align: 'right' });
                }
                const slot = pw / gItems.length;
                const bW = Math.min(12, Math.max(6, slot * 0.52));
                gItems.forEach((it, idx) => {
                    const bx = px + idx * slot + (slot - bW) / 2;
                    let curB = py + ph;
                    [
                        { v: it.nonClot, rgb: [220, 38, 38] },
                        { v: it.encours, rgb: [234, 179, 8] },
                        { v: it.clot, rgb: [22, 163, 74] }
                    ].forEach((sg) => {
                        if (sg.v <= 0) return;
                        const sh = (sg.v / maxG) * ph;
                        pdf.rect(bx, curB - sh, bW, sh, { fill: sg.rgb });
                        curB -= sh;
                    });
                    pdf.drawText(`${it.total} (${fmtNum1FR(it.partPct)}%)`, bx + bW / 2, curB - 1.2, { size: 6.4, bold: true, color: [8, 37, 103], align: 'center' });
                    pdf.drawText(pdfSafeText(it.label).slice(0, 11), bx + bW / 2, py + ph + 3.8, { size: 6.6, bold: true, color: [15, 23, 42], align: 'center' });
                    pdf.drawText(`Cl.${it.tauxClotureStr}`, bx + bW / 2, py + ph + 7.2, { size: 6.0, color: [22, 101, 52], align: 'center' });
                });
                y += 53.5;
                drawTableAnalysis(`${cGr.n}.4.`, 'Analyse chiffrée du graphique comparatif à barres empilées (%)', tc.chartGeo);
            }

            // V.5. Graphique Vectoriel Combiné Histogramme + Courbes (Évolution Chronologique)
            if (an.timeline.buckets.length > 0) {
                subHeading(`${cGr.n}.5. Graphique combiné (Histogramme + Courbes) — ${an.timeline.title}`);
                ensureSpace(54);
                const tItems = an.timeline.buckets.slice(-12);
                pdf.rect(marginX, y - 2, contentW, 50, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.5 });

                // Légende
                pdf.rect(marginX + 68, y + 0.5, 3, 3, { fill: [13, 59, 142] });
                pdf.drawText('Total émis', marginX + 72.2, y + 3.0, { size: 6.8, bold: true, color: [13, 59, 142] });
                pdf.line(marginX + 98, y + 2, marginX + 104, y + 2, [22, 163, 74], 1.5);
                pdf.drawText('Courbe Clôturées', marginX + 105.5, y + 3.0, { size: 6.8, bold: true, color: [22, 101, 52] });
                pdf.polyline([[marginX + 135, y + 2], [marginX + 141, y + 2]], [220, 38, 38], 1.4, true);
                pdf.drawText('Courbe Crit.+Élevé', marginX + 142.5, y + 3.0, { size: 6.8, bold: true, color: [153, 27, 27] });

                const px = marginX + 12, py = y + 8, pw = contentW - 18, ph = 30;
                const maxT = Math.max(1, ...tItems.map((b) => b.total));
                for (let g = 0; g <= 4; g++) {
                    const gy = py + ph - (g / 4) * ph;
                    pdf.line(px, gy, px + pw, gy, [226, 232, 240], 0.4);
                    pdf.drawText(String(Math.round((g / 4) * maxT)), px - 2, gy + 1, { size: 6.5, color: [100, 116, 139], align: 'right' });
                }
                const slot = pw / tItems.length;
                const bW = Math.min(9.5, Math.max(4.5, slot * 0.46));
                const clotLine = [];
                const majLine = [];
                tItems.forEach((b, idx) => {
                    const cx = px + idx * slot + slot / 2;
                    const bh = (b.total / maxT) * ph;
                    if (bh > 0) pdf.rect(cx - bW / 2, py + ph - bh, bW, bh, { fill: [59, 130, 246] });
                    pdf.drawText(`${b.total}`, cx, py + ph - bh - 1.2, { size: 6.4, bold: true, color: [8, 37, 103], align: 'center' });
                    pdf.drawText(b.label, cx, py + ph + 3.8, { size: 6.3, color: [15, 23, 42], align: 'center' });
                    pdf.drawText(`${fmtNum1FR(b.partPct)}%`, cx, py + ph + 7.0, { size: 5.9, color: [13, 59, 142], align: 'center' });
                    clotLine.push([cx, py + ph - (b.clot / maxT) * ph]);
                    majLine.push([cx, py + ph - (b.majeurs / maxT) * ph]);
                });
                pdf.polyline(clotLine, [22, 163, 74], 1.5, false);
                clotLine.forEach((pt) => pdf.rect(pt[0] - 0.8, pt[1] - 0.8, 1.6, 1.6, { fill: [22, 163, 74] }));
                pdf.polyline(majLine, [220, 38, 38], 1.3, true);
                majLine.forEach((pt) => pdf.rect(pt[0] - 0.8, pt[1] - 0.8, 1.6, 1.6, { fill: [220, 38, 38] }));

                y += 51.5;
                drawTableAnalysis(`${cGr.n}.6.`, "Analyse chiffrée de la dynamique d'évolution chronologique (%)", tc.chartTimeline);
            }
        }

        // CHAPITRE VI : MATRICE CROISÉE ÉTAT × RISQUE (EFFECTIFS ET % DANS CHAQUE CELLULE)
        if (sec.matrice && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cMat = nextChap();
            sectionTitle(`${cMat.r}. Cartographie & Matrice Croisée État × Niveau de Risque (Effectifs & %)`);
            subHeading(`${cMat.n}.1. Tableau matriciel État d'avancement × Criticité (N et % du total)`);
            ensureSpace(34);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText("État de l'alerte", marginX + 2.5, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255] });
            pdf.drawText('Critique (N · %)', marginX + 54, y + 1.1, { size: 7.8, bold: true, color: [254, 202, 202], align: 'center' });
            pdf.drawText('Élevé (N · %)', marginX + 83, y + 1.1, { size: 7.8, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Moyen (N · %)', marginX + 112, y + 1.1, { size: 7.8, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Faible (N · %)', marginX + 140, y + 1.1, { size: 7.8, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Total (N · %)', marginX + 168, y + 1.1, { size: 7.8, bold: true, color: [255, 214, 10], align: 'center' });
            y += 4.3;
            an.matriceRows.forEach((mr, idx) => {
                ensureSpace(6.5);
                pdf.rect(marginX, y - 1, contentW, 6.3, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(mr.label, marginX + 2.5, y + 3.1, { size: 8.0, bold: true, color: [8, 37, 103] });
                pdf.drawText(mr.cells.CRITIQUE.text, marginX + 54, y + 3.1, { size: 7.9, bold: true, color: [153, 27, 27], align: 'center' });
                pdf.drawText(mr.cells.ELEVE.text, marginX + 83, y + 3.1, { size: 7.8, color: [15, 23, 42], align: 'center' });
                pdf.drawText(mr.cells.MOYEN.text, marginX + 112, y + 3.1, { size: 7.8, color: [15, 23, 42], align: 'center' });
                pdf.drawText(mr.cells.FAIBLE.text, marginX + 140, y + 3.1, { size: 7.8, color: [15, 23, 42], align: 'center' });
                pdf.drawText(mr.totalText, marginX + 168, y + 3.1, { size: 7.9, bold: true, color: [8, 37, 103], align: 'center' });
                y += 6.3;
            });
            // Ligne Total par risque
            ensureSpace(7);
            const ct = an.matriceColTotals;
            pdf.rect(marginX, y - 1, contentW, 6.5, { fill: [239, 246, 255], stroke: [147, 197, 253], lineWidth: 0.45 });
            pdf.drawText('Total par risque', marginX + 2.5, y + 3.2, { size: 8.0, bold: true, color: [8, 37, 103] });
            pdf.drawText(ct.CRITIQUE.text, marginX + 54, y + 3.2, { size: 7.9, bold: true, color: [153, 27, 27], align: 'center' });
            pdf.drawText(ct.ELEVE.text, marginX + 83, y + 3.2, { size: 7.9, bold: true, color: [194, 65, 12], align: 'center' });
            pdf.drawText(ct.MOYEN.text, marginX + 112, y + 3.2, { size: 7.9, bold: true, color: [180, 83, 9], align: 'center' });
            pdf.drawText(ct.FAIBLE.text, marginX + 140, y + 3.2, { size: 7.9, bold: true, color: [22, 101, 52], align: 'center' });
            pdf.drawText(`${an.total} (100,0 %)`, marginX + 168, y + 3.2, { size: 8.0, bold: true, color: [8, 37, 103], align: 'center' });
            y += 9.5;
            drawTableAnalysis(`${cMat.n}.2.`, "Analyse chiffrée et en pourcentages (%) de la matrice d'exposition", tc.matrice);
        }

        // CHAPITRE VII : DIAGRAMME HORIZONTAL PARETO & TABLEAU PROCESSUS MÉTIERS (%)
        if (sec.domaines && an.byDomaine.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cDom = nextChap();
            sectionTitle(`${cDom.r}. Diagramme de Pareto & Causes Racines par Processus Métier (%)`);
            subHeading(`${cDom.n}.1. Diagramme horizontal & tableau Pareto des processus (%)`);
            const domList = an.byDomaine.slice(0, 7);
            const maxD = Math.max(1, domList[0].total);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Rang & Processus métier', marginX + 2.5, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255] });
            pdf.drawText('Diagramme Pareto', marginX + 76, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255] });
            pdf.drawText('Nb', marginX + 123, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Part (%)', marginX + 139, y + 1.1, { size: 8.0, bold: true, color: [255, 214, 10], align: 'center' });
            pdf.drawText('Cumul (%)', marginX + 157, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Clôt. (%)', marginX + 174, y + 1.1, { size: 8.0, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.3;
            domList.forEach((d, idx) => {
                ensureSpace(6.6);
                pdf.rect(marginX, y - 1, contentW, 6.3, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(`#${idx + 1} ${pdfSafeText(d.domaine).slice(0, 32)}`, marginX + 2.5, y + 3.1, { size: 7.9, bold: true, color: [15, 23, 42] });
                pdf.rect(marginX + 76, y + 0.6, 38, 3.2, { fill: [226, 232, 240] });
                pdf.rect(marginX + 76, y + 0.6, Math.max(1.2, (d.total / maxD) * 38), 3.2, { fill: idx === 0 ? [8, 37, 103] : [29, 78, 216] });
                pdf.drawText(String(d.total), marginX + 123, y + 3.1, { size: 8.0, bold: true, color: [8, 37, 103], align: 'center' });
                pdf.drawText(d.partStr, marginX + 139, y + 3.1, { size: 7.9, bold: true, color: [13, 59, 142], align: 'center' });
                pdf.drawText(d.cumulStr, marginX + 157, y + 3.1, { size: 7.8, color: [51, 65, 85], align: 'center' });
                pdf.drawText(d.tauxClotureStr, marginX + 174, y + 3.1, { size: 7.8, bold: true, color: [22, 101, 52], align: 'center' });
                y += 6.3;
            });
            y += 3.2;
            drawTableAnalysis(`${cDom.n}.2.`, 'Analyse chiffrée des vulnérabilités par processus et Pareto (%)', tc.domaines);
        }

        // CHAPITRE VIII : CLASSEMENT TERRITORIAL PAR RÉGION (%)
        if (sec.regions !== false && an.byRegion.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cReg = nextChap();
            sectionTitle(`${cReg.r}. Synthèse & Classement Territorial par Région (Effectifs & %)`);
            subHeading(`${cReg.n}.1. Tableau comparatif des Directions Régionales`);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Région', marginX + 2.5, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Tot.', marginX + 54, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Part (%)', marginX + 71, y + 1.1, { size: 7.9, bold: true, color: [255, 214, 10], align: 'center' });
            pdf.drawText('Cl./EC/NC', marginX + 94, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Crit.+Él. (%)', marginX + 122, y + 1.1, { size: 7.9, bold: true, color: [254, 202, 202], align: 'center' });
            pdf.drawText('Parc (%)', marginX + 150, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Clôt. (%)', marginX + 173, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.3;
            an.byRegion.slice(0, 10).forEach((r, idx) => {
                ensureSpace(6.5);
                pdf.rect(marginX, y - 1, contentW, 6.2, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(`#${idx + 1} ${pdfSafeText(r.region).slice(0, 22)}`, marginX + 2.5, y + 3.0, { size: 7.8, bold: true, color: [15, 23, 42] });
                pdf.drawText(String(r.total), marginX + 54, y + 3.0, { size: 7.9, bold: true, color: [8, 37, 103], align: 'center' });
                pdf.drawText(r.partStr, marginX + 71, y + 3.0, { size: 7.8, bold: true, color: [13, 59, 142], align: 'center' });
                pdf.drawText(`${r.clot}/${r.encours}/${r.nonClot}`, marginX + 94, y + 3.0, { size: 7.6, color: [51, 65, 85], align: 'center' });
                pdf.drawText(r.majeursStr, marginX + 122, y + 3.0, { size: 7.7, bold: true, color: [153, 27, 27], align: 'center' });
                pdf.drawText(r.couvertureRegStr, marginX + 150, y + 3.0, { size: 7.5, color: [51, 65, 85], align: 'center' });
                pdf.drawText(r.tauxClotureStr, marginX + 173, y + 3.0, { size: 7.8, bold: true, color: [22, 101, 52], align: 'center' });
                y += 6.2;
            });
            y += 3.2;
            drawTableAnalysis(`${cReg.n}.2.`, 'Analyse chiffrée et comparative inter-régionale (%)', tc.regions);
        }

        // CHAPITRE IX : TOP CENTRES LES PLUS EXPOSÉS (%)
        if (sec.topZones && an.byCentre.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cTop = nextChap();
            sectionTitle(`${cTop.r}. Classement des Top Centres les Plus Exposés (Effectifs & %)`);
            subHeading(`${cTop.n}.1. Tableau de classement des centres par volume, poids (%) et clôture (%)`);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Rang & Centre', marginX + 2.5, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Région', marginX + 68, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Tot.', marginX + 105, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Part (%)', marginX + 122, y + 1.1, { size: 7.9, bold: true, color: [255, 214, 10], align: 'center' });
            pdf.drawText('Crit.+Él. (%)', marginX + 148, y + 1.1, { size: 7.9, bold: true, color: [254, 202, 202], align: 'center' });
            pdf.drawText('Clôt. (%)', marginX + 173, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.3;
            an.byCentre.slice(0, 12).forEach((ct, idx) => {
                ensureSpace(6.5);
                pdf.rect(marginX, y - 1, contentW, 6.2, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(`#${idx + 1} ${pdfSafeText(ct.centre).slice(0, 28)}`, marginX + 2.5, y + 3.0, { size: 7.8, bold: true, color: [15, 23, 42] });
                pdf.drawText(pdfSafeText(ct.region).slice(0, 17), marginX + 68, y + 3.0, { size: 7.6, color: [71, 85, 105] });
                pdf.drawText(String(ct.total), marginX + 105, y + 3.0, { size: 7.9, bold: true, color: [8, 37, 103], align: 'center' });
                pdf.drawText(ct.partStr, marginX + 122, y + 3.0, { size: 7.8, bold: true, color: [13, 59, 142], align: 'center' });
                pdf.drawText(ct.majeursStr, marginX + 148, y + 3.0, { size: 7.7, bold: true, color: [153, 27, 27], align: 'center' });
                pdf.drawText(ct.tauxClotureStr, marginX + 173, y + 3.0, { size: 7.8, bold: true, color: [22, 101, 52], align: 'center' });
                y += 6.2;
            });
            y += 3.2;
            drawTableAnalysis(`${cTop.n}.2.`, 'Analyse chiffrée de la concentration par centre (%)', tc.topZones);
        }

        // CHAPITRE X : DIAGRAMME HORIZONTAL & TABLEAU ACTIVITÉ DES CONTRÔLEURS (%)
        if (sec.controleurs !== false && an.byControleur.length > 0 && model.type !== 'DOSSIER_INDIVIDUEL') {
            const cCtrl = nextChap();
            sectionTitle(`${cCtrl.r}. Diagramme & Tableau d'Activité des Contrôleurs (Effectifs & %)`);
            subHeading(`${cCtrl.n}.1. Diagramme horizontal empilé & participation par contrôleur (%)`);
            const ctrlList = an.byControleur.slice(0, 10);
            const maxCt = Math.max(1, ctrlList[0].total);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Contrôleur', marginX + 2.5, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Diagramme États', marginX + 58, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Alertes', marginX + 104, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Part (%)', marginX + 122, y + 1.1, { size: 7.9, bold: true, color: [255, 214, 10], align: 'center' });
            pdf.drawText('Suivis (%)', marginX + 147, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('Clôt. (%)', marginX + 173, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.3;
            ctrlList.forEach((ct, idx) => {
                ensureSpace(6.5);
                pdf.rect(marginX, y - 1, contentW, 6.2, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(`#${idx + 1} ${pdfSafeText(ct.controleur).slice(0, 24)}`, marginX + 2.5, y + 3.0, { size: 7.8, bold: true, color: [15, 23, 42] });
                pdf.rect(marginX + 58, y + 0.6, 36, 3.0, { fill: [226, 232, 240] });
                let curX = marginX + 58;
                [
                    { v: ct.clot, rgb: [22, 163, 74] },
                    { v: ct.encours, rgb: [234, 179, 8] },
                    { v: ct.nonClot, rgb: [220, 38, 38] }
                ].forEach((sg) => {
                    if (sg.v <= 0) return;
                    const sw = (sg.v / maxCt) * 36;
                    pdf.rect(curX, y + 0.6, sw, 3.0, { fill: sg.rgb });
                    curX += sw;
                });
                pdf.drawText(String(ct.total), marginX + 104, y + 3.0, { size: 7.9, bold: true, color: [8, 37, 103], align: 'center' });
                pdf.drawText(ct.partStr, marginX + 122, y + 3.0, { size: 7.8, bold: true, color: [13, 59, 142], align: 'center' });
                pdf.drawText(ct.suivisStr, marginX + 147, y + 3.0, { size: 7.6, color: [51, 65, 85], align: 'center' });
                pdf.drawText(ct.tauxClotureStr, marginX + 173, y + 3.0, { size: 7.8, bold: true, color: [22, 101, 52], align: 'center' });
                y += 6.2;
            });
            y += 3.2;
            drawTableAnalysis(`${cCtrl.n}.2.`, "Analyse chiffrée de l'activité et du suivi 2ᵉ contrôle (%)", tc.controleurs);
        }

        // CHAPITRE XI : POINTS DE VIGILANCE & PLAN D'ACTION RECOMMANDÉ
        if (sec.recommandations !== false) {
            const cRec = nextChap();
            sectionTitle(`${cRec.r}. Points de Vigilance & Plan d'Action Managérial Recommandé`);
            subHeading(`${cRec.n}.1. Diagnostic détaillé des zones de vigilance prioritaire`, [153, 27, 27]);
            (s.pointsVigilance || []).forEach((pt) => {
                const lines = pdf.wrapText(`• ${pt}`, contentW - 6, 8.8, false);
                ensureSpace(lines.length * 4.2 + 2);
                pdf.drawText(lines, marginX + 3, y, { size: 8.8, color: [127, 29, 29], lineHeightMm: 4.2 });
                y += lines.length * 4.2 + 1.4;
            });
            y += 1.4;
            subHeading(`${cRec.n}.2. Dispositif correctif, recommandations SMART et priorités managériales`, [22, 101, 52]);
            (s.prioritesManageriales || []).forEach((pt) => {
                const lines = pdf.wrapText(`• ${pt}`, contentW - 6, 8.8, false);
                ensureSpace(lines.length * 4.2 + 2);
                pdf.drawText(lines, marginX + 3, y, { size: 8.8, color: [15, 23, 42], lineHeightMm: 4.2 });
                y += lines.length * 4.2 + 1.4;
            });
            y += 1.8;
        }

        // CHAPITRE XII : FOCUS ALERTES PRIORITAIRES OUVERTES (%) & REGISTRE DÉTAILLÉ
        const maxRowsPdf = Math.min((model.formInfo && model.formInfo.maxAlertsInTable) || 35, 35);
        const listTablePdf = model.type === 'DOSSIER_INDIVIDUEL' ? (model.historiqueCentre || []) : (model.alertesN || []);
        if (sec.tableauAlertes && listTablePdf.length > 0) {
            if (model.type !== 'DOSSIER_INDIVIDUEL' && an.openPriorities.length > 0) {
                const cPrio = nextChap();
                sectionTitle(`${cPrio.r}. Focus Portefeuille des Alertes Prioritaires Ouvertes (${an.openPriorities.length} — ${fmtNum1FR(an.ouvertesPct)} %)`);
                subHeading(`${cPrio.n}.1. Dossiers ouverts classés par criticité décroissante`);
                ensureSpace(14);
                pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [153, 27, 27] });
                pdf.drawText('Date', marginX + 2.5, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
                pdf.drawText('Centre', marginX + 23, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
                pdf.drawText("Objet de l'alerte ouverte", marginX + 64, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
                pdf.drawText('Risque', marginX + 145, y + 1.1, { size: 7.9, bold: true, color: [255, 214, 10], align: 'center' });
                pdf.drawText('État', marginX + 168, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
                y += 4.3;
                an.openPriorities.slice(0, Math.min(18, maxRowsPdf)).forEach((a, idx) => {
                    ensureSpace(6.5);
                    pdf.rect(marginX, y - 1, contentW, 6.1, { fill: idx % 2 === 1 ? [254, 242, 242] : [255, 255, 255], stroke: [252, 165, 165], lineWidth: 0.3 });
                    pdf.drawText(formatDateFR(a.dateAlerte), marginX + 2.5, y + 2.9, { size: 7.6, color: [51, 65, 85] });
                    pdf.drawText(pdfSafeText(a.centreConcerne || '').slice(0, 21), marginX + 23, y + 2.9, { size: 7.7, bold: true, color: [15, 23, 42] });
                    pdf.drawText(pdfSafeText(a.objet || '').slice(0, 44), marginX + 64, y + 2.9, { size: 7.6, color: [15, 23, 42] });
                    pdf.drawText(pdfSafeText(RISQUE_LABELS[a.niveauRisque] || a.niveauRisque || '').slice(0, 10), marginX + 145, y + 2.9, { size: 7.7, bold: true, color: [153, 27, 27], align: 'center' });
                    pdf.drawText(pdfSafeText(ETAT_LABELS[a.etatAlerte] || a.etatAlerte || '').slice(0, 12), marginX + 168, y + 2.9, { size: 7.6, color: [51, 65, 85], align: 'center' });
                    y += 6.1;
                });
                y += 3.2;
                drawTableAnalysis(`${cPrio.n}.2.`, 'Analyse chiffrée et en pourcentages (%) du portefeuille prioritaire ouvert', tc.priorities);
            }

            const cTab = nextChap();
            const tblTitle = model.type === 'DOSSIER_INDIVIDUEL'
                ? 'Historique Multi-Années du Même Centre (Analyse de Récurrence)'
                : `Registre Détaillé des Alertes de la Période (${Math.min(maxRowsPdf, listTablePdf.length)} / ${listTablePdf.length})`;
            sectionTitle(`${cTab.r}. ${tblTitle}`);
            subHeading(`${cTab.n}.1. Tableau nominatif détaillé des dossiers enregistrés`);
            ensureSpace(14);
            pdf.rect(marginX, y - 3.5, contentW, 6.8, { fill: [8, 37, 103] });
            pdf.drawText('Date', marginX + 2.5, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Centre', marginX + 23, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText("Objet de l'alerte", marginX + 64, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255] });
            pdf.drawText('Risque', marginX + 145, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            pdf.drawText('État', marginX + 168, y + 1.1, { size: 7.9, bold: true, color: [255, 255, 255], align: 'center' });
            y += 4.3;
            listTablePdf.slice(0, maxRowsPdf).forEach((a, idx) => {
                ensureSpace(6.6);
                pdf.rect(marginX, y - 1, contentW, 6.1, { fill: idx % 2 === 1 ? [248, 250, 252] : [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.35 });
                pdf.drawText(formatDateFR(a.dateAlerte), marginX + 2.5, y + 2.9, { size: 7.7, color: [51, 65, 85] });
                pdf.drawText(pdfSafeText(a.centreConcerne || '').slice(0, 21), marginX + 23, y + 2.9, { size: 7.8, bold: true, color: [15, 23, 42] });
                pdf.drawText(pdfSafeText(a.objet || '').slice(0, 44), marginX + 64, y + 2.9, { size: 7.7, color: [15, 23, 42] });
                pdf.drawText(pdfSafeText(RISQUE_LABELS[a.niveauRisque] || a.niveauRisque || '').slice(0, 10), marginX + 145, y + 2.9, { size: 7.7, bold: true, color: a.niveauRisque === 'CRITIQUE' ? [153, 27, 27] : [8, 37, 103], align: 'center' });
                pdf.drawText(pdfSafeText(ETAT_LABELS[a.etatAlerte] || a.etatAlerte || '').slice(0, 12), marginX + 168, y + 2.9, { size: 7.7, color: [51, 65, 85], align: 'center' });
                y += 6.1;
            });
            y += 3.2;
            drawTableAnalysis(`${cTab.n}.2.`, 'Lecture analytique chiffrée et synthèse (%) du registre détaillé', tc.tableauAlertes);
        }

        // CHAPITRE FINAL : CONCLUSION GÉNÉRALE DÉTAILLÉE
        const cConcl = nextChap();
        sectionTitle(`${cConcl.r}. Conclusion Générale, Arbitrages & Dispositif de Suivi`);
        conclParas.forEach((p, idx) => {
            subHeading(`${cConcl.n}.${idx + 1}. ${p.titre}`);
            drawParagraphBox(p.texte, [255, 253, 245], [217, 166, 30]);
        });
        y += 2;

        // VISA DE VALIDATION HUMAINE
        ensureSpace(24);
        pdf.rect(marginX, y, contentW, 20, { fill: [255, 251, 235], stroke: [8, 37, 103], lineWidth: 0.9 });
        pdf.drawText('VISA DE VALIDATION HUMAINE & TRAÇABILITÉ OFFICIELLE', marginX + 4, y + 5.5, { size: 8.8, bold: true, color: [8, 37, 103] });
        pdf.drawText(`Validé par : ${v.username || ''} (${v.fonction || ''} — ${v.region || ''})`, marginX + 4, y + 11.5, { size: 8.5, color: [15, 23, 42] });
        pdf.drawText(`Validé le : ${v.dateValidation || formatDateTimeFR(new Date())}   |   Signature : ___________________`, marginX + 4, y + 16.8, { size: 8.5, color: [51, 65, 85] });

        pdf.addFooters('Barid Al-Maghrib — Fiche de Contrôle Intelligente (FCI) V2 — Centre de rapports et présentation (Word-PDF-PPT)');
        const filename = `${sanitizeFilename(model.titre)}_${toISO(new Date())}.pdf`;
        return downloadPdfString(pdf.buildPdfString(), filename);
    }

    async function exporterSyntheseRapide(synthese, format, options) {
        if (!synthese || !synthese.kpi) return { success: false, message: 'Aucune synthèse disponible à télécharger.' };
        const opts = options || {};
        const fmt = String(format || 'WORD').toUpperCase();
        const user = opts.user || getCurrentUserSafe() || { username: 'utilisateur', fonction: 'Contrôleur Permanent', region: 'SIEGE' };
        const recurrences = Array.isArray(opts.recurrences) ? opts.recurrences : [];
        const titreDoc = opts.titre || `Synthèse Décisionnelle — ${synthese.perimetreLabel || 'Barid Al-Maghrib'}`;
        const k = synthese.kpi;
        const c = synthese.comparatif;
        const nowStr = new Date().toLocaleString('fr-FR');
        const dateFile = new Date().toISOString().slice(0, 10);

        try {
            const db = globalScope.GADatabase || globalScope.GADBManager;
            if (db && typeof db.enregistrerActionHistorique === 'function') {
                db.enregistrerActionHistorique({
                    action: 'EXPORT_SYNTHESE_AC',
                    type: 'EXPORT_SYNTHESE_AC',
                    objet: titreDoc,
                    details: `Téléchargement synthèse ${fmt} — ${synthese.perimetreLabel || ''} · ${synthese.periodeLabel || ''}`,
                    regionConcernee: (user && user.region) || 'SIEGE'
                });
            }
        } catch (e) {}

        // Téléchargement direct d'un vrai fichier .pdf natif (100% hors-ligne, 0 CDN, 0 fenêtre d'impression)
        if (fmt === 'PDF') {
            return genererSynthesePdfDirect(synthese, opts);
        }

        const recHtml = recurrences.length
            ? `<div class="sec" style="background:#FEF2F2;border:1.5px solid #FCA5A5;padding:10px 12px;">
                <h2 style="color:#991B1B;border-color:#FCA5A5;">Récurrences multi-années détectées (Mission d'inspection conseillée)</h2>
                <ul>${recurrences.map((r) => `<li><strong>${escapeHtml(r.centre)}</strong> (${escapeHtml(r.region || '')}) : ${r.total} alerte(s) cumulées sur l'historique BDD dont ${r.critiques} critique(s).</li>`).join('')}</ul>
               </div>`
            : '';

        const domHtml = k.topDomaines && k.topDomaines.length
            ? `<div class="sec">
                <h2>Processus les plus exposés</h2>
                <table><thead><tr><th>Processus / Domaine</th><th style="text-align:center;">Alertes</th><th style="text-align:center;">Part (%)</th></tr></thead>
                <tbody>${k.topDomaines.slice(0, 6).map((d) => `<tr><td>${escapeHtml(d.domaine)}</td><td style="text-align:center;"><strong>${d.total}</strong></td><td style="text-align:center;">${d.part} %</td></tr>`).join('')}</tbody></table>
               </div>`
            : '';

        const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(titreDoc)}</title>
<style>
  @page { size: A4 portrait; margin: 16mm 14mm; }
  body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; color: #0F172A; margin: 0; font-size: 10.5pt; line-height: 1.5; background: #FFFFFF; }
  .banner { background: #1B365D; color: #FFFFFF; padding: 14px 18px; border-bottom: 4px solid #D9A61E; margin-bottom: 14px; }
  .banner .org { font-size: 8.5pt; letter-spacing: 0.6px; color: #FDE68A; font-weight: bold; text-transform: uppercase; }
  .banner h1 { margin: 4px 0 4px 0; font-size: 15pt; color: #FFFFFF; }
  .banner .sub { font-size: 9.5pt; color: #E2E8F0; }
  .meta { font-size: 9pt; color: #475569; margin-bottom: 14px; background: #F8FAFC; padding: 8px 12px; border: 1px solid #CBD5E1; }
  table.kpi { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
  table.kpi td { width: 25%; border: 1px solid #CBD5E1; padding: 9px 10px; text-align: center; background: #F8FAFC; }
  table.kpi .lbl { font-size: 8.2pt; color: #475569; text-transform: uppercase; font-weight: bold; }
  table.kpi .val { font-size: 15pt; font-weight: bold; color: #1B365D; margin: 3px 0; }
  table.kpi .sub { font-size: 8.2pt; color: #334155; }
  .sec { margin-bottom: 14px; page-break-inside: avoid; }
  h2 { font-size: 11.5pt; color: #1B365D; border-bottom: 2px solid #D9A61E; padding-bottom: 3px; margin: 0 0 8px 0; }
  .exec-box { background: #F8FAFC; border-left: 4px solid #1B365D; padding: 10px 13px; text-align: justify; }
  ul { margin: 4px 0 0 18px; padding: 0; }
  li { margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 9.8pt; }
  th { background: #1B365D; color: #FFFFFF; text-align: left; padding: 6px 8px; border: 1px solid #1B365D; }
  td { border: 1px solid #CBD5E1; padding: 5px 8px; vertical-align: top; }
  .visa-box { margin-top: 18px; border: 1.5px solid #1B365D; background: #FFFBEB; padding: 10px 12px; page-break-inside: avoid; }
  .visa-box table td { border: none; padding: 3px 6px; font-size: 9.2pt; }
</style>
</head>
<body>
  <div class="banner">
    <div class="org">Barid Al-Maghrib · Direction Contrôle Générale · Division Contrôle Permanent</div>
    <h1>${escapeHtml(titreDoc)}</h1>
    <div class="sub">Périmètre : ${escapeHtml(synthese.perimetreLabel || '')} · Période : ${escapeHtml(synthese.periodeLabel || '')}</div>
  </div>
  <div class="meta">
    <strong>Généré le :</strong> ${escapeHtml(nowStr)} &nbsp;|&nbsp;
    <strong>Contrôleur :</strong> ${escapeHtml(user.username || '')} (${escapeHtml(user.fonction || user.role || '')} — ${escapeHtml(user.region || '')}) &nbsp;|&nbsp;
    <strong>Moteur :</strong> ${escapeHtml(synthese.moteurLabel || 'Agent Contrôleur IA (AC) — Barid Al-Maghrib')}
  </div>
  <table class="kpi">
    <tr>
      <td><div class="lbl">Alertes périmètre</div><div class="val">${k.total}</div><div class="sub">${c ? escapeHtml(c.volume.formatted) : `${k.centresUniques} centre(s)`}</div></td>
      <td><div class="lbl">Critiques (ouvertes)</div><div class="val" style="color:#B91C1C;">${k.parRisque.CRITIQUE} (${k.critiquesOuvertes})</div><div class="sub">${c ? escapeHtml(c.critiques.formatted) : `${k.parRisque.ELEVE} élevée(s)`}</div></td>
      <td><div class="lbl">Taux de clôture</div><div class="val" style="color:#047857;">${k.tauxCloture} %</div><div class="sub">${c ? escapeHtml(c.tauxCloture.formatted) : `${k.parEtat.CLOTUREE} clôturée(s)`}</div></td>
      <td><div class="lbl">Ouvertes sans avis</div><div class="val" style="color:#B45309;">${k.sansAvis}</div><div class="sub">Couverture parc : ${k.couvertureParc} %</div></td>
    </tr>
  </table>
  <div class="sec">
    <h2>Note de Synthèse Exécutive</h2>
    <div class="exec-box">${escapeHtml(synthese.syntheseExecutive || '').replace(/\n/g, '<br>')}</div>
  </div>
  <div class="sec">
    <h2>Points de Vigilance</h2>
    <ul>${(synthese.pointsVigilance || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
  </div>
  <div class="sec">
    <h2>Priorités Managériales &amp; Plan d'Action Recommandé</h2>
    <ul>${(synthese.prioritesManageriales || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
  </div>
  ${domHtml}
  ${recHtml}
  <div class="visa-box">
    <table>
      <tr>
        <td><strong>Visa Contrôle Permanent :</strong> ${escapeHtml(user.username || '')} (${escapeHtml(user.region || '')})</td>
        <td style="text-align:right;"><strong>Date &amp; Signature :</strong> _________________________</td>
      </tr>
    </table>
  </div>
</body>
</html>`;

        const safeSlug = sanitizeFilename(synthese.perimetreLabel || synthese.niveau || 'Synthese');
        const filename = `FCI_V2_Synthese_${safeSlug}_${dateFile}.doc`;
        const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { document.body.removeChild(a); } catch (e) {} URL.revokeObjectURL(url); }, 800);
        return { success: true, format: 'WORD', filename, directDownload: true };
    }

    // =========================================================================
    // 11. EXPORTS UNIVERSELS DIRECTS (EXCEL · WORD · PDF NATIF) POUR TOUTES LES FEUILLES GA
    // =========================================================================

    function triggerBlobDownload(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { document.body.removeChild(a); } catch (e) {} URL.revokeObjectURL(url); }, 1000);
    }

    /**
     * Exporte une ou plusieurs tables en Excel (.xlsx via SheetJS si présent, sinon .xls Excel HTML natif hors-ligne).
     * @param {Array<{name:string, rows:Array<Object>}>} sheets
     * @param {string} filenameBase
     */
    function exporterExcelUniversel(sheets, filenameBase) {
        const list = (Array.isArray(sheets) ? sheets : []).filter((s) => s && Array.isArray(s.rows) && s.rows.length > 0);
        if (!list.length) return { success: false, message: 'Aucune donnée à exporter en Excel.' };
        const stamp = toISO(new Date());
        const base = sanitizeFilename(filenameBase || 'FCI_V2_Export');

        if (globalScope.XLSX && globalScope.XLSX.utils) {
            const wb = globalScope.XLSX.utils.book_new();
            list.forEach((sh, idx) => {
                const ws = globalScope.XLSX.utils.json_to_sheet(sh.rows);
                const sheetName = String(sh.name || `Feuille_${idx + 1}`).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || `Feuille_${idx + 1}`;
                globalScope.XLSX.utils.book_append_sheet(wb, ws, sheetName);
            });
            const filename = `${base}_${stamp}.xlsx`;
            globalScope.XLSX.writeFile(wb, filename);
            return { success: true, format: 'EXCEL', filename, directDownload: true };
        }

        // Repli 100 % hors-ligne : classeur Excel HTML UTF-8 (.xls) reconnu nativement par Microsoft Excel
        const tablesHtml = list.map((sh) => {
            const headers = Object.keys(sh.rows[0]);
            const headHtml = headers.map((h) => `<th style="background:#1B365D;color:#FFFFFF;font-weight:bold;border:1px solid #0F2744;padding:6px 8px;text-align:left;">${escapeHtml(h)}</th>`).join('');
            const bodyHtml = sh.rows.map((r, rIdx) => {
                const bg = rIdx % 2 === 1 ? '#F8FAFC' : '#FFFFFF';
                return `<tr>${headers.map((h) => `<td style="background:${bg};border:1px solid #CBD5E1;padding:5px 8px;vertical-align:top;">${escapeHtml(r[h] == null ? '' : String(r[h])).replace(/\n/g, '<br>')}</td>`).join('')}</tr>`;
            }).join('');
            return `<h3 style="color:#1B365D;font-family:Calibri,Arial,sans-serif;">${escapeHtml(sh.name || 'Données')}</h3>
                    <table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:10pt;margin-bottom:16px;">
                        <thead><tr>${headHtml}</tr></thead>
                        <tbody>${bodyHtml}</tbody>
                    </table>`;
        }).join('');

        const xlsHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8"><style>table{border-collapse:collapse;}td,th{mso-number-format:"\\@";}</style></head>
<body>${tablesHtml}</body></html>`;
        const filename = `${base}_${stamp}.xls`;
        const blob = new Blob(['\ufeff', xlsHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
        triggerBlobDownload(blob, filename);
        return { success: true, format: 'EXCEL', filename, directDownload: true };
    }

    /**
     * Exporte une feuille GA complète au format Word (.doc) institutionnel Barid Al-Maghrib.
     */
    function exporterWordUniversel(config) {
        const cfg = config || {};
        const user = cfg.user || getCurrentUserSafe() || { username: 'utilisateur', fonction: 'Contrôleur Permanent', region: 'SIEGE' };
        const stamp = toISO(new Date());
        const nowStr = new Date().toLocaleString('fr-FR');
        const titre = cfg.titre || 'Export Fiche de Contrôle Intelligente (FCI) V2';
        const sousTitre = cfg.sousTitre || 'Barid Al-Maghrib · Direction Contrôle Générale · Division Contrôle Permanent';
        const meta = cfg.meta || `Exporté le ${nowStr} par ${user.username || ''} (${user.fonction || user.role || ''} — ${user.region || ''})`;

        let body = '';
        if (Array.isArray(cfg.kpis) && cfg.kpis.length) {
            const cells = cfg.kpis.slice(0, 4).map((kp) => `
                <td style="width:${Math.floor(100 / Math.min(4, cfg.kpis.length))}%;border:1px solid #CBD5E1;padding:9px;text-align:center;background:#F8FAFC;">
                    <div style="font-size:8pt;color:#475569;text-transform:uppercase;font-weight:bold;">${escapeHtml(kp.label)}</div>
                    <div style="font-size:14pt;font-weight:bold;color:#1B365D;margin:3px 0;">${escapeHtml(kp.value)}</div>
                    ${kp.sub ? `<div style="font-size:8pt;color:#334155;">${escapeHtml(kp.sub)}</div>` : ''}
                </td>`).join('');
            body += `<table style="width:100%;border-collapse:collapse;margin-bottom:14px;"><tr>${cells}</tr></table>`;
        }

        if (Array.isArray(cfg.keyValues) && cfg.keyValues.length) {
            const kvRows = cfg.keyValues.map((kv) => `
                <tr>
                    <th style="width:28%;background:#EEF2FF;color:#1B365D;border:1px solid #CBD5E1;padding:7px 9px;text-align:left;vertical-align:top;">${escapeHtml(kv.label)}</th>
                    <td style="background:#FFFFFF;color:#0F172A;border:1px solid #CBD5E1;padding:7px 9px;vertical-align:top;">${escapeHtml(kv.value || '—').replace(/\n/g, '<br>')}</td>
                </tr>`).join('');
            body += `<div class="sec"><table class="tbl">${kvRows}</table></div>`;
        }

        if (Array.isArray(cfg.sections) && cfg.sections.length) {
            cfg.sections.forEach((sec) => {
                let inner = '';
                (sec.paragraphs || []).forEach((p) => { inner += `<p class="exec">${escapeHtml(p).replace(/\n/g, '<br>')}</p>`; });
                if (Array.isArray(sec.bullets) && sec.bullets.length) {
                    inner += `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`;
                }
                body += `<div class="sec"><h2>${escapeHtml(sec.title || '')}</h2>${inner}</div>`;
            });
        }

        if (Array.isArray(cfg.tables) && cfg.tables.length) {
            cfg.tables.forEach((tbl) => {
                if (!tbl || !Array.isArray(tbl.headers) || !tbl.headers.length) return;
                const ths = tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
                const trs = (tbl.rows || []).length
                    ? tbl.rows.map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell == null ? '' : String(cell)).replace(/\n/g, '<br>')}</td>`).join('')}</tr>`).join('')
                    : `<tr><td colspan="${tbl.headers.length}" style="text-align:center;color:#64748B;">Aucune donnée disponible.</td></tr>`;
                body += `<div class="sec">${tbl.title ? `<h2>${escapeHtml(tbl.title)}</h2>` : ''}<table class="tbl"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
            });
        }

        const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(titre)}</title>
<style>
  @page { size: A4 portrait; margin: 15mm 14mm; }
  body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; color: #0F172A; font-size: 10pt; line-height: 1.45; margin: 0; background: #FFFFFF; }
  .banner { background: #1B365D; color: #FFFFFF; padding: 14px 18px; border-bottom: 4px solid #D9A61E; margin-bottom: 12px; }
  .banner .org { font-size: 8.5pt; color: #FDE68A; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
  .banner h1 { margin: 4px 0; font-size: 14.5pt; color: #FFFFFF; }
  .banner .sub { font-size: 9.2pt; color: #E2E8F0; }
  .meta { background: #F8FAFC; border: 1px solid #CBD5E1; padding: 7px 11px; font-size: 8.8pt; color: #475569; margin-bottom: 12px; }
  .sec { margin-bottom: 14px; }
  h2 { font-size: 11.2pt; color: #1B365D; border-bottom: 2px solid #D9A61E; padding-bottom: 3px; margin: 0 0 7px 0; }
  .exec { background: #F8FAFC; border-left: 4px solid #1B365D; padding: 8px 12px; margin: 0 0 7px 0; }
  ul { margin: 4px 0 6px 18px; padding: 0; } li { margin-bottom: 3px; }
  table.tbl { width: 100%; border-collapse: collapse; font-size: 9pt; }
  table.tbl th { background: #1B365D; color: #FFFFFF; padding: 6px 7px; border: 1px solid #1B365D; text-align: left; }
  table.tbl td { border: 1px solid #CBD5E1; padding: 5px 7px; vertical-align: top; }
  table.tbl tbody tr:nth-child(even) { background: #F8FAFC; }
  .visa { margin-top: 16px; border: 1.5px solid #1B365D; background: #FFFBEB; padding: 9px 12px; }
  .visa table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  .visa td { border: none; padding: 2px 4px; }
</style>
</head>
<body>
  <div class="banner">
    <div class="org">Barid Al-Maghrib · Direction Contrôle Générale · Division Contrôle Permanent</div>
    <h1>${escapeHtml(titre)}</h1>
    <div class="sub">${escapeHtml(sousTitre)}</div>
  </div>
  <div class="meta">${escapeHtml(meta)}</div>
  ${body}
  <div class="visa">
    <table><tr>
      <td><strong>Visa Contrôle Permanent :</strong> ${escapeHtml(user.username || '')} (${escapeHtml(user.region || '')})</td>
      <td style="text-align:right;"><strong>Date &amp; Signature :</strong> _________________________</td>
    </tr></table>
  </div>
</body>
</html>`;

        const filename = `${sanitizeFilename(cfg.filenameBase || titre)}_${stamp}.doc`;
        const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
        triggerBlobDownload(blob, filename);
        return { success: true, format: 'WORD', filename, directDownload: true };
    }

    /**
     * Exporte une feuille GA complète directement en fichier .pdf natif 1.4 (0 CDN, 0 pop-up, 0 impression).
     */
    function exporterPdfUniversel(config) {
        const cfg = config || {};
        const user = cfg.user || getCurrentUserSafe() || { username: 'utilisateur', fonction: 'Contrôleur Permanent', region: 'SIEGE' };
        const stamp = toISO(new Date());
        const nowStr = new Date().toLocaleString('fr-FR');
        const titre = cfg.titre || 'Export Fiche de Contrôle Intelligente (FCI) V2';
        const sousTitre = cfg.sousTitre || 'Barid Al-Maghrib · Direction Contrôle Générale · Division Contrôle Permanent';
        const meta = cfg.meta || `Exporté le ${nowStr}  |  Utilisateur : ${user.username || ''} (${user.fonction || user.role || ''} — ${user.region || ''})`;

        const pdf = createNativePdfWriter();
        const marginX = 13;
        const contentW = 210 - marginX * 2; // 184 mm
        const bottomLimit = 278;
        let y = 12;

        function ensureSpace(mm) {
            if (y + mm > bottomLimit) {
                pdf.addPage();
                y = 15;
            }
        }
        function drawSectionHeading(title) {
            ensureSpace(13);
            pdf.drawText(title, marginX, y, { size: 10.8, bold: true, color: [27, 54, 93] });
            y += 2.1;
            pdf.line(marginX, y, 210 - marginX, y, [217, 166, 30], 1.1);
            y += 5.2;
        }

        // 1. Bannière
        const titleLines = pdf.wrapText(titre, contentW - 10, 13.5, true);
        const subLines = pdf.wrapText(sousTitre, contentW - 10, 8.8, false);
        const bannerH = 11 + titleLines.length * 5.6 + subLines.length * 4.1 + 4;
        pdf.rect(marginX, y, contentW, bannerH, { fill: [27, 54, 93] });
        pdf.rect(marginX, y + bannerH, contentW, 1.5, { fill: [217, 166, 30] });
        pdf.drawText('BARID AL-MAGHRIB · DIRECTION CONTRÔLE GÉNÉRALE · DIVISION CONTRÔLE PERMANENT', marginX + 5, y + 6.5, {
            size: 7.7, bold: true, color: [253, 230, 138]
        });
        pdf.drawText(titleLines, marginX + 5, y + 13, { size: 13.5, bold: true, color: [255, 255, 255], lineHeightMm: 5.6 });
        pdf.drawText(subLines, marginX + 5, y + 13 + titleLines.length * 5.6 + 0.8, { size: 8.8, color: [226, 232, 240], lineHeightMm: 4.1 });
        y += bannerH + 4.5;

        // 2. Meta
        const metaLines = pdf.wrapText(meta, contentW - 6, 8.0, false);
        const metaH = metaLines.length * 3.9 + 4;
        pdf.rect(marginX, y, contentW, metaH, { fill: [248, 250, 252], stroke: [203, 213, 225], lineWidth: 0.5 });
        pdf.drawText(metaLines, marginX + 3, y + 4.6, { size: 8.0, color: [51, 65, 85], lineHeightMm: 3.9 });
        y += metaH + 5;

        // 3. KPIs (optionnel)
        if (Array.isArray(cfg.kpis) && cfg.kpis.length) {
            const list = cfg.kpis.slice(0, 4);
            const cardW = (contentW - (list.length - 1) * 2) / list.length;
            const cardH = 19;
            ensureSpace(cardH + 4);
            list.forEach((kp, idx) => {
                const cx = marginX + idx * (cardW + 2);
                const accent = kp.rgb || [27, 54, 93];
                pdf.rect(cx, y, cardW, cardH, { fill: [248, 250, 252], stroke: [203, 213, 225], lineWidth: 0.5 });
                pdf.rect(cx, y, cardW, 1.3, { fill: accent });
                pdf.drawText(pdfSafeText(kp.label).slice(0, 24), cx + cardW / 2, y + 5.5, { size: 6.9, bold: true, color: [71, 85, 105], align: 'center' });
                pdf.drawText(pdfSafeText(kp.value).slice(0, 18), cx + cardW / 2, y + 11.8, { size: 12, bold: true, color: accent, align: 'center' });
                if (kp.sub) {
                    pdf.drawText(pdfSafeText(kp.sub).slice(0, 26), cx + cardW / 2, y + 16.8, { size: 7.0, color: [51, 65, 85], align: 'center' });
                }
            });
            y += cardH + 6;
        }

        // 4. Champs clé/valeur (ex. Fiche des alertes 11 champs)
        if (Array.isArray(cfg.keyValues) && cfg.keyValues.length) {
            if (cfg.keyValuesTitle) drawSectionHeading(cfg.keyValuesTitle);
            const lblW = 48;
            const valW = contentW - lblW;
            cfg.keyValues.forEach((kv) => {
                const lLines = pdf.wrapText(kv.label || '', lblW - 4, 8.6, true);
                const vLines = pdf.wrapText(kv.value || '—', valW - 5, 9.0, false);
                const rowH = Math.max(lLines.length * 4.2, vLines.length * 4.3) + 4.2;
                if (rowH > bottomLimit - 20) {
                    // Troncature sécurisée pour un texte exceptionnellement long sur une seule cellule
                    const maxLines = Math.floor((bottomLimit - 30) / 4.3);
                    const sliced = vLines.slice(0, maxLines);
                    const hCap = sliced.length * 4.3 + 4.2;
                    ensureSpace(hCap);
                    pdf.rect(marginX, y, lblW, hCap, { fill: [238, 242, 255], stroke: [203, 213, 225], lineWidth: 0.45 });
                    pdf.rect(marginX + lblW, y, valW, hCap, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.45 });
                    pdf.drawText(lLines, marginX + 2.2, y + 4.6, { size: 8.6, bold: true, color: [27, 54, 93], lineHeightMm: 4.2 });
                    pdf.drawText(sliced, marginX + lblW + 2.5, y + 4.6, { size: 9.0, color: [15, 23, 42], lineHeightMm: 4.3 });
                    y += hCap;
                } else {
                    ensureSpace(rowH);
                    pdf.rect(marginX, y, lblW, rowH, { fill: [238, 242, 255], stroke: [203, 213, 225], lineWidth: 0.45 });
                    pdf.rect(marginX + lblW, y, valW, rowH, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.45 });
                    pdf.drawText(lLines, marginX + 2.2, y + 4.6, { size: 8.6, bold: true, color: [27, 54, 93], lineHeightMm: 4.2 });
                    pdf.drawText(vLines, marginX + lblW + 2.5, y + 4.6, { size: 9.0, color: [15, 23, 42], lineHeightMm: 4.3 });
                    y += rowH;
                }
            });
            y += 5;
        }

        // 5. Sections narratives / listes
        if (Array.isArray(cfg.sections) && cfg.sections.length) {
            cfg.sections.forEach((sec) => {
                if (sec.title) drawSectionHeading(sec.title);
                (sec.paragraphs || []).forEach((p) => {
                    const lines = pdf.wrapText(p, contentW - 7, 9.2, false);
                    const boxH = lines.length * 4.4 + 4;
                    ensureSpace(Math.min(boxH + 2, 30));
                    if (y + boxH <= bottomLimit) {
                        pdf.rect(marginX, y - 3, contentW, boxH, { fill: [248, 250, 252] });
                        pdf.rect(marginX, y - 3, 1.4, boxH, { fill: [27, 54, 93] });
                        pdf.drawText(lines, marginX + 4, y + 1.1, { size: 9.2, color: [15, 23, 42], lineHeightMm: 4.4 });
                        y += boxH + 2;
                    } else {
                        lines.forEach((ln) => {
                            ensureSpace(5);
                            pdf.drawText(ln, marginX + 3, y, { size: 9.2, color: [15, 23, 42] });
                            y += 4.4;
                        });
                        y += 2;
                    }
                });
                (sec.bullets || []).forEach((b) => {
                    const lines = pdf.wrapText(`• ${b}`, contentW - 4, 9.0, false);
                    ensureSpace(lines.length * 4.3 + 2);
                    pdf.drawText(lines, marginX + 2, y, { size: 9.0, color: [15, 23, 42], lineHeightMm: 4.3 });
                    y += lines.length * 4.3 + 1.4;
                });
                y += 2;
            });
        }

        // 6. Tableaux multi-colonnes avec répétition automatique des en-têtes sur saut de page
        if (Array.isArray(cfg.tables) && cfg.tables.length) {
            cfg.tables.forEach((tbl) => {
                if (!tbl || !Array.isArray(tbl.headers) || !tbl.headers.length) return;
                if (tbl.title) drawSectionHeading(tbl.title);
                const colCount = tbl.headers.length;
                const rawWeights = (Array.isArray(tbl.colWidths) && tbl.colWidths.length === colCount)
                    ? tbl.colWidths
                    : tbl.headers.map(() => 100 / colCount);
                const sumW = rawWeights.reduce((a, b) => a + b, 0) || 100;
                const colW = rawWeights.map((w) => (w / sumW) * contentW);
                const fontSize = colCount >= 7 ? 7.3 : (colCount >= 5 ? 7.9 : 8.5);
                const lineH = fontSize * 0.48;

                function drawTableHeader() {
                    ensureSpace(12);
                    const hdrH = 7.2;
                    let cx = marginX;
                    tbl.headers.forEach((h, i) => {
                        pdf.rect(cx, y, colW[i], hdrH, { fill: [27, 54, 93], stroke: [27, 54, 93], lineWidth: 0.4 });
                        const hLines = pdf.wrapText(h, colW[i] - 2.4, fontSize, true).slice(0, 2);
                        pdf.drawText(hLines, cx + 1.3, y + 4.4, { size: fontSize, bold: true, color: [255, 255, 255], lineHeightMm: lineH });
                        cx += colW[i];
                    });
                    y += hdrH;
                }

                drawTableHeader();
                const dataRows = Array.isArray(tbl.rows) ? tbl.rows : [];
                if (!dataRows.length) {
                    pdf.rect(marginX, y, contentW, 7, { fill: [255, 255, 255], stroke: [203, 213, 225], lineWidth: 0.4 });
                    pdf.drawText('Aucune donnée disponible.', marginX + contentW / 2, y + 4.6, { size: 8.5, color: [100, 116, 139], align: 'center' });
                    y += 9;
                } else {
                    dataRows.forEach((row, rIdx) => {
                        const wrappedCells = tbl.headers.map((_, cIdx) => {
                            const val = row[cIdx] == null ? '' : String(row[cIdx]);
                            return pdf.wrapText(val, Math.max(8, colW[cIdx] - 2.4), fontSize, false).slice(0, 6);
                        });
                        const maxLines = Math.max(1, ...wrappedCells.map((wc) => wc.length));
                        const rowH = maxLines * lineH + 3.2;
                        if (y + rowH > bottomLimit) {
                            pdf.addPage();
                            y = 15;
                            drawTableHeader();
                        }
                        let cx = marginX;
                        const fillBg = rIdx % 2 === 1 ? [248, 250, 252] : [255, 255, 255];
                        wrappedCells.forEach((lines, cIdx) => {
                            pdf.rect(cx, y, colW[cIdx], rowH, { fill: fillBg, stroke: [203, 213, 225], lineWidth: 0.35 });
                            pdf.drawText(lines, cx + 1.3, y + 3.6, { size: fontSize, color: [15, 23, 42], lineHeightMm: lineH });
                            cx += colW[cIdx];
                        });
                        y += rowH;
                    });
                    y += 4;
                }
            });
        }

        // 7. Bloc Visa
        ensureSpace(19);
        pdf.rect(marginX, y, contentW, 14.5, { fill: [255, 251, 235], stroke: [27, 54, 93], lineWidth: 0.8 });
        pdf.drawText(`Visa Contrôle Permanent : ${user.username || ''} (${user.region || ''})`, marginX + 4, y + 5.8, {
            size: 8.8, bold: true, color: [27, 54, 93]
        });
        pdf.drawText('Date & Signature : _____________________________', 210 - marginX - 4, y + 11.2, {
            size: 8.6, color: [51, 65, 85], align: 'right'
        });

        pdf.addFooters('Barid Al-Maghrib — Fiche de Contrôle Intelligente (FCI) V2');
        const filename = `${sanitizeFilename(cfg.filenameBase || titre)}_${stamp}.pdf`;
        return downloadPdfString(pdf.buildPdfString(), filename);
    }

    const api = {
        REPORT_TYPES,
        REPORT_MODELS,
        REPORT_FORMS,
        calculerPeriodes,
        filtrerParPerimetre,
        calculerAnalytiqueComplete,
        genererImagesGraphiquesCanvas,
        compilerLivrable,
        buildInstitutionalHtml,
        buildBlankTemplateHtml,
        telechargerModeleType,
        importerModeleDirection,
        getSavedDirectionTemplate,
        saveDirectionTemplate,
        exporterWord,
        exporterPDF,
        exporterPowerPoint,
        exporterSyntheseRapide,
        exporterExcelUniversel,
        exporterWordUniversel,
        exporterPdfUniversel,
        ouvrirStudioRapports
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (globalScope) globalScope.AgentControleurLivrables = api;
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
