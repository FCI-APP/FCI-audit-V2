/**
 * FCI V2 — Pont Agent Contrôleur IA (AC) pour la Feuille 6 : Analyse & Pilotage (TDB)
 * Modèle fidèle à AnalysePilotage.html (GA V2) adapté aux niveaux CENTRE / RÉGIONAL / NATIONAL de FCI V2.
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

    function mapTdbItemToAlert(c) {
        if (!c || typeof c !== 'object') return null;
        const tcNum = parseFloat(c.tc);
        const niveauRisque = !isNaN(tcNum)
            ? (tcNum < 60 ? 'Critique' : (tcNum < 80 ? 'Élevé' : (tcNum < 95 ? 'Modéré' : 'Faible')))
            : 'Modéré';
        const stUp = String(c.statut || c.statutConstat || 'EN_COURS').toUpperCase();
        const etatAlerte = stUp === 'CLOTURE' ? 'Clôturée' : (stUp === 'NON_CLOTURE' ? 'Non clôturée' : 'En cours');
        return {
            id: c.idConstat || c.idEncaisse || c.id || '',
            dateAlerte: c.dateISO || c.date || c.dateControle || c.dateVerification || '',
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
            tc: Number(c.tc || 0)
        };
    }

    function getTdbStateSafe() {
        if (typeof window.getTdbStateForAC === 'function') return window.getTdbStateForAC();
        const db = (window.FCIDatabase && typeof window.FCIDatabase.getDB === 'function')
            ? window.FCIDatabase.getDB()
            : { constatsControle: [], constatsEncaisses: [] };
        const all = [...(db.constatsControle || []), ...(db.constatsEncaisses || [])];
        return { niveau: 'NATIONAL', region: '', centre: '', allData: all, filteredData: all };
    }

    function buildContextFromState(st) {
        const u = getUser();
        const niv = st.niveau === 'REGIONAL' ? 'REGION' : (st.niveau || 'NATIONAL');
        const perimetreLabel = niv === 'CENTRE'
            ? `Centre ${st.centre || '--'} (${st.region || '--'})`
            : (niv === 'REGION' ? `Région ${st.region || '--'}` : 'Niveau National (Toutes Régions)');
        return {
            niveau: niv,
            region: st.region || '',
            centre: st.centre || '',
            perimetreLabel,
            periodeLabel: st.periodeLabel || 'Toutes périodes',
            user: u
        };
    }

    function findMultiYearRecurrences(allAlerts, filteredAlerts) {
        const centresSet = new Set(filteredAlerts.map(a => String(a.centreConcerne || '').trim().toUpperCase()).filter(Boolean));
        const map = new Map();
        allAlerts.forEach(a => {
            const c = String(a.centreConcerne || '').trim();
            const k = c.toUpperCase();
            if (!c || (centresSet.size > 0 && !centresSet.has(k))) return;
            const prev = map.get(k) || { centre: c, region: a.regionConcernee || '--', total: 0, critiques: 0 };
            prev.total++;
            if (a.niveauRisque === 'Critique' || a.niveauRisque === 'Élevé') prev.critiques++;
            map.set(k, prev);
        });
        return [...map.values()].filter(x => x.total >= 3).sort((a, b) => b.total - a.total).slice(0, 5);
    }

    function updateBadge() {
        const IA = window.AgentControleurIA;
        const badge = document.getElementById('ac-an-engine-badge');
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

    function renderSynthesisCard(synth, recurrences, ctx, noteTag = '') {
        const box = document.getElementById('ac-an-synth-content');
        if (!box) return;
        lastRenderedSynthesis = synth;
        lastRenderedRecurrences = recurrences || [];

        const k = (synth && synth.kpis) || {};
        const resume = (synth && (synth.syntheseExecutive || synth.resume || synth.noteDirection)) || 'Analyse comité prête sur la vue active.';
        const vigilances = (synth && Array.isArray(synth.pointsVigilance)) ? synth.pointsVigilance : [];
        const priorites = (synth && Array.isArray(synth.prioritesManageriales)) ? synth.prioritesManageriales : [];
        const topDom = (k && Array.isArray(k.topDomaines)) ? k.topDomaines : [];

        box.innerHTML = `
            ${noteTag ? `<div style="margin-bottom:8px;">${noteTag}</div>` : ''}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px;">
                <div style="background:#F8FAFC;border:1px solid #CBD5E1;border-left:4px solid #003366;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#64748B;text-transform:uppercase;">Vue active (${esc(ctx.niveau)})</div>
                    <div style="font-size:1.15rem;font-weight:800;color:#003366;">${k.total ?? 0} constat(s)</div>
                </div>
                <div style="background:#FEF2F2;border:1px solid #FECACA;border-left:4px solid #DC2626;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#991B1B;text-transform:uppercase;">Critiques &amp; Élevés</div>
                    <div style="font-size:1.15rem;font-weight:800;color:#991B1B;">${(k.critiques || 0) + (k.eleves || 0)}</div>
                </div>
                <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-left:4px solid #059669;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#065F46;text-transform:uppercase;">Taux de clôture</div>
                    <div style="font-size:1.15rem;font-weight:800;color:#065F46;">${k.tauxCloture !== undefined ? k.tauxCloture + ' %' : '--'}</div>
                </div>
                <div style="background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #D97706;border-radius:8px;padding:9px 12px;">
                    <div style="font-size:0.7rem;font-weight:700;color:#92400E;text-transform:uppercase;">En cours / Non clôturés</div>
                    <div style="font-size:1.15rem;font-weight:800;color:#92400E;">${(k.enCours || 0) + (k.nonCloturees || 0)}</div>
                </div>
            </div>
            <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;font-size:0.82rem;line-height:1.55;color:#1E293B;">
                <div style="font-weight:800;color:#003366;margin-bottom:4px;"><i class="fa-solid fa-landmark"></i> Note de Synthèse Comité de Direction — ${esc(ctx.perimetreLabel)}</div>
                <div>${esc(resume).replace(/\n/g, '<br>')}</div>
                ${vigilances.length > 0 ? `<div style="margin-top:9px;"><strong style="color:#991B1B;">Points de vigilance &amp; Risques majeurs :</strong><ul style="margin:4px 0 0 18px;">${vigilances.slice(0, 4).map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>` : ''}
                ${priorites.length > 0 ? `<div style="margin-top:9px;"><strong style="color:#003366;">Plan d'action &amp; Priorités managériales :</strong><ul style="margin:4px 0 0 18px;">${priorites.slice(0, 4).map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
                ${topDom.length > 0 ? `<div style="margin-top:9px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><strong style="color:#003366;font-size:0.76rem;">Processus les plus exposés :</strong>${topDom.slice(0, 4).map(d => `<span style="background:#EFF6FF;color:#1E3A8A;border:1px solid #BFDBFE;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:700;">${esc(d.label || d.nom || d.id)} (${d.pct !== undefined ? d.pct + '%' : d.count})</span>`).join('')}</div>` : ''}
                ${recurrences.length > 0 ? `<div style="margin-top:9px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><strong style="color:#991B1B;font-size:0.76rem;">Récurrences multi-années :</strong>${recurrences.map(r => `<span style="background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;padding:2px 8px;border-radius:999px;font-size:0.72rem;font-weight:700;">${esc(r.centre)} (${r.total})</span>`).join('')}</div>` : ''}
            </div>
        `;
    }

    function refreshLocalSynthesis() {
        const IA = window.AgentControleurIA;
        if (!IA || typeof IA.genererSyntheseMultiNiveaux !== 'function') return;
        const st = getTdbStateSafe();
        const allAlerts = (st.allData || []).map(mapTdbItemToAlert).filter(Boolean);
        const filtered = (st.filteredData || []).map(mapTdbItemToAlert).filter(Boolean);
        const ctx = buildContextFromState(st);
        const recs = findMultiYearRecurrences(allAlerts, filtered);
        const synth = IA.genererSyntheseMultiNiveaux(filtered, ctx);
        renderSynthesisCard(synth, recs, ctx);
    }

    async function runCloudEnrichedSynthesis() {
        const IA = window.AgentControleurIA;
        if (!IA) return;
        const st = getTdbStateSafe();
        const allAlerts = (st.allData || []).map(mapTdbItemToAlert).filter(Boolean);
        const filtered = (st.filteredData || []).map(mapTdbItemToAlert).filter(Boolean);
        const ctx = buildContextFromState(st);
        const recs = findMultiYearRecurrences(allAlerts, filtered);

        if (!IA.isCloudModeReady || !IA.isCloudModeReady()) {
            const synth = IA.genererSyntheseMultiNiveaux(filtered, ctx);
            const warn = `<div class="ac-alert-card ac-lvl-warning" style="font-size:0.78rem;">💡 Mode local actif. Pour rédiger une Note Comité de Direction par <strong>Gemini / ChatGPT</strong>, activez votre clé API dans <a href="GestionAcces.html#tabAgentIA" style="color:#92400E;font-weight:800;text-decoration:underline;">Feuille 8 (Gestion des Accès) → Onglet 5</a>.</div>`;
            renderSynthesisCard(synth, recs, ctx, warn);
            return;
        }

        const btn = document.getElementById('ac-an-enrich-ai');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Rédaction Note Comité IA...'; }
        try {
            const synth = typeof IA.genererSyntheseMultiNiveauxAsync === 'function'
                ? await IA.genererSyntheseMultiNiveauxAsync(filtered, ctx)
                : IA.genererSyntheseMultiNiveaux(filtered, ctx);
            const ok = `<div class="ac-alert-card ac-lvl-ok" style="font-size:0.78rem;">✨ Note Comité de Direction rédigée par IA Générative Cloud (${esc(ctx.perimetreLabel)}).</div>`;
            renderSynthesisCard(synth, recs, ctx, ok);
        } catch (e) {
            refreshLocalSynthesis();
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '🧠 Rédiger Note Comité par IA Générative'; }
        }
    }

    function openReportsStudio(presetMode = 'STANDARD') {
        const LIV = window.AgentControleurLivrables;
        if (!LIV || typeof LIV.ouvrirStudioRapports !== 'function') return;
        const st = getTdbStateSafe();
        const allAlerts = (st.allData || []).map(mapTdbItemToAlert).filter(Boolean);
        const ctx = buildContextFromState(st);
        LIV.ouvrirStudioRapports({
            type: presetMode === 'PPT_COMITE' ? 'PRESENTATION_COMITE' : 'PERSONNALISE',
            modeleRapport: presetMode === 'PPT_COMITE' ? 'COMPARATIF' : 'ANALYTIQUE',
            formeRapport: 'DETAILLE',
            niveau: ctx.niveau,
            region: ctx.region,
            centre: ctx.centre,
            alertes: allAlerts,
            user: ctx.user,
            sourcePage: 'TDB'
        });
    }

    async function triggerExportPresentation(format) {
        const LIV = window.AgentControleurLivrables;
        const statusEl = document.getElementById('ac-an-export-status');
        if (!LIV) return;
        const st = getTdbStateSafe();
        const filtered = (st.filteredData || []).map(mapTdbItemToAlert).filter(Boolean);
        const ctx = buildContextFromState(st);
        if (statusEl) statusEl.textContent = `⏳ Génération ${format} en cours...`;
        try {
            const model = LIV.compilerLivrable({
                type: format === 'PPT' ? 'PRESENTATION_COMITE' : 'PERSONNALISE',
                modeleRapport: 'ANALYTIQUE',
                formeRapport: 'DETAILLE',
                modePpt: 'COMPLET',
                niveau: ctx.niveau,
                region: ctx.region,
                centre: ctx.centre,
                alertesDirectesN: filtered,
                user: ctx.user
            });
            if (format === 'WORD' && typeof LIV.exporterWord === 'function') LIV.exporterWord(model);
            else if (format === 'PDF' && typeof LIV.exporterPDF === 'function') LIV.exporterPDF(model);
            else if (format === 'PPT' && typeof LIV.exporterPowerPoint === 'function') await LIV.exporterPowerPoint(model);
            if (statusEl) statusEl.textContent = `✔ Présentation ${format} téléchargée.`;
        } catch (e) {
            if (statusEl) statusEl.textContent = `⚠ Erreur export ${format} : ${e.message || e}`;
        }
    }

    function initTdbBridge() {
        const IA = window.AgentControleurIA;
        if (!IA) return;
        if (typeof IA.configure === 'function') IA.configure({ profile: 'FCI' });
        updateBadge();
        if (typeof IA.loadHybridConfigFromCloud === 'function') {
            IA.loadHybridConfigFromCloud().then(updateBadge).catch(() => {});
        }

        document.getElementById('ac-an-toggle')?.addEventListener('click', () => {
            const body = document.getElementById('ac-an-body');
            const btn = document.getElementById('ac-an-toggle');
            if (!body || !btn) return;
            const hide = body.style.display !== 'none';
            body.style.display = hide ? 'none' : 'block';
            btn.textContent = hide ? 'Déplier ▼' : 'Réduire ▲';
        });

        document.getElementById('ac-an-refresh-synth')?.addEventListener('click', refreshLocalSynthesis);
        document.getElementById('ac-an-enrich-ai')?.addEventListener('click', runCloudEnrichedSynthesis);
        document.getElementById('ac-an-open-studio')?.addEventListener('click', () => openReportsStudio('STANDARD'));
        document.getElementById('ac-an-open-studio-top')?.addEventListener('click', () => openReportsStudio('STANDARD'));
        document.getElementById('ac-an-open-ppt')?.addEventListener('click', () => openReportsStudio('PPT_COMITE'));

        document.getElementById('ac-an-export-synth-toggle')?.addEventListener('click', () => {
            const menu = document.getElementById('ac-an-export-synth-menu');
            if (menu) menu.style.display = menu.style.display === 'none' ? 'flex' : 'none';
        });
        document.getElementById('ac-an-export-word')?.addEventListener('click', () => triggerExportPresentation('WORD'));
        document.getElementById('ac-an-export-pdf')?.addEventListener('click', () => triggerExportPresentation('PDF'));
        document.getElementById('ac-an-export-ppt')?.addEventListener('click', () => triggerExportPresentation('PPT'));

        window.addEventListener('fci-tdb-rendered', () => setTimeout(refreshLocalSynthesis, 100));
        window.addEventListener('fci-db-synced', () => setTimeout(refreshLocalSynthesis, 150));
        window.addEventListener('fci-auth-ready', () => { updateBadge(); setTimeout(refreshLocalSynthesis, 150); });

        setTimeout(refreshLocalSynthesis, 450);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTdbBridge);
    } else {
        initTdbBridge();
    }
})();
