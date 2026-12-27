# Fiches de calcul

Un site gratuit, sans publicité, pour entraîner ses **réflexes en maths**, brique par brique, à son rythme et en plus des cours, de la 6e à la 2nde : https://aemanuelli.github.io/fiches-de-calcul/

**En chantier.** Le site change souvent et peut contenir des erreurs. Une erreur, une idée ? « Donner mon avis », en haut du site, suffit.

- **À l'écran** : une séance courte chaque jour, préparée pour l'élève, avec un exemple d'abord et chaque erreur corrigée pas à pas.
- **Sur papier** : des fiches et des séances mélangées en PDF, recto-verso, corrigé au dos. « Ajouter à ma feuille » réunit plusieurs fiches dans un seul PDF.
- **Au tableau** : des questions flash à projeter.

Tout se passe dans le navigateur : pas de serveur, pas de base de données. Une fois ouvert, le site marche aussi sans connexion. Les cours (dossier `cours/`) sont rédigés en LaTeX et fournis en PDF, avec leurs exercices.

## L'accueil

L'accueil dit d'abord à quoi sert le site, puis pose une seule question : « Qu'est-ce qui t'aiderait ? ». Il ne demande jamais qui est là.

| Réponse | Où elle mène | Choix |
| --- | --- | --- |
| Savoir où j'en suis | La première question du test de départ, ou le résultat s'il est déjà fait | 1 |
| M'entraîner chaque jour | La classe par laquelle commencer, puis la première leçon ; ensuite, la séance du jour | 2, puis 1 |
| Reprendre un chapitre qui coince | Le chapitre, puis un exemple corrigé | 2 |
| Imprimer une feuille | La classe, puis la feuille prête et son bouton « Imprimer » ; ou un seul chapitre | 3, puis 2 |
| Préparer un contrôle ou le brevet | Un chapitre, un brevet blanc ou les annales | 2 |
| Projeter des questions | La série à projeter (pratique en classe) | 2 |

- **« Je ne sais pas »** est toujours une réponse possible quand une classe est demandée : elle mène au test de départ.
- **Au retour** : plus de présentation. Ce qui est commencé (séance, test, feuille) ou le dernier chapitre imprimé vient en premier. La classe et le nombre de fiches sont gardés, et se changent sur la feuille.
- **« Autre chose »** montre tout le site sur un écran.
- **« Passer »**, la recherche et les onglets évitent la question. Le bouton « Me guider » y ramène depuis les autres pages.
- **Comment on avance ici** (`/#pourquoi`) explique en un écran l'idée des étages, avec une équation de 3e et les fractions de 5e : on part de ce que l'élève sait, et rien n'est obligatoire.

| Adresse | Ce qu'on voit |
| --- | --- |
| `/` | La présentation à la première visite, puis la question |
| `/#troisieme`, `/#brevet`, `/#flash`… | La page demandée |
| `/#fiche-r8` | Une fiche, sur la page de sa classe |
| `/#carte-r8`, `/#carte-5sym` | Un chapitre ou une autre notion sur la carte : avant, après, et ce que demande le programme |
| `/#pourquoi` | Comment on avance ici |
| `/#programme-quatrieme` | Tout le programme d'une classe : ce qui s'entraîne ici, où apprendre le reste, ce qu'il reste |
| `/#exemple-r8-12` | Un exemple corrigé ; un autre nombre donne un autre exemple |
| `/#feuille-b2-17` | Une feuille précise et son corrigé (fiche, test ou brevet blanc) |
| `/?feuille=…` | L'entraînement, avec la demande d'accord pour la feuille du professeur |

La classe, le nombre de fiches et une séance commencée (gardée deux jours) restent sur l'appareil. Le site dit « tu » partout ; « vous » est réservé aux parties écrites pour un parent ou pour la classe.

## Rubriques

- **Séance mélangée** (« Imprimer une feuille » à l'accueil, et page de chaque classe) : une feuille, 11 questions de 6 chapitres mélangés et un problème à rédiger, corrigé et méthodes au dos. « Un mois » donne 8 séances datées (jours 0, 3, 7, 10, 14, 17, 21, 24) ; l'algorithme FSRS-6, avec ses paramètres par défaut, choisit les chapitres à revoir à chaque séance. En 3e, elle garde quatre chapitres de 4e (relatifs, fractions, proportionnalité, Pythagore), utiles aux automatismes du brevet. Les chapitres pas encore vus se décochent. Seuls la classe et ces choix sont gardés, sur l'appareil.
- **Tables et bases** : tables de multiplication (0 à 12), quotients, encadrements du millier au millième, fractions, équations du premier et du second degré.
- **Sixième** : nombres décimaux, opérations, premières fractions, pourcentages, proportionnalité, périmètres et aires, durées, premières probabilités (programme du BO n° 16 du 17 avril 2025).
- **Cinquième** : priorités, nombres relatifs, nombres premiers, fractions, carrés et cubes, calcul littéral, équations, proportionnalité et ratios, angles, aires et volumes, moyenne et fréquence (BO n° 10 du 5 mars 2026, en vigueur en 5e depuis la rentrée 2026).
- **Quatrième** : relatifs, priorités, fractions, puissances de 10, réduire et développer, équations, Pythagore, proportionnalité, statistiques, pourcentages.
- **Troisième** : brevets blancs d'entraînement générés (sujets inédits, pas des annales) en trois niveaux (format 2026 : 9 automatismes dont 4 QCM pour 6 points sans calculatrice, puis problèmes pour 12 points et 2 points de rédaction, avec figures, Scratch et corrigé détaillé), facteurs premiers, notation scientifique, identités remarquables, équations, Thalès, trigonométrie, fonctions affines, probabilités. La page **Brevet** réunit les sujets blancs et les annales : elle renvoie aux PDF des vrais sujets (sessions 2026 et 2025, sujets de référence éduscol) et à leurs corrigés, sans les recopier.
- **Seconde** : automatismes du programme 2026 (puissances, racines, fractions, pourcentages, intervalles, conversions, développer, factoriser, isoler une variable, inéquations, repère, droites et systèmes, images).
- **Programme de l'année** (à la demande : bas de page, page de chaque classe, carte, recherche) : les 191 notions des programmes officiels, de la 6e à la 2nde. Le site en entraîne 76 ; elles se remplissent avec les résultats de l'élève. Les autres renvoient à une vidéo, une simulation ou des exercices corrigés, et l'élève les coche lui-même. « Ce qu'il me reste » cache ce qui est su. Chaque notion cite sa phrase officielle et sa page.
- **Voir en images** : pour chaque chapitre, des vidéos courtes ou des simulations d'autres sites (Lumni, PhET, Yvan Monka, Paul Olivier, Hedacademy…), repliées sous l'exemple, sous la solution après une erreur, et sur la carte. Rien n'est chargé avant de toucher un lien.
- **S'entraîner** :
  - *Test de départ* : une vingtaine de questions, de la 6e à la 2nde, sans demander la classe, pour situer l'élève **dans chaque compétence** (« Fractions : jusqu'en 5e, Équations : jusqu'en 4e »). Il commence par « Multiplier, diviser par 10, 100 », dont presque tout dépend, puis par les carrefours de la carte (proportionnalité de 5e, nombres relatifs, équations et Pythagore de 4e), du plus abordable au plus dur pour l'élève, et se sert des liens de la carte pour poser moins de questions. Il se met en pause, se reprend, et peut s'arrêter dès la 12e question.
  - *Séance du jour* : un ou deux essais sur des questions manquées, les chapitres qui risquent d'être oubliés, puis le chapitre suivant. Un chapitre nouveau commence par un exemple, puis un exemple à finir, puis des questions de la plus simple à la plus difficile. Après une erreur ou « Je ne sais pas » : la solution de cette question, étape par étape, un dessin quand il aide, un conseil si l'erreur est connue, et une question jumelle avant la fin.
  - *Reprendre* : une séance commencée est gardée deux jours sur l'appareil, à la question près.
  - *Valider* : 4 bonnes réponses sur 5, à deux jours différents. Une compétence gagne une classe quand tous les chapitres de cette classe sont validés.
  - *Tables* : 36 produits, chacun revient quand l'élève risque de l'oublier. *Problèmes* : 58 modèles, avec schéma et phrase de réponse.
  - *Bravo !* : à la première bonne réponse d'une sorte de question où beaucoup d'élèves se trompent en arrivant en 2nde (–2x = 3, + 3 %, 10³ × 10⁵, 4/5 – 1/3), l'élève lit ce qu'il sait faire, puis le chiffre du ministère. Une fois par sorte (`bravo`, dans `js/erreurs.js`).
  - Pas de points, pas de série de jours, pas de classement : l'élève voit ses réponses justes, ses chapitres validés, et ce qu'il ne savait pas et sait maintenant.
- **Questions flash** (pratique en classe) : 3, 5 ou 8 questions à projeter, sur les chapitres choisis ; réponse, puis solution pas à pas ; au clavier ou à la télécommande ; « Mêmes questions, autres nombres » pour reprendre une série.
- **Mode d'emploi** et **Sources** : tout ce que le site sait faire, et les 110 sources sur lesquelles il s'appuie, avec ce qui a été lu de chacune.
- **Carte des maths** : tout le programme, de la 6e à la 2nde, sur un seul dessin. En couleur, les 60 chapitres du site ; en contour, les 115 notions qui s'apprennent ailleurs, avec leurs liens et une case « Je sais faire ». Une case touchée allume ce qu'il faut savoir avant et ce qu'elle ouvre, et montre la phrase du programme en vigueur, avec un lien vers la bonne page. « Chapitres du site » cache les autres notions. Sur téléphone, on voit une classe à la fois. Après le test, la carte coche les chapitres acquis. Les liens entre chapitres sont dans `PRE` (`index.html`), le premier de chaque liste étant le principal ; ceux des autres notions sont dans `CARTE` et `AIDE` (`js/programme.js`), qui ne changent rien à la séance du jour. Tous ont été établis à partir des programmes et sont à relire par un enseignant.

### Comment le test choisit ses questions

Le test ne demande pas la classe. Sur des élèves simulés (2 500 par réglage), il place bien 80 % des compétences sans elle, contre 83 % avec elle, en 22 questions dans les deux cas. Si la classe est connue, il s'en sert.

Pour chacune des 8 compétences, le test garde la probabilité de chaque niveau (modèle bayésien : un élève réussit 88 % des questions d'une classe acquise, 20 % de celles de la classe suivante). Il pose la question la plus utile, en préférant une question faisable, surtout après des erreurs. Les liens de la carte comptent pour un quart d'une réponse : un chapitre réussi rend probable ce qu'il faut savoir avant, un chapitre raté rend improbable ce qu'il ouvre. Sur 1 500 élèves simulés de chaque sorte, il trouve la bonne classe dans 87 à 90 % des cas, avec 17 à 20 questions (86 à 90 % et 20 à 21 questions sans les carrefours ni les liens) ; avec des élèves étourdis (25 % d'erreurs), 68 à 78 %. **Il n'a pas encore été comparé à l'avis de professeurs sur de vrais élèves.**

Impression : recto-verso, bord long.

## Comptes, progressions et résultats dans Google

Le site est statique : il n'a pas de serveur. Les comptes et les résultats sont gardés dans **une feuille Google du professeur** (ou du responsable du site), par un script Apps Script que le site fournit.

1. Ouvrez [un nouveau projet Apps Script](https://script.google.com/create), effacez tout, collez le script de la page « Suivre mes élèves », enregistrez.
2. **Déployer › Nouveau déploiement**, type « Application Web », exécuter en tant que **moi**, accès **tout le monde**. Autorisez, puis copiez l'adresse qui finit par `/exec`.
3. Collez-la sur la même page : le site vérifie la liaison et donne le lien des élèves (`…/?feuille=…`), avec un code de 6 caractères à leur transmettre.

Le script crée le classeur « Fiches de calcul · progressions » : **Par chapitre** (réussite de chaque groupe sur 30 jours, le moins réussi en haut), **Par élève** (séances, réussite, chapitres à reprendre), **Comptes** (une ligne par élève, son niveau dans chaque compétence) et **Résultats** (une ligne par séance ou test). Les deux premiers sont refaits par le script : n'y écrivez rien.

**Script déjà installé ?** Les anciennes versions continuent de marcher. Pour avoir les deux nouveaux onglets : collez le nouveau script à la place de l'ancien, puis Déployer › Gérer les déploiements › crayon › Nouvelle version. L'adresse ne change pas.

**Pour proposer les comptes à tous les visiteurs**, sans lien de professeur, écrivez l'adresse `/exec` dans la constante `BASE` de `index.html`.

- **Compte** : un identifiant (initiales et 3 chiffres) et un code secret de trois mots, fabriqués par le script. Ni nom, ni e-mail. Le code n'est gardé nulle part en clair ; l'appareil ne garde qu'un jeton.
- **Code perdu** : écrire trois mots dans la colonne « Nouveau code » de l'élève.
- **Limites** : 8 essais de connexion par 10 minutes, 300 créations par heure, 5 appareils par compte, suppression des comptes et des résultats après 12 mois. Supprimer un compte supprime aussi ses résultats.
- **Accord** : à l'ouverture du lien, l'élève accepte ou refuse la feuille. Il peut arrêter l'envoi, se déconnecter ou supprimer son compte.
- **Données de mineurs** : même sans nom, un identifiant est une donnée personnelle. Dans un établissement, l'accord du chef d'établissement et l'inscription au registre des traitements sont nécessaires ; consulter le délégué à la protection des données. Informer les familles, limiter l'accès au classeur, le supprimer en fin d'année.

jsPDF et la police Andika sont servis par le site (dossier `lib/`) ; jsPDF est repris de cdnjs seulement si le fichier local manque.

## Avis et questions signalées

« Donner mon avis » (bandeau, bas de page, mode d'emploi) ouvre une case et un bouton Envoyer, sans compte. Après une réponse fausse, « La signaler » joint la question, la réponse attendue et la réponse donnée. Les messages arrivent dans **un formulaire Google de l'auteur du site**. Tant qu'aucun n'est relié, « Donner mon avis » et « La signaler » ne s'affichent pas.

1. Créez [un formulaire Google](https://forms.new) avec une seule question, de type **Paragraphe**.
2. Cliquez sur **Publier**, puis copiez le lien pour les répondants.
3. Lancez `node tests/avis.js --relier "le lien"` : il lit le formulaire, trouve la question, l'écrit dans la constante `AVIS` de `index.html`. Publiez, puis envoyez un vrai message d'essai.

Partent avec le message : la page ouverte (ou la question) et le type d'appareil. Ni nom, ni initiales, ni cookie. Sans connexion, le message attend sur l'appareil et part à la visite suivante.

**Une limite.** Google ne répond pas aux autres sites : la page sait que le message est parti, pas qu'il est enregistré. Si le formulaire est fermé ou modifié, les messages se perdent sans bruit. `node tests/avis.js` vérifie qu'il est toujours ouvert, sans rien envoyer.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | La page : générateurs de questions, PDF, correcteur, entraînement, comptes |
| `js/etapes.js` | La solution pas à pas de chaque question des 60 chapitres, et l'exemple à finir |
| `js/dessins.js` | Les dessins des questions, des solutions et des problèmes |
| `js/problemes.js` | Les 58 modèles de problèmes, leurs étapes et les erreurs fréquentes |
| `js/erreurs.js` | Les erreurs fréquentes, reconnues à leur résultat, avec la part d'élèves qui les font à l'entrée en 2nde (DEPP) |
| `js/attendus.js` | Pour chaque chapitre, la phrase du programme en vigueur et la page du texte officiel |
| `js/programme.js` | Tout le programme de la 6e à la 2nde, notion par notion, et les liens vers des vidéos, des simulations et des exercices corrigés |
| `js/memoire.js` | Quand revoir un chapitre ou un produit (FSRS-6), et les astuces des tables |
| `google/script.gs` | Le script Google, recopié dans `index.html` |
| `sw.js` | La copie du site pour les moments sans connexion |

Si un fichier de `js/` ne charge pas, le site marche sans lui. Après avoir modifié `js/` ou `google/`, lancez `node tests/versions.js --maj` : l'adresse de chaque fichier contient une empreinte de son contenu, pour qu'aucun navigateur ne garde l'ancienne version.

## Tests

`node tests/tout.js` lance tout, en une à deux minutes. Il faut Node, Playwright avec Chromium, Python 3 et poppler.

- **Les maths** : `tests/etapes.js` et `tests/problemes.js` tirent des questions au hasard, puis des programmes Python séparés (`etapes_verif.py`, `problemes_verif.py`) refont chaque calcul sans utiliser le code du site. `tests/memoire.js` compare les révisions à la bibliothèque ts-fsrs. `tests/site/brevets.js` refait chaque égalité écrite dans les brevets blancs.
- **Le site** : `tests/site/` joue de vrais trajets dans Chromium : accueil, 46 trajets d'élève, de parent et d'enseignant (téléphone, ordinateur, bouton Retour, clavier seul, sans réseau), appareils qui gardaient un ancien rôle, carte et programme, test de départ avec et sans la classe, séances sur plusieurs jours et sur un mois simulé, comptes, envoi des résultats, questions flash, vieil iPhone simulé.
- **Le compte** : `tests/essai-sans-compte.js` suit un élève, du lien du professeur à un autre appareil. L'option `--en-ligne` fait le même essai sur le site publié. Le script Google est toujours exécuté sur place, dans un faux Google : rien n'est envoyé.
- **Les détails** : `tests/site/details.js` rejoue chaque défaut trouvé en relisant le site écran par écran : corrigé à part, deuxième élève, page rechargée, contraste de la carte, caractères et largeurs sur le papier.
- **Sans connexion** : `tests/hors-connexion.js`.
- **Les erreurs fréquentes** : `tests/erreurs.js` fabrique exprès 51 erreurs sur de vraies questions, vérifie que le bon conseil arrive et recalcule chaque égalité écrite dedans. `--liste` montre les mauvaises réponses comptées par le ministère et le conseil donné.
- **Le programme** : `tests/attendus.js` contrôle que chaque chapitre a sa phrase officielle ; avec `--textes`, il télécharge les six textes en vigueur et vérifie chaque phrase, mot pour mot, à la bonne page. `tests/programme.js --textes` fait de même pour tout le programme, puis cherche dans l'autre sens : aucun objectif officiel ne doit manquer. `tests/programme.js --liens` ouvre chacun des liens vers un autre site ; à relancer de temps en temps, car un lien meurt sans prévenir.
- **Les textes** : `node tests/textes.js <dossier hors du dépôt>` fait afficher tout le site et relève chaque phrase une seule fois, avec un exemple rempli quand les nombres changent. Il faut en plus le paquet npm `acorn`.
- **Les avis** : `tests/site/avis.js` écrit et signale devant un faux formulaire Google. Aucun message ne part vraiment.

Ce que ces tests ne disent pas : si les élèves progressent. Le site n'a pas encore été essayé avec de vrais élèves, ni sur de vrais iPad anciens, ni avec un vrai compte Google.
