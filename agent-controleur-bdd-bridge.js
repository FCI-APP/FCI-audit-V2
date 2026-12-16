/**
 * FCI V2 — Pont Agent Contrôleur IA (AC) pour la Feuille 5 : Base de Données Centralisée (BDD)
 * Modèle fidèle à BDDAlertes.html (GA V2) adapté aux constats FC & FV de FCI V2.
 */
(function () {
    'use strict';

    let lastRenderedSynthesis = null;
    let lastRenderedRecurrences = [];

    function esc(s) {
        return String(s ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getUser() {
        return (window.FCIAuth && typeof window.FCIAuth.getCurrentUser === 'function')
            ? window.FCIAuth.getCurrentUser()
            : null;
    }

    function isSiege(u) {
        if (!u) return false;
        const reg = String(u.region || '').toUpperCase().trim();
        const role = String(u.role || '').toUpperCase().trim();
        return reg === 'SIEGE' || ['ADMIN', 'DIRECTEUR', 'CHEF_SERVICE'].includes(role);
    }

    function mapConstatToAlert(c) {
        if (!c || typeof c !== 'object') return null;
        const tcNum = parseFloat(c.tc);
        const niveauRisque = !isNaN(tcNum)
            ? (tcNum < 60 ? 'Critique' : (tcNum < 80 ? 'Élevé' : (tcNum < 95 ? 'Modéré' : 'Faible')))
            : 'Modéré';
        const stCode = String((c.statutInfo && c.statutInfo.code) || c.statut || c.statutConstat || 'EN_COURS').toUpperCase();
        const etatAlerte = stCode === 'CLOTURE' ? 'Clôturée' : (stCode === 'NON_CLOTURE' ? 'Non clôturée' : 'En cours');
        return {
            id: c.idConstat || c.idEncaisse || c.id || '',
            dateAlerte: c.dateISO && c.dateISO !== '9999-12-31' ? c.dateISO : (c.dateCtrlVerif || c.date || c.dateControle || ''),
            regionConcernee: c.region || '',
            centreConcerne: c.entite || c.site || c.centre || '',
            controleur: c.controleur || c.controleurId || '',
            etatAlerte,
            objet: `${c.processus || 'Contrôle'} — ${c.pc || c.controle || 'Point de contrôle'}`,
            description: `${c.constat || '--'} [POP: ${c.pop || 0} | ECH: ${c.ech || 0} | OK: ${c.ok || 0} | KO: ${c.ko || 0} | TC: ${Number(c.tc || 0).toFixed(1)}%]`,
            niveauRisque,
            risqueIdentifie: c.risque || '',
            recommandation: c.recommandation || '',
            avisResponsable: c.avisResponsable || '',
            processus: c.processus || '',
            tc: Number(c.tc || 0),
            ko: Number(c.ko || 0)
        };
    }

    function readAllAuthorizedAlerts() {
        const db = (window.FCIDatabase && typeof window.FCIDatabase.getDB === 'function')
            ? window.FCIDatabase.getDB()
            : { constatsControle: [], constatsEncaisses: [] };
        const all = [...(db.constatsControle || []), ...(db.constatsEncaisses || [])];
        return all.map(mapConstatToAlert).filter(Boolean);
    }

    function readFilteredAlertsFromBDD() {
        if (typeof window.getDernieresLignesBDD === 'function') {
            const rows = window.getDernieresLignesBDD() || [];
            return rows.map(mapConstatToAlert).filter(Boolean);
        }
        return readAllAuthorizedAlerts();
    }

    function readActiveFilters() {
        return {
            dateDebut: document.getElementById('selectFiltreDateDebut')?.value || 'TOUS',
            dateFin: document.getElementById('selectFiltreDateFin')?.value || 'TOUS',
            region: document.getElementById('selectFiltreRegion')?.value || 'TOUS',
            site: document.getElementById('selectFiltreSite')?.value || 'TOUS',
            processus: document.getElementById('selectFiltreProcessus')?.value || 'TOUS',
            statut: document.getElementById('selectFiltreStatut')?.value || 'TOUS',
            type: document.getElementById('selectFiltreType')?.value || 'TOUS',
            controleur: document.getElementById('selectFiltreControleur')?.value || 'TOUS'
        };
    }

    function buildScopeContext(flt) {
        const u = getUser();
        const siege = isSiege(u);
        let niveau = siege ? 'NATIONAL' : 'REGION';
        let region = flt.region !== 'TOUS' ? flt.region : (!siege && u ? u.region : '');
        let centre = flt.site !== 'TOUS' ? flt.site : '';
        if (centre) niveau = 'CENTRE';
        else if (region) niveau = 'REGION';
        const perimetreLabel = centre
            ? `Centre ${centre} (${region || '--'})`
            : (region ? `Région ${region}` : 'Périmètre National (Toutes Régions)');
        const periodeLabel = (flt.dateDebut !== 'TOUS' || flt.dateFin !== 'TOUS')
            ? `${flt.dateDebut !== 'TOUS' ? flt.dateDebut : '...'} → ${flt.dateFin !== 'TOUS' ? flt.dateFin : '...'}`
            : 'Toutes périodes';
        return { niveau, region, centre, perimetreLabel, periodeLabel, user: u };
    }

    function findMultiYearRecurrences(allAlerts, filteredAlerts) {
        const centresPresent = new Set(filteredAlerts.map(a => String(a.centreConcerne || '').trim().toUpperCase()).filter(Boolean));
        const counts = new Map();
        allAlerts.forEach(a => {
            const c = String(a.centreConcerne || '').trim();
            const key = c.toUpperCase();
            if (!c || (centresPresent.size > 0 && !centresPresent.has(key))) return;
            const prev = counts.get(key) || { centre: c, region: a.regionConcernee || '--', total: 0, critiques: 0 };
            prev.total++;
            if (a.niveauRisque === 'Critique' || a.niveauRisque === 'Élevé') prev.critiques++;
            counts.set(key, prev);
        });
        return [...counts.values()].filter(x => x.total >= 3).sort((a, b) => b.total - a.total).slice(0, 4);
    }

    function updateBadge() {
        const IA = window.AgentControleurIA;
        const badge = document.getElementById('ac-bdd-engine-badge');
        if (!badge || !IA) return;
        const cfg = IA.getHybridConfig ? IA.getHybridConfig() : {};
        if (IA.isCloudModeReady && IA.isCloudModeReady()) {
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

    function renderSynthesisCard(synth, recurrences, noteTag = '') {
        const box = document.getElementById('ac-bdd-synth-content');
        if (!box) return;
        lastRenderedSynthesis = synth;
        lastRenderedRecurrences = recurrences || [];

        const k = (synth && synth.kpis) || {};
        const resume = (synth && (synth.syntheseExecutive || synth.resume || synth.noteDirection)) || 'Synthèse disponible sur le périmètre affiché.';
        const vigilances = (synth && Array.isArray(synth.pointsVigilance)) ? synth.pointsVigilance : [];
        const priorites = (synth && Array.isArray(synth.prioritesManageriales)) ? synth.prioritesManageriales : [];

        box.innerHTML = `
            ${noteTag ? `<div style="margin-bottom:8px;">${noteTag}</div>` : ''}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px;">
                <div style="background:#F8FAFC;border:1px solid #CBD5E1;border-left:4px solid #003366;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#64748B;text-transform:uppercase;">Constats analysés</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#003366;">${k.total ?? 0}</div>
                </div>
                <div style="background:#FEF2F2;border:1px solid #FECACA;border-left:4px solid #DC2626;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#991B1B;text-transform:uppercase;">Risques Critiques / Élevés</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#991B1B;">${(k.critiques || 0) + (k.eleves || 0)}</div>
                </div>
                <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-left:4px solid #059669;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#065F46;text-transform:uppercase;">Taux de clôture</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#065F46;">${k.tauxCloture !== undefined ? k.tauxCloture + ' %' : '--'}</div>
                </div>
                <div style="background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #D97706;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#92400E;text-transform:uppercase;">En cours / Non clôturés</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#92400E;">${(k.enCours || 0) + (k.nonCloturees || 0)}</div>
                </div>
            </div>
            <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;font-size:0.82rem;line-height:1.55;color:#1E293B;">
                <div style="font-weight:800;color:#003366;margin-bottom:4px;"><i class="fa-solid fa-file-lines"></i> Synthèse exécutive BDD</div>
                <div>${esc(resume).replace(/\n/g, '<br>')}</div>
                ${vigilances.length > 0 ? `<div style="margin-top:9px;"><strong style="color:#991B1B;">Points de vigilance :</strong><ul style="margin:4px 0 0 18px;">${vigilances.slice(0, 4).map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>` : ''}
                ${priorites.length > 0 ? `<div style="margin-top:9px;"><strong style="color:#003366;">Priorités managériales :</strong><ul style="margin:4px 0 0 18px;">${priorites.slice(0, 4).map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
                ${recurrences.length > 0 ? `<div style="margin-top:9px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><strong style="color:#991B1B;font-size:0.76rem;">Récurrences multi-années :</strong>${recurrences.map(r => `<span style="background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:700;">${esc(r.centre)} (${r.total} constats · ${r.critiques} critiques/élevés)</span>`).join('')}</div>` : ''}
            </div>
        `;
    }

    function refreshLocalSynthesis() {
        const IA = window.AgentControleurIA;
        if (!IA || typeof IA.genererSyntheseMultiNiveaux !== 'function') return;
        const allAlerts = readAllAuthorizedAlerts();
        const filtered = readFilteredAlertsFromBDD();
        const flt = readActiveFilters();
        const ctx = buildScopeContext(flt);
        const recs = findMultiYearRecurrences(allAlerts, filtered);
        const synth = IA.genererSyntheseMultiNiveaux(filtered, ctx);
        renderSynthesisCard(synth, recs);
    }

    async function runCloudEnrichedSynthesis() {
        const IA = window.AgentControleurIA;
        if (!IA) return;
        const allAlerts = readAllAuthorizedAlerts();
        const filtered = readFilteredAlertsFromBDD();
        const flt = readActiveFilters();
        const ctx = buildScopeContext(flt);
        const recs = findMultiYearRecurrences(allAlerts, filtered);

        if (!IA.isCloudModeReady || !IA.isCloudModeReady()) {
            const synth = IA.genererSyntheseMultiNiveaux(filtered, ctx);
            const warn = `<div class="ac-alert-card ac-lvl-warning" style="font-size:0.78rem;">💡 Mode local actif. Pour enrichir la synthèse BDD par <strong>Gemini / ChatGPT</strong>, activez votre clé API dans <a href="GestionAcces.html#tabAgentIA" style="color:#92400E;font-weight:800;text-decoration:underline;">Feuille 8 (Gestion des Accès) → Onglet 5</a>.</div>`;
            renderSynthesisCard(synth, recs, warn);
            return;
        }

        const btn = document.getElementById('ac-bdd-enrich-ai');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Enrichissement IA Cloud...'; }
        try {
            const synth = typeof IA.genererSyntheseMultiNiveauxAsync === 'function'
                ? await IA.genererSyntheseMultiNiveauxAsync(filtered, ctx)
                : IA.genererSyntheseMultiNiveaux(filtered, ctx);
            const ok = `<div class="ac-alert-card ac-lvl-ok" style="font-size:0.78rem;">✨ Synthèse exécutive enrichie par IA Générative Cloud (périmètre : <strong>${esc(ctx.perimetreLabel)}</strong>).</div>`;
            renderSynthesisCard(synth, recs, ok);
        } catch (e) {
            refreshLocalSynthesis();
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '🧠 Enrichir par IA Générative'; }
        }
    }

    function openReportsStudio() {
        const LIV = window.AgentControleurLivrables;
        if (!LIV || typeof LIV.ouvrirStudioRapports !== 'function') return;
        const allAlerts = readAllAuthorizedAlerts();
        const flt = readActiveFilters();
        const ctx = buildScopeContext(flt);
        LIV.ouvrirStudioRapports({
            type: 'PERSONNALISE',
            modeleRapport: 'CONTROLE_AUDIT',
            formeRapport: 'DETAILLE',
            niveau: ctx.niveau,
            region: ctx.region,
            centre: ctx.centre,
            alertes: allAlerts,
            user: ctx.user,
            sourcePage: 'BDD'
        });
    }

    async function triggerExportSynth(format) {
        const LIV = window.AgentControleurLivrables;
        const statusEl = document.getElementById('ac-bdd-export-status');
        if (!LIV || !lastRenderedSynthesis) refreshLocalSynthesis();
        if (!LIV || typeof LIV.exporterSyntheseRapide !== 'function') return;
        if (statusEl) statusEl.textContent = `⏳ Génération ${format}...`;
        try {
            const flt = readActiveFilters();
            const ctx = buildScopeContext(flt);
            await LIV.exporterSyntheseRapide(lastRenderedSynthesis, format, {
                user: ctx.user,
                recurrences: lastRenderedRecurrences,
                titre: `Synthèse BDD FCI V2 — ${ctx.perimetreLabel}`
            });
            if (statusEl) statusEl.textContent = `✔ Synthèse ${format} téléchargée.`;
        } catch (e) {
            if (statusEl) statusEl.textContent = `⚠ Erreur export : ${e.message || e}`;
        }
    }

    function initBddBridge() {
        const IA = window.AgentControleurIA;
        if (!IA) return;
        if (typeof IA.configure === 'function') IA.configure({ profile: 'FCI' });
        updateBadge();
        if (typeof IA.loadHybridConfigFromCloud === 'function') {
            IA.loadHybridConfigFromCloud().then(updateBadge).catch(() => {});
        }

        document.getElementById('ac-bdd-toggle')?.addEventListener('click', () => {
            const body = document.getElementById('ac-bdd-body');
            const btn = document.getElementById('ac-bdd-toggle');
            if (!body || !btn) return;
            const hide = body.style.display !== 'none';
            body.style.display = hide ? 'none' : 'block';
            btn.textContent = hide ? 'Déplier ▼' : 'Réduire ▲';
        });

        document.getElementById('ac-bdd-refresh-synth')?.addEventListener('click', refreshLocalSynthesis);
        document.getElementById('ac-bdd-enrich-ai')?.addEventListener('click', runCloudEnrichedSynthesis);
        document.getElementById('ac-bdd-open-studio')?.addEventListener('click', openReportsStudio);
        document.getElementById('ac-bdd-open-studio-top')?.addEventListener('click', openReportsStudio);
        document.getElementById('ac-bdd-export-synth-toggle')?.addEventListener('click', () => {
            const menu = document.getElementById('ac-bdd-export-synth-menu');
            if (menu) menu.style.display = menu.style.display === 'none' ? 'flex' : 'none';
        });
        document.getElementById('ac-bdd-export-word')?.addEventListener('click', () => triggerExportSynth('WORD'));
        document.getElementById('ac-bdd-export-pdf')?.addEventListener('click', () => triggerExportSynth('PDF'));

        // Auto-sync avec tous les filtres BDD
        ['selectFiltreDateDebut', 'selectFiltreDateFin', 'selectFiltreRegion', 'selectFiltreSite', 'selectFiltreProcessus', 'selectFiltreStatut', 'selectFiltreType', 'selectFiltreControleur'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', () => setTimeout(refreshLocalSynthesis, 120));
        });
        window.addEventListener('fci-db-synced', () => setTimeout(refreshLocalSynthesis, 150));
        window.addEventListener('fci-auth-ready', () => { updateBadge(); setTimeout(refreshLocalSynthesis, 150); });

        try {
            if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel('fci_v2_database_sync');
                bc.onmessage = () => setTimeout(refreshLocalSynthesis, 200);
            }
        } catch (e) {}

        setTimeout(refreshLocalSynthesis, 350);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBddBridge);
    } else {
        initBddBridge();
    }
})();
