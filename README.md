# Fiches de calcul

Générateur de fiches de mathématiques à imprimer : « Imprimer » donne tout de suite le PDF d'une fiche, et « Ajouter à ma feuille d'entraînement » réunit plusieurs fiches dans un seul PDF (barre en bas de page, ordre et nombre modifiables, aperçu des pages). Le PDF est recto-verso, corrigé au dos, deux fiches par feuille A4 par défaut. Chaque fiche a son mode d'emploi : consigne, méthode et durée conseillée. La rubrique « Cours » (dossier `cours/`) contient des cours rédigés en LaTeX, en PDF, avec leurs exercices. Tout se passe dans le navigateur : pas de serveur, pas de base de données. Le site tient dans `index.html`.

## Première visite

À la première ouverture, l'accueil guide pas à pas : élève, parent ou enseignant, puis la classe, puis le besoin. À la quatrième étape, une vraie feuille est affichée, recto et verso, prête à imprimer ; un élève peut aussi commencer le test de niveau. Une visite guidée d'une minute montre ensuite la page de la classe, une chose à la fois. Le guide se passe d'un clic et se reprend depuis l'accueil ou le mode d'emploi. Le rôle et la classe choisis restent sur l'appareil.

## Rubriques

- **Séance mélangée à imprimer** (page d'accueil et pages 4e, 3e, 2nde, pour les parents et les professeurs) : une feuille, 12 questions de 6 chapitres mélangés, corrigé et méthodes au dos. « Imprimer 4 semaines » donne 8 séances datées (jours 0, 3, 7, 10, 14, 17, 21, 24) ; l'algorithme FSRS-6, avec ses paramètres par défaut, choisit les chapitres à revoir à chaque séance. En 3e, elle garde quatre chapitres de 4e (relatifs, fractions, proportionnalité, Pythagore), utiles aux automatismes du brevet. Les chapitres pas encore vus se décochent. Seuls la classe et ces choix sont gardés, sur l'appareil.
- **Toutes les fiches** : tables de multiplication (0 à 12), quotients, encadrements du millier au millième, fractions, équations du premier et du second degré.
- **Quatrième** : relatifs, priorités, fractions, puissances de 10, réduire et développer, équations, Pythagore, proportionnalité, statistiques, pourcentages.
- **Troisième** : brevets blancs d'entraînement générés (sujets inédits, pas des annales) en trois niveaux (format 2026 : automatismes 6 points sans calculatrice, puis problèmes 14 points, avec figures, Scratch et corrigé détaillé), facteurs premiers, notation scientifique, identités remarquables, équations, Thalès, trigonométrie, fonctions affines, probabilités. Une section « Annales officielles » renvoie aux PDF des vrais sujets (sessions 2026 et 2025, sujets de référence éduscol) et à leurs corrigés, sans les recopier.
- **Seconde** : automatismes du programme 2026 (puissances, racines, fractions, pourcentages, intervalles, conversions, développer, factoriser, isoler une variable, inéquations, repère, droites et systèmes, images).
- **S'entraîner en ligne** : un test de niveau adaptatif d'une dizaine de questions (il sonde le parcours par dichotomie et s'arrête dès que le niveau est situé), qui débloque les compétences déjà acquises et indique le point de départ. Puis un parcours façon Duolingo dans l'ordre du programme (4e et 3e : programme du cycle 4 du BO du 30 juillet 2020, en vigueur en 2026-2027 ; 2nde : BO du 2 avril 2026) : leçons de 5 questions, niveaux 1 à 5 (la compétence suivante se débloque au niveau 1), XP, série de jours, révision mixte, rappels de méthode et recommandations. À côté de chaque compétence, la fiche à imprimer avec « Imprimer la fiche » et « Ajouter à ma feuille d'entraînement ». La progression est enregistrée sur l'appareil, par initiales ; chaque leçon et chaque test sont envoyés au professeur si l'élève a accepté le lien de sa feuille.

Impression : recto-verso, bord long.

## Recevoir les résultats de l'entraînement dans une feuille Google

1. Créez une feuille Google Sheets vide.
2. Menu **Extensions › Apps Script** : remplacez le code par celui affiché sur la page « S'entraîner en ligne » (rubrique « Enseignant »), puis enregistrez.
3. **Déployer › Nouveau déploiement**, type « Application Web », exécuter en tant que **moi**, accès **tout le monde**. Autorisez, puis copiez l'URL qui se termine par `/exec`.
4. Collez-la dans le champ prévu sur la page : vous obtenez un lien du type `https://aemanuelli.github.io/fiches-de-calcul/?feuille=…` à donner aux élèves. Leurs résultats arrivent dans l'onglet « Résultats » de votre feuille (date, initiales, groupe, classe, compétence, score, niveau atteint, XP, durée, erreurs).

À l'ouverture du lien, le site demande à l'élève s'il veut envoyer ses résultats à cette feuille, et affiche un code de 6 caractères. Donnez ce code avec le lien (il est écrit sous le lien) : l'élève vérifie ainsi que la feuille est bien la vôtre. Rien ne part avant son accord, et il peut arrêter l'envoi à tout moment.

Seules les initiales et le groupe identifient l'élève, jamais son nom.

jsPDF et la police Andika sont servis par le site (dossier `lib/`) ; jsPDF est repris de cdnjs seulement si le fichier local manque.
