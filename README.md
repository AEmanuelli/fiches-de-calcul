# Fiches de calcul

Générateur de fiches de mathématiques à imprimer, présenté comme une boutique en ligne : on ajoute des fiches au panier, puis on télécharge un seul PDF recto-verso avec le corrigé au dos de chaque fiche. Tout se passe dans le navigateur : pas de serveur, pas de base de données. Le site tient dans `index.html`.

## Rubriques

- **Toutes les fiches** : tables de multiplication (0 à 12), quotients, encadrements du millier au millième, fractions, équations du premier et du second degré.
- **Quatrième** : relatifs, priorités, fractions, puissances de 10, réduire et développer, équations, Pythagore, proportionnalité, statistiques, pourcentages.
- **Troisième** : brevets blancs complets en trois niveaux (format 2026 : automatismes 6 points sans calculatrice, puis problèmes 14 points, avec figures, Scratch et corrigé détaillé), facteurs premiers, notation scientifique, identités remarquables, équations, Thalès, trigonométrie, fonctions affines, probabilités.
- **Seconde** : automatismes du programme 2026 (puissances, racines, fractions, pourcentages, intervalles, conversions, développer, factoriser, isoler une variable, inéquations, repère, droites et systèmes, images).
- **S'entraîner en ligne** : un parcours de compétences façon Duolingo pour la 4e, la 3e et la 2nde. Leçons de 5 questions corrigées instantanément, compétences à faire monter jusqu'au niveau 5 (la suivante se débloque au niveau 1), XP, série de jours et objectif du jour, révision mixte ciblée sur les points faibles. Recommandations : rappel de méthode après deux erreurs, compétence signalée quand la réussite passe sous 60 %, proposition de revoir la notion préalable (par exemple Développer avant Factoriser). La progression est enregistrée sur l'appareil, par initiales ; chaque leçon terminée est envoyée au professeur.

Impression : recto-verso, bord long.

## Recevoir les résultats de l'entraînement dans une feuille Google

1. Créez une feuille Google Sheets vide.
2. Menu **Extensions › Apps Script** : remplacez le code par celui affiché sur la page « S'entraîner en ligne » (rubrique « Enseignant »), puis enregistrez.
3. **Déployer › Nouveau déploiement**, type « Application Web », exécuter en tant que **moi**, accès **tout le monde**. Autorisez, puis copiez l'URL qui se termine par `/exec`.
4. Collez-la dans le champ prévu sur la page : vous obtenez un lien du type `https://aemanuelli.github.io/fiches-de-calcul/?feuille=…#entrainement` à donner aux élèves. Leurs résultats arrivent dans l'onglet « Résultats » de votre feuille (date, initiales, groupe, classe, compétence, score, niveau atteint, XP, durée, erreurs).

Seules les initiales et le groupe sont envoyés, jamais de nom.

Bibliothèques chargées : jsPDF (cdnjs) et la police Andika (Google Fonts).
