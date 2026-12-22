/**
 * ============================================================================
 * AGENT CONTRÔLEUR IA (AC) — NOYAU UNIVERSEL D'INTELLIGENCE MÉTIER (PLUG & PLAY)
 * ============================================================================
 * Module autonome et réutilisable pour :
 *   - GA V2 (Contrôle Permanent — Gestion des Alertes)
 *   - FCI (Contrôle Interne — Fiches de Contrôle Interne, sur activation)
 *   - Futures applications d'Audit Interne (FRAP) et Missions d'Inspection
 *
 * Barid Al-Maghrib — Direction Contrôle Générale — Division Contrôle Permanent
 * Créateur & Porteur du projet : AIT BABA ISMAIL (Contrôleur Permanent — Région Marrakech)
 *
 * Règles métier strictes V2.1 :
 *   - 9 processus métier Barid Al-Maghrib (Finance/Caisse, Transport/Acheminement,
 *     Traitement/Amana/Distribution, Sécurité/Sûreté, Guichet/Conformité,
 *     Valeurs Fiduciaires, SI/Traçabilité, Qualité Client, Gouvernance/Archivage)
 *   - 3 Niveaux rédactionnels au choix (SYNTHETIQUE / STANDARD / APPROFONDI)
 *     + Styles d'expression multiples variés sur tous les champs
 *   - Champ « Avis responsable / Chef de centre » : STRICTEMENT réservé au chef de centre,
 *     JAMAIS saisi par l'Agent IA et toujours facultatif
 *   - Doublons & Récurrences : balayage MULTI-ANNÉES sur l'intégralité de la BDD
 *     (aucune limite 20j / 90j)
 *   - Saisie manuelle 100 % libre OU assistée IA + Amélioration IA d'une saisie manuelle
 *   - Architecture Hybride : Moteur Expert intégré gratuit hors ligne + Option Cloud (Gemini/OpenAI)
 * ============================================================================
 */
(function (globalScope) {
    'use strict';

    // =========================================================================
    // 1. IDENTITÉ OFFICIELLE, PROFILS & NIVEAUX RÉDACTIONNELS
    // =========================================================================

    const IDENTITY = Object.freeze({
        code: 'AC',
        nom: 'Agent Contrôleur (AC)',
        nomComplet: 'Agent Contrôleur IA (AC)',
        sousTitre: 'Copilote Universel IA · Contrôle · Audit · Inspection',
        avatarPath: 'Agent_Controleur_AC_Sidebar.png?v=3',
        entite: 'Barid Al-Maghrib — Direction Contrôle Générale — Division Contrôle Permanent',
        porteur: 'AIT BABA ISMAIL — Contrôleur Permanent, Région Marrakech',
        version: '2.1.0'
    });

    const WRITING_LEVELS = Object.freeze({
        SYNTHETIQUE: {
            id: 'SYNTHETIQUE',
            label: 'Niveau 1 — Synthétique / Flash (Faible)',
            shortLabel: 'Synthétique',
            description: 'Formulation concise et directe allant à l\'essentiel (constat court, risque clé, action immédiate).'
        },
        STANDARD: {
            id: 'STANDARD',
            label: 'Niveau 2 — Standard / Opérationnel (Moyen)',
            shortLabel: 'Standard',
            description: 'Formulation institutionnelle équilibrée, factuelle, chiffrée et recommandation SMART complète.'
        },
        APPROFONDI: {
            id: 'APPROFONDI',
            label: 'Niveau 3 — Approfondi / Expert Direction (Fort)',
            shortLabel: 'Approfondi',
            description: 'Rédaction très développée : contexte, constats détaillés, impacts multi-axes et plan d\'action court/moyen terme.'
        }
    });

    const EXPRESSION_STYLES = Object.freeze({
        AUTO: { id: 'AUTO', label: 'Automatique (Varie entre les 6 styles & formats)' },
        FACTUEL: { id: 'FACTUEL', label: 'Style 1 — Direct & Factuel (Terrain concis)' },
        INSTITUTIONNEL: { id: 'INSTITUTIONNEL', label: 'Style 2 — Institutionnel Fluide (Note officielle)' },
        ANALYTIQUE: { id: 'ANALYTIQUE', label: 'Style 3 — Analytique Structuré (Direction)' },
        CHRONOLOGIQUE: { id: 'CHRONOLOGIQUE', label: 'Style 4 — Narratif & Enquête (Séquentiel)' },
        STRUCTURE_POINTS: { id: 'STRUCTURE_POINTS', label: 'Style 5 — Points Clés & Puces (Exécutif)' },
        AUDIT_FRAP: { id: 'AUDIT_FRAP', label: 'Style 6 — Normé Audit / Conformité (FRAP)' }
    });

    const PROFILES = Object.freeze({
        GA_V2: {
            id: 'GA_V2',
            nom: 'Gestion Des Alertes (GA) V2',
            domaine: 'Contrôle Permanent',
            typeDocument: "Fiche d'Alerte",
            champs: [
                'dateAlerte', 'regionConcernee', 'centreConcerne', 'controleur',
                'etatAlerte', 'objet', 'description', 'niveauRisque',
                'risqueIdentifie', 'recommandation', 'avisResponsable'
            ]
        },
        FCI: {
            id: 'FCI',
            nom: 'Fiches de Contrôle Interne (FCI)',
            domaine: 'Contrôle Interne',
            typeDocument: 'Fiche de Contrôle Interne',
            champs: [
                'dateControle', 'region', 'entite', 'controleur', 'statut',
                'objet', 'constat', 'niveauConformite', 'risque', 'recommandation', 'reponseEntite'
            ]
        },
        AUDIT: {
            id: 'AUDIT',
            nom: 'Audit Interne (FRAP)',
            domaine: 'Audit Interne',
            typeDocument: "Feuille de Révélation et d'Analyse de Problème (FRAP)",
            champs: [
                'dateMission', 'region', 'entite', 'auditeur', 'statut',
                'probleme', 'fait', 'cause', 'consequence', 'recommandation', 'commentaireAudite'
            ]
        },
        INSPECTION: {
            id: 'INSPECTION',
            nom: "Missions d'Inspection",
            domaine: 'Inspection Générale',
            typeDocument: "Constat d'Inspection",
            champs: [
                'dateInspection', 'region', 'entite', 'inspecteur', 'statut',
                'objet', 'constatFactuel', 'criticite', 'enjeuFinancier', 'mesureConservatoire', 'pvContradictoire'
            ]
        }
    });

    // =========================================================================
    // 2. RÉFÉRENTIEL COMPLET : 10 DIRECTIONS RÉGIONALES + SIÈGE & 140+ CENTRES
    // =========================================================================

    const CENTRES_PAR_REGION = {
        CASA: [
            'PNC', 'CNA', 'CASA COMPLEXE MOHAMMED 5 CD', 'CASA HAY HASSANI CD', 'CASA HAY MESSALA CD',
            'CASA HAY MOHAMMADI CD', 'CASA BONDANG CTD', 'CASA EL AZZHAR CD', 'CASA SIDI MOUMEN CD',
            'CASA SIDI OUTHMANE CD', 'BOUSSKOURA CD', 'AIN HARROUDA CLD', 'TIT MELLILCLD',
            'AGENCE MESSAGERIE AVENUE DES FAR', 'CPX', 'CASA SOUKRATE AM', 'AIN SEBAA PLAGE AM',
            'MOHAMMADIA CCC', 'MOHAMMADIA AM', 'BEN SLIMANE CLD', 'BOUZNIKA CLD', 'DAR BOUAZZA CLD',
            'AGENCE COURRIER CASA BONDANG', 'CASA BONDANG CM', 'SERVICE OPERATION REGIONAL CASA',
            'SERVICE SUPPORT REGIONAL CASA'
        ],
        RABAT: [
            'RABAT CM', 'RABAT CTD', 'RABAT IRRFANE', 'TEMARA CD', 'TEMARA AM',
            'KENITRA CD', 'KENITRA AM', 'KENITRA CM', 'SALE AM', 'SALE CD',
            'SALE EL JADIDA CD', 'SALE EL JADIDA CM', 'SOUK LARBAA DU GHARB CLD', 'SIDI SLIMANE CLD',
            'OUAZZANE CLD', 'SIDI KACEM CD', 'TIFFELT CLD', 'KHEMISSAT CD',
            'SERVICE OPERATION REGIONAL RABAT', 'SERVICE SUPPORT REGIONAL RABAT'
        ],
        SETTAT: [
            'BENI MELLAL CCC', 'BERRECHID CCC', 'LHOURIBGA CCC', 'SETTAT CCC', 'SETTAT CD',
            'EL JADIDA CM', 'EL JADIDA CD', 'DEROUA OULED ZIANE CLD', 'OUED ZEM CLD',
            'FKIH BEN SALEH CLD', 'SOUK SEBT OULED NEMA CLD', 'KASBAT TADLA CLD',
            'SERVICE OPERATION REGIONAL SETTAT', 'SERVICE SUPPORT REGIONAL SETTAT'
        ],
        MARRAKECH: [
            'MARRAKECH CTD', 'MARRAKECH CM', 'MARRAKECH SYBA CD', 'AGENCE MESSAGERIE GUELIZ MARRAKECH',
            'ESSAOUIRA CCC', 'SAFI CD', 'SAFI CM', 'EL KELAA DES SERAGHNAS CCC',
            'OUARZAZATE CCC', 'TINEGIR CLD', 'BENGUERIR CLD', 'EL YOUSSOUFIA CLD',
            'SERVICE OPERATION REGIONAL MARRAKECH', 'SERVICE SUPPORT REGIONAL MARRAKECH'
        ],
        AGADIR: [
            'AGADIR CTD', 'AGADIR CM', 'AGADIR AM', 'INEZEGANE CD', 'AIT MELLOUL CD',
            'OULED TAIMA CLD', 'TAROUDANT CCC', 'TIZNIT CCC', 'GUELMIM CCC', 'TANTAN CLD',
            'SERVICE OPERATION REGIONAL AGADIR', 'SERVICE SUPPORT REGIONAL AGADIR'
        ],
        TANGER: [
            'TANGER AM', 'TANGER CM', 'TANGER CD', 'TETOUAN CD', 'TETOUAN AM',
            'TETOUAN CCC', 'KSAR LAKBIR CD', 'ARACHE CCC',
            'SERVICE OPERATION REGIONAL TANGER', 'SERVICE SUPPORT REGIONAL TANGER'
        ],
        FES: [
            'FES AM', 'FES CM', 'FES CTD', 'EL HOUCEIMA CLD', 'SEFFROU CLD',
            'TAZA CLD', 'TAZA CM', 'GUERCIF CLD',
            'SERVICE OPERATION REGIONAL FES', 'SERVICE SUPPORT REGIONAL FES'
        ],
        MEKNES: [
            'MEKNES CD', 'MEKNES AM', 'MEKNES CM', 'AZEROU CLD', 'MIDELT CLD',
            'ERRACHIDIA CD', 'SERVICE OPERATION REGIONAL MEKNES', 'SERVICE SUPPORT REGIONAL MEKNES'
        ],
        LAAYOUNE: [
            'DAKHLA AM', 'DAKHLA CLD', 'ESSEMARA CLD', 'LAAYOUNE CCC', 'LAAYOUNE AM',
            'LAAYOUNE AM PORT (En cours de création)', 'BOUJDOUR AM (En cours de création)',
            'GUERGURATE AM (En cours de création)', 'SERVICE OPERATION REGIONAL LAAYOUNE',
            'SERVICE SUPPORT REGIONAL LAAYOUNE'
        ],
        OUEJDA: [
            'OUEJDA CD', 'OUEJDA AM', 'OUEJDA CM', 'BERKANE CD', 'BERKANE AM',
            'NADOR CD', 'NADOR AM', 'NADOR CM', 'TAOURIRTE CLD',
            'SERVICE OPERATION REGIONAL OUJEDA', 'SERVICE SUPPORT REGIONAL OUJEDA'
        ],
        SIEGE: [
            'chef service-001', 'chef service-002', 'chef service-003', 'chef service-004', 'chef service-005'
        ]
    };

    const REGION_LABELS = {
        SIEGE: 'Siège',
        CASA: 'Casablanca',
        SETTAT: 'Settat',
        RABAT: 'Rabat',
        TANGER: 'Tanger',
        MARRAKECH: 'Marrakech',
        AGADIR: 'Agadir',
        FES: 'Fès',
        MEKNES: 'Meknès',
        LAAYOUNE: 'Laâyoune',
        OUEJDA: 'Oujda'
    };

    const REGION_ALIASES = {
        casablanca: 'CASA', casa: 'CASA', mohammadia: 'CASA', mohammedia: 'CASA',
        bouskoura: 'CASA', benslimane: 'CASA', 'ben slimane': 'CASA', bouznika: 'CASA',
        rabat: 'RABAT', temara: 'RABAT', kenitra: 'RABAT', sale: 'RABAT', khemissat: 'RABAT', khemisset: 'RABAT', tiffelt: 'RABAT', tiflet: 'RABAT',
        settat: 'SETTAT', 'beni mellal': 'SETTAT', berrechid: 'SETTAT', khouribga: 'SETTAT', lhouribga: 'SETTAT', 'el jadida': 'SETTAT', 'oued zem': 'SETTAT',
        marrakech: 'MARRAKECH', essaouira: 'MARRAKECH', safi: 'MARRAKECH', ouarzazate: 'MARRAKECH', tinghir: 'MARRAKECH', tinegir: 'MARRAKECH', benguerir: 'MARRAKECH', youssoufia: 'MARRAKECH', kelaa: 'MARRAKECH',
        agadir: 'AGADIR', inezgane: 'AGADIR', inezegane: 'AGADIR', 'ait melloul': 'AGADIR', taroudant: 'AGADIR', tiznit: 'AGADIR', guelmim: 'AGADIR', tantan: 'AGADIR', 'tan-tan': 'AGADIR',
        tanger: 'TANGER', tetouan: 'TANGER', larache: 'TANGER', arache: 'TANGER', 'ksar el kebir': 'TANGER', 'ksar lakbir': 'TANGER',
        fes: 'FES', 'al hoceima': 'FES', 'el houceima': 'FES', hoceima: 'FES', sefrou: 'FES', seffrou: 'FES', taza: 'FES', guercif: 'FES',
        meknes: 'MEKNES', azrou: 'MEKNES', azerou: 'MEKNES', midelt: 'MEKNES', errachidia: 'MEKNES',
        laayoune: 'LAAYOUNE', dakhla: 'LAAYOUNE', smara: 'LAAYOUNE', essemara: 'LAAYOUNE', boujdour: 'LAAYOUNE', guerguerat: 'LAAYOUNE', guergurate: 'LAAYOUNE',
        oujda: 'OUEJDA', ouejda: 'OUEJDA', oujeda: 'OUEJDA', berkane: 'OUEJDA', nador: 'OUEJDA', taourirt: 'OUEJDA', taourirte: 'OUEJDA',
        siege: 'SIEGE'
    };

    const CENTRE_SPELLING_NORMALIZATIONS = [
        [/\bkhouribga\b/g, 'lhouribga'],
        [/\bal\s*hoceima\b/g, 'el houceima'],
        [/\bhoceima\b/g, 'el houceima'],
        [/\blarache\b/g, 'arache'],
        [/\bazrou\b/g, 'azerou'],
        [/\bsmara\b/g, 'essemara'],
        [/\btinghir\b/g, 'tinegir'],
        [/\btaourirt\b/g, 'taourirte'],
        [/\boujda\b/g, 'ouejda'],
        [/\bsefrou\b/g, 'seffrou'],
        [/\btiflet\b/g, 'tiffelt'],
        [/\bkhemisset\b/g, 'khemissat'],
        [/\binezgane\b/g, 'inezegane'],
        [/\btit\s+mellil\b/g, 'tit mellilcld'],
        [/\bksar\s+el\s+kebir\b/g, 'ksar lakbir'],
        [/\bmohammedia\b/g, 'mohammadia'],
        [/\bguerguerat\b/g, 'guergurate']
    ];

    // =========================================================================
    // 3. EXEMPLES MULTI-PROCESSUS PRÊTS À TESTER (8 PROCESSUS BARID AL-MAGHRIB)
    // =========================================================================

    const EXEMPLES_PROCESSUS = Object.freeze([
        {
            id: 'FINANCE_CAISSE',
            label: '1. Finance & Caisse — Déficit caisse & double signature (Marrakech CTD)',
            brouillon: [
                '- Marrakech CTD, contrôle inopiné caisse principale le 09/12/2026',
                '- Déficit caisse constaté de 14 850 DH sans justificatif ni bordereau',
                '- Absence de double signature sur plusieurs versements guichet',
                '- PV contradictoire établi sur place lors du contrôle'
            ].join('\n')
        },
        {
            id: 'TRANSPORT_ACHEMINEMENT',
            label: '2. Transport & Acheminement — Défaut de plombage & retard liaison (Casa Bondang CTD)',
            brouillon: [
                '- Casa Bondang CTD, contrôle du processus transport et acheminement le 10/12/2026',
                '- Départ de la liaison inter-centres Casa–Rabat avec 3 sacs dépêches non plombés',
                '- Absence de bordereau de remise signé par le chauffeur et retard d\'acheminement de 4 heures',
                '- Carnet de bord véhicule non renseigné sur les 5 dernières tournées'
            ].join('\n')
        },
        {
            id: 'TRAITEMENT_AMANA',
            label: '3. Traitement Postal & Amana — Envois en instance & CRBT non reversé (Rabat CM)',
            brouillon: [
                '- Rabat CM, contrôle traitement colis Amana et recommandés le 08/12/2026',
                '- 47 colis Amana et 23 envois recommandés en instance depuis plus de 10 jours sans avis de passage',
                '- Défaut de flashage à la réception sur le quai de tri',
                '- Retard de reversement des fonds CRBT d\'un montant de 9 400 DH'
            ].join('\n')
        },
        {
            id: 'SECURITE_SURETE',
            label: '4. Sécurité & Sûreté — Vidéosurveillance HS & gestion clés coffre (Fès CTD)',
            brouillon: [
                '- Fes CTD, contrôle sécurité physique et sûreté le 07/12/2026',
                '- 3 caméras de vidéosurveillance couvrant le sas caisse et le quai hors service depuis 12 jours',
                '- Enregistreur DVR sans sauvegarde opérationnelle',
                '- Double détention des clés du coffre-fort non respectée par l\'équipe sur place'
            ].join('\n')
        },
        {
            id: 'GUICHET_CONFORMITE',
            label: '5. Guichet & Conformité — Pièces justificatives & séparation tâches (Agadir AM)',
            brouillon: [
                '- Agadir AM, contrôle conformité opérations guichet le 06/12/2026',
                '- 14 opérations de paiement guichet sans copie CIN ni justificatif d\'identité réglementaire',
                '- Défaut de visa hiérarchique et de double signature sur des opérations dépassant le seuil de délégation',
                '- Absence de rapprochement de fin de journée signé'
            ].join('\n')
        },
        {
            id: 'VALEURS_FIDUCIAIRES',
            label: '6. Valeurs Fiduciaires & Stocks — Écart inventaire timbres (Tanger CD)',
            brouillon: [
                '- Tanger CD, contrôle inventaire des valeurs fiduciaires le 05/12/2026',
                '- Écart d\'inventaire négatif de 3 600 DH sur les stocks de timbres et carnets pré-timbrés',
                '- Registre comptabilité matières non mis à jour depuis 3 semaines',
                '- Stockage hors armoire sécurisée'
            ].join('\n')
        },
        {
            id: 'SI_TRACABILITE',
            label: '7. SI & Traçabilité — Partage d\'identifiants & accès non révoqué (Meknès CM)',
            brouillon: [
                '- Meknes CM, contrôle sécurité SI et traçabilité applicative le 04/12/2026',
                '- Partage d\'identifiants et mots de passe guichet entre 3 agents sur le même poste',
                '- Compte applicatif d\'un agent muté depuis 2 mois toujours actif et non révoqué',
                '- Saisies tardives d\'opérations constatées dans le journal système'
            ].join('\n')
        },
        {
            id: 'GOUVERNANCE_QUALITE',
            label: '8. Gouvernance, Archivage & Qualité — Registres & réclamations (Oujda CD)',
            brouillon: [
                '- Ouejda CD, contrôle gouvernance et qualité de service le 03/12/2026',
                '- 19 réclamations clients en souffrance depuis plus de 15 jours sans traitement tracé',
                '- Registres réglementaires et classeurs de pièces comptables non classés ni visés par le chef de centre',
                '- Absence de suivi des recommandations du contrôle précédent'
            ].join('\n')
        }
    ]);

    // =========================================================================
    // 4. BASE DE CONNAISSANCES MÉTIER BARID AL-MAGHRIB (9 PROCESSUS EXPERTS)
    //    Chaque processus possède 3 styles d'expression × 3 niveaux rédactionnels
    // =========================================================================

    function pickVariant(variants, styleIndex) {
        if (!Array.isArray(variants) || variants.length === 0) return '';
        const idx = Math.abs(Number(styleIndex) || 0) % variants.length;
        return variants[idx];
    }

    const KNOWLEDGE_DOMAINS = [
        {
            id: 'CAISSE_ENCAISSES',
            processus: 'Finance & Caisse',
            label: 'Finance — Caisse & Encaisses',
            familleRisque: 'Financier / Caisse',
            baseScore: 74,
            keywords: [
                'caisse', 'encaisse', 'deficit', 'manquant', 'ecart', 'excedent', 'coffre',
                'solde comptable', 'especes', 'numeraires', 'versement', 'fonds de caisse',
                'arrete comptable', 'arrete de caisse', 'detournement', 'billetage', 'tresorerie',
                'inventaire caisse', 'reliquat', 'decaissement', 'finance'
            ],
            objets: (ctx) => {
                const amt = ctx.montantFormate ? ` (${ctx.montantFormate})` : '';
                if (/deficit|manquant|detournement/i.test(ctx.norm)) {
                    const extra = /double signature|signature/i.test(ctx.norm) ? ' et défaut de double signature au guichet' : '';
                    return [
                        `Déficit de caisse non justifié${amt}${extra}`,
                        `Anomalie financière majeure : manquant d'encaisse constaté${amt}${extra}`,
                        `Écart comptable négatif sur encaisse principale${amt}${extra}`
                    ];
                }
                if (/excedent/i.test(ctx.norm)) {
                    return [
                        `Excédent de caisse non justifié${amt} lors du contrôle des encaisses`,
                        `Anomalie d'arrêté de caisse : surplus d'encaisse non expliqué${amt}`,
                        `Discordance positive entre solde comptable et encaisse physique${amt}`
                    ];
                }
                return [
                    `Écart d'encaisse et irrégularité de gestion de caisse${amt}`,
                    `Anomalie de maîtrise des opérations de caisse et d'arrêté comptable${amt}`,
                    `Non-conformité dans le contrôle et la justification des encaisses${amt}`
                ];
            },
            risques: (ctx, level, styleIdx) => {
                const hasDoubleSig = /double signature|separation/i.test(ctx.norm);
                const hasNoJustif = /justificatif|bordereau|piece/i.test(ctx.norm);
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque financier direct de perte ou détournement de fonds et défaut de fiabilité des arrêtés de caisse.`,
                        `Exposition financière immédiate, rupture de la piste d'audit comptable et non-conformité de contrôle interne.`,
                        `Risque majeur sur l'intégrité des encaisses et la régularité des opérations financières du centre.`
                    ], styleIdx);
                }
                const extraStr = [
                    hasDoubleSig ? 'atteinte grave au principe de séparation des tâches et de double validation' : '',
                    hasNoJustif ? "rupture complète de la piste d'audit par défaut de pièces justificatives probantes" : ''
                ].filter(Boolean).join(', ');
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque financier direct de perte pécuniaire, de détournement de fonds ou d'erreur d'imputation comptable non détectée en temps utile ; altération de la sincérité des arrêtés journaliers et des états financiers régionaux${extraStr ? ` ; ${extraStr}` : ''}. Sur le plan de la gouvernance, cette défaillance expose l'entité à un risque de récidive systémique et à une responsabilité disciplinaire et réglementaire engagée.`,
                        `Exposition critique sur trois axes : (1) Axe financier — perte directe d'encaisses et risque avéré de malversation ou de manipulation comptable ; (2) Axe conformité — violation caractérisée des procédures de gestion de caisse Barid Al-Maghrib${extraStr ? ` (${extraStr})` : ''} ; (3) Axe pilotage — perte de fiabilité des soldes remontés et impossibilité de justifier les écritures lors d'un audit externe ou d'une inspection.`,
                        `Menace directe sur la sauvegarde du patrimoine financier de Barid Al-Maghrib : un écart de caisse non documenté fragilise la fiabilité comptable du centre${extraStr ? `, révèle une ${extraStr}` : ''} et traduit une défaillance du contrôle hiérarchique de premier niveau susceptible d'engendrer des pertes récurrentes.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque financier direct (détournement ou erreur d'imputation non détectée), atteinte à la fiabilité des arrêtés comptables${extraStr ? ` et ${extraStr}` : ' et non-conformité majeure aux procédures de contrôle interne'}.`,
                    `Exposition financière avérée sur les fonds en caisse, défaut de sincérité des écritures journalières${extraStr ? ` aggravé par une ${extraStr}` : ''} et vulnérabilité face aux risques de fraude interne.`,
                    `Risque de perte financière immédiate, rupture de la traçabilité comptable des encaisses${extraStr ? ` (${extraStr})` : ''} et insuffisance manifeste du dispositif de contrôle de premier niveau.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                const hasDoubleSig = /double signature|signature/i.test(ctx.norm);
                const hasPV = /pv|proces[- ]verbal/i.test(ctx.norm);
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Régulariser immédiatement l'écart sur base du PV contradictoire, rétablir le double comptage visé et réaliser un 2e contrôle sous ${delai}.`,
                        `Procéder à l'apurement comptable immédiat, renforcer les contrôles de caisse quotidiens et programmer une vérification de suivi sous ${delai}.`,
                        `Engager sans délai la régularisation comptable, sécuriser la caisse principale et contrôler l'effectivité des correctifs sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Mesure conservatoire & corrective immédiate : ${hasPV ? 'exploiter le PV contradictoire signé pour' : 'établir immédiatement un procès-verbal contradictoire d\'inventaire et'} engager la régularisation comptable intégrale et l'imputation précise de l'écart avec pièces justificatives probantes. 2) Mesure préventive & organisationnelle : instaurer un double comptage journalier de fin de journée obligatoirement visé par le chef de centre${hasDoubleSig ? ', rétablir sans exception la double signature réglementaire sur tous les versements et retraits guichet' : ', formaliser le rapprochement quotidien solde comptable / encaisse physique'} et sensibiliser formellement l'équipe aux règles de séparation des tâches. 3) Pilotage & échéance : programmer un contrôle de suivi inopiné (2e contrôle) sous ${delai} sous la supervision du Service Opérations Régional.`,
                        `Plan d'action gradué : À court terme (immédiat) — geler et vérifier les écritures litigieuses, procéder à l'apurement comptable documenté et transmettre le dossier complet (PV, bordereaux, justificatifs) à la hiérarchie régionale. À moyen terme (préventif) — mettre en place un contrôle quotidien contradictoire de la caisse principale, renforcer la traçabilité des arrêtés${hasDoubleSig ? ' et verrouiller le circuit de double signature au guichet' : ''}. Contrôle de vérification (2e contrôle) obligatoire sous ${delai} avec évaluation de l'opportunité d'une mission approfondie en cas de non-levée.`,
                        `Dispositif de remédiation S.M.A.R.T. : (S/M) Apurer intégralement l'écart constaté sur la base d'un PV contradictoire et produire 100 % des bordereaux manquants ; (A/R) Responsabiliser le chef de centre sur la tenue quotidienne du registre de billetage visé${hasDoubleSig ? ' et sur le respect strict de la double signature guichet' : ''} ; (T) Vérifier la levée complète des réserves lors d'un 2e contrôle inopiné programmé sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `${hasPV ? 'Procéder immédiatement à la régularisation comptable sur la base du PV contradictoire' : "Établir immédiatement un procès-verbal contradictoire d'inventaire et engager la régularisation comptable"}, instaurer un double comptage journalier visé par le chef de centre, ${hasDoubleSig ? 'rétablir strictement la double signature guichet' : 'renforcer le rapprochement quotidien solde comptable / encaisse physique'} et programmer un contrôle de suivi (2e contrôle) sous ${delai}.`,
                    `Engager sans délai l'apurement comptable documenté de l'écart constaté, formaliser un contrôle contradictoire quotidien des encaisses sous visa du chef de centre${hasDoubleSig ? ', appliquer rigoureusement la double signature sur toutes les opérations guichet' : ''} et diligenter une vérification de suivi (2e contrôle) sous ${delai}.`,
                    `Exiger la justification intégrale et la régularisation immédiate de l'écart de caisse, restaurer les contrôles journaliers de premier niveau (billetage contradictoire et visa hiérarchique)${hasDoubleSig ? ' ainsi que la double signature réglementaire' : ''} et planifier un recontrôle inopiné sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'TRANSPORT_ACHEMINEMENT',
            processus: 'Transport & Acheminement',
            label: 'Transport, Liaisons & Acheminement',
            familleRisque: 'Opérationnel / Transport & Logistique',
            baseScore: 66,
            keywords: [
                'transport', 'acheminement', 'liaison', 'vehicule', 'camion', 'chauffeur', 'tournee',
                'plombage', 'plomb', 'plombe', 'non plombe', 'sac depeche', 'depeche', 'depeches',
                'quai', 'carnet de bord', 'carburant', 'feuille de route', 'transport de fonds',
                'convoi', 'chargement', 'dechargement', 'bordereau de remise', 'retard liaison', 'navette'
            ],
            objets: (ctx) => {
                if (/plomb/i.test(ctx.norm)) {
                    return [
                        "Défaut de plombage des dépêches et irrégularité sur le processus Transport / Acheminement",
                        "Non-conformité sécuritaire sur liaison postale : sacs dépêches non plombés et défaut de traçabilité",
                        "Rupture de la chaîne de sûreté transport (plombage et bordereau de remise)"
                    ];
                }
                if (/transport de fonds|convoi/i.test(ctx.norm)) {
                    return [
                        "Non-conformité critique sur la sécurisation du transport de fonds",
                        "Anomalie majeure sur la procédure de remise et de suivi du transport de fonds",
                        "Défaillance de contrôle sur les opérations de transport et convoyage de valeurs"
                    ];
                }
                return [
                    "Irrégularité opérationnelle sur le processus Transport & Acheminement inter-centres",
                    "Défaut de traçabilité logistique et retard sur les liaisons de transport postal",
                    "Non-conformité dans le suivi des tournées, feuilles de route et remises transport"
                ];
            },
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque de perte, de spoliation ou de retard d'acheminement des dépêches et rupture de responsabilité entre le centre expéditeur et le transporteur.`,
                        `Vulnérabilité de sûreté sur le fret postal, dégradation des délais d'acheminement et absence de preuve de prise en charge.`,
                        `Exposition opérationnelle et sécuritaire majeure sur la chaîne de transport inter-centres.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque opérationnel et sécuritaire multidimensionnel : (1) Intégrité du fret — exposition directe des dépêches et envois de valeur à la spoliation, à l'ouverture non autorisée ou à la perte en cours de transit en l'absence de plombage et de décharge contradictoire ; (2) Responsabilité juridique — impossibilité d'imputer formellement un manquant ou une avarie au maillon responsable faute de bordereau de remise signé ; (3) Qualité de service — retards en cascade sur la chaîne de tri et de distribution, pénalités contractuelles et atteinte à la crédibilité logistique de Barid Al-Maghrib.`,
                        `Rupture caractérisée de la chaîne de traçabilité et de sûreté logistique : le non-respect des protocoles de plombage, d'émargement des bordereaux de remise et de tenue des carnets de bord crée une zone grise exploitée en cas de perte ou de fraude, tout en désorganisant les fenêtres de tri aval et les engagements de délai (J+1 / Amana).`,
                        `Double exposition critique (Sûreté & Exploitation) : l'absence de scellement réglementaire et de contrôle contradictoire au départ/arrivée des liaisons compromet la sécurisation des dépêches, génère des écarts de gestion de flotte (suivi kilométrique/carburant) et dégrade durablement les indicateurs de ponctualité du réseau.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque de spoliation, de perte ou d'avarie des dépêches en transit, impossibilité d'établir la chaîne de responsabilité faute de bordereau contradictoire signé, et dégradation des délais réglementaires d'acheminement.`,
                    `Vulnérabilité majeure sur la sûreté du transport postal, rupture de la piste d'audit logistique entre quai et chauffeur, et répercussion directe sur les engagements de délai de distribution.`,
                    `Risque opérationnel et sécuritaire élevé sur les liaisons inter-centres (intégrité des sacs dépêches, suivi de la flotte et respect des horaires de départ/arrivée).`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Rétablir immédiatement le plombage systématique et la signature contradictoire des bordereaux de remise transport, avec un 2e contrôle sous ${delai}.`,
                        `Imposer le contrôle au quai avant départ (plombage, feuille de route, carnet de bord) et programmer un suivi inopiné sous ${delai}.`,
                        `Mettre en conformité le protocole de remise chauffeur et vérifier la régularité des liaisons sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Action corrective immédiate : interdire tout départ de liaison contenant des sacs non plombés, instaurer immédiatement le pointage contradictoire au quai avec signature obligatoire du responsable quai et du chauffeur sur le bordereau de remise, et régulariser la tenue des carnets de bord véhicules. 2) Mesure préventive structurante : déployer une check-list systématique de départ/arrivée visée quotidiennement par le chef de centre, assurer la remontée immédiate des retards de liaison vers la coordination transport régionale et vérifier les stocks de plombs numérotés. 3) Suivi & contrôle : programmer un contrôle inopiné de quai (2e contrôle) sous ${delai} afin de constater 100 % de conformité sur les liaisons.`,
                        `Plan d'action Transport & Logistique S.M.A.R.T. : (S) Rétablir l'intégrité du circuit de plombage numéroté et d'émargement contradictoire des dépêches ; (M) Viser 100 % de liaisons documentées (bordereau + horodatage + carnet de bord) ; (A/R) Placer le dispositif sous la responsabilité directe du chef de centre et du responsable acheminement régional ; (T) Réaliser un contrôle de suivi inopiné sur départ/arrivée sous ${delai}.`,
                        `Remédiation complète sur deux horizons : Immédiatement — rappeler formellement les consignes de sûreté transport aux agents de quai et chauffeurs, exiger la consignation systématique des numéros de plombs et des heures réelles de départ/arrivée ; À court terme — instaurer une revue hebdomadaire des retards et anomalies de liaison par le Service Opérations Régional et diligenter un 2e contrôle de conformité sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Rétablir sans délai le plombage numéroté systématique de toutes les dépêches et la signature contradictoire obligatoire des bordereaux de remise (quai / chauffeur), assurer la tenue quotidienne des carnets de bord véhicules sous visa du chef de centre et programmer un contrôle inopiné au quai (2e contrôle) sous ${delai}.`,
                    `Imposer un contrôle rigoureux de conformité avant chaque départ de liaison (scellement des sacs, pointage quantitatif, horodatage et émargement du transporteur), analyser les causes de retard avec la coordination transport régionale et réaliser un 2e contrôle sous ${delai}.`,
                    `Mettre immédiatement en conformité les procédures de remise et de plombage transport, formaliser le suivi quotidien des feuilles de route sous la responsabilité du chef de centre et planifier une vérification inopinée des liaisons sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'AMANA_COLIS_COURRIER',
            processus: 'Traitement Postal & Amana',
            label: 'Traitement — Amana, Colis, Recommandés & Distribution',
            familleRisque: 'Opérationnel / Traitement & Distribution',
            baseScore: 58,
            keywords: [
                'amana', 'colis', 'recommande', 'courrier', 'instance', 'distribution', 'facteur',
                'livraison', 'retard', 'perte', 'avarie', 'crbt', 'contre-remboursement', 'contre remboursement',
                'tri', 'flashage', 'scan', 'suivi postal', 'envois', 'envoi', 'traitement',
                'messagerie', 'expedition', 'stockage colis', 'retour expediteur', 'avis de passage'
            ],
            objets: (ctx) => {
                const amt = ctx.montantFormate ? ` (${ctx.montantFormate})` : '';
                if (/crbt|contre[- ]remboursement/i.test(ctx.norm)) {
                    return [
                        `Irrégularité sur le traitement et le reversement des envois CRBT (Amana / Colis)${amt}`,
                        `Retard de reversement CRBT et anomalie de traitement des envois Amana${amt}`,
                        `Non-conformité dans la gestion des envois contre-remboursement et instances Amana${amt}`
                    ];
                }
                if (/perte|manquant|disparition/i.test(ctx.norm)) {
                    return [
                        `Perte ou défaut de traçabilité sur des envois Amana / Recommandés`,
                        `Rupture de suivi informatique et envois manquants en zone de traitement`,
                        `Anomalie de prise en charge et défaut de localisation d'envois suivis`
                    ];
                }
                return [
                    `Cumul d'envois en instance et défaut de flashage dans le processus Traitement / Distribution`,
                    `Retard de traitement et de distribution des envois Amana et courriers recommandés`,
                    `Anomalie opérationnelle sur la chaîne de tri, flashage et suivi des instances postales`
                ];
            },
            risques: (ctx, level, styleIdx) => {
                const hasCRBT = /crbt|contre[- ]remboursement/i.test(ctx.norm);
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        hasCRBT
                            ? `Risque financier direct sur les fonds CRBT, indemnisation client et dégradation de la qualité de service Amana.`
                            : `Risque de perte/avarie d'envois, dépassement des délais de distribution et hausse des réclamations clients.`,
                        `Dégradation des indicateurs de qualité postale, rupture de traçabilité et exposition aux réclamations clients.`,
                        `Risque opérationnel majeur sur le traitement des envois suivis et atteinte à l'image de Barid Al-Maghrib.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque opérationnel, financier et d'image cumulé : (1) Qualité & Délais — le cumul d'envois en instance et l'absence de flashage génèrent des retards critiques de distribution et privent les clients de toute visibilité de suivi ; (2) Financier & Contractuel — ${hasCRBT ? 'les fonds CRBT non reversés créent une exposition financière directe et un risque de détournement, aggravés par des' : 'exposition à des'} pénalités contractuelles et indemnisations pour perte ou avarie ; (3) Réputationnel — hausse des réclamations formelles et perte de confiance des clients grands comptes envers l'offre Amana / Barid Al-Maghrib.`,
                        `Défaillance structurante de la chaîne de traitement postal : l'omission des événements de flashage (réception, tri, mise en distribution, mise en instance) rompt la piste d'audit opérationnelle, rend indétectables les pertes ou soustractions d'envois${hasCRBT ? ' et retarde le reversement des encaissements CRBT' : ''}, tout en compromettant les objectifs SLA régionaux.`,
                        `Exposition élevée sur l'activité cœur de métier : la congestion des zones d'instance sans traitement ni retour à l'expéditeur dans les délais réglementaires engendre des litiges clients, des coûts de remboursement et une perte de maîtrise de l'inventaire physique des colis et recommandés.`
                    ], styleIdx);
                }
                return pickVariant([
                    hasCRBT
                        ? `Risque financier direct lié aux fonds CRBT non reversés, rupture de traçabilité des envois Amana/Recommandés, risque d'indemnisation client et atteinte à la qualité de service.`
                        : `Risque opérationnel de perte ou d'avarie d'envois, dégradation des délais réglementaires de distribution, rupture de traçabilité informatique et hausse des réclamations clients.`,
                    `Perte de maîtrise des stocks d'envois en instance, défaut de fiabilité du suivi client (tracking)${hasCRBT ? ' et exposition financière sur les montants CRBT en attente' : ''}, impactant directement l'image de Barid Al-Maghrib.`,
                    `Risque de non-respect des engagements de délais postaux, d'indemnisations pour pertes/retards et de défaut d'imputabilité des anomalies entre les étapes de tri et de distribution.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                const hasCRBT = /crbt|contre[- ]remboursement/i.test(ctx.norm);
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Apurer immédiatement les envois en instance, rétablir le flashage obligatoire${hasCRBT ? ' et reverser les fonds CRBT' : ''} avec un 2e contrôle sous ${delai}.`,
                        `Inventorier et traiter le stock d'instances, sécuriser le scan à chaque étape et contrôler le redressement sous ${delai}.`,
                        `Assainir sans délai le portefeuille d'envois en souffrance et vérifier le retour à la normale sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Assainissement immédiat : réaliser un inventaire physique exhaustif de 100 % des envois en instance et en zone de tri, procéder sans délai à leur remise en distribution, avis de passage ou retour réglementaire expéditeur${hasCRBT ? ', et opérer le reversement comptable intégral des montants CRBT encaissés avec justificatifs' : ''}. 2) Fiabilisation du processus : rendre obligatoire le flashage systématique à chaque jalon (arrivée quai, prise en charge facteur, livraison/instance), instaurer un pointage quotidien de fin de tournée visé par le chef de centre et séparer physiquement les zones « Arrivée / Instance / Retour ». 3) Suivi : programmer un contrôle de suivi (2e contrôle) sous ${delai} avec extraction comparative du taux de flashage et du stock d'instances.`,
                        `Plan de redressement Traitement & Distribution S.M.A.R.T. : (S) Résorber l'intégralité du stock d'envois en souffrance et rétablir le cycle complet de traçabilité ; (M) Ramener à zéro les instances hors délai et atteindre ≥ 98 % de conformité de flashage${hasCRBT ? ' avec apurement à 100 % des CRBT' : ''} ; (A/R) Action pilotée par le chef de centre avec appui du Service Opérations Régional ; (T) Vérification matérielle lors du 2e contrôle sous ${delai}.`,
                        `Actions correctives et préventives : Immédiatement — traiter par ordre d'ancienneté tous les colis Amana et recommandés en retard et documenter chaque anomalie${hasCRBT ? ' ainsi que le rapprochement CRBT' : ''} ; Durable — mettre en place un tableau de bord quotidien des instances ouvertes par tournée et organiser un rappel procédural aux agents de tri et facteurs, suivi d'un 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Effectuer un inventaire exhaustif des envois en instance et apurer sans délai les retards sous supervision du chef de centre, fiabiliser immédiatement le flashage systématique à chaque étape${hasCRBT ? ' ainsi que le reversement intégral des fonds CRBT' : ''} et réaliser un contrôle de suivi (2e contrôle) sous ${delai}.`,
                    `Assainir immédiatement le portefeuille de colis Amana et recommandés en souffrance, instaurer un contrôle quotidien de retour de tournée et de conformité de scan${hasCRBT ? ' et régulariser les encaissements CRBT en attente' : ''}, avec vérification de clôture sous ${delai}.`,
                    `Traiter en priorité tous les envois hors délai réglementaire, rétablir la discipline de flashage de bout en bout sous la responsabilité du chef de centre et programmer un recontrôle opérationnel sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'SECURITE_PHYSIQUE',
            processus: 'Sécurité & Sûreté',
            label: 'Sécurité Physique, Vidéosurveillance & Coffre',
            familleRisque: 'Sécurité / Sûreté',
            baseScore: 70,
            keywords: [
                'camera', 'videosurveillance', 'video', 'alarme', 'securite', 'cle', 'cles',
                'combinaison', 'serrure', 'porte blindee', 'sas', 'extincteur',
                'incendie', 'acces local', 'acces coffre', 'intrusion', 'gardiennage', 'enregistreur', 'dvr', 'surete'
            ],
            objets: (ctx) => {
                if (/camera|video|enregistreur|dvr/i.test(ctx.norm)) {
                    return [
                        'Défaillance du dispositif de vidéosurveillance et vulnérabilité de sûreté du centre',
                        'Indisponibilité des caméras / enregistreur de sécurité dans les zones sensibles',
                        'Non-conformité sécuritaire : panne de vidéosurveillance et rupture de couverture visuelle'
                    ];
                }
                if (/cle|combinaison|coffre/i.test(ctx.norm)) {
                    return [
                        "Non-respect des règles de sécurité d'accès au coffre-fort et de gestion des clés",
                        'Défaut de double détention des clés / combinaisons du coffre principal',
                        'Vulnérabilité critique sur la sécurisation physique du coffre et des accès sensibles'
                    ];
                }
                return [
                    'Défaillance du dispositif de sécurité physique et de sûreté du centre',
                    'Non-conformité aux standards de sûreté des locaux, accès et équipements de protection',
                    'Vulnérabilité sécuritaire relevée sur les installations sensibles du centre'
                ];
            },
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque majeur de sûreté des personnes, des fonds et des valeurs, avec impossibilité de preuve vidéo en cas d'incident.`,
                        `Vulnérabilité critique face aux actes d'intrusion, de vol ou de malveillance interne/externe.`,
                        `Exposition directe à un incident de sûreté grave par défaillance des barrières de protection physique.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque majeur de sûreté et de continuité d'activité sur trois dimensions : (1) Sécurité des personnes et des actifs — exposition accrue du personnel, des encaisses et des envois sensibles aux actes de vol, d'agression ou d'intrusion ; (2) Perte de capacité probante — en l'absence d'enregistrements vidéo opérationnels ou de double détention des clés, toute enquête interne ou judiciaire en cas d'incident se trouve privée d'éléments de preuve ; (3) Conformité assurances & réglementaire — non-respect des clauses de sécurité exigées par les directives sûreté Barid Al-Maghrib pouvant entraîner des refus d'indemnisation.`,
                        `Vulnérabilité sécuritaire critique affectant la première ligne de défense du centre : la défaillance simultanée ou prolongée des dispositifs de surveillance, d'alarme ou de contrôle d'accès au coffre crée une fenêtre d'exposition majeure à la malveillance interne comme externe et engage directement la responsabilité managériale.`,
                        `Déficit grave de maîtrise des risques physiques et environnementaux : sans remise en état urgente et sans mesures compensatoires immédiates, la protection du coffre-fort, des guichets et des locaux techniques n'est plus assurée conformément aux standards de sûreté du Groupe.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque majeur de sûreté des personnes, des fonds et des valeurs, vulnérabilité élevée face aux actes de malveillance et impossibilité d'exploitation probante en cas d'incident.`,
                    `Exposition directe aux risques d'intrusion, de vol ou de fraude non tracée, et non-conformité critique aux directives de sécurité physique de Barid Al-Maghrib.`,
                    `Affaiblissement grave du dispositif de protection des zones sensibles (caisse, coffre, quai) compromettant la prévention et l'élucidation d'éventuels incidents.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Ouvrir immédiatement un ticket d'intervention sûreté/technique, appliquer des mesures compensatoires (accès/clés) et vérifier la remise en état sous ${delai}.`,
                        `Déclarer l'incident sans délai aux services techniques, sécuriser physiquement les accès coffre/caisse et réaliser un 2e contrôle sous ${delai}.`,
                        `Engager la réparation urgente des équipements de sécurité, rétablir la double détention des clés et contrôler la levée sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Mesures conservatoires immédiates (H+0) : déclarer officiellement l'incident auprès de la Direction Sûreté et des services techniques régionaux avec numéro de ticket prioritaire ; appliquer sans délai des mesures compensatoires (restriction stricte d'accès aux zones sensibles, rétablissement immédiat de la double détention des clés/combinaisons consignée au registre, limitation des encaisses au plafond strict). 2) Remise en conformité technique : assurer la réparation ou le remplacement complet des caméras / enregistreurs DVR / alarmes défectueux avec test d'enregistrement et archivage sur durée réglementaire. 3) Suivi & vérification : formaliser un contrôle hebdomadaire d'état des équipements de sûreté visé par le chef de centre et diligenter un 2e contrôle sur place sous ${delai}.`,
                        `Plan d'action Sûreté S.M.A.R.T. : (S) Rétablir 100 % de la couverture vidéosurveillance/alarme et la conformité des accès coffre ; (M) Preuve par fiche d'intervention technique signée + captures de bon fonctionnement + registre des clés à jour ; (A/R) Chef de centre en coordination avec le Service Support Régional et la Sûreté ; (T) Vérification physique de levée de réserve sous ${delai}.`,
                        `Action graduée : En urgence absolue — sécuriser les clés et accès, déclencher l'intervention maintenance sécurité et informer la Direction Régionale ; En préventif — intégrer une check-list hebdomadaire de vérification sûreté (caméras, DVR, alarme, coffre, extincteurs) et planifier un 2e contrôle inopiné sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Déclarer immédiatement l'incident auprès des services techniques et de sûreté compétents (ticket prioritaire), appliquer des mesures compensatoires immédiates (restriction d'accès, rétablissement strict de la double détention des clés, contrôle des plafonds d'encaisse) et vérifier la remise en état complète sous ${delai}.`,
                    `Diligenter sans délai la réparation des dispositifs défaillants (vidéosurveillance / alarme / serrures), mettre à jour le registre de gestion des clés et accès sous visa du chef de centre et programmer un 2e contrôle de sûreté sous ${delai}.`,
                    `Mettre en œuvre immédiatement des mesures compensatoires de sécurisation des zones sensibles, obtenir l'intervention urgente des équipes techniques/sûreté et contrôler la conformité définitive des installations sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'GUICHET_CONFORMITE',
            processus: 'Guichet & Conformité',
            label: 'Guichet & Conformité Procédurale',
            familleRisque: 'Conformité / Contrôle Interne',
            baseScore: 60,
            keywords: [
                'double signature', 'signature', 'guichet', 'bordereau', 'justificatif', 'piece justificative',
                'mandat', 'paiement', 'delegation', 'habilitation', 'separation des taches', 'visa',
                'procedure', 'conformite', 'non-conformite', 'quittance', 'recu', 'operation guichet',
                'identite', 'cin', 'kyc', 'lcb', 'blanchiment'
            ],
            objets: (ctx) => {
                if (/cin|identite|kyc|lcb|blanchiment/i.test(ctx.norm)) {
                    return [
                        "Défaut de vérification d'identité (CIN / KYC) et non-conformité réglementaire au guichet",
                        "Manquement aux obligations de vigilance et d'identification client sur opérations de paiement",
                        "Absence de pièces d'identité et justificatifs obligatoires lors des opérations au guichet"
                    ];
                }
                if (/double signature/i.test(ctx.norm)) {
                    return [
                        'Défaut de double signature réglementaire et rupture de séparation des tâches au guichet',
                        'Validation unilatérale d\'opérations sensibles sans visa hiérarchique requis',
                        'Non-respect des seuils de délégation et de la double validation au guichet'
                    ];
                }
                return [
                    'Non-conformité aux procédures de contrôle interne et de justification au guichet',
                    'Absence de pièces justificatives et défaut de rapprochement sur les opérations guichet',
                    'Insuffisance de conformité documentaire et de contrôle hiérarchique au guichet'
                ];
            },
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque de non-conformité réglementaire, de validation unilatérale d'opérations sensibles et de contentieux client.`,
                        `Rupture de la séparation des tâches au guichet exposant le centre à la fraude et aux rejets comptables.`,
                        `Exposition réglementaire (conformité/LCB-FT) et financière par défaut de pièces justificatives probantes.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque de conformité, financier et juridique élevé : (1) Séparation des tâches — l'absence de double signature ou de visa hiérarchique permet le traitement unilatéral d'opérations sensibles, ouvrant la voie à des erreurs non détectées ou à des fraudes internes ; (2) Réglementaire & LCB-FT — le défaut de contrôle et d'archivage des pièces d'identité (CIN/KYC) expose l'établissement à des sanctions réglementaires et à une responsabilité juridique ; (3) Contentieux — en cas de contestation d'un paiement ou d'un mandat, l'absence de justificatifs complets rend impossible la défense des intérêts de Barid Al-Maghrib.`,
                        `Fragilisation directe du dispositif de contrôle de premier niveau au guichet : le contournement des règles de délégation et de justification documentaire compromet la piste d'audit des opérations journalières et génère un risque significatif de réclamations, de régularisations litigieuses et de non-conformité audit.`,
                        `Exposition multidimensionnelle liée à l'inobservation des procédures guichet : risque de paiement indu, risque de blanchiment ou d'usurpation d'identité en l'absence de contrôle CIN systématique, et perte de fiabilité des rapprochements journaliers.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque de non-conformité réglementaire, de validation unilatérale d'opérations sensibles (atteinte à la séparation des tâches) et d'exposition financière ou contentieuse en cas de contestation.`,
                    `Rupture de la piste d'audit guichet, risque de paiement irrégulier ou contesté faute de justificatif probant (CIN / bordereaux) et manquement aux règles de délégation.`,
                    `Exposition élevée aux risques d'erreur, de fraude interne et de non-conformité procédurale par insuffisance de contrôle hiérarchique sur les opérations de guichet.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Rappeler formellement les règles de double signature et de justification CIN au guichet, compléter les dossiers manquants et contrôler par sondage sous ${delai}.`,
                        `Rétablir immédiatement le visa hiérarchique obligatoire au guichet et vérifier la conformité des pièces sous ${delai}.`,
                        `Mettre en conformité les opérations incomplètes sous supervision du chef de centre et réaliser un 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Correction immédiate : recenser l'ensemble des opérations non conformes relevées, régulariser et annexer toutes les pièces justificatives manquantes (copies CIN, bordereaux, visas) et établir un compte rendu signé par le chef de centre. 2) Prévention & discipline procédurale : diffuser une note de rappel signée par chaque agent guichet portant sur la double signature, les seuils de délégation et l'identification client (KYC), et instaurer un rapprochement exhaustif de fin de journée visé par le chef de centre. 3) Contrôle de suivi : programmer une vérification par sondage approfondi (2e contrôle) sous ${delai} portant sur un échantillon d'opérations postérieures à la mise en conformité.`,
                        `Plan d'action Conformité Guichet S.M.A.R.T. : (S) Éliminer toute opération non documentée ou validée unilatéralement ; (M) Atteindre 100 % de conformité sur les visas, doubles signatures et pièces d'identité ; (A/R) Responsabilité directe du chef de centre avec contrôle aléatoire du contrôleur permanent ; (T) 2e contrôle probant programmé sous ${delai}.`,
                        `Mesures correctives et durables : À très court terme — régulariser les dossiers incomplets et verrouiller le respect des plafonds d'habilitation ; À moyen terme — mettre en place une grille quotidienne de contrôle de 1er niveau signée en clôture de journée et réévaluer la conformité lors du 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Rappeler formellement par écrit les règles de double signature, de vérification d'identité (CIN) et de contrôle hiérarchique à l'ensemble des agents guichet, procéder à la mise en conformité des pièces manquantes sous la responsabilité du chef de centre et réaliser une vérification par sondage (2e contrôle) sous ${delai}.`,
                    `Rétablir immédiatement la double validation sur toutes les opérations soumises à seuil, instaurer un pointage documentaire quotidien de fin de journée visé par le chef de centre et programmer un recontrôle ciblé sous ${delai}.`,
                    `Procéder à la régularisation documentaire des dossiers incomplets, renforcer la supervision de 1er niveau au guichet sur le respect des habilitations et effectuer un 2e contrôle de conformité sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'VALEURS_FIDUCIAIRES',
            processus: 'Valeurs Fiduciaires & Stocks',
            label: 'Valeurs Fiduciaires, Timbres & Stocks',
            familleRisque: 'Financier / Valeurs & Stocks',
            baseScore: 62,
            keywords: [
                'timbre', 'timbres', 'valeur fiduciaire', 'valeurs fiduciaires', 'carnet', 'vignette',
                'stock', 'inventaire stock', 'emballage', 'enveloppe pretimbree', 'cachet', 'griffe', 'comptabilite matieres'
            ],
            objets: (ctx) => {
                const amt = ctx.montantFormate ? ` (${ctx.montantFormate})` : '';
                return [
                    `Écart d'inventaire et défaut de maîtrise des valeurs fiduciaires et stocks${amt}`,
                    `Anomalie de comptabilité matières et sécurisation des timbres / valeurs fiduciaires${amt}`,
                    `Discordance physique / comptable sur le stock de valeurs fiduciaires${amt}`
                ];
            },
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque de perte ou détournement de valeurs fiduciaires et manque de fiabilité de la comptabilité matières.`,
                        `Exposition financière sur les stocks non inventoriés et vulnérabilité face aux soustractions.`,
                        `Défaut de maîtrise des entrées/sorties de valeurs et risque d'écart comptable récurrent.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque financier et patrimonial avéré : (1) Sauvegarde des valeurs — le stockage hors armoire sécurisée et l'absence de registre à jour exposent les timbres, carnets et valeurs assimilées au vol, à la perte ou à la détérioration ; (2) Fiabilité comptable — les écarts non justifiés faussent la valorisation des stocks et les arrêtés mensuels ; (3) Rupture d'exploitation — l'absence de suivi rigoureux des seuils d'approvisionnement peut entraîner des ruptures de vente au guichet.`,
                        `Défaillance de gouvernance sur la comptabilité matières : sans inventaire périodique contradictoire ni séparation stricte entre stock de réserve et stock guichet, tout manquant reste indétectable sur plusieurs semaines, empêchant l'imputation précise des responsabilités.`,
                        `Exposition directe aux pertes matières et financières liées à une gestion informelle des valeurs fiduciaires, en contradiction avec les procédures de conservation et d'inventaire de Barid Al-Maghrib.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque financier de perte ou de détournement de valeurs fiduciaires, défaut de fiabilité de la comptabilité matières et absence de maîtrise des approvisionnements.`,
                    `Exposition aux écarts d'inventaire non détectés, vulnérabilité physique des stocks hors armoire sécurisée et atteinte à la sincérité des arrêtés matières.`,
                    `Rupture de traçabilité entre stock théorique et stock physique de valeurs fiduciaires, générant un risque financier et opérationnel direct.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Effectuer un inventaire contradictoire complet, sécuriser le stockage des valeurs et vérifier le registre à jour sous ${delai}.`,
                        `Régulariser l'écart matières sur PV, mettre à jour le registre entrées/sorties et programmer un 2e contrôle sous ${delai}.`,
                        `Rétablir le suivi hebdomadaire des valeurs fiduciaires en armoire sécurisée avec suivi sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Régularisation immédiate : diligenter un inventaire physique contradictoire exhaustif de l'ensemble des valeurs fiduciaires, dresser un PV d'écart et engager l'imputation comptable réglementaire. 2) Sécurisation & traçabilité : transférer immédiatement la totalité des stocks de réserve dans une armoire sécurisée ou coffre fermé à clé, mettre à jour quotidiennement le registre de comptabilité matières (entrées, sorties, soldes) et instaurer un inventaire de contrôle hebdomadaire visé par le chef de centre. 3) Recontrôle : réaliser une vérification physique complète (2e contrôle) sous ${delai}.`,
                        `Plan d'action Valeurs Fiduciaires S.M.A.R.T. : (S) Apurer l'écart constaté et sécuriser physiquement 100 % des valeurs ; (M) Zéro écart entre stock physique, registre matières et solde comptable ; (A/R) Responsabilité du chef de centre et du dépositaire valeurs ; (T) Contrôle de levée des réserves sous ${delai}.`,
                        `Remédiation structurée : Immédiatement — procéder au comptage contradictoire et à la mise sous clé des valeurs ; Préventivement — dissocier le stock tampon guichet du stock de réserve et faire viser chaque mouvement par la hiérarchie, avec un 2e contrôle programmé sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Réaliser un inventaire physique contradictoire complet des valeurs fiduciaires avec PV de régularisation, sécuriser immédiatement le stockage en armoire fermée/coffre, mettre à jour le registre des entrées/sorties visé hebdomadairement par le chef de centre et programmer un contrôle de conformité sous ${delai}.`,
                    `Procéder à l'apurement comptable de l'écart matières, rétablir la tenue quotidienne du livre de stock valeurs sous double contrôle et vérifier l'absence d'écart lors d'un 2e contrôle sous ${delai}.`,
                    `Mettre en conformité le stockage physique et la comptabilité matières des timbres et valeurs fiduciaires sous supervision du chef de centre, avec contrôle de suivi sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'SI_TRACABILITE',
            processus: "Systèmes d'Information & Traçabilité",
            label: "SI — Accès, Identifiants & Traçabilité",
            familleRisque: 'SI / Fraude & Traçabilité',
            baseScore: 66,
            keywords: [
                'mot de passe', 'mots de passe', 'identifiant', 'identifiants', 'compte partage', 'partage de compte',
                'profil si', 'logiciel', 'application', 'applicatif', 'systeme', 'reseau', 'informatique',
                'poste', 'session ouverte', 'acces non revoque', 'non revoque', 'journal', 'log',
                'saisie tardive', 'saisies tardives', 'sauvegarde', 'habilitation si', 'pssi'
            ],
            objets: (ctx) => {
                if (/mot de passe|identifiant|compte partage|session/i.test(ctx.norm)) {
                    return [
                        "Partage d'identifiants SI et défaut de traçabilité individuelle des opérations",
                        'Non-conformité PSSI : utilisation partagée de comptes applicatifs et accès non révoqués',
                        "Rupture de non-répudiation des opérations dans le Système d'Information"
                    ];
                }
                return [
                    "Anomalie de sécurité d'accès au Système d'Information et de traçabilité applicative",
                    'Non-conformité dans la gestion des habilitations SI et des journaux de saisie',
                    "Défaillance de gouvernance des comptes applicatifs et de l'intégrité des saisies SI"
                ];
            },
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque de fraude interne non imputable, perte de non-répudiation des opérations et violation de la PSSI.`,
                        `Exposition à l'utilisation frauduleuse d'accès non révoqués et rupture de la piste d'audit informatique.`,
                        `Défaut d'imputabilité individuelle des saisies dans le SI et vulnérabilité de sécurité informatique.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque critique de sécurité SI et de fraude interne : (1) Non-répudiation — le partage d'identifiants et de mots de passe empêche d'identifier formellement l'auteur réel d'une opération financière ou postale en cas de fraude ou d'erreur ; (2) Accès orphelins — le maintien d'un compte actif après départ ou mutation constitue une porte d'entrée majeure pour des opérations frauduleuses non autorisées ; (3) Intégrité des données — les saisies tardives altèrent la sincérité chronologique des journaux système et violent la Politique de Sécurité des Systèmes d'Information (PSSI).`,
                        `Vulnérabilité majeure sur le contrôle d'accès logique : l'inobservation du principe « un utilisateur = un compte nominatif strictement personnel » neutralise l'ensemble des pistes d'audit applicatives, compromet les investigations en cas de litige et expose Barid Al-Maghrib à des incidents de sécurité informatique.`,
                        `Double risque Conformité PSSI & Fraude : la persistance de comptes non révoqués et de sessions partagées rend inopérante la séparation logique des tâches et fragilise la fiabilité probante des extractions SI.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque de fraude interne non imputable, perte de non-répudiation des opérations enregistrées dans le SI, utilisation abusive d'accès non révoqués et violation de la PSSI.`,
                    `Rupture de la piste d'audit informatique empêchant l'identification de l'auteur réel des opérations sensibles et altération de la fiabilité des journaux système.`,
                    `Vulnérabilité élevée sur les accès applicatifs exposant le centre à des opérations non autorisées et à des saisies non conformes aux règles de sécurité SI.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Révoquer immédiatement les comptes inactifs, renouveler tous les mots de passe partagés et contrôler les journaux d'accès sous ${delai}.`,
                        `Rétablir strictement l'usage nominatif des comptes SI, purger les habilitations obsolètes et vérifier sous ${delai}.`,
                        `Appliquer immédiatement la PSSI (mots de passe individuels, révocation accès) avec 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Mesures d'urgence (sous 24h) : demander immédiatement à la DSI la révocation de tout compte appartenant à un agent muté, absent longue durée ou parti ; imposer le renouvellement immédiat et confidentiel de tous les mots de passe partagés et la fermeture systématique des sessions en fin de poste. 2) Gouvernance des habilitations : instaurer une revue trimestrielle des profils SI visée par le chef de centre et faire signer un engagement individuel de respect de la PSSI à chaque utilisateur, tout en interdisant les saisies différées non autorisées. 3) Vérification : effectuer une revue des journaux d'accès et des habilitations actives (2e contrôle) sous ${delai}.`,
                        `Plan d'action Sécurité SI S.M.A.R.T. : (S) Supprimer tout accès orphelin et éradiquer le partage d'identifiants ; (M) 100 % des comptes actifs strictement nominatifs et rattachés à un agent présent ; (A/R) Chef de centre en lien direct avec l'administrateur SI / DSI ; (T) Contrôle probant sur extraction des logs d'accès sous ${delai}.`,
                        `Dispositif de remise en conformité PSSI : À effet immédiat — purge des comptes obsolètes et réinitialisation nominative des accès ; À titre préventif — formaliser une procédure de signalement automatique de toute mutation/départ à la DSI sous 24h et procéder au 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Imposer immédiatement le renouvellement des mots de passe partagés, faire révoquer sans délai auprès de la DSI tout compte d'agent muté ou inactif, rappeler la stricte individualisation des sessions (PSSI) au chef de centre et contrôler les journaux d'accès lors d'un 2e contrôle sous ${delai}.`,
                    `Assainir immédiatement la liste des habilitations applicatives du centre, interdire formellement tout partage de compte ou saisie tardive non justifiée et vérifier la conformité des logs SI sous ${delai}.`,
                    `Rétablir le principe « un agent = un identifiant personnel », révoquer les accès obsolètes avec justificatif DSI et programmer une vérification des profils actifs sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'QUALITE_RELATION_CLIENT',
            processus: 'Qualité & Relation Client',
            label: 'Qualité de Service & Relation Client',
            familleRisque: 'Image / Qualité de Service',
            baseScore: 42,
            keywords: [
                'reclamation', 'reclamations', 'client', 'clients', 'accueil', 'file d attente',
                'affichage', 'tarif', 'horaire', 'fermeture anticipee', 'proprete', 'signaletique',
                'qualite de service', 'satisfaction'
            ],
            objets: () => [
                'Manquement aux standards de qualité de service et traitement tardif des réclamations clients',
                "Insuffisance de prise en charge de la relation client et défaut d'affichage réglementaire",
                'Dégradation de la qualité d\'accueil et cumul de réclamations clients en souffrance'
            ],
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque d'insatisfaction client, d'escalade des réclamations et d'atteinte à l'image de Barid Al-Maghrib.`,
                        `Dégradation de la qualité de service perçue et risque de perte de clientèle commerciale.`,
                        `Non-respect des engagements qualité et impact réputationnel négatif pour le centre.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque réputationnel, commercial et de gouvernance : l'accumulation de réclamations non traitées dans les délais réglementaires et les écarts aux standards d'accueil dégradent directement la satisfaction client, provoquent des escalades auprès de la Direction Générale ou des autorités de régulation et affaiblissent la compétitivité commerciale du réseau Barid Al-Maghrib.`,
                        `Impact négatif sur l'image de marque et la fidélisation client : l'absence de suivi formalisé des doléances prive l'entité de signaux faibles précieux sur des dysfonctionnements opérationnels sous-jacents et expose le centre à des litiges évitables.`,
                        `Déficit de pilotage de l'expérience client compromettant les objectifs qualité régionaux et la conformité aux obligations d'information et d'affichage réglementaire.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque d'insatisfaction client, hausse et escalade des réclamations formelles et atteinte à l'image de marque de Barid Al-Maghrib.`,
                    `Dégradation des standards d'accueil et de traitement des réclamations pouvant entraîner une perte de confiance et des litiges commerciaux.`,
                    `Non-respect des engagements de qualité de service et défaut de remontée des dysfonctionnements signalés par la clientèle.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Traiter immédiatement les réclamations en souffrance, mettre à jour l'affichage réglementaire et vérifier l'amélioration sous ${delai}.`,
                        `Apurer le stock de réclamations ouvertes sous pilotage du chef de centre et contrôler sous ${delai}.`,
                        `Remettre à niveau les standards d'accueil et le suivi client avec 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Apurement immédiat : traiter et clôturer de manière documentée l'ensemble des réclamations clients en souffrance par ordre d'ancienneté et apporter une réponse formelle à chaque réclamant. 2) Mise à niveau durable : actualiser l'affichage réglementaire et tarifaire, désigner un référent suivi réclamations sous supervision directe du chef de centre et organiser un point hebdomadaire sur les délais de réponse. 3) Suivi : réaliser un 2e contrôle qualité sous ${delai} avec vérification du registre de réclamations.`,
                        `Plan d'action Qualité Client S.M.A.R.T. : (S) Résorber 100 % des réclamations hors délai et remettre aux normes l'accueil guichet ; (M) Zéro dossier en souffrance au-delà du délai cible ; (A/R) Chef de centre avec suivi du Service Support Régional ; (T) Vérification sous ${delai}.`,
                        `Dispositif d'amélioration : À court terme — traiter les dossiers en retard et corriger les écarts d'accueil/horaires ; À moyen terme — analyser les causes récurrentes de réclamations afin d'engager des actions correctives à la source, vérifiées lors du 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Traiter immédiatement et de façon tracée toutes les réclamations clients en souffrance, mettre en conformité l'affichage et l'organisation de l'accueil guichet sous la responsabilité du chef de centre et vérifier l'amélioration lors d'un suivi sous ${delai}.`,
                    `Apurer sans délai le portefeuille de réclamations ouvertes, instaurer une revue hebdomadaire du registre qualité par le chef de centre et programmer un 2e contrôle sous ${delai}.`,
                    `Rétablir le respect strict des standards d'accueil et des délais de traitement des réclamations, avec contrôle de vérification sous ${delai}.`
                ], styleIdx);
            }
        },
        {
            id: 'GOUVERNANCE_ARCHIVAGE',
            processus: 'Gouvernance & Archivage',
            label: 'Gouvernance, Registres & Archivage',
            familleRisque: 'Gouvernance / Conformité Documentaire',
            baseScore: 48,
            keywords: [
                'registre', 'registres', 'archivage', 'archive', 'classement', 'classeurs', 'suivi',
                'recommandation non appliquee', 'recidive', 'absence de controle', 'chef de centre',
                'pilotage', 'reporting', 'cahier', 'gouvernance', 'controle precedent'
            ],
            objets: () => [
                'Insuffisance de tenue des registres réglementaires, d\'archivage et de supervision hiérarchique',
                'Défaut de classement documentaire et non-suivi des recommandations de contrôle',
                'Faiblesse du dispositif de contrôle de premier niveau et de gouvernance du centre'
            ],
            risques: (ctx, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Risque de perte de traçabilité documentaire et de persistance d'anomalies non corrigées.`,
                        `Affaiblissement du contrôle de 1er niveau et impossibilité de justifier les opérations archivées.`,
                        `Risque de récidive des écarts faute de suivi managérial des recommandations.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `Risque de gouvernance et de perte de piste d'audit : la tenue lacunaire des registres réglementaires, le défaut de classement/archivage des pièces comptables et l'absence de suivi des recommandations antérieures traduisent une défaillance du contrôle de premier niveau, exposant l'entité à la perte de pièces probantes en cas d'audit ou de contentieux et favorisant la récurrence d'anomalies critiques.`,
                        `Affaiblissement structurel du dispositif de maîtrise interne du centre : sans supervision régulière formalisée par le chef de centre (visas, revues périodiques, suivi des plans d'action), les dérives opérationnelles et financières s'installent durablement sans détection précoce.`,
                        `Exposition documentaire et réglementaire : le non-respect des durées et modalités d'archivage ainsi que l'inexécution des recommandations précédentes compromettent la redevabilité managériale et la conformité globale du centre.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Risque de perte de traçabilité documentaire, affaiblissement du dispositif de contrôle de 1er niveau et persistance d'anomalies non corrigées.`,
                    `Impossibilité de produire les pièces probantes lors d'un contrôle ultérieur et risque de récidive par défaut de suivi managérial des recommandations.`,
                    `Défaut de maîtrise documentaire et insuffisance de supervision hiérarchique compromettant la conformité globale du centre.`
                ], styleIdx);
            },
            recommandations: (ctx, delai, level, styleIdx) => {
                if (level === 'SYNTHETIQUE') {
                    return pickVariant([
                        `Mettre à jour et classer tous les registres sous visa du chef de centre, apurer les recommandations en suspens et contrôler sous ${delai}.`,
                        `Rétablir immédiatement l'archivage réglementaire et le suivi de 1er niveau, avec 2e contrôle sous ${delai}.`,
                        `Assainir la tenue documentaire et formaliser le suivi des recommandations sous ${delai}.`
                    ], styleIdx);
                }
                if (level === 'APPROFONDI') {
                    return pickVariant([
                        `1) Remise à niveau documentaire : procéder immédiatement au classement chronologique exhaustif de toutes les pièces comptables et opérationnelles, mettre à jour l'ensemble des registres réglementaires et faire apposer le visa daté du chef de centre. 2) Renforcement de la gouvernance : établir un tableau de suivi des recommandations antérieures avec responsables et échéances, et formaliser un calendrier hebdomadaire de contrôles de 1er niveau tracés. 3) Suivi : programmer un contrôle de vérification (2e contrôle) sous ${delai} portant sur la tenue effective des registres et l'avancement des plans d'action.`,
                        `Plan d'action Gouvernance S.M.A.R.T. : (S) Remettre en conformité 100 % des registres, archives et suivis de recommandations ; (M) Registres complets, visés et plan d'action antérieur documenté ; (A/R) Chef de centre sous supervision de la Direction Régionale ; (T) Recontrôle de levée sous ${delai}.`,
                        `Remédiation managériale : À court terme — classer les archives en souffrance et relancer les recommandations non exécutées ; Durable — instaurer un rituel de contrôle interne hebdomadaire documenté et vérifié lors du 2e contrôle sous ${delai}.`
                    ], styleIdx);
                }
                return pickVariant([
                    `Mettre à jour, classer et viser l'ensemble des registres et classeurs réglementaires, formaliser un calendrier de contrôle de 1er niveau ainsi que le suivi des recommandations antérieures par le chef de centre et vérifier la mise en œuvre effective sous ${delai}.`,
                    `Assainir immédiatement l'archivage des pièces justificatives et la tenue des registres obligatoires, rétablir le pilotage des actions correctives ouvertes et programmer un 2e contrôle sous ${delai}.`,
                    `Mettre en conformité le classement documentaire et les contrôles hiérarchiques quotidiens sous la responsabilité du chef de centre, avec vérification de suivi sous ${delai}.`
                ], styleIdx);
            }
        }
    ];

    // =========================================================================
    // 5. CONFIGURATION HYBRIDE (LOCAL + FIRESTORE ga_v2_ia_config)
    // =========================================================================

    const HYBRID_STORAGE_KEY = 'fci_v2_ac_hybrid_config_v1';
    const RESOLVED_MODEL_KEY = 'fci_v2_resolved_gemini_model_v1';
    const IA_CONFIG_COLLECTION = 'fci_v2_ia_config';

    function normalizeGeminiModelName(name, fallback = 'gemini-3.1-flash-lite-preview') {
        const clean = String(name || '').trim().replace(/^models\//, '');
        return clean || fallback;
    }

    function readCachedGeminiModel() {
        try {
            if (typeof localStorage !== 'undefined') {
                const v = localStorage.getItem(RESOLVED_MODEL_KEY);
                if (v) return v;
            }
            if (typeof sessionStorage !== 'undefined') {
                return sessionStorage.getItem(RESOLVED_MODEL_KEY) || '';
            }
        } catch (e) {}
        return '';
    }

    function writeCachedGeminiModel(modelName) {
        runtimeState.resolvedGeminiModel = modelName || '';
        try {
            if (typeof localStorage !== 'undefined') {
                if (modelName) localStorage.setItem(RESOLVED_MODEL_KEY, modelName);
                else localStorage.removeItem(RESOLVED_MODEL_KEY);
            }
            if (typeof sessionStorage !== 'undefined') {
                if (modelName) sessionStorage.setItem(RESOLVED_MODEL_KEY, modelName);
                else sessionStorage.removeItem(RESOLVED_MODEL_KEY);
            }
        } catch (e) {}
    }

    const DEFAULT_HYBRID_CONFIG = {
        mode: 'EXPERT_LOCAL',
        provider: 'GEMINI',
        model: 'gemini-3.1-flash-lite-preview',
        apiKey: '',
        shareWithCollaborators: false,
        temperature: 0.35,
        updatedAt: '',
        updatedBy: ''
    };

    const runtimeState = {
        activeProfile: 'FCI',
        hybridConfig: Object.assign({}, DEFAULT_HYBRID_CONFIG),
        cloudConfigLoaded: false,
        lastEngineUsed: 'MOTEUR_EXPERT_BARID',
        styleRotationCounter: 0,
        resolvedGeminiModel: readCachedGeminiModel()
    };

    function loadLocalHybridConfig() {
        try {
            if (typeof localStorage === 'undefined') return Object.assign({}, DEFAULT_HYBRID_CONFIG);
            const raw = localStorage.getItem(HYBRID_STORAGE_KEY);
            if (!raw) return Object.assign({}, DEFAULT_HYBRID_CONFIG);
            const parsed = Object.assign({}, DEFAULT_HYBRID_CONFIG, JSON.parse(raw) || {});
            if (String(parsed.provider || 'GEMINI').toUpperCase() === 'GEMINI') {
                parsed.model = normalizeGeminiModelName(parsed.model, 'gemini-3.1-flash-lite-preview');
            }
            return parsed;
        } catch (e) {
            return Object.assign({}, DEFAULT_HYBRID_CONFIG);
        }
    }

    function saveLocalHybridConfig(cfg) {
        const merged = Object.assign({}, DEFAULT_HYBRID_CONFIG, cfg || {});
        if (String(merged.provider || 'GEMINI').toUpperCase() === 'GEMINI') {
            merged.model = normalizeGeminiModelName(merged.model, 'gemini-3.1-flash-lite-preview');
        }
        runtimeState.hybridConfig = merged;
        writeCachedGeminiModel('');
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(HYBRID_STORAGE_KEY, JSON.stringify(merged));
            }
        } catch (e) {}
        return merged;
    }

    runtimeState.hybridConfig = loadLocalHybridConfig();

    function fsValToJs(val) {
        if (!val || typeof val !== 'object') return null;
        if ('stringValue' in val) return val.stringValue;
        if ('booleanValue' in val) return Boolean(val.booleanValue);
        if ('integerValue' in val) return Number(val.integerValue);
        if ('doubleValue' in val) return Number(val.doubleValue);
        if ('nullValue' in val) return null;
        return null;
    }

    function jsToFsVal(v) {
        if (v === null || v === undefined) return { nullValue: null };
        if (typeof v === 'boolean') return { booleanValue: v };
        if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
        return { stringValue: String(v) };
    }

    function getAuthModuleSafe() {
        return globalScope.FCIAuth || globalScope.GAAuth || null;
    }

    async function getAuthTokenSafe() {
        try {
            const authMod = getAuthModuleSafe();
            if (authMod && typeof authMod.ensureValidUserIdToken === 'function') {
                return await authMod.ensureValidUserIdToken();
            }
            if (authMod && typeof authMod.getValidIdToken === 'function') {
                return await authMod.getValidIdToken();
            }
            if (authMod && typeof authMod.getCurrentUser === 'function') {
                const u = authMod.getCurrentUser();
                if (u && u.idToken) return u.idToken;
            }
        } catch (e) {}
        return '';
    }

    function getFirestoreBaseUrl() {
        return (globalScope.FCILicenseService && globalScope.FCILicenseService.FIRESTORE_BASE_URL)
            || (globalScope.FCIAuth && globalScope.FCIAuth.FIRESTORE_BASE_URL)
            || (globalScope.GAAuth && globalScope.GAAuth.FIRESTORE_BASE_URL)
            || 'https://firestore.googleapis.com/v1/projects/fci-audit-auth/databases/(default)/documents';
    }

    async function loadHybridConfigFromCloud() {
        const token = await getAuthTokenSafe();
        if (!token) return getHybridConfig();
        const authMod = getAuthModuleSafe();
        const isAdmin = Boolean(authMod && typeof authMod.isAdmin === 'function' && authMod.isAdmin());
        const docId = isAdmin ? 'admin' : 'runtime';
        try {
            const res = await fetch(`${getFirestoreBaseUrl()}/${IA_CONFIG_COLLECTION}/${docId}`, {
                method: 'GET',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const fields = data && data.fields ? data.fields : null;
                if (fields) {
                    const cloudCfg = {};
                    Object.keys(fields).forEach((k) => { cloudCfg[k] = fsValToJs(fields[k]); });
                    saveLocalHybridConfig(cloudCfg);
                    runtimeState.cloudConfigLoaded = true;
                }
            }
        } catch (e) {}
        return getHybridConfig();
    }

    async function saveHybridConfigToCloud(cfg) {
        const authMod = getAuthModuleSafe();
        const currentUser = (authMod && authMod.getCurrentUser && authMod.getCurrentUser()) || {};
        const merged = saveLocalHybridConfig(Object.assign({}, cfg, {
            updatedAt: new Date().toISOString(),
            updatedBy: currentUser.username || 'admin-siege'
        }));

        const token = await getAuthTokenSafe();
        if (!token) {
            return { savedLocal: true, savedCloud: false, message: 'Enregistré en local (session Firebase requise pour la synchronisation Cloud).' };
        }

        const buildFields = (obj) => {
            const f = {};
            Object.keys(obj).forEach((k) => { f[k] = jsToFsVal(obj[k]); });
            return { fields: f };
        };

        const adminPayload = buildFields(merged);
        const runtimePayload = buildFields(
            merged.mode === 'HYBRID_CLOUD' && merged.shareWithCollaborators && merged.apiKey
                ? merged
                : Object.assign({}, DEFAULT_HYBRID_CONFIG, {
                    mode: 'EXPERT_LOCAL',
                    provider: merged.provider,
                    model: merged.model,
                    apiKey: '',
                    shareWithCollaborators: false,
                    updatedAt: merged.updatedAt,
                    updatedBy: merged.updatedBy
                })
        );

        try {
            const base = getFirestoreBaseUrl();
            const [resAdmin, resRuntime] = await Promise.all([
                fetch(`${base}/${IA_CONFIG_COLLECTION}/admin`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify(adminPayload)
                }),
                fetch(`${base}/${IA_CONFIG_COLLECTION}/runtime`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify(runtimePayload)
                })
            ]);
            if (resAdmin.ok && resRuntime.ok) {
                runtimeState.cloudConfigLoaded = true;
                return { savedLocal: true, savedCloud: true, message: 'Configuration IA Hybride enregistrée et synchronisée sur Firestore (fci_v2_ia_config).' };
            }
            return { savedLocal: true, savedCloud: false, message: `Enregistré en local, mais erreur Firestore (${resAdmin.status}/${resRuntime.status}).` };
        } catch (err) {
            return { savedLocal: true, savedCloud: false, message: `Enregistré en local (réseau indisponible : ${err.message}).` };
        }
    }

    function getHybridConfig() { return Object.assign({}, runtimeState.hybridConfig); }

    function isCloudModeReady() {
        const c = runtimeState.hybridConfig;
        return Boolean(c && c.mode === 'HYBRID_CLOUD' && c.apiKey && String(c.apiKey).trim().length >= 10);
    }

    // =========================================================================
    // 6. UTILITAIRES TEXTE, EXTRACTION ENTITÉS & SÉLECTION DE STYLE
    // =========================================================================

    function normalizeText(str) {
        return String(str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[’'`]/g, ' ')
            .replace(/[^a-z0-9\s/-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function tokenize(str) {
        const stopWords = new Set([
            'de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'ou', 'en', 'au', 'aux',
            'pour', 'par', 'sur', 'avec', 'sans', 'dans', 'est', 'sont', 'a', 'ont', 'ce',
            'cette', 'ces', 'qui', 'que', 'plus', 'tres', 'lors', 'fait', 'suite', 'niveau'
        ]);
        return normalizeText(str).split(/[\s/-]+/).filter((t) => t.length >= 2 && !stopWords.has(t));
    }

    function formatMontantDH(num) {
        if (!Number.isFinite(num) || num <= 0) return '';
        const parts = num.toFixed(2).split('.');
        return `${parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ')},${parts[1]} DH`;
    }

    function formatMontantCompactDH(num) {
        if (!Number.isFinite(num) || num <= 0) return '';
        const rounded = Math.round(num);
        if (Math.abs(num - rounded) < 0.005) {
            return `${String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DH`;
        }
        return formatMontantDH(num);
    }

    function formatDateFR(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
        const [y, m, d] = iso.split('-');
        return `${d}/${m}/${y}`;
    }

    function todayISO() {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    function shiftDaysISO(daysOffset) {
        const d = new Date();
        d.setDate(d.getDate() + daysOffset);
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    function resolveStyleIndex(styleOpt) {
        if (styleOpt === 'FACTUEL' || styleOpt === 0) return 0;
        if (styleOpt === 'INSTITUTIONNEL' || styleOpt === 1) return 1;
        if (styleOpt === 'ANALYTIQUE' || styleOpt === 2) return 2;
        if (styleOpt === 'CHRONOLOGIQUE' || styleOpt === 3) return 3;
        if (styleOpt === 'STRUCTURE_POINTS' || styleOpt === 4) return 4;
        if (styleOpt === 'AUDIT_FRAP' || styleOpt === 5) return 5;
        const idx = runtimeState.styleRotationCounter % 6;
        runtimeState.styleRotationCounter++;
        return idx;
    }

    function resolveWritingLevel(levelOpt) {
        const key = String(levelOpt || 'STANDARD').toUpperCase();
        if (key === 'FAIBLE' || key === 'SYNTHETIQUE' || key === 'FLASH') return 'SYNTHETIQUE';
        if (key === 'FORT' || key === 'APPROFONDI' || key === 'EXPERT') return 'APPROFONDI';
        return 'STANDARD';
    }

    function extractDateISO(text) {
        const raw = String(text || '');
        const norm = normalizeText(raw);
        const frMatch = raw.match(/\b(0?[1-9]|[12]\d|3[01])[\/.-](0?[1-9]|1[0-2])[\/.-](20\d{2})\b/);
        if (frMatch) return `${frMatch[3]}-${frMatch[2].padStart(2, '0')}-${frMatch[1].padStart(2, '0')}`;
        const isoMatch = raw.match(/\b(20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
        if (isoMatch) return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
        const months = {
            janvier: '01', fevrier: '02', mars: '03', avril: '04', mai: '05', juin: '06',
            juillet: '07', aout: '08', septembre: '09', octobre: '10', novembre: '11', decembre: '12'
        };
        const textDate = norm.match(/\b(\d{1,2})\s+(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)\s+(20\d{2})\b/);
        if (textDate) return `${textDate[3]}-${months[textDate[2]]}-${textDate[1].padStart(2, '0')}`;
        if (/\bavant[- ]hier\b/.test(norm)) return shiftDaysISO(-2);
        if (/\bhier\b/.test(norm)) return shiftDaysISO(-1);
        return todayISO();
    }

    function extractMontants(text) {
        const raw = String(text || '');
        const found = [];
        const regex = /(\d{1,3}(?:[\s\u00A0.]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(k\s*)?(?:dh|dhs|mad|dirhams?)\b/gi;
        let m;
        while ((m = regex.exec(raw)) !== null) {
            const intClean = m[1].replace(/[\s\u00A0.]/g, '');
            const dec = m[2] ? `.${m[2]}` : '';
            let val = parseFloat(`${intClean}${dec}`);
            if (m[3]) val *= 1000;
            if (Number.isFinite(val) && val > 0) found.push(val);
        }
        found.sort((a, b) => b - a);
        return found;
    }

    function extractRegionAndCentre(text, fallbackRegion) {
        let norm = normalizeText(text);
        CENTRE_SPELLING_NORMALIZATIONS.forEach(([rx, rep]) => { norm = norm.replace(rx, rep); });

        let bestMatch = null;
        const textTokens = new Set(norm.split(/\s+/).filter(Boolean));

        Object.keys(CENTRES_PAR_REGION).forEach((reg) => {
            CENTRES_PAR_REGION[reg].forEach((centreName) => {
                const cNorm = normalizeText(centreName);
                if (cNorm.length >= 3 && new RegExp(`\\b${cNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(norm)) {
                    const score = 100 + cNorm.length;
                    if (!bestMatch || score > bestMatch.score) bestMatch = { region: reg, centre: centreName, score };
                    return;
                }
                const cTokens = cNorm.split(/\s+/).filter((t) => t.length >= 2 && t !== 'de' && t !== 'des' && t !== 'du');
                if (!cTokens.length) return;
                let matched = 0;
                let weighted = 0;
                const sigles = new Set(['ctd', 'cd', 'cm', 'am', 'ccc', 'cld', 'pnc', 'cna', 'cpx', 'syba', 'gueliz', 'bondang']);
                cTokens.forEach((tok) => {
                    if (textTokens.has(tok)) {
                        matched++;
                        weighted += sigles.has(tok) ? 18 : (tok.length >= 4 ? 15 : 8);
                    }
                });
                const ratio = matched / cTokens.length;
                if (matched >= 2 && ratio >= 0.55) {
                    const bonus = fallbackRegion && fallbackRegion === reg ? 5 : 0;
                    const score = Math.round(ratio * 60 + weighted + bonus);
                    if (!bestMatch || score > bestMatch.score) bestMatch = { region: reg, centre: centreName, score };
                }
            });
        });

        if (bestMatch) {
            return { regionConcernee: bestMatch.region, centreConcerne: bestMatch.centre, confianceCentre: bestMatch.score >= 100 ? 'EXACTE' : 'PROCHE' };
        }

        let detectedRegion = '';
        const aliasKeys = Object.keys(REGION_ALIASES).sort((a, b) => b.length - a.length);
        for (let i = 0; i < aliasKeys.length; i++) {
            const alias = aliasKeys[i];
            if (new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(norm)) {
                detectedRegion = REGION_ALIASES[alias];
                break;
            }
        }
        if (!detectedRegion && fallbackRegion && CENTRES_PAR_REGION[fallbackRegion]) detectedRegion = fallbackRegion;

        let detectedCentre = '';
        if (detectedRegion && CENTRES_PAR_REGION[detectedRegion]) {
            const sigleMatch = norm.match(/\b(ctd|cm|cd|am|ccc|cld)\b/);
            if (sigleMatch) {
                const s = sigleMatch[1].toUpperCase();
                const found = CENTRES_PAR_REGION[detectedRegion].find((c) => new RegExp(`\\b${s}\\b`).test(c));
                if (found) detectedCentre = found;
            }
        }

        return { regionConcernee: detectedRegion, centreConcerne: detectedCentre, confianceCentre: detectedCentre ? 'DEDUITE' : 'AUCUNE' };
    }

    function parseBrouillonBullets(text) {
        const raw = String(text || '').trim();
        if (!raw) return [];
        const lines = raw
            .split(/\r?\n+/)
            .map((l) => l.replace(/^\s*(?:[-–—•*▪▸]+|\d+[.)])\s*/, '').trim())
            .filter(Boolean);
        if (lines.length === 1 && lines[0].includes(' - ')) {
            return lines[0].split(/\s+-\s+/).map((s) => s.trim()).filter(Boolean);
        }
        return lines;
    }

    function detectDomains(text) {
        const norm = normalizeText(text);
        const montants = extractMontants(text);
        const scored = KNOWLEDGE_DOMAINS.map((dom) => {
            let hits = 0;
            const matchedKeywords = [];
            const sortedKw = dom.keywords.slice().sort((a, b) => b.length - a.length);
            sortedKw.forEach((kw) => {
                const kNorm = normalizeText(kw);
                if (!kNorm || !norm.includes(kNorm)) return;
                if (matchedKeywords.some((prev) => normalizeText(prev).includes(kNorm))) return;
                hits += kNorm.includes(' ') ? 2.2 : 1.2;
                matchedKeywords.push(kw);
            });
            if (dom.id === 'CAISSE_ENCAISSES' && /\b(deficit|manquant|detournement|ecart.*caisse|ecart.*encaisse|excedent.*caisse)\b/.test(norm)) {
                hits += montants.length > 0 ? 5.0 : 3.5;
            }
            if (dom.id === 'TRANSPORT_ACHEMINEMENT' && /\b(plomb|non plombe|liaison|chauffeur|carnet de bord|transport de fonds|depeche)\b/.test(norm)) {
                hits += 3.5;
            }
            if (dom.id === 'SECURITE_PHYSIQUE' && /\b(videosurveillance|camera|dvr|coffre.*ouvert|intrusion|double detention)\b/.test(norm)) {
                hits += 3.2;
            }
            return { domain: dom, hits, matchedKeywords };
        }).filter((x) => x.hits > 0);

        scored.sort((a, b) => b.hits - a.hits || b.domain.baseScore - a.domain.baseScore);
        if (!scored.length) return [{ domain: KNOWLEDGE_DOMAINS[KNOWLEDGE_DOMAINS.length - 1], hits: 1, matchedKeywords: [] }];
        return scored;
    }

    function capitalizeFirst(s) {
        const str = String(s || '').trim();
        return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
    }

    function ensureSentenceEnd(s) {
        const str = String(s || '').trim().replace(/[,;:\s]+$/, '');
        return str ? (/[.!?]$/.test(str) ? str : `${str}.`) : '';
    }

    // =========================================================================
    // 6 BIS. PROFILS RÉDACTIONNELS PAR PROCESSUS & FORMATEURS 6 STYLES × 3 NIVEAUX
    //        (Alerte · Risque · Recommandation)
    // =========================================================================

    const PROCESS_VOICE_PROFILES = Object.freeze({
        CAISSE_ENCAISSES: {
            verbesVerif: [
                "L'inventaire contradictoire des encaisses",
                "Le rapprochement comptable et physique de la caisse principale",
                "La vérification des arrêtés de caisse et numéraires"
            ],
            referentiel: "procédures de gestion de caisse, billetage contradictoire et arrêté comptable Barid Al-Maghrib",
            pilote: "Chef de centre sous supervision du Contrôleur Financier / SOR",
            preuveAttendue: "PV contradictoire, bordereau de régularisation comptable et registre de double comptage visé",
            scenarioNonTraite: "aggravation du trou de caisse, dissimulation d'écarts ultérieurs et perte financière irréversible"
        },
        TRANSPORT_ACHEMINEMENT: {
            verbesVerif: [
                "La vérification au quai des départs et liaisons postales",
                "Le contrôle des sacs dépêches, plombages et bordereaux de remise transport",
                "L'examen opérationnel du processus Transport & Acheminement"
            ],
            referentiel: "protocoles de sûreté transport, plombage numéroté et émargement contradictoire des liaisons",
            pilote: "Chef de centre et Responsable Acheminement / Transport Régional",
            preuveAttendue: "bordereaux de remise signés, registre des plombs numérotés et carnets de bord à jour",
            scenarioNonTraite: "spoliation ou perte de dépêches en transit sans possibilité d'imputation de responsabilité et dérive des délais réseau"
        },
        AMANA_COLIS_COURRIER: {
            verbesVerif: [
                "Le pointage physique de la zone de tri et du stock d'envois en instance",
                "L'examen de la chaîne de traitement Amana, colis et courriers recommandés",
                "La revue des opérations de flashage, distribution et suivi CRBT"
            ],
            referentiel: "procédures de traitement postal, flashage de bout en bout et reversement CRBT Barid Al-Maghrib",
            pilote: "Chef de centre et Responsable Exploitation / Distribution Régional",
            preuveAttendue: "extraction d'apurement des instances, taux de flashage conforme et justificatifs de reversement CRBT",
            scenarioNonTraite: "indemnisations clients, litiges grands comptes, pertes d'envois non tracées et écarts financiers CRBT"
        },
        SECURITE_PHYSIQUE: {
            verbesVerif: [
                "L'inspection physique des dispositifs de vidéosurveillance et de sûreté",
                "La vérification sécuritaire des zones sensibles (coffre, sas, clés et alarmes)",
                "Le diagnostic de sûreté des locaux et équipements de protection"
            ],
            referentiel: "directives de sûreté physique, vidéosurveillance continue et double détention des clés de coffre",
            pilote: "Chef de centre, Service Support Régional et Direction Sûreté",
            preuveAttendue: "fiche d'intervention technique clôturée, test d'enregistrement DVR probant et registre des clés visé",
            scenarioNonTraite: "intrusion, vol de fonds ou valeurs sans élément de preuve vidéo et mise en cause de la couverture assurance"
        },
        GUICHET_CONFORMITE: {
            verbesVerif: [
                "La revue par sondage des pièces justificatives et opérations de guichet",
                "Le contrôle de conformité des doubles signatures, visas et délégations",
                "L'examen documentaire des journées guichet et dossiers KYC/CIN"
            ],
            referentiel: "règles de séparation des tâches, seuils de délégation et vigilance d'identification client (CIN/KYC)",
            pilote: "Chef de centre et Service Opérations Régional",
            preuveAttendue: "dossiers complétés (copies CIN, bordereaux visés) et note de rappel procédural émargée par les agents",
            scenarioNonTraite: "paiements indus, opérations unilatérales frauduleuses, rejets comptables et contentieux client"
        },
        VALEURS_FIDUCIAIRES: {
            verbesVerif: [
                "Le comptage contradictoire des stocks de valeurs fiduciaires et timbres",
                "Le rapprochement entre comptabilité matières et stock physique inventorié",
                "La vérification des conditions de conservation des valeurs fiduciaires"
            ],
            referentiel: "procédures de comptabilité matières, inventaire périodique et sécurisation des valeurs fiduciaires",
            pilote: "Chef de centre et Dépositaire des valeurs",
            preuveAttendue: "PV d'inventaire contradictoire apuré, mise sous clé en armoire sécurisée et registre matières visé",
            scenarioNonTraite: "pertes matières cumulées, soustraction non détectée de timbres/carnets et fausse valorisation des stocks"
        },
        SI_TRACABILITE: {
            verbesVerif: [
                "La revue des habilitations applicatives et journaux d'accès au SI",
                "Le contrôle de conformité PSSI des identifiants et sessions guichet",
                "L'audit de traçabilité des comptes actifs et saisies informatiques"
            ],
            referentiel: "Politique de Sécurité des Systèmes d'Information (PSSI), unicité des comptes et non-répudiation",
            pilote: "Chef de centre et Administrateur SI / DSI",
            preuveAttendue: "attestation DSI de révocation des accès obsolètes, renouvellement des mots de passe et logs conformes",
            scenarioNonTraite: "fraude interne non imputable, utilisation illicite de comptes orphelins et altération de la piste d'audit SI"
        },
        QUALITE_RELATION_CLIENT: {
            verbesVerif: [
                "L'évaluation du traitement des réclamations et des standards d'accueil",
                "La revue du registre qualité client, horaires et affichage réglementaire",
                "Le contrôle de la prise en charge clientèle au guichet"
            ],
            referentiel: "charte Qualité de Service et délais réglementaires de traitement des réclamations Barid Al-Maghrib",
            pilote: "Chef de centre et Référent Qualité Régional",
            preuveAttendue: "registre des réclamations apuré avec preuves de réponse client et mise aux normes de l'affichage",
            scenarioNonTraite: "escalade des réclamations vers la Direction Générale, dégradation de l'image et érosion commerciale"
        },
        GOUVERNANCE_ARCHIVAGE: {
            verbesVerif: [
                "L'examen de la tenue des registres réglementaires et classeurs d'archives",
                "La revue du contrôle de premier niveau et de l'avancement des recommandations",
                "L'évaluation de la gouvernance documentaire et du pilotage du centre"
            ],
            referentiel: "dispositif de contrôle interne de premier niveau et règles de classement/archivage réglementaire",
            pilote: "Chef de centre sous supervision du Service Opérations Régional",
            preuveAttendue: "registres réglementaires mis à jour et visés, archives classées et tableau de suivi des actions antérieures",
            scenarioNonTraite: "perte de justificatifs probants, récidive d'anomalies non suivies et fragilisation du pilotage régional"
        }
    });

    function getProcessVoice(primary) {
        return PROCESS_VOICE_PROFILES[primary && primary.id] || PROCESS_VOICE_PROFILES.GOUVERNANCE_ARCHIVAGE;
    }

    function formatRiskByStyle(primary, baseRiskText, info, level, styleIdx) {
        const voice = getProcessVoice(primary);
        const core = ensureSentenceEnd(baseRiskText);
        const famStr = (info.familles || [primary.familleRisque]).join(' / ');
        const facStr = (info.facteurs || []).join(' ; ');

        if (styleIdx === 0) {
            // Style 1 — Direct & Factuel
            if (level === 'SYNTHETIQUE') return `${primary.processus} — ${core}`;
            return `Exposition directe (${info.niveauRisque} · ${primary.processus}) : ${core}${facStr && level === 'APPROFONDI' ? ` Facteurs aggravants relevés : ${facStr}.` : ''}`;
        }
        if (styleIdx === 1) {
            // Style 2 — Institutionnel Fluide
            if (level === 'SYNTHETIQUE') return `Sur le plan ${famStr.toLowerCase()}, cette situation induit un ${core.charAt(0).toLowerCase() + core.slice(1)}`;
            return `Au regard du référentiel « ${voice.referentiel} », l'anomalie expose le centre à un niveau de criticité ${info.niveauRisque}. ${core}`;
        }
        if (styleIdx === 2) {
            // Style 3 — Analytique Structuré (Direction)
            const parts = [
                `• Nature du risque : ${famStr} (Criticité ${info.niveauRisque} — Score ${info.score}/100).`,
                `• Impact métier (${primary.processus}) : ${core}`
            ];
            if (level !== 'SYNTHETIQUE' && facStr) {
                parts.push(`• Facteurs déterminants : ${facStr}.`);
            }
            if (level === 'APPROFONDI') {
                parts.push(`• Scénario d'aggravation : ${capitalizeFirst(voice.scenarioNonTraite)}.`);
            }
            return parts.join('\n');
        }
        if (styleIdx === 3) {
            // Style 4 — Narratif & Scénario de Conséquence
            if (level === 'SYNTHETIQUE') return `En l'absence de remédiation rapide sur ${primary.processus}, risque avéré de ${voice.scenarioNonTraite}.`;
            return `${core} À défaut de traitement rapide sur le processus « ${primary.processus} », cette faille peut conduire à : ${voice.scenarioNonTraite}.`;
        }
        if (styleIdx === 4) {
            // Style 5 — Points Clés & Puces Exécutives
            const lines = [
                `▸ Famille : ${famStr} (${info.niveauRisque})`,
                `▸ Exposition : ${core}`
            ];
            if (level !== 'SYNTHETIQUE') {
                lines.push(`▸ Référentiel impacté : ${capitalizeFirst(voice.referentiel)}.`);
            }
            if (level === 'APPROFONDI' && facStr) {
                lines.push(`▸ Aggravants : ${facStr}.`);
            }
            return lines.join('\n');
        }
        // Style 6 — Normé Audit / Conformité (FRAP)
        if (level === 'SYNTHETIQUE') {
            return `[EXPOSITION ${info.niveauRisque} · ${primary.processus.toUpperCase()}] ${core}`;
        }
        return `[CONSÉQUENCE & EXPOSITION — ${info.niveauRisque}] ${core}\n[VULNÉRABILITÉ CONTRÔLE INTERNE] Non-maîtrise des ${voice.referentiel}${facStr ? ` (${facStr})` : ''}.`;
    }

    function formatRecommendationByStyle(primary, baseRecoText, delai, niveauForce, level, styleIdx) {
        const voice = getProcessVoice(primary);
        const core = ensureSentenceEnd(baseRecoText);

        if (styleIdx === 0) {
            // Style 1 — Direct & Factuel
            if (level === 'SYNTHETIQUE') return `${core}`;
            return `Mesures attendues (${primary.processus}) : ${core} Pilote : ${voice.pilote}.`;
        }
        if (styleIdx === 1) {
            // Style 2 — Institutionnel Fluide (Note officielle)
            if (level === 'SYNTHETIQUE') return `Il est prescrit au ${voice.pilote.toLowerCase()} de : ${core.charAt(0).toLowerCase() + core.slice(1)}`;
            return `Dans le cadre du contrôle permanent du processus « ${primary.processus} », il est demandé au ${voice.pilote} de mettre en œuvre sans délai les dispositions suivantes : ${core}`;
        }
        if (styleIdx === 2) {
            // Style 3 — Analytique Structuré (Direction)
            const parts = [
                `1. Plan correctif & préventif (${primary.processus}) : ${core}`,
                `2. Responsabilité & gouvernance : ${voice.pilote}.`
            ];
            if (level !== 'SYNTHETIQUE') {
                parts.push(`3. Preuves de levée & 2e contrôle : ${capitalizeFirst(voice.preuveAttendue)} — vérification obligatoire sous ${delai}.`);
            }
            return parts.join('\n');
        }
        if (styleIdx === 3) {
            // Style 4 — Feuille de Route Chronologique
            if (level === 'SYNTHETIQUE') return `Immédiat : ${core} (Échéance 2e contrôle : ${delai}).`;
            return `• Phase immédiate (H+0) : ${core}\n• Livrables justificatifs attendus : ${capitalizeFirst(voice.preuveAttendue)}.\n• Jalon de contrôle de suivi (2e contrôle · ${niveauForce}) : sous ${delai} par le contrôleur permanent.`;
        }
        if (styleIdx === 4) {
            // Style 5 — Points Clés & Puces Exécutives
            const lines = [
                `▸ Action (${primary.processus}) : ${core}`,
                `▸ Responsable pilote : ${voice.pilote}`,
                `▸ Échéance 2e contrôle : sous ${delai}`
            ];
            if (level === 'APPROFONDI') {
                lines.push(`▸ Pièces de clôture exigées : ${capitalizeFirst(voice.preuveAttendue)}.`);
            }
            return lines.join('\n');
        }
        // Style 6 — Normé Audit / S.M.A.R.T. (FRAP)
        if (level === 'SYNTHETIQUE') {
            return `[RECOMMANDATION S.M.A.R.T. · ${delai}] ${core}`;
        }
        return `[ACTION CORRECTIVE & PRÉVENTIVE — ${primary.processus.toUpperCase()}] ${core}\n[PILOTE] ${voice.pilote} | [PREUVE DE CLÔTURE] ${capitalizeFirst(voice.preuveAttendue)} | [ÉCHÉANCE 2e CONTRÔLE] Sous ${delai}.`;
    }

    // =========================================================================
    // 7. TÂCHE 2 — QUALIFICATION DES RISQUES & CRITICITÉ
    // =========================================================================

    function qualifierRisque(input, options) {
        const opts = options || {};
        const level = resolveWritingLevel(opts.niveauRedaction || (input && input.niveauRedaction));
        const rawStyleOpt = opts.styleExpression !== undefined ? opts.styleExpression : (input && input.styleExpression);
        const styleIdx = resolveStyleIndex(rawStyleOpt);
        const text = typeof input === 'string'
            ? input
            : [input && input.objet, input && input.description, input && input.brouillon, input && input.risqueIdentifie].filter(Boolean).join(' ');

        const norm = normalizeText(text);
        const domains = detectDomains(text);
        const primary = domains[0].domain;
        const montants = extractMontants(text);
        const maxMontant = montants.length ? montants[0] : 0;

        let score = primary.baseScore;
        const facteurs = [];

        if (maxMontant >= 10000) {
            score += 24;
            facteurs.push(`Enjeu financier majeur (${formatMontantCompactDH(maxMontant)})`);
        } else if (maxMontant >= 3000) {
            score += 14;
            facteurs.push(`Enjeu financier significatif (${formatMontantCompactDH(maxMontant)})`);
        } else if (maxMontant > 0) {
            score += 6;
            facteurs.push(`Enjeu financier identifié (${formatMontantCompactDH(maxMontant)})`);
        }

        if (/detournement|fraude|falsification|vol|soupcon|malveillance/.test(norm)) {
            score += 28;
            facteurs.push('Suspicion de fraude / malveillance');
        }
        if (/deficit|manquant/.test(norm) && /sans justificatif|non justifie|sans bordereau|inexplique/.test(norm)) {
            score += 18;
            facteurs.push('Écart non justifié sans pièce comptable');
        }
        if (/absence de double signature|defaut de double signature|sans double signature|sans visa/.test(norm)) {
            score += 12;
            facteurs.push('Rupture de la double signature / séparation des tâches');
        }
        if (/non plombe|sans plomb|transport de fonds/.test(norm)) {
            score += 14;
            facteurs.push('Rupture de sûreté transport / plombage');
        }
        if (/camera.*hs|videosurveillance.*panne|hors service|coffre ouvert|double detention.*non/.test(norm)) {
            score += 16;
            facteurs.push('Vulnérabilité de sûreté / sécurité physique');
        }
        if (/partage.*identifiant|mot.*de passe.*partag|non revoque/.test(norm)) {
            score += 14;
            facteurs.push('Non-conformité critique PSSI / traçabilité SI');
        }
        if (/recidive|recurrent|plusieurs fois|persistent|persistant/.test(norm)) {
            score += 12;
            facteurs.push('Caractère récurrent ou persistant');
        }
        if (/inopine/.test(norm)) score += 5;

        if (/regularise|regularisee|cloture|cloturee|resolu|corrige sur place|mineur|faible/.test(norm) && maxMontant < 1000) {
            score -= 18;
            facteurs.push('Anomalie mineure ou régularisée sur place');
        }

        score = Math.max(10, Math.min(100, Math.round(score)));
        let niveauRisque = 'MOYEN';
        if (score >= 80) niveauRisque = 'CRITIQUE';
        else if (score >= 60) niveauRisque = 'ELEVE';
        else if (score >= 38) niveauRisque = 'MOYEN';
        else niveauRisque = 'FAIBLE';

        const familles = domains.slice(0, 2).map((d) => d.domain.familleRisque);
        const ctx = { norm, maxMontant, montantFormate: formatMontantCompactDH(maxMontant) };
        const rawRisk = primary.risques(ctx, level, styleIdx);
        const risqueIdentifie = formatRiskByStyle(primary, rawRisk, { niveauRisque, score, familles, facteurs }, level, styleIdx);

        const delaiRecommande = niveauRisque === 'CRITIQUE'
            ? '72 heures'
            : niveauRisque === 'ELEVE'
                ? '7 jours'
                : niveauRisque === 'MOYEN'
                    ? '15 jours'
                    : '30 jours';

        return {
            niveauRisque,
            score,
            domainePrincipal: primary.id,
            processus: primary.processus,
            domaineLabel: primary.label,
            familles,
            facteurs,
            maxMontant,
            delaiRecommande,
            niveauRedaction: level,
            styleIndex: styleIdx,
            risqueIdentifie
        };
    }

    // =========================================================================
    // 8. TÂCHE 3 — RECOMMANDATIONS & PLANS D'ACTION SMART MULTI-PROCESSUS
    // =========================================================================

    function genererRecommandationSMART(input, options) {
        const opts = options || {};
        const level = resolveWritingLevel(opts.niveauRedaction || (input && input.niveauRedaction));
        const rawStyleOpt = opts.styleExpression !== undefined ? opts.styleExpression : (input && input.styleExpression);
        const styleIdx = resolveStyleIndex(rawStyleOpt);
        const text = typeof input === 'string'
            ? input
            : [input && input.objet, input && input.description, input && input.brouillon].filter(Boolean).join(' ');

        const qualif = qualifierRisque(text, { niveauRedaction: level, styleExpression: styleIdx });
        const norm = normalizeText(text);
        const primary = detectDomains(text)[0].domain;
        const niveauForce = (input && input.niveauRisque) || qualif.niveauRisque;

        const delai = niveauForce === 'CRITIQUE'
            ? '72 heures'
            : niveauForce === 'ELEVE'
                ? '7 jours'
                : niveauForce === 'MOYEN'
                    ? '15 jours'
                    : '30 jours';

        const ctx = { norm, maxMontant: qualif.maxMontant, montantFormate: formatMontantCompactDH(qualif.maxMontant) };
        const rawReco = primary.recommandations(ctx, delai, level, styleIdx);
        const recommandation = formatRecommendationByStyle(primary, rawReco, delai, niveauForce, level, styleIdx);

        return {
            recommandation,
            delaiSuivi: delai,
            responsableCible: getProcessVoice(primary).pilote,
            niveauRisque: niveauForce,
            processus: primary.processus,
            domaineLabel: primary.label,
            niveauRedaction: level,
            styleIndex: styleIdx
        };
    }

    // =========================================================================
    // 9. TÂCHE 1 — BROUILLON EN TIRETS -> FICHE COMPLÈTE (6 STYLES × 3 NIVEAUX × 9 PROCESSUS)
    // =========================================================================

    function buildCoreFactBody(primary, ctx, faitBullets) {
        if (primary.id === 'CAISSE_ENCAISSES' && ctx.maxMontant > 0 && /deficit|manquant/.test(ctx.norm)) {
            const sansJustif = /justificatif|bordereau/.test(ctx.norm)
                ? ', sans pièce justificative ni bordereau correspondant'
                : ' sans justification comptable probante';
            const mainSentence = `un déficit de caisse de ${ctx.montantDetaille} a été constaté entre le solde comptable et l'encaisse physique inventoriée${sansJustif}.`;
            const extraSentences = faitBullets
                .filter((b) => !(/deficit|manquant/.test(normalizeText(b)) && /\d/.test(normalizeText(b))))
                .map((b) => {
                    const body = b.charAt(0).toLowerCase() + b.slice(1).replace(/\.$/, '');
                    const phrased = /^absence\b/.test(body) ? `l'${body}` : body;
                    if (/double signature/.test(normalizeText(b))) {
                        return `L'examen des pièces a également mis en évidence ${phrased}.`;
                    }
                    return ensureSentenceEnd(capitalizeFirst(b));
                });
            return { mainSentence, extraSentences, bullets: faitBullets };
        }
        const cleaned = faitBullets.length ? faitBullets : [ctx.rawClean];
        return {
            mainSentence: cleaned.map((b) => b.replace(/\.$/, '')).join(' ; ') + '.',
            extraSentences: cleaned.map((b) => ensureSentenceEnd(capitalizeFirst(b))),
            bullets: cleaned
        };
    }

    function buildStructuredDescription(primary, ctx, faitBullets, contexteMission, level, styleIdx) {
        const voice = getProcessVoice(primary);
        const verbeVerif = pickVariant(voice.verbesVerif, styleIdx);
        const isFem = /^(La |L'inspection|L'évaluation)/i.test(verbeVerif);
        const participeFait = isFem ? 'menée' : 'mené';
        const centre = ctx.centreLabel;
        const dateFr = ctx.dateFr;
        const core = buildCoreFactBody(primary, ctx, faitBullets);

        const closingApprofondi = pickVariant([
            `Ces constats révèlent un écart substantiel vis-à-vis des ${voice.referentiel} et appellent une remédiation documentée sous supervision hiérarchique.`,
            `L'examen approfondi de ces faits met en lumière une défaillance du contrôle de premier niveau sur le processus « ${primary.processus} », nécessitant des mesures correctives et préventives traçables.`,
            `Au vu de la portée opérationnelle et financière des anomalies relevées sur « ${primary.processus} », un suivi rapproché assorti de justificatifs probants est impératif.`
        ], styleIdx);

        // STYLE 1 (0) — DIRECT & FACTUEL (zéro formule introductive lourde)
        if (styleIdx === 0) {
            if (level === 'SYNTHETIQUE') {
                return `${centre} (${dateFr}) — ${primary.processus} : ${capitalizeFirst(core.mainSentence)}`;
            }
            const rest = core.extraSentences.length && primary.id === 'CAISSE_ENCAISSES' && ctx.maxMontant > 0
                ? ' ' + core.extraSentences.join(' ')
                : (core.bullets.length > 1 ? '\n• ' + core.bullets.map((b) => ensureSentenceEnd(capitalizeFirst(b))).join('\n• ') : '');
            const base = primary.id === 'CAISSE_ENCAISSES' && ctx.maxMontant > 0
                ? `Constat direct établi à ${centre} le ${dateFr} (${primary.processus}) : ${core.mainSentence}${rest}`
                : `Constat direct établi à ${centre} le ${dateFr} (${primary.processus}) :${rest || ' ' + capitalizeFirst(core.mainSentence)}`;
            return level === 'APPROFONDI' ? `${base}\n${closingApprofondi}` : base;
        }

        // STYLE 2 (1) — INSTITUTIONNEL FLUIDE (Verbe spécifique au processus, prose continue)
        if (styleIdx === 1) {
            const prose = primary.id === 'CAISSE_ENCAISSES' && ctx.maxMontant > 0
                ? `${verbeVerif} ${participeFait} au centre ${centre} le ${dateFr} a établi que ${core.mainSentence} ${core.extraSentences.join(' ')}`.trim()
                : `${verbeVerif} ${participeFait} au centre ${centre} en date du ${dateFr} a mis en évidence les anomalies suivantes : ${core.bullets.map((b) => b.replace(/\.$/, '').charAt(0).toLowerCase() + b.replace(/\.$/, '').slice(1)).join(' ; ')}.`;
            if (level === 'SYNTHETIQUE') return prose;
            return level === 'APPROFONDI' ? `${prose} ${closingApprofondi}` : prose;
        }

        // STYLE 3 (2) — ANALYTIQUE STRUCTURÉ (Blocs nommés Direction)
        if (styleIdx === 2) {
            const faitsStr = core.bullets.map((b) => `• ${ensureSentenceEnd(capitalizeFirst(b))}`).join('\n');
            if (level === 'SYNTHETIQUE') {
                return `FAITS (${centre} · ${dateFr} · ${primary.processus}) : ${capitalizeFirst(core.mainSentence)}`;
            }
            const blocks = [
                `PÉRIMÈTRE & PROCESSUS : ${centre} — ${primary.processus} (${ctx.typeControle} du ${dateFr}).`,
                `FAITS CONSTATÉS :\n${faitsStr}`
            ];
            if (level === 'APPROFONDI') {
                blocks.push(`ANALYSE & ÉCART AU RÉFÉRENTIEL : Non-conformité aux ${voice.referentiel}. ${closingApprofondi}`);
            }
            return blocks.join('\n');
        }

        // STYLE 4 (3) — NARRATIF & CHRONOLOGIQUE (Récit d'enquête / mission)
        if (styleIdx === 3) {
            const seqConnectors = ['En premier lieu,', 'Par ailleurs,', 'En outre,', 'De plus,', 'Enfin,'];
            const seqBody = core.bullets.map((b, idx) => {
                const conn = idx < seqConnectors.length ? seqConnectors[idx] : 'Également,';
                const txt = b.replace(/\.$/, '');
                return `${conn} ${txt.charAt(0).toLowerCase() + txt.slice(1)}.`;
            }).join(' ');
            const intro = `En date du ${dateFr}, ${verbeVerif.charAt(0).toLowerCase() + verbeVerif.slice(1)} ${participeFait} au centre ${centre} a permis de documenter les éléments ci-après.`;
            if (level === 'SYNTHETIQUE') return `${intro} ${capitalizeFirst(core.mainSentence)}`;
            return level === 'APPROFONDI' ? `${intro} ${seqBody} ${closingApprofondi}` : `${intro} ${seqBody}`;
        }

        // STYLE 5 (4) — STRUCTURÉ PAR POINTS CLÉS (Synthèse Exécutive à puces)
        if (styleIdx === 4) {
            const lines = [
                `▸ Entité & Date : ${centre} (${dateFr}) — Processus : ${primary.processus}`,
                `▸ Points relevés :`,
                ...core.bullets.map((b) => `  • ${ensureSentenceEnd(capitalizeFirst(b))}`)
            ];
            if (level === 'APPROFONDI') {
                lines.push(`▸ Portée : ${closingApprofondi}`);
            }
            return lines.join('\n');
        }

        // STYLE 6 (5) — NORMÉ AUDIT / CONFORMITÉ (TYPE FRAP)
        const bulletsInline = core.bullets.map((b) => ensureSentenceEnd(capitalizeFirst(b))).join(' ');
        if (level === 'SYNTHETIQUE') {
            return `[CONSTAT — ${primary.processus.toUpperCase()}] ${centre} (${dateFr}) : ${bulletsInline}`;
        }
        const frapLines = [
            `[FAIT CONSTATÉ — ${centre} · ${dateFr}] ${bulletsInline}`,
            `[RÉFÉRENTIEL APPLICABLE] ${capitalizeFirst(voice.referentiel)}.`
        ];
        if (level === 'APPROFONDI') {
            frapLines.push(`[APPRÉCIATION CONTRÔLE PERMANENT] ${closingApprofondi}`);
        }
        return frapLines.join('\n');
    }

    // =========================================================================
    // 9 BIS. CATALOGUE DE 20 PROPOSITIONS D'AMÉLIORATION & MOTEUR « REFORMULER »
    //        (Applicable à « Générer la Fiche » ET « Reformuler » en boucle)
    // =========================================================================

    const DIRECTIVES_AMELIORATION_CATALOG = Object.freeze([
        // Ton & Niveau
        { id: 'PLUS_FORMEL', cat: 'Ton & Niveau', label: 'Plus formel · Style Direction Générale' },
        { id: 'PLUS_CONCIS', cat: 'Ton & Niveau', label: 'Plus concis & direct (Synthèse Flash)' },
        { id: 'PLUS_DEVELOPPE', cat: 'Ton & Niveau', label: 'Plus développé & approfondi (Expertise)' },
        { id: 'TON_FERME', cat: 'Ton & Niveau', label: 'Ton ferme · Urgence & mesures conservatoires' },
        { id: 'TON_PEDAGOGIQUE', cat: 'Ton & Niveau', label: 'Ton constructif & accompagnement centre' },
        // Format & Style
        { id: 'FORMAT_PUCES', cat: 'Format & Style', label: 'Structurer en puces / points clés' },
        { id: 'FORMAT_PARAGRAPHE', cat: 'Format & Style', label: 'Paragraphe fluide continu (sans puces)' },
        { id: 'FORMAT_FRAP', cat: 'Format & Style', label: 'Format normé Audit / FRAP' },
        { id: 'PLAN_3_ETAPES', cat: 'Format & Style', label: 'Plan en 3 phases (Immédiat / Préventif / Suivi)' },
        { id: 'CHRONOLOGIQUE', cat: 'Format & Style', label: 'Présentation narrative & chronologique' },
        // Exigences Métier & Contrôle
        { id: 'TAUX_CONFORMITE', cat: 'Exigences Métier', label: "Intégrer le taux de conformité dans l'alerte" },
        { id: 'REF_PROCEDURES', cat: 'Exigences Métier', label: 'Renforcer la référence aux procédures Barid' },
        { id: 'SEPARATION_TACHES', cat: 'Exigences Métier', label: 'Insister sur séparation des tâches & double signature' },
        { id: 'PISTE_AUDIT', cat: 'Exigences Métier', label: "Insister sur piste d'audit & pièces justificatives" },
        { id: 'IMPACT_FINANCIER', cat: 'Exigences Métier', label: 'Mettre en avant les impacts financiers & comptables' },
        { id: 'RESPONSABILITE_N1', cat: 'Exigences Métier', label: 'Souligner la responsabilité managériale (1er niveau)' },
        { id: 'RISQUE_FRAUDE', cat: 'Exigences Métier', label: 'Signaler un risque de fraude / malveillance' },
        { id: 'RISQUE_IMAGE', cat: 'Exigences Métier', label: "Mettre en avant le risque d'image & qualité client" },
        // Urgence & Suivi
        { id: 'DELAI_URGENT', cat: 'Urgence & Suivi', label: 'Durcir le délai de suivi (24h / 48h — urgence)' },
        { id: 'PREUVES_CLOTURE', cat: 'Urgence & Suivi', label: 'Préciser les preuves documentaires de clôture' },
        { id: 'MISSION_INSPECTION', cat: 'Urgence & Suivi', label: "Proposer une mission d'inspection approfondie" }
    ]);

    function inferDirectiveOverrides(directivesText, currentLevel, currentStyleOpt) {
        const dNorm = normalizeText(directivesText || '');
        let level = resolveWritingLevel(currentLevel);
        let styleOpt = currentStyleOpt;

        if (/\b(concis|court|flash|synthetique|resumer|bref)\b/.test(dNorm)) level = 'SYNTHETIQUE';
        else if (/\b(developp|approfondi|detaille|expertise|complet|enrichir|fort)\b/.test(dNorm)) level = 'APPROFONDI';

        if (/\b(frap|norme audit|audit)\b/.test(dNorm)) styleOpt = 'AUDIT_FRAP';
        else if (/\b(puces|points cles|liste)\b/.test(dNorm)) styleOpt = 'STRUCTURE_POINTS';
        else if (/\b(paragraphe|fluide|sans puces|formel|direction generale)\b/.test(dNorm)) styleOpt = 'INSTITUTIONNEL';
        else if (/\b(3 phases|3 etapes|analytique|plan en 3)\b/.test(dNorm)) styleOpt = 'ANALYTIQUE';
        else if (/\b(chronologique|narratif|sequentiel)\b/.test(dNorm)) styleOpt = 'CHRONOLOGIQUE';
        else if (/\b(direct|terrain)\b/.test(dNorm)) styleOpt = 'FACTUEL';

        return { level, styleOpt, dNorm };
    }

    function detectTargetFromMessage(msgText, explicitCible) {
        if (explicitCible && ['ALERTE', 'RISQUE', 'RECOMMANDATION', 'TOUT'].includes(explicitCible)) {
            return explicitCible;
        }
        const n = normalizeText(msgText || '');
        if (/\b(tout|toute la fiche|tous les champs|ensemble|globalement)\b/.test(n)) return 'TOUT';
        const wantsAlerte = /\b(alerte|constat|constats|description|fait|faits|taux de conformite|taux d anomalie|taux de non conformite|echantillon|sondage)\b/.test(n);
        const wantsReco = /\b(recommandation|recommandations|reco|plan d action|delai|echeance|24h|48h|preuve|cloture|inspection)\b/.test(n);
        const wantsRisque = /\b(risque|risques|criticite|gravite|fraude|impact financier|impact client)\b/.test(n);
        const count = (wantsAlerte ? 1 : 0) + (wantsReco ? 1 : 0) + (wantsRisque ? 1 : 0);
        if (count === 1) {
            if (wantsAlerte) return 'ALERTE';
            if (wantsReco) return 'RECOMMANDATION';
            if (wantsRisque) return 'RISQUE';
        }
        if (/\bdans l alerte\b|\bpour l alerte\b|\bsur l alerte\b/.test(n)) return 'ALERTE';
        if (/\bdans la recommandation\b|\bpour la recommandation\b|\bsur la recommandation\b/.test(n)) return 'RECOMMANDATION';
        if (/\bdans le risque\b|\bpour le risque\b|\bsur le risque\b/.test(n)) return 'RISQUE';
        return 'TOUT';
    }

    function stripConversationalWrappers(clauseRaw) {
        let s = String(clauseRaw || '').trim();
        // Retirer les formules conversationnelles en début de phrase (insensible aux accents)
        const leadPatterns = [
            /^(?:bonjour[,!\s]*)?(?:je\s+veux|je\s+voudrais|je\s+souhaite|j'aimerais|peux[-\s]?tu|pouvez[-\s]?vous|merci\s+de|merci\s+d'|il\s+faut|il\s+faudrait|veuillez)\s+(?:que\s+l['’]?agent\s+|que\s+tu\s+|qu['’]il\s+|que\s+ac\s+)?/i,
            /^(?:pour\s+que\s+l['’]?agent\s+|que\s+l['’]?agent\s+)/i,
            /^(?:ajoute[rz]?|int[eéè]gre[rz]?|ins[eéè]re[rz]?|pr[eé]cise[rz]?|mentionne[rz]?|indique[rz]?|mets?|mettre|inclure|inclus)\s+(?:que\s+|qu['’]|le\s+fait\s+que\s+)?/i
        ];
        for (let pass = 0; pass < 3; pass++) {
            const before = s;
            leadPatterns.forEach((rx) => { s = s.replace(rx, '').trim(); });
            if (s === before) break;
        }
        // Retirer les compléments de destination en fin de phrase ("dans l'alerte", "dans la recommandation", "dans le risque")
        s = s.replace(/\s+(?:dans|sur|pour)\s+(?:l['’]?alerte|la\s+description|la\s+recommandation|le\s+risque|toute\s+la\s+fiche)\s*[.!?]*$/i, '').trim();
        return s;
    }

    function buildComplianceRateSentence(clauseRaw, contextText, niveauRisque) {
        const cRaw = String(clauseRaw || '');
        const cNorm = normalizeText(cRaw);
        const combined = `${cRaw}\n${contextText || ''}`;

        // 1. Pourcentage explicitement donné dans la consigne (prioritaire) ou dans le contexte
        const pctInClause = cRaw.match(/(\d+(?:[.,]\d+)?)\s*%/);
        if (pctInClause) {
            const val = parseFloat(pctInClause[1].replace(',', '.'));
            if (!isNaN(val) && val >= 0 && val <= 100) {
                const isNonConf = /\b(non[-\s]?conformite|anomalie|ecart|defaut|erreur)\b/.test(cNorm);
                const conf = isNonConf ? Math.max(0, +(100 - val).toFixed(1)) : +val.toFixed(1);
                const nonConf = +(100 - conf).toFixed(1);
                return `Indicateur de conformité relevé : taux de conformité établi à ${conf} % sur le périmètre contrôlé (soit ${nonConf} % de non-conformité, en deçà du standard attendu de 100 %).`;
            }
        }

        // 2. Calcul automatique si un ratio d'échantillon existe (ex : "3 dossiers sur 10", "4 opérations sur 20", "5 anomalies/15")
        // Exclure les dates (JJ/MM/AAAA, AAAA-MM-JJ), les horaires (24h/48h) et les numéros de circulaire (n°14/2025)
        const cleanedForRatio = combined
            .replace(/\b\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{2,4}\b/g, ' ')
            .replace(/\b\d{4}-\d{2}-\d{2}\b/g, ' ')
            .replace(/\b(?:24|48|72)\s*h\s*\/\s*(?:24|48|72)\s*h\b/gi, ' ')
            .replace(/\bn°\s*\d+(?:\/[a-z0-9-]+)+/gi, ' ');
        const ratioMatch = cleanedForRatio.match(/(\d+)\s*(?:op[eé]rations?|dossiers?|envois?|colis|d[eé]p[eê]ches?|pi[eè]ces?|retraits?|anomalies?|cas|[eé]l[eé]ments?)?\s*(?:non\s+conformes?|en\s+anomalie|anormales?|sans\s+[^\d\n]{3,35})?\s+sur\s+(\d+)/i)
            || cleanedForRatio.match(/(\d+)\s*(?:op[eé]rations?|dossiers?|envois?|colis|d[eé]p[eê]ches?|pi[eè]ces?|retraits?|anomalies?|cas|[eé]l[eé]ments?)\s*\/\s*(\d+)/i);
        if (ratioMatch) {
            const num = parseInt(ratioMatch[1], 10);
            const den = parseInt(ratioMatch[2], 10);
            if (den >= 2 && num >= 0 && num <= den) {
                const isConformes = /\bconformes?\b/.test(normalizeText(ratioMatch[0])) && !/\bnon\s+conformes?\b/.test(normalizeText(ratioMatch[0]));
                const conf = isConformes ? +((num / den) * 100).toFixed(1) : +(((den - num) / den) * 100).toFixed(1);
                const nonConf = +(100 - conf).toFixed(1);
                const nbAnom = isConformes ? (den - num) : num;
                return `Indicateur de conformité calculé : sur un échantillon de ${den} élément(s) vérifié(s), ${nbAnom} anomalie(s) constatée(s), soit un taux de conformité de ${conf} % (${nonConf} % de non-conformité par rapport au référentiel Barid Al-Maghrib).`;
            }
        }

        // 3. Aucun chiffre encore saisi : intégrer un indicateur professionnel prêt à compléter
        const critLabel = niveauRisque || 'À CONFIRMER';
        return `Indicateur de conformité du contrôle : taux de conformité constaté insuffisant au regard des anomalies relevées (taux mesuré : [__ %] sur l'échantillon vérifié, pour une cible réglementaire de 100 % — criticité ${critLabel}).`;
    }

    function formulateCustomClause(clauseRaw, targetField, primary, contextText, niveauRisque) {
        const cNorm = normalizeText(clauseRaw || '');
        if (!cNorm) return '';

        // Cas métier dédié : taux de conformité / non-conformité / anomalie
        if (/\btaux\s+(?:de\s+)?(?:conformite|non[-\s]?conformite|d[\s']?anomalie|d[\s']?erreur|de\s+respect|de\s+couverture)\b/.test(cNorm)) {
            return buildComplianceRateSentence(clauseRaw, contextText, niveauRisque);
        }

        // Cas métier dédié : circulaire / note / texte réglementaire
        const cleaned = stripConversationalWrappers(clauseRaw);
        if (!cleaned || cleaned.length < 3) return '';

        if (/\b(circulaire|note de service|instruction|procedure n|article)\b/.test(cNorm)) {
            return `Référence réglementaire applicable : ${ensureSentenceEnd(capitalizeFirst(cleaned))}`;
        }
        if (/\b(echantillon|sondage|nombre d operations|nombre de dossiers|volume controle)\b/.test(cNorm)) {
            return `Périmètre d'échantillonnage vérifié : ${ensureSentenceEnd(capitalizeFirst(cleaned))}`;
        }
        if (/\b(avant\s+(?:le|lundi|mardi|mercredi|jeudi|vendredi|samedi)|date limite|echeance)\b/.test(cNorm) && targetField === 'RECOMMANDATION') {
            return `Échéance impérative de suivi : ${ensureSentenceEnd(capitalizeFirst(cleaned))}`;
        }

        return ensureSentenceEnd(capitalizeFirst(cleaned));
    }

    function appliquerDirectivesSurChamps(fields, directivesText, primary, cible) {
        const rawDir = String(directivesText || '').trim();
        if (!rawDir) return fields;
        const voice = getProcessVoice(primary);
        const out = Object.assign({}, fields);
        const contextText = `${out.objet || ''}\n${out.description || ''}\n${out.recommandation || ''}`;

        const appendOnce = (text, snippet) => {
            if (!snippet) return text || '';
            const base = String(text || '').trim();
            if (!base) return snippet;
            const snNorm = normalizeText(snippet).slice(0, 36);
            if (snNorm && normalizeText(base).includes(snNorm)) return base;
            return `${base}\n${snippet}`;
        };

        const knownTagsRx = /^(?:\+\s*)?(?:plus formel|direction generale|plus concis|synthese flash|plus developpe|expertise|ton ferme|mesures conservatoires|ton constructif|accompagnement centre|structurer en puces|paragraphe fluide|format norme audit|frap|plan en 3 phases|presentation narrative|chronologique|renforcer la reference aux procedures|insister sur separation des taches|insister sur piste d audit|mettre en avant les impacts financiers|souligner la responsabilite manageriale|signaler un risque de fraude|mettre en avant le risque d image|durcir le delai de suivi|preciser les preuves documentaires|proposer une mission d inspection)/;

        const clauses = rawDir
            .split(/[;\n]+/)
            .map((s) => s.trim())
            .filter(Boolean);

        clauses.forEach((clause) => {
            const cNorm = normalizeText(clause);
            const explicitSingle = (cible && cible !== 'TOUT' && cible !== 'AUTO') ? cible : '';
            const clauseTarget = explicitSingle || detectTargetFromMessage(clause, '');
            const applyAlerte = clauseTarget === 'TOUT' || clauseTarget === 'ALERTE';
            const applyRisque = clauseTarget === 'TOUT' || clauseTarget === 'RISQUE';
            const applyReco = clauseTarget === 'TOUT' || clauseTarget === 'RECOMMANDATION';
            let matchedStandard = false;

            // Directives standard sur ALERTE
            if (applyAlerte && out.description) {
                if (/\b(procedure|procedures|referentiel|barid)\b/.test(cNorm) && !/\btaux\b/.test(cNorm)) {
                    out.description = appendOnce(out.description, `Écart caractérisé au regard des ${voice.referentiel}.`);
                    matchedStandard = true;
                }
                if (/\b(piste d audit|pieces justificatives|justificatif probant)\b/.test(cNorm)) {
                    out.description = appendOnce(out.description, `L'absence de pièces justificatives probantes compromet la reconstitution de la piste d'audit sur les opérations vérifiées.`);
                    matchedStandard = true;
                }
                if (/\b(separation des taches|double signature)\b/.test(cNorm)) {
                    out.description = appendOnce(out.description, `Ces constats mettent directement en cause le respect de la séparation des tâches et de la double validation hiérarchique.`);
                    matchedStandard = true;
                }
                if (/\b(responsabilite manageriale|1er niveau|premier niveau|supervision)\b/.test(cNorm)) {
                    out.description = appendOnce(out.description, `Ils traduisent par ailleurs une insuffisance manifeste de la supervision et du contrôle de premier niveau au sein du centre.`);
                    matchedStandard = true;
                }
                if (/\b(ton ferme|mesures conservatoires|urgence absolue)\b/.test(cNorm)) {
                    out.description = appendOnce(out.description, `La gravité des faits constatés impose une prise en charge hiérarchique immédiate et des mesures conservatoires sans délai.`);
                    matchedStandard = true;
                }
            }

            // Directives standard sur RISQUE
            if (applyRisque && out.risqueIdentifie) {
                if (/\b(impact financier|impacts financiers|comptable)\b/.test(cNorm)) {
                    out.risqueIdentifie = appendOnce(out.risqueIdentifie, `Enjeu financier & comptable : risque de perte pécuniaire directe, d'altération des arrêtés comptables et d'écarts non apurés.`);
                    matchedStandard = true;
                }
                if (/\b(fraude|malveillance|detournement)\b/.test(cNorm)) {
                    out.risqueIdentifie = appendOnce(out.risqueIdentifie, `Alerte fraude / malveillance : la faille de contrôle constatée crée une vulnérabilité propice aux détournements ou manipulations non détectées.`);
                    matchedStandard = true;
                }
                if (/\b(risque d image|image|qualite client|qualite de service|reputation)\b/.test(cNorm)) {
                    out.risqueIdentifie = appendOnce(out.risqueIdentifie, `Risque d'image & qualité de service : dégradation de la confiance client, hausse des réclamations et impact réputationnel pour Barid Al-Maghrib.`);
                    matchedStandard = true;
                }
                if (/\b(separation des taches|double signature)\b/.test(cNorm)) {
                    out.risqueIdentifie = appendOnce(out.risqueIdentifie, `Rupture de séparation des tâches : l'exécution et la validation non dissociées neutralisent les barrières de contrôle interne.`);
                    matchedStandard = true;
                }
                if (/\b(responsabilite manageriale|1er niveau)\b/.test(cNorm)) {
                    out.risqueIdentifie = appendOnce(out.risqueIdentifie, `Risque de gouvernance : défaillance du pilotage de premier niveau favorisant l'installation durable des écarts.`);
                    matchedStandard = true;
                }
            }

            // Directives standard sur RECOMMANDATION
            if (applyReco && out.recommandation) {
                if (/\b(24h|48h|durcir le delai|delai de suivi)\b/.test(cNorm)) {
                    out.recommandation = out.recommandation.replace(/\bsous (?:72 heures|7 jours|15 jours|30 jours)\b/gi, 'sous 24h à 48h (urgence absolue)');
                    if (!/24h|48h/i.test(out.recommandation)) {
                        out.recommandation = appendOnce(out.recommandation, `Échéance impérative resserrée : exécution des mesures conservatoires sous 24h et contrôle de suivi sous 48h.`);
                    }
                    matchedStandard = true;
                }
                if (/\b(preuves documentaires|preuve de cloture|preuves de cloture)\b/.test(cNorm)) {
                    out.recommandation = appendOnce(out.recommandation, `Preuves documentaires obligatoires pour lever l'alerte : ${capitalizeFirst(voice.preuveAttendue)}.`);
                    matchedStandard = true;
                }
                if (/\b(mission d inspection|inspection approfondie|controle approfondi)\b/.test(cNorm)) {
                    out.recommandation = appendOnce(out.recommandation, `Escalade recommandée : programmer une mission d'inspection / contrôle approfondi sur le périmètre « ${primary.processus} » afin d'écarter tout risque systémique.`);
                    matchedStandard = true;
                }
                if (/\b(preventif|anti-recidive)\b/.test(cNorm)) {
                    out.recommandation = appendOnce(out.recommandation, `Volet préventif anti-récidive : instaurer une check-list périodique visée par la hiérarchie et organiser une sensibilisation ciblée de l'équipe.`);
                    matchedStandard = true;
                }
                if (/\b(pedagogique|constructif|accompagnement)\b/.test(cNorm)) {
                    out.recommandation = appendOnce(out.recommandation, `Accompagnement opérationnel : appuyer le chef de centre par un atelier de rappel pratique des procédures avec le Service Opérations Régional.`);
                    matchedStandard = true;
                }
            }

            // Directives personnalisées ou métier spécifiques (ex : taux de conformité, circulaire, échantillon, précision libre)
            const isPureStyleTag = knownTagsRx.test(cNorm) || /\b(plus formel|plus concis|plus court|plus developpe|format frap|norme audit|en puces|points cles|paragraphe fluide|sans puces|plan en 3 phases|chronologique|narratif|reformuler|reecrire)\b/.test(cNorm);
            const hasComplianceRate = /\btaux\s+(?:de\s+)?(?:conformite|non[-\s]?conformite|d[\s']?anomalie|d[\s']?erreur|de\s+respect|de\s+couverture)\b/.test(cNorm);

            if (hasComplianceRate || (!matchedStandard && !isPureStyleTag && clause.length >= 4)) {
                const dest = clauseTarget === 'RISQUE' ? 'RISQUE'
                    : clauseTarget === 'RECOMMANDATION' ? 'RECOMMANDATION'
                        : 'ALERTE';
                const sentence = formulateCustomClause(clause, dest, primary, contextText, out.niveauRisque);
                if (sentence) {
                    if (dest === 'ALERTE') {
                        out.description = appendOnce(out.description, sentence);
                    } else if (dest === 'RISQUE') {
                        out.risqueIdentifie = appendOnce(out.risqueIdentifie, sentence);
                    } else {
                        out.recommandation = appendOnce(out.recommandation, sentence);
                    }
                }
            }
        });

        return out;
    }

    function redigerFicheLocaleDepuisBrouillon(brouillonText, options) {
        const opts = options || {};
        const directivesText = String(opts.directives || '').trim();
        const over = inferDirectiveOverrides(directivesText, opts.niveauRedaction, opts.styleExpression);
        const level = opts.skipStyleOverride ? resolveWritingLevel(opts.niveauRedaction) : over.level;
        const styleIdx = resolveStyleIndex(opts.skipStyleOverride ? opts.styleExpression : over.styleOpt);
        const bullets = parseBrouillonBullets(brouillonText);
        const fullText = bullets.join('\n');
        const norm = normalizeText(fullText);

        const dateAlerte = extractDateISO(fullText);
        const loc = extractRegionAndCentre(fullText, opts.regionUtilisateur || '');
        const montants = extractMontants(fullText);
        const maxMontant = montants.length ? montants[0] : 0;
        const montantFormate = formatMontantCompactDH(maxMontant);
        const montantDetaille = formatMontantDH(maxMontant);

        const primary = detectDomains(fullText)[0].domain;
        const qualif = qualifierRisque(fullText, { niveauRedaction: level, styleExpression: styleIdx });
        const recoObj = genererRecommandationSMART({
            brouillon: fullText,
            niveauRisque: qualif.niveauRisque
        }, { niveauRedaction: level, styleExpression: styleIdx });

        const faitBullets = [];
        let contexteMission = '';
        bullets.forEach((b, idx) => {
            const bn = normalizeText(b);
            if (idx === 0 && /\b(controle|mission|visite|verification|inspection|inopine)\b/.test(bn) && bn.length < 120) {
                contexteMission = b;
            } else {
                faitBullets.push(b);
            }
        });

        let etatAlerte = 'NON_CLOTUREE';
        if (/\b(cloture|cloturee|regularise integralement|levee de reserve|resolu definitivement)\b/.test(norm) && !/\bnon cloture/.test(norm)) {
            etatAlerte = 'CLOTUREE';
        } else if (/\b(en cours de regularisation|suivi en cours|partiellement regularise|action engagee)\b/.test(norm) && qualif.niveauRisque !== 'CRITIQUE') {
            etatAlerte = 'EN_COURS';
        }

        const centreLabel = loc.centreConcerne || (loc.regionConcernee ? `un centre de la région ${REGION_LABELS[loc.regionConcernee] || loc.regionConcernee}` : 'le centre contrôlé');
        const dateFr = formatDateFR(dateAlerte);
        const typeControle = /inopine/.test(norm)
            ? 'contrôle inopiné'
            : /2e controle|deuxieme controle|suivi/.test(norm)
                ? 'contrôle de suivi (2e contrôle)'
                : 'contrôle permanent';

        const ctx = { norm, maxMontant, montantFormate, montantDetaille, centreLabel, dateFr, typeControle, rawClean: bullets.join(' ; ') };

        const objet = pickVariant(primary.objets(ctx), styleIdx);
        const description = buildStructuredDescription(primary, ctx, faitBullets, contexteMission, level, styleIdx);

        let result = {
            dateAlerte,
            regionConcernee: loc.regionConcernee,
            centreConcerne: loc.centreConcerne,
            controleur: opts.controleur || '',
            etatAlerte,
            objet,
            description,
            niveauRisque: qualif.niveauRisque,
            risqueIdentifie: qualif.risqueIdentifie,
            recommandation: recoObj.recommandation,
            avisResponsable: ''
        };

        if (directivesText) {
            result = appliquerDirectivesSurChamps(result, directivesText, primary, opts.cible || 'TOUT');
            result.avisResponsable = '';
        }

        const styleKeys = ['FACTUEL', 'INSTITUTIONNEL', 'ANALYTIQUE', 'CHRONOLOGIQUE', 'STRUCTURE_POINTS', 'AUDIT_FRAP'];
        const styleKey = styleKeys[styleIdx] || 'FACTUEL';
        result._meta = {
            moteur: 'MOTEUR_EXPERT_BARID',
            moteurLabel: 'Moteur Expert Barid Al-Maghrib (Intégré)',
            processus: primary.processus,
            domaine: primary.label,
            scoreRisque: qualif.score,
            delaiSuivi: recoObj.delaiSuivi,
            niveauRedaction: level,
            styleIndex: styleIdx,
            styleLabel: (EXPRESSION_STYLES[styleKey] && EXPRESSION_STYLES[styleKey].label) || styleKey,
            directivesAppliquees: directivesText,
            confianceCentre: loc.confianceCentre,
            montantDetecte: maxMontant,
            nbTirets: bullets.length
        };
        return result;
    }

    // Amélioration IA d'une fiche déjà saisie manuellement par l'utilisateur (sans toucher à avisResponsable)
    async function ameliorerSaisieManuelle(ficheActuelle, options) {
        const f = ficheActuelle || {};
        const opts = options || {};
        const rawSeed = [
            f.centreConcerne ? `${f.centreConcerne}, contrôle le ${formatDateFR(f.dateAlerte) || formatDateFR(todayISO())}` : '',
            f.objet || '',
            f.description || ''
        ].filter(Boolean).join('\n- ');

        const improved = await genererFicheDepuisBrouillon(rawSeed, Object.assign({}, opts, {
            controleur: f.controleur || opts.controleur || '',
            regionUtilisateur: f.regionConcernee || opts.regionUtilisateur || ''
        }));

        improved.dateAlerte = f.dateAlerte || improved.dateAlerte;
        improved.regionConcernee = f.regionConcernee || improved.regionConcernee;
        improved.centreConcerne = f.centreConcerne || improved.centreConcerne;
        improved.controleur = f.controleur || improved.controleur;
        improved.etatAlerte = f.etatAlerte || improved.etatAlerte;
        improved.avisResponsable = '';
        return improved;
    }

    // REFORMULATION ITÉRATIVE CIBLÉE (ALERTE | RISQUE | RECOMMANDATION | TOUT) JUSQU'À SATISFACTION
    async function reformulerChampOuFiche(ficheActuelle, options) {
        const f = ficheActuelle || {};
        const opts = options || {};
        const cible = ['ALERTE', 'RISQUE', 'RECOMMANDATION', 'TOUT'].includes(opts.cible) ? opts.cible : 'TOUT';
        const directivesText = String(opts.directives || '').trim();
        const iteration = Math.max(1, Number(opts.iteration || 1));

        // Base de faits : privilégier le brouillon source s'il existe, sinon la fiche saisie
        const sourceSeed = String(opts.brouillon || '').trim() || [
            f.centreConcerne ? `${f.centreConcerne}, contrôle le ${formatDateFR(f.dateAlerte) || formatDateFR(todayISO())}` : '',
            f.objet || '',
            f.description || ''
        ].filter(Boolean).join('\n- ');

        // Progression qualitative : à chaque itération sans style verrouillé, faire tourner les 6 styles
        // et éviter de reproduire le texte déjà présent dans le champ cible
        const over = inferDirectiveOverrides(directivesText, opts.niveauRedaction, opts.styleExpression);
        let level = over.level;
        if (iteration >= 2 && !/\b(concis|court|flash|synthetique)\b/.test(over.dNorm) && level === 'SYNTHETIQUE') {
            level = 'STANDARD';
        } else if (iteration >= 3 && !/\b(concis|court|flash|synthetique)\b/.test(over.dNorm) && level === 'STANDARD') {
            level = 'APPROFONDI';
        }

        const primary = detectDomains(`${sourceSeed} ${f.objet || ''} ${f.description || ''}`)[0].domain;
        let styleIdx = resolveStyleIndex(over.styleOpt);
        const currentTargetText = cible === 'ALERTE' ? (f.description || '')
            : cible === 'RISQUE' ? (f.risqueIdentifie || '')
                : cible === 'RECOMMANDATION' ? (f.recommandation || '')
                    : `${f.description || ''}|${f.risqueIdentifie || ''}|${f.recommandation || ''}`;

        // Générer une version locale garantie différente du texte précédent
        let candidate = null;
        for (let attempt = 0; attempt < 6; attempt++) {
            const tryStyle = (styleIdx + attempt) % 6;
            const gen = redigerFicheLocaleDepuisBrouillon(sourceSeed, {
                niveauRedaction: level,
                styleExpression: tryStyle,
                directives: directivesText,
                cible,
                skipStyleOverride: attempt > 0,
                controleur: f.controleur || '',
                regionUtilisateur: f.regionConcernee || ''
            });
            const candidateText = cible === 'ALERTE' ? gen.description
                : cible === 'RISQUE' ? gen.risqueIdentifie
                    : cible === 'RECOMMANDATION' ? gen.recommandation
                        : `${gen.description}|${gen.risqueIdentifie}|${gen.recommandation}`;
            candidate = gen;
            if (normalizeText(candidateText) !== normalizeText(currentTargetText)) {
                styleIdx = tryStyle;
                break;
            }
        }

        // Si Mode Hybride Cloud actif, demander une reformulation générative guidée par les directives exactes
        if (isCloudModeReady() && !opts.forceLocal) {
            try {
                const cloudDirText = [String(opts.cloudDirective || '').trim(), directivesText].filter(Boolean).join(' ; ');
                const sys = [
                    'Tu es Agent Contrôleur IA (AC), Auditeur Interne & Contrôleur Permanent Senior de Barid Al-Maghrib (standards IIA / COSO / FRAP, niveau rédactionnel de très haut niveau).',
                    `Tâche : repenser, restructurer et élever radicalement la qualité rédactionnelle du périmètre « ${cible} » (itération n°${iteration}) afin de produire une version nouvelle, plus incisive, plus rigoureuse et nettement supérieure au texte actuel.`,
                    'INTERDICTION FORMELLE DE RÉPÉTITION : ne recopie et ne paraphrase JAMAIS les notes brutes du brouillon ni les formulations faibles du texte précédent. Transforme chaque fait brut en analyse professionnelle de contrôle permanent (fait objectivé, écart au référentiel, portée opérationnelle/financière, et plan d\'action SMART avec responsable, délai impératif et preuve documentaire attendue).',
                    `Niveau demandé : ${level}. Style : ${candidate._meta.styleLabel}.`,
                    cloudDirText ? `Directives & contexte métier à intégrer de façon fluide (sans copier-coller) : ${cloudDirText}.` : 'Renforce la précision métier, la clarté managériale et l\'impact Direction Générale.',
                    'RÈGLE ABSOLUE : ne génère JAMAIS avisResponsable. Réponds UNIQUEMENT en JSON valide (sans markdown) avec les clés pertinentes parmi : objet, description, niveauRisque, risqueIdentifie, recommandation.'
                ].join(' ');
                const usr = [
                    `Processus : ${primary.processus}. Centre : ${f.centreConcerne || candidate.centreConcerne}.`,
                    `Texte actuel à dépasser — Objet: ${f.objet || ''} | Constat: ${f.description || ''} | Risque: ${f.risqueIdentifie || ''} | Recommandation: ${f.recommandation || ''}`,
                    sourceSeed ? `Données factuelles sources (à transformer en rédaction d'audit senior, SANS répétition) : ${sourceSeed}` : ''
                ].join('\n');
                const cloudRes = await callCloudLLM(sys, usr);
                const parsed = parseJsonRobust(cloudRes.text);
                if (parsed) {
                    if (parsed.objet) candidate.objet = String(parsed.objet).trim();
                    if (parsed.description) candidate.description = String(parsed.description).trim();
                    if (parsed.risqueIdentifie) candidate.risqueIdentifie = String(parsed.risqueIdentifie).trim();
                    if (parsed.recommandation) candidate.recommandation = String(parsed.recommandation).trim();
                    if (['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE'].includes(parsed.niveauRisque)) candidate.niveauRisque = parsed.niveauRisque;
                    candidate._meta.moteur = `HYBRIDE_${cloudRes.provider}`;
                    candidate._meta.moteurLabel = `IA Générative Active (${cloudRes.provider} · ${cloudRes.model}) — Reformulation #${iteration}`;
                    candidate._meta.isOfflineMode = false;
                }
            } catch (err) {
                candidate._meta.fallbackReason = err && err.message ? err.message : 'Bascule Moteur Expert';
                candidate._meta.isOfflineMode = true;
            }
        }

        // Construire le patch strictement limité à la cible demandée (et JAMAIS avisResponsable)
        const patch = {};
        if (cible === 'ALERTE') {
            patch.description = candidate.description;
        } else if (cible === 'RISQUE') {
            patch.niveauRisque = candidate.niveauRisque;
            patch.risqueIdentifie = candidate.risqueIdentifie;
        } else if (cible === 'RECOMMANDATION') {
            patch.recommandation = candidate.recommandation;
        } else {
            patch.objet = candidate.objet;
            patch.description = candidate.description;
            patch.niveauRisque = candidate.niveauRisque;
            patch.risqueIdentifie = candidate.risqueIdentifie;
            patch.recommandation = candidate.recommandation;
        }
        patch._meta = Object.assign({}, candidate._meta, { cible, iteration });
        return patch;
    }

    // =========================================================================
    // 9 TER. ESPACE DE DIALOGUE INTERACTIF UTILISATEUR ↔ AGENT CONTRÔLEUR IA
    //        (« Proposer votre amélioration » — conversation continue avec AC)
    // =========================================================================

    async function dialoguerAmeliorationFiche(ficheActuelle, messageUtilisateur, options) {
        const msg = String(messageUtilisateur || '').trim();
        const opts = options || {};
        const f = Object.assign({}, ficheActuelle || {});
        let cible = detectTargetFromMessage(msg, opts.cible === 'AUTO' ? '' : opts.cible);
        if (opts.isFicheControle && cible === 'RISQUE') cible = 'ALERTE';
        const iteration = Math.max(1, Number(opts.iteration || 1));
        const activeProposals = Array.isArray(opts.activeProposals) ? opts.activeProposals.filter(Boolean) : [];
        const allProposalsText = Array.from(new Set(activeProposals.concat([msg]))).join(' ; ');
        const nMsg = normalizeText(msg);
        const primary = detectDomains(`${opts.brouillon || ''} ${f.objet || ''} ${f.description || ''}`)[0].domain;
        const contextText = `${opts.brouillon || ''}\n${f.objet || ''}\n${f.description || ''}\n${f.recommandation || ''}`;

        const modifications = [];
        let patch = null;
        let insertedSentence = '';
        const asksComplianceRate = /\btaux\s+(?:de\s+)?(?:conformite|non[-\s]?conformite|d[\s']?anomalie|d[\s']?erreur|de\s+respect|de\s+couverture)\b/.test(nMsg);

        // 0. MODE IA GÉNÉRATIVE CLOUD (GEMINI / OPENAI / GROQ) — RÉFLEXION COMPLÈTE TYPE ANTIGRAVITY / CHATGPT
        //    Lorsque une clé API Cloud est activée, le LLM réfléchit, restructure et intègre naturellement la proposition
        //    SANS JAMAIS faire de copier-coller mécanique !
        if (isCloudModeReady() && !opts.forceLocal) {
            try {
                const level = resolveWritingLevel(opts.niveauRedaction);
                const styleKey = opts.styleExpression && opts.styleExpression !== 'AUTO' ? opts.styleExpression : 'AUTO';
                const recentHist = Array.isArray(opts.history)
                    ? opts.history.slice(-6).map((h) => `${h.role === 'user' ? 'Contrôleur' : 'AC'}: ${h.text || h.content || ''}`).join('\n')
                    : '';

                const fcContextRule = opts.isFicheControle
                    ? 'CONTEXTE FICHE DE CONTRÔLE (FC) : les deux seuls champs éditables sont `description` (Constat) et `recommandation` (Recommandation). Ne renvoie JAMAIS `cibleAppliquee: "RISQUE"` ; pour toute demande liée au risque ou au constat, utilise `cibleAppliquee: "ALERTE"` et renseigne `description`. Si la cible demandée est `ALERTE`, renseigne OBLIGATOIREMENT `description` ; si elle est `RECOMMANDATION`, renseigne OBLIGATOIREMENT `recommandation` ; si elle est `TOUT`, renseigne OBLIGATOIREMENT `description` ET `recommandation`.'
                    : '';

                const sysPrompt = [
                    'Tu es Agent Contrôleur IA (AC), un expert senior de très haut niveau en Contrôle Permanent, Audit Interne et Gestion des Risques à Barid Al-Maghrib (Direction Contrôle Générale).',
                    'Tu réfléchis, raisonnes et dialogues avec la profondeur, la clarté et la finesse rédactionnelle de Gemini / Antigravity / ChatGPT.',
                    'RÈGLE D\'OR ANTI-COPIER-COLLER : NE FAIS JAMAIS de copier-coller littéral de la proposition de l\'utilisateur ni d\'ajout mécanique en fin de phrase ! Comprends son intention métier, repense et RESTRUCTURE harmonieusement le texte ciblé pour intégrer l\'idée de manière fluide, logique, professionnelle et institutionnelle.',
                    `Niveau rédactionnel souhaité : ${level}. Style demandé : ${styleKey}.`,
                    `Périmètre demandé par l'utilisateur : ${opts.cible === 'AUTO' ? `Auto (probablement ${cible})` : opts.cible}.`,
                    fcContextRule,
                    'RÈGLE ABSOLUE BARID AL-MAGHRIB : ne génère et ne modifie JAMAIS le champ avisResponsable (réservé au chef de centre).',
                    'Si l\'utilisateur demande un indicateur chiffré (ex : taux de conformité) et que les chiffres d\'échantillon existent dans le texte/brouillon, calcule-le exactement ; sinon intègre-le de façon élégante dans la structure de l\'alerte avec un marqueur clair [__ %] et propose-lui dans reponseAgent de te communiquer le chiffre exact.',
                    'Réponds UNIQUEMENT en JSON valide (sans texte hors JSON) avec cette structure exacte :',
                    '{"cibleAppliquee":"ALERTE|RECOMMANDATION|RISQUE|TOUT","objet":"(si modifié ou TOUT)","description":"(si ALERTE ou TOUT)","niveauRisque":"FAIBLE|MOYEN|ELEVE|CRITIQUE (si RISQUE ou TOUT)","risqueIdentifie":"(si RISQUE ou TOUT)","recommandation":"(si RECOMMANDATION ou TOUT)","reponseAgent":"Réponse conversationnelle intelligente, naturelle et structurée expliquant comment tu as intégré sa demande","modifications":["point précis 1","point précis 2"],"suggestionsSuivantes":["proposition 1","proposition 2","proposition 3"]}'
                ].filter(Boolean).join(' ');

                const usrPrompt = [
                    `Processus détecté : ${primary.processus} | Centre : ${f.centreConcerne || 'Non précisé'} | Région : ${f.regionConcernee || 'Non précisée'} | Date : ${f.dateAlerte || todayISO()}.`,
                    `État actuel de la fiche :`,
                    `- Objet : ${f.objet || '(vide)'}`,
                    `- Constat / Alerte (Description) : ${f.description || '(vide)'}`,
                    `- Niveau de risque : ${f.niveauRisque || '(vide)'}`,
                    `- Risque identifié : ${f.risqueIdentifie || '(vide)'}`,
                    `- Recommandation : ${f.recommandation || '(vide)'}`,
                    opts.brouillon ? `\nBrouillon source du contrôleur :\n${opts.brouillon}` : '',
                    activeProposals.length > 1 ? `\nAutres propositions validées à conserver dans la fiche : ${activeProposals.join(' ; ')}` : '',
                    recentHist ? `\nHistorique récent de notre conversation :\n${recentHist}` : '',
                    `\nNOUVELLE PROPOSITION DU CONTRÔLEUR À TRAITER (Itération #${iteration}) :\n"${msg}"`
                ].filter(Boolean).join('\n');

                const cloudRes = await callCloudLLM(sysPrompt, usrPrompt);
                const parsed = parseJsonRobust(cloudRes.text);
                if (parsed && typeof parsed === 'object') {
                    const explicitRequested = ['ALERTE', 'RECOMMANDATION', 'RISQUE', 'TOUT'].includes(opts.cible) ? opts.cible : '';
                    let parsedCible = String(parsed.cibleAppliquee || '').toUpperCase().trim();
                    if (parsedCible === 'CONSTAT') parsedCible = 'ALERTE';
                    let cloudCible = explicitRequested
                        || (['ALERTE', 'RECOMMANDATION', 'RISQUE', 'TOUT'].includes(parsedCible) ? parsedCible : cible);
                    if (opts.isFicheControle && cloudCible === 'RISQUE') cloudCible = 'ALERTE';

                    const validRisques = new Set(['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE']);
                    const cloudPatch = {};
                    const keepAlerte = cloudCible === 'ALERTE' || cloudCible === 'TOUT';
                    const keepRisque = cloudCible === 'RISQUE' || cloudCible === 'TOUT';
                    const keepReco = cloudCible === 'RECOMMANDATION' || cloudCible === 'TOUT';

                    const parsedDesc = parsed.description || parsed.constat || '';
                    const parsedReco = parsed.recommandation || '';

                    if (cloudCible === 'TOUT' && parsed.objet) cloudPatch.objet = String(parsed.objet).trim();
                    if (keepAlerte && parsedDesc) cloudPatch.description = String(parsedDesc).trim();
                    if (keepRisque && parsed.risqueIdentifie) cloudPatch.risqueIdentifie = String(parsed.risqueIdentifie).trim();
                    if (keepRisque && validRisques.has(parsed.niveauRisque)) cloudPatch.niveauRisque = parsed.niveauRisque;
                    if (keepReco && parsedReco) cloudPatch.recommandation = String(parsedReco).trim();
                    // Sécurité FC : si le LLM a rempli description ou recommandation malgré une cible AUTO ambiguë, ne pas perdre la mise à jour
                    if (opts.isFicheControle && !cloudPatch.description && !cloudPatch.recommandation) {
                        if (parsedDesc && cloudCible !== 'RECOMMANDATION') cloudPatch.description = String(parsedDesc).trim();
                        if (parsedReco && cloudCible !== 'ALERTE') cloudPatch.recommandation = String(parsedReco).trim();
                    }
                    // Si la fiche était vide au départ (génération depuis brouillon via dialogue), compléter date/centre/région via extracteur local
                    if (!f.description && opts.brouillon) {
                        const localSeed = redigerFicheLocaleDepuisBrouillon(opts.brouillon, opts);
                        if (!f.dateAlerte && localSeed.dateAlerte) cloudPatch.dateAlerte = localSeed.dateAlerte;
                        if (!f.regionConcernee && localSeed.regionConcernee) cloudPatch.regionConcernee = localSeed.regionConcernee;
                        if (!f.centreConcerne && localSeed.centreConcerne) cloudPatch.centreConcerne = localSeed.centreConcerne;
                        if (!f.etatAlerte && localSeed.etatAlerte) cloudPatch.etatAlerte = localSeed.etatAlerte;
                    }
                    delete cloudPatch.avisResponsable;

                    if (Object.keys(cloudPatch).length > 0) {
                        const cLabels = {
                            ALERTE: 'Alerte (Description)',
                            RECOMMANDATION: 'Recommandation SMART',
                            RISQUE: 'Risque & Criticité',
                            TOUT: 'Toute la fiche (Objet, Alerte, Risque, Recommandation)'
                        };
                        runtimeState.lastEngineUsed = `HYBRIDE_${cloudRes.provider}`;
                        cloudPatch._meta = {
                            moteur: `HYBRIDE_${cloudRes.provider}`,
                            moteurLabel: `IA Générative Active (${cloudRes.provider} · ${cloudRes.model})`,
                            cible: cloudCible,
                            iteration,
                            styleLabel: `Synthèse IA ${cloudRes.provider} (${cloudRes.model})`,
                            niveauRedaction: level,
                            isOfflineMode: false
                        };
                        return {
                            patch: cloudPatch,
                            cibleDetectee: cloudCible,
                            cibleLabel: cLabels[cloudCible] || 'Toute la fiche',
                            reponseAgent: parsed.reponseAgent ? String(parsed.reponseAgent).trim() : `J'ai restructuré et enrichi **${cLabels[cloudCible]}** en intégrant votre proposition de manière fluide.`,
                            modifications: Array.isArray(parsed.modifications) && parsed.modifications.length
                                ? parsed.modifications.map((x) => String(x))
                                : [`Restructuration intelligente par ${cloudRes.provider} (${cloudRes.model}) sur ${cLabels[cloudCible]}`],
                            suggestionsSuivantes: Array.isArray(parsed.suggestionsSuivantes) && parsed.suggestionsSuivantes.length
                                ? parsed.suggestionsSuivantes.slice(0, 3).map((x) => String(x))
                                : ['Rendre le ton plus ferme (Direction)', 'Préciser les preuves de clôture', 'Passer en format normé Audit / FRAP'],
                            _meta: cloudPatch._meta
                        };
                    }
                }
            } catch (cloudErr) {
                modifications.push(`⚠️ Bascule temporaire Moteur Expert local (${cloudErr && cloudErr.message ? cloudErr.message : 'Cloud indisponible'})`);
            }
        }

        // 1. Détection éventuelle d'une demande explicite de changement de niveau de risque
        let forcedRiskLevel = '';
        if (/\b(risque|criticite|niveau)\b.*\bcritique\b|\bpasser?\s+(?:le\s+risque\s+)?(?:a|en)\s+critique\b/.test(nMsg)) {
            forcedRiskLevel = 'CRITIQUE';
        } else if (/\b(risque|criticite|niveau)\b.*\beleve\b|\bpasser?\s+(?:le\s+risque\s+)?(?:a|en)\s+eleve\b/.test(nMsg)) {
            forcedRiskLevel = 'ELEVE';
        } else if (/\b(risque|criticite|niveau)\b.*\bmoyen\b|\bpasser?\s+(?:le\s+risque\s+)?(?:a|en)\s+moyen\b/.test(nMsg)) {
            forcedRiskLevel = 'MOYEN';
        } else if (/\b(risque|criticite|niveau)\b.*\bfaible\b|\bpasser?\s+(?:le\s+risque\s+)?(?:a|en)\s+faible\b/.test(nMsg)) {
            forcedRiskLevel = 'FAIBLE';
        }

        // 2. Détection éventuelle d'une commande de remplacement direct : remplace "A" par "B"
        const replaceMatch = msg.match(/remplace[rz]?\s+[«"']?([^»"']+?)[»"']?\s+par\s+[«"']?([^»"']+?)[»"']?$/i);
        if (replaceMatch && (f.description || f.recommandation || f.risqueIdentifie || f.objet)) {
            const fromStr = replaceMatch[1].trim();
            const toStr = replaceMatch[2].trim();
            const rx = new RegExp(fromStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
            patch = {};
            const targetKeys = cible === 'ALERTE' ? ['description', 'objet']
                : cible === 'RISQUE' ? ['risqueIdentifie']
                    : cible === 'RECOMMANDATION' ? ['recommandation']
                        : ['objet', 'description', 'risqueIdentifie', 'recommandation'];
            let replacedCount = 0;
            targetKeys.forEach((k) => {
                if (f[k] && rx.test(f[k])) {
                    patch[k] = f[k].replace(rx, toStr);
                    replacedCount++;
                }
            });
            if (replacedCount > 0) {
                modifications.push(`Remplacement exact appliqué : « ${fromStr} » → « ${toStr} » (${replacedCount} champ(s))`);
                patch._meta = {
                    moteur: 'MOTEUR_EXPERT_BARID',
                    moteurLabel: 'Dialogue Agent Contrôleur IA',
                    cible,
                    iteration,
                    styleLabel: 'Modification ciblée',
                    niveauRedaction: resolveWritingLevel(opts.niveauRedaction)
                };
            } else {
                patch = null;
            }
        }

        const hasFicheContent = Boolean((f.objet || '').trim() || (f.description || '').trim() || (f.recommandation || '').trim() || (f.risqueIdentifie || '').trim());
        const hasBrouillon = Boolean(String(opts.brouillon || '').trim());
        const asksStyleOrRewrite = /\b(style|format|frap|puces|paragraphe|fluide|sans puces|concis|court|developpe|approfondi|formel|ferme|chronologique|3 phases|reformul|reecri|raccourci|plus court|plus long)\b/.test(nMsg);
        const asksAddOrIntegrate = asksComplianceRate || /\b(ajoute|ajouter|integre|integrer|insere|inserer|precise|preciser|mentionne|mentionner|indique|indiquer|mets|mettre|inclure|inclus)\b/.test(nMsg);

        if (!patch) {
            if (!hasFicheContent && hasBrouillon) {
                // Cas où l'utilisateur a choisi un exemple ou écrit un brouillon et valide une proposition AVANT de générer
                const generated = await genererFicheDepuisBrouillon(opts.brouillon, {
                    controleur: opts.controleur || f.controleur || '',
                    regionUtilisateur: opts.regionUtilisateur || f.regionConcernee || '',
                    niveauRedaction: opts.niveauRedaction,
                    styleExpression: opts.styleExpression,
                    directives: allProposalsText
                });
                patch = Object.assign({}, generated);
                delete patch.avisResponsable;
                modifications.push('Fiche complète générée depuis votre brouillon / exemple avec intégration de votre proposition');
            } else if (hasFicheContent && asksAddOrIntegrate && !asksStyleOrRewrite && !forcedRiskLevel) {
                // Cas clé : l'utilisateur a saisi manuellement ou généré une fiche et demande d'intégrer/ajouter un élément précis
                // -> On PRÉSERVE 100 % du texte actuel et on intègre proprement la formulation métier dans le champ cible !
                const updated = appliquerDirectivesSurChamps(f, msg, primary, cible);
                patch = {};
                const checkKeys = cible === 'ALERTE' ? ['description']
                    : cible === 'RISQUE' ? ['risqueIdentifie']
                        : cible === 'RECOMMANDATION' ? ['recommandation']
                            : ['description', 'risqueIdentifie', 'recommandation'];
                checkKeys.forEach((k) => {
                    if (updated[k] && updated[k] !== f[k]) {
                        patch[k] = updated[k];
                    }
                });
                // Si une ligne d'indicateur de conformité existait déjà avec [__ %] et que l'utilisateur fournit maintenant un chiffre, on la met à jour proprement !
                if (asksComplianceRate) {
                    const newSentence = buildComplianceRateSentence(msg, contextText, f.niveauRisque);
                    insertedSentence = newSentence;
                    const destKey = cible === 'RISQUE' ? 'risqueIdentifie' : cible === 'RECOMMANDATION' ? 'recommandation' : 'description';
                    const baseField = String(f[destKey] || '').trim();
                    if (/Indicateur de conformit[eé]/i.test(baseField)) {
                        patch[destKey] = baseField.replace(/Indicateur de conformit[eé][^\n]*/i, newSentence);
                    } else if (!patch[destKey]) {
                        patch[destKey] = baseField ? `${baseField}\n${newSentence}` : newSentence;
                    }
                } else if (!Object.keys(patch).length) {
                    // Fallback garanti : formuler proprement la proposition et l'intégrer dans le champ ciblé
                    const destField = cible === 'RISQUE' ? 'RISQUE' : cible === 'RECOMMANDATION' ? 'RECOMMANDATION' : 'ALERTE';
                    const destKey = destField === 'RISQUE' ? 'risqueIdentifie' : destField === 'RECOMMANDATION' ? 'recommandation' : 'description';
                    const formulated = formulateCustomClause(msg, destField, primary, contextText, f.niveauRisque);
                    if (formulated) {
                        insertedSentence = formulated;
                        const prevVal = String(f[destKey] || '').trim();
                        patch[destKey] = prevVal ? `${prevVal}\n${formulated}` : formulated;
                    }
                }
                patch._meta = {
                    moteur: 'MOTEUR_EXPERT_BARID',
                    moteurLabel: 'Dialogue Agent Contrôleur IA',
                    cible,
                    iteration,
                    styleLabel: 'Enrichissement ciblé (texte existant préservé)',
                    niveauRedaction: resolveWritingLevel(opts.niveauRedaction)
                };
                if (asksComplianceRate) {
                    modifications.push('Indicateur « Taux de conformité » intégré directement dans le champ ciblé');
                } else {
                    modifications.push('Proposition intégrée directement en conservant votre saisie existante');
                }
            } else {
                // Reformulation complète ou stylistique du périmètre ciblé en conservant TOUTES les propositions validées actives
                patch = await reformulerChampOuFiche(f, {
                    cible,
                    brouillon: opts.brouillon || '',
                    niveauRedaction: opts.niveauRedaction,
                    styleExpression: opts.styleExpression,
                    directives: allProposalsText,
                    iteration
                });
                const meta = patch._meta || {};
                if (meta.styleLabel) modifications.push(`Style rédactionnel : ${meta.styleLabel}`);
                if (meta.niveauRedaction) modifications.push(`Niveau de rédaction : ${meta.niveauRedaction}`);
            }
        }

        // 5. Appliquer le niveau de risque explicitement demandé par l'utilisateur le cas échéant
        if (forcedRiskLevel) {
            patch.niveauRisque = forcedRiskLevel;
            modifications.push(`Niveau de criticité ajusté à : ${forcedRiskLevel}`);
        }

        // Règle absolue : JAMAIS d'avis chef de centre
        delete patch.avisResponsable;

        const cibleLabels = {
            ALERTE: 'Alerte (Description)',
            RECOMMANDATION: 'Recommandation SMART',
            RISQUE: 'Risque & Criticité',
            TOUT: 'Toute la fiche (Objet, Alerte, Risque, Recommandation)'
        };
        const cibleLabel = cibleLabels[cible] || 'Toute la fiche';
        modifications.unshift(`Périmètre mis à jour : ${cibleLabel}`);

        const hasPercentPlaceholder = Object.values(patch).some((v) => typeof v === 'string' && v.includes('[__ %]'));
        const reponseAgent = [
            `Bien reçu ! J'ai appliqué votre proposition sur **${cibleLabel}** (Version #${iteration}) et je la garde mémorisée pour vos prochaines générations / reformulations.`,
            insertedSentence ? `Texte intégré : « ${insertedSentence} ».` : '',
            hasPercentPlaceholder ? 'Astuce : si vous souhaitez que je calcule le pourcentage exact, écrivez par exemple « taux de conformité 72% » ou « 3 dossiers non conformes sur 15 contrôlés » puis cliquez sur Valider.' : '',
            'Vérifiez le résultat directement dans la fiche ci-dessous.'
        ].filter(Boolean).join(' ');

        const suggestionsSuivantes = asksComplianceRate && hasPercentPlaceholder
            ? ['Taux de conformité 75% dans l\'alerte', '3 dossiers non conformes sur 12 contrôlés', 'Passer en format normé Audit / FRAP']
            : cible === 'RECOMMANDATION'
                ? ['Durcir le délai à 24h / 48h', 'Préciser les preuves de clôture', 'Passer en plan en 3 phases']
                : cible === 'RISQUE'
                    ? ['Signaler un risque de fraude', 'Mettre en avant l\'impact financier', 'Format normé Audit / FRAP']
                    : ['Intégrer le taux de conformité dans l\'alerte', 'Rendre le ton plus ferme et directionnel', 'Structurer en puces / points clés'];

        return {
            patch,
            cibleDetectee: cible,
            cibleLabel,
            reponseAgent,
            modifications,
            suggestionsSuivantes,
            _meta: Object.assign({}, patch._meta || {}, { isOfflineMode: true })
        };
    }

    // =========================================================================
    // 10. CONNECTEUR IA CLOUD HYBRIDE (GEMINI / OPENAI / GROQ) + BASCULE AUTO
    // =========================================================================

    function parseJsonRobust(rawText) {
        const cleaned = String(rawText || '').trim();
        if (!cleaned) return null;
        const noFence = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        try {
            return JSON.parse(noFence);
        } catch (e) {
            const first = noFence.indexOf('{');
            const last = noFence.lastIndexOf('}');
            if (first !== -1 && last > first) {
                try { return JSON.parse(noFence.slice(first, last + 1)); } catch (e2) {}
            }
            return null;
        }
    }

    async function fetchWithTimeout(url, fetchOpts, timeoutMs, label) {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        try {
            return await fetch(url, Object.assign({}, fetchOpts, {
                signal: controller ? controller.signal : undefined
            }));
        } catch (err) {
            if (err && err.name === 'AbortError') {
                throw new Error(`Délai dépassé (${Math.round(timeoutMs / 1000)}s) sur ${label}`);
            }
            throw err;
        } finally {
            if (timer) clearTimeout(timer);
        }
    }

    async function callCloudLLM(promptSystem, promptUser, overrideConfig) {
        const cfg = Object.assign({}, runtimeState.hybridConfig, overrideConfig || {});
        const apiKey = String(cfg.apiKey || '').trim();
        if (!apiKey) throw new Error('Clé API Cloud non renseignée');

        const provider = String(cfg.provider || 'GEMINI').toUpperCase();
        const temp = Number(cfg.temperature ?? 0.35);
        const isQuickTest = Boolean(cfg._isTest);
        const reqTimeout = isQuickTest ? 8000 : 12000;

        if (provider === 'OPENAI' || provider === 'GROQ') {
            const isGroq = provider === 'GROQ';
            const endpoint = isGroq
                ? 'https://api.groq.com/openai/v1/chat/completions'
                : 'https://api.openai.com/v1/chat/completions';
            const model = cfg.model || (isGroq ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini');
            const res = await fetchWithTimeout(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
                body: JSON.stringify({
                    model,
                    temperature: temp,
                    max_tokens: isQuickTest ? 128 : 950,
                    response_format: { type: 'json_object' },
                    messages: [
                        { role: 'system', content: promptSystem },
                        { role: 'user', content: promptUser }
                    ]
                })
            }, reqTimeout, `${provider} (${model})`);
            if (!res.ok) {
                const errHint = res.status === 401 ? 'Clé API invalide ou expirée' : res.status === 429 ? 'Quota temporairement atteint' : `HTTP ${res.status}`;
                throw new Error(`${provider} ${errHint}`);
            }
            const data = await res.json();
            const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
            if (!content) throw new Error(`Réponse ${provider} vide`);
            return { provider, model, text: content };
        }

        // GOOGLE GEMINI — compatible clés AQ. et AIza... (en-tête officiel x-goog-api-key)
        // Cache session du modèle rapide déjà validé pour éliminer tout délai de redécouverte
        const requestedModel = (!overrideConfig && runtimeState.resolvedGeminiModel)
            ? normalizeGeminiModelName(runtimeState.resolvedGeminiModel, 'gemini-2.5-flash-lite')
            : normalizeGeminiModelName(cfg.model, 'gemini-2.5-flash-lite');
        const triedModels = new Set();
        const errorLog = [];

        const tryGeminiModel = async (modelName, disableThinking = true) => {
            const cleanModel = normalizeGeminiModelName(modelName, '');
            if (!cleanModel || triedModels.has(cleanModel + (disableThinking ? ':fast' : ':std'))) return null;
            triedModels.add(cleanModel + (disableThinking ? ':fast' : ':std'));

            const isGen3Or4 = /^gemini-(?:3|4)/i.test(cleanModel);
            const isThinkingCapable = /^gemini-(?:2\.5|3|4)/i.test(cleanModel) && /flash/i.test(cleanModel);
            const genConfig = {
                responseMimeType: 'application/json',
                maxOutputTokens: isQuickTest ? 128 : 950
            };
            if (!isGen3Or4) genConfig.temperature = temp;
            if (disableThinking && isThinkingCapable) {
                genConfig.thinkingConfig = { thinkingBudget: 0 };
            }

            const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`;
            let res;
            try {
                res = await fetchWithTimeout(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-goog-api-key': apiKey
                    },
                    body: JSON.stringify({
                        systemInstruction: { parts: [{ text: promptSystem }] },
                        contents: [{ role: 'user', parts: [{ text: promptUser }] }],
                        generationConfig: genConfig
                    })
                }, reqTimeout, `Gemini (${cleanModel})`);
            } catch (netErr) {
                errorLog.push(`${cleanModel}: ${netErr && netErr.message ? netErr.message : 'Erreur réseau'}`);
                return null;
            }

            if (res.status === 401 || res.status === 403) {
                let detail = '';
                try { const eb = await res.json(); detail = eb && eb.error && eb.error.message ? ` — ${eb.error.message}` : ''; } catch (e) {}
                throw new Error(`Clé API Gemini refusée (HTTP ${res.status}${detail})`);
            }
            if (res.status === 400 && disableThinking && isThinkingCapable) {
                return tryGeminiModel(cleanModel, false);
            }
            if (!res.ok) {
                let detail = '';
                try { const eb = await res.json(); detail = eb && eb.error && eb.error.message ? ` (${eb.error.message})` : ''; } catch (e) {}
                errorLog.push(`${cleanModel}: HTTP ${res.status}${detail}`);
                return null;
            }
            const data = await res.json();
            const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
            const textParts = parts.filter((p) => p && typeof p.text === 'string' && !p.thought).map((p) => p.text);
            const content = (textParts.length ? textParts : parts.map((p) => (p && p.text) || '')).join('').trim();
            if (!content) {
                errorLog.push(`${cleanModel}: réponse vide`);
                return null;
            }
            runtimeState.resolvedGeminiModel = cleanModel;
            try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(RESOLVED_MODEL_KEY, cleanModel); } catch (e) {}
            return { provider: 'GEMINI', model: cleanModel, text: content };
        };

        // 1. Essayer immédiatement le modèle configuré/caché (1 seul appel rapide)
        const firstTry = await tryGeminiModel(requestedModel, true);
        if (firstTry) return firstTry;

        // 2. Si le modèle demandé échoue, découvrir rapidement les modèles actifs via GET /v1beta/models
        const fallbackList = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash'];
        try {
            const listRes = await fetchWithTimeout('https://generativelanguage.googleapis.com/v1beta/models', {
                method: 'GET',
                headers: { 'x-goog-api-key': apiKey }
            }, 4500, 'liste des modèles Gemini');
            if (listRes.ok) {
                const listData = await listRes.json();
                const liveModels = ((listData && listData.models) || [])
                    .filter((m) => m && Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
                    .map((m) => String(m.name || '').replace(/^models\//, ''))
                    .filter((n) => /^gemini-/i.test(n) && !/(embedding|tts|image|live|transcribe|robotics|computer-use)/i.test(n));
                liveModels.sort((a, b) => {
                    const score = (x) => (/flash-lite/i.test(x) ? 18 : /2\.5-flash|2\.0-flash/i.test(x) ? 14 : /flash/i.test(x) ? 10 : 0);
                    return score(b) - score(a);
                });
                liveModels.slice(0, 3).forEach((m) => {
                    if (!fallbackList.includes(m)) fallbackList.unshift(m);
                });
            } else if (listRes.status === 401 || listRes.status === 403) {
                let detail = '';
                try { const eb = await listRes.json(); detail = eb && eb.error && eb.error.message ? ` — ${eb.error.message}` : ''; } catch (e) {}
                throw new Error(`Clé API Gemini refusée (HTTP ${listRes.status}${detail})`);
            }
        } catch (discErr) {
            if (discErr && /refusée/i.test(discErr.message)) throw discErr;
        }

        // 3. Essayer jusqu'à 2 modèles de secours distincts (rapide)
        let triesLeft = 2;
        for (let i = 0; i < fallbackList.length && triesLeft > 0; i++) {
            if (triedModels.has(fallbackList[i] + ':fast')) continue;
            triesLeft--;
            const okRes = await tryGeminiModel(fallbackList[i], true);
            if (okRes) return okRes;
        }

        throw new Error(errorLog.length ? errorLog.slice(0, 2).join(' | ') : 'Service Gemini indisponible');
    }

    async function genererFicheDepuisBrouillon(brouillonText, options) {
        const opts = options || {};
        const baseExpert = redigerFicheLocaleDepuisBrouillon(brouillonText, opts);
        runtimeState.lastEngineUsed = 'MOTEUR_EXPERT_BARID';

        if (!isCloudModeReady() || opts.forceLocal) {
            baseExpert._meta.isOfflineMode = true;
            return baseExpert;
        }

        const level = baseExpert._meta.niveauRedaction;
        const directivesText = [String(opts.cloudDirective || '').trim(), String(opts.directives || '').trim()].filter(Boolean).join(' ; ');
        const levelDirective = level === 'SYNTHETIQUE'
            ? 'Niveau SYNTHÉTIQUE EXÉCUTIF (2 à 3 phrases denses, précises et percutantes par champ).'
            : level === 'APPROFONDI'
                ? 'Niveau APPROFONDI EXPERT DIRECTION (analyse causale approfondie, référence aux contrôles internes, plan d\'action structuré court et moyen terme).'
                : 'Niveau STANDARD AUDIT SENIOR (rédaction fluide, chiffrée, analytique et directement exploitable en comité de direction).';

        try {
            const systemPrompt = [
                'Tu es Agent Contrôleur IA (AC), Auditeur Senior / Contrôleur Permanent de très haut niveau à Barid Al-Maghrib (Direction Contrôle Générale — Division Contrôle Permanent).',
                'EXIGENCE DE QUALITÉ SUPRÊME : rédige avec le niveau d\'intelligence, de clarté et de rigueur d\'un rapport d\'audit IIA / COSO / FRAP (niveau Gemini / ChatGPT expert).',
                'INTERDICTION FORMELLE DE RÉPÉTITION : ne recopie JAMAIS mot à mot et ne paraphrase pas servilement les notes brutes ou la dictée du contrôleur. Tu dois ANALYSER, RESTRUCTURER et ÉLEVER les faits terrain en un constat d\'audit professionnel (constatation factuelle chiffrée + écart au référentiel + cause probable + enjeu/impact opérationnel ou financier).',
                'POUR LA RECOMMANDATION : rédige un véritable plan d\'action SMART de niveau Direction (mesure corrective immédiate + verrouillage préventif durable + pilote responsable + preuve probante de régularisation attendue + délai cible précis), sans jamais répéter le constat.',
                'LANGUES : le brouillon peut être en français, darija marocaine (arabe ou latin), arabe ou mélange ; comprends tout fidèlement et rédige intégralement en français institutionnel soutenu.',
                levelDirective,
                `Style & format demandés : ${baseExpert._meta.styleLabel}.`,
                directivesText ? `CONSIGNES MÉTIER SPÉCIFIQUES À INTÉGRER HARMONIEUSEMENT : ${directivesText}.` : '',
                opts.isFicheControle ? 'EXTRACTION CHIFFRÉE FC OBLIGATOIRE : si le brouillon ou la dictée (français, darija ou arabe, même en toutes lettres ou avec erreurs vocales comme "chaos" pour KO) mentionne des chiffres de contrôle, extrais-les exactement dans les clés entières population, echantillon, nombreOk, nombreKo (ou null si non mentionné).' : '',
                'RÈGLE ABSOLUE : ne génère JAMAIS le champ avisResponsable (strictement réservé au chef de centre).',
                opts.isFicheControle
                    ? 'Réponds UNIQUEMENT en JSON valide avec les clés : objet, description, niveauRisque (FAIBLE|MOYEN|ELEVE|CRITIQUE), risqueIdentifie, recommandation, etatAlerte (NON_CLOTUREE|EN_COURS|CLOTUREE), population (entier ou null), echantillon (entier ou null), nombreOk (entier ou null), nombreKo (entier ou null).'
                    : 'Réponds UNIQUEMENT en JSON valide avec les clés : objet, description, niveauRisque (FAIBLE|MOYEN|ELEVE|CRITIQUE), risqueIdentifie, recommandation, etatAlerte (NON_CLOTUREE|EN_COURS|CLOTUREE).'
            ].filter(Boolean).join(' ');

            const userPrompt = [
                `Processus : ${opts.processusForce || baseExpert._meta.processus}. Date : ${baseExpert.dateAlerte}. Région : ${baseExpert.regionConcernee || 'Non précisée'}. Centre : ${baseExpert.centreConcerne || 'Non précisé'}.`,
                'Notes brutes / dictée terrain du contrôleur (à transformer en analyse d\'audit de haut niveau, SANS les répéter textuellement) :',
                brouillonText
            ].join('\n');

            const cloudRes = await callCloudLLM(systemPrompt, userPrompt);
            const parsed = parseJsonRobust(cloudRes.text);
            if (!parsed) throw new Error('JSON IA invalide');

            const validEtats = new Set(['NON_CLOTUREE', 'EN_COURS', 'CLOTUREE']);
            const validRisques = new Set(['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE']);
            const parseOptInt = (v) => {
                if (v === null || v === undefined || v === '') return null;
                const n = parseInt(String(v).replace(/[^\d-]/g, ''), 10);
                return (!isNaN(n) && n >= 0) ? n : null;
            };
            const fcMetrics = opts.isFicheControle ? {
                population: parseOptInt(parsed.population),
                echantillon: parseOptInt(parsed.echantillon),
                nombreOk: parseOptInt(parsed.nombreOk),
                nombreKo: parseOptInt(parsed.nombreKo)
            } : null;

            const merged = Object.assign({}, baseExpert, {
                objet: parsed.objet ? String(parsed.objet).trim() : baseExpert.objet,
                description: parsed.description ? String(parsed.description).trim() : baseExpert.description,
                niveauRisque: validRisques.has(parsed.niveauRisque) ? parsed.niveauRisque : baseExpert.niveauRisque,
                risqueIdentifie: parsed.risqueIdentifie ? String(parsed.risqueIdentifie).trim() : baseExpert.risqueIdentifie,
                recommandation: parsed.recommandation ? String(parsed.recommandation).trim() : baseExpert.recommandation,
                etatAlerte: validEtats.has(parsed.etatAlerte) ? parsed.etatAlerte : baseExpert.etatAlerte,
                avisResponsable: '',
                fcMetrics,
                _meta: Object.assign({}, baseExpert._meta, {
                    moteur: `HYBRIDE_${cloudRes.provider}`,
                    moteurLabel: `IA Générative Active (${cloudRes.provider} · ${cloudRes.model}) + Référentiel Barid`,
                    isOfflineMode: false
                })
            });
            runtimeState.lastEngineUsed = merged._meta.moteur;
            return merged;
        } catch (err) {
            baseExpert._meta.fallbackReason = err && err.message ? err.message : 'Service Cloud indisponible';
            baseExpert._meta.moteurLabel = 'Moteur Expert Barid Al-Maghrib (Bascule auto)';
            baseExpert._meta.isOfflineMode = true;
            return baseExpert;
        }
    }

    async function testCloudConnection(testCfg) {
        try {
            const res = await callCloudLLM(
                'Réponds uniquement en JSON: {"ok": true}',
                'Ping',
                Object.assign({}, testCfg || {}, { _isTest: true })
            );
            return { success: true, provider: res.provider, model: res.model, message: `Connexion validée avec succès (${res.provider} · ${res.model}).` };
        } catch (err) {
            return { success: false, message: `Échec du test Cloud (${err && err.message ? err.message : 'Erreur réseau'}). Le Moteur Expert Barid intégré reste opérationnel.` };
        }
    }

    // =========================================================================
    // 11. TÂCHE 4 — CONTRÔLE QUALITÉ & RELECTEUR IA (AVIS TOUJOURS FACULTATIF)
    // =========================================================================

    function controlerQualiteFiche(fiche, historiqueBdd) {
        const f = fiche || {};
        const anomalies = [];
        let penalite = 0;

        const addIssue = (gravite, champ, titre, detail, autoFix) => {
            anomalies.push({ gravite, champ, titre, detail, autoFix: autoFix || null });
            penalite += gravite === 'CRITIQUE' ? 22 : gravite === 'AVERTISSEMENT' ? 12 : 4;
        };

        if (!f.dateAlerte) {
            addIssue('CRITIQUE', 'dateAlerte', 'Date manquante', "La date de l'alerte n'est pas renseignée.", { dateAlerte: todayISO() });
        }
        if (!f.regionConcernee) {
            addIssue('CRITIQUE', 'regionConcernee', 'Région non sélectionnée', 'Sélectionnez la Direction Régionale concernée.', null);
        }
        if (!f.centreConcerne) {
            addIssue('CRITIQUE', 'centreConcerne', 'Centre non renseigné', 'Précisez le centre concerné parmi le référentiel des 140 entités.', null);
        }
        if (f.regionConcernee && f.centreConcerne && CENTRES_PAR_REGION[f.regionConcernee]) {
            if (!CENTRES_PAR_REGION[f.regionConcernee].includes(f.centreConcerne)) {
                addIssue('AVERTISSEMENT', 'centreConcerne', 'Incohérence Région / Centre', `Le centre « ${f.centreConcerne} » ne figure pas dans la région ${f.regionConcernee}.`, null);
            }
        }
        if (!f.etatAlerte) {
            addIssue('CRITIQUE', 'etatAlerte', "État de l'alerte manquant", "Indiquez l'état (Non clôturée, En cours ou Clôturée).", { etatAlerte: 'NON_CLOTUREE' });
        }

        if (String(f.objet || '').trim().length < 12) {
            addIssue('CRITIQUE', 'objet', 'Objet trop court ou absent', "L'objet doit synthétiser clairement la nature de l'anomalie (au moins 12 caractères).", null);
        }
        if (String(f.description || '').trim().length < 35) {
            addIssue('AVERTISSEMENT', 'description', 'Constat trop succinct', 'Enrichissez la description avec les faits précis (lieu, date, montants ou volumes constatés).', null);
        }

        const qualif = qualifierRisque(f);
        const order = { FAIBLE: 1, MOYEN: 2, ELEVE: 3, CRITIQUE: 4 };
        if (!f.niveauRisque) {
            addIssue('CRITIQUE', 'niveauRisque', 'Niveau de risque non renseigné', `AC recommande le niveau « ${qualif.niveauRisque} » au vu du constat.`, {
                niveauRisque: qualif.niveauRisque,
                risqueIdentifie: f.risqueIdentifie || qualif.risqueIdentifie
            });
        } else if (order[qualif.niveauRisque] - (order[f.niveauRisque] || 0) >= 2) {
            addIssue(
                'CRITIQUE',
                'niveauRisque',
                `Risque potentiellement sous-évalué (${f.niveauRisque} vs ${qualif.niveauRisque} conseillé)`,
                `Les éléments factuels détectés (${qualif.facteurs.join(' ; ') || qualif.domaineLabel}) correspondent à un risque ${qualif.niveauRisque}.`,
                { niveauRisque: qualif.niveauRisque, risqueIdentifie: f.risqueIdentifie || qualif.risqueIdentifie }
            );
        }

        if (String(f.risqueIdentifie || '').trim().length < 20) {
            addIssue('AVERTISSEMENT', 'risqueIdentifie', 'Paragraphe Risque identifié incomplet', "Précisez l'impact (financier, opérationnel, conformité ou sécurité).", {
                risqueIdentifie: qualif.risqueIdentifie
            });
        }

        const recoTxt = String(f.recommandation || '').trim();
        if (recoTxt.length < 25) {
            const smart = genererRecommandationSMART(f);
            addIssue('CRITIQUE', 'recommandation', 'Recommandation manquante ou trop vague', 'Une recommandation SMART (action + responsable + délai) est attendue.', {
                recommandation: smart.recommandation
            });
        } else if (!/\b(\d+\s*(h|heure|heures|j|jour|jours|semaine|semaines|mois)|immediat|immediatement|sous\s+\d+|24h|48h|72h)\b/i.test(normalizeText(recoTxt))) {
            const delai = qualif.delaiRecommande;
            addIssue('AVERTISSEMENT', 'recommandation', 'Délai de suivi non précisé dans la recommandation', `Ajoutez une échéance explicite de suivi (ex. 2e contrôle sous ${delai}).`, {
                recommandation: `${ensureSentenceEnd(recoTxt)} Programmer un contrôle de suivi (2e contrôle) sous ${delai}.`
            });
        }

        // L'avis responsable est strictement facultatif (réservé au chef de centre).
        // On vérifie uniquement une contradiction explicite si le chef de centre a déjà saisi un avis indiquant "en cours".
        const avisNorm = normalizeText(f.avisResponsable || '');
        if (f.etatAlerte === 'CLOTUREE' && avisNorm && /\b(en cours|non regularise|en attente|non traite)\b/.test(avisNorm)) {
            addIssue('CRITIQUE', 'etatAlerte', 'Contradiction entre État « Clôturée » et Avis du chef de centre', "L'avis du chef de centre mentionne une action encore en cours : le statut « En cours » ou « Non clôturée » est plus cohérent.", {
                etatAlerte: 'EN_COURS'
            });
        }

        const dupInfo = Array.isArray(historiqueBdd) && historiqueBdd.length > 0
            ? detecterDoublonsEtRecurrences(f, historiqueBdd)
            : { doublons: [], recurrences: null };

        if (dupInfo.doublons.length > 0) {
            const d0 = dupInfo.doublons[0];
            addIssue('AVERTISSEMENT', 'objet', `Doublon potentiel multi-années détecté (${dupInfo.doublons.length})`, `Alerte quasi identique trouvée en BDD sur ce centre (${d0.reference || formatDateFR(d0.dateAlerte)} — ${d0.similarite} % de similarité, ${d0.ancienneteLabel}).`, null);
        }

        const score = Math.max(0, Math.min(100, 100 - penalite));
        const hasCritical = anomalies.some((a) => a.gravite === 'CRITIQUE');
        const niveau = hasCritical ? 'BLOQUANT' : score >= 85 ? 'EXCELLENT' : score >= 65 ? 'BON' : 'A_AMELIORER';

        return {
            score,
            niveau,
            pretPourDiffusion: !hasCritical && score >= 70,
            anomalies,
            recommandationRisque: qualif,
            doublonsEtRecurrences: dupInfo
        };
    }

    // =========================================================================
    // 12. TÂCHE 5 — DÉTECTION DOUBLONS & RÉCURRENCES MULTI-ANNÉES (TOUTE LA BDD)
    // =========================================================================

    function jaccardSimilarity(textA, textB) {
        const setA = new Set(tokenize(textA));
        const setB = new Set(tokenize(textB));
        if (setA.size === 0 || setB.size === 0) return 0;
        let inter = 0;
        setA.forEach((t) => { if (setB.has(t)) inter++; });
        const union = setA.size + setB.size - inter;
        const jaccard = union > 0 ? inter / union : 0;
        const minSize = Math.min(setA.size, setB.size);
        const overlap = minSize >= 4 ? (inter / minSize) : 0;
        return Math.max(jaccard, overlap * 0.85);
    }

    function daysBetweenISO(d1, d2) {
        if (!d1 || !d2) return 0;
        const t1 = Date.parse(d1);
        const t2 = Date.parse(d2);
        if (Number.isNaN(t1) || Number.isNaN(t2)) return 0;
        return Math.abs(Math.round((t1 - t2) / 86400000));
    }

    function formatAnciennete(deltaJours, dateIso) {
        const annee = dateIso && /^\d{4}/.test(dateIso) ? dateIso.slice(0, 4) : '';
        if (deltaJours === 0) return 'même date';
        if (deltaJours < 30) return `il y a ${deltaJours} jour(s)`;
        if (deltaJours < 365) return `il y a ${Math.round(deltaJours / 30)} mois (${annee})`;
        const ans = Math.floor(deltaJours / 365);
        const resteMois = Math.round((deltaJours % 365) / 30);
        return `il y a ${ans} an(s)${resteMois > 0 ? ` et ${resteMois} mois` : ''} (${annee})`;
    }

    function detecterDoublonsEtRecurrences(fiche, historiqueBdd) {
        const list = Array.isArray(historiqueBdd) ? historiqueBdd : [];
        const f = fiche || {};
        const targetCentre = normalizeText(f.centreConcerne || f.centre || '');
        const targetText = `${f.objet || ''} ${f.description || ''}`;
        const targetDomain = detectDomains(targetText)[0].domain;
        const targetDate = f.dateAlerte || todayISO();

        const doublons = [];
        const memeCentreToutesAnnees = [];
        const memeCentreMemeDomaineToutesAnnees = [];
        const anneesTrouvees = new Set();

        // BALAYAGE INTÉGRAL MULTI-ANNÉES SUR TOUTE LA BDD (aucune limite 20j ni 90j)
        list.forEach((item) => {
            if (!item || (f.id && item.id === f.id)) return;
            const itemCentre = normalizeText(item.centreConcerne || item.centre || '');
            if (!targetCentre || itemCentre !== targetCentre) return;

            memeCentreToutesAnnees.push(item);
            if (item.dateAlerte && /^\d{4}/.test(item.dateAlerte)) {
                anneesTrouvees.add(item.dateAlerte.slice(0, 4));
            }

            const deltaJours = daysBetweenISO(targetDate, item.dateAlerte);
            const itemText = `${item.objet || ''} ${item.description || ''}`;
            const sim = jaccardSimilarity(targetText, itemText);
            const itemDomain = detectDomains(itemText)[0].domain;

            // Doublon potentiel détecté sur TOUTES les années de la BDD (similarité >= 42 %)
            if (sim >= 0.42) {
                doublons.push({
                    id: item.id,
                    reference: item.reference || item.id,
                    dateAlerte: item.dateAlerte,
                    annee: item.dateAlerte ? item.dateAlerte.slice(0, 4) : '',
                    objet: item.objet,
                    etatAlerte: item.etatAlerte,
                    similarite: Math.round(sim * 100),
                    ecartJours: deltaJours,
                    ancienneteLabel: formatAnciennete(deltaJours, item.dateAlerte)
                });
            }

            if (itemDomain.id === targetDomain.id) {
                memeCentreMemeDomaineToutesAnnees.push(item);
            }
        });

        doublons.sort((a, b) => b.similarite - a.similarite || a.ecartJours - b.ecartJours);

        const sortedYears = Array.from(anneesTrouvees).sort();
        const periodeLabel = sortedYears.length > 1
            ? `historique BDD ${sortedYears[0]}–${sortedYears[sortedYears.length - 1]}`
            : (sortedYears.length === 1 ? `historique BDD ${sortedYears[0]}` : 'historique complet BDD');

        // Récurrence critique multi-années : 3e+ anomalie du même type OU 4e+ anomalie cumulée sur le centre
        let alerteRecurrence = null;
        if (memeCentreMemeDomaineToutesAnnees.length >= 2) {
            const totalOccurrences = memeCentreMemeDomaineToutesAnnees.length + 1;
            alerteRecurrence = {
                niveau: 'CRITIQUE',
                nbOccurrences: totalOccurrences,
                periodeCouvert: periodeLabel,
                domaine: targetDomain.label,
                centre: f.centreConcerne || '',
                message: `${totalOccurrences}e anomalie de type « ${targetDomain.label} » enregistrée sur ${f.centreConcerne || 'ce centre'} (${periodeLabel}) → mission d'inspection / contrôle approfondi vivement conseillée.`,
                historique: memeCentreMemeDomaineToutesAnnees.slice(0, 8)
            };
        } else if (memeCentreToutesAnnees.length >= 3) {
            const totalOccurrences = memeCentreToutesAnnees.length + 1;
            alerteRecurrence = {
                niveau: 'ELEVE',
                nbOccurrences: totalOccurrences,
                periodeCouvert: periodeLabel,
                domaine: 'Multi-processus',
                centre: f.centreConcerne || '',
                message: `${totalOccurrences} alertes cumulées sur ${f.centreConcerne || 'ce centre'} (${periodeLabel}) → mission d'inspection / contrôle approfondi conseillée.`,
                historique: memeCentreToutesAnnees.slice(0, 8)
            };
        }

        return {
            doublons,
            recurrences: alerteRecurrence,
            statsCentre: {
                centre: f.centreConcerne || '',
                totalHistorique: memeCentreToutesAnnees.length,
                memeDomaineHistorique: memeCentreMemeDomaineToutesAnnees.length,
                anneesCouvertes: sortedYears
            }
        };
    }

    // =========================================================================
    // 13. TÂCHE 6 — AIDE AU SUIVI (2e CONTRÔLE) SUR L'AVIS DU CHEF DE CENTRE
    // =========================================================================

    function evaluerSuiviDeuxiemeControle(fiche, avisEntite) {
        const f = fiche || {};
        const avis = String(avisEntite !== undefined ? avisEntite : (f.avisResponsable || '')).trim();
        const avisNorm = normalizeText(avis);
        const recoNorm = normalizeText(f.recommandation || '');

        if (!avis) {
            return {
                statutConseille: 'NON_CLOTUREE',
                tauxCouverture: 0,
                decisionLabel: 'Aucun avis du chef de centre renseigné — Relance ou suivi à programmer',
                pointsCouverts: [],
                pointsManquants: ["L'avis du chef de centre (facultatif lors de la création) n'a pas encore été renseigné."],
                noteSuivi: `Relance formelle (2e contrôle) — Centre ${f.centreConcerne || 'concerné'} : À ce jour, aucun avis ni justificatif du chef de centre n'a été communiqué suite à l'alerte « ${f.objet || ''} » du ${formatDateFR(f.dateAlerte)}. Merci de transmettre sous 48 heures les éléments de régularisation.`
            };
        }

        const criteres = [
            { label: 'Preuve / Pièce justificative ou PV', rx: /\b(pv|proces[- ]verbal|justificatif|bordereau|piece|recu|attestation|copie|photo|capture|ticket)\b/ },
            { label: 'Action corrective réalisée', rx: /\b(regularise|regularisee|corrige|corrigee|retabli|retablie|applique|appliquee|mis en place|rembourse|apure|repare|repares|revoque)\b/ },
            { label: 'Mesure préventive / Contrôle interne', rx: /\b(double signature|double comptage|note de service|rappel|sensibilisation|procedure|controle journalier|suivi|formation|plombage)\b/ },
            { label: 'Engagement / Échéance datée', rx: /\b(\d{2}\/\d{2}\/\d{4}|sous \d+|d ici|prevu|planifie|engage)\b/ }
        ];

        const pointsCouverts = [];
        const pointsManquants = [];
        criteres.forEach((c) => {
            if (c.rx.test(avisNorm)) pointsCouverts.push(c.label);
            else pointsManquants.push(c.label);
        });

        const enCoursOnly = /\b(en cours|en attente|verification en cours|pas encore|non encore|prochainement)\b/.test(avisNorm);
        const refusOuBlocage = /\b(impossible|refus|conteste|aucune action|non traite)\b/.test(avisNorm);
        const simRecoAvis = recoNorm ? jaccardSimilarity(recoNorm, avisNorm) : 0.2;

        let tauxCouverture = Math.round((pointsCouverts.length / criteres.length) * 75 + Math.min(25, simRecoAvis * 80));
        if (enCoursOnly) tauxCouverture = Math.min(tauxCouverture, 60);
        if (refusOuBlocage) tauxCouverture = Math.min(tauxCouverture, 25);
        tauxCouverture = Math.max(5, Math.min(100, tauxCouverture));

        let statutConseille = 'EN_COURS';
        let decisionLabel = 'Traitement partiel — Maintien « En cours » avec suivi';
        let noteSuivi = '';

        if (tauxCouverture >= 72 && !enCoursOnly && !refusOuBlocage) {
            statutConseille = 'CLOTUREE';
            decisionLabel = 'Réponse satisfaisante — Clôture envisageable après vérification des pièces';
            noteSuivi = `Avis d'analyse 2e contrôle (AC) : Les éléments communiqués par le chef de centre ${f.centreConcerne || ''} couvrent les axes essentiels de la recommandation (${pointsCouverts.join(', ')}). Sous réserve de vérification matérielle des justificatifs, le passage au statut « Clôturée » est envisageable.`;
        } else if (refusOuBlocage || tauxCouverture < 35) {
            statutConseille = 'NON_CLOTUREE';
            decisionLabel = 'Réponse insuffisante — Maintien « Non clôturée » et escalade conseillée';
            noteSuivi = `Avis d'analyse 2e contrôle (Escalade / Relance) : La réponse reçue du centre ${f.centreConcerne || ''} ne suffit pas à lever l'anomalie « ${f.objet || ''} » (manquants : ${pointsManquants.slice(0, 2).join(', ')}). Maintien à « Non clôturée » et contrôle sur place sous 72 heures conseillé.`;
        } else {
            statutConseille = 'EN_COURS';
            decisionLabel = "Actions engagées — Maintien « En cours » jusqu'à justificatifs complets";
            noteSuivi = `Avis d'analyse 2e contrôle (AC) : Des actions sont engagées au centre ${f.centreConcerne || ''}, mais la clôture reste subordonnée aux justificatifs complémentaires (${pointsManquants.slice(0, 2).join(', ')}). Maintien à « En cours » avec point de suivi sous 7 jours.`;
        }

        return { statutConseille, tauxCouverture, decisionLabel, pointsCouverts, pointsManquants, noteSuivi };
    }

    // =========================================================================
    // 14. TÂCHE 7 — SYNTHÈSES DÉCISIONNELLES MULTI-NIVEAUX
    // =========================================================================

    function computeKpis(alertes) {
        const list = Array.isArray(alertes) ? alertes : [];
        const total = list.length;
        const parRisque = { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 };
        const parEtat = { NON_CLOTUREE: 0, EN_COURS: 0, CLOTUREE: 0 };
        const matrice = {
            NON_CLOTUREE: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 },
            EN_COURS: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 },
            CLOTUREE: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 }
        };
        const parRegion = {};
        const parCentre = {};
        const parDomaine = {};
        let sansAvis = 0;
        let critiquesOuvertes = 0;
        let suivisCount = 0;

        list.forEach((a) => {
            const r = parRisque[a.niveauRisque] !== undefined ? a.niveauRisque : 'MOYEN';
            const e = parEtat[a.etatAlerte] !== undefined ? a.etatAlerte : 'NON_CLOTUREE';
            parRisque[r]++;
            parEtat[e]++;
            matrice[e][r]++;
            if (r === 'CRITIQUE' && e !== 'CLOTUREE') critiquesOuvertes++;
            if (!String(a.avisResponsable || '').trim() && e !== 'CLOTUREE') sansAvis++;
            if (a.estSuivi) suivisCount++;

            const reg = a.regionConcernee || 'NON_RENSEIGNEE';
            parRegion[reg] = (parRegion[reg] || 0) + 1;

            const ctr = a.centreConcerne || 'Non précisé';
            if (!parCentre[ctr]) parCentre[ctr] = { centre: ctr, region: reg, total: 0, critiques: 0, ouvertes: 0 };
            parCentre[ctr].total++;
            if (r === 'CRITIQUE') parCentre[ctr].critiques++;
            if (e !== 'CLOTUREE') parCentre[ctr].ouvertes++;

            const dom = detectDomains(`${a.objet || ''} ${a.description || ''}`)[0].domain;
            parDomaine[dom.label] = (parDomaine[dom.label] || 0) + 1;
        });

        const tauxCloture = total > 0 ? Math.round((parEtat.CLOTUREE / total) * 1000) / 10 : 0;
        const centresUniques = Object.keys(parCentre).filter((c) => c !== 'Non précisé').length;
        const couvertureParc = Math.min(100, Math.round((centresUniques / 140) * 1000) / 10);

        const topCentres = Object.values(parCentre).sort((a, b) => b.critiques - a.critiques || b.ouvertes - a.ouvertes || b.total - a.total).slice(0, 8);
        const topRegions = Object.keys(parRegion).map((k) => ({ region: k, label: REGION_LABELS[k] || k, total: parRegion[k] })).sort((a, b) => b.total - a.total).slice(0, 10);
        const topDomaines = Object.keys(parDomaine).map((label) => ({ domaine: label, total: parDomaine[label], part: total ? Math.round((parDomaine[label] / total) * 100) : 0 })).sort((a, b) => b.total - a.total);

        return { total, parRisque, parEtat, matrice, tauxCloture, sansAvis, critiquesOuvertes, suivisCount, centresUniques, couvertureParc, topCentres, topRegions, topDomaines };
    }

    function computeDelta(curr, prev, isRate) {
        const diff = Math.round((curr - prev) * 10) / 10;
        const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '=';
        if (isRate) return { diff, formatted: `${arrow} ${diff > 0 ? '+' : ''}${diff} pts`, pct: diff };
        if (prev === 0) return { diff, formatted: curr > 0 ? `▲ +${curr} (nouveau)` : '= 0', pct: curr > 0 ? 100 : 0 };
        const pct = Math.round(((curr - prev) / prev) * 100);
        return { diff, formatted: `${arrow} ${diff > 0 ? '+' : ''}${diff} (${pct > 0 ? '+' : ''}${pct} %)`, pct };
    }

    function genererSyntheseMultiNiveaux(alertesCourantes, options) {
        const opts = options || {};
        const niveau = opts.niveau || 'NATIONAL';
        const perimetreLabel = opts.perimetreLabel || (niveau === 'NATIONAL' ? 'National (Siège & 10 Directions Régionales)' : niveau);
        const periodeLabel = opts.periodeLabel || 'Période sélectionnée';
        const kpi = computeKpis(alertesCourantes);
        const prevKpi = Array.isArray(opts.alertesPrecedentes) ? computeKpis(opts.alertesPrecedentes) : null;

        const comparatif = prevKpi ? {
            volume: computeDelta(kpi.total, prevKpi.total, false),
            critiques: computeDelta(kpi.parRisque.CRITIQUE, prevKpi.parRisque.CRITIQUE, false),
            cloturees: computeDelta(kpi.parEtat.CLOTUREE, prevKpi.parEtat.CLOTUREE, false),
            tauxCloture: computeDelta(kpi.tauxCloture, prevKpi.tauxCloture, true),
            sansAvis: computeDelta(kpi.sansAvis, prevKpi.sansAvis, false),
            precedent: prevKpi
        } : null;

        const syntheseParts = [];
        if (kpi.total === 0) {
            syntheseParts.push(`Sur le périmètre « ${perimetreLabel} » (${periodeLabel}), aucune alerte n'est enregistrée sur la période analysée.`);
        } else {
            syntheseParts.push(`Sur le périmètre « ${perimetreLabel} » (${periodeLabel}), ${kpi.total} alerte${kpi.total > 1 ? 's ont été recensées' : ' a été recensée'}, dont ${kpi.parRisque.CRITIQUE} Critique(s) (${kpi.critiquesOuvertes} ouverte(s)) et ${kpi.parRisque.ELEVE} Élevée(s).`);
            syntheseParts.push(`Le taux de clôture atteint ${kpi.tauxCloture} % (${kpi.parEtat.CLOTUREE} clôturée(s), ${kpi.parEtat.EN_COURS} en cours, ${kpi.parEtat.NON_CLOTUREE} non clôturée(s)).`);
            if (comparatif) {
                syntheseParts.push(`Par rapport à ${opts.periodePrecedenteLabel || 'la période N-1'}, le volume évolue de ${comparatif.volume.formatted} et le taux de clôture de ${comparatif.tauxCloture.formatted}.`);
            }
            if (kpi.topDomaines.length > 0) {
                syntheseParts.push(`Le processus le plus exposé est « ${kpi.topDomaines[0].domaine} » (${kpi.topDomaines[0].total} alerte(s), soit ${kpi.topDomaines[0].part} %).`);
            }
        }

        const pointsVigilance = [];
        if (kpi.critiquesOuvertes > 0) pointsVigilance.push(`${kpi.critiquesOuvertes} alerte(s) Critique(s) demeure(nt) ouverte(s) et exige(nt) un suivi prioritaire sous 72h.`);
        if (kpi.sansAvis > 0) pointsVigilance.push(`${kpi.sansAvis} alerte(s) ouverte(s) en attente d'avis du chef de centre.`);
        if (kpi.topCentres.length > 0 && kpi.topCentres[0].total >= 2) {
            const c0 = kpi.topCentres[0];
            pointsVigilance.push(`Foyer d'exposition principal : ${c0.centre} (${c0.region}) avec ${c0.total} alerte(s) dont ${c0.critiques} critique(s).`);
        }
        if (kpi.tauxCloture < 50 && kpi.total >= 3) pointsVigilance.push(`Taux de clôture inférieur à 50 % (${kpi.tauxCloture} %) : renforcer les 2e contrôles.`);
        if (!pointsVigilance.length && kpi.total > 0) pointsVigilance.push('Situation globalement maîtrisée ; maintenir la vigilance sur le respect des délais de clôture.');

        const priorites = [];
        if (kpi.critiquesOuvertes > 0) priorites.push('Traiter en priorité absolue les alertes Critiques ouvertes avec PV contradictoires et 2e contrôles sous 72 heures.');
        if (kpi.sansAvis > 0) priorites.push(`Recueillir les avis des chefs de centre pour les ${kpi.sansAvis} dossiers ouverts sans réponse.`);
        if (kpi.topDomaines.length > 0) priorites.push(`Déployer une action préventive ciblée sur le processus « ${kpi.topDomaines[0].domaine} » au niveau régional.`);
        priorites.push("Présenter l'avancement du plan d'action au prochain comité Contrôle Permanent.");

        return {
            niveau, perimetreLabel, periodeLabel, kpi, comparatif,
            syntheseExecutive: syntheseParts.join(' '),
            pointsVigilance,
            prioritesManageriales: priorites,
            genereLe: new Date().toISOString(),
            moteur: runtimeState.lastEngineUsed
        };
    }

    async function genererSyntheseMultiNiveauxAsync(alertesCourantes, options) {
        const base = genererSyntheseMultiNiveaux(alertesCourantes, options);
        const opts = options || {};
        if (!isCloudModeReady() || opts.forceLocal || base.kpi.total === 0) {
            base.isOfflineMode = true;
            return base;
        }
        try {
            const k = base.kpi;
            const c = base.comparatif;
            const sys = [
                'Tu es Agent Contrôleur IA (AC), Directeur Senior du Contrôle Permanent à Barid Al-Maghrib (Direction Contrôle Générale).',
                'Rédige une note de synthèse décisionnelle d\'excellence (niveau Comité de Direction, style Gemini / Antigravity) à partir des indicateurs exacts fournis — sans inventer aucun chiffre.',
                'Réponds UNIQUEMENT en JSON valide :',
                '{"syntheseExecutive":"Paragraphe structuré, fluide et percutant (4 à 6 phrases)","pointsVigilance":["point 1","point 2","point 3"],"prioritesManageriales":["priorité 1","priorité 2","priorité 3"]}'
            ].join(' ');
            const sampleAlerts = (Array.isArray(alertesCourantes) ? alertesCourantes : []).slice(0, 12).map((a) =>
                `- [${a.niveauRisque || 'MOYEN'} · ${a.etatAlerte || 'NON_CLOTUREE'}] ${a.centreConcerne || ''} (${a.regionConcernee || ''}) : ${a.objet || ''}`
            ).join('\n');
            const usr = [
                `Niveau : ${base.niveau} | Périmètre : ${base.perimetreLabel} | Période : ${base.periodeLabel}.`,
                `KPIs exacts : Total=${k.total}, Critiques=${k.parRisque.CRITIQUE} (ouvertes=${k.critiquesOuvertes}), Élevées=${k.parRisque.ELEVE}, Moyennes=${k.parRisque.MOYEN}, Faibles=${k.parRisque.FAIBLE}, Clôturées=${k.parEtat.CLOTUREE}, En cours=${k.parEtat.EN_COURS}, Non clôturées=${k.parEtat.NON_CLOTUREE}, Taux clôture=${k.tauxCloture}%, Ouvertes sans avis chef centre=${k.sansAvis}, Centres impactés=${k.centresUniques}.`,
                c ? `Comparatif N vs N-1 (${opts.periodePrecedenteLabel || 'période précédente'}) : Volume ${c.volume.formatted}, Critiques ${c.critiques.formatted}, Taux clôture ${c.tauxCloture.formatted}.` : '',
                k.topDomaines.length ? `Top processus exposés : ${k.topDomaines.slice(0, 4).map((d) => `${d.domaine} (${d.total}, ${d.part}%)`).join(', ')}.` : '',
                k.topCentres.length ? `Top centres exposés : ${k.topCentres.slice(0, 5).map((ct) => `${ct.centre} (${ct.total} alertes, ${ct.critiques} critiques)`).join(', ')}.` : '',
                sampleAlerts ? `Échantillon d'alertes :\n${sampleAlerts}` : ''
            ].filter(Boolean).join('\n');

            const cloudRes = await callCloudLLM(sys, usr);
            const parsed = parseJsonRobust(cloudRes.text);
            if (parsed && parsed.syntheseExecutive) {
                runtimeState.lastEngineUsed = `HYBRIDE_${cloudRes.provider}`;
                return Object.assign({}, base, {
                    syntheseExecutive: String(parsed.syntheseExecutive).trim(),
                    pointsVigilance: Array.isArray(parsed.pointsVigilance) && parsed.pointsVigilance.length
                        ? parsed.pointsVigilance.map((x) => String(x).trim()).filter(Boolean)
                        : base.pointsVigilance,
                    prioritesManageriales: Array.isArray(parsed.prioritesManageriales) && parsed.prioritesManageriales.length
                        ? parsed.prioritesManageriales.map((x) => String(x).trim()).filter(Boolean)
                        : base.prioritesManageriales,
                    moteur: `HYBRIDE_${cloudRes.provider}`,
                    moteurLabel: `IA Générative Active (${cloudRes.provider} · ${cloudRes.model})`,
                    isOfflineMode: false
                });
            }
        } catch (err) {
            base.fallbackReason = err && err.message ? err.message : 'Bascule Moteur Expert';
        }
        base.isOfflineMode = true;
        return base;
    }

    /**
     * Dialogue interactif d'amélioration continue d'un rapport (Word / PDF / PowerPoint)
     * — directement sur le rapport généré ou selon un modèle officiel importé par la Direction.
     * Utilise l'IA Générative Cloud (Gemini / OpenAI / Groq) si activée, avec bascule intelligente
     * vers le Moteur Expert Barid intégré sans jamais copier-coller brutalement la consigne.
     */
    async function dialoguerAmeliorationRapport(reportPayload, instruction, options) {
        const rep = reportPayload || {};
        const opts = options || {};
        const cible = String(opts.cible || 'TOUT').toUpperCase();
        const instr = String(instruction || '').trim();
        const tpl = rep.directionTemplate || null;
        const k = rep.kpi || { total: 0, tauxCloture: 0, critiquesOuvertes: 0, sansAvis: 0, centresUniques: 0, parEtat: { CLOTUREE: 0, EN_COURS: 0, NON_CLOTUREE: 0 }, parRisque: { CRITIQUE: 0, ELEVE: 0, MOYEN: 0, FAIBLE: 0 } };
        const c = rep.comparatif || null;

        if (!instr) {
            return {
                success: false,
                reponseAgent: "Saisissez votre proposition d'amélioration (ou cliquez sur une suggestion rapide) pour que j'adapte votre rapport.",
                patch: {},
                appliedSections: [],
                isOfflineMode: !isCloudModeReady()
            };
        }

        const shouldUpdate = (sectionKey) => {
            if (cible === 'TOUT' || cible === 'MODELE_IMPORTE') return true;
            return cible === sectionKey;
        };

        // 1. Voie IA Générative Cloud (Gemini / OpenAI / Groq)
        if (isCloudModeReady() && !opts.forceLocal) {
            try {
                const tplSummary = tpl
                    ? `MODÈLE DIRECTION IMPORTÉ ACTIF : « ${tpl.nom || 'Modèle Direction'} » — Rubriques détectées : ${(tpl.sections || []).slice(0, 12).join(' | ') || 'Structure personnalisée'}.${tpl.extrait ? ` Extrait de référence : ${String(tpl.extrait).slice(0, 500)}` : ''}`
                    : 'Aucun modèle Direction externe importé (trame institutionnelle Barid Al-Maghrib standard).';

                const histLines = (Array.isArray(rep.history) ? rep.history : []).slice(-4)
                    .map((h) => `${h.role === 'user' ? 'Utilisateur' : 'Agent AC'} : ${String(h.text || '').slice(0, 260)}`)
                    .join('\n');

                const cibleLabels = {
                    TOUT: 'TOUT LE RAPPORT (titre, introduction, synthèse, analyses, vigilance, recommandations, conclusion)',
                    INTRO: 'UNIQUEMENT l\'Introduction générale',
                    SYNTHESE: 'UNIQUEMENT la Synthèse exécutive',
                    ANALYSES: 'UNIQUEMENT les analyses chiffrées et la synthèse analytique',
                    PLAN_ACTION: 'UNIQUEMENT les Points de vigilance et les Recommandations SMART',
                    CONCLUSION: 'UNIQUEMENT la Conclusion générale & Feuille de route',
                    MODELE_IMPORTE: 'ADAPTATION COMPLÈTE du rapport à la structure et au style du Modèle Direction importé'
                };

                const sys = [
                    'Tu es Agent Contrôleur IA (AC), Directeur Senior du Contrôle Permanent, Audit Interne et Inspection à Barid Al-Maghrib (Direction Contrôle Générale).',
                    'Tu dialogues directement avec un contrôleur / manager (comme Antigravity / Gemini) pour améliorer et perfectionner son rapport professionnel (Word, PDF et PowerPoint).',
                    'RÈGLES ABSOLUES :',
                    '1. Intègre intelligemment et professionnellement la proposition de l\'utilisateur dans la structure du rapport — NE COPIE-COLLE JAMAIS brutalement sa phrase.',
                    '2. Conserve 100 % des chiffres, volumes et pourcentages exacts fournis (n\'invente aucune donnée chiffrée).',
                    '3. Si un modèle officiel de la Direction est importé, respecte fidèlement ses rubriques, son ordre logique et son style institutionnel.',
                    '4. Réponds UNIQUEMENT en JSON valide (sans bloc markdown) selon ce schéma exact :',
                    '{"reponseAgent":"Explication claire et professionnelle (2 à 4 phrases) de ce que tu as amélioré et pourquoi","titre":"...","intro":"Introduction structurée en 3 sous-paragraphes (I.1, I.2, I.3)","synthese":"Synthèse exécutive améliorée et fluide","vigilance":["point 1","point 2","point 3"],"recos":["recommandation SMART 1","recommandation SMART 2","recommandation SMART 3"],"conclusion":"Conclusion générale structurée en 3 sous-paragraphes (XIII.1, XIII.2, XIII.3)","commentaireSupplementaire":"Paragraphe analytique chiffré complémentaire si pertinent, sinon chaîne vide"}'
                ].join(' ');

                const usr = [
                    `CIBLE DEMANDÉE : ${cibleLabels[cible] || cibleLabels.TOUT}`,
                    `CONTEXTE : Modèle « ${rep.modelLabel || 'Analytique'} » (${rep.formLabel || 'Détaillé'}) · Périmètre : ${rep.perimetreLabel || 'Barid Al-Maghrib'} · Période : ${rep.periodeLabel || 'Période active'}.`,
                    `CHIFFRES EXACTS : Total=${k.total} (100 %), Clôturées=${(k.parEtat && k.parEtat.CLOTUREE) || 0} (${k.tauxCloture || 0} %), En cours=${(k.parEtat && k.parEtat.EN_COURS) || 0}, Non clôturées=${(k.parEtat && k.parEtat.NON_CLOTUREE) || 0}, Critiques=${(k.parRisque && k.parRisque.CRITIQUE) || 0} (ouvertes=${k.critiquesOuvertes || 0}), Élevées=${(k.parRisque && k.parRisque.ELEVE) || 0}, Sans avis chef centre=${k.sansAvis || 0}, Centres impactés=${k.centresUniques || 0}.`,
                    c ? `COMPARATIF N vs N-1 : Volume ${c.volume.formatted}, Critiques ${c.critiques.formatted}, Taux de clôture ${c.tauxCloture.formatted}.` : '',
                    tplSummary,
                    '--- ÉTAT ACTUEL DU RAPPORT ---',
                    `TITRE : ${rep.titre || ''}`,
                    `INTRODUCTION : ${String(rep.intro || '').slice(0, 1400)}`,
                    `SYNTHÈSE : ${String(rep.synthese || '').slice(0, 1200)}`,
                    `VIGILANCE : ${(rep.vigilance || []).join(' | ')}`,
                    `RECOMMANDATIONS : ${(rep.recos || []).join(' | ')}`,
                    `CONCLUSION : ${String(rep.conclusion || '').slice(0, 1400)}`,
                    histLines ? `--- HISTORIQUE RÉCENT DU DIALOGUE ---\n${histLines}` : '',
                    `--- PROPOSITION D'AMÉLIORATION DE L'UTILISATEUR ---\n${instr}`
                ].filter(Boolean).join('\n');

                const cloudRes = await callCloudLLM(sys, usr);
                const parsed = parseJsonRobust(cloudRes.text);
                if (parsed && (parsed.synthese || parsed.intro || parsed.conclusion || parsed.reponseAgent)) {
                    const patch = {};
                    const appliedSections = [];
                    if (shouldUpdate('TITRE') && parsed.titre && (cible === 'TOUT' || cible === 'MODELE_IMPORTE')) {
                        patch.titre = String(parsed.titre).trim();
                        appliedSections.push('Titre');
                    }
                    if (shouldUpdate('INTRO') && parsed.intro) {
                        patch.intro = String(parsed.intro).trim();
                        appliedSections.push('Introduction');
                    }
                    if ((shouldUpdate('SYNTHESE') || shouldUpdate('ANALYSES')) && parsed.synthese) {
                        patch.synthese = String(parsed.synthese).trim();
                        appliedSections.push('Synthèse exécutive');
                    }
                    if (shouldUpdate('PLAN_ACTION') && Array.isArray(parsed.vigilance) && parsed.vigilance.length) {
                        patch.vigilance = parsed.vigilance.map((x) => String(x).trim()).filter(Boolean);
                        appliedSections.push('Points de vigilance');
                    }
                    if (shouldUpdate('PLAN_ACTION') && Array.isArray(parsed.recos) && parsed.recos.length) {
                        patch.recos = parsed.recos.map((x) => String(x).trim()).filter(Boolean);
                        appliedSections.push('Recommandations SMART');
                    }
                    if (shouldUpdate('CONCLUSION') && parsed.conclusion) {
                        patch.conclusion = String(parsed.conclusion).trim();
                        appliedSections.push('Conclusion & Feuille de route');
                    }
                    if (parsed.commentaireSupplementaire && String(parsed.commentaireSupplementaire).trim()) {
                        patch.commentaireSupplementaire = String(parsed.commentaireSupplementaire).trim();
                        appliedSections.push('Analyse chiffrée complémentaire');
                    }
                    runtimeState.lastEngineUsed = `HYBRIDE_${cloudRes.provider}`;
                    return {
                        success: true,
                        patch,
                        appliedSections,
                        reponseAgent: String(parsed.reponseAgent || 'Améliorations intégrées avec succès dans votre rapport.').trim(),
                        moteurLabel: `🧠 IA Générative (${cloudRes.provider} · ${cloudRes.model})`,
                        isOfflineMode: false
                    };
                }
            } catch (err) {
                // Bascule fluide vers le Moteur Expert Barid intégré
            }
        }

        // 2. Moteur Expert Barid intégré (structuration intelligente sans copie brute)
        const low = normalizeText(instr);
        const total = Number(k.total || 0);
        const clot = Number((k.parEtat && k.parEtat.CLOTUREE) || 0);
        const tauxClot = Number(k.tauxCloture || 0);
        const tauxConformiteEstime = total > 0 ? Math.max(0, Math.min(100, Number((100 - (((k.parRisque && k.parRisque.CRITIQUE) || 0) * 100 / total)).toFixed(1)))) : 100;
        const tauxTraitementActif = total > 0 ? Number((((clot + Number((k.parEtat && k.parEtat.EN_COURS) || 0)) * 100) / total).toFixed(1)) : 100;
        const critTotal = Number((k.parRisque && k.parRisque.CRITIQUE) || 0);
        const critOuv = Number(k.critiquesOuvertes || 0);
        const patch = {};
        const appliedSections = [];
        const notesAgent = [];

        let curIntro = String(rep.intro || '').trim();
        let curSynthese = String(rep.synthese || '').trim();
        let curVigilance = Array.isArray(rep.vigilance) ? rep.vigilance.slice() : [];
        let curRecos = Array.isArray(rep.recos) ? rep.recos.slice() : [];
        let curConclusion = String(rep.conclusion || '').trim();

        const askConformite = /conformit|taux|indicateur|kpi|pourcent|%/.test(low);
        const askModele = cible === 'MODELE_IMPORTE' || /modele|importe|trame|direction|rubrique|plan/.test(low);
        const askDetail = /detail|approfond|developp|complet|comite|direction|enrich/.test(low);
        const askConcis = /concis|court|synthet|resume|flash|bref/.test(low);
        const askFormel = /formel|institution|officiel|hierarch|direction generale|dg/.test(low);
        const askPlanAction = /plan d action|echeance|responsable|delai|smart|suivi|jalon|j\+/.test(low);
        const askRisque = /critique|recurren|risque|inspection|audit|fraude|alerte/.test(low);

        // A. Adaptation au modèle Direction importé
        if (askModele && tpl && Array.isArray(tpl.sections) && tpl.sections.length) {
            const rubList = tpl.sections.slice(0, 8).join(' ; ');
            if (shouldUpdate('INTRO')) {
                curIntro = `${curIntro}\n\nI.4. Alignement sur le modèle officiel importé (« ${tpl.nom} ») : Le présent livrable intègre et structure les constats conformément aux rubriques de référence de la Direction (${rubList}), garantissant une lecture homogène pour les instances décisionnelles de Barid Al-Maghrib.`;
                patch.intro = curIntro;
                appliedSections.push('Introduction');
            }
            if (shouldUpdate('SYNTHESE')) {
                curSynthese = `[Aligné sur le modèle Direction « ${tpl.nom} »] ${curSynthese} Les rubriques attendues (${tpl.sections.slice(0, 5).join(', ')}) sont alimentées à partir des ${total} alerte(s) vérifiées du périmètre ${rep.perimetreLabel || ''}.`;
                patch.synthese = curSynthese;
                appliedSections.push('Synthèse exécutive');
            }
            notesAgent.push(`Alignement éditorial effectué sur le modèle Direction importé « ${tpl.nom} » (${tpl.sections.length} rubriques prises en compte).`);
        }

        // B. Intégration du taux de conformité & indicateurs en pourcentages (%)
        if (askConformite) {
            const blocConf = `Sur le plan de la conformité opérationnelle, le taux de clôture effective atteint ${tauxClot} % (${clot}/${total}), le taux de prise en charge active (clôturées + en cours) s'établit à ${tauxTraitementActif} %, et l'indice de maîtrise hors incidents critiques ressort à ${tauxConformiteEstime} %.`;
            if (shouldUpdate('SYNTHESE') || shouldUpdate('ANALYSES')) {
                curSynthese = `${curSynthese} ${blocConf}`.trim();
                patch.synthese = curSynthese;
                if (!appliedSections.includes('Synthèse exécutive')) appliedSections.push('Synthèse exécutive');
            }
            if (shouldUpdate('CONCLUSION')) {
                curConclusion = `${curConclusion}\n\nIndicateur cible de conformité : porter le taux de clôture au-dessus de 85,0 % et ramener la part des risques critiques ouverts (${critOuv}) à 0,0 % à l'horizon J+30.`;
                patch.conclusion = curConclusion;
                if (!appliedSections.includes('Conclusion & Feuille de route')) appliedSections.push('Conclusion & Feuille de route');
            }
            patch.commentaireSupplementaire = blocConf;
            notesAgent.push(`Intégration des indicateurs chiffrés de conformité (taux de clôture ${tauxClot} %, prise en charge ${tauxTraitementActif} %, indice hors critiques ${tauxConformiteEstime} %).`);
        }

        // C. Enrichissement approfondi / Ton institutionnel Comité de Direction
        if (askDetail || askFormel) {
            if (shouldUpdate('INTRO')) {
                curIntro = `${curIntro}\n\nNote de cadrage institutionnelle : Destiné à la Direction Contrôle Générale et aux responsables de pilotage, ce rapport consolide l'ensemble des constats, graphiques, diagrammes et matrices de risques établis dans le respect du référentiel de Contrôle Permanent de Barid Al-Maghrib.`;
                patch.intro = curIntro;
                if (!appliedSections.includes('Introduction')) appliedSections.push('Introduction');
            }
            if (shouldUpdate('SYNTHESE')) {
                curSynthese = `À l'attention de la Direction Contrôle Générale — ${curSynthese} L'analyse croisée des ${total} alerte(s) sur ${k.centresUniques || 0} centre(s) met en évidence les priorités d'arbitrage et les leviers d'amélioration continue du dispositif de maîtrise des risques.`;
                patch.synthese = curSynthese;
                if (!appliedSections.includes('Synthèse exécutive')) appliedSections.push('Synthèse exécutive');
            }
            notesAgent.push('Style rehaussé vers un registre institutionnel approfondi adapté au Comité de Direction.');
        }

        // D. Version plus concise / Executive Summary
        if (askConcis && !askDetail) {
            if (shouldUpdate('SYNTHESE')) {
                const sentences = curSynthese.split(/(?<=[.!?])\s+/).filter(Boolean);
                curSynthese = sentences.slice(0, 3).join(' ');
                patch.synthese = curSynthese;
                if (!appliedSections.includes('Synthèse exécutive')) appliedSections.push('Synthèse exécutive');
            }
            notesAgent.push('Synthèse resserrée en format Executive Summary (3 phrases clés orientées décision).');
        }

        // E. Plan d'action chiffré SMART & Risques critiques
        if (askPlanAction || askRisque) {
            if (shouldUpdate('PLAN_ACTION')) {
                if (askRisque) {
                    curVigilance.unshift(`Exposition aux risques critiques : ${critTotal} alerte(s) critique(s) recensée(s) dont ${critOuv} encore ouverte(s) nécessitant une escalade hiérarchique immédiate et une vérification sur pièces.`);
                    patch.vigilance = curVigilance;
                    if (!appliedSections.includes('Points de vigilance')) appliedSections.push('Points de vigilance');
                }
                if (askPlanAction) {
                    curRecos.push(`Pilotage nominal des échéances (J+7 / J+30) : désigner un responsable de mise en œuvre par alerte ouverte, exiger les justificatifs de levée et programmer un 2ᵉ contrôle de validation sous 30 jours.`);
                    patch.recos = curRecos;
                    if (!appliedSections.includes('Recommandations SMART')) appliedSections.push('Recommandations SMART');
                }
            }
            if (shouldUpdate('CONCLUSION')) {
                curConclusion = `${curConclusion}\n\nEngagement de suivi : chaque recommandation prioritaire fait l'objet d'un suivi nominatif avec jalons vérifiables à J+7 (mesures conservatoires), J+30 (2ᵉ contrôle) et J+90 (pérennisation).`;
                patch.conclusion = curConclusion;
                if (!appliedSections.includes('Conclusion & Feuille de route')) appliedSections.push('Conclusion & Feuille de route');
            }
            notesAgent.push('Renforcement de l\'axe risques critiques et du plan d\'action SMART avec jalons nominatifs.');
        }

        // F. Intégration d'une demande métier personnalisée spécifique non couverte par les mots-clés standards
        const cleanedFocus = instr.replace(/^(ajoute[rz]?|integre[rz]?|mets?|mettez|precise[rz]?|ameliore[rz]?|modifie[rz]?|je veux|merci de|veuillez)\s+/i, '').replace(/[.?!]+$/, '').trim();
        if (notesAgent.length === 0 || cleanedFocus.length >= 18) {
            const phrasePro = `Axe d'analyse complémentaire demandé par le contrôleur — ${cleanedFocus.charAt(0).toUpperCase() + cleanedFocus.slice(1)} : cet aspect est pris en compte au regard des ${total} alerte(s) du périmètre ${rep.perimetreLabel || ''} (taux de clôture ${tauxClot} %, ${critOuv} alerte(s) critique(s) ouverte(s)), afin d'orienter les décisions managériales et le plan de remédiation.`;
            if (shouldUpdate('SYNTHESE') || shouldUpdate('ANALYSES')) {
                curSynthese = `${curSynthese}\n${phrasePro}`.trim();
                patch.synthese = curSynthese;
                if (!appliedSections.includes('Synthèse exécutive')) appliedSections.push('Synthèse exécutive');
            } else if (shouldUpdate('INTRO')) {
                curIntro = `${curIntro}\n\nFocus spécifique : ${phrasePro}`;
                patch.intro = curIntro;
                if (!appliedSections.includes('Introduction')) appliedSections.push('Introduction');
            } else if (shouldUpdate('CONCLUSION')) {
                curConclusion = `${curConclusion}\n\nOrientation complémentaire : ${phrasePro}`;
                patch.conclusion = curConclusion;
                if (!appliedSections.includes('Conclusion & Feuille de route')) appliedSections.push('Conclusion & Feuille de route');
            } else if (shouldUpdate('PLAN_ACTION')) {
                curRecos.push(`Action ciblée — ${cleanedFocus.charAt(0).toUpperCase() + cleanedFocus.slice(1)} : intégrer ce point au contrôle de suivi avec indicateur mesurable et compte rendu à la Direction.`);
                patch.recos = curRecos;
                if (!appliedSections.includes('Recommandations SMART')) appliedSections.push('Recommandations SMART');
            }
            patch.commentaireSupplementaire = patch.commentaireSupplementaire
                ? `${patch.commentaireSupplementaire} ${phrasePro}`
                : phrasePro;
            notesAgent.push(`Votre orientation spécifique a été reformulée en style institutionnel et intégrée dans les sections ciblées (${appliedSections.join(', ') || 'Synthèse'}).`);
        }

        return {
            success: true,
            patch,
            appliedSections,
            reponseAgent: `${notesAgent.join(' ')} Vous pouvez continuer à me demander d'autres ajustements ou valider et exporter en Word, PDF ou PowerPoint.`,
            moteurLabel: '⚙️ Moteur Expert Barid (Intégré — activez Gemini dans Feuille 4 pour la rédaction IA Cloud)',
            isOfflineMode: true
        };
    }

    // =========================================================================
    // 15. TÂCHE 8 — COACH MÉTIER Q&R & DICTÉE VOCALE
    // =========================================================================

    function repondreCoachQuestion(question) {
        const q = normalizeText(question);
        if (!q) {
            return "Posez-moi une question sur la qualification des risques, les 9 processus (Finance, Transport, Traitement/Amana, Sécurité, Guichet, Valeurs, SI, Qualité, Gouvernance), les niveaux rédactionnels, les doublons multi-années ou les modèles de rapports Word / PDF / PPT.";
        }
        if (/critique|eleve|moyen|faible|cotation|qualifier|risque/.test(q)) {
            return "Grille de cotation des risques Barid Al-Maghrib (AC) :\n• CRITIQUE (suivi ≤ 72h) : déficit/écart financier majeur (≥ 10 000 DH ou sans justificatif), suspicion de fraude, rupture de sûreté coffre/caméras/plombage, récidive multi-années.\n• ÉLEVÉ (suivi ≤ 7j) : défaut de double signature, retard CRBT, partage d'identifiants SI, écart de valeurs.\n• MOYEN (suivi ≤ 15j) : instances postales, tenue incomplète des registres.\n• FAIBLE (suivi ≤ 30j) : écart mineur d'affichage sans impact financier.";
        }
        if (/doublon|recurrence|multi|annee/.test(q)) {
            return "Détection Doublons & Récurrences Multi-années :\n• AC scanne l'INTÉGRALITÉ de l'historique BDD (même 2, 3 ou 5 ans en arrière, sans limite de 20 ou 90 jours).\n• Tout doublon similaire sur le même centre est signalé avec son pourcentage de similarité et son ancienneté exacte.\n• Dès la 3e anomalie du même processus (ou 4e cumulée) sur ce centre toutes années confondues, AC recommande une mission d'inspection / contrôle approfondi.";
        }
        if (/avis|chef de centre|facultatif/.test(q)) {
            return "Règle sur le champ « Avis responsable / Chef de centre » :\n• Ce champ est strictement réservé à la saisie du chef de centre et reste toujours facultatif.\n• Agent Contrôleur IA ne le remplit jamais automatiquement ; lors d'un 2e contrôle, le bouton « Aide suivi » se contente d'analyser l'avis saisi par le chef de centre pour vous conseiller le statut.";
        }
        if (/niveau|synthetique|standard|approfondi|style/.test(q)) {
            return "Niveaux rédactionnels & Styles d'expression AC :\n• Niveau 1 (Synthétique / Flash) : concis et direct.\n• Niveau 2 (Standard / Opérationnel) : équilibré, factuel et SMART.\n• Niveau 3 (Approfondi / Expert Direction) : très développé sur plusieurs axes avec plan d'action court + moyen terme.\n• Vous pouvez également varier le style (Factuel, Institutionnel, Analytique) et améliorer une saisie manuelle à tout moment via « ✨ Améliorer ma saisie manuelle ».";
        }
        if (/rapport|modele|word|pdf|ppt|powerpoint/.test(q)) {
            return "Modèles de Rapports Word / PDF / PowerPoint :\n• Vous pouvez choisir parmi les 7 modèles professionnels (Descriptif, Analytique, Comparatif, Contrôle/Audit, Incident/Enquête, Recommandation, Prévisionnel) et les 3 formes destinataires (Synthèse, Détaillé, Suivi).\n• Vous pouvez aussi télécharger des modèles types vierges Word / PDF / PPTX ou importer directement un modèle officiel fourni par votre Direction.";
        }
        const qualif = qualifierRisque(question);
        const smart = genererRecommandationSMART(question);
        return `Diagnostic rapide Agent Contrôleur IA (${qualif.domaineLabel}) :\n• Criticité conseillée : ${qualif.niveauRisque} (score ${qualif.score}/100, suivi sous ${qualif.delaiRecommande}).\n• Risque : ${qualif.risqueIdentifie}\n• Recommandation SMART : ${smart.recommandation}`;
    }

    async function repondreCoachQuestionAsync(question, ficheContext) {
        const q = String(question || '').trim();
        if (!q) return repondreCoachQuestion('');
        if (isCloudModeReady()) {
            try {
                const f = ficheContext || {};
                const sys = [
                    'Tu es Agent Contrôleur IA (AC), Coach Senior en Contrôle Permanent, Audit Interne et Conformité à Barid Al-Maghrib (Direction Contrôle Générale).',
                    'Réponds de façon claire, structurée, approfondie et opérationnelle (niveau Gemini / Antigravity / ChatGPT) à la question du contrôleur.',
                    'Réponds UNIQUEMENT en JSON valide : {"reponse": "texte structuré en français"}'
                ].join(' ');
                const usr = [
                    f.objet || f.description ? `Contexte fiche en cours — Objet: ${f.objet || ''} | Alerte: ${f.description || ''} | Risque: ${f.niveauRisque || ''}` : '',
                    `Question du contrôleur : ${q}`
                ].filter(Boolean).join('\n');
                const res = await callCloudLLM(sys, usr);
                const parsed = parseJsonRobust(res.text);
                if (parsed && parsed.reponse) {
                    return `[IA Générative · ${res.provider} ${res.model}]\n${String(parsed.reponse).trim()}`;
                }
            } catch (e) {}
        }
        return repondreCoachQuestion(q);
    }

    /**
     * Formate un texte contenant des éléments numérotés (1. / 2. / 1) / (1) / 1° / •)
     * afin d'afficher chaque numéro sur une ligne distincte pour une lisibilité optimale,
     * sans altérer les dates (12.05.2026) ni les nombres décimaux (12.5%).
     */
    function formaterTexteNumerote(text) {
        const raw = String(text || '');
        if (!raw.trim()) return raw;
        let out = raw.replace(/\r\n?/g, '\n');

        // Détecter la présence d'une vraie énumération numérotée :
        // au moins 2 numéros (ex: "1." et "2.", "1)" et "2)", "(1)" et "(2)", "1°" et "2°")
        // OU un marqueur "1." / "1)" / "(1)" introduit après ":"
        const hasDotList = /(?:^|[\s:;.\!\?\n])1\.\s+[^\n]*?(?:[\s;.\!\?])2\.\s+/.test(out)
            || /:\s*1\.\s+/.test(out);
        const hasParenList = /(?:^|[\s:;.\!\?\n])1\)\s+[^\n]*?(?:[\s;.\!\?])2\)\s+/.test(out)
            || /:\s*1\)\s+/.test(out);
        const hasWrapParenList = /(?:^|[\s:;.\!\?\n])\(1\)\s+[^\n]*?(?:[\s;.\!\?])\(2\)\s+/.test(out)
            || /:\s*\(1\)\s+/.test(out);
        const hasDegList = /(?:^|[\s:;.\!\?\n])1[°º]\s+[^\n]*?(?:[\s;.\!\?])2[°º]\s+/.test(out)
            || /:\s*1[°º]\s+/.test(out);
        const hasDashNumList = /(?:^|[\s:;.\!\?\n])1\s*[-–]\s+[^\n]*?(?:[\s;.\!\?])2\s*[-–]\s+/.test(out);

        if (hasDotList) {
            out = out.replace(/([^\n])[ \t]+(\d{1,2}\.\s+(?=[A-Za-zÀ-ÖØ-öø-ÿ«"'\(]))/g, '$1\n$2');
        }
        if (hasParenList) {
            out = out.replace(/([^\n])[ \t]+(\d{1,2}\)\s+(?=[A-Za-zÀ-ÖØ-öø-ÿ«"'\(]))/g, '$1\n$2');
        }
        if (hasWrapParenList) {
            out = out.replace(/([^\n])[ \t]+(\(\d{1,2}\)\s+(?=[A-Za-zÀ-ÖØ-öø-ÿ«"']))/g, '$1\n$2');
        }
        if (hasDegList) {
            out = out.replace(/([^\n])[ \t]+(\d{1,2}[°º]\s+(?=[A-Za-zÀ-ÖØ-öø-ÿ«"']))/g, '$1\n$2');
        }
        if (hasDashNumList) {
            out = out.replace(/([^\n])[ \t]+(\d{1,2}\s*[-–]\s+(?=[A-Za-zÀ-ÖØ-öø-ÿ«"']))/g, '$1\n$2');
        }
        // Puces inline "• Point 1 • Point 2" → une puce par ligne
        if ((out.match(/•\s+/g) || []).length >= 2) {
            out = out.replace(/([^\n])[ \t]+(•\s+)/g, '$1\n$2');
        }

        // Nettoyer les espaces en début/fin de ligne sans créer de lignes vides superflues
        return out
            .split('\n')
            .map((line) => line.replace(/[ \t]+$/g, '').replace(/^[ \t]+/g, ''))
            .join('\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    function creerDicteeVocale(callbacks) {
        const cb = callbacks || {};
        let activeLang = cb.lang || 'fr-FR';
        const SpeechRecognition = globalScope.SpeechRecognition || globalScope.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            return {
                supported: false,
                isRunning: () => false,
                setLang: (l) => { if (l) activeLang = l; },
                getLang: () => activeLang,
                start: () => { if (cb.onError) cb.onError('La dictée vocale nécessite Google Chrome ou Microsoft Edge (Web Speech API).'); },
                stop: () => {}
            };
        }

        let recognition = null;
        let shouldContinue = false;
        let isEngineActive = false;
        let restartTimer = null;
        let tickTimer = null;
        let startTs = 0;
        let lastSpawnTs = 0;
        let gotResultInCurrentRun = false;
        let rapidEmptyEnds = 0;
        let consecutiveErrors = 0;

        function clearTimers() {
            if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
            if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
        }

        function abortWithFallback(reasonMsg, isNetworkOrBlocked) {
            shouldContinue = false;
            isEngineActive = false;
            clearTimers();
            if (recognition) {
                try { recognition.onend = null; recognition.onerror = null; recognition.stop(); } catch (e) {}
                recognition = null;
            }
            if (isNetworkOrBlocked && typeof cb.onFallbackNeeded === 'function') {
                cb.onFallbackNeeded(reasonMsg);
            } else if (cb.onError) {
                cb.onError(reasonMsg);
            }
        }

        function formatVoiceText(rawTxt) {
            let txt = String(rawTxt || '').trim();
            if (!txt) return '';
            // Commandes vocales naturelles (français & arabe/darija) pour structurer la dictée en tirets
            txt = txt
                .replace(/(^|[\s,;.:!?])(?:nouveau tiret|tiret suivant|à la ligne|a la ligne|retour à la ligne|retour a la ligne|nouvelle ligne|سطر جديد|الرجوع للسطر|نقطة جديدة)(?=$|[\s,;.:!?])/gi, '\n- ')
                .replace(/(^|[\s])point-virgule(?=$|[\s])/gi, ' ; ')
                .replace(/[ \t]+\n/g, '\n')
                .replace(/\n[ \t]*-[ \t]+-[ \t]*/g, '\n- ')
                .replace(/\n[ \t]*-[ \t]+/g, '\n- ')
                .trim();
            return txt;
        }

        function spawnAndStartRecognition() {
            if (!shouldContinue) return;
            try {
                gotResultInCurrentRun = false;
                lastSpawnTs = Date.now();
                recognition = new SpeechRecognition();
                recognition.lang = activeLang || 'fr-FR';
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.maxAlternatives = 1;

                recognition.onstart = () => {
                    isEngineActive = true;
                    if (cb.onStatus) cb.onStatus('listening');
                };

                recognition.onresult = (event) => {
                    gotResultInCurrentRun = true;
                    rapidEmptyEnds = 0;
                    consecutiveErrors = 0;
                    let finalChunk = '';
                    let interimChunk = '';
                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const t = event.results[i][0].transcript;
                        if (event.results[i].isFinal) finalChunk += t;
                        else interimChunk += t;
                    }
                    if (cb.onResult) {
                        cb.onResult({
                            finalText: formatVoiceText(finalChunk),
                            interimText: interimChunk.trim()
                        });
                    }
                };

                recognition.onerror = (event) => {
                    const errCode = event && event.error ? String(event.error) : '';
                    // 1. Erreurs bloquantes réelles (permission / matériel) → arrêt immédiat sans boucle
                    if (errCode === 'not-allowed' || errCode === 'service-not-allowed' || errCode === 'audio-capture') {
                        const fatalMap = {
                            'not-allowed': 'Accès au microphone refusé. Autorisez le micro dans la barre d\'adresse du navigateur (icône cadenas / micro).',
                            'service-not-allowed': 'Service vocal natif bloqué par le navigateur.',
                            'audio-capture': 'Aucun microphone actif détecté (vérifiez le micro intégré / kit Windows, ou utilisez « 📎 Importer un audio vocal »).'
                        };
                        abortWithFallback(fatalMap[errCode] || `Erreur dictée (${errCode}).`, errCode === 'service-not-allowed');
                        return;
                    }

                    // 2. Erreur réseau / service bloqué par pare-feu d'entreprise → bascule immédiate sans ralentir la page
                    if (errCode === 'network' || errCode === 'language-not-supported') {
                        abortWithFallback(
                            'Le service vocal natif de Chrome/Edge est bloqué ou indisponible sur ce réseau.',
                            true
                        );
                        return;
                    }

                    // 3. Pause de silence normale ('no-speech') → tolérer jusqu'à 2 pauses vides consécutives, jamais de boucle rapide
                    if (errCode === 'no-speech') {
                        consecutiveErrors += 1;
                        if (consecutiveErrors >= 3 && !gotResultInCurrentRun) {
                            abortWithFallback('Aucune voix captée par le service natif du navigateur. Passage recommandé en mode Audio IA (Micro + Gemini).', true);
                            return;
                        }
                        if (cb.onStatus) cb.onStatus('waiting_speech');
                        return;
                    }

                    // 4. Toute autre erreur ('aborted', etc.) → arrêt propre pour ne JAMAIS ralentir la page
                    consecutiveErrors += 1;
                    if (consecutiveErrors >= 2 || errCode === 'aborted') {
                        abortWithFallback('La dictée directe navigateur a été interrompue. Utilisez le mode « Audio IA Darija + FR (Gemini) » (sans ralentissement).', true);
                    }
                };

                recognition.onend = () => {
                    isEngineActive = false;
                    if (!shouldContinue) {
                        clearTimers();
                        if (cb.onEnd) cb.onEnd();
                        return;
                    }
                    const runMs = Date.now() - lastSpawnTs;
                    // Coupe-circuit anti-gel : si le moteur coupe en moins de 2,5 s sans avoir reconnu un seul mot → STOP immédiat !
                    if (!gotResultInCurrentRun && runMs < 2500) {
                        rapidEmptyEnds += 1;
                        if (rapidEmptyEnds >= 2) {
                            abortWithFallback(
                                'La dictée directe du navigateur s\'interrompt sur ce poste/réseau. Bascule vers le mode « Audio IA (Micro + Gemini) ».',
                                true
                            );
                            return;
                        }
                    } else if (gotResultInCurrentRun) {
                        rapidEmptyEnds = 0;
                    }
                    // Relance douce (550 ms) uniquement si la session fonctionne normalement
                    if (restartTimer) clearTimeout(restartTimer);
                    restartTimer = setTimeout(() => {
                        if (shouldContinue) spawnAndStartRecognition();
                    }, 550);
                };

                recognition.start();
            } catch (e) {
                abortWithFallback(e && e.message ? e.message : 'Impossible de démarrer la dictée directe.', true);
            }
        }

        return {
            supported: true,
            isRunning: () => shouldContinue || isEngineActive,
            setLang: (newLang) => {
                if (!newLang) return;
                activeLang = newLang;
                if (shouldContinue && recognition) {
                    try { recognition.stop(); } catch (e) {}
                }
            },
            getLang: () => activeLang,
            start: (langOverride) => {
                if (langOverride) activeLang = langOverride;
                if (shouldContinue) return;
                shouldContinue = true;
                rapidEmptyEnds = 0;
                consecutiveErrors = 0;
                gotResultInCurrentRun = false;
                startTs = Date.now();
                if (cb.onStart) cb.onStart();
                if (tickTimer) clearInterval(tickTimer);
                tickTimer = setInterval(() => {
                    if (shouldContinue && cb.onTick) {
                        cb.onTick(Math.floor((Date.now() - startTs) / 1000));
                    }
                }, 1000);
                spawnAndStartRecognition();
            },
            stop: () => {
                const wasActive = shouldContinue || isEngineActive;
                shouldContinue = false;
                clearTimers();
                if (recognition) {
                    try { recognition.stop(); } catch (e) {}
                }
                if (!isEngineActive && wasActive && cb.onEnd) {
                    cb.onEnd();
                }
            }
        };
    }

    function detectAudioMimeType(fileOrBlob) {
        const rawType = String((fileOrBlob && fileOrBlob.type) || '').split(';')[0].trim().toLowerCase();
        const name = String((fileOrBlob && fileOrBlob.name) || '').toLowerCase();
        if (rawType && /^audio\/(ogg|mp4|mpeg|mp3|wav|webm|aac|flac|x-m4a|3gpp|amr)$/i.test(rawType)) {
            if (rawType === 'audio/mp3') return 'audio/mpeg';
            if (rawType === 'audio/x-m4a') return 'audio/mp4';
            return rawType;
        }
        if (/\.ogg$|\.opus$/.test(name)) return 'audio/ogg';
        if (/\.m4a$|\.mp4$/.test(name)) return 'audio/mp4';
        if (/\.mp3$/.test(name)) return 'audio/mpeg';
        if (/\.wav$/.test(name)) return 'audio/wav';
        if (/\.webm$/.test(name)) return 'audio/webm';
        if (/\.aac$/.test(name)) return 'audio/aac';
        if (/\.flac$/.test(name)) return 'audio/flac';
        if (/\.amr$|\.3gp$/.test(name)) return 'audio/aac';
        return rawType && rawType.startsWith('audio/') ? rawType : 'audio/webm';
    }

    function blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            if (typeof FileReader === 'undefined') {
                reject(new Error('FileReader indisponible dans ce navigateur.'));
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const res = String(reader.result || '');
                const idx = res.indexOf(',');
                resolve(idx >= 0 ? res.slice(idx + 1) : res);
            };
            reader.onerror = () => reject(new Error('Impossible de lire le fichier audio sélectionné.'));
            reader.readAsDataURL(blob);
        });
    }

    async function convertAudioBlobToWav16k(blob) {
        try {
            const AudioCtx = globalScope.AudioContext || globalScope.webkitAudioContext;
            if (!AudioCtx || !blob || typeof blob.arrayBuffer !== 'function') return null;
            const rawType = String(blob.type || '').toLowerCase();
            // Convertir surtout les enregistrements micro WebM/Ogg vers WAV 16kHz mono (accepté 100% par tous les modèles Gemini)
            if (rawType.includes('wav') || rawType.includes('mpeg') || rawType.includes('mp3')) return null;
            const arrBuf = await blob.arrayBuffer();
            const ctx = new AudioCtx();
            let decoded;
            try {
                decoded = await ctx.decodeAudioData(arrBuf.slice(0));
            } finally {
                try { ctx.close(); } catch (e) {}
            }
            if (!decoded || !decoded.length) return null;
            // Downsample en 16 kHz mono PCM 16-bit
            const targetRate = 16000;
            const srcRate = decoded.sampleRate || 48000;
            const ch0 = decoded.getChannelData(0);
            const ratio = srcRate / targetRate;
            const outLen = Math.max(1, Math.floor(ch0.length / ratio));
            const wavBuf = new ArrayBuffer(44 + outLen * 2);
            const view = new DataView(wavBuf);
            const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
            writeStr(0, 'RIFF');
            view.setUint32(4, 36 + outLen * 2, true);
            writeStr(8, 'WAVE');
            writeStr(12, 'fmt ');
            view.setUint32(16, 16, true);
            view.setUint16(20, 1, true);
            view.setUint16(22, 1, true);
            view.setUint32(24, targetRate, true);
            view.setUint32(28, targetRate * 2, true);
            view.setUint16(32, 2, true);
            view.setUint16(34, 16, true);
            writeStr(36, 'data');
            view.setUint32(40, outLen * 2, true);
            for (let i = 0; i < outLen; i++) {
                const s = Math.max(-1, Math.min(1, ch0[Math.min(ch0.length - 1, Math.floor(i * ratio))]));
                view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
            }
            return new Blob([wavBuf], { type: 'audio/wav' });
        } catch (e) {
            return null;
        }
    }

    /**
     * Transcrit un fichier audio (note vocale WhatsApp / téléphone ou enregistrement micro direct)
     * via Google Gemini Multimodal (ou Whisper si OpenAI/Groq) : comprend nativement la Darija marocaine,
     * l'Arabe, le Français et le mélange Darija + Français, et retourne un brouillon en tirets en français professionnel.
     */
    async function transcrireAudioViaGemini(blobOrFile, options) {
        const opts = options || {};
        if (!blobOrFile) throw new Error('Aucun fichier audio fourni.');
        const maxBytes = 18 * 1024 * 1024;
        if (blobOrFile.size && blobOrFile.size > maxBytes) {
            throw new Error(`Fichier audio trop volumineux (${(blobOrFile.size / (1024 * 1024)).toFixed(1)} Mo). Limite : 18 Mo.`);
        }

        const cfg = Object.assign({}, runtimeState.hybridConfig, opts.overrideConfig || {});
        const apiKey = String(cfg.apiKey || '').trim();
        const provider = String(cfg.provider || 'GEMINI').toUpperCase();
        if (!apiKey) {
            throw new Error(
                'Clé API IA non configurée. Activez votre clé dans Feuille 8 → Onglet 5 « Agent Contrôleur IA » ou utilisez « FR (Dictée directe navigateur) ».'
            );
        }

        // Support natif Whisper si le fournisseur configuré est OPENAI ou GROQ
        if (provider === 'OPENAI' || provider === 'GROQ') {
            const wavBlob = await convertAudioBlobToWav16k(blobOrFile);
            const sendBlob = wavBlob || blobOrFile;
            const fd = new FormData();
            fd.append('file', sendBlob, wavBlob ? 'dictee.wav' : (blobOrFile.name || 'dictee.webm'));
            fd.append('model', provider === 'GROQ' ? 'whisper-large-v3-turbo' : 'whisper-1');
            const endpoint = provider === 'GROQ'
                ? 'https://api.groq.com/openai/v1/audio/transcriptions'
                : 'https://api.openai.com/v1/audio/transcriptions';
            const res = await fetchWithTimeout(endpoint, {
                method: 'POST',
                headers: { Authorization: `Bearer ${apiKey}` },
                body: fd
            }, 25000, `${provider} Whisper`);
            if (!res.ok) throw new Error(`${provider} Audio HTTP ${res.status}`);
            const wData = await res.json();
            const txt = String((wData && wData.text) || '').trim();
            if (!txt) throw new Error('Transcription vide.');
            return { model: provider === 'GROQ' ? 'whisper-large-v3-turbo' : 'whisper-1', mimeType: sendBlob.type || 'audio/wav', langueDetectee: 'Audio transcrit', transcriptionOriginale: txt, brouillonTirets: `- ${txt}` };
        }

        // Convertir WebM/Opus micro -> WAV 16kHz mono universel (évite les rejets HTTP 400 audio/webm sur Gemini)
        const wavConverted = await convertAudioBlobToWav16k(blobOrFile);
        const audioToSend = wavConverted || blobOrFile;
        const mimeType = wavConverted ? 'audio/wav' : detectAudioMimeType(blobOrFile);
        const base64Audio = await blobToBase64(audioToSend);
        if (!base64Audio) throw new Error('Contenu audio vide.');

        const systemPrompt = [
            'Tu es Agent Contrôleur IA (AC) de Barid Al-Maghrib (Division Contrôle Permanent).',
            'Écoute attentivement cet enregistrement vocal d\'un contrôleur permanent.',
            'L\'enregistrement peut être parlé en DARIJA MAROCAINE, en ARABE, en FRANÇAIS, ou en MÉLANGE DARIJA + FRANÇAIS (code-switching marocain courant).',
            'Tu dois :',
            '1) Comprendre 100 % des faits, chiffres (POP, ECH, OK, KO, TC), montants (DH/MAD), dates, noms de centres/régions, processus, anomalies, risques et recommandations évoqués.',
            '2) Ne rien inventer qui ne soit pas dit dans l\'audio.',
            '3) Produire UNIQUEMENT un objet JSON valide avec ces 3 clés :',
            '   - "langueDetectee" : ex. "Darija marocaine + Français", "Français", "Arabe / Darija".',
            '   - "transcriptionOriginale" : transcription fidèle de ce qui a été dit.',
            '   - "brouillonTirets" : liste structurée en tirets ("- ...") rédigée en FRANÇAIS CLAIR ET PROFESSIONNEL, directement prête pour la Fiche de Contrôle. RÈGLE DE FORMAT STRICT : chaque information doit être sur SA PROPRE LIGNE commençant par "- " (JAMAIS plusieurs éléments sur la même ligne, JAMAIS de répétition). Si des chiffres de contrôle sont cités, écris-les UNE SEULE FOIS, chacun sur sa propre ligne : "- POP : <n>", "- ECH : <n>", "- OK : <n>", "- KO : <n>" (uniquement ceux cités), sans les répéter ensuite sous forme de phrases ("Population totale...", "Taille de l\'échantillon...", etc.).'
        ].join(' ');

        const userInstruction = opts.langHint
            ? `Transcris et structure cet audio en tirets professionnels en français (indication langue : ${opts.langHint}).`
            : 'Transcris fidèlement cet audio (Darija marocaine, Arabe et/ou Français) et produis les tirets en français prêts pour la Fiche de Contrôle.';

        // Utiliser en priorité le modèle rapide déjà validé sur cette clé (ex: gemini-3.1-flash-lite-preview)
        const requestedModel = normalizeGeminiModelName(
            runtimeState.resolvedGeminiModel || cfg.model,
            'gemini-3.1-flash-lite-preview'
        );
        const triedModels = new Set();
        const errorLog = [];

        const tryAudioModel = async (modelName, mode = 'fast_json') => {
            const cleanModel = normalizeGeminiModelName(modelName, '');
            const key = `${cleanModel}:${mode}`;
            if (!cleanModel || triedModels.has(key)) return null;
            triedModels.add(key);

            const isGen3Or4 = /^gemini-(?:3|4)/i.test(cleanModel);
            const isThinkingCapable = /^gemini-(?:2\.5|3|4)/i.test(cleanModel) && /flash/i.test(cleanModel);
            const genConfig = { maxOutputTokens: 900 };
            if (mode === 'fast_json') {
                genConfig.responseMimeType = 'application/json';
                if (isThinkingCapable) genConfig.thinkingConfig = { thinkingBudget: 0 };
            }
            if (!isGen3Or4) genConfig.temperature = 0.2;

            const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanModel)}:generateContent`;
            let res;
            try {
                res = await fetchWithTimeout(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-goog-api-key': apiKey
                    },
                    body: JSON.stringify({
                        systemInstruction: { parts: [{ text: systemPrompt }] },
                        contents: [{
                            role: 'user',
                            parts: [
                                { text: userInstruction },
                                { inlineData: { mimeType, data: base64Audio } }
                            ]
                        }],
                        generationConfig: genConfig
                    })
                }, 18000, `Gemini Audio (${cleanModel})`);
            } catch (netErr) {
                errorLog.push(`${cleanModel}: ${netErr && netErr.message ? netErr.message : 'Erreur réseau'}`);
                return null;
            }

            if (res.status === 401 || res.status === 403) {
                let detail = '';
                try { const eb = await res.json(); detail = eb && eb.error && eb.error.message ? ` — ${eb.error.message}` : ''; } catch (e) {}
                throw new Error(`Clé API Gemini refusée (HTTP ${res.status}${detail})`);
            }
            // Si HTTP 400 en mode fast_json (thinkingConfig ou responseMimeType refusé sur audio), retenter en mode plain
            if (res.status === 400 && mode === 'fast_json') {
                return tryAudioModel(cleanModel, 'plain');
            }
            if (!res.ok) {
                let detail = '';
                try { const eb = await res.json(); detail = eb && eb.error && eb.error.message ? ` (${eb.error.message})` : ''; } catch (e) {}
                errorLog.push(`${cleanModel}: HTTP ${res.status}${detail}`);
                return null;
            }
            const data = await res.json();
            const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
            const textParts = parts.filter((p) => p && typeof p.text === 'string' && !p.thought).map((p) => p.text);
            const content = (textParts.length ? textParts : parts.map((p) => (p && p.text) || '')).join('').trim();
            if (!content) {
                errorLog.push(`${cleanModel}: réponse vide`);
                return null;
            }
            writeCachedGeminiModel(cleanModel);
            return { model: cleanModel, text: content };
        };

        let result = await tryAudioModel(requestedModel, 'fast_json');
        if (!result) {
            if (runtimeState.resolvedGeminiModel === requestedModel) writeCachedGeminiModel('');
            const fallbackList = ['gemini-3.1-flash-lite-preview', 'gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
            try {
                const listRes = await fetchWithTimeout('https://generativelanguage.googleapis.com/v1beta/models', {
                    method: 'GET',
                    headers: { 'x-goog-api-key': apiKey }
                }, 4500, 'liste des modèles Gemini');
                if (listRes.ok) {
                    const listData = await listRes.json();
                    const liveModels = ((listData && listData.models) || [])
                        .filter((m) => m && Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
                        .map((m) => String(m.name || '').replace(/^models\//, ''))
                        .filter((n) => /^gemini-/i.test(n) && !/(embedding|tts|image|live|transcribe|robotics|computer-use)/i.test(n));
                    liveModels.sort((a, b) => {
                        const score = (x) => (/flash-lite/i.test(x) ? 20 : /3\.\d+-flash|3-flash/i.test(x) ? 16 : /2\.5-flash/i.test(x) ? 12 : /flash/i.test(x) ? 10 : 0);
                        return score(b) - score(a);
                    });
                    liveModels.slice(0, 4).reverse().forEach((m) => {
                        if (!fallbackList.includes(m)) fallbackList.unshift(m);
                    });
                }
            } catch (e) {}

            let triesLeft = 3;
            for (let i = 0; i < fallbackList.length && !result && triesLeft > 0; i++) {
                if (triedModels.has(`${fallbackList[i]}:fast_json`)) continue;
                triesLeft--;
                result = await tryAudioModel(fallbackList[i], 'fast_json');
            }
        }

        if (!result) {
            throw new Error(errorLog.length ? errorLog.slice(0, 2).join(' | ') : 'Échec de la transcription audio Gemini.');
        }

        const formatBrouillonTiretsUniques = (rawTxt) => {
            let s = String(rawTxt || '').trim();
            if (!s) return '';
            // Séparer les métriques collées sur une même ligne (ex: "- POP : 2300, ECH : 1400, OK : 280")
            s = s.replace(/,\s*(?=(?:POP|ECH|OK|KO)\s*[:=])/gi, '\n- ');
            // Séparer les tirets collés sur une même ligne (ex: "- Fait 1 - Fait 2")
            s = s.replace(/([^\n])\s+-\s+(?=[A-ZÀ-Ÿ0-9])/g, '$1\n- ');
            const lines = s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
            const hasPop = lines.some((l) => /^-?\s*POP\s*[:=]/i.test(l));
            const hasEch = lines.some((l) => /^-?\s*ECH\s*[:=]/i.test(l));
            const hasOk = lines.some((l) => /^-?\s*OK\s*[:=]/i.test(l));
            const hasKo = lines.some((l) => /^-?\s*KO\s*[:=]/i.test(l));
            const seen = new Set();
            const out = [];
            for (const rawLine of lines) {
                const line = rawLine.startsWith('-') ? rawLine : `- ${rawLine}`;
                const norm = line.toLowerCase().replace(/\s+/g, ' ').trim();
                if (seen.has(norm)) continue;
                // Supprimer les doublons verbeux des métriques déjà affichées en format court
                if (hasPop && /^-\s*population\s+(?:totale\s+)?(?:identifi[eé]e\s*)?[:=]/i.test(line)) continue;
                if (hasEch && /^-\s*(?:taille\s+de\s+l['’]\s*)?[eé]chantillon(?:\s+pr[eé]lev[eé])?\s*[:=]/i.test(line)) continue;
                if (hasOk && /^-\s*(?:nombre\s+(?:de\s+|d['’])?)?(?:conformit[eé]s?|dossiers?\s+conformes?|conformes?)(?:\s+constat[eé]es?)?\s*[:=]/i.test(line)) continue;
                if (hasKo && /^-\s*(?:nombre\s+(?:de\s+|d['’])?)?(?:non[\s-]?conformit[eé]s?|anomalies?|dossiers?\s+non[\s-]?conformes?)(?:\s+constat[eé]es?)?\s*[:=]/i.test(line)) continue;
                seen.add(norm);
                out.push(line);
            }
            return out.join('\n');
        };

        const parsed = parseJsonRobust(result.text);
        if (parsed && (parsed.brouillonTirets || parsed.transcriptionOriginale)) {
            const tirets = formatBrouillonTiretsUniques(parsed.brouillonTirets || parsed.transcriptionOriginale || '');
            return {
                model: result.model,
                mimeType,
                langueDetectee: String(parsed.langueDetectee || 'Darija / Français').trim(),
                transcriptionOriginale: String(parsed.transcriptionOriginale || tirets).trim(),
                brouillonTirets: tirets
            };
        }
        const formattedRaw = formatBrouillonTiretsUniques(result.text);
        return {
            model: result.model,
            mimeType,
            langueDetectee: 'Audio transcrit',
            transcriptionOriginale: result.text,
            brouillonTirets: formattedRaw
        };
    }

    /**
     * Enregistreur microphone natif (MediaRecorder) sans limite de durée pour envoyer l'audio
     * directement à Gemini Multimodal (idéal pour la Darija marocaine mélangée au français).
     */
    function creerEnregistreurAudioIA(callbacks) {
        const cb = callbacks || {};
        const nav = globalScope.navigator;
        const MediaRec = globalScope.MediaRecorder;
        const supported = Boolean(nav && nav.mediaDevices && typeof nav.mediaDevices.getUserMedia === 'function' && MediaRec);
        if (!supported) {
            return {
                supported: false,
                isRunning: () => false,
                start: () => { if (cb.onError) cb.onError('Enregistrement micro direct non supporté sur ce navigateur. Utilisez « 📎 Importer un audio vocal ».'); },
                stop: () => {}
            };
        }

        let mediaStream = null;
        let recorder = null;
        let audioCtx = null;
        let chunks = [];
        let running = false;
        let tickTimer = null;
        let levelTimer = null;
        let startTs = 0;
        let heardVoice = false;

        function cleanupStream() {
            if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
            if (levelTimer) { clearInterval(levelTimer); levelTimer = null; }
            if (audioCtx) {
                try { audioCtx.close(); } catch (e) {}
                audioCtx = null;
            }
            if (mediaStream) {
                try { mediaStream.getTracks().forEach((tr) => tr.stop()); } catch (e) {}
                mediaStream = null;
            }
        }

        return {
            supported: true,
            isRunning: () => running,
            start: async (deviceIdOverride) => {
                if (running) return;
                try {
                    const audioConstraints = {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    };
                    if (deviceIdOverride && deviceIdOverride !== 'default') {
                        audioConstraints.deviceId = { ideal: deviceIdOverride };
                    }
                    mediaStream = await nav.mediaDevices.getUserMedia({ audio: audioConstraints });
                    const track = mediaStream.getAudioTracks && mediaStream.getAudioTracks()[0];
                    const deviceLabel = (track && track.label) ? track.label : 'Microphone actif';

                    const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
                    let chosenType = '';
                    if (typeof MediaRec.isTypeSupported === 'function') {
                        chosenType = preferredTypes.find((t) => MediaRec.isTypeSupported(t)) || '';
                    }
                    recorder = chosenType ? new MediaRec(mediaStream, { mimeType: chosenType }) : new MediaRec(mediaStream);
                    chunks = [];
                    running = true;
                    heardVoice = false;
                    startTs = Date.now();

                    // VU-mètre léger (150 ms) avec reprise AudioContext garantie + sensibilité adaptée PC portable & kit
                    const AudioCtx = globalScope.AudioContext || globalScope.webkitAudioContext;
                    if (AudioCtx && typeof cb.onLevel === 'function') {
                        try {
                            audioCtx = new AudioCtx();
                            if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
                                try { await audioCtx.resume(); } catch (e) {}
                            }
                            const source = audioCtx.createMediaStreamSource(mediaStream);
                            const analyser = audioCtx.createAnalyser();
                            analyser.fftSize = 256;
                            source.connect(analyser);
                            const dataArr = new Uint8Array(analyser.frequencyBinCount);
                            levelTimer = setInterval(() => {
                                if (!running) return;
                                analyser.getByteTimeDomainData(dataArr);
                                let sumSq = 0;
                                for (let i = 0; i < dataArr.length; i++) {
                                    const v = (dataArr[i] - 128) / 128;
                                    sumSq += v * v;
                                }
                                const rms = Math.sqrt(sumSq / dataArr.length);
                                const pct = Math.min(100, Math.round(rms * 700));
                                if (pct >= 3) heardVoice = true;
                                cb.onLevel(pct, heardVoice);
                            }, 150);
                        } catch (e) {}
                    }

                    recorder.ondataavailable = (ev) => {
                        if (ev && ev.data && ev.data.size > 0) chunks.push(ev.data);
                    };
                    recorder.onerror = () => {
                        running = false;
                        cleanupStream();
                        if (cb.onError) cb.onError('Erreur pendant l\'enregistrement audio.');
                    };
                    recorder.onstop = () => {
                        running = false;
                        const finalMime = (recorder && recorder.mimeType) || chosenType || 'audio/webm';
                        const audioBlob = new Blob(chunks, { type: finalMime });
                        const durSec = Math.max(1, Math.round((Date.now() - startTs) / 1000));
                        const hadSound = heardVoice;
                        cleanupStream();
                        if (cb.onStop) cb.onStop(audioBlob, durSec, { deviceLabel, hadSound });
                    };

                    recorder.start(1000);
                    if (cb.onStart) cb.onStart({ deviceLabel });
                    tickTimer = setInterval(() => {
                        if (running && cb.onTick) cb.onTick(Math.floor((Date.now() - startTs) / 1000));
                    }, 1000);
                } catch (err) {
                    running = false;
                    cleanupStream();
                    const isDenied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
                    const isNoMic = err && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError');
                    const msg = isDenied
                        ? 'Accès au microphone refusé. Cliquez sur l\'icône cadenas dans la barre d\'adresse pour autoriser le micro.'
                        : isNoMic
                            ? 'Aucun microphone détecté sur ce PC. Utilisez « 📎 Importer un audio vocal » pour transcrire une note vocale de votre téléphone.'
                            : (err && err.message ? err.message : 'Impossible d\'accéder au microphone.');
                    if (cb.onError) cb.onError(msg);
                }
            },
            stop: () => {
                if (!running || !recorder) return;
                try {
                    if (recorder.state !== 'inactive') recorder.stop();
                } catch (e) {
                    running = false;
                    cleanupStream();
                }
            }
        };
    }

    // =========================================================================
    // 16. API PUBLIQUE UNIVERSELLE
    // =========================================================================

    function configure(options) {
        const opts = options || {};
        if (opts.profile && PROFILES[opts.profile]) runtimeState.activeProfile = opts.profile;
        if (opts.hybridConfig) saveLocalHybridConfig(opts.hybridConfig);
        return getActiveProfile();
    }

    function getActiveProfile() { return PROFILES[runtimeState.activeProfile] || PROFILES.GA_V2; }

    const api = {
        IDENTITY,
        PROFILES,
        WRITING_LEVELS,
        EXPRESSION_STYLES,
        DIRECTIVES_AMELIORATION_CATALOG,
        EXEMPLES_PROCESSUS,
        CENTRES_PAR_REGION,
        REGION_LABELS,
        KNOWLEDGE_DOMAINS,
        configure,
        getActiveProfile,
        getHybridConfig,
        saveLocalHybridConfig,
        loadHybridConfigFromCloud,
        saveHybridConfigToCloud,
        isCloudModeReady,
        testCloudConnection,
        getLastEngineUsed: () => runtimeState.lastEngineUsed,
        genererFicheDepuisBrouillon,
        redigerFicheLocaleDepuisBrouillon,
        ameliorerSaisieManuelle,
        reformulerChampOuFiche,
        dialoguerAmeliorationFiche,
        qualifierRisque,
        genererRecommandationSMART,
        controlerQualiteFiche,
        detecterDoublonsEtRecurrences,
        evaluerSuiviDeuxiemeControle,
        genererSyntheseMultiNiveaux,
        genererSyntheseMultiNiveauxAsync,
        dialoguerAmeliorationRapport,
        repondreCoachQuestion,
        repondreCoachQuestionAsync,
        creerDicteeVocale,
        creerEnregistreurAudioIA,
        transcrireAudioViaGemini,
        formaterTexteNumerote,
        utils: {
            normalizeText, tokenize, formatDateFR, formatMontantDH, formatMontantCompactDH,
            todayISO, extractDateISO, extractMontants, extractRegionAndCentre,
            parseBrouillonBullets, detectDomains, computeKpis, computeDelta, formaterTexteNumerote
        }
    };

    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    if (globalScope) globalScope.AgentControleurIA = api;
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
