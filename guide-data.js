/**
 * FCI v2.0 — Base de contenu structurée du « Guide d'utilisation » (Consultation seule)
 * Direction Contrôle Générale — Division Contrôle Permanent — Barid Al-Maghrib
 * Version 2.0 — 22 décembre 2026 (Agent Contrôleur IA FC & FV Multi-PC/Multi-Constats, Dictée FR/Darija, Blocage rouge ECH > POP & Archives parallèles FC/FV)
 */
(function () {
    'use strict';

    window.FCIGuideData = {
    "meta": {
        "version": "2.0",
        "dateMiseAJour": "22 décembre 2026",
        "application": "Fiche de Contrôle Intelligente (FCI) v2.0",
        "organisme": "Direction Contrôle Générale — Division Contrôle Permanent · Barid Al-Maghrib",
        "nbComptes": 41
    },
    "profiles": [
        {
            "id": "ALL",
            "label": "Tous les profils",
            "short": "Tous profils",
            "badgeClass": "badge-prof-all",
            "icon": "fa-users",
            "summary": "Vue complète du guide commun aux 41 comptes (avec repérage visuel des fonctions réservées par profil)."
        },
        {
            "id": "CONTROLEUR",
            "label": "Contrôleur Régional",
            "short": "Contrôleur Régional",
            "badgeClass": "badge-prof-ctrl",
            "icon": "fa-user-check",
            "summary": "34 comptes répartis sur 10 Directions Régionales. Espace Régional cloisonné côté serveur + gestion des missions interrégionales."
        },
        {
            "id": "CHEF_SERVICE",
            "label": "Chef de service (Siège)",
            "short": "Chef de service",
            "badgeClass": "badge-prof-chef",
            "icon": "fa-user-tie",
            "summary": "5 comptes Siège (chef service-001 à chef service-005). Préparation & soumission des campagnes FC/FV, diffusion de ses campagnes validées, visibilité globale."
        },
        {
            "id": "DIRECTEUR",
            "label": "Directeur (Siège)",
            "short": "Directeur",
            "badgeClass": "badge-prof-dir",
            "icon": "fa-award",
            "summary": "1 compte Siège (directeur-001). Validation, modification inline et notification officielle des campagnes FC et FV, pilotage national."
        },
        {
            "id": "ADMIN",
            "label": "Administrateur (Siège)",
            "short": "Admin uniquement",
            "badgeClass": "badge-prof-admin",
            "icon": "fa-user-shield",
            "summary": "1 compte Siège (admin-siege). Accès exclusif à la Feuille 1 (Référentiel) et à la Feuille 8 (4 onglets : Licences, Sauvegarde & Restauration Cloud, Provisionnement sécurisé des comptes et Gestion exclusive des mots de passe)."
        }
    ],
    "presentation": {
        "intro": "L'application Fiche de Contrôle Intelligente (FCI v1.0) est l'outil interne sécurisé de la Division Contrôle Permanent (Direction Contrôle Générale — Barid Al-Maghrib) dédié à la planification, l'exécution terrain, la centralisation Cloud temps réel et le pilotage décisionnel des missions de contrôle permanent et de vérification des encaisses.",
        "perimetre": [
            {
                "titre": "Contrôles Permanents (FC)",
                "icone": "fa-clipboard-check",
                "couleur": "#003366",
                "description": "Couvre 33 processus nationaux, 413 risques, 444 contrôles et 1 605 points de contrôle (referentiel.json). Planifiés en Feuille 2 (circuit hiérarchique Siège ou planification directe régionale) et exécutés en Feuille 3 (Fiche de Contrôle Terrain)."
            },
            {
                "titre": "Vérifications des Encaisses (FV)",
                "icone": "fa-vault",
                "couleur": "#047857",
                "description": "Couvre 3 processus clés (Trésorerie et Financement, Philatélie, Gestion de la Sûreté) et 10 points de contrôle dédiés (Encaisses.json). Planifiés, validés, lancés et exécutés intégralement dans la Feuille 4 (Vérification Encaisses)."
            },
            {
                "titre": "Centralisation Cloud & Archivage (BDD)",
                "icone": "fa-database",
                "couleur": "#1D4ED8",
                "description": "La Feuille 5 (BDD) unifie l’ensemble des constats FC et FV avec synchronisation automatique la base Cloud sécurisée temps réel, filtrage croisé sur 8 axes, exports Excel/PDF/JSON et archivage sécurisé centralisé."
            },
            {
                "titre": "Analyse & Pilotage (TDB) + Administration Sécurisée",
                "icone": "fa-chart-line",
                "couleur": "#B45309",
                "description": "La Feuille 6 (TDB) est pilotée depuis 3 sous-onglets permanents du menu latéral et 7 catégories bleues uniformes (dont « Suivi des améliorations » et alertes < 75 %). L’Administrateur dispose en plus de la Feuille 8 privée à 4 onglets (Licences, Sauvegarde & Restauration par compte, Provisionnement sécurisé des comptes et Gestion exclusive des mots de passe)."
            }
        ],
        "avantagesValeurAjoutee": {
            "intro": "FCI v1.0 apporte une valeur ajoutée concrète et complémentaire aux deux niveaux de l'organisation (Siège et Directions Régionales), en remplaçant les suivis dispersés par un circuit intégré, sécurisé sur serveur Cloud centralisé, tracé et pilotable en temps réel.",
            "siege": {
                "titre": "Avantages & Valeur ajoutée — Niveau Siège",
                "sousTitre": "Direction Contrôle Générale · Division Contrôle Permanent (Administrateur, Directeur, 5 Chefs de service)",
                "icone": "fa-building-columns",
                "couleur": "#003366",
                "points": [
                    {
                        "cle": "Gouvernance et circuit de validation tracé",
                        "texte": "Encadre les campagnes FC et FV via un workflow en 2 étapes (préparation multi-processus → édition inline et validation par le Directeur → notification officielle aux 7 comptes Siège → diffusion nominative), avec historique complet de chaque décision."
                    },
                    {
                        "cle": "Ciblage intelligent et couverture nationale",
                        "texte": "Filtre automatiquement les centres non encore contrôlés dans l’année en cours et offre une vue consolidée de la couverture des 10 régions et des 135 centres du réseau."
                    },
                    {
                        "cle": "Souplesse d’affectation et gestion interrégionale",
                        "texte": "Permet d’affecter n’importe lequel des 34 contrôleurs régionaux ou 5 Chefs de service sur n’importe quelle région, avec suivi en temps réel de l’état d’avancement (Planifiée, En cours, Réalisée / Clôturée)."
                    },
                    {
                        "cle": "Pilotage décisionnel et mesure de l’efficacité des suivis",
                        "texte": "Organise le TDB en 3 niveaux latéraux et 7 catégories bleues uniformes : TC pondéré (ΣOK / ΣÉchantillon × 100), alertes prioritaires (< 75 %), tableau « Suivi des améliorations » (TC avant / TC après / Variation / Amélioration-Dégradation-Stable), participation des contrôleurs et export Excel consolidé (7 à 8 onglets)."
                    },
                    {
                        "cle": "Administration privée, licences et sauvegarde centralisée (Feuille 8)",
                        "texte": "Donne à l’Administrateur un contrôle complet depuis un espace privé dédié : activation/désactivation instantanée des 40 licences, création de points de sauvegarde la base Cloud sécurisée avant chaque mise à jour, sauvegarde/restauration individuelle d’un compte sans toucher aux 40 autres, récupération en 1 clic après « Vider la BDD » et purge propre des données de test."
                    }
                ]
            },
            "regions": {
                "titre": "Avantages & Valeur ajoutée — Niveau Régions",
                "sousTitre": "10 Directions Régionales (34 Contrôleurs régionaux)",
                "icone": "fa-map-location-dot",
                "couleur": "#047857",
                "points": [
                    {
                        "cle": "Réception directe des missions et gain de temps",
                        "texte": "Les missions diffusées par le Siège sont directement synchronisées en temps réel dans le compte du contrôleur désigné (auto-préchargement en Feuille 3 FC et notifications « Ouvrir la vérification » en Feuille 4 FV), avec onglets de filtrage par processus."
                    },
                    {
                        "cle": "Autonomie terrain et fiabilité des calculs",
                        "texte": "Permet de lancer des contrôles directs régionaux (Feuille 2) et d’évaluer chaque PC avec calcul instantané des KO, du Taux de Conformité %, des KPI et de l’avis global du centre, éliminant les erreurs manuelles de calcul."
                    },
                    {
                        "cle": "Historisation claire et mesure des améliorations après suivi",
                        "texte": "Offre un traitement PC par PC distinguant une correction (« Modifier ») d’un suivi (« Suivi »), puis mesure automatiquement l’impact des actions correctives dans le tableau « Suivi des améliorations » du TDB (TC avant, TC après, Variation et Sens de l’évolution)."
                    },
                    {
                        "cle": "Cloisonnement serveur et protection anti-perte",
                        "texte": "Garantit un espace régional strictement isolé par des règles de sécurité côté serveur (séparé des données internes du Siège et des autres régions), tout en rendant toute donnée masquée par « Vider la BDD » récupérable en 1 clic par l’Administrateur."
                    },
                    {
                        "cle": "Suivi et pilotage local autonome",
                        "texte": "Donne à chaque contrôleur sa Base de Données filtrable sur 8 axes (exports Excel et PDF) ainsi qu’un Tableau de Bord structuré en 7 catégories bleues aux niveaux « Analyse par région » et « Analyse par centre »."
                    }
                ]
            },
            "transversal": [
                "Référentiel unique et langage commun : 1 605 points de contrôle FC, 10 points de contrôle FV, statuts harmonisés (En cours / Clôturé / Non clôturé) et barème d’avis global identique sur l’ensemble du réseau.",
                "Continuité opérationnelle temps réel sans double saisie : les données saisies en Planification alimentent automatiquement la base Cloud sécurisée, les Fiches terrain, la BDD unifiée et le Tableau de Bord, sans aucune configuration technique requise sur les postes contrôleurs.",
                "Sécurité Cloud de niveau professionnel : authentification serveur sécurisée (zéro mot de passe dans le code source), licences gérées en temps réel, cloisonnement Siège/Régions côté serveur et Guide d’utilisation consultable en lecture seule.",
                "Sécurité stricte des actions (règle des 4 parties) : sur l'ensemble des feuilles, les actions Modifier, Suivi et Supprimer sont exclusivement réservées à l'utilisateur ayant réalisé le contrôle, à sa région d'appartenance, à la région concernée par le contrôle (en cas de mission interrégionale) et au Siège (Admin, Directeur, 5 Chefs de service).",
                "Traçabilité complète & Archivage 12 mois : chaque action (Archivée, Modifiée, Suivi, Supprimée) est horodatée et attribuée nominativement dans l'Historique des actions (colonne dédiée en BDD, fenêtre Historique incluant les suppressions et export Excel), tandis que les archives sont structurées sur les 12 mois complets de l'année (01 - Janvier à 12 - Décembre).",
                "Formation & démonstration sans risque : un bouton « Mode démo » non destructif est intégré sur les Feuilles 1 (Référentiel), 2 (Planification), 3 (Fiche de Contrôle) et 4 (Vérification Encaisses) pour simuler des scénarios réalistes sans modifier la BDD."
            ]
        },
        "comptesTableau": [
            {
                "espace": "Espace Siège (Visibilité globale)",
                "role": "Administrateur (ADMIN)",
                "nombre": "1 compte",
                "identifiants": "admin-siege",
                "accueil": "Feuille 1 — Référentiel de contrôle (+ Feuille 8 privée)"
            },
            {
                "espace": "Espace Siège (Visibilité globale)",
                "role": "Directeur (DIRECTEUR)",
                "nombre": "1 compte",
                "identifiants": "directeur-001",
                "accueil": "Feuille 2 — Planification"
            },
            {
                "espace": "Espace Siège (Visibilité globale)",
                "role": "Chef de service (CHEF_SERVICE)",
                "nombre": "5 comptes",
                "identifiants": "chef service-001 à chef service-005",
                "accueil": "Feuille 2 — Planification"
            },
            {
                "espace": "Espace Régional (Cloisonné + Interrégional)",
                "role": "Contrôleur Régional (CONTROLEUR)",
                "nombre": "34 comptes (10 régions)",
                "identifiants": "CASA (5), RABAT (5), SETTAT (3), TANGER (3), MARRAKECH (3), AGADIR (3), FES (3), MEKNES (3), LAYOUNE (3), OUJDA (3)",
                "accueil": "Feuille 2 — Planification"
            }
        ],
        "matriceDroits": [
            {
                "fonction": "Feuille 1 : Référentiel de contrôle (index.html)",
                "admin": "Accès complet",
                "directeur": "Masqué / Redirigé",
                "chef": "Masqué / Redirigé",
                "controleur": "Masqué / Redirigé"
            },
            {
                "fonction": "Feuille 2 : Workflow hiérarchique FC (Étape 1 — Préparation)",
                "admin": "Autorisé",
                "directeur": "Autorisé",
                "chef": "Autorisé",
                "controleur": "Masqué"
            },
            {
                "fonction": "Feuille 2 : Espace Directeur FC (Édition / Validation / Notification)",
                "admin": "Lecture seule (si ≥1 campagne)",
                "directeur": "Accès complet",
                "chef": "Masqué",
                "controleur": "Masqué"
            },
            {
                "fonction": "Feuille 2 : Diffusion FC validée (Étape 2)",
                "admin": "Toutes campagnes",
                "directeur": "Toutes campagnes",
                "chef": "Ses propres campagnes",
                "controleur": "Masqué"
            },
            {
                "fonction": "Feuille 2 : Planification directe régionale & exécution missions Siège",
                "admin": "Suivi global + Supprimer",
                "directeur": "Suivi global + Supprimer",
                "chef": "Suivi global + Exécuter si affecté",
                "controleur": "Formulaire direct + Exécuter ses missions"
            },
            {
                "fonction": "Feuille 3 : Fiche de Contrôle (FC) — Missions diffusées & onglets processus",
                "admin": "Saisie / Modif BDD globale",
                "directeur": "Saisie / Modif BDD globale",
                "chef": "Saisie / Modif BDD globale",
                "controleur": "Auto-préchargement missions Siège + onglets processus + BDD régionale"
            },
            {
                "fonction": "Feuille 4 : Workflow FV 2 étapes & lancement vérification",
                "admin": "Étape 1 & 2 + Lecture Directeur",
                "directeur": "Étape 1 & 2 + Espace Directeur complet",
                "chef": "Étape 1 & 2 (ses campagnes)",
                "controleur": "Notifications lancement + Tableau suivi + Saisie"
            },
            {
                "fonction": "Feuille 5 : Base de Données (BDD)",
                "admin": "Globale (Siège + 10 régions)",
                "directeur": "Globale (Siège + 10 régions)",
                "chef": "Globale (Siège + 10 régions)",
                "controleur": "Sa région + missions interrégionales (Siège masqué)"
            },
            {
                "fonction": "Feuille 6 : Tableau de Bord (TDB) — Sous-onglet « Analyse nationale »",
                "admin": "Actif (défaut)",
                "directeur": "Actif (défaut)",
                "chef": "Actif (défaut)",
                "controleur": "Verrouillé (Analyse par région & Analyse par centre uniquement)"
            },
            {
                "fonction": "Feuille 7 : Guide d’utilisation",
                "admin": "Accès universel (lecture seule)",
                "directeur": "Accès universel (lecture seule)",
                "chef": "Accès universel (lecture seule)",
                "controleur": "Accès universel (lecture seule)"
            },
            {
                "fonction": "Feuille 8 : Gestion des accès & Sauvegarde (GestionAcces.html)",
                "admin": "Accès exclusif (4 onglets : Licences, Sauvegarde/Restauration, Provisionnement comptes, Gestion des mots de passe)",
                "directeur": "Masqué / Redirigé",
                "chef": "Masqué / Redirigé",
                "controleur": "Masqué / Redirigé"
            },
            {
                "fonction": "Changement de mot de passe d’un compte (Onglet 4 — Feuille 8)",
                "admin": "Exclusif Administrateur (41 comptes, via le serveur d’authentification sécurisé)",
                "directeur": "Interdit (demande à l’Admin)",
                "chef": "Interdit (demande à l’Admin)",
                "controleur": "Interdit (demande à l’Admin)"
            },
            {
                "fonction": "Portée des boutons « Vider » sur les feuilles opérationnelles",
                "admin": "Auto-snapshot Cloud + suppression globale (41 comptes + base Cloud)",
                "directeur": "Masquage individuel Cloud (récupérable en 1 clic par l’Admin)",
                "chef": "Masquage individuel Cloud (récupérable en 1 clic par l’Admin)",
                "controleur": "Masquage individuel Cloud (récupérable en 1 clic par l’Admin)"
            }
        ],
        "stockagePoints": [
            "Authentification serveur le serveur d’authentification sécurisé : aucun mot de passe n’est stocké dans le code source ; chaque connexion vérifie les identifiants auprès du serveur d’authentification sécurisé et contrôle en temps réel que la licence du collaborateur est active (les 40 licences sont gérées par l’Administrateur en Feuille 8 ; le compte Administrateur est toujours exempté). Seul l’Administrateur peut modifier un mot de passe via l’Onglet 4 de la Feuille 8.",
            "Base de données de la base Cloud sécurisée en temps réel : toutes les missions, constats FC/FV, planifications, campagnes et notifications sont synchronisés automatiquement dans la base Cloud sécurisée, protégés par des règles de sécurité côté serveur (cloisonnement strict Siège / Régions, aucun accès public possible).",
            "Cache local haute capacité : les données sont également mises en cache localement dans le navigateur pour une fluidité optimale et une propagation instantanée entre vos onglets ouverts.",
            "Sauvegarde & Restauration centralisée (Feuille 8 — Admin) : l’Administrateur peut créer des points de sauvegarde complets (snapshots Cloud), télécharger une sauvegarde individuelle JSON/Excel par utilisateur, restaurer un seul compte sans affecter les 40 autres, et restaurer en 1 clic les données masquées après un clic sur « Vider la BDD ».",
            "Archivage & session volatile : les exports bureautiques (Excel, PDF, JSON) complètent la sauvegarde Cloud centralisée ; la session utilisateur reste volontairement volatile et se ferme automatiquement à la fermeture du navigateur."
        ]
    },
    "firstUse": {
        "etapesConnexion": [
            {
                "num": 1,
                "titre": "Ouvrir la page de connexion (login.html)",
                "detail": "Si vous accédez directement à une feuille sans session active, l’application vous redirige automatiquement vers login.html. Par sécurité, les champs sont systématiquement vidés au chargement pour bloquer le remplissage automatique du navigateur."
            },
            {
                "num": 2,
                "titre": "Saisir votre identifiant FCI et votre mot de passe personnel",
                "detail": "Cliquez dans le champ « Nom d’utilisateur » (insensible aux majuscules/minuscules, ex. CASA-001 ou chef service-001), puis saisissez le mot de passe confidentiel qui vous a été attribué par l’Administrateur (sensible à la casse). Utilisez l’icône œil à droite pour vérifier votre saisie."
            },
            {
                "num": 3,
                "titre": "Authentification sécurisée, contrôle de licence et vérification de l’espace",
                "detail": "Cliquez sur « Se connecter ». le serveur d’authentification sécurisé vérifie vos identifiants et contrôle que votre licence est active. Dès l’ouverture, vérifiez en bas de la barre latérale bleue votre identifiant, votre fonction et votre badge d’espace (ESPACE SIÈGE · VISIBILITÉ GLOBALE ou ESPACE RÉGIONAL · VOTRE RÉGION)."
            }
        ],
        "checklistsParProfil": {
            "CONTROLEUR": {
                "titre": "Démarrage rapide — Contrôleur Régional",
                "accueil": "Vous arrivez directement sur la Feuille 2 : Planification (les Feuilles 1 « Référentiel » et 8 « Gestion des accès » sont réservées à l’Administrateur).",
                "actions": [
                    "Vérifiez en Feuille 2 (Planification) ou en Feuille 3 (Fiche de Contrôle) si le Siège vous a diffusé des missions de contrôle : elles se synchronisent automatiquement en temps réel depuis le serveur Cloud sécurisé dans « Mes Missions Planifiées & Diffusées par le Siège ».",
                    "Consultez en Feuille 4 (Vérification Encaisses) la bannière de notifications et votre tableau de suivi pour repérer toute vérification d’encaisses lancée par le Siège.",
                    "Pour suivre vos résultats et vos améliorations après suivi, ouvrez la Feuille 5 (BDD) et la Feuille 6 (TDB — sous-onglets « Analyse par région » et « Analyse par centre » dans le menu latéral, puis les 7 boutons bleus)."
                ]
            },
            "CHEF_SERVICE": {
                "titre": "Démarrage rapide — Chef de service (Siège)",
                "accueil": "Vous arrivez sur la Feuille 2 : Planification avec accès au circuit hiérarchique Siège (Étapes 1 & 2) et à la bannière des notifications.",
                "actions": [
                    "Consultez la bannière « Notifications » en haut de la Feuille 2 (FC) et de la Feuille 4 (FV) pour prendre connaissance des campagnes validées par le Directeur.",
                    "Dans l’Étape 1, sélectionnez vos processus (FC) et composez votre lot d’affectations (centres, contrôleurs, dates), puis cliquez sur « Soumettre pour validation ».",
                    "Une fois la campagne validée par directeur-001, basculez sur l’onglet Étape 2 pour diffuser les missions (FC) ou lancer individuellement les vérifications (FV)."
                ]
            },
            "DIRECTEUR": {
                "titre": "Démarrage rapide — Directeur (Siège)",
                "accueil": "Vous arrivez sur la Feuille 2 : Planification où s’affiche votre espace dédié « Espace Directeur — Validation & Notification ».",
                "actions": [
                    "Vérifiez les compteurs de campagnes en attente de validation en Feuille 2 (FC) et en Feuille 4 (FV).",
                    "Ajustez si besoin en ligne les centres, contrôleurs ou dates, puis cliquez sur « Valider la planification » et « Notifier les collaborateurs ».",
                    "Ouvrez la Feuille 6 (TDB — sous-onglet « Analyse nationale » actif par défaut dans le menu latéral) et explorez les 7 catégories bleues, dont « Suivi des améliorations » et « Gestion des risques »."
                ]
            },
            "ADMIN": {
                "titre": "Démarrage rapide — Administrateur (Siège)",
                "accueil": "Vous arrivez sur la Feuille 1 : Référentiel de contrôle (1 605 PC), et disposez de l’accès exclusif à la Feuille 8 : Gestion des accès & Sauvegarde (déverrouillée automatiquement dès votre connexion).",
                "actions": [
                    "Ouvrez la Feuille 8 (« 8. Gestion des accès ») pour gérer les 40 licences collaborateurs (Onglet 1), sauvegarder/restaurer les données individuelles ou créer des snapshots Cloud (Onglet 2), provisionner les comptes le serveur d’authentification sécurisé (Onglet 3) et modifier de façon exclusive les mots de passe des 41 comptes (Onglet 4).",
                    "Avant toute mise à jour importante de l’application, créez un point de sauvegarde horodaté dans l’Onglet 2 (« Créer un point de sauvegarde maintenant »). Avant livraison officielle, utilisez le bouton rouge « Vider » de l’Onglet 2 pour purger proprement les données de test sans toucher aux 40 comptes ni aux licences.",
                    "Précaution importante : sur votre compte Administrateur, un clic sur « Vider la BDD » en Feuille 5 génère d’abord un auto-snapshot de sécurité sur le serveur Cloud sécurisé avant d’effectuer une suppression globale sur les 41 comptes."
                ]
            }
        }
    },
    "interfaceOverview": {
        "menuItems": [
            {
                "num": "1",
                "nom": "Référentiel de contrôle",
                "fichier": "index.html",
                "profils": [
                    "ADMIN"
                ],
                "desc": "Consultation en cascade des 1 605 PC nationaux, export Excel et envoi vers la Planification. Réservé exclusivement à l’Administrateur."
            },
            {
                "num": "2",
                "nom": "Planification",
                "fichier": "Planification.html",
                "profils": [
                    "ALL"
                ],
                "desc": "Planification des contrôles permanents (FC) : circuit hiérarchique Siège (2 étapes + validation Directeur) ou planification directe régionale."
            },
            {
                "num": "3",
                "nom": "Fiche de Contrôle (FC)",
                "fichier": "FicheControle.html",
                "profils": [
                    "ALL"
                ],
                "desc": "Saisie terrain des constats FC point par point, calcul des taux de conformité, archivage, modification, suivi et suppression."
            },
            {
                "num": "4",
                "nom": "Fiche Vérification Encaisses",
                "fichier": "FicheEncaisses.html",
                "profils": [
                    "ALL"
                ],
                "desc": "Workflow Siège 2 étapes FV + exécution terrain des vérifications d’encaisses (Encaisses.json), archivage, modification et suivi."
            },
            {
                "num": "5",
                "nom": "Base de Données (BDD)",
                "fichier": "BDD.html",
                "profils": [
                    "ALL"
                ],
                "desc": "Consultation unifiée de tous les constats FC & FV accessibles, filtrage 8 axes, exports Excel/PDF/JSON et synchronisation Cloud en temps réel."
            },
            {
                "num": "6",
                "nom": "Tableau de Bord / Analyse & Pilotage",
                "fichier": "TDB.html",
                "profils": [
                    "ALL"
                ],
                "desc": "Pilotage permanent via 3 sous-onglets latéraux (Analyse par centre, Analyse par région, Analyse nationale pour Siège) et 7 catégories bleues uniformes incluant le « Suivi des améliorations »."
            },
            {
                "num": "7",
                "nom": "Guide d’utilisation",
                "fichier": "GuideUtilisation.html",
                "profils": [
                    "ALL"
                ],
                "desc": "Manuel interactif en consultation seule, disponible dans les 41 comptes sans restriction de profil ni de licence."
            },
            {
                "num": "8",
                "nom": "Gestion des accès & Sauvegarde",
                "fichier": "GestionAcces.html",
                "profils": [
                    "ADMIN"
                ],
                "desc": "Espace privé Administrateur (4 onglets) : gestion des 40 licences en temps réel, sauvegarde & restauration individuelle/globale la base Cloud sécurisée (avec bouton « Vider » pour purger les données de test), provisionnement des 40 comptes le serveur d’authentification sécurisé et gestion exclusive des mots de passe."
            }
        ],
        "badgesLegende": [
            {
                "groupe": "Statuts des constats",
                "items": [
                    {
                        "label": "🟡 En cours",
                        "style": "pill-warn",
                        "sens": "Constat saisi ou en cours de traitement / suivi."
                    },
                    {
                        "label": "🟢 Clôturé",
                        "style": "pill-ok",
                        "sens": "Constat traité et clôturé (comptabilisé dans le Taux de Clôture)."
                    },
                    {
                        "label": "🔴 Non clôturé",
                        "style": "pill-err",
                        "sens": "Anomalie demeurant ouverte / non levée (génère une alerte dans le TDB)."
                    }
                ]
            },
            {
                "groupe": "Types de mission & historique",
                "items": [
                    {
                        "label": "🔵 Thématique",
                        "style": "pill-info",
                        "sens": "Contrôle permanent ciblé sur un ou plusieurs processus spécifiques (FC)."
                    },
                    {
                        "label": "🟠 Systématique",
                        "style": "pill-warn",
                        "sens": "Contrôle permanent systématique / périodique (FC)."
                    },
                    {
                        "label": "🟢 Vérification",
                        "style": "pill-ok",
                        "sens": "Mission de Vérification des Encaisses (FV)."
                    },
                    {
                        "label": "✏️ Modifié",
                        "style": "pill-warn",
                        "sens": "Constat existant mis à jour sur place via le bouton Modifier."
                    },
                    {
                        "label": "🔁 Suivi",
                        "style": "pill-purple",
                        "sens": "Nouvelle ligne créée via le bouton Suivi tout en conservant le constat initial intact."
                    }
                ]
            },
            {
                "groupe": "Origine & cloisonnement",
                "items": [
                    {
                        "label": "ESPACE SIÈGE",
                        "style": "pill-gold",
                        "sens": "Compte Siège (Admin, Directeur, Chef de service) bénéficiant d’une visibilité globale."
                    },
                    {
                        "label": "ESPACE RÉGIONAL · <REG>",
                        "style": "pill-info",
                        "sens": "Compte Contrôleur régional cloisonné sur sa région + missions interrégionales."
                    },
                    {
                        "label": "Planifié Siège",
                        "style": "pill-info",
                        "sens": "Mission mandatée par le Siège et diffusée nominativement à un contrôleur."
                    },
                    {
                        "label": "Interrégional / Ctrl: <REG>",
                        "style": "pill-purple",
                        "sens": "Mission effectuée par un contrôleur dans une autre région que sa région d’affectation."
                    }
                ]
            },
            {
                "groupe": "Barème d’Avis Global du Centre (FC & FV)",
                "items": [
                    {
                        "label": "≥ 95 % — Très bonne gestion",
                        "style": "pill-ok",
                        "sens": "Niveau de maîtrise fort (Risque Faible)."
                    },
                    {
                        "label": "80 % à 94,99 % — Bonne gestion",
                        "style": "pill-info",
                        "sens": "Niveau de risque maîtrisé (Risque Modéré)."
                    },
                    {
                        "label": "60 % à 79,99 % — Gestion satisfaisante",
                        "style": "pill-warn",
                        "sens": "Niveau de risque modéré à surveiller (Risque Élevé)."
                    },
                    {
                        "label": "< 60 % — Gestion non satisfaisante",
                        "style": "pill-err",
                        "sens": "Niveau de risque critique ; plan d’action immédiat requis."
                    }
                ]
            }
        ],
        "regleVider": {
            "titre": "Point de vigilance majeur : fonctionnement des boutons « Vider » selon votre profil",
            "admin": "En compte Administrateur (admin-siege), confirmer un bouton « Vider » lié à la base de données génère automatiquement un point de sauvegarde de sécurité (auto-snapshot) sur le serveur Cloud sécurisé, puis supprime les données concernées dans les 41 comptes et sur le serveur sécurisé (restaurables si besoin depuis la Feuille 8). Dans la Feuille 8 (Onglet 2), un bouton « Vider » spécifique permet en outre de purger proprement les données de test, snapshots et journal d’audit avant livraison officielle, sans jamais toucher aux 40 comptes ni aux licences.",
            "nonAdmin": "En compte Directeur, Chef de service ou Contrôleur Régional, confirmer un bouton « Vider » ne supprime JAMAIS aucune donnée sur le serveur ni chez les autres utilisateurs : les lignes sont uniquement masquées dans votre propre compte (masque Cloud individuel fci_user_hidden). En cas d’erreur ou de besoin, l’Administrateur peut restaurer vos données en 1 clic depuis la Feuille 8 (Onglet 2 → « Restaurer données masquées »), autant de fois que nécessaire.",
            "pcIndividuel": "Exception : le bouton « Vider » situé sur une carte Point de Contrôle (PC) individuelle dans la Feuille 3 (FC) ou la Feuille 4 (FV) réinitialise uniquement la saisie en cours sur cet écran, sans aucune modification de la Base de Données."
        }
    },
    "sheets": [
        {
            "id": "login",
            "code": "Écran 0",
            "nom": "Connexion",
            "fichier": "login.html",
            "icone": "fa-right-to-bracket",
            "profils": [
                "ALL"
            ],
            "badgeAcces": "Tous les 41 comptes",
            "badgeClass": "badge-prof-all",
            "objectif": "Sécuriser l’accès à l’application FCI v1.0 via un système d’authentification sécurisé côté serveur (sans aucun mot de passe stocké dans le code source), contrôler en temps réel l’activation de la licence du collaborateur sur le serveur sécurisé et ouvrir une session volatile dédiée dans l’onglet du navigateur.",
            "utilisateurs": [
                {
                    "profil": "Tous les 41 comptes",
                    "droits": "Saisie de l’identifiant FCI et du mot de passe sécurisé attribué. Les 40 comptes collaborateurs doivent avoir une licence « Actif » (gérée en Feuille 8 par l’Administrateur ; le compte admin-siege est toujours exempté). Redirection automatique vers index.html pour admin-siege et vers Planification.html pour les 40 autres comptes."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "En-tête bleu marine",
                    "desc": "Rappel institutionnel « Direction Contrôle Générale · Division Contrôle Permanent · Barid Al-Maghrib » et titre « FCI v1.0 — Accès Sécurisé »."
                },
                {
                    "zone": "Bandeau d’erreur (#loginError)",
                    "desc": "Masqué par défaut ; apparaît en rouge si les identifiants sont rejetés par le serveur d’authentification sécurisé ou si la licence du compte est désactivée par l’Administrateur."
                },
                {
                    "zone": "Formulaire d’authentification",
                    "desc": "Deux champs sécurisés contre l’auto-complétion navigateur (vidés automatiquement au chargement) + bouton « Se connecter »."
                }
            ],
            "illustration": {
                "code": "CAP-00",
                "titre": "Portail de connexion sécurisé — Authentification des 41 comptes",
                "imageSrc": "guide-assets/01_connexion.png",
                "layoutType": "login",
                "markers": [
                    {
                        "num": 1,
                        "label": "Identifiant personnel",
                        "detail": "Saisissez votre matricule officiel (ex. MARRAKECH-001, chef service-001, directeur-001 ou admin-siege)."
                    },
                    {
                        "num": 2,
                        "label": "Mot de passe sécurisé",
                        "detail": "Mot de passe personnel géré exclusivement par l'Administrateur National depuis la Feuille 8."
                    },
                    {
                        "num": 3,
                        "label": "Connexion & ouverture de session",
                        "detail": "Vérifie la licence active, applique votre périmètre Siège/Région et ouvre directement votre espace autorisé."
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Afficher / Masquer (icône œil)",
                    "zone": "Champ Mot de passe",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Bascule l’affichage du mot de passe entre masqué (points) et texte lisible."
                },
                {
                    "nom": "Se connecter",
                    "zone": "Bas du formulaire",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Connexion Internet requise (le serveur d’authentification sécurisé)",
                    "effet": "Vérifie vos identifiants auprès du serveur d’authentification sécurisé, vérifie la licence la base Cloud sécurisée (pour les 40 collaborateurs), ouvre la session avec jeton sécurisé renouvelé automatiquement et redirige vers index.html (Admin) ou Planification.html (autres comptes)."
                }
            ],
            "champs": [
                {
                    "nom": "Nom d’utilisateur",
                    "type": "Texte",
                    "obligatoire": "Oui",
                    "valeurs": "Un des 41 identifiants habilités (ex. CASA-001, chef service-001, admin-siege)",
                    "regles": "Espaces avant/après ignorés, insensible à la casse. Lecture seule levée dès le clic ou le focus (anti-autofill)."
                },
                {
                    "nom": "Mot de passe",
                    "type": "Mot de passe",
                    "obligatoire": "Oui",
                    "valeurs": "Mot de passe confidentiel serveur sécurisé attribué au compte",
                    "regles": "Vérifié côté serveur le serveur d’authentification sécurisé (sensible à la casse ; aucun mot de passe ne figure dans le code source)."
                }
            ],
            "procedures": [
                {
                    "titre": "Se connecter à son compte FCI",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Cliquez dans le champ « Nom d’utilisateur » et saisissez votre identifiant (ex. CASA-001).",
                        "Cliquez dans « Mot de passe » et saisissez le mot de passe confidentiel qui vous a été transmis (utilisez l’icône œil en cas de doute).",
                        "Cliquez sur « Se connecter » (ou appuyez sur Entrée) et patientez 1 seconde le temps de la vérification serveur sécurisée."
                    ],
                    "resultat": "Ouverture immédiate de votre espace avec synchronisation la base Cloud sécurisée automatique (Feuille 1 et Feuille 8 pour l’Administrateur, Feuille 2 pour les 40 collaborateurs)."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "erreur",
                    "titre": "Message : « Nom d’utilisateur ou mot de passe incorrect. »",
                    "detail": "Identifiant inexistant, espace manquant dans « chef service-00X », ou erreur de casse dans le mot de passe sécurisé.",
                    "solution": "Vérifiez l’orthographe exacte (notamment LAYOUNE-00X sans double A et l’espace dans chef service-00X) et vérifiez la saisie avec l’icône œil."
                },
                {
                    "type": "erreur",
                    "titre": "Message : « Votre compte est actuellement désactivé par l’administrateur. »",
                    "detail": "Les identifiants sont valides, mais la licence du collaborateur est à l’état « Désactivé » dans la Feuille 8 (serveur sécurisé).",
                    "solution": "Contactez l’Administrateur afin qu’il active votre compte dans « 8. Gestion des accès » (Onglet 1 : Licences & Accès)."
                },
                {
                    "type": "precaution",
                    "titre": "Session volatile & surveillance temps réel",
                    "detail": "Fermer l’onglet ou le navigateur ferme automatiquement votre session. De plus, si un compte est désactivé en cours de session, il est déconnecté automatiquement sous 60 secondes.",
                    "solution": "Utilisez toujours le bouton rouge « Déconnexion » dans la barre latérale lorsque vous quittez un poste partagé."
                }
            ]
        },
        {
            "id": "index",
            "code": "Feuille 1",
            "nom": "Référentiel de contrôle",
            "fichier": "index.html",
            "icone": "fa-book-open",
            "profils": [
                "ADMIN"
            ],
            "badgeAcces": "Administrateur uniquement",
            "badgeClass": "badge-prof-admin",
            "objectif": "Consulter en cascade hiérarchique le Référentiel National de contrôle permanent (1 605 points de contrôle répartis sur 33 processus, 413 risques et 444 contrôles), sélectionner des points de contrôle, les exporter en Excel/PDF ou les transférer directement vers la Feuille 2 (Planification).",
            "utilisateurs": [
                {
                    "profil": "Administrateur (admin-siege)",
                    "droits": "Accès complet à toutes les fonctionnalités de la feuille."
                },
                {
                    "profil": "Directeur, Chefs de service et Contrôleurs",
                    "droits": "Accès interdit : le lien « 1. Référentiel de contrôle » est masqué dans le menu latéral et tout accès direct à index.html redirige automatiquement vers Planification.html. (Les Chefs de service et le Directeur accèdent au référentiel directement dans l’Étape 1 de Planification.html.)"
                }
            ],
            "interfaceZones": [
                {
                    "zone": "En-tête & statut BDD",
                    "desc": "Affiche le badge vert « BDD à jour (1605 PC) » (ou rouge si referentiel.json est absent) et les boutons Actualiser / Vider."
                },
                {
                    "zone": "Carte « Filtrage en cascade hiérarchique »",
                    "desc": "3 listes déroulantes liées (Processus → Risque → Contrôle) avec compteurs, description du filtre actif, « Vider filtres » et « Afficher PC (N PC) »."
                },
                {
                    "zone": "Carte Tableau des Points de Contrôle",
                    "desc": "Barre d’outils (Sélectionner/Désélectionner tout, compteur de points cochés, Vider, Imprimer PDF, Excel, Planification), tableau scrollable 5 colonnes et pied de tableau."
                }
            ],
            "illustration": {
                "code": "CAP-01",
                "titre": "Feuille 1 : Référentiel de contrôle (1 605 PC) & Mode démo",
                "imageSrc": "guide-assets/02_referentiel_demo.png",
                "layoutType": "referentiel",
                "markers": [
                    {
                        "num": 1,
                        "label": "Bouton « Mode démo » (nouveau)",
                        "detail": "Charge 4 scénarios réalistes en boucle (sélectionne un processus, affiche et coche 4 PC en mémoire sans écrire en BDD)."
                    },
                    {
                        "num": 2,
                        "label": "Filtrage en cascade hiérarchique",
                        "detail": "Sélectionnez Processus → Risque → Contrôle pour cibler précisément les points de contrôle à auditer."
                    },
                    {
                        "num": 3,
                        "label": "Sélection des Points de Contrôle",
                        "detail": "Cochez les PC à intégrer à votre mission (compteur en temps réel en haut et en bas du tableau)."
                    },
                    {
                        "num": 4,
                        "label": "Passage vers la Planification",
                        "detail": "Transfère les PC cochés vers la Feuille 2 (Planification) ; exports Excel et PDF également disponibles."
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Mode démo",
                    "role": "Charge en boucle 4 scénarios réalistes (sélectionne un processus du référentiel, affiche et coche 4 PC en mémoire sans écrire en BDD).",
                    "profils": [
                        "ADMIN"
                    ]
                },
                {
                    "nom": "Actualiser",
                    "zone": "En-tête",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Recharge entièrement la page et relit referentiel.json."
                },
                {
                    "nom": "Vider (En-tête, Filtrage et Tableau)",
                    "zone": "En-tête / Carte Filtres / Barre Tableau",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Toujours actif (avec confirmation)",
                    "effet": "ATTENTION : ces 3 boutons appellent tous la purge globale Admin (FCIDatabase.viderDonneesEspace(\"ALL\")), qui supprime toutes les données BDD des 41 comptes, puis vide la sélection et réinitialise les filtres."
                },
                {
                    "nom": "Vider filtres",
                    "zone": "Carte Filtrage",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Remet les 3 listes déroulantes à vide et vide l’affichage du tableau, sans toucher à la BDD ni aux points déjà cochés en mémoire."
                },
                {
                    "nom": "Afficher PC (N PC)",
                    "zone": "Carte Filtrage",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Affiche dans le tableau tous les PC correspondant aux filtres choisis (ou les 1 605 PC si aucun processus n’est sélectionné)."
                },
                {
                    "nom": "Sélectionner tout / Désélectionner tout",
                    "zone": "Barre Tableau",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Actif quand des PC sont affichés",
                    "effet": "Coche ou décoche l’ensemble des PC actuellement filtrés dans le tableau (le panier cumule les sélections sur plusieurs processus)."
                },
                {
                    "nom": "Imprimer PDF",
                    "zone": "Barre Tableau",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Ouvre l’impression navigateur en masquant la barre latérale et les filtres."
                },
                {
                    "nom": "Télécharger format Excel",
                    "zone": "Barre Tableau",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Au moins 1 PC coché",
                    "effet": "Télécharge FCI_Points_Controle_Selectionnes.xlsx (onglet « Points de Contrôle ») contenant uniquement les PC sélectionnés."
                },
                {
                    "nom": "Planification",
                    "zone": "Barre Tableau",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Au moins 1 PC coché",
                    "effet": "Enregistre les PC cochés en mémoire temporaire de session et ouvre Planification.html."
                }
            ],
            "champs": [
                {
                    "nom": "1. Processus",
                    "type": "Liste déroulante",
                    "obligatoire": "Facultatif",
                    "valeurs": "33 processus triés alphabétiquement issus de referentiel.json",
                    "regles": "Déverrouille et alimente « 2. Intitulé du risque » ; met à jour le compteur du bouton « Afficher PC »."
                },
                {
                    "nom": "2. Intitulé du risque",
                    "type": "Liste déroulante",
                    "obligatoire": "Facultatif",
                    "valeurs": "Risques du processus sélectionné",
                    "regles": "Désactivé tant qu’aucun processus n’est choisi. Déverrouille « 3. Intitulé contrôle »."
                },
                {
                    "nom": "3. Intitulé contrôle",
                    "type": "Liste déroulante",
                    "obligatoire": "Facultatif",
                    "valeurs": "Contrôles du couple (Processus, Risque)",
                    "regles": "Désactivé tant qu’aucun risque n’est choisi."
                },
                {
                    "nom": "Cases à cocher (maître & lignes)",
                    "type": "Checkbox",
                    "obligatoire": "Au moins 1 pour Excel/Planification",
                    "valeurs": "Coché / Décoché",
                    "regles": "Les PC sélectionnés persistent lorsqu’on change de filtre afin de composer une sélection multi-processus."
                }
            ],
            "procedures": [
                {
                    "titre": "Sélectionner des PC et les envoyer en Planification (Admin)",
                    "profils": [
                        "ADMIN"
                    ],
                    "etapes": [
                        "Sélectionnez un Processus (et éventuellement un Risque puis un Contrôle).",
                        "Cliquez sur « Afficher PC » pour charger les lignes dans le tableau.",
                        "Cochez les PC souhaités (ou cliquez sur « Sélectionner tout »). Répétez sur d’autres processus si besoin.",
                        "Cliquez sur « Planification » (ou « Télécharger format Excel » pour un export)."
                    ],
                    "resultat": "Le compteur jaune affiche le total de PC cochés ; le clic sur « Planification » transfère automatiquement ce panier dans la Feuille 2."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "Précaution critique : ne pas confondre « Vider filtres » et « Vider »",
                    "detail": "Les boutons rouges « Vider » (même dans la carte Filtrage ou Tableau) lancent une suppression globale de toute la BDD sur les 41 comptes en mode Administrateur.",
                    "solution": "Pour simplement réinitialiser votre recherche de processus, cliquez exclusivement sur le bouton blanc « Vider filtres »."
                },
                {
                    "type": "erreur",
                    "titre": "Badge rouge « referentiel.json introuvable »",
                    "detail": "L’application a été ouverte en fichier local (file://) empêchant le chargement sécurisé des fichiers, ou le fichier referentiel.json manque.",
                    "solution": "Accédez à l’application via son serveur web (portail web officiel sécurisé) et vérifiez la présence de referentiel.json."
                },
                {
                    "type": "erreur",
                    "titre": "Alerte « Veuillez sélectionner au moins un point... »",
                    "detail": "Clic sur Excel ou Planification alors que le compteur est à 0.",
                    "solution": "Affichez au moins un processus et cochez une ou plusieurs lignes avant d’exporter ou transférer."
                }
            ]
        },
        {
            "id": "planification",
            "code": "Feuille 2",
            "nom": "Planification",
            "fichier": "Planification.html",
            "icone": "fa-calendar-check",
            "profils": [
                "ALL"
            ],
            "badgeAcces": "Tous profils (vues adaptées)",
            "badgeClass": "badge-prof-all",
            "objectif": "Organiser les missions de Contrôle permanent (FC exclusivement — les vérifications d’encaisses FV se planifient en Feuille 4). Côté Siège, elle pilote le circuit hiérarchique complet (préparation multi-processus → validation & notification Directeur → diffusion nominative aux contrôleurs → suivi). Côté Régional, elle permet d’exécuter les missions reçues du Siège ou de créer une planification directe.",
            "utilisateurs": [
                {
                    "profil": "Chef de service (Siège)",
                    "droits": "Voit la bannière Notifications Siège, le Workflow 2 étapes (préparation, soumission, et diffusion de SES propres campagnes validées) et le suivi global Siège (+ bouton Exécuter FC s’il est lui-même affecté)."
                },
                {
                    "profil": "Directeur (directeur-001)",
                    "droits": "Accès complet à l’Espace Directeur (modification inline des affectations sur campagnes SOUMISE/VALIDEE, ajout/retrait de lignes, Validation/Revalidation, Notification des collaborateurs), Workflow 2 étapes (peut aussi diffuser) et suivi global Siège."
                },
                {
                    "profil": "Administrateur (admin-siege)",
                    "droits": "Workflow 2 étapes (peut préparer, soumettre et diffuser toute campagne validée), Espace Directeur en lecture seule (s’il existe ≥ 1 campagne), Notifications Siège et suivi global Siège."
                },
                {
                    "profil": "Contrôleur Régional",
                    "droits": "Ne voit ni les notifications Siège, ni l’Espace Directeur, ni le Workflow Siège. Voit ses missions mandatées par le Siège (tableau avec bouton « Exécuter FC ») et le formulaire « Informations Générales de la Mission » pour une planification directe."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "Bannière Notifications Siège (Siège seul)",
                    "desc": "Affiche les notifications officielles émises par le Directeur après validation d’une campagne FC, avec compteur de non lues, tableau récapitulatif des affectations et bouton « Marquer comme lue »."
                },
                {
                    "zone": "Espace Directeur (Directeur + lecture seule Admin)",
                    "desc": "Compteurs (en attente, validées, diffusées), cartes de campagnes avec tableau d’affectations éditable en ligne (pour le Directeur), panneaux dépliables « Voir Référentiel » et « Historique »."
                },
                {
                    "zone": "Workflow Siège 2 étapes (Siège seul)",
                    "desc": "Onglet 1 (Préparation multi-processus depuis referentiel.json + bouton compteur PC + composition du lot d’affectations avec filtre centres non contrôlés cette année + liste des propositions soumises) et Onglet 2 (Diffusion des campagnes validées avec pastille de compteur)."
                },
                {
                    "zone": "Suivi des Contrôles Planifiés (Tous — adapté)",
                    "desc": "Tableau 8 colonnes : vision globale de toutes les planifications FC pour le Siège ; vision strictement nominative des missions diffusées qui lui sont assignées pour un Contrôleur."
                },
                {
                    "zone": "Bandeau 4 KPI + Formulaire Régional + Liste des PC",
                    "desc": "4 compteurs temps réel (Processus, Risques, Contrôles, PC cochés), formulaire 6 champs (Contrôleur seul), barre d’outils PC, blocs dépliés par processus avec cases à cocher et bouton final « Lancer la Fiche de Contrôle »."
                }
            ],
            "illustration": {
                "code": "CAP-02",
                "titre": "Feuille 2 : Planification des missions — Circuit 2 étapes & Mode démo",
                "imageSrc": "guide-assets/03_planification_demo.png",
                "layoutType": "planification",
                "markers": [
                    {
                        "num": 1,
                        "label": "Bouton « Mode démo » (nouveau)",
                        "detail": "Pré-remplit automatiquement une campagne Siège ou une mission régionale réaliste sans soumettre ni écrire en BDD."
                    },
                    {
                        "num": 2,
                        "label": "Navigation 2 étapes (Siège)",
                        "detail": "Étape 1 : Préparation & soumission au Directeur ; Étape 2 : Diffusion ciblée des campagnes validées."
                    },
                    {
                        "num": 3,
                        "label": "Sélection Multi-Processus",
                        "detail": "Ajoutez un ou plusieurs processus du référentiel national communs à toutes les affectations de la campagne."
                    },
                    {
                        "num": 4,
                        "label": "Centres éligibles & Interrégional",
                        "detail": "Propose par défaut les centres non encore contrôlés dans l'année et autorise toute affectation interrégionale."
                    },
                    {
                        "num": 5,
                        "label": "Soumission & Contrôle de suppression",
                        "detail": "Soumet la campagne au Directeur ; toute suppression de planification est protégée par la règle des 4 parties et tracée dans l'Historique."
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Mode démo",
                    "role": "Pré-remplit un scénario réaliste adapté au profil connecté (campagne Siège ou mission régionale) sans soumettre ni modifier la BDD.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "Actualiser",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Réhydrate la BDD locale puis recharge la page (attention : efface un lot d’affectations non encore soumis)."
                },
                {
                    "nom": "1 — Préparation et validation / 2 — Diffusion validée",
                    "zone": "Workflow Siège",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Comptes Siège",
                    "effet": "Bascule entre la préparation/soumission d’une campagne et la diffusion des campagnes validées."
                },
                {
                    "nom": "Processus sélectionné : N PC / Ajouter ce processus à la campagne",
                    "zone": "Étape 1A (Siège)",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "1 processus sélectionné",
                    "effet": "Ajoute les PC filtrés (sans doublon) à la campagne courante et les coche automatiquement."
                },
                {
                    "nom": "Ajouter une affectation",
                    "zone": "Étape 1B (Siège)",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Centre, Contrôleur et Dates valides",
                    "effet": "Empile une ligne d’affectation dans le lot en cours (répétable pour plusieurs centres/contrôleurs)."
                },
                {
                    "nom": "Soumettre pour validation",
                    "zone": "Étape 1B (Siège)",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "≥ 1 PC coché et ≥ 1 affectation valide",
                    "effet": "Enregistre une campagne au statut SOUMISE destinée à directeur-001 (avec synchronisation Cloud immédiate) et réinitialise le formulaire."
                },
                {
                    "nom": "Valider la planification / Enregistrer & revalider",
                    "zone": "Espace Directeur",
                    "profils": [
                        "DIRECTEUR"
                    ],
                    "conditions": "Campagne SOUMISE ou VALIDEE, toutes lignes complètes",
                    "effet": "Passe la campagne au statut VALIDEE, enregistre l’historique et la rend disponible à l’Étape 2."
                },
                {
                    "nom": "Notifier / Renotifier les collaborateurs",
                    "zone": "Espace Directeur",
                    "profils": [
                        "DIRECTEUR"
                    ],
                    "conditions": "Campagne VALIDEE ou DIFFUSEE",
                    "effet": "Diffuse une notification officielle (avec tableau des affectations) à tous les 7 comptes Siège."
                },
                {
                    "nom": "Ajouter / Retirer une affectation (Directeur)",
                    "zone": "Espace Directeur",
                    "profils": [
                        "DIRECTEUR"
                    ],
                    "conditions": "Statut SOUMISE ou VALIDEE (min. 1 ligne conservée)",
                    "effet": "Permet au Directeur d’ajuster le périmètre avant validation/revalidation."
                },
                {
                    "nom": "Voir Référentiel / Historique",
                    "zone": "Cartes Campagnes",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Toujours actif sur la campagne",
                    "effet": "Déplie ou replie la liste des PC partagés ou le journal chronologique des actions."
                },
                {
                    "nom": "Diffuser les missions",
                    "zone": "Étape 2 (Siège)",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Campagne VALIDEE (Chef de service : ses propres campagnes uniquement)",
                    "effet": "Crée les missions individuelles DIFFUSEE dans db.planifications pour chaque contrôleur désigné."
                },
                {
                    "nom": "Exécuter FC",
                    "zone": "Tableau Suivi Planifications",
                    "profils": [
                        "CONTROLEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Mission assignée au compte et non Réalisée",
                    "effet": "Passe la planification en statut EN_COURS, précharge automatiquement la mission et ouvre FicheControle.html."
                },
                {
                    "nom": "Supprimer (icône corbeille planification)",
                    "zone": "Tableau Suivi Siège",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Vue Siège uniquement",
                    "effet": "Supprime immédiatement la planification de la BDD (avec synchronisation Cloud immédiate), sans boîte de confirmation."
                },
                {
                    "nom": "Sélectionner tout / Désélectionner tout / Retirer le Processus",
                    "zone": "Barre d’outils & blocs PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "PC présents",
                    "effet": "Ajuste les PC cochés (ou retire un processus/PC du panier courant)."
                },
                {
                    "nom": "Imprimer PDF / Télécharger format Excel",
                    "zone": "Barre d’outils PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "≥ 1 PC coché pour l’export",
                    "effet": "Lance l’impression ou télécharge un fichier CSV compatible Excel (Planification_Mission_AAAA-MM-JJ.csv, séparateur point-virgule)."
                },
                {
                    "nom": "Lancer la Fiche de Contrôle",
                    "zone": "Bas de page",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Champs mission complets et ≥ 1 PC coché",
                    "effet": "Enregistre une mission directe dans db.missions, transfère les PC vers FicheControle.html et ouvre la fiche."
                },
                {
                    "nom": "Vider (Header, Siège, Régional, Toolbar, Notifs, Directeur, Suivi)",
                    "zone": "Divers sous-espaces",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Confirmation obligatoire",
                    "effet": "Purge globale (Admin) ou masquage compte uniquement (autres profils) selon le périmètre du bouton."
                }
            ],
            "champs": [
                {
                    "nom": "Processus / Risque / Contrôle (Étape 1A)",
                    "type": "3 listes en cascade",
                    "obligatoire": "Processus obligatoire pour ajouter",
                    "valeurs": "Issus de referentiel.json (33 processus)",
                    "regles": "Risque et Contrôle sont facultatifs (tous inclus par défaut)."
                },
                {
                    "nom": "Type de contrôle (Étape 1B)",
                    "type": "Liste déroulante",
                    "obligatoire": "Oui",
                    "valeurs": "Thématique (défaut), Systématique",
                    "regles": "Commun à toutes les affectations de la campagne."
                },
                {
                    "nom": "Afficher aussi les centres déjà contrôlés cette année",
                    "type": "Case à cocher",
                    "obligatoire": "Facultatif",
                    "valeurs": "Décoché par défaut",
                    "regles": "Par défaut, masque les centres déjà présents dans les contrôles FC de l’année civile en cours."
                },
                {
                    "nom": "Centre ciblé * & Région (auto) *",
                    "type": "Liste + Texte readonly",
                    "obligatoire": "Oui",
                    "valeurs": "143 centres réseau (10 régions) + 5 entités Siège",
                    "regles": "La région est renseignée automatiquement à la sélection du centre."
                },
                {
                    "nom": "Contrôleur affecté *",
                    "type": "Liste déroulante",
                    "obligatoire": "Oui",
                    "valeurs": "34 contrôleurs régionaux + 5 Chefs de service",
                    "regles": "L’affectation hors région est autorisée et signalée par un badge « Affectation interrégionale »."
                },
                {
                    "nom": "Date début * & Date fin de contrôle *",
                    "type": "Dates",
                    "obligatoire": "Oui",
                    "valeurs": "Format date (défaut : aujourd’hui)",
                    "regles": "Date fin doit être postérieure ou égale à Date début."
                },
                {
                    "nom": "Formulaire Régional (6 champs)",
                    "type": "Listes + Dates + Texte",
                    "obligatoire": "Tous obligatoires",
                    "valeurs": "Région (pré-remplie, modifiable), Entité, Type (Thématique/Systématique), Début, Fin, Nom du/des contrôleurs",
                    "regles": "Visible uniquement pour les Contrôleurs régionaux."
                }
            ],
            "procedures": [
                {
                    "titre": "Préparer et soumettre une campagne FC au Directeur (Siège)",
                    "profils": [
                        "CHEF_SERVICE",
                        "ADMIN",
                        "DIRECTEUR"
                    ],
                    "etapes": [
                        "Dans l’Étape 1A, sélectionnez un ou plusieurs processus (et éventuellement risques/contrôles) puis cliquez sur « Ajouter ce processus à la campagne ».",
                        "Vérifiez les PC cochés dans le tableau en bas de page et décochez ceux non retenus.",
                        "Dans l’Étape 1B, choisissez le Type de contrôle, le Centre ciblé, le Contrôleur affecté, les Dates début/fin et cliquez sur « Ajouter une affectation » pour chaque mission.",
                        "Cliquez sur « Soumettre pour validation »."
                    ],
                    "resultat": "Message de confirmation : la campagne apparaît dans les propositions en attente chez directeur-001."
                },
                {
                    "titre": "Valider, notifier puis diffuser une campagne FC (Directeur → Auteur)",
                    "profils": [
                        "DIRECTEUR",
                        "CHEF_SERVICE",
                        "ADMIN"
                    ],
                    "etapes": [
                        "Directeur : dans l’Espace Directeur, vérifiez ou ajustez en ligne les affectations puis cliquez sur « Valider la planification ».",
                        "Directeur : cliquez ensuite sur « Notifier les collaborateurs » pour informer les 7 comptes Siège.",
                        "Chef de service auteur (ou Directeur / Admin) : ouvrez l’onglet « 2 — Diffusion de la planification validée » et cliquez sur « Diffuser les missions »."
                    ],
                    "resultat": "Chaque contrôleur affecté reçoit immédiatement sa mission dans son tableau « Contrôles planifiés » et dans sa Fiche de Contrôle."
                },
                {
                    "titre": "Exécuter une mission reçue du Siège ou planifier directement (Contrôleur)",
                    "profils": [
                        "CONTROLEUR"
                    ],
                    "etapes": [
                        "Pour une mission Siège : repérez la ligne dans votre tableau de suivi et cliquez sur « Exécuter FC ».",
                        "Pour un contrôle direct : vérifiez les PC cochés, renseignez les 6 champs de « Informations Générales de la Mission » et cliquez sur « Lancer la Fiche de Contrôle »."
                    ],
                    "resultat": "Redirection automatique vers FicheControle.html avec la mission préchargée."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "Brouillons volatils avant soumission",
                    "detail": "Le lot d’affectations en préparation et les cases décochées sont en mémoire temporaire : cliquer sur « Actualiser » (ou F5) avant soumission les réinitialise.",
                    "solution": "Terminez et soumettez votre campagne avant d’actualiser la page."
                },
                {
                    "type": "precaution",
                    "titre": "Suppression immédiate d’une planification diffusée (Siège)",
                    "detail": "Le bouton corbeille du tableau Suivi Siège supprime la ligne sans boîte de confirmation.",
                    "solution": "Vérifiez bien la ligne ciblée avant de cliquer sur la corbeille."
                },
                {
                    "type": "precaution",
                    "titre": "Portée des boutons « Vider »",
                    "detail": "Le bouton « Vider » de la barre d’outils PC vide/masque l’ensemble du périmètre Planification FC (et pas uniquement les coches locales).",
                    "solution": "Pour simplement décocher les PC sans toucher à la BDD, utilisez « Désélectionner tout »."
                },
                {
                    "type": "erreur",
                    "titre": "Alerte « La date fin de contrôle doit être postérieure ou égale à la date début. »",
                    "detail": "Date de fin antérieure à la date de début dans l’Étape 1.",
                    "solution": "Corrigez la date de fin pour qu’elle soit supérieure ou égale à la date de début."
                }
            ]
        },
        {
            "id": "fichecontrole",
            "code": "Feuille 3",
            "nom": "Fiche de Contrôle (FC)",
            "fichier": "FicheControle.html",
            "icone": "fa-clipboard-check",
            "profils": [
                "ALL"
            ],
            "badgeAcces": "Tous profils (vues adaptées)",
            "badgeClass": "badge-prof-all",
            "objectif": "Exécuter sur le terrain une mission de Contrôle permanent (FC) : évaluer chaque Point de Contrôle (Population, Échantillon, OK, KO calculé, Taux de Conformité calculé, Statut, Constat, Recommandation, Avis), archiver/modifier/suivre/supprimer PC par PC dans la BDD et calculer l’avis global du centre.",
            "utilisateurs": [
                {
                    "profil": "Contrôleur Régional",
                    "droits": "Bénéficie du panneau « Mes Missions Planifiées & Diffusées par le Siège » (avec préchargement automatique de la première mission à exécuter) et des onglets de filtrage par processus lorsque la mission en compte plusieurs. L’espace Modification BDD est limité à sa région et à ses missions interrégionales."
                },
                {
                    "profil": "Siège (Admin, Directeur, Chefs de service)",
                    "droits": "Saisie complète et accès global à l’espace Modification / Suivi BDD (Siège + toutes régions). Les tuiles de missions diffusées contrôleur et les onglets processus ne s’affichent pas côté Siège."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "En-tête d’actions",
                    "desc": "Boutons Actualiser, Vider, Export Excel, Imprimer / PDF."
                },
                {
                    "zone": "Mes Missions Diffusées (Contrôleur seul)",
                    "desc": "Tuiles cliquables des missions FC diffusées par le Siège avec avancement (À exécuter / En cours X/Y PC / Réalisée) et bouton « Charger cette mission »."
                },
                {
                    "zone": "Espace Saisie de la Mission",
                    "desc": "7 champs de métadonnées (Région, Centre, Date contrôle, Dates début/fin, Contrôleur, Type), badges « Planifié par le Siège » / « Mission interrégionale » et pilule date."
                },
                {
                    "zone": "Espace Modification / Suivi & Suppression (Source BDD)",
                    "desc": "Compteur de constats FC accessibles, bandeau de retour d’opération (#searchStatus), 4 filtres croisés (Date, Région, Site, Processus), boutons Réinitialiser et « Charger depuis BDD »."
                },
                {
                    "zone": "KPI, Cartes PC & Synthèse globale",
                    "desc": "4 KPI (TC Moyen Centre, Clôturés, Non Clôturés, En cours), onglets processus (Contrôleur si >1 processus), cartes PC avec 5 boutons individuels et encadré final « Taux moyen du centre & Avis global »."
                },
                {
                    "zone": "Agent Contrôleur IA (AC) — Copilote Multi-PC",
                    "desc": "Panneau IA intégré au-dessus des PC : sélecteur de PC ciblé (un PC précis ou Tous les PC), brouillon rapide, dictée vocale FR/Darija & import audio, rédaction Audit Senior (Constat & Recommandation SMART) et contrôle qualité avant archivage."
                }
            ],
            "illustration": {
                "code": "CAP-03",
                "titre": "Feuille 3 : Fiche de Contrôle (FC) — Mode démo, Permissions 4-parties & Traçabilité",
                "imageSrc": "guide-assets/04_fiche_controle_demo.png",
                "layoutType": "fichecontrole",
                "markers": [
                    {
                        "num": 1,
                        "label": "Bouton « Mode démo » (nouveau)",
                        "detail": "Simule 4 scénarios de contrôle terrain réalistes (respecte la région du contrôleur connecté, zéro écriture BDD tant que non archivé)."
                    },
                    {
                        "num": 2,
                        "label": "Bandeau Mode démo non destructif",
                        "detail": "Confirme le scénario actif, la région et le centre simulé sans impacter aucune fiche enregistrée en BDD."
                    },
                    {
                        "num": 3,
                        "label": "Recherche BDD & Chargement fiche",
                        "detail": "Permet de rappeler une fiche existante pour correction, suivi (2ᵉ contrôle) ou suppression sécurisée."
                    },
                    {
                        "num": 4,
                        "label": "Bouton « Archiver » par PC",
                        "detail": "Enregistre le PC dans la BDD centralisée temps réel et inscrit automatiquement l'action dans l'Historique nominatif."
                    },
                    {
                        "num": 5,
                        "label": "Modifier / Suivi / Supprimer protégés",
                        "detail": "Strictement réservés au contrôleur auteur, à sa région, à la région cible (interrégional) ou au Siège ; cadenas « Lecture seule » pour tout autre compte."
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Mode démo",
                    "role": "Charge 4 scénarios réalistes de contrôle terrain en boucle (respecte la région du contrôleur connecté ; zéro écriture BDD tant que non archivé).",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "Charger cette mission / Mission active",
                    "zone": "Tuiles missions diffusées",
                    "profils": [
                        "CONTROLEUR"
                    ],
                    "conditions": "Mission FC diffusée au contrôleur",
                    "effet": "Charge les PC restants de la mission, passe son statut de PLANIFIEE à EN_COURS et hydrate les PC éventuellement déjà archivés."
                },
                {
                    "nom": "Charger depuis BDD / Réinitialiser filtres",
                    "zone": "Espace Modification BDD",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Au moins 1 des 4 filtres choisi",
                    "effet": "Charge dans la fiche tous les constats FC correspondant aux critères afin de les modifier, suivre ou supprimer."
                },
                {
                    "nom": "Archiver (sur un PC)",
                    "zone": "Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Champs obligatoires valides (Région, Centre, Contrôleur, Échant. > 0, Constat, Recommandation)",
                    "effet": "Enregistre ce PC dans db.constatsControle et db.missions, le retire immédiatement de la fiche (les autres PC restent intacts) et synchronise immédiatement avec la base Cloud sécurisée."
                },
                {
                    "nom": "Modifier (sur un PC)",
                    "zone": "Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "PC modifié par rapport à son état initial chargé + champs valides",
                    "effet": "Met à jour le constat existant en BDD en le marquant « Modifié » (isModifie: true), retire le PC de la fiche et synchronise immédiatement avec la base Cloud sécurisée."
                },
                {
                    "nom": "Suivi (sur un PC)",
                    "zone": "Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "PC modifié + champs valides",
                    "effet": "Conserve intacte la ligne initiale en BDD et ajoute une NOUVELLE ligne de suivi (isSuivi: true), retire le PC de la fiche et synchronise immédiatement avec la base Cloud sécurisée."
                },
                {
                    "nom": "Vider (sur un PC)",
                    "zone": "Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif, sans confirmation",
                    "effet": "Remet à zéro uniquement la saisie locale de ce PC (Pop/Ech/OK/KO/TC = 0, Statut = En cours, textes vides). Ne touche PAS à la BDD."
                },
                {
                    "nom": "Supprimer (sur un PC)",
                    "zone": "Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Boîte de confirmation obligatoire",
                    "effet": "Retire le PC de la fiche ; s’il provenait de la BDD, le supprime physiquement de db.constatsControle (avec synchronisation Cloud immédiate)."
                },
                {
                    "nom": "Imprimer / PDF",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Imprime proprement la fiche en masquant la barre latérale, les filtres BDD et les boutons."
                },
                {
                    "nom": "Vider (En-tête, Saisie, Modif BDD, Missions)",
                    "zone": "En-tête / Cartes",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Confirmation obligatoire",
                    "effet": "ATTENTION : appelle FCIDatabase.viderDonneesEspace(\"FC\" ou \"SUIVI_PLANIF_FC\") qui purge (Admin) ou masque (autres comptes) la BDD FC."
                },
                {
                    "nom": "🤖 AC IA (sur chaque carte PC)",
                    "role": "Cible immédiatement le PC correspondant dans le panneau Agent Contrôleur IA (AC) pour rédiger, reformuler ou contrôler sa qualité.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "⚡ Générer le PC de A à Z",
                    "role": "Extrait POP, ECH, OK, KO, TC (%) depuis le brouillon (saisie ou dictée vocale FR/Darija) et rédige Constat + Recommandation SMART en style Audit Senior. Bloque en rouge si ECH > POP.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "📝 Rédiger Constat FCI",
                    "role": "Rédige ou enrichit uniquement le Constat FCI à partir du brouillon et de POP/ECH/OK/KO/TC, sans modifier la Recommandation ni l’Avis du Chef de Centre.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "💡 Recommandation SMART",
                    "role": "Propose et applique une Recommandation SMART adaptée au processus et au TC (%), sans modifier l’Avis du Chef de Centre.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "✨ Améliorer ma saisie manuelle / 🔄 Reformuler",
                    "role": "Reformule et élève votre saisie manuelle (Constat, Recommandation, PC ou Tous les PC) avec bouton « ↩ Version précédente ».",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "💬 Proposer votre amélioration (✓ Valider)",
                    "role": "Dialogue interactif avec AC : cliquez sur « ✓ Valider » pour appliquer immédiatement la modification ciblée sur le Constat ou la Recommandation, avec annulation « ↩ Version précédente ».",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "🎤 Dictée vocale (FR / Darija) & 📎 Import audio",
                    "role": "Transcrit la voix ou une note vocale WhatsApp/téléphone (Audio IA Darija+FR via gemini-3.1-flash-lite-preview ou dictée directe FR) à raison d’un élément par ligne (« - ... ») sans répétition.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "✅ Contrôle qualité IA / 🔍 Doublons / 🔁 Aide suivi",
                    "role": "Vérifie la cohérence mathématique (POP/ECH/OK/KO/TC) avant archivage, détecte les récurrences multi-années en BDD et assiste le suivi 2ᵉ contrôle (Avis Chef de Centre lu en lecture seule).",
                    "profils": [
                        "ALL"
                    ]
                }
            ],
            "champs": [
                {
                    "nom": "Région * / Centre * / Contrôleur *",
                    "type": "2 listes + Texte",
                    "obligatoire": "Oui",
                    "valeurs": "11 régions, 140 centres, nom du contrôleur",
                    "regles": "Changer la région vide le champ Centre. Obligatoires pour Archiver / Modifier / Suivi."
                },
                {
                    "nom": "Date contrôle * / Dates début & fin / Type",
                    "type": "3 Dates + Liste",
                    "obligatoire": "Date contrôle recommandée",
                    "valeurs": "Type : Thématique ou Systématique",
                    "regles": "Attention : modifier « Date contrôle * » dans l’en-tête met à jour la date individuelle de TOUS les PC ouverts sur la fiche."
                },
                {
                    "nom": "Date PC * & Statut PC *",
                    "type": "Date + Liste",
                    "obligatoire": "Oui",
                    "valeurs": "CLOTURE (Clôturé), NON_CLOTURE (Non clôturé), EN_COURS (En cours)",
                    "regles": "La date individuelle d’un PC peut être ajustée indépendamment."
                },
                {
                    "nom": "Pop. * / Échant. * / OK * / KO (calculé)",
                    "type": "Nombres ≥ 0",
                    "obligatoire": "Échant. > 0 obligatoire",
                    "valeurs": "Entiers positifs",
                    "regles": "Échantillon ≤ Population (si Pop. > 0). OK est plafonné à Échantillon. KO = max(0, Échant. - OK). Conformité = (OK / Échant.) × 100."
                },
                {
                    "nom": "Constat * / Recommandation * / Avis Responsable",
                    "type": "3 Zones de texte",
                    "obligatoire": "Constat & Recommandation obligatoires",
                    "valeurs": "Texte libre",
                    "regles": "L’Avis du Responsable est facultatif. Toute saisie est sauvegardée automatiquement en brouillon local."
                }
            ],
            "procedures": [
                {
                    "titre": "Saisir et archiver une Fiche de Contrôle point par point",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Chargez votre mission (depuis Planification ou depuis vos tuiles de missions diffusées si Contrôleur).",
                        "Vérifiez les métadonnées dans l’Espace Saisie (Région, Centre, Date contrôle, Contrôleur, Type).",
                        "Pour le premier PC, saisissez Date, Statut, Pop., Échant., OK (vérifiez KO et TC % calculés), puis Constat, Recommandation et éventuellement Avis du Responsable.",
                        "Cliquez sur « Archiver » sur ce PC : il disparaît de la fiche et le bandeau vert confirme son enregistrement en BDD. Répétez pour les PC suivants."
                    ],
                    "resultat": "Chaque PC archivé est immédiatement visible en Feuille 5 (BDD) et agrégé en Feuille 6 (TDB)."
                },
                {
                    "titre": "Corriger un constat (Modifier) ou enregistrer un contrôle de suivi (Suivi)",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Dans « Espace Modification / Suivi & Suppression (Source BDD) », sélectionnez Date, Région, Site et/ou Processus puis cliquez sur « Charger depuis BDD ».",
                        "Effectuez vos modifications sur le PC souhaité (le badge passe à « Modifié (Prêt pour Modifier ou Suivi) »).",
                        "Cliquez sur « Modifier » pour corriger l’enregistrement existant, OU cliquez sur « Suivi » pour conserver le constat initial et ajouter une nouvelle ligne historisée."
                    ],
                    "resultat": "En BDD, la ligne porte le tag « Modifié » (cas Modifier) ou une nouvelle ligne « Suivi » apparaît à la nouvelle date (cas Suivi)."
                },
                {
                    "titre": "Utiliser l’Agent Contrôleur IA (AC) sur la Fiche de Contrôle (FC)",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Sélectionnez le PC cible dans le sélecteur « Point de Contrôle (PC) ciblé par AC » (ou cliquez sur « 🤖 AC IA » directement sur une carte PC).",
                        "Saisissez vos notes dans le brouillon (tiret « - » initial facultatif), dictez au micro (FR / Darija) ou importez un fichier audio.",
                        "Cliquez sur « ⚡ Générer le PC de A à Z » (ou « 📝 Rédiger Constat FCI » / « 💡 Recommandation SMART »). Si ECH > POP, un message rouge bloque l’opération jusqu’à correction.",
                        "Ajustez au besoin via « 🔄 Reformuler » ou « 💬 Proposer votre amélioration » (« ✓ Valider » applique en direct, « ↩ Version précédente » annule).",
                        "Vérifiez que l’Avis du Chef de Centre (facultatif) reste intact, puis cliquez sur « Archiver » : le PC est enregistré simultanément dans la BDD et dans l’Archive FCI V2 (FC_AAAA-MM.json)."
                    ],
                    "resultat": "Rédaction Audit Senior rapide (gemini-3.1-flash-lite-preview + cache) et archivage parallèle BDD + Archive FCI V2."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "Vigilance sur les boutons « Vider » des espaces Saisie et Modification",
                    "detail": "Contrairement au bouton « Vider » d’un PC individuel (qui reste local), les boutons « Vider » en haut de l’Espace Saisie ou de l’Espace Modification vident/masquent les constats FC de la BDD.",
                    "solution": "Pour effacer la saisie d’un point sans toucher à la BDD, utilisez exclusivement le bouton « Vider » situé sur la carte du PC."
                },
                {
                    "type": "limite",
                    "titre": "Chargement BDD multi-sites",
                    "detail": "Si votre filtre BDD renvoie des constats appartenant à plusieurs sites différents en même temps, la barre Saisie reprend le site du premier constat.",
                    "solution": "Filtrez toujours jusqu’au « Site contrôlé » (et à la Date) avant de cliquer sur « Charger depuis BDD » puis sur Modifier/Suivi."
                },
                {
                    "type": "limite",
                    "titre": "Export Excel sur FicheControle.html",
                    "detail": "Une limite technique existe actuellement sur le bouton « Export Excel » de la Feuille 3.",
                    "solution": "Pour obtenir un fichier Excel (.xlsx) complet et fiable de vos constats FC, utilisez le bouton « Télécharger fichier Excel » de la Feuille 5 (BDD) ou de la Feuille 6 (TDB), ou utilisez « Imprimer / PDF » sur la Feuille 3."
                },
                {
                    "type": "erreur",
                    "titre": "Alerte « Aucune modification détectée sur ce point de contrôle. »",
                    "detail": "Vous avez cliqué sur Modifier ou Suivi sans changer aucune valeur du PC chargé depuis la BDD.",
                    "solution": "Modifiez au moins un champ (date, statut, chiffres ou texte) avant de valider."
                },
                {
                    "type": "erreur",
                    "titre": "Blocage en rouge : Échantillon supérieur à la Population (ECH > POP)",
                    "detail": "En saisie manuelle comme en dictée vocale / génération IA, si ECH > POP, un message rouge bloque le calcul ou la génération.",
                    "solution": "Corrigez ECH ou POP afin que ECH soit toujours inférieur ou égal à POP, puis relancez « Générer »."
                },
                {
                    "type": "precaution",
                    "titre": "Préservation stricte de l’Avis du Chef de Centre",
                    "detail": "L’Avis du Chef de Centre / Responsable est facultatif et saisi exclusivement par le Chef de Centre : Agent Contrôleur IA ne le remplit ni ne le modifie jamais.",
                    "solution": "Laissez ce champ libre lors de la génération IA ou saisissez-y uniquement l’avis recueilli auprès du responsable."
                }
            ]
        },
        {
            "id": "ficheencaisses",
            "code": "Feuille 4",
            "nom": "Fiche Vérification Encaisses",
            "fichier": "FicheEncaisses.html",
            "icone": "fa-vault",
            "profils": [
                "ALL"
            ],
            "badgeAcces": "Tous profils (vues adaptées)",
            "badgeClass": "badge-prof-all",
            "objectif": "Gérer l’ensemble du cycle des Vérifications des Encaisses (FV) : planification Siège en 2 étapes avec validation Directeur et lancement notifié au contrôleur, suivi temps réel, puis saisie terrain des points de contrôle du référentiel Encaisses.json (Trésorerie et Financement, Philatélie, Gestion de la Sûreté), archivage, modification et suivi.",
            "utilisateurs": [
                {
                    "profil": "Chef de service (Siège)",
                    "droits": "Prépare des lots de vérifications (Étape 1), soumet au Directeur, puis lance individuellement (« Exécuter la vérification ») ou diffuse globalement (« Diffuser les missions ») ses campagnes validées à l’Étape 2. Voit toutes les planifications FV et notifications Siège."
                },
                {
                    "profil": "Directeur (directeur-001)",
                    "droits": "Dispose de l’Espace Directeur FV (édition inline, ajout/suppression de lignes, Validation, Notification Siège) en plus du Workflow 2 étapes et du suivi complet."
                },
                {
                    "profil": "Administrateur (admin-siege)",
                    "droits": "Workflow 2 étapes complet, Espace Directeur FV en lecture seule (si ≥ 1 campagne), lancement/diffusion/suppression sur toutes les planifications FV."
                },
                {
                    "profil": "Contrôleur Régional",
                    "droits": "Ne voit pas le Workflow Siège ni l’Espace Directeur. Reçoit les notifications de lancement de vérification (« Ouvrir la vérification »), consulte ses vérifications assignées dans le tableau de suivi (« Ouvrir », « Clôturer » / « Remettre En cours ») et réalise la saisie / modification sur son périmètre régional."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "Espace Planification & Suivi FV",
                    "desc": "Regroupe : (1) Bannière Notifications FV (lancements ciblés pour contrôleurs + validations Siège), (2) Espace Directeur FV (Directeur + lecture Admin), (3) Workflow Siège 2 étapes (Onglet 1 Préparation lot / Onglet 2 Diffusion & bouton « Exécuter la vérification »), (4) Tableau de suivi temps réel 7 colonnes."
                },
                {
                    "zone": "Espace Saisie de la Vérification",
                    "desc": "8 champs d’en-tête (Région *, Centre *, Date vérif. *, Dates début/fin *, Contrôleur *, Vérification, Chef de centre facultatif) et badge interrégional / Siège."
                },
                {
                    "zone": "Espace Modification / Suivi & Suppression (BDD)",
                    "desc": "4 filtres croisés (Date, Région, Site vérifié, Processus vérifié) et bouton « Charger depuis BDD »."
                },
                {
                    "zone": "Bandeau Suivi + 5 KPI + Sélection Référence (Encaisses.json)",
                    "desc": "Compteurs par statut, 5 KPI, sélection en cascade Processus → Risque → Contrôle avec aperçu du PC et bouton « Ajouter ce point »."
                },
                {
                    "zone": "Cartes PC (multi-constats) & Synthèse globale",
                    "desc": "Chaque PC peut contenir un ou plusieurs constats (« Ajouter un autre constat à ce point »), avec 5 actions par PC et synthèse globale du centre."
                },
                {
                    "zone": "Agent Contrôleur IA (AC) — Copilote Multi-PC & Multi-Constats FV",
                    "desc": "Panneau IA adapté à la particularité FV (plusieurs PC et plusieurs constats par PC) : ciblage d’un constat précis (PC #i · Constat #j), de tout un PC ou de toute la fiche, extraction POP/ECH/OK/KO/TC et écarts d’encaisse (DH/MAD)."
                }
            ],
            "illustration": {
                "code": "CAP-04",
                "titre": "Feuille 4 : Vérification des Encaisses (FV) — Mode démo & Sécurité 4-parties",
                "imageSrc": "guide-assets/05_fiche_encaisses_demo.png",
                "layoutType": "ficheencaisses",
                "markers": [
                    {
                        "num": 1,
                        "label": "Bouton « Mode démo » (nouveau)",
                        "detail": "Cycle sur 4 scénarios d'encaisses réalistes (coffre, fonds en transit, valeurs fiduciaires, clés) sans écrire en BDD."
                    },
                    {
                        "num": 2,
                        "label": "Bandeau Mode démo non destructif",
                        "detail": "Indique le scénario en cours et garantit l'absence d'impact sur la BDD réelle."
                    },
                    {
                        "num": 3,
                        "label": "En-tête Vérification & Interrégional",
                        "detail": "Renseigne région, centre, contrôleur et période avec détection automatique des missions interrégionales."
                    },
                    {
                        "num": 4,
                        "label": "Bouton « Archiver » FV",
                        "detail": "Transfère le PC vérifié dans la BDD unifiée, clôture la planification FV liée et journalise l'action dans l'Historique."
                    },
                    {
                        "num": 5,
                        "label": "Modifier / Suivi / Supprimer verrouillés",
                        "detail": "Applique la même règle stricte des 4 parties autorisées et trace chaque modification, suivi ou suppression dans l'Historique."
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Mode démo",
                    "role": "Simule 4 scénarios réalistes de vérification d'encaisses (coffre, fonds en transit, valeurs fiduciaires, sécurité clés) sans impacter la BDD.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "Ajouter une affectation / Soumettre pour validation (Étape 1)",
                    "zone": "Workflow Siège FV",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Centre, Contrôleur et Dates valides",
                    "effet": "Constitue un lot d’affectations FV puis crée la campagne CAMP-FV-* au statut SOUMISE pour directeur-001."
                },
                {
                    "nom": "Valider la planification / Notifier les collaborateurs",
                    "zone": "Espace Directeur FV",
                    "profils": [
                        "DIRECTEUR"
                    ],
                    "conditions": "Campagne SOUMISE (Valider) / VALIDEE ou DIFFUSEE (Notifier)",
                    "effet": "Valide la campagne FV et envoie une notification récapitulative à tous les comptes Siège."
                },
                {
                    "nom": "Exécuter la vérification / Relancer",
                    "zone": "Étape 2 & Tableau Suivi",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Campagne validée (ou ligne suivi non clôturée)",
                    "effet": "Crée/active la planification FV (PLAN-FV-*) et envoie une notification directe de lancement au contrôleur concerné."
                },
                {
                    "nom": "Diffuser les missions",
                    "zone": "Étape 2",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Campagne VALIDEE (Chef : ses campagnes uniquement)",
                    "effet": "Envoie simultanément toutes les vérifications non encore lancées aux contrôleurs concernés et passe la campagne à DIFFUSEE."
                },
                {
                    "nom": "Ouvrir la vérification / Ouvrir",
                    "zone": "Bannière Notifs / Tableau Suivi",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Notification lancement ou ligne suivi",
                    "effet": "Marque la notification lue, pré-remplit l’Espace Saisie (Région, Centre, Dates, Contrôleur) et fait défiler jusqu’à la saisie."
                },
                {
                    "nom": "Clôturer / Remettre En cours",
                    "zone": "Tableau Suivi",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Ligne présente dans le suivi",
                    "effet": "Bascule manuellement l’état d’avancement de la vérification planifiée (EN_COURS ↔ CLOTURE)."
                },
                {
                    "nom": "Supprimer (corbeille suivi)",
                    "zone": "Tableau Suivi",
                    "profils": [
                        "ADMIN",
                        "DIRECTEUR",
                        "CHEF_SERVICE"
                    ],
                    "conditions": "Comptes Siège uniquement",
                    "effet": "Supprime la planification FV de la BDD (avec synchronisation Cloud immédiate) sans confirmation."
                },
                {
                    "nom": "Ajouter ce point / Ajouter un autre constat à ce point",
                    "zone": "Référence & Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Contrôle sélectionné / Carte PC ouverte",
                    "effet": "Ajoute le PC issu d’Encaisses.json à la fiche ou ajoute un constat supplémentaire sous un même PC."
                },
                {
                    "nom": "Archiver / Modifier / Suivi / Vider / Supprimer (par PC)",
                    "zone": "Carte PC",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Région, Centre, Contrôleur requis (+ modification pour Modifier/Suivi)",
                    "effet": "Enregistre/met à jour/crée un suivi dans db.constatsEncaisses et retire le PC de la fiche (Archiver clôture automatiquement la planification FV correspondante). Vider PC reste purement local."
                },
                {
                    "nom": "Charger depuis BDD / Imprimer / PDF",
                    "zone": "Modif BDD / En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "≥ 1 filtre pour BDD",
                    "effet": "Recharge les constats FV existants ou imprime la fiche."
                },
                {
                    "nom": "🤖 AC IA (sur chaque PC et sur chaque Constat)",
                    "role": "Cible soit l’ensemble des constats d’un PC (PC #i), soit un constat précis (PC #i · Constat #j) dans le panneau Agent Contrôleur IA.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "⚡ Générer le Constat de A à Z",
                    "role": "Extrait POP, ECH, OK, KO, TC (%) et les montants / écarts de caisse ou d’encaisse (DH/MAD) puis rédige Constat + Recommandation SMART en style Audit Senior. Bloque en rouge si ECH > POP.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "📝 Rédiger Constat FCI / 💡 Recommandation SMART",
                    "role": "Boutons spécialisés FCI (Constats & Recommandations, sans risque) pour générer ou affiner séparément le Constat ou la Recommandation SMART sans toucher à l’Avis du Chef de Centre.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "💬 Proposer votre amélioration (✓ Valider)",
                    "role": "Applique directement votre consigne sur le Constat ou la Recommandation ciblé(e) avec surbrillance verte et annulation « ↩ Version précédente ».",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "🎤 Dictée vocale (FR / Darija) & 📎 Import audio",
                    "role": "Transcription audio Darija/FR (gemini-3.1-flash-lite-preview) ou navigateur, un élément par ligne (« - ... ») sans répétition des chiffres ni des phrases.",
                    "profils": [
                        "ALL"
                    ]
                }
            ],
            "champs": [
                {
                    "nom": "Planification FV (5 champs)",
                    "type": "Listes + Dates",
                    "obligatoire": "Tous obligatoires",
                    "valeurs": "Centre ciblé (148 entrées), Région (auto), Contrôleur affecté, Date début, Date fin (≥ début)",
                    "regles": "Utilisés à l’Étape 1 Siège."
                },
                {
                    "nom": "Espace Saisie FV (8 champs)",
                    "type": "Listes + Dates + Texte",
                    "obligatoire": "Région, Centre et Contrôleur bloquants",
                    "valeurs": "Région (11), Centre, Date vérif., Dates début/fin, Contrôleur, Type (Vérification), Chef de centre (facultatif)",
                    "regles": "Modifier Date vérification met à jour la date de tous les PC/constats ouverts."
                },
                {
                    "nom": "Sélection Référence (Encaisses.json)",
                    "type": "3 listes en cascade",
                    "obligatoire": "Pour ajouter un PC",
                    "valeurs": "3 processus : Trésorerie et Financement, Philatélie, Gestion de la Sûreté",
                    "regles": "Affiche l’aperçu du point de contrôle avant ajout."
                },
                {
                    "nom": "Champs Constat FV (Pop., Ech., OK, KO, Statut, Textes)",
                    "type": "Nombres + Liste + Textareas",
                    "obligatoire": "Statut (défaut En cours)",
                    "valeurs": "Ech ≤ Pop (si Pop > 0) ; OK ≤ Ech ; KO = max(0, Ech - OK)",
                    "regles": "Particularité : si Ech > 0, TC = (OK / Ech) × 100 ; si Ech = 0 à l’ajout, TC vaut 100 % par défaut (pensez à renseigner Pop/Ech/OK avant d’archiver). Aucun tableau de billetage financier séparé n’existe : les vérifications sont saisies via ces indicateurs."
                }
            ],
            "procedures": [
                {
                    "titre": "Planifier, valider et lancer une Vérification des Encaisses (Siège)",
                    "profils": [
                        "CHEF_SERVICE",
                        "DIRECTEUR",
                        "ADMIN"
                    ],
                    "etapes": [
                        "Étape 1 : renseignez Centre, Contrôleur, Dates début/fin, cliquez sur « Ajouter une affectation » puis « Soumettre pour validation ».",
                        "Directeur : dans l’Espace Directeur FV, ajustez si nécessaire puis cliquez sur « Valider la planification » et « Notifier les collaborateurs ».",
                        "Étape 2 : cliquez sur « Exécuter la vérification » sur une ligne précise (ou « Diffuser les missions » pour tout envoyer) afin de notifier immédiatement le contrôleur."
                    ],
                    "resultat": "La mission apparaît dans le tableau de suivi avec le badge « Lancée » et le contrôleur reçoit une notification avec bouton « Ouvrir la vérification »."
                },
                {
                    "titre": "Réaliser et archiver une Vérification des Encaisses (Contrôleur)",
                    "profils": [
                        "CONTROLEUR",
                        "ALL"
                    ],
                    "etapes": [
                        "Cliquez sur « Ouvrir la vérification » dans votre notification (ou « Ouvrir » dans le tableau de suivi) pour pré-remplir l’Espace Saisie.",
                        "Dans « Sélection Référence (Encaisses.json) », sélectionnez Processus → Risque → Contrôle puis cliquez sur « Ajouter ce point » pour chaque point vérifié.",
                        "Renseignez Pop., Ech., OK, Statut constat, Constat et Recommandation (ajoutez un autre constat si besoin).",
                        "Cliquez sur « Archiver » sur chaque PC vérifié."
                    ],
                    "resultat": "Les constats sont enregistrés en BDD (constatsEncaisses), synchronisés immédiatement sur la base Cloud sécurisée, et la planification FV passe en statut Clôturé."
                },
                {
                    "titre": "Utiliser l’Agent Contrôleur IA (AC) Multi-PC & Multi-Constats sur la FV",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Ajoutez un ou plusieurs PC depuis Encaisses.json et, si besoin, plusieurs constats sur un même PC (« Ajouter un autre constat à ce point »).",
                        "Choisissez la cible dans « PC & Constat ciblé par AC » (un constat précis « PC #1 · Constat #2 », tout un PC « 📌 Tout le PC #1 », ou toute la fiche « 📋 Tous les PC & Constats ») ou cliquez sur « 🤖 AC IA » sur la carte souhaitée.",
                        "Saisissez ou dictez vos observations avec les chiffres (POP, ECH, OK, KO) et les écarts d’encaisse (ex. « écart de caisse de 1 250 DH »), puis cliquez sur « ⚡ Générer le Constat de A à Z ».",
                        "En cas de ECH > POP, un message rouge bloque la génération jusqu’à correction.",
                        "Cliquez sur « Archiver » sur le PC : les constats FV sont enregistrés en parallèle dans la BDD et dans l’Archive FCI V2 (FV_AAAA-MM.json, au même format que FC_AAAA-MM.json)."
                    ],
                    "resultat": "Chaque constat d’encaisse est rédigé en style Audit Senior FCI, l’Avis du Chef de Centre reste intact, et l’archive FV_AAAA-MM.json est synchronisée avec la BDD."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "Clôture automatique dès le 1er PC archivé",
                    "detail": "Archiver un premier PC clôture automatiquement la ligne de planification FV dans le tableau de suivi.",
                    "solution": "Si vous avez plusieurs PC à vérifier sur une même mission, vous pouvez continuer à les ajouter et les archiver (ou cliquer sur « Remettre En cours » si vous reprenez plus tard)."
                },
                {
                    "type": "precaution",
                    "titre": "Renseigner les champs avant d’archiver (taux 100 % par défaut)",
                    "detail": "Sur la Feuille 4, un PC ajouté sans saisie affiche 100 % et peut être archivé avec des textes par défaut.",
                    "solution": "Saisissez toujours Pop., Ech., OK, Constat et Recommandation avant de cliquer sur Archiver."
                },
                {
                    "type": "precaution",
                    "titre": "Boutons « Vider » de sous-espaces (Saisie, Modif, Référence, Points)",
                    "detail": "Ces boutons appellent le vidage/masquage global de la BDD FV (après confirmation), contrairement au bouton « Vider » d’une carte PC individuelle.",
                    "solution": "Utilisez le bouton « Vider » de la carte PC pour réinitialiser une saisie locale sans affecter la BDD."
                },
                {
                    "type": "limite",
                    "titre": "Limites connues sur FV (Export Excel & 2 PC de Encaisses.json)",
                    "detail": "(1) Le bouton « Exporter Excel » de la Feuille 4 rencontre une limite technique ; exportez depuis la Feuille 5 (BDD) ou imprimez en PDF. (2) Dans la sélection en cascade d’Encaisses.json, 2 PC partageant le même intitulé de contrôle (versements EMS-Chronopost et chèques bancaires compte BAM) pointent actuellement sur le premier PC du même intitulé : précisez le détail dans le texte du Constat si besoin.",
                    "solution": "Utilisez « Ajouter un autre constat à ce point » sur le contrôle concerné pour documenter distinctement chaque type de versement."
                },
                {
                    "type": "erreur",
                    "titre": "Blocage en rouge : Échantillon supérieur à la Population (ECH > POP)",
                    "detail": "Si ECH > POP dans le brouillon, la dictée vocale ou la saisie manuelle d’un constat FV, un message rouge bloque l’opération.",
                    "solution": "Ajustez ECH ≤ POP avant de relancer la génération ou la sauvegarde."
                }
            ]
        },
        {
            "id": "bdd",
            "code": "Feuille 5",
            "nom": "Base de Données (BDD)",
            "fichier": "BDD.html",
            "icone": "fa-database",
            "profils": [
                "ALL"
            ],
            "badgeAcces": "Tous profils (périmètre adapté)",
            "badgeClass": "badge-prof-all",
            "objectif": "Consulter en lecture seule la table unifiée de tous les constats FC (Feuille 3) et FV (Feuille 4) accessibles à votre profil, synchronisés automatiquement en temps réel via la base Cloud sécurisée, appliquer des filtres croisés sur 8 axes et exporter les données (Excel, PDF, JSON).",
            "utilisateurs": [
                {
                    "profil": "Siège (Admin, Directeur, Chefs de service)",
                    "droits": "Visibilité globale sur les données internes du Siège (avec badge « Siège ») et sur les 10 régions. L’export Excel comporte 20 colonnes (inclut « Espace ») et l’export JSON inclut les 6 collections complètes."
                },
                {
                    "profil": "Contrôleur Régional",
                    "droits": "Visibilité strictement limitée à sa région d’affectation et aux missions interrégionales effectuées par/dans sa région (cloisonnement garanti côté serveur sécurisé ; les données internes du Siège sont masquées). Export Excel à 19 colonnes ; export JSON limité aux 3 collections de constats/missions."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "En-tête, pastille d’espace & statut stockage",
                    "desc": "Affiche votre espace actif, le cache local sécurisé, le statut vert « Synchronisation Cloud temps réel active » et les 5 boutons d’action essentiels."
                },
                {
                    "zone": "Barre multi-filtres (8 axes croisés)",
                    "desc": "Date début, Date fin, Région, Site, Processus, Statut, Type de contrôle et Contrôleur avec compteurs dynamiques mis à jour en cascade."
                },
                {
                    "zone": "Tableau unifié 16 colonnes",
                    "desc": "Date, Région (+ badges Siège / Planifié Siège / Ctrl), Centre, Contrôleur, Processus, Risque, Contrôle, PC, Pop, Ech, OK, KO, TC (%), Constat, Statut constat, Type de contrôle (+ tags Modifié / Suivi). Lignes colorées selon le type."
                }
            ],
            "illustration": {
                "code": "CAP-05",
                "titre": "Feuille 5 : Base de Données Centralisée (BDD) — Table unifiée & Accès Historique / Archives 12 mois",
                "imageSrc": "guide-assets/06_bdd_unifiee.png",
                "layoutType": "bdd",
                "markers": [
                    {
                        "num": 1,
                        "label": "Bouton « Historique » (nouveau)",
                        "detail": "Ouvre le journal nominatif complet de toutes les actions (Archivée, Modifiée, Suivi, Supprimée) avec filtres et recherche."
                    },
                    {
                        "num": 2,
                        "label": "Bouton « Archives (12 mois) » (nouveau)",
                        "detail": "Ouvre le tableau de bord annuel structuré sur les 12 mois complets (01 - Janvier à 12 - Décembre) avec sauvegarde JSON."
                    },
                    {
                        "num": 3,
                        "label": "Multi-filtres croisés sur 8 axes",
                        "detail": "Filtrez instantanément par dates, région, site, processus, statut, type de contrôle et contrôleur."
                    },
                    {
                        "num": 4,
                        "label": "Exports Excel / PDF / JSON",
                        "detail": "L'export Excel inclut désormais la colonne « Historique des actions » pour chaque constat."
                    },
                    {
                        "num": 5,
                        "label": "Badges Interrégional & Planifié Siège",
                        "detail": "Identifie visuellement les contrôles planifiés par le Siège et la région d'origine du contrôleur en mission interrégionale."
                    }
                ],
                "extraCaptures": [
                    {
                        "imageSrc": "guide-assets/07_bdd_historique_modal.png",
                        "titre": "Feuille 5 (Détail 1) : Journal nominatif « Historique des actions »",
                        "markers": [
                            {
                                "num": 1,
                                "label": "Filtre par type d'action",
                                "detail": "Filtrez instantanément sur Supprimée, Modifiée, Suivi (2ᵉ contrôle) ou Archivée."
                            },
                            {
                                "num": 2,
                                "label": "Recherche rapide multi-critères",
                                "detail": "Recherchez par identifiant utilisateur, région, centre ou intitulé de point de contrôle."
                            },
                            {
                                "num": 3,
                                "label": "Fiches nominatives colorées (incluant Suppressions)",
                                "detail": "Affiche l'auteur, son rôle, sa région, la feuille, l'horodatage exact et le détail ; les suppressions restent traçables en rouge."
                            },
                            {
                                "num": 4,
                                "label": "Bouton « Synchroniser »",
                                "detail": "Actualise immédiatement le journal d'audit depuis le serveur Cloud sécurisé."
                            }
                        ]
                    },
                    {
                        "imageSrc": "guide-assets/08_bdd_archives_12_mois.png",
                        "titre": "Feuille 5 (Détail 2) : Archives Année / 12 Mois Complets (Janvier → Décembre)",
                        "markers": [
                            {
                                "num": 1,
                                "label": "Sélecteur d'année",
                                "detail": "Basculez entre les exercices archivés (ex. 2026) pour consulter la volumétrie complète."
                            },
                            {
                                "num": 2,
                                "label": "Sélecteur des 12 mois (01 → 12)",
                                "detail": "Affiche tous les 12 mois ou filtre sur un mois précis (01 - Janvier à 12 - Décembre)."
                            },
                            {
                                "num": 3,
                                "label": "Backup JSON 12 mois & Initialisation",
                                "detail": "Télécharge une sauvegarde JSON structurée par mois ; le Siège peut initialiser les 12 dossiers mensuels."
                            },
                            {
                                "num": 4,
                                "label": "Dossier 01 — Janvier (archives/2026/01)",
                                "detail": "Chaque mois présente son répertoire dédié et ses compteurs temps réel (FC, FV, Planif, Historique)."
                            },
                            {
                                "num": 5,
                                "label": "Dossier 12 — Décembre (archives/2026/12)",
                                "detail": "Couverture complète de l'année entière sur 12 dossiers mensuels normalisés."
                            }
                        ]
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Archives (12 mois)",
                    "role": "Affiche la structure annuelle complète des 12 mois (01 - Janvier à 12 - Décembre) avec compteurs FC/FV/Planifications/Historique et export Backup JSON 12 mois.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "Historique",
                    "role": "Ouvre le journal nominatif complet des actions (Archivée, Modifiée, Suivi, Supprimée) incluant les fiches supprimées, avec filtre par action et recherche.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "Actualiser",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Recharge la page, resynchronise avec la base Cloud sécurisée et réinitialise les 8 filtres."
                },
                {
                    "nom": "Vider la BDD",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Présent dans les 41 comptes · Confirmation obligatoire",
                    "effet": "Scope ALL : en Admin, crée automatiquement un point de sauvegarde la base Cloud sécurisée (auto-snapshot) puis supprime globalement les données ; en Directeur, Chef de service ou Contrôleur, masque uniquement les données dans sa propre vue (masquage personnel côté serveur, zéro suppression définitive) — 100 % récupérable en 1 clic par l’Administrateur en Feuille 8."
                },
                {
                    "nom": "Télécharger fichier Excel",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "≥ 1 ligne affichée",
                    "effet": "Exporte uniquement les lignes actuellement filtrées dans FCI_BDD_Constats_AAAA-MM-JJ.xlsx (onglet BDD_Constats)."
                },
                {
                    "nom": "Imprimer PDF",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Imprime la table filtrée en masquant le menu latéral et les boutons."
                },
                {
                    "nom": "Exporter (JSON)",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Télécharge une sauvegarde brute FCI_BDD_Backup_AAAA-MM-JJ.json de votre périmètre complet (ignore les filtres écran)."
                },
                {
                    "nom": "Archives (12 mois) & Sync BDD → GitHub (FC & FV)",
                    "role": "Affiche l’état mensuel symétrique Archive FC (FC_AAAA-MM.json) et Archive FV (FV_AAAA-MM.json), permet de configurer le Token GitHub et de synchroniser toute la BDD vers GitHub Archives V2 en 1 clic.",
                    "profils": [
                        "ALL"
                    ]
                },
                {
                    "nom": "🤖 Assistant IA BDD",
                    "role": "Analyse, recherche intelligente et synthèse multi-critères directement sur les données centralisées FC et FV.",
                    "profils": [
                        "ALL"
                    ]
                }
            ],
            "champs": [
                {
                    "nom": "Date début & Date fin",
                    "type": "2 listes de dates",
                    "obligatoire": "Facultatif",
                    "valeurs": "Dates présentes en BDD (JJ/MM/AAAA)",
                    "regles": "ATTENTION : choisir uniquement « Date début » filtre sur cette date EXACTE ; choisir uniquement « Date fin » filtre toutes les dates ≤ Date fin ; renseigner les deux filtre l’intervalle inclusif."
                },
                {
                    "nom": "Région / Site / Processus / Statut / Type / Contrôleur",
                    "type": "6 listes croisées",
                    "obligatoire": "Facultatif",
                    "valeurs": "Valeurs réellement présentes dans le sous-ensemble actif",
                    "regles": "Les filtres se mettent à jour mutuellement ; si un critère devient incompatible, il revient automatiquement sur « Tous »."
                }
            ],
            "procedures": [
                {
                    "titre": "Filtrer et exporter les constats en Excel",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Sélectionnez vos critères dans la barre de 8 filtres (ex. une période Date début + Date fin, une Région, un Statut « Non clôturé »).",
                        "Vérifiez le compteur « N ligne(s) » et l’aperçu dans le tableau.",
                        "Cliquez sur « Télécharger fichier Excel » (pour un fichier .xlsx filtré) ou « Imprimer PDF »."
                    ],
                    "resultat": "Le fichier FCI_BDD_Constats_AAAA-MM-JJ.xlsx est téléchargé avec exactement les lignes filtrées."
                },
                {
                    "titre": "Télécharger une sauvegarde JSON locale de son périmètre",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Cliquez sur « Actualiser » pour disposer des toutes dernières données synchronisées depuis le serveur Cloud sécurisé.",
                        "Cliquez sur « Exporter (JSON) » dans l’en-tête."
                    ],
                    "resultat": "Un fichier FCI_BDD_Backup_AAAA-MM-JJ.json complet (indépendant des filtres écran) est enregistré sur votre ordinateur."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "Portée de « Vider la BDD » selon le profil",
                    "detail": "Ce bouton agit sur le périmètre ALL (constats, planifications, campagnes, notifications). Pour un collaborateur, il masque uniquement sa vue personnelle sans rien détruire sur le serveur ; pour l’Administrateur, il crée d’abord un auto-snapshot Cloud puis vide globalement.",
                    "solution": "En cas de vidage involontaire sur un compte collaborateur, demandez à l’Administrateur de cliquer sur « Restaurer données masquées (« Vider ») » en Feuille 8 (Onglet 2) puis appuyez sur F5."
                },
                {
                    "type": "limite",
                    "titre": "Pas de bouton « Réinitialiser les filtres » dédié",
                    "detail": "Pour remettre rapidement les 8 filtres à « Tous », utilisez le bouton « Actualiser » (en-tête) ou repositionnez chaque liste sur sa première option.",
                    "solution": "Pour une restauration ciblée d’un compte depuis un fichier JSON ou un snapshot Cloud, utilisez la Feuille 8 (Onglet 2) en compte Administrateur."
                },
                {
                    "type": "info",
                    "titre": "Synchronisation parallèle vers GitHub Archives V2 (FC & FV)",
                    "detail": "Si le Token GitHub (fci_v2_github_pat) n’est pas encore saisi sur un navigateur, les archives locales sont conservées en file d’attente et un lien « Configurer Token GitHub » apparaît en FC/FV ainsi que le bouton « Sync BDD → GitHub (FC & FV) » dans le modal Archives de la BDD.",
                    "solution": "Configurez votre Fine-grained PAT (Contents: Read & Write sur FCI-APP/FCI-audit-V2-archives) pour activer l’envoi automatique."
                }
            ]
        },
        {
            "id": "tdb",
            "code": "Feuille 6",
            "nom": "Tableau de Bord (TDB)",
            "fichier": "TDB.html",
            "icone": "fa-chart-line",
            "profils": [
                "ALL"
            ],
            "badgeAcces": "Tous profils (Analyse nationale = Siège seul)",
            "badgeClass": "badge-prof-all",
            "objectif": "Fournir un pilotage décisionnel ergonomique structuré autour de 3 sous-onglets permanents dans le menu latéral (Analyse par centre, Analyse par région, Analyse nationale) et de 7 boutons bleus thématiques identiques dans les trois espaces, consolidant la conformité (FC & FV), la planification, la couverture (10 régions / 135 centres), la participation, les alertes (< 75 %) et le tableau spécifique « Suivi des améliorations » (TC avant / TC après / Variation / Sens de l’évolution).",
            "utilisateurs": [
                {
                    "profil": "Siège (Admin, Directeur, Chefs de service)",
                    "droits": "Accès aux 3 sous-onglets latéraux (« Analyse nationale » actif par défaut), visibilité complète Siège + 10 régions, badge Rang National, export Excel complet (7 à 8 onglets incluant colonne Espace et 8_Suivi_Ameliorations) et export JSON complet."
                },
                {
                    "profil": "Contrôleur Régional",
                    "droits": "Le sous-onglet latéral « Analyse nationale » est verrouillé ; la page s’ouvre automatiquement sur « Analyse par région » et donne accès à « Analyse par centre ». Le filtre Région est verrouillé sur sa région d’affectation (ou limité à ses régions en cas de missions interrégionales). Données internes Siège strictement masquées."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "Menu latéral permanent (3 sous-onglets sous « 6. Analyse & Pilotage »)",
                    "desc": "Affiche en permanence « Analyse par centre », « Analyse par région » et « Analyse nationale » (verrouillé pour les contrôleurs), permettant de changer de niveau à tout moment sans quitter la vue."
                },
                {
                    "zone": "Barre de filtres en cascade (10 filtres + badge niveau actif)",
                    "desc": "Indique le niveau actif sélectionné dans le menu latéral, le périmètre courant, le bouton « Réinitialiser » et les 10 filtres croisés (les boutons de niveau en doublon ont été retirés de la zone centrale)."
                },
                {
                    "zone": "Espace de navigation thématique (7 boutons bleus uniformes)",
                    "desc": "Présente exclusivement 7 boutons bleus homogènes identiques dans les 3 niveaux : « Vue d’ensemble », « Activité du contrôle », « Résultats du contrôle », « Gestion des risques », « Suivi des recommandations », « Suivi des améliorations » et « Performance ». Chaque clic affiche uniquement les tableaux, graphiques et indicateurs de sa catégorie."
                },
                {
                    "zone": "Tableau « Suivi des Améliorations » (catégorie Suivi des améliorations)",
                    "desc": "Mesure automatiquement l’efficacité des suivis FC & FV (TC avant, TC après, Variation du TC = TC après − TC avant, Sens de l’évolution : 🟢 Amélioration / 🔴 Dégradation / 🟡 Stable), accompagné de 4 mini-KPI, 4 filtres dédiés et du graphique d’évolution chronologique."
                },
                {
                    "zone": "Répartition des indicateurs, graphiques et tableaux par bouton bleu",
                    "desc": "Vue d’ensemble : 5 KPI, description analytique et benchmark 3 niveaux · Activité du contrôle : planification FC/FV, couverture (Région/National) et participation · Résultats du contrôle : graphique comparatif TC, classement principal, synthèse par type et détail des constats · Gestion des risques : alertes (< 75 %), graphique processus et Top 6 sensibles · Suivi des recommandations : graphique statuts et table détaillée · Suivi des améliorations : tableau avant/après et courbe d’évolution · Performance : benchmark, classements régions/centres (Région/National), tableau secondaire et participation."
                }
            ],
            "illustration": {
                "code": "CAP-06",
                "titre": "Feuille 6 : Tableau de Bord (TDB) — Analyse Nationale (Siège)",
                "imageSrc": "guide-assets/09_tdb_national.png",
                "layoutType": "tdb",
                "markers": [
                    {
                        "num": 1,
                        "label": "3 sous-onglets permanents du menu",
                        "detail": "Naviguez directement entre Analyse par centre, Analyse par région et Analyse nationale (réservée au Siège)."
                    },
                    {
                        "num": 2,
                        "label": "KPI & Taux de Conformité pondéré",
                        "detail": "Calcule automatiquement ΣOK / ΣÉchantillon × 100, les alertes prioritaires (< 75 %) et la couverture réseau."
                    },
                    {
                        "num": 3,
                        "label": "Graphiques dynamiques multi-axes",
                        "detail": "Visualisez les performances par région, par processus, par statut et l'évolution mensuelle."
                    },
                    {
                        "num": 4,
                        "label": "Export Excel décisionnel multi-onglets",
                        "detail": "Génère le classeur consolidé complet (KPI, régions, centres, alertes et suivi des améliorations)."
                    }
                ],
                "extraCaptures": [
                    {
                        "imageSrc": "guide-assets/10_tdb_region.png",
                        "titre": "Feuille 6 (Détail) : Analyse par Région & Suivi des améliorations",
                        "markers": [
                            {
                                "num": 1,
                                "label": "Sous-onglet Analyse par région",
                                "detail": "Isole automatiquement les résultats de la région sélectionnée ou de la région d'appartenance du contrôleur."
                            },
                            {
                                "num": 2,
                                "label": "Filtres territoriaux & métier",
                                "detail": "Affinez par région, centre, période, processus ou type de contrôle."
                            },
                            {
                                "num": 3,
                                "label": "Indicateurs locaux & alertes prioritaires",
                                "detail": "Compare le taux de conformité local, les constats non clôturés et la progression après suivi."
                            }
                        ]
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Analyse par centre · Analyse par région · Analyse nationale",
                    "zone": "Menu latéral permanent (sous 6. Analyse & Pilotage)",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Analyse nationale réservée au Siège",
                    "effet": "Bascule instantanément le périmètre et les filtres (Région/Centre), met à jour le badge de niveau actif et recalcule les données pour les 7 catégories bleues."
                },
                {
                    "nom": "7 boutons bleus : Vue d’ensemble · Activité du contrôle · Résultats du contrôle · Gestion des risques · Suivi des recommandations · Suivi des améliorations · Performance",
                    "zone": "Espace thématique central",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actifs (communs aux 3 niveaux)",
                    "effet": "Affiche strictement les tableaux, graphiques et indicateurs de la catégorie sélectionnée et redimensionne automatiquement les graphiques dynamiques."
                },
                {
                    "nom": "Réinitialiser (Barre globale)",
                    "zone": "Barre de filtres",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Remet tous les filtres globaux, planification, couverture et suivi des améliorations à leurs valeurs par défaut (en conservant le verrouillage région si contrôleur mono-région)."
                },
                {
                    "nom": "Réinitialiser (Suivi des Améliorations)",
                    "zone": "Tableau Suivi des Améliorations",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Catégorie Suivi des améliorations",
                    "effet": "Remet les 4 filtres propres du tableau de suivi (Sens, Processus, Source FC/FV, Tri) sur leurs valeurs par défaut."
                },
                {
                    "nom": "Réinitialiser (Synthèse Planification)",
                    "zone": "Catégorie Activité du contrôle",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Remet les 5 filtres propres de la synthèse planification sur « Tous »."
                },
                {
                    "nom": "Année en cours",
                    "zone": "Section Couverture (Activité du contrôle)",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Analyse par région & Analyse nationale uniquement",
                    "effet": "Réinitialise les filtres de couverture sur du 01/01 au 31/12 de l’année en cours et tous types."
                },
                {
                    "nom": "Télécharger Excel",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Connexion active (module d’export Excel chargé)",
                    "effet": "Génère un classeur multi-onglets (FCI_Analyse_Pilotage_<NIVEAU>_<DATE>.xlsx) de 7 à 8 feuilles : KPIs, Classements, Couverture, Participation, Détail, Planifications et 8_Suivi_Ameliorations."
                },
                {
                    "nom": "Imprimer PDF",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Ouvre l’impression navigateur en format A4 paysage (inclut l’ensemble des sections du rapport)."
                },
                {
                    "nom": "Exporter (JSON)",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Exporte la base JSON accessible (complet Siège ou 4 collections Régional)."
                },
                {
                    "nom": "Actualiser",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Toujours actif",
                    "effet": "Recharge entièrement la page et ses données."
                },
                {
                    "nom": "Vider TDB",
                    "zone": "En-tête",
                    "profils": [
                        "ALL"
                    ],
                    "conditions": "Confirmation obligatoire",
                    "effet": "ATTENTION CRITIQUE : ce bouton appelle le vidage global ALL de la BDD (suppression définitive 41 comptes en Admin, ou masquage sur TOUTES les feuilles en non-Admin) et ne se limite pas à l’affichage du TDB."
                },
                {
                    "nom": "🤖 Assistant IA TDB & 7 Graphiques/Tableaux V2",
                    "role": "Active les 7 graphiques et tableaux de pilotage TDB V2 et fournit une synthèse exécutive IA instantanée des taux de conformité et anomalies FC/FV.",
                    "profils": [
                        "ALL"
                    ]
                }
            ],
            "champs": [
                {
                    "nom": "10 filtres globaux en cascade",
                    "type": "10 listes déroulantes",
                    "obligatoire": "Facultatif",
                    "valeurs": "Région, Centre/Site (actif en Analyse par centre uniquement), Date début, Date fin, Type, Processus, Contrôle, PC, Statut, Contrôleur",
                    "regles": "Comme en BDD, « Date début » seule filtre la date exacte. Pilotent l’ensemble des 7 catégories bleues."
                },
                {
                    "nom": "4 filtres dédiés « Suivi des Améliorations »",
                    "type": "4 listes déroulantes",
                    "obligatoire": "Facultatif",
                    "valeurs": "Sens de l’évolution (Tous / Amélioration / Dégradation / Stable), Processus, Source (FC & FV / FC / FV), Tri (Meilleure amélioration / Plus forte dégradation / Date récente / Région-Centre)",
                    "regles": "Affinent et classent uniquement le tableau comparatif avant/après suivi."
                },
                {
                    "nom": "5 filtres Synthèse Planification",
                    "type": "5 listes déroulantes",
                    "obligatoire": "Facultatif",
                    "valeurs": "Région, Centre/Site, Contrôleur, Nature (FC / FV), État (En cours / Clôturé)",
                    "regles": "Pilotent uniquement les 4 mini-KPI, les 2 barres FC/FV et le tableau de planification."
                },
                {
                    "nom": "3 filtres dédiés Couverture",
                    "type": "2 Dates + 1 Liste",
                    "obligatoire": "Facultatif (défaut année en cours)",
                    "valeurs": "Date début (01/01), Date fin (31/12), Type (Tous / Thématique / Systématique / Vérification)",
                    "regles": "Pilotent uniquement le graphique et le tableau nominal de couverture (10 régions / 135 centres)."
                },
                {
                    "nom": "Formules de calcul clés (dont Suivi des Améliorations)",
                    "type": "Indicateurs calculés",
                    "obligatoire": "Automatique",
                    "valeurs": "TC pondéré = (ΣOK / ΣEch) × 100 ; Clôture = (Clôturés / Total) × 100 ; Variation du TC = TC après − TC avant (> 0 Amélioration, < 0 Dégradation, = 0 Stable) ; Alerte si TC < 75 %",
                    "regles": "Criticité : Critique (TC < 60 ou KO ≥ 10), Élevé (TC < 80 ou KO ≥ 5), Modéré (TC < 95), Faible (TC ≥ 95 et KO < 5)."
                }
            ],
            "procedures": [
                {
                    "titre": "Analyser les performances via les 3 niveaux latéraux et les 7 boutons bleus",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Dans le menu latéral permanent (sous « 6. Analyse & Pilotage »), cliquez sur « Analyse par centre », « Analyse par région » ou « Analyse nationale » (Siège seul).",
                        "Affinez si nécessaire vos critères dans les 10 filtres globaux (Région, Centre, Période, Type, Processus, Contrôleur).",
                        "Cliquez sur l’un des 7 boutons bleus thématiques (« Vue d’ensemble », « Activité du contrôle », « Résultats du contrôle », « Gestion des risques », « Suivi des recommandations », « Suivi des améliorations », « Performance ») pour afficher uniquement les indicateurs, graphiques et tableaux associés.",
                        "Cliquez sur « Télécharger Excel » (classeur 7 à 8 onglets) ou « Imprimer PDF » (A4 paysage)."
                    ],
                    "resultat": "Navigation fluide sans doublon et rapport consolidé chiffré prêt pour diffusion ou comité de pilotage."
                },
                {
                    "titre": "Mesurer l’efficacité des actions correctives dans « Suivi des améliorations »",
                    "profils": [
                        "ALL"
                    ],
                    "etapes": [
                        "Sélectionnez le niveau souhaité dans le menu latéral (Centre, Région ou National) puis cliquez sur le bouton bleu « Suivi des améliorations ».",
                        "Consultez les 4 mini-KPI (Suivis comparés, Variation moyenne, Améliorations, Dégradations, Stables) et le tableau 9 colonnes (TC avant, TC après, Variation du TC et Sens de l’évolution).",
                        "Utilisez les 4 filtres dédiés (ex. Sens de l’évolution = « Dégradation » ou Tri = « Meilleure amélioration ») pour cibler les priorités."
                    ],
                    "resultat": "Identification immédiate des points de contrôle améliorés, dégradés ou stables après suivi, avec export disponible dans l’onglet Excel 8_Suivi_Ameliorations."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "AVERTISSEMENT IMPORTANT : ne pas utiliser « Vider TDB » pour effacer les filtres",
                    "detail": "Malgré son infobulle, le bouton « Vider TDB » déclenche un vidage/masquage complet de toute la base de données (y compris BDD et Planification).",
                    "solution": "Pour remettre les filtres du Tableau de Bord à zéro, utilisez exclusivement le bouton « Réinitialiser » situé dans la barre de filtres."
                },
                {
                    "type": "limite",
                    "titre": "Tableau « Suivi des améliorations » vide",
                    "detail": "Une ligne comparative apparaît uniquement lorsqu’un constat initial a fait l’objet d’un enregistrement via le bouton « Suivi » en Feuille 3 (FC) ou Feuille 4 (FV) sur le même point de contrôle.",
                    "solution": "Utilisez toujours « Suivi » (et non « Modifier ») lorsque vous réalisez un contrôle de suivi ultérieur afin d’alimenter automatiquement la comparaison avant/après."
                },
                {
                    "type": "limite",
                    "titre": "Écart possible entre la carte KPI Couverture et le Tableau de Couverture",
                    "detail": "La 5e carte KPI (Vue d’ensemble) applique les 10 filtres globaux, tandis que le Tableau et le Graphique de Couverture (Activité du contrôle) utilisent leurs 3 filtres autonomes (année civile en cours).",
                    "solution": "Alignez les dates entre la barre globale et la barre Couverture si vous souhaitez comparer les deux valeurs sur la même période."
                },
                {
                    "type": "limite",
                    "titre": "Pas de drill-down au clic sur les graphiques",
                    "detail": "Cliquer sur une barre ou un secteur ne change pas de niveau automatiquement.",
                    "solution": "Utilisez les 3 sous-onglets du menu latéral permanent (« Analyse par centre », « Analyse par région », « Analyse nationale ») et les 7 boutons bleus."
                },
                {
                    "type": "erreur",
                    "titre": "Indisponibilité temporaire du module d’export Excel",
                    "detail": "Coupure de connexion Internet empêchant le chargement du module d’export.",
                    "solution": "Vérifiez votre accès réseau puis cliquez sur « Actualiser » avant de relancer l’export Excel."
                }
            ]
        },
        {
            "id": "gestionacces",
            "code": "Feuille 8",
            "nom": "Gestion des accès & Sauvegarde",
            "fichier": "GestionAcces.html",
            "icone": "fa-user-shield",
            "profils": [
                "ADMIN"
            ],
            "badgeAcces": "Administrateur uniquement",
            "badgeClass": "badge-prof-admin",
            "objectif": "Offrir à l’Administrateur un centre de gouvernance privé et sécurisé par l’infrastructure Cloud sécurisée regroupant 4 onglets : (1) l’activation/désactivation en temps réel des 40 licences collaborateurs, (2) la sauvegarde et la restauration centralisées par compte utilisateur ou par snapshot la base Cloud sécurisée (y compris la récupération en 1 clic après « Vider la BDD » et un bouton « Vider » pour purger les données de test avant livraison), (3) le provisionnement sécurisé des 40 comptes dans le serveur d’authentification sécurisé, et (4) la gestion exclusive des mots de passe des 41 comptes (aucun collaborateur ne pouvant modifier son mot de passe lui-même).",
            "utilisateurs": [
                {
                    "profil": "Administrateur (admin-siege)",
                    "droits": "Accès exclusif et déverrouillage automatique dès la connexion Administrateur sur login.html. Seul habilité à modifier les mots de passe des 41 comptes (Onglet 4). Le compte Administrateur est toujours exempté de toute désactivation."
                },
                {
                    "profil": "Directeur, Chefs de service et Contrôleurs",
                    "droits": "Accès strictement interdit : le lien « 8. Gestion des accès » est totalement invisible dans le menu latéral, aucun bouton de changement de mot de passe n’existe dans leur espace, et tout accès direct à GestionAcces.html redirige immédiatement vers Planification.html. Côté serveur, les règles de sécurité rejettent toute requête non-Admin sur ces collections."
                }
            ],
            "interfaceZones": [
                {
                    "zone": "En-tête bleu marine & boutons d’actualisation",
                    "desc": "Affiche les pastilles d’administration privée et les boutons « Actualiser » (rechargement rapide sans compteur) et « Actualiser depuis le serveur »."
                },
                {
                    "zone": "Bandeau de session Administrateur sécurisée",
                    "desc": "S’affiche en vert (« Session Administrateur sécurisée active ») dès que l’Administrateur est connecté, avec bouton « Verrouiller » si vous souhaitez fermer temporairement le mode écriture."
                },
                {
                    "zone": "Onglet 1 — Licences & Accès (40 comptes)",
                    "desc": "4 cartes KPI (40 comptes gérés, Actifs, Désactivés, Répartition 6 Siège / 34 Régions), barre de recherche/filtres, actions de masse (« Initialiser manquants », « Tout activer », « Tout désactiver ») et tableau individuel « Activer » / « Désactiver »."
                },
                {
                    "zone": "Onglet 2 — Sauvegarde & Restauration BDD",
                    "desc": "Sélecteur des 41 comptes avec 5 compteurs temps réel (Missions, Constats FC, Constats FV, Planifications, Masqués « Vider »), boutons d’export individuel (JSON / Excel), « Restaurer données masquées (« Vider ») », « Restaurer depuis fichier JSON », tableau « Points de sauvegarde complets (la base Cloud sécurisée) » (avec « Créer un point de sauvegarde maintenant », « Actualiser la liste » et bouton rouge « Vider » pour purger les données de test), et « Journal d’audit »."
                },
                {
                    "zone": "Onglet 3 — Comptes le serveur d’authentification sécurisé (40 collaborateurs)",
                    "desc": "Affiche le statut de provisionnement des 40 comptes dans le serveur d’authentification sécurisé (« Provisionné » / « À provisionner »), permet de créer les comptes manquants en masse ou un par un, et génère la fiche confidentielle Excel/CSV des identifiants à télécharger localement."
                },
                {
                    "zone": "Onglet 4 — Gestion des mots de passe (41 comptes)",
                    "desc": "Espace exclusif Administrateur listant tous les 41 comptes (admin-siege + 40 collaborateurs) avec barre de recherche et filtre par affectation. Devant chaque compte figurent deux cellules (« Ancien mot de passe » et « Nouveau mot de passe » avec bouton œil et générateur de mot de passe fort), le bouton de confirmation « Valider » et l’indicateur vert « Mot de passe a été changé » horodaté, ainsi qu’un bouton d’export Excel des mots de passe modifiés dans la session."
                },
                {
                    "zone": "Onglet 5 : Agent Contrôleur IA (Admin IA Cloud)",
                    "desc": "Configuration centralisée du moteur IA hybride (Gemini gemini-3.1-flash-lite-preview avec cache persistant localStorage, ChatGPT ou Groq) et bascule transparente avec le Moteur Expert Barid 100 % hors-ligne."
                }
            ],
            "illustration": {
                "code": "CAP-08",
                "titre": "Feuille 8 : Gestion des Accès (4 onglets) — Gestion exclusive des mots de passe",
                "imageSrc": "guide-assets/11_gestion_acces_mdp.png",
                "layoutType": "gestionacces",
                "markers": [
                    {
                        "num": 1,
                        "label": "4 onglets d'administration sécurisés",
                        "detail": "Licences des 40 comptes, Sauvegarde & Restauration Cloud, Provisionnement des comptes et Gestion des mots de passe."
                    },
                    {
                        "num": 2,
                        "label": "Onglet 4 : Gestion des mots de passe",
                        "detail": "Réservé exclusivement à l'Administrateur : aucun collaborateur ne peut modifier son mot de passe de manière autonome."
                    },
                    {
                        "num": 3,
                        "label": "Cellules Ancien / Nouveau mot de passe",
                        "detail": "Saisissez l'ancien mot de passe et le nouveau mot de passe devant le compte concerné."
                    },
                    {
                        "num": 4,
                        "label": "Boutons Valider & Confirmation",
                        "detail": "Applique le changement sécurisé sur le serveur d'authentification et affiche la confirmation « Mot de passe a été changé »."
                    }
                ]
            },
            "boutons": [
                {
                    "nom": "Actualiser",
                    "zone": "En-tête (haut droite)",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Toujours actif (sans compteur)",
                    "effet": "Recharge entièrement la page GestionAcces.html."
                },
                {
                    "nom": "Actualiser depuis le serveur",
                    "zone": "En-tête (haut droite)",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active",
                    "effet": "Force une relecture immédiate des 40 licences depuis la base Cloud sécurisée."
                },
                {
                    "nom": "Activer / Désactiver (ligne) · Tout activer · Tout désactiver · Initialiser manquants",
                    "zone": "Onglet 1 — Licences & Accès",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active",
                    "effet": "Met à jour instantanément l’état actif/désactivé d’un ou des 40 comptes sur le serveur sécurisé (effet immédiat à la connexion et sous 60 s sur une session ouverte ; admin-siege reste toujours exempté)."
                },
                {
                    "nom": "Sauvegarde individuelle (JSON) / (Excel)",
                    "zone": "Onglet 2 — Sauvegarde & Restauration",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Un compte sélectionné dans la liste des 41 comptes",
                    "effet": "Télécharge uniquement les données appartenant au compte sélectionné (missions, constats FC, constats FV, planifications), même si ce compte est désactivé ou a cliqué sur « Vider la BDD »."
                },
                {
                    "nom": "Restaurer données masquées (« Vider »)",
                    "zone": "Onglet 2 — Sauvegarde & Restauration",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active",
                    "effet": "Réinitialise le masque personnel Cloud (masquage individuel) du compte sélectionné afin qu’il retrouve immédiatement toutes ses données après F5 (fonctionne à chaque fois, sans affecter les 40 autres comptes)."
                },
                {
                    "nom": "Restaurer depuis fichier JSON",
                    "zone": "Onglet 2 — Sauvegarde & Restauration",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Fichier .json de sauvegarde valide",
                    "effet": "Fusionne et restaure sur le serveur Cloud sécurisé uniquement les enregistrements appartenant au compte sélectionné."
                },
                {
                    "nom": "Créer un point de sauvegarde maintenant",
                    "zone": "Onglet 2 — Points de sauvegarde complets",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active",
                    "effet": "Crée un snapshot complet horodaté de toute la base sur le serveur Cloud sécurisé (avec découpage automatique si > 650 Ko). À lancer systématiquement avant toute mise à jour."
                },
                {
                    "nom": "JSON complet / Restaurer compte sélectionné (sur un snapshot)",
                    "zone": "Onglet 2 — Tableau des snapshots",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "≥ 1 snapshot existant",
                    "effet": "Télécharge l’archive JSON complète du snapshot ou restaure uniquement les données du compte cible sélectionné sans modifier les autres utilisateurs."
                },
                {
                    "nom": "Vider",
                    "zone": "Onglet 2 — Points de sauvegarde complets",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Confirmation Administrateur obligatoire",
                    "effet": "Purge proprement toutes les données de test (collections métier Cloud, masques « Vider », points de sauvegarde snapshots, journal d’audit et caches locaux) afin de livrer une base 100 % vierge et à jour à l’administration. Préserve intégralement les 40 comptes utilisateurs sécurisés, leurs licences et le compte Administrateur."
                },
                {
                    "nom": "Vérifier le statut · Provisionner les comptes manquants · Créer (ligne)",
                    "zone": "Onglet 3 — Comptes le serveur d’authentification sécurisé",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active",
                    "effet": "Vérifie l’état des 40 comptes et crée automatiquement dans le système d’authentification et la base Cloud sécurisée les comptes non encore provisionnés avec des mots de passe forts générés localement."
                },
                {
                    "nom": "Télécharger fiche identifiants (Excel) / (.csv)",
                    "zone": "Onglet 3 — Comptes le serveur d’authentification sécurisé",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Apparaît juste après un provisionnement",
                    "effet": "Enregistre sur votre ordinateur le fichier confidentiel des nouveaux identifiants et mots de passe générés (jamais enregistrés en clair sur aucun serveur)."
                },
                {
                    "nom": "Valider · Mot de passe a été changé (par compte)",
                    "zone": "Onglet 4 — Gestion des mots de passe",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active + Ancien et Nouveau mot de passe renseignés (≥ 6 caractères, différents)",
                    "effet": "Vérifie l’ancien mot de passe auprès du serveur d’authentification sécurisé, applique le nouveau mot de passe immédiatement sans perturber la session Administrateur, efface les champs saisis, fait passer le bouton de statut en vert « Mot de passe a été changé » (horodaté sur le serveur sécurisé) et enregistre l’action PASSWORD_CHANGED dans le Journal d’audit sans jamais écrire aucun mot de passe en clair."
                },
                {
                    "nom": "Générer (baguette magique) · Afficher/Masquer (œil) · Télécharger mots de passe modifiés (Excel)",
                    "zone": "Onglet 4 — Gestion des mots de passe",
                    "profils": [
                        "ADMIN"
                    ],
                    "conditions": "Session Administrateur sécurisée active (export Excel visible dès ≥ 1 changement dans la session)",
                    "effet": "Génère automatiquement un mot de passe fort pour un compte, permet de contrôler visuellement la saisie et d’exporter localement en Excel les nouveaux mots de passe modifiés durant la session en cours."
                },
                {
                    "nom": "Onglet 5 — Configurer IA Cloud (Gemini / ChatGPT / Groq)",
                    "role": "Permet à l’Administrateur d’activer le modèle rapide gemini-3.1-flash-lite-preview (recommandé pour la dictée Darija+FR et la rédaction Audit Senior) ou de rester en Moteur Expert Barid local.",
                    "profils": [
                        "ADMIN"
                    ]
                }
            ],
            "champs": [
                {
                    "nom": "Recherche, Affectation & État (Onglet 1)",
                    "type": "Texte + 2 listes",
                    "obligatoire": "Facultatif",
                    "valeurs": "Toutes affectations (Siège / 10 régions), Tous états (Actifs / Désactivés)",
                    "regles": "Filtrent instantanément le tableau des 40 collaborateurs."
                },
                {
                    "nom": "Compte utilisateur cible (Onglet 2)",
                    "type": "Liste déroulante (41 comptes)",
                    "obligatoire": "Oui (pour actions individuelles)",
                    "valeurs": "admin-siege + les 40 comptes Siège et Régions",
                    "regles": "Met à jour les 5 compteurs (Missions, FC, FV, Planifications, Masqués) et cible les actions de sauvegarde/restauration individuelle."
                },
                {
                    "nom": "Motif / Libellé du point de sauvegarde (Onglet 2)",
                    "type": "Texte",
                    "obligatoire": "Facultatif",
                    "valeurs": "Ex. « Sauvegarde avant mise à jour v1.3 »",
                    "regles": "Horodaté et journalisé automatiquement dans le tableau des snapshots et le journal d’audit."
                },
                {
                    "nom": "Ancien mot de passe & Nouveau mot de passe (Onglet 4)",
                    "type": "2 champs masqués par compte",
                    "obligatoire": "Oui (pour valider un changement)",
                    "valeurs": "Minimum 6 caractères (8+ recommandés), nouveau différent de l’ancien",
                    "regles": "Vérifiés directement sur le serveur d’authentification sécurisé ; vidés automatiquement dès confirmation sans aucun stockage en clair."
                }
            ],
            "procedures": [
                {
                    "titre": "Restaurer les données d’un collaborateur après un clic sur « Vider la BDD »",
                    "profils": [
                        "ADMIN"
                    ],
                    "etapes": [
                        "Ouvrez « 8. Gestion des accès » puis cliquez sur l’onglet « 2. Sauvegarde & Restauration BDD ».",
                        "Sélectionnez le compte du collaborateur (ex. CASA-001) dans la liste « Compte utilisateur cible » et vérifiez le compteur jaune « Masqués (Vider) ».",
                        "Cliquez sur le bouton jaune « Restaurer données masquées (« Vider ») » et confirmez.",
                        "Invitez le collaborateur à actualiser sa page (F5) : toutes ses données réapparaissent instantanément."
                    ],
                    "resultat": "Récupération immédiate en 1 clic sans aucun impact sur les 40 autres comptes, tracée dans le Journal d’audit."
                },
                {
                    "titre": "Créer un point de sauvegarde avant une mise à jour de l’application",
                    "profils": [
                        "ADMIN"
                    ],
                    "etapes": [
                        "Dans « 8. Gestion des accès » → onglet « 2. Sauvegarde & Restauration BDD », saisissez un motif clair (ex. « Avant mise à jour TDB »).",
                        "Cliquez sur « Créer un point de sauvegarde maintenant ».",
                        "Vérifiez que la ligne horodatée apparaît dans le tableau des snapshots (et téléchargez optionnellement le « JSON complet » sur votre PC)."
                    ],
                    "resultat": "Point de restauration complet sécurisé sur le serveur Cloud sécurisé avant toute évolution technique."
                },
                {
                    "titre": "Vider les données de test avant communication officielle à l’administration",
                    "profils": [
                        "ADMIN"
                    ],
                    "etapes": [
                        "Dans « 8. Gestion des accès » → onglet « 2. Sauvegarde & Restauration BDD », cliquez sur le bouton rouge « Vider ».",
                        "Lisez le récapitulatif et cliquez sur « Vider tout maintenant ».",
                        "Vérifiez que tous les compteurs, les snapshots et le journal d’audit sont remis à 0, tandis que vos 40 comptes (Onglet 3) et vos 40 licences (Onglet 1) restent intacts."
                    ],
                    "resultat": "Application 100 % vierge de toute donnée de test et immédiatement prête pour le lancement officiel."
                },
                {
                    "titre": "Changer le mot de passe d’un collaborateur ou du compte Administrateur (Onglet 4)",
                    "profils": [
                        "ADMIN"
                    ],
                    "etapes": [
                        "Dans « 8. Gestion des accès », cliquez sur le 4e onglet « 4. Gestion des mots de passe » et filtrez si besoin le compte souhaité parmi les 41 comptes.",
                        "Saisissez l’« Ancien mot de passe » dans la 1re cellule, puis saisissez le « Nouveau mot de passe » dans la 2e cellule (ou cliquez sur la baguette magique pour en générer un fort).",
                        "Cliquez sur « Valider » puis confirmez dans la fenêtre modale.",
                        "Vérifiez que le bouton de confirmation passe en vert « Mot de passe a été changé » avec la date/heure exacte, puis téléchargez si besoin la fiche Excel des mots de passe modifiés avant de fermer la page."
                    ],
                    "resultat": "Le nouveau mot de passe est actif instantanément sur le serveur d’authentification sécurisé (et la session Administrateur est rafraîchie automatiquement si admin-siege est modifié), avec zéro mot de passe en clair enregistré sur le serveur sécurisé."
                }
            ],
            "erreursPrecautions": [
                {
                    "type": "precaution",
                    "titre": "Télécharger immédiatement la fiche Excel après provisionnement (Onglet 3) ou changement de mot de passe (Onglet 4)",
                    "detail": "Par sécurité, les mots de passe générés ou modifiés ne sont conservés que temporairement en mémoire navigateur et jamais enregistrés en clair sur aucun serveur.",
                    "solution": "Téléchargez la fiche Excel confidentielle sur votre ordinateur avant de fermer ou d’actualiser la page, puis transmettez le nouveau mot de passe de manière sécurisée au collaborateur concerné."
                },
                {
                    "type": "precaution",
                    "titre": "Exclusivité absolue Administrateur sur les mots de passe",
                    "detail": "Aucun collaborateur (Contrôleur Régional, Chef de service ou Directeur) ne peut modifier son propre mot de passe dans l’application.",
                    "solution": "Toute demande de changement de mot de passe passe obligatoirement par l’Administrateur via l’Onglet 4 de la Feuille 8."
                },
                {
                    "type": "precaution",
                    "titre": "Réserver le bouton rouge « Vider » (Onglet 2) au nettoyage des données de test",
                    "detail": "Contrairement au bouton « Vider la BDD » de la Feuille 5 (qui crée un auto-snapshot), le bouton « Vider » de l’Onglet 2 purge également les snapshots et le journal d’audit pour repartir d’une page totalement vierge.",
                    "solution": "En phase d’exploitation officielle, n’utilisez pas le bouton rouge « Vider » de l’Onglet 2 sans avoir téléchargé vos sauvegardes JSON/Excel locales."
                }
            ]
        }
    ],
    "workflows": [
        {
            "id": "wf-a",
            "code": "Parcours A",
            "titre": "Cycle complet d’un Contrôle Permanent planifié par le Siège (FC)",
            "profils": [
                "CHEF_SERVICE",
                "DIRECTEUR",
                "CONTROLEUR",
                "ADMIN"
            ],
            "resume": "De la préparation multi-processus au Siège jusqu’à la consolidation dans la BDD et le Tableau de Bord.",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 2 — Planification",
                    "acteur": "Chef de service (ou Admin/Directeur)",
                    "action": "Sélectionnez les processus dans l’Étape 1A, composez les affectations (centres, contrôleurs, dates) dans l’Étape 1B, puis cliquez sur « Soumettre pour validation ».",
                    "resultat": "Campagne enregistrée au statut SOUMISE chez directeur-001."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 2 — Planification",
                    "acteur": "Directeur (directeur-001)",
                    "action": "Contrôlez ou ajustez les affectations dans l’Espace Directeur, cliquez sur « Valider la planification » puis sur « Notifier les collaborateurs ».",
                    "resultat": "Campagne VALIDEE et notification officielle reçue par les 7 comptes Siège."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 2 — Planification",
                    "acteur": "Chef de service auteur (ou Directeur/Admin)",
                    "action": "Ouvrez l’onglet « 2 — Diffusion de la planification validée » et cliquez sur « Diffuser les missions ».",
                    "resultat": "Chaque contrôleur désigné reçoit sa mission individuellement (statut DIFFUSEE)."
                },
                {
                    "num": 4,
                    "feuille": "Feuille 3 — Fiche de Contrôle",
                    "acteur": "Contrôleur désigné",
                    "action": "Ouvrez la mission (préchargée automatiquement ou via « Exécuter FC »), saisissez chaque PC (Pop, Ech, OK, Statut, Constat, Recommandation) puis cliquez sur « Archiver » PC par PC.",
                    "resultat": "Constats enregistrés en BDD et retirés un à un de la fiche."
                },
                {
                    "num": 5,
                    "feuille": "Feuilles 5 & 6 — BDD & TDB",
                    "acteur": "Contrôleur & Siège",
                    "action": "Vérifiez les constats dans la BDD (Feuille 5) et analysez les indicateurs dans le TDB (Feuille 6) via les 3 sous-onglets latéraux et les 7 boutons bleus.",
                    "resultat": "Taux de conformité, clôture, couverture, participation et suivi des améliorations mis à jour automatiquement."
                }
            ]
        },
        {
            "id": "wf-b",
            "code": "Parcours B",
            "titre": "Cycle complet d’une Vérification des Encaisses (FV)",
            "profils": [
                "CHEF_SERVICE",
                "DIRECTEUR",
                "CONTROLEUR",
                "ADMIN"
            ],
            "resume": "Planification en 2 étapes dans la Feuille 4, notification de lancement au contrôleur et saisie des constats Encaisses.json.",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 4 — Vérification Encaisses",
                    "acteur": "Chef de service (Siège)",
                    "action": "Dans l’Étape 1 FV, ajoutez les affectations (Centre, Contrôleur, Dates) puis cliquez sur « Soumettre pour validation ».",
                    "resultat": "Campagne CAMP-FV-* créée au statut SOUMISE."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 4 — Vérification Encaisses",
                    "acteur": "Directeur (directeur-001)",
                    "action": "Vérifiez les lignes dans l’Espace Directeur FV, cliquez sur « Valider la planification » puis « Notifier les collaborateurs ».",
                    "resultat": "Campagne VALIDEE et visible à l’Étape 2."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 4 — Vérification Encaisses",
                    "acteur": "Chef de service auteur (ou Directeur/Admin)",
                    "action": "À l’Étape 2 (ou depuis le tableau de suivi), cliquez sur « Exécuter la vérification » (envoi ciblé) ou « Diffuser les missions » (envoi global).",
                    "resultat": "Le contrôleur reçoit une notification de lancement dans sa Feuille 4."
                },
                {
                    "num": 4,
                    "feuille": "Feuille 4 — Vérification Encaisses",
                    "acteur": "Contrôleur désigné",
                    "action": "Cliquez sur « Ouvrir la vérification », ajoutez les PC depuis « Sélection Référence (Encaisses.json) », saisissez les indicateurs/constats et cliquez sur « Archiver » pour chaque PC.",
                    "resultat": "Constats FV enregistrés dans la BDD et mission passée à Clôturé."
                }
            ]
        },
        {
            "id": "wf-c",
            "code": "Parcours C",
            "titre": "Réaliser un contrôle régional direct (sans mandat Siège)",
            "profils": [
                "CONTROLEUR"
            ],
            "resume": "Lancement autonome d’un contrôle permanent par un contrôleur dans sa région ou en mission interrégionale.",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 2 — Planification",
                    "acteur": "Contrôleur Régional",
                    "action": "Vérifiez que des PC sont présents et cochés, puis remplissez les 6 champs de « Informations Générales de la Mission » (Région, Entité, Type, Début, Fin, Contrôleur).",
                    "resultat": "Formulaire prêt pour lancement."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 2 → Feuille 3",
                    "acteur": "Contrôleur Régional",
                    "action": "Cliquez sur « Lancer la Fiche de Contrôle ».",
                    "resultat": "Mission créée dans db.missions et ouverture automatique de FicheControle.html."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 3 — Fiche de Contrôle",
                    "acteur": "Contrôleur Régional",
                    "action": "Complétez et archivez chaque PC un par un.",
                    "resultat": "Les constats alimentent votre espace BDD et TDB (visibles également par le Siège)."
                }
            ]
        },
        {
            "id": "wf-d",
            "code": "Parcours D",
            "titre": "Modifier un constat existant vs Enregistrer un Suivi",
            "profils": [
                "ALL"
            ],
            "resume": "Savoir choisir entre corriger une erreur (Modifier) et tracer une vérification ultérieure (Suivi).",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 3 (FC) ou Feuille 4 (FV)",
                    "acteur": "Tous profils autorisés",
                    "action": "Dans « Espace Modification / Suivi & Suppression (Source BDD) », filtrez précisément par Date, Région, Site et Processus puis cliquez sur « Charger depuis BDD ».",
                    "resultat": "Le ou les constats recherchés s’affichent dans la fiche avec le statut « Chargé depuis BDD »."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 3 (FC) ou Feuille 4 (FV)",
                    "acteur": "Tous profils autorisés",
                    "action": "Modifiez les champs concernés (date, statut, chiffres ou texte) jusqu’à voir le badge « Modifié (Prêt pour Modifier ou Suivi) ».",
                    "resultat": "Modification détectée par la fiche."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 3 (FC) ou Feuille 4 (FV)",
                    "acteur": "Tous profils autorisés",
                    "action": "Cliquez sur « Modifier » pour corriger la ligne initiale en place (tag Modifié), OU cliquez sur « Suivi » pour conserver la ligne initiale intacte et créer une nouvelle ligne de suivi datée (tag Suivi).",
                    "resultat": "Mise à jour immédiate en BDD, retrait du PC de la fiche, et comparaison automatique avant/après disponible dans la catégorie « Suivi des améliorations » du TDB (cas Suivi)."
                }
            ]
        },
        {
            "id": "wf-e",
            "code": "Parcours E",
            "titre": "Synchroniser et exporter la Base de Données consolidée",
            "profils": [
                "ADMIN",
                "DIRECTEUR",
                "CHEF_SERVICE"
            ],
            "resume": "Vérifier la synchronisation temps réel de la BDD multi-postes et produire les archives Excel, PDF ou JSON de sauvegarde.",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 5 — BDD",
                    "acteur": "Administrateur / Siège",
                    "action": "Ouvrez la Feuille 5 (BDD) et vérifiez le témoin vert de synchronisation centralisée en temps réel.",
                    "resultat": "Toutes les modifications effectuées sur les postes Siège et Régions sont consolidées automatiquement."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 5 — BDD",
                    "acteur": "Administrateur / Siège",
                    "action": "Cliquez sur « Actualiser » pour forcer une mise à jour immédiate depuis le serveur sécurisé et réinitialiser les 8 filtres.",
                    "resultat": "Table unifiée FC + FV parfaitement à jour."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 5 — BDD",
                    "acteur": "Administrateur / Siège",
                    "action": "Cliquez sur « Télécharger fichier Excel », « Imprimer / Export PDF » ou « Exporter BDD (JSON) » pour produire votre archive bureautique ou de sauvegarde.",
                    "resultat": "Fichier d’archive enregistré localement sur votre poste."
                }
            ]
        },
        {
            "id": "wf-f",
            "code": "Parcours F",
            "titre": "Produire un reporting décisionnel depuis le Tableau de Bord",
            "profils": [
                "ALL"
            ],
            "resume": "Piloter le TDB depuis les 3 sous-onglets latéraux et les 7 boutons bleus, analyser les suivis d’amélioration et exporter le classeur Excel consolidé.",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 6 — TDB",
                    "acteur": "Tous profils",
                    "action": "Dans le menu latéral permanent (sous « 6. Analyse & Pilotage »), cliquez sur « Analyse par centre », « Analyse par région » ou « Analyse nationale » (Siège seul), puis appliquez vos filtres globaux.",
                    "resultat": "Le périmètre actif, les indicateurs et les 7 catégories bleues se mettent à jour instantanément."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 6 — TDB",
                    "acteur": "Tous profils",
                    "action": "Parcourez les 7 boutons bleus selon votre besoin : « Vue d’ensemble » (KPI), « Activité du contrôle » (Planification & Couverture), « Résultats du contrôle », « Gestion des risques » (Alertes < 75 %), « Suivi des recommandations », « Suivi des améliorations » (TC avant/après) et « Performance ».",
                    "resultat": "Affichage ciblé et clair de chaque thématique sans surcharge visuelle."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 6 — TDB",
                    "acteur": "Tous profils",
                    "action": "Cliquez sur « Télécharger Excel » pour obtenir le rapport multi-onglets ou sur « Imprimer PDF » (format A4 paysage).",
                    "resultat": "Fichier .xlsx (7 à 8 onglets incluant 8_Suivi_Ameliorations) ou impression PDF prête à diffuser."
                }
            ]
        },
        {
            "id": "wf-g",
            "code": "Parcours G",
            "titre": "Administrer les licences, sauvegarder et restaurer un compte (Feuille 8 — Admin)",
            "profils": [
                "ADMIN"
            ],
            "resume": "Piloter l’activation des 40 collaborateurs, créer un point de sauvegarde avant mise à jour, récupérer en 1 clic un compte vidé ou purger les données de test.",
            "etapes": [
                {
                    "num": 1,
                    "feuille": "Feuille 8 — Onglet 1 (Licences)",
                    "acteur": "Administrateur (admin-siege)",
                    "action": "Ouvrez « 8. Gestion des accès » (déverrouillée automatiquement) et activez ou désactivez les comptes collaborateurs souhaités.",
                    "resultat": "Statut mis à jour immédiatement sur le serveur Cloud sécurisé (compte désactivé bloqué dès la connexion ou sous 60 s)."
                },
                {
                    "num": 2,
                    "feuille": "Feuille 8 — Onglet 2 (Sauvegarde)",
                    "acteur": "Administrateur (admin-siege)",
                    "action": "Avant chaque mise à jour de l’application, saisissez un motif et cliquez sur « Créer un point de sauvegarde maintenant ».",
                    "resultat": "Snapshot complet horodaté stocké sur le serveur Cloud sécurisé."
                },
                {
                    "num": 3,
                    "feuille": "Feuille 8 — Onglet 2 (Restauration)",
                    "acteur": "Administrateur (admin-siege)",
                    "action": "Si un collaborateur a cliqué sur « Vider la BDD » ou rencontré un incident, sélectionnez son compte dans la liste des 41 comptes puis cliquez sur « Restaurer données masquées (« Vider ») » ou « Restaurer compte sélectionné » depuis un snapshot.",
                    "resultat": "Le collaborateur retrouve immédiatement l’intégralité de ses données après F5, sans aucun effet sur les 40 autres comptes."
                },
                {
                    "num": 4,
                    "feuille": "Feuille 8 — Onglet 2 (Bouton Vider)",
                    "acteur": "Administrateur (admin-siege)",
                    "action": "Pour préparer une livraison vierge à l’administration après des essais, cliquez sur le bouton rouge « Vider » et confirmez.",
                    "resultat": "Toutes les données de test, masques, snapshots et logs d’audit sont remis à 0, tandis que les 40 comptes utilisateurs sécurisés et leurs licences restent intacts."
                },
                {
                    "num": 5,
                    "feuille": "Feuille 8 — Onglet 4 (Mots de passe)",
                    "acteur": "Administrateur (admin-siege)",
                    "action": "Pour modifier le mot de passe d’un compte (parmi les 41 comptes), ouvrez l’onglet « 4. Gestion des mots de passe », saisissez l’ancien mot de passe et le nouveau mot de passe puis cliquez sur « Valider ».",
                    "resultat": "Mot de passe mis à jour immédiatement sur le serveur d’authentification sécurisé, bouton vert « Mot de passe a été changé » horodaté et export Excel optionnel disponible pour la session."
                }
            ]
        }
    ],
    "faq": [
        {
            "cat": "Prise en main",
            "profils": [
                "ALL"
            ],
            "q": "À quoi sert le bouton « Mode démo » sur les Feuilles 1, 2, 3 et 4 ?",
            "r": "Le bouton « Mode démo » permet de tester l'application ou d'effectuer une présentation avec des scénarios réalistes Barid Al-Maghrib en 1 clic. Il est 100 % non destructif : aucune donnée n'est enregistrée en BDD tant que vous ne cliquez pas volontairement sur Archiver, Soumettre ou Lancer."
        },
        {
            "cat": "Traçabilité & Archives",
            "profils": [
                "ALL"
            ],
            "q": "Comment fonctionne l'archivage sur les 12 mois complets ?",
            "r": "Dans la Feuille 5 (BDD), cliquez sur « Archives (12 mois) » : les 12 mois de l'année (01 - Janvier jusqu'à 12 - Décembre) sont toujours structurés et visibles avec leurs compteurs FC, FV, Planifications et Historique, ainsi qu'un export JSON structuré sur les 12 mois."
        },
        {
            "cat": "Traçabilité & Archives",
            "profils": [
                "ALL"
            ],
            "q": "Comment consulter qui a modifié, suivi ou supprimé une fiche ?",
            "r": "Ouvrez la Feuille 5 (BDD) : la colonne « Historique des actions » affiche les dernières opérations sur chaque ligne (et est incluse dans l'export Excel), et le bouton « Historique » ouvre le journal nominatif complet incluant même les fiches supprimées (mises en évidence en rouge avec date, heure, utilisateur, rôle et région)."
        },
        {
            "cat": "Sécurité & Droits",
            "profils": [
                "ALL"
            ],
            "q": "Qui a le droit de Modifier, faire un Suivi ou Supprimer un contrôle ou une vérification ?",
            "r": "Sur l'ensemble des feuilles (Planification, FC, FV), les actions Modifier, Suivi et Supprimer sont strictement autorisées uniquement pour 4 parties : (1) l'utilisateur ayant réalisé le contrôle, (2) les contrôleurs de sa région d'appartenance, (3) les contrôleurs de la région concernée par le contrôle en cas de mission interrégionale, et (4) le Siège (Administrateur, Directeur et les 5 Chefs de service). Tout autre compte voit un cadenas « Lecture seule »."
        },
        {
            "cat": "Accès & Profils",
            "profils": [
                "CONTROLEUR",
                "CHEF_SERVICE",
                "DIRECTEUR"
            ],
            "q": "Pourquoi les Feuilles 1 « Référentiel de contrôle » et 8 « Gestion des accès » n’apparaissent-elles pas dans mon menu ?",
            "r": "Les Feuilles 1 (index.html) et 8 (GestionAcces.html) sont réservées exclusivement au compte Administrateur (admin-siege). Pour les 40 autres comptes, ces liens sont automatiquement masqués et tout accès direct redirige vers la Feuille 2 (Planification). Les Chefs de service et le Directeur accèdent au référentiel des 1 605 PC directement dans l’Étape 1 de la Feuille 2."
        },
        {
            "cat": "Accès & Profils",
            "profils": [
                "ALL"
            ],
            "q": "Un collaborateur peut-il changer son mot de passe lui-même ? Comment modifier un mot de passe ?",
            "r": "Non. Par mesure de sécurité et de gouvernance centralisée, aucun collaborateur ne peut modifier son propre mot de passe. Seul l’Administrateur (admin-siege) peut changer le mot de passe de n’importe lequel des 41 comptes via la Feuille 8 (« 8. Gestion des accès » → 4e onglet « 4. Gestion des mots de passe ») en saisissant l’ancien mot de passe, le nouveau mot de passe, puis en cliquant sur « Valider ». Dès confirmation, le statut passe en vert « Mot de passe a été changé »."
        },
        {
            "cat": "Accès & Profils",
            "profils": [
                "ALL"
            ],
            "q": "Que faire si la connexion affiche « Votre compte est actuellement désactivé par l’administrateur » ?",
            "r": "Votre identifiant et votre mot de passe sont corrects, mais la licence d’accès de votre compte est actuellement désactivée dans la base Cloud sécurisée. Contactez l’Administrateur afin qu’il clique sur « Activer » en face de votre compte dans « 8. Gestion des accès » (Onglet 1)."
        },
        {
            "cat": "Accès & Profils",
            "profils": [
                "CONTROLEUR"
            ],
            "q": "Pourquoi le sous-onglet « Analyse nationale » est-il grisé dans le menu latéral du Tableau de Bord (TDB) ?",
            "r": "L’analyse nationale consolidée sur les 10 régions est réservée aux 7 comptes de l’Espace Siège. En tant que Contrôleur Régional, vous accédez depuis le menu latéral permanent aux sous-onglets « Analyse par région » (ouvert par défaut) et « Analyse par centre », avec les 7 mêmes catégories bleues sur votre périmètre autorisé."
        },
        {
            "cat": "Accès & Profils",
            "profils": [
                "ALL"
            ],
            "q": "Le « Guide d’utilisation » est-il accessible à tous les comptes sans restriction ?",
            "r": "Oui. La Feuille 7 « Guide d’utilisation » est accessible à l’ensemble des 41 comptes (Administrateur, Directeur, 5 Chefs de service et 34 Contrôleurs régionaux) sans restriction de profil ni de licence, en mode consultation seule."
        },
        {
            "cat": "Saisie FC & FV",
            "profils": [
                "ALL"
            ],
            "q": "Quelle est la différence entre « Archiver », « Modifier » et « Suivi » sur un Point de Contrôle ?",
            "r": "« Archiver » enregistre un nouveau constat (ou sauvegarde un PC) dans la BDD. « Modifier » met à jour sur place un constat déjà archivé (chargé depuis la BDD) en ajoutant le badge « Modifié ». « Suivi » conserve la ligne initiale intacte dans la BDD et crée une NOUVELLE ligne distincte datée (badge « Suivi ») pour tracer l’évolution dans le temps et alimenter le tableau « Suivi des améliorations » du TDB."
        },
        {
            "cat": "Saisie FC & FV",
            "profils": [
                "ALL"
            ],
            "q": "Pourquoi un Point de Contrôle disparaît-il de ma fiche juste après avoir cliqué sur Archiver, Modifier ou Suivi ?",
            "r": "C’est le comportement normal : dès que le PC est enregistré en BDD, il est immédiatement retiré de la fiche de saisie pour vous permettre de traiter proprement les PC restants un par un, sans risque de double saisie. Un bandeau de confirmation s’affiche en haut de l’espace Modification."
        },
        {
            "cat": "Planification",
            "profils": [
                "CHEF_SERVICE",
                "DIRECTEUR",
                "ADMIN"
            ],
            "q": "Un contrôleur voit-il une campagne dès que je la soumets pour validation ?",
            "r": "Non. Tant qu’une campagne FC ou FV est au statut « SOUMISE » ou « VALIDEE », elle reste strictement interne au Siège. Un contrôleur régional ne la voit qu’après la diffusion officielle (« Diffuser les missions » ou « Exécuter la vérification » à l’Étape 2), et uniquement s’il est nommément affecté."
        },
        {
            "cat": "Planification",
            "profils": [
                "CHEF_SERVICE"
            ],
            "q": "Pourquoi ne vois-je pas le bouton « Diffuser les missions » sur la campagne d’un autre Chef de service ?",
            "r": "À l’Étape 2 (FC et FV), la diffusion d’une campagne validée est réservée au Chef de service qui l’a soumise, ainsi qu’au Directeur et à l’Administrateur."
        },
        {
            "cat": "Planification",
            "profils": [
                "CONTROLEUR",
                "ALL"
            ],
            "q": "Comment fonctionne une mission interrégionale (contrôleur d’une région intervenant dans une autre région) ?",
            "r": "L’application gère nativement les missions interrégionales : le Siège peut affecter un contrôleur sur un centre d’une autre région (badge rose « Interrégional »). Après archivage, les constats sont visibles par le Siège, par la région du contrôleur et par la région du centre contrôlé."
        },
        {
            "cat": "Sécurité & Données",
            "profils": [
                "ALL"
            ],
            "q": "Que fait exactement le bouton « Vider » ? Vais-je effacer les données de mes collègues ?",
            "r": "Si vous êtes Directeur, Chef de service ou Contrôleur Régional : NON, aucune donnée n’est supprimée sur le serveur ni chez vos collègues (les lignes sont uniquement masquées dans votre vue via fci_user_hidden), et l’Administrateur peut restaurer vos données en 1 clic depuis la Feuille 8 ! En compte Administrateur, « Vider la BDD » génère automatiquement un point de sauvegarde Cloud (auto-snapshot) avant la suppression globale."
        },
        {
            "cat": "Sécurité & Données",
            "profils": [
                "ADMIN"
            ],
            "q": "Peut-on récupérer et restaurer la BDD d’un seul collaborateur (même désactivé) sans toucher aux autres comptes ?",
            "r": "Oui ! Dans la Feuille 8 (« 8. Gestion des accès » → onglet « 2. Sauvegarde & Restauration BDD »), sélectionnez le compte concerné dans la liste des 41 comptes : vous pouvez consulter ses compteurs, télécharger sa sauvegarde individuelle (JSON ou Excel), restaurer en 1 clic ses données masquées après « Vider la BDD », ou restaurer son compte depuis un snapshot Cloud ou un fichier JSON sans affecter les 40 autres utilisateurs."
        },
        {
            "cat": "Sécurité & Données",
            "profils": [
                "ADMIN"
            ],
            "q": "Comment nettoyer toutes les données de test avant de communiquer l’application à l’administration ?",
            "r": "Dans la Feuille 8 → onglet « 2. Sauvegarde & Restauration BDD », cliquez sur le bouton rouge « Vider » puis confirmez. Toutes les données métier de test, masques, snapshots et entrées du journal d’audit sont remis à zéro, tandis que vos 40 comptes le serveur d’authentification sécurisé, leurs licences et le compte Administrateur restent intacts."
        },
        {
            "cat": "Sécurité & Données",
            "profils": [
                "ALL"
            ],
            "q": "Pourquoi dois-je me reconnecter après avoir fermé mon navigateur ?",
            "r": "Par mesure de sécurité, la session FCI est volontairement maintenue en session volatile sécurisée et non de façon permanente. Fermer l’onglet ou le navigateur déconnecte automatiquement votre compte."
        },
        {
            "cat": "BDD & Exports",
            "profils": [
                "ALL"
            ],
            "q": "Pourquoi le filtre « Date début » seul ne m’affiche-t-il qu’une seule journée en BDD ou TDB ?",
            "r": "Dans la BDD et le TDB, sélectionner uniquement « Date début » filtre sur cette date exacte. Pour filtrer une plage de dates, renseignez également « Date fin » (ou uniquement « Date fin » pour obtenir toutes les dates jusqu’à cette date)."
        },
        {
            "cat": "BDD & Exports",
            "profils": [
                "ALL"
            ],
            "q": "Quelle est la différence entre « Télécharger fichier Excel » et « Exporter (JSON) » dans la BDD ?",
            "r": "« Télécharger fichier Excel » exporte uniquement les lignes actuellement filtrées à l’écran dans un tableur .xlsx lisible. « Exporter (JSON) » sauvegarde l’intégralité technique de votre périmètre BDD (sans tenir compte des filtres écran) pour archivage/backup."
        },
        {
            "cat": "TDB & Indicateurs",
            "profils": [
                "ALL"
            ],
            "q": "Comment fonctionne le tableau « Suivi des améliorations » dans le Tableau de Bord ?",
            "r": "Accessible via le bouton bleu « Suivi des améliorations » dans les 3 niveaux (Centre, Région, National), il compare automatiquement chaque constat enregistré via le bouton « Suivi » (FC ou FV) avec son taux de conformité initial (TC avant). Il calcule Variation du TC = TC après − TC avant et affiche immédiatement le « Sens de l’évolution » : 🟢 Amélioration (positif), 🔴 Dégradation (négatif) ou 🟡 Stable (nul)."
        },
        {
            "cat": "TDB & Indicateurs",
            "profils": [
                "ALL"
            ],
            "q": "Comment est calculé le Taux de Conformité Pondéré dans le TDB ?",
            "r": "Il est calculé par la formule (Somme des OK ÷ Somme des Échantillons) × 100 sur les constats filtrés (et par la moyenne simple des taux individuels si la somme des échantillons vaut 0)."
        },
        {
            "cat": "TDB & Indicateurs",
            "profils": [
                "ALL"
            ],
            "q": "Pourquoi le Taux de Couverture de la carte KPI 5 diffère-t-il parfois du Tableau de Couverture ?",
            "r": "La 5e carte KPI (bouton bleu « Vue d’ensemble ») reflète les 10 filtres globaux du haut de page, alors que la section Couverture (bouton bleu « Activité du contrôle ») possède ses 3 propres filtres (initialisés sur l’année civile en cours)."
        },
        {
            "cat": "Sécurité & Données",
            "profils": [
                "ALL"
            ],
            "q": "Consulter ce Guide d’utilisation risque-t-il de modifier mes fiches ou ma BDD ?",
            "r": "Jamais. Le Guide d’utilisation fonctionne en consultation seule stricte : il ne lit ni ne modifie aucune donnée métier sur le serveur Cloud sécurisé ni dans le cache local."
        },
        {
            "cat": "Agent Contrôleur IA (FCI V2)",
            "profils": [
                "ALL"
            ],
            "q": "Comment fonctionne l’Agent Contrôleur IA (AC) sur FC (Feuille 3) et FV (Feuille 4) ?",
            "r": "AC s’adapte à chaque fiche : en FC il cible un PC ou tous les PC ; en FV il cible un constat précis (PC #i · Constat #j), tout un PC ou toute la fiche. Il extrait POP, ECH, OK, KO, TC (%) et les écarts d’encaisse (DH/MAD), rédige Constat et Recommandation SMART (via « ⚡ Générer », « 📝 Rédiger Constat FCI » ou « 💡 Recommandation SMART »), et n’édite jamais l’Avis du Chef de Centre."
        },
        {
            "cat": "Agent Contrôleur IA (FCI V2)",
            "profils": [
                "ALL"
            ],
            "q": "Pourquoi un message rouge bloque-t-il « Générer » quand ECH > POP ?",
            "r": "Par intégrité statistique et d’audit, l’échantillon contrôlé (ECH) ne peut jamais dépasser la population (POP). En saisie manuelle comme en dictée vocale, FC et FV affichent un blocage en rouge dès que ECH > POP."
        },
        {
            "cat": "Archives FCI V2",
            "profils": [
                "ALL"
            ],
            "q": "Comment les archives FC et FV sont-elles enregistrées dans le dossier Archive FCI V2 ?",
            "r": "À chaque archivage, modification ou suivi en FC et FV, les données sont enregistrées en parallèle dans la BDD et dans le dossier d’archives mensuel V2 (archives/AAAA/MM/FC_AAAA-MM.json et FV_AAAA-MM.json). Si le Token GitHub n’est pas encore configuré sur votre navigateur, la file d’attente locale conserve les lots et les synchronise dès la saisie du token (ou via « Sync BDD → GitHub (FC & FV) » dans BDD.html)."
        }
    ],
    "troubleshooting": [
        {
            "symptome": "« Nom d’utilisateur ou mot de passe incorrect. » sur login.html",
            "feuille": "Connexion",
            "profils": [
                "ALL"
            ],
            "cause": "Faute de frappe dans l’identifiant (ex. espace oublié dans chef service-001, double A dans LAYOUNE-001) ou erreur de majuscule/minuscule dans le mot de passe sécurisé.",
            "solution": "Utilisez l’icône œil pour contrôler votre mot de passe, vérifiez le format exact de votre identifiant et reconnectez-vous."
        },
        {
            "symptome": "« Votre compte est actuellement désactivé par l’administrateur. » sur login.html",
            "feuille": "Connexion",
            "profils": [
                "ALL"
            ],
            "cause": "La licence du collaborateur est à l’état « Désactivé » sur le serveur sécurisé (Feuille 8).",
            "solution": "Demandez à l’Administrateur d’activer votre compte dans « 8. Gestion des accès » (Onglet 1 : Licences & Accès) puis reconnectez-vous."
        },
        {
            "symptome": "Badge rouge « referentiel.json introuvable » ou « Encaisses.json introuvable »",
            "feuille": "Feuilles 1, 2, 4",
            "profils": [
                "ALL"
            ],
            "cause": "Ouverture des fichiers HTML directement via file:// (le navigateur bloque les appels fetch locaux) ou absence du fichier JSON à côté des pages.",
            "solution": "Ouvrez l’application depuis son adresse web (portail web officiel sécurisé) et vérifiez la présence de referentiel.json et Encaisses.json."
        },
        {
            "symptome": "« ⚠️ L’échantillon doit être inférieur ou égal à la population. »",
            "feuille": "Feuilles 3 & 4",
            "profils": [
                "ALL"
            ],
            "cause": "La valeur saisie dans Échantillon dépasse celle saisie dans Population (alors que Population > 0). L’application remet automatiquement Échantillon à 0.",
            "solution": "Saisissez d’abord la Population totale, puis un Échantillon inférieur ou égal à cette Population."
        },
        {
            "symptome": "« ⚠️ Point \"...\" : Échantillon requis / Constat obligatoire / Recommandation obligatoire. »",
            "feuille": "Feuille 3 (FC)",
            "profils": [
                "ALL"
            ],
            "cause": "Un ou plusieurs champs obligatoires du PC sont vides ou Échantillon vaut 0.",
            "solution": "Complétez Échantillon (> 0), Constat et Recommandation (ainsi que Région, Centre et Contrôleur en haut de page) avant de cliquer sur Archiver."
        },
        {
            "symptome": "« ⚠️ Aucune modification détectée sur ce point de contrôle. »",
            "feuille": "Feuilles 3 & 4",
            "profils": [
                "ALL"
            ],
            "cause": "Clic sur « Modifier » ou « Suivi » sur un constat chargé depuis la BDD sans avoir modifié aucun de ses champs.",
            "solution": "Modifiez au moins un champ (date, statut, chiffres, constat, recommandation ou avis) jusqu’à l’apparition du badge « Modifié », puis cliquez à nouveau."
        },
        {
            "symptome": "« La date fin ... doit être postérieure ou égale à la date début. »",
            "feuille": "Feuilles 2 & 4",
            "profils": [
                "ADMIN",
                "DIRECTEUR",
                "CHEF_SERVICE"
            ],
            "cause": "La date de fin choisie précède chronologiquement la date de début.",
            "solution": "Sélectionnez une date de fin identique ou ultérieure à la date de début."
        },
        {
            "symptome": "« Seul le compte directeur-001 est habilité à valider / notifier... »",
            "feuille": "Feuille 2",
            "profils": [
                "ADMIN",
                "CHEF_SERVICE"
            ],
            "cause": "Tentative d’action réservée au rôle DIRECTEUR.",
            "solution": "Seul le compte directeur-001 peut valider les campagnes soumises et émettre la notification officielle au Siège."
        },
        {
            "symptome": "« Veuillez sélectionner au moins un critère ... dans la BDD. » ou « Aucun constat correspondant »",
            "feuille": "Feuilles 3 & 4",
            "profils": [
                "ALL"
            ],
            "cause": "Aucun des 4 filtres BDD n’a été sélectionné, ou aucun constat accessible à votre profil ne correspond à la combinaison choisie.",
            "solution": "Sélectionnez au moins une Date, une Région, un Site ou un Processus présent dans la liste, ou vérifiez votre périmètre d’accès."
        },
        {
            "symptome": "Le bouton « Export Excel » sur Feuille 3 (FC) ou Feuille 4 (FV) ne télécharge pas de fichier",
            "feuille": "Feuilles 3 & 4",
            "profils": [
                "ALL"
            ],
            "cause": "Limite technique connue de l’export Excel direct sur ces deux feuilles de saisie.",
            "solution": "Archivez vos PC puis utilisez « Télécharger fichier Excel » dans la Feuille 5 (BDD) ou dans la Feuille 6 (TDB), qui génèrent des classeurs .xlsx complets."
        },
        {
            "symptome": "Le module d’export Excel ne répond pas lors du téléchargement",
            "feuille": "Feuilles 1, 5, 6, 8",
            "profils": [
                "ALL"
            ],
            "cause": "Coupure temporaire de connexion Internet lors du chargement initial de la page.",
            "solution": "Rétablissez la connexion Internet et cliquez sur « Actualiser » avant de relancer l’export Excel."
        },
        {
            "symptome": "Un poste affiche un décalage temporaire avec les dernières saisies d’un autre PC",
            "feuille": "Feuilles 3, 4, 5, 6",
            "profils": [
                "ALL"
            ],
            "cause": "Micro-coupure réseau empêchant le rafraîchissement automatique en arrière-plan.",
            "solution": "Vérifiez votre connexion Internet puis cliquez sur « Actualiser » : la synchronisation serveur rétablit immédiatement l’état à jour sur tous les postes."
        },
        {
            "symptome": "Mes données n’apparaissent plus après un clic sur « Vider » ou « Vider TDB »",
            "feuille": "Toutes feuilles",
            "profils": [
                "ALL"
            ],
            "cause": "En compte collaborateur, « Vider » a masqué vos lignes uniquement dans votre vue personnelle (masquage personnel côté serveur, sans aucune suppression définitive). En Admin, un auto-snapshot a été généré avant la suppression globale.",
            "solution": "Demandez à l’Administrateur d’ouvrir « 8. Gestion des accès » → onglet « 2. Sauvegarde & Restauration BDD », sélectionner votre compte et cliquer sur « Restaurer données masquées (« Vider ») » (ou « Restaurer compte sélectionné » sur le dernier snapshot), puis appuyez sur F5."
        },
        {
            "symptome": "Je change de compte sur le même ordinateur et je vois une ancienne fiche ouverte en Feuille 3",
            "feuille": "Feuille 3 (FC)",
            "profils": [
                "ALL"
            ],
            "cause": "Le brouillon de travail temporaire peut rester en cache du navigateur sur un poste partagé.",
            "solution": "Chargez votre propre mission depuis vos tuiles « Mes Missions Diffusées » ou depuis « Planification »."
        },
        {
            "symptome": "Dans Encaisses.json (Feuille 4), je ne trouve pas séparément le PC EMS-Chronopost ou Chèques bancaires compte BAM",
            "feuille": "Feuille 4 (FV)",
            "profils": [
                "ALL"
            ],
            "cause": "Dans le référentiel actuel, ces deux points partagent exactement le même intitulé de contrôle que le versement espèces compte BAM.",
            "solution": "Ajoutez le point « Contrôle de versement des fonds... » puis utilisez « Ajouter un autre constat à ce point » en précisant clairement EMS-Chronopost ou Chèques bancaires dans le texte du Constat."
        }
    ],
    "bestPractices": [
        {
            "titre": "Qualité et traçabilité des constats",
            "icone": "fa-check-double",
            "couleur": "#047857",
            "conseils": [
                "Renseignez toujours l’ensemble des métadonnées (Région, Centre, Dates, Contrôleur) avant d’archiver le premier PC.",
                "En Feuille 3 (FC), définissez la « Date contrôle » globale avant d’ajuster des dates individuelles par PC (la date globale écrase toutes les dates PC ouverts).",
                "Utilisez « Modifier » uniquement pour corriger une erreur de saisie ; utilisez « Suivi » pour tracer une nouvelle vérification ultérieure sans perdre l’historique.",
                "Lors d’un rechargement depuis la BDD pour modification, filtrez toujours jusqu’au Site contrôlé afin d’éviter de mélanger plusieurs centres."
            ]
        },
        {
            "titre": "Précautions sur les boutons « Vider » et « Supprimer »",
            "icone": "fa-triangle-exclamation",
            "couleur": "#DC2626",
            "conseils": [
                "Ne cliquez jamais sur « Vider TDB » ou « Vider » (en-tête/sous-espaces) si vous voulez seulement réinitialiser des filtres : utilisez « Réinitialiser » (TDB), « Vider filtres » (Feuille 1) ou « Désélectionner tout » (Feuille 2).",
                "Sur une carte PC individuelle (FC/FV), seul le bouton « Vider » de la carte reste purement local sans impact BDD.",
                "Si un collaborateur clique par erreur sur « Vider la BDD », rien n’est perdu : l’Administrateur peut restaurer sa vue en 1 clic dans la Feuille 8 (Onglet 2).",
                "En compte Administrateur, réservez le bouton rouge « Vider » de la Feuille 8 (Onglet 2) au nettoyage complet des données de test avant livraison officielle."
            ]
        },
        {
            "titre": "Sécurité des comptes & confidentialité",
            "icone": "fa-shield-halved",
            "couleur": "#003366",
            "conseils": [
                "Ne partagez jamais votre identifiant, votre mot de passe sécurisé ni votre fichier Excel confidentiel d’identifiants (ne le partagez jamais sur un espace public ou non sécurisé).",
                "Cliquez systématiquement sur le bouton rouge « Déconnexion » en bas de la barre latérale à la fin de votre session, en particulier sur un poste partagé.",
                "En cas de départ ou d’incident sur un poste collaborateur, l’Administrateur peut désactiver son compte immédiatement depuis la Feuille 8 (Onglet 1) sans perdre ses données."
            ]
        },
        {
            "titre": "Sauvegarde Cloud, Mises à jour & pérennité des données",
            "icone": "fa-cloud-arrow-up",
            "couleur": "#1D4ED8",
            "conseils": [
                "Avant chaque mise à jour de l’application, créez un point de sauvegarde horodaté dans la Feuille 8 (Onglet 2 → « Créer un point de sauvegarde maintenant ») : les mises à jour de l’application sont totalement indépendantes des données stockées dans la base Cloud sécurisée.",
                "Téléchargez périodiquement un « JSON complet » (Feuille 8) comme sauvegarde hors-site complémentaire.",
                "Vérifiez que les navigateurs sont actualisés avec Ctrl + F5 après toute mise à jour officielle de l’application."
            ]
        }
    ]
};
})();
