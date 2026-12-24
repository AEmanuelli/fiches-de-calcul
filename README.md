# Fiches de calcul

Générateur de fiches de mathématiques à imprimer : « Imprimer » donne tout de suite le PDF d'une fiche, et « Ajouter à ma feuille d'entraînement » réunit plusieurs fiches dans un seul PDF (barre en bas de page, ordre et nombre modifiables, aperçu des pages). Le PDF est recto-verso, corrigé au dos, deux fiches par feuille A4 par défaut. Chaque fiche a son mode d'emploi : consigne, méthode et durée conseillée. La rubrique « Cours » (dossier `cours/`) contient des cours rédigés en LaTeX, en PDF, avec leurs exercices. Tout se passe dans le navigateur : pas de serveur, pas de base de données. Le site tient dans `index.html`.

## Première visite

À la première ouverture, l'accueil guide pas à pas : élève, parent ou enseignant, puis la classe, puis le besoin. À la quatrième étape, une vraie feuille est affichée, recto et verso, prête à imprimer ; un élève peut aussi commencer le test de niveau. Une visite guidée d'une minute montre ensuite la page de la classe, une chose à la fois. Le guide se passe d'un clic et se reprend depuis l'accueil ou le mode d'emploi. Le rôle et la classe choisis restent sur l'appareil.

## Rubriques

- **Séance mélangée à imprimer** (page d'accueil et page de chaque classe, pour les parents et les professeurs) : une feuille, 12 questions de 6 chapitres mélangés, corrigé et méthodes au dos. « Imprimer 4 semaines » donne 8 séances datées (jours 0, 3, 7, 10, 14, 17, 21, 24) ; l'algorithme FSRS-6, avec ses paramètres par défaut, choisit les chapitres à revoir à chaque séance. En 3e, elle garde quatre chapitres de 4e (relatifs, fractions, proportionnalité, Pythagore), utiles aux automatismes du brevet. Les chapitres pas encore vus se décochent. Seuls la classe et ces choix sont gardés, sur l'appareil.
- **Toutes les fiches** : tables de multiplication (0 à 12), quotients, encadrements du millier au millième, fractions, équations du premier et du second degré.
- **Sixième** : nombres décimaux, opérations, premières fractions, pourcentages, proportionnalité, périmètres et aires, durées, premières probabilités (programme du BO n° 16 du 17 avril 2025).
- **Cinquième** : priorités, nombres relatifs, nombres premiers, fractions, carrés et cubes, calcul littéral, équations, proportionnalité et ratios, angles, aires et volumes, moyenne et fréquence (BO n° 10 du 5 mars 2026, en vigueur en 5e depuis la rentrée 2026).
- **Quatrième** : relatifs, priorités, fractions, puissances de 10, réduire et développer, équations, Pythagore, proportionnalité, statistiques, pourcentages.
- **Troisième** : brevets blancs d'entraînement générés (sujets inédits, pas des annales) en trois niveaux (format 2026 : automatismes 6 points sans calculatrice, puis problèmes 14 points, avec figures, Scratch et corrigé détaillé), facteurs premiers, notation scientifique, identités remarquables, équations, Thalès, trigonométrie, fonctions affines, probabilités. Une section « Annales officielles » renvoie aux PDF des vrais sujets (sessions 2026 et 2025, sujets de référence éduscol) et à leurs corrigés, sans les recopier.
- **Seconde** : automatismes du programme 2026 (puissances, racines, fractions, pourcentages, intervalles, conversions, développer, factoriser, isoler une variable, inéquations, repère, droites et systèmes, images).
- **S'entraîner en ligne** : un test d'une vingtaine de questions, de la 6e à la 2nde quelle que soit la classe de l'élève, situe l'élève **dans chaque compétence** (« Fractions : niveau 5e, Équations : niveau 4e »…) au lieu de lui donner un niveau global. Il se met en pause et se reprend. Ensuite, des leçons de 5 questions ; une compétence gagne une classe quand chaque chapitre de cette classe a deux leçons réussies. La progression est enregistrée sur l'appareil, par initiales ; chaque leçon et chaque test sont envoyés au professeur si l'élève a accepté le lien de sa feuille.
- **Carte des chapitres** : les 51 chapitres de la 6e à la 2nde et leurs liens. Un chapitre touché montre ce qu'il faut savoir avant et ce qu'il ouvre ; après le test, la carte coche les chapitres acquis. Les liens sont décrits dans `PRE` (dans `index.html`) : le premier de chaque liste est le lien principal. Ils ont été établis à partir des programmes et sont à relire par un enseignant.

### Comment le test choisit ses questions

Pour chacune des 8 compétences, le test garde la probabilité de chaque niveau (modèle bayésien : un élève réussit 88 % des questions d'une classe acquise, 20 % de celles de la classe suivante). Il pose la question la plus utile, en préférant une question faisable, surtout après des erreurs ; les deux premières sont faciles. Sur des élèves simulés qui suivent ce modèle, il trouve la bonne classe dans 79 à 89 % des cas, et à une classe près dans 96 à 99 % ; avec un élève étourdi (25 % d'erreurs), 57 à 84 % et 84 à 98 %. **Il n'a pas encore été comparé à l'avis de professeurs sur de vrais élèves.**

Impression : recto-verso, bord long.

## Recevoir les résultats de l'entraînement dans une feuille Google

1. Créez une feuille Google Sheets vide.
2. Menu **Extensions › Apps Script** : remplacez le code par celui affiché sur la page « S'entraîner en ligne » (rubrique « Enseignant »), puis enregistrez.
3. **Déployer › Nouveau déploiement**, type « Application Web », exécuter en tant que **moi**, accès **tout le monde**. Autorisez, puis copiez l'URL qui se termine par `/exec`.
4. Collez-la dans le champ prévu sur la page : vous obtenez un lien du type `https://aemanuelli.github.io/fiches-de-calcul/?feuille=…` à donner aux élèves. Leurs résultats arrivent dans l'onglet « Résultats » de votre feuille (date, initiales, groupe, classe, compétence, score, niveau atteint, XP, durée, erreurs).

À l'ouverture du lien, le site demande à l'élève s'il veut envoyer ses résultats à cette feuille, et affiche un code de 6 caractères. Donnez ce code avec le lien (il est écrit sous le lien) : l'élève vérifie ainsi que la feuille est bien la vôtre. Rien ne part avant son accord, et il peut arrêter l'envoi à tout moment.

Seules les initiales et le groupe identifient l'élève, jamais son nom.

jsPDF et la police Andika sont servis par le site (dossier `lib/`) ; jsPDF est repris de cdnjs seulement si le fichier local manque.
