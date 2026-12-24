# Fiches de calcul

Générateur de fiches de mathématiques à imprimer : « Imprimer » donne tout de suite le PDF d'une fiche, et « Ajouter à ma feuille d'entraînement » réunit plusieurs fiches dans un seul PDF (barre en bas de page, ordre et nombre modifiables, aperçu des pages). Le PDF est recto-verso, corrigé au dos, deux fiches par feuille A4 par défaut. Chaque fiche a son mode d'emploi : consigne, méthode et durée conseillée. La rubrique « Cours » (dossier `cours/`) contient des cours rédigés en LaTeX, en PDF, avec leurs exercices. Tout se passe dans le navigateur : pas de serveur, pas de base de données. Le site tient dans `index.html`.

## Première visite

À la première ouverture, l'accueil guide pas à pas : élève, parent ou enseignant, puis la classe, puis le besoin. À la quatrième étape, une vraie feuille est affichée, recto et verso, prête à imprimer ; un élève peut aussi commencer le test de niveau. Une visite guidée d'une minute montre ensuite la page de la classe, une chose à la fois. Le guide se passe d'un clic et se reprend depuis l'accueil ou le mode d'emploi. Le rôle et la classe choisis restent sur l'appareil.

## Rubriques

- **Séance mélangée à imprimer** (page d'accueil et page de chaque classe, pour les parents et les professeurs) : une feuille, 11 questions de 6 chapitres mélangés et un problème à rédiger, corrigé et méthodes au dos. « Imprimer 4 semaines » donne 8 séances datées (jours 0, 3, 7, 10, 14, 17, 21, 24) ; l'algorithme FSRS-6, avec ses paramètres par défaut, choisit les chapitres à revoir à chaque séance. En 3e, elle garde quatre chapitres de 4e (relatifs, fractions, proportionnalité, Pythagore), utiles aux automatismes du brevet. Les chapitres pas encore vus se décochent. Seuls la classe et ces choix sont gardés, sur l'appareil.
- **Toutes les fiches** : tables de multiplication (0 à 12), quotients, encadrements du millier au millième, fractions, équations du premier et du second degré.
- **Sixième** : nombres décimaux, opérations, premières fractions, pourcentages, proportionnalité, périmètres et aires, durées, premières probabilités (programme du BO n° 16 du 17 avril 2025).
- **Cinquième** : priorités, nombres relatifs, nombres premiers, fractions, carrés et cubes, calcul littéral, équations, proportionnalité et ratios, angles, aires et volumes, moyenne et fréquence (BO n° 10 du 5 mars 2026, en vigueur en 5e depuis la rentrée 2026).
- **Quatrième** : relatifs, priorités, fractions, puissances de 10, réduire et développer, équations, Pythagore, proportionnalité, statistiques, pourcentages.
- **Troisième** : brevets blancs d'entraînement générés (sujets inédits, pas des annales) en trois niveaux (format 2026 : 9 automatismes dont 4 QCM pour 6 points sans calculatrice, puis problèmes pour 12 points et 2 points de rédaction, avec figures, Scratch et corrigé détaillé), facteurs premiers, notation scientifique, identités remarquables, équations, Thalès, trigonométrie, fonctions affines, probabilités. Une section « Annales officielles » renvoie aux PDF des vrais sujets (sessions 2026 et 2025, sujets de référence éduscol) et à leurs corrigés, sans les recopier.
- **Seconde** : automatismes du programme 2026 (puissances, racines, fractions, pourcentages, intervalles, conversions, développer, factoriser, isoler une variable, inéquations, repère, droites et systèmes, images).
- **S'entraîner en ligne** : un test d'une vingtaine de questions, de la 6e à la 2nde quelle que soit la classe de l'élève, situe l'élève **dans chaque compétence** (« Fractions : niveau 5e, Équations : niveau 4e »…) au lieu de lui donner un niveau global. Il se met en pause et se reprend. Ensuite, des leçons de 5 questions ; une compétence gagne une classe quand chaque chapitre de cette classe a deux leçons réussies, à deux jours différents. Après une erreur, l'élève voit la réponse, la méthode et, si une règle la reconnaît, l'erreur probable. La progression est enregistrée sur l'appareil, par initiales ; chaque leçon et chaque test sont envoyés au professeur si l'élève a accepté le lien de sa feuille.
- **Mode d'emploi** et **Sources** : tout ce que le site sait faire, et les 87 sources sur lesquelles il s'appuie, avec ce qui a été lu de chacune.
- **Carte des chapitres** : les 60 chapitres de la 6e à la 2nde et leurs liens. Un chapitre touché montre ce qu'il faut savoir avant et ce qu'il ouvre ; après le test, la carte coche les chapitres acquis. Les liens sont décrits dans `PRE` (dans `index.html`) : le premier de chaque liste est le lien principal. Ils ont été établis à partir des programmes et sont à relire par un enseignant.

### Comment le test choisit ses questions

Pour chacune des 8 compétences, le test garde la probabilité de chaque niveau (modèle bayésien : un élève réussit 88 % des questions d'une classe acquise, 20 % de celles de la classe suivante). Il pose la question la plus utile, en préférant une question faisable, surtout après des erreurs ; les deux premières sont faciles. Sur des élèves simulés qui suivent ce modèle, il trouve la bonne classe dans 78 à 87 % des cas, et à une classe près dans 96 à 99 % ; avec un élève étourdi (25 % d'erreurs), 54 à 82 % et 83 à 97 %. **Il n'a pas encore été comparé à l'avis de professeurs sur de vrais élèves.**

Impression : recto-verso, bord long.

## Comptes, progressions et résultats dans Google

Le site est statique : il n'a pas de serveur. Les comptes et les résultats sont gardés dans **une feuille Google du professeur** (ou du responsable du site), par un script Apps Script que le site fournit.

1. Ouvrez [un nouveau projet Apps Script](https://script.google.com/create), effacez tout, collez le script affiché en bas de « S'entraîner en ligne » (rubrique « Enseignant »), enregistrez.
2. **Déployer › Nouveau déploiement**, type « Application Web », exécuter en tant que **moi**, accès **tout le monde**. Autorisez, puis copiez l'adresse qui finit par `/exec`.
3. Collez-la dans la même rubrique : le site vérifie la liaison et donne le lien des élèves (`…/?feuille=…`), avec un code de 6 caractères à leur transmettre.

Le script crée le classeur « Fiches de calcul · progressions » : onglet **Comptes** (une ligne par élève, son niveau dans chaque compétence) et onglet **Résultats** (une ligne par leçon ou test).

**Pour proposer les comptes à tous les visiteurs**, sans lien de professeur, écrivez l'adresse `/exec` dans la constante `BASE` de `index.html`.

- **Compte** : un identifiant (initiales et 3 chiffres) et un code secret de trois mots, fabriqués par le script. Ni nom, ni e-mail. Le code n'est gardé nulle part en clair ; l'appareil ne garde qu'un jeton.
- **Code perdu** : écrire trois mots dans la colonne « Nouveau code » de l'élève.
- **Limites** : 8 essais de connexion par 10 minutes, 300 créations par heure, 5 appareils par compte, suppression des comptes et des résultats après 12 mois. Supprimer un compte supprime aussi ses résultats.
- **Accord** : à l'ouverture du lien, l'élève accepte ou refuse la feuille. Il peut arrêter l'envoi, se déconnecter ou supprimer son compte.
- **Données de mineurs** : même sans nom, un identifiant est une donnée personnelle. Dans un établissement, l'accord du chef d'établissement et l'inscription au registre des traitements sont nécessaires ; consulter le délégué à la protection des données. Informer les familles, limiter l'accès au classeur, le supprimer en fin d'année.

jsPDF et la police Andika sont servis par le site (dossier `lib/`) ; jsPDF est repris de cdnjs seulement si le fichier local manque.

## Test automatique

`node tests/essai-sans-compte.js` (avec Playwright et Chromium) joue le trajet d'un élève : lien du professeur, essai sans compte, retour un autre jour, création du compte, autre appareil. Le script Google fourni par le site est exécuté sur place, dans un faux Google : rien n'est envoyé. L'option `--en-ligne` fait le même essai sur le site publié.
