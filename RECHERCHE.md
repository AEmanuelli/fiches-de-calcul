# Sur quoi s'appuie Fiches de calcul

Les études utilisées pour concevoir le site, ce qu'elles montrent et ce que le site en fait. Mis à jour le 27 décembre 2026.

## En bref

Le site s’appuie sur trois leviers solides en maths : mélanger les types d’exercices, revenir sur une notion quelques jours plus tard, et se corriger tout de suite. Aucun de ces choix n’a encore été mesuré sur les élèves du site lui-même.

- **Prouvé, dans d’autres études** : l’entrelacement en maths au collège, avec des essais randomisés répliqués jusqu’à 54 classes.
- **Probable** : l’espacement, les exemples corrigés, les exemples à finir, les schémas et le corrigé immédiat aident, avec des effets plus faibles en vraie classe qu’en laboratoire.
- **Non vérifié** : l’effet du site lui-même, fiches et séance du jour ; le temps réel pour imprimer ; l’usage par les familles.

## Pourquoi « réflexes », et pourquoi avancer par étages

La première phrase du site parle de réflexes : ce qui vient tout seul laisse la tête libre pour réfléchir. La page « Comment on avance ici » dit qu'en maths, chaque étage porte le suivant. Voici ce qui soutient ces deux idées, et ce qui les contredit.

- **Pour les réflexes** : le programme du collège dit que les automatismes libèrent la mémoire de travail ; après entraînement, des multiplications ne l'occupent presque plus (Tronsky 2005).
- **Contre** : s'entraîner aux calculs de base améliore les calculs, pas les problèmes (Fuchs et coll. 2009). Le site ajoute donc des problèmes, et ne dit nulle part que les réflexes suffisent. Il ne promet pas non plus moins d'anxiété (Sammallahti et coll. 2026).
- **Pour les étages** : l'aisance avec les fractions vers 10 ans annonce celle en algèbre vers 16 ans, dans deux pays (Siegler et coll. 2012).
- **Contre** : une avance prise tôt s'efface presque entièrement en quelques années (Bailey et coll. 2018) ; tout reprendre du début aide moins que revenir juste sur ce qui manque (TNTP et Zearn 2021) ; et le sociologue qui a opposé savoirs « verticaux » et « horizontaux » range les maths du côté horizontal (Bernstein 1999). Le site dit donc : si tes bases tiennent, tu avances directement ; s'il manque un étage, le site te le propose, et c'est toi qui choisis. Et les maths ne sont pas une seule tour.

## Pourquoi envoyer vers d'autres sites

Le site entraîne 76 des 191 notions du programme, de la 6e à la 2nde. Pour les autres, et pour voir une notion autrement, il donne des liens (`js/programme.js`).

- **Choix** : court, gratuit, en français, et si possible avec un dessin qui bouge ou quelque chose à manipuler.
- **Vérifié** : les 308 adresses ont été ouvertes et leur titre comparé au vrai ; les pages de Lumni ont été lues ; les simulations ont été essayées.
- **Non vérifié** : ce qui est dit dans les vidéos, du début à la fin. La plupart de celles de Lumni ne s'ouvrent que depuis la France.
- **Écarté** : quatre vidéos de Lumni, car leur page contient une erreur, et les cours d'educmat.fr, qui sont à trous.

## Leviers d’apprentissage retenus

L’entrelacement a les preuves les plus nettes au collège ; l’espacement et les exemples corrigés suivent avec des effets moyens. Les âges sont ceux des études, pas ceux du site.

| Levier | Étude | Population | Résultat | Ce que le site en fait |
| --- | --- | --- | --- | --- |
| Entrelacement | [Rohrer, Dedrick, Hartwig et Cheung 2020](https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice) | 787 élèves, 54 classes de 7th grade (≈ 5e), essai randomisé | 61 % contre 38 % au test surprise, d = 0,83 | Séance mélangée, sur papier et en ligne ; 30 questions en version longue |
| Entrelacement | [Rohrer, Dedrick et Stershic 2015](https://www.gwern.net/doc/psychology/spaced-repetition/2014-rohrer-2.pdf) | 126 élèves de 7th grade | d = 0,42 le lendemain, 0,79 à 30 jours | Idem |
| Entrelacement | [Rohrer, Dedrick et Burgess 2014](https://link.springer.com/article/10.3758/s13423-014-0588-3) | 140 élèves de 7th grade | 72 % contre 38 %, d = 1,05 | Idem, avec des notions qui ne se ressemblent pas |
| Espacement | [Murray, Horner et Göbel 2025](https://doi.org/10.1007/s10648-025-10035-1) | 27 études en maths | g = 0,28 ; 0,43 en séance isolée, 0,24 dans un vrai cours | En ligne : « Ne pas oublier » dans la séance du jour. Sur papier : « À refaire aujourd’hui » à 3, 7, 21 puis 60 jours |
| Se tester plutôt que relire | Murray et coll. 2025 | Études en maths | g = 0,18, résultat non robuste (l’intervalle contient zéro) | Tests A/B, sans en promettre l’effet |
| Exemples corrigés | [Barbieri et coll. 2023](https://link.springer.com/content/pdf/10.1007/s10648-023-09745-1.pdf) | 55 études, du primaire au supérieur | g = 0,48 | En ligne : un chapitre nouveau commence par un exemple. Sur papier : option « Exemple corrigé en haut de chaque fiche » |
| Exemples à finir | [Renkl, Atkinson, Maier et Staley 2002](https://doi.org/10.1080/00220970209599510) | Trois expériences, dont une en classe | Retirer les étapes une à une, la dernière d’abord, aide sur des exercices proches. [Limite](https://doi.org/10.1037/0022-0663.95.4.774) : pas fiable sur des exercices éloignés | « À toi de finir » : le début est fait, il manque le résultat |
| Schémas | [Chu, Rittle-Johnson et Fyfe 2017](https://doi.org/10.1111/bjep.12149) | 61 élèves de 7th grade | Plus de réussite avec un schéma, quel que soit le niveau | Droites graduées, barres et figures dans les solutions |
| Structure des problèmes | [Jitendra et coll. 2015](https://doi.org/10.1037/edu0000039) | 1 999 élèves de 7th grade, 82 classes, essai randomisé | Progrès en proportionnalité, encore 9 semaines après ; pas d’effet sur un test général | Problèmes avec schéma en barre, étapes et phrase de réponse |
| Tables | [Ophuis-Cox, Catrysse et Camp 2023](https://doi.org/10.1002/acp.4141) | 48 élèves de 2e année | Se tester marche mieux que réciter, 5 minutes et une semaine après | Les tables en ligne : on répond, on ne relit pas |
| Inversion d’expertise | [Tetzlaff et coll.](https://d-nb.info/1398457086/34) | 60 études, 5 924 participants | Aide utile aux novices (d = 0,505), nuisible aux avancés (d = −0,428) | L’exemple disparaît dès que le chapitre est réussi une fois ; il revient après une série d’erreurs |
| Feedback | [Wisniewski, Zierer et Hattie 2020](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087/full) | 435 études, plus de 61 000 personnes | d = 0,48, très variable selon le contenu du retour | En ligne : la solution de cette question, étape par étape, et un conseil si l’erreur est connue. Sur papier : corrigé au dos |
| Taux de réussite | [Jansen et coll. 2013](https://dare.uva.nl/id/789fc422-4935-49ca-bcba-803239522951) | 207 enfants de grade 3 à 6, six semaines | L’anxiété baisse autant quel que soit le taux de réussite fixé ; gain de compétence perçue modeste | Questions de la plus simple à la plus difficile ; seuils à tester avec des élèves |

## Ce qui ne tient pas, et ce que le site évite

Le site n’a ni profil d’apprenant, ni série de jours, ni classement. Les points (XP) et les étoiles ont été retirés de l’écran le 25 décembre 2026, car les récompenses annoncées peuvent réduire l’intérêt pour l’activité (Deci, Koestner et Ryan 1999). À la place, l’élève voit des faits : ses réponses justes, ses chapitres validés, et les questions ratées qu’il réussit maintenant, avec les deux dates.

- **Styles d’apprentissage** : [Pashler, McDaniel, Rohrer et Bjork 2008](https://digitalcommons.usf.edu/psy_facpub/1765/) ne trouvent aucune base de preuves suffisante pour adapter l’enseignement à un « style ». Le site ne propose donc pas de questionnaire de style.
- **Séries de jours** : selon [Silverman et Barasch 2023](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions), une série affichée intacte pousse à continuer, mais une série cassée démotive. La série a été remplacée par un simple compte de leçons sur la semaine, qui ne se « casse » pas.
- **Mineurs et incitations** : les [lignes directrices de la Commission européenne du 14 juillet 2025](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors) sur l’article 28 du DSA recommandent de désactiver pour les mineurs les fonctions qui poussent à l’usage excessif, séries comprises. Le [code britannique de l’ICO, standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/) interdit d’orienter les enfants vers plus de données personnelles.
- **Images décoratives** : [Cooper, Sidney et Alibali 2018](https://doi.org/10.1002/acp.3371) montrent, chez des étudiants, qu’une illustration sans information gêne les plus faibles. Le site ne dessine que ce qui sert à résoudre.
- **Chronomètre** : [McNeil et coll. 2025](https://doi.org/10.1177/15291006241287726) conseillent de ne chronométrer qu’une fois l’exactitude acquise. Le défi d’une minute n’apparaît qu’avec 24 produits sus sur 36, et reste facultatif.
- **Récompenses et gamification** : seuls les résumés des méta-analyses (Deci, Koestner et Ryan 1999 ; Sailer et Homner 2019) ont été lus.

## Hypothèses mises à l’épreuve

Le papier tient bon, l’IA qui donne les réponses est un risque, et l’aide des parents dépend de leur aisance en maths.

- **Papier ou écran** : [Delgado et coll. 2018](https://cris.haifa.ac.il/en/publications/dont-throw-away-your-printed-books-a-meta-analysis-on-the-effects/) trouvent un avantage du papier, g = −0,21 pour l’écran (54 études, 171 055 participants). C’est de la compréhension de lecture, pas du calcul : un indice, pas une preuve pour les maths. Le site garde l’impression au centre.
- **IA** : dans [Bastani et coll., PNAS 2025](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education), près de 1 000 lycéens en Turquie ont fait mieux à l’entraînement avec GPT-4, puis 17 % moins bien que le groupe témoin une fois l’outil retiré. Une version avec garde-fous limitait cette perte. Le site n’ajoute pas d’IA qui donne les réponses.
- **Parents** : [Maloney et coll. 2015](https://pubmed.ncbi.nlm.nih.gov/26253552/) suivent 438 élèves de 1re et 2e année. Les enfants de parents anxieux en maths progressent moins, mais seulement quand ces parents aident souvent aux devoirs. [Berkowitz et coll. 2015](https://pubmed.ncbi.nlm.nih.gov/26450209/) (587 élèves) rapportent un gain avec une appli de maths en famille. Une [réanalyse publiée dans Science en 2016](https://ui.adsabs.harvard.edu/abs/2016Sci...351.1161F) ne trouve pas d’effet significatif. D’où un guide parents sobre : vérifier avec le corrigé, sans refaire le cours.
- **Ludique et réseaux sociaux** : aucune étude relue ici. Ces pistes restent des questions ouvertes.
- **Angle mort** : qui choisit la fiche ? Les études portent sur des enseignants qui imposent l’ordre. Sur le site, l’élève ou le parent choisit, ce qui n’a pas été étudié.

## Idées venues d’ailleurs

Ces idées s’inspirent d’autres domaines. Aucune n’a d’étude relue ici : ce sont des pistes à tester.

| Domaine | Idée | Ce que le site en fait |
| --- | --- | --- |
| Sport | Monter la charge par petits paliers, revenir en arrière après un échec | « Après la correction » : fiche suivante, refaire ou fiche précédente |
| Musique | Travailler le passage raté, pas tout le morceau | Révision mélangée limitée aux notions cochées |
| Applis de langues | Séries de jours et rappels | Écartées pour les mineurs (voir plus haut) |
| Dark patterns | Pas de compte à rebours, pas de culpabilisation | Bouton « Ne plus proposer » sur chaque rappel |
| Diffusion | Passer par les professeurs plutôt que par la publicité | Page enseignants dans le mode d’emploi |

## Algorithmes : quand revoir, et quoi

- **En ligne, FSRS-6** (`js/memoire.js`), avec les réglages par défaut de [ts-fsrs 5.4.2](https://github.com/open-spaced-repetition/ts-fsrs). Chaque leçon donne une note au chapitre : 4 ou 5 sur 5, réussi ; 3 sur 5, difficile ; moins, raté. Le chapitre revient quand la probabilité de s’en souvenir passe sous 90 %, et au plus tard après 30 jours. Les tables suivent la même règle, produit par produit. `tests/memoire.js` compare le calcul à des valeurs de la bibliothèque d’origine.
- **Limite importante** : ces réglages viennent de cartes mémoire, surtout de vocabulaire. Rien ne prouve qu’ils conviennent à des méthodes de calcul. Le plafond de 30 jours est une précaution, pas un résultat.
- **Sur papier, intervalles fixes** : 3, 7, 21 puis 60 jours après chaque impression, car le site ne sait pas si la fiche a été réussie.
- **Difficulté** : les questions d’une leçon sont rangées par travail demandé (nombre d’étapes, taille des nombres, nombres négatifs, fractions). C’est une estimation, pas une mesure sur des élèves.
- **Test de départ** : modèle bayésien, décrit dans le README. Il s’inspire de [Klinkenberg et coll. 2011](https://dare.uva.nl/id/de65bb65-d198-4dbc-ac7b-bc25ca23e627) et de [Pelánek 2016](https://www.fi.muni.cz/~xpelanek/publications/CAE-elo.pdf), sans utiliser leurs notes Elo, que [Bolsinova et coll. 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12784335) trouvent biaisées en général.

## Choix qui ne viennent d’aucune étude

- Valider un chapitre avec 4 bonnes réponses sur 5, à deux jours différents.
- Au plus quatre questions de rappel par séance, dont deux erreurs anciennes ; un problème les jours sans chapitre nouveau.
- Après deux échecs, laisser le chapitre se reposer trois jours et avancer ailleurs.
- Refaire une question jumelle juste après une erreur.
- Les liens de la carte des maths, entre les 60 chapitres et vers les 115 autres notions, et cinq correspondances partielles avec le programme (nombres premiers, ratios, priorités en 4e, expression d'une fonction affine, images en 2nde), à relire par des enseignants.

Ces réglages ont été essayés sur des élèves simulés : les séances font 5 à 13 écrans et aucun élève simulé ne reste bloqué. Ce n’est pas une preuve d’efficacité.

## Mesure d’usage

Le site n’a aucun outil de mesure d’audience. Les fiches n’envoient rien : l’historique des impressions reste dans le navigateur de l’appareil.

- Ce qui est gardé sur l’appareil : fiches imprimées et dates, réglages, progression en ligne, et une copie du site pour qu’il marche sans connexion.
- Ce qui part vers la feuille Google, seulement si l’élève accepte celle de son professeur ou crée un compte : initiales ou identifiant, groupe, classe, scores, durées, erreurs et progression. Jamais de nom.
- Si un jour les visites sont comptées, ce sera avec un outil sans cookie, en agrégé, et ce sera annoncé ici.

## Sources

La même liste est sur le site, page « Sources ». Entre parenthèses : ce qui en a été lu.

### Programmes officiels

- [Arrêté du 10 avril 2025, programme de 6e (cycle 3), BO n° 16 du 17 avril 2025](https://www.education.gouv.fr/sites/default/files/Bulletin_officiel_MENJS_2025_04_17_BO16-1744875208.pdf) : En vigueur en 6e depuis la rentrée 2025 (article 3). (lu en partie)
- [Programme de mathématiques du cycle 3](https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf) : Chapitres et attendus de 6e. La partie de 6e a été lue en entier. (lu en partie)
- [Exemples pour la mise en œuvre des programmes, 6e, éduscol](https://eduscol.education.gouv.fr/sites/default/files/document/exemplesmiseenoeuvre6e-mathpdf-111549.pdf) : Difficulté attendue des questions de 6e. (lu en partie)
- [Arrêté du 18 février 2026, programme du cycle 4, BO n° 10 du 5 mars 2026](https://www.education.gouv.fr/sites/default/files/document/boenjs_10_ok_2.pdf-481076.pdf) : Le nouveau programme s'applique en 5e à la rentrée 2026, en 4e en 2027, en 3e en 2028 (article 3). (lu en partie)
- [Programme de mathématiques du cycle 4 (2026), annexe 2](https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf) : Chapitres et attendus de 5e. (lu en partie)
- [Attendus de fin d'année de 4e, éduscol (2019)](https://eduscol.education.fr/document/14056/download) : Attendus de 4e, encore en vigueur cette année. (texte lu)
- [Attendus de fin d'année de 3e, éduscol (2019)](https://eduscol.education.fr/document/14068/download) : Attendus de 3e, encore en vigueur cette année. (lu en partie)
- [Programme du cycle 4, BO n° 31 du 30 juillet 2020](https://eduscol.education.fr/document/621/download) : Encore en vigueur en 4e et en 3e en 2026-2027. (lu en partie)
- [Arrêté du 26 février 2026, programme de 2nde, BO n° 14 du 2 avril 2026](https://www.education.gouv.fr/sites/default/files/document/boenjs_14_ok.pdf-515480.pdf) : Chapitres et attendus de 2nde, en vigueur depuis la rentrée 2026 (article 2). (lu en partie)

### Sujets et corrigés du brevet

- [Sujets 2026 : métropole, Antilles et Guyane, centres étrangers, Asie-Pacifique](https://www.education.gouv.fr/sites/default/files/document/diplome-national-du-brevet-2026-sciences-serie-generale-518633.pdf) : Les 36 questions d'automatismes ont servi à repérer les chapitres manquants. Tous les liens sont sur la page 3e. (texte lu)
- [Sujets de référence 2026, éduscol](https://eduscol.education.gouv.fr/sites/default/files/document/dnb-sujet-de-reference-mathematiques-serie-generale-n01-129658.pdf) : Format des brevets blancs du site. (lu en partie)
- [Corrigés de Fabrice Arnaud](https://pi.ac3j.fr/) : Licence CC BY-NC-SA. Liens seulement. (notice seulement)
- [Corrigés de freemaths.fr](https://www.freemaths.fr/) : Liens seulement. (notice seulement)

### Des réflexes pour garder la tête libre

- [Programme de mathématiques du cycle 4 (2026), « La mémorisation et l'automatisation »](https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf#page=4) : Les automatismes libèrent la mémoire de travail pour raisonner. Le texte ajoute qu'un entraînement mécanique ne suffit pas. (lu en partie)
- [Tronsky (2005), *Strategy use, the development of automaticity, and working memory involvement in complex multiplication*, Memory & Cognition](https://doi.org/10.3758/bf03193086) : Après entraînement, des multiplications n'occupent presque plus la mémoire de travail. (résumé lu)
- [McNeil et coll. (2025), *What the Science of Learning Teaches Us About Arithmetic Fluency*, Psychological Science in the Public Interest](https://doi.org/10.1177/15291006241287726) : Comprendre et s'entraîner vont ensemble. Le temps limité ne vient qu'une fois la réponse sûre. (résumé lu)
- [Fuchs et coll. (2009), *Remediating Number Combination and Word Problem Deficits Among Students With Mathematics Difficulties*, Journal of Educational Psychology](https://pmc.ncbi.nlm.nih.gov/articles/PMC2768320/) : **Contre** : 133 élèves de CE2 en difficulté. S'entraîner aux calculs de base améliore les calculs, pas les problèmes. D'où les problèmes dans la séance du jour. (lu en partie)
- [Sammallahti et coll. (2026), *Developmental relations between math anxiety and arithmetic fluency in elementary school students across six time points*, Developmental Psychology](https://doi.org/10.1037/dev0002257) : **Contre** : 866 élèves en Finlande. Mieux calculer ne fait pas forcément baisser l'anxiété ensuite. Le site ne le promet donc pas. Prépublication lue. (lu en partie)
- [Direction de l'évaluation (DEPP), note d'information n° 26.31, *fluence de lecture* (2026)](https://www.education.gouv.fr/sites/default/files/document/deppni-2026-31fluence-de-lecturepdf-518870.pdf) : À l'entrée en 6e, un élève lit en moyenne 128 mots par minute à voix haute. L'accueil doit donc se comprendre en une vingtaine de mots. (lu en partie)
- [Lété, Sprenger-Charolles et Colé (2004), *MANULEX: A grade-level lexical database from French elementary school readers*, Behavior Research Methods, Instruments, & Computers](http://www.lexique.org/databases/Lete_2004_Manulex/) : Fréquence des mots dans les manuels du CP au CM2 : elle a servi à écarter les mots trop rares. (données consultées)

### Reprendre une base

- [Siegler et coll. (2012), *Early Predictors of High School Mathematics Achievement*, Psychological Science](https://files.eric.ed.gov/fulltext/ED552898.pdf) : 3 677 élèves au Royaume-Uni et 599 aux États-Unis : l'aisance avec les fractions vers 10 ans annonce celle en algèbre vers 16 ans, même à milieu et capacités comparables. (lu en partie)
- [Stodolsky et Grossman (1995), *The Impact of Subject Matter on Curricular Activity: An Analysis of Five Academic Subjects*, American Educational Research Journal](https://eric.ed.gov/?id=EJ511001) : 399 professeurs de cinq matières : tous ne voient pas leur matière comme une suite d'étapes obligées. (résumé lu)
- [Bernstein (1999), *Vertical and Horizontal Discourse: An essay*, British Journal of Sociology of Education](https://doi.org/10.1080/01425699995380) : **Contre** : l'auteur range la physique du côté vertical, et les maths du côté horizontal, comme plusieurs langages côte à côte (page 164). (lu en partie)
- [Bailey et coll. (2018), *Risky Business: Correlation and Causation in Longitudinal Studies of Skill Development*, American Psychologist](https://pmc.ncbi.nlm.nih.gov/articles/PMC5776753/) : **Contre** : une avance prise tôt en maths s'efface presque entièrement en quelques années. Une base compte, elle ne décide pas de tout. (lu en partie)
- [TNTP et Zearn (2021), *Accelerate, Don't Remediate*](https://tntp.org/wp-content/uploads/2023/02/TNTP_Accelerate_Dont_Remediate_FINAL.pdf) : **Contre** : tout reprendre du début aide moins que revenir juste sur ce qui manque. Rapport de TNTP sur les données de la plateforme Zearn, pas un article relu par des pairs. (lu en partie)

### Mélanger les chapitres

- [Rohrer et coll. (2020), *A randomized controlled trial of interleaved mathematics practice*, Journal of Educational Psychology](https://doi.org/10.1037/edu0000367) : 787 élèves d'environ 12-13 ans, 54 classes, fiches papier : 61 % contre 38 % un mois après, d = 0,83. Le temps de travail n'a pas été mesuré. (texte lu)
- [Rohrer, Dedrick et Stershic (2015), *Interleaved practice improves mathematics learning*, Journal of Educational Psychology](https://doi.org/10.1037/edu0000001) : 126 élèves : d = 0,42 le lendemain, 0,79 un mois après. (résumé lu)
- [Rohrer, Dedrick et Burgess (2014), *The benefit of interleaved mathematics practice is not limited to superficially similar kinds of problems*, Psychonomic Bulletin &amp; Review](https://doi.org/10.3758/s13423-014-0588-3) : Le mélange aide aussi quand les chapitres ne se ressemblent pas. (résumé lu)
- [Brunmair et Richter (2019), *Similarity matters: A meta-analysis of interleaved learning and its moderators*, Psychological Bulletin](https://doi.org/10.1037/bul0000209) : Méta-analyse : g = 0,34 en maths. Effet négatif pour des listes de mots. (résumé lu)
- [Nemeth et coll. (2021), *Fostering the acquisition of subtraction strategies with interleaved practice: An intervention study with German third graders*, Learning and Instruction](https://doi.org/10.1016/j.learninstruc.2020.101354) : 236 élèves de 3e année en Allemagne : effet positif sur la soustraction. (résumé lu)
- [Ostrow et coll. (2015), *Blocking Vs. Interleaving: Examining Single-Session Effects Within Middle School Math Homework*, Lecture Notes in Computer Science](https://doi.org/10.1007/978-3-319-19773-9_34) : **Contre** : 146 élèves, test après 2 à 5 jours, effet non significatif. (vu dans une recherche)

### Revenir plus tard

- [Murray, Horner et Göbel (2025), *A Meta-analytic Review of the Effectiveness of Spacing and Retrieval Practice for Mathematics Learning*, Educational Psychology Review](https://doi.org/10.1007/s10648-025-10035-1) : Méta-analyse en maths : espacer donne g = 0,28 (27 études). Se tester plutôt que relire : g = 0,18, non établi. (résumé lu)
- [Barzagar Nazari et Ebersbach (2018), *Distributing mathematical practice of third and seventh graders:Applicability of the spacing effect in the classroom*, Applied Cognitive Psychology](https://doi.org/10.1002/acp.3485) : 213 élèves : effet positif en 7e année, à 1 et 6 semaines. (résumé lu)
- [Barzagar Nazari et Ebersbach (2019), *Distributed practice in mathematics: Recommendable especially for students on a medium performance level?*, Trends in Neuroscience and Education](https://doi.org/10.1016/j.tine.2019.100122) : 81 élèves : rien à 2 semaines, effet positif à 6 semaines. (résumé lu)
- [Emeny, Hartwig et Rohrer (2021), *Spaced mathematics practice improves test scores and reduces overconfidence*, Applied Cognitive Psychology](https://doi.org/10.1002/acp.3814) : Élèves de 11-12 ans : espacer améliore les résultats et rend moins trop sûr de soi. (résumé lu)
- [Cepeda et coll. (2006), *Distributed practice in verbal recall tasks: A review and quantitative synthesis*, Psychological Bulletin](https://doi.org/10.1037/0033-2909.132.3.354) : Synthèse sur l'espacement, surtout pour des mots. (résumé lu)
- [Cepeda et coll. (2008), *Spacing Effects in Learning*, Psychological Science](https://doi.org/10.1111/j.1467-9280.2008.02209.x) : Le bon écart dépend du délai avant le test. Étude sur des faits, pas sur des méthodes. (résumé lu)
- [Ebersbach et Barzagar Nazari (2020), *No Robust Effect of Distributed Practice on the Short- and Long-Term Retention of Mathematical Procedures*, Frontiers in Psychology](https://doi.org/10.3389/fpsyg.2020.00811) : **Contre** : 235 étudiants, aucun effet solide sur une procédure de maths. (résumé lu)

### Se tester, corriger, montrer un exemple

- [Yang et coll. (2021), *Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review*, Psychological Bulletin](https://doi.org/10.1037/bul0000309) : Se tester en classe : g = 0,50, 48 478 élèves, toutes matières. (résumé lu)
- [Adesope, Trevisan et Sundararajan (2017), *Rethinking the Use of Tests: A Meta-Analysis of Practice Testing*, Review of Educational Research](https://doi.org/10.3102/0034654316689306) : Synthèse sur les tests d'entraînement. Aucun chiffre repris ici. (résumé lu)
- [Rowland (2014), *The effect of testing versus restudy on retention: A meta-analytic review of the testing effect*, Psychological Bulletin](https://doi.org/10.1037/a0037559) : Synthèse sur l'effet de test. Aucun chiffre repris ici. (résumé lu)
- [Wisniewski, Zierer et Hattie (2020), *The Power of Feedback Revisited: A Meta-Analysis of Educational Feedback Research*, Frontiers in Psychology](https://doi.org/10.3389/fpsyg.2019.03087) : Retour donné à l'élève : d = 0,48, très variable selon ce qu'il dit. (résumé lu)
- [Kluger et DeNisi (1996), *The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory*, Psychological Bulletin](https://doi.org/10.1037/0033-2909.119.2.254) : **Attention** : plus d'un tiers des retours font baisser les résultats. (résumé lu)
- [Fyfe et coll. (2021), *ManyClasses 1: Assessing the Generalizable Effect of Immediate Feedback Versus Delayed Feedback Across Many College Classes*, Advances in Methods and Practices in Psychological Science](https://doi.org/10.1177/25152459211027575) : 38 classes d'université : retour immédiat ou quelques jours après, même résultat. Le corrigé au dos n'est donc pas un handicap démontré. (résumé lu)
- [Barbieri et coll. (2023), *A Meta-analysis of the Worked Examples Effect on Mathematics Performance*, Educational Psychology Review](https://doi.org/10.1007/s10648-023-09745-1) : Exemples résolus en maths : g = 0,48, 55 études. (résumé lu)
- [Tetzlaff et coll. (2025), *A cornerstone of adaptivity – A meta-analysis of the expertise reversal effect*, Learning and Instruction](https://doi.org/10.1016/j.learninstruc.2025.102142) : L'aide profite aux débutants (d = 0,51) et gêne les avancés (d = –0,43). D'où un exemple au début d'un chapitre nouveau, et plus ensuite. (résumé lu)

### Exemples à finir, schémas, problèmes et tables

- [Renkl et coll. (2002), *From Example Study to Problem Solving: Smooth Transitions Help Learning*, The Journal of Experimental Education](https://doi.org/10.1080/00220970209599510) : Trois expériences : passer de l'exemple à l'exercice en retirant les étapes une à une aide, sur des exercices proches. Mieux vaut retirer d'abord la dernière étape. D'où « À toi de finir ». (résumé lu)
- [Atkinson, Renkl et Merrill (2003), *Transitioning From Studying Examples to Solving Problems: Effects of Self-Explanation Prompts and Fading Worked-Out Steps*, Journal of Educational Psychology](https://doi.org/10.1037/0022-0663.95.4.774) : **Limite** : l'effet n'est pas fiable sur des exercices éloignés de l'exemple. (résumé lu)
- [Institute of Education Sciences (2021), *Assisting Students Struggling with Mathematics: Intervention in the Elementary Grades*](https://ies.ed.gov/ncee/WWC/PracticeGuide/26) : Guide officiel américain pour les élèves en difficulté, à l'école primaire. Six conseils jugés solides : enseigner pas à pas, soigner les mots, représenter, utiliser des droites graduées, travailler les problèmes par type, s'exercer peu de temps à la fois. (lu en partie)
- [Jitendra et coll. (2015), *Effects of a research-based intervention to improve seventh-grade students’ proportional problem solving: A cluster randomized trial*, Journal of Educational Psychology](https://doi.org/10.1037/edu0000039) : 1 999 élèves d'environ 12-13 ans, 82 classes : apprendre à reconnaître la structure d'un problème et à la dessiner fait progresser en proportionnalité, encore 9 semaines après. Pas d'effet sur un test général. (lu en partie)
- [Cooper, Sidney et Alibali (2018), *Who Benefits from Diagrams and Illustrations in Math Problems? Ability and Attitudes Matter*, Applied Cognitive Psychology](https://doi.org/10.1002/acp.3371) : Des étudiants, en trigonométrie : un schéma aide. Une image décorative gêne les plus faibles : le site n'en met pas. (texte lu)
- [Chu, Rittle-Johnson et Fyfe (2017), *Diagrams benefit symbolic problem-solving*, British Journal of Educational Psychology](https://doi.org/10.1111/bjep.12149) : 61 élèves d'environ 12-13 ans : un schéma à côté d'une équation aide, quel que soit le niveau. (résumé lu)
- [Ophuis-Cox, Catrysse et Camp (2023), *The effect of retrieval practice on fluently retrieving multiplication facts in an authentic elementary school setting*, Applied Cognitive Psychology](https://doi.org/10.1002/acp.4141) : 48 élèves de 2e année : se tester sur les tables marche mieux que les réciter, cinq minutes et une semaine après. (résumé lu)
- [Usher et Pajares (2009), *Sources of self-efficacy in mathematics: A validation study*, Contemporary Educational Psychology](https://doi.org/10.1016/j.cedpsych.2008.09.002) : Collégiens : réussir soi-même va avec la confiance en maths. Corrélation seulement. D'où « ce que je ne savais pas, et que je sais ». (résumé lu)

### Difficulté, vitesse et confiance

- [Soderstrom et Bjork (2015), *Learning Versus Performance*, Perspectives on Psychological Science](https://doi.org/10.1177/1745691615569000) : Réussir sur le moment n'est pas apprendre. (résumé lu)
- [Jansen et coll. (2013), *The influence of experiencing success in math on math anxiety, perceived math competence, and math performance*, Learning and Individual Differences](https://doi.org/10.1016/j.lindif.2012.12.014) : 207 enfants : plus ils réussissent, plus ils font d'exercices. D'où les questions faciles au début du test. (résumé lu)
- [Wilson et coll. (2019), *The Eighty Five Percent Rule for optimal learning*, Nature Communications](https://doi.org/10.1038/s41467-019-12552-4) : La « règle des 85 % » vient d'algorithmes, pas d'élèves. Elle n'est pas utilisée ici. (résumé lu)
- [McNeil et coll. (2025), *What the Science of Learning Teaches Us About Arithmetic Fluency*, Psychological Science in the Public Interest](https://doi.org/10.1177/15291006241287726) : Calcul rapide : chronométrer seulement quand l'exactitude est là. D'où le défi d'une minute réservé à ceux qui savent. (résumé lu)
- [Codding, Burns et Lukito (2011), *Meta–Analysis of Mathematic Basic–Fact Fluency Interventions: A Component Analysis*, Learning Disabilities Research &amp; Practice](https://doi.org/10.1111/j.1540-5826.2010.00323.x) : Méta-analyse sur les tables et les faits numériques. (résumé lu)

### Motivation, points et séries

- [Deci, Koestner et Ryan (1999), *A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation*, Psychological Bulletin](https://doi.org/10.1037/0033-2909.125.6.627) : 128 études : les récompenses annoncées réduisent l'intérêt pour l'activité ; un retour positif l'augmente. (résumé lu)
- [Howard et coll. (2021), *Student Motivation and Associated Outcomes: A Meta-Analysis From Self-Determination Theory*, Perspectives on Psychological Science](https://doi.org/10.1177/1745691620966789) : 223 209 participants : trouver le travail utile va avec la persévérance. Corrélation seulement. (résumé lu)
- [Patall, Cooper et Robinson (2008), *The effects of choice on intrinsic motivation and related outcomes: A meta-analysis of research findings*, Psychological Bulletin](https://doi.org/10.1037/0033-2909.134.2.270) : Avoir le choix motive, surtout entre 2 à 4 possibilités. (résumé lu)
- [Sailer et Homner (2019), *The Gamification of Learning: a Meta-analysis*, Educational Psychology Review](https://doi.org/10.1007/s10648-019-09498-w) : Ludification : effet moyen positif (g = 0,49), moins stable pour la motivation. (résumé lu)
- [Bai, Hew et Huang (2020), *Does gamification improve student learning outcome? Evidence from a meta-analysis and synthesis of qualitative data in educational contexts*, Educational Research Review](https://doi.org/10.1016/j.edurev.2020.100322) : Ludification : g = 0,50. (résumé lu)
- [Zeng et coll. (2024), *Exploring the impact of gamification on students’ academic performance: A comprehensive meta‐analysis of studies from the year 2008 to 2023*, British Journal of Educational Technology](https://doi.org/10.1111/bjet.13471) : Ludification : g = 0,78. (résumé lu)
- [Hanus et Fox (2015), *Assessing the effects of gamification in the classroom: A longitudinal study on intrinsic motivation, social comparison, satisfaction, effort, and academic performance*, Computers &amp; Education](https://doi.org/10.1016/j.compedu.2014.08.019) : **Contre** : 16 semaines avec badges et classement, étudiants moins motivés. (vu dans une recherche)
- [Rodrigues et coll. (2022), *Gamification suffers from the novelty effect but benefits from the familiarization effect: Findings from a longitudinal study*, International Journal of Educational Technology in Higher Education](https://doi.org/10.1186/s41239-021-00314-6) : 756 étudiants : l'effet baisse après quelques semaines, puis remonte en partie. (résumé lu)
- [Corpus, Ogle et Love-Geiger (2006), *The Effects of Social-Comparison Versus Mastery Praise on Children's Intrinsic Motivation*, Motivation and Emotion](https://doi.org/10.1007/s11031-006-9039-4) : Dire à un enfant ce qu'il sait faire augmente sa motivation ; lui dire qu'il fait mieux que les autres la baisse dès que la réussite devient incertaine. Le message « Bravo ! » dit donc d'abord ce que l'élève sait faire, puis le chiffre du ministère. (résumé lu)
- [Silverman et Barasch (2022), *On or Off Track: How (Broken) Streaks Affect Consumer Decisions*, Journal of Consumer Research](https://doi.org/10.1093/jcr/ucac029) : Une série de jours intacte motive ; une série cassée décourage. (résumé lu)
- [Lally et coll. (2009), *How are habits formed: Modelling habit formation in the real world*, European Journal of Social Psychology](https://doi.org/10.1002/ejsp.674) : 96 adultes : rater un jour n'empêche pas l'habitude de s'installer. (résumé lu)

### Papier, écran et intelligence artificielle

- [Delgado et coll. (2018), *Don't throw away your printed books: A meta-analysis on the effects of reading media on reading comprehension*, Educational Research Review](https://doi.org/10.1016/j.edurev.2018.09.003) : Lire sur papier donne un léger avantage (g = –0,21 pour l'écran). C'est de la lecture, pas des maths. (résumé lu)
- [Backes et Cowan (2019), *Is the pen mightier than the keyboard? The effect of online testing on measured student achievement*, Economics of Education Review](https://doi.org/10.1016/j.econedurev.2018.12.007) : Test en ligne : –0,10 écart-type en maths, qui s'atténue la deuxième année. (résumé lu)
- [Urry (2019), *Don't Ditch the Laptop Just Yet: A Direct Replication of Mueller and Oppenheimer's (2014) Study 1 Plus Mini-Meta-Analyses Across Similar Studies*](https://doi.org/10.31234/osf.io/vqyw6) : L'avantage des notes à la main n'a pas été retrouvé dans une réplication. (résumé lu)
- [Roschelle et coll. (2016), *Online Mathematics Homework Increases Student Achievement*, AERA Open](https://doi.org/10.1177/2332858416673968) : 2 850 élèves : des devoirs en ligne corrigés, suivis par le professeur, font progresser. (résumé lu)
- [Feng et coll. (2025), *Long‐term effects of an online math tool on U.S. adolescents' achievement*, British Journal of Educational Technology](https://doi.org/10.1111/bjet.13579) : Même outil, 63 écoles : un effet de 0,1 un an après. (vu dans une recherche)
- [Sawada et coll. (2024), *Fighting the Learning Crisis in Developing Countries: A Randomized Experiment of Self-Learning at the Right Level*, Economic Development and Cultural Change](https://doi.org/10.1086/725909) : Bangladesh : 30 minutes de feuilles papier par jour, gains nets. Contexte très différent. (lu en partie)
- [Bastani et coll. (2025), *Generative AI without guardrails can harm learning: Evidence from high school mathematics*, Proceedings of the National Academy of Sciences](https://doi.org/10.1073/pnas.2422633122) : Environ 1 000 lycéens : avec un chat libre, +48 % pendant l'exercice, –17 % à l'examen sans l'outil. (résumé lu)
- [LearnLM et Eedi, octobre 2026](https://services.google.com/fh/files/misc/learnlm_oct26.pdf) : 1 179 élèves : pas d'avantage clair au test standardisé. Auteurs salariés des entreprises concernées. (texte lu)
- [LearnLM et Eedi, décembre 2025](https://arxiv.org/abs/2512.23633) : 165 élèves, 5 écoles. (résumé lu)
- [Wang et coll. (2024), *Tutor CoPilot: A Human-AI Approach for Scaling Real-Time Expertise*](https://doi.org/10.21203/rs.3.rs-5363154/v1) : L'IA aide des tuteurs humains : +4 points de maîtrise. Prépublication. (résumé lu)
- [DEPP (2026), *Test de positionnement de début de seconde générale et technologique 2025 : analyses détaillées en mathématiques*, document de travail n° 2025-E15](https://www.education.gouv.fr/sites/default/files/document/evaluation-de-debut-de-seconde-gt-2025-analyses-detaillees-en-mathematiques-517658.pdf) : Le ministère compte les mauvaises réponses, question par question, et dit d'où elles viennent. Sur 8 des 19 questions du test, parfois posées autrement, le site reconnaît 21 des 24 mauvaises réponses (`node tests/erreurs.js --liste`). Une neuvième question, sur une hausse de 3 %, est trop différente de celle du site pour être comptée. (lu en partie : les 19 questions)
- [Brown et Burton (1978), *Diagnostic Models for Procedural Bugs in Basic Mathematical Skills*, Cognitive Science](https://doi.org/10.1207/s15516709cog0202_4) : 1978 : repérer les erreurs typiques de calcul se faisait déjà avec des règles, sans IA. (résumé lu)

### Parents

- [Patall, Cooper et Robinson (2008), *Parent Involvement in Homework: A Research Synthesis*, Review of Educational Research](https://doi.org/10.3102/0034654308325185) : Aide aux devoirs : lien négatif au collège et en maths. Fixer des règles est ce qui va le mieux. Corrélation. (résumé lu)
- [Maloney et coll. (2015), *Intergenerational Effects of Parents’ Math Anxiety on Children’s Math Achievement and Anxiety*, Psychological Science](https://doi.org/10.1177/0956797615592630) : 438 jeunes enfants : ceux dont les parents anxieux en maths aident souvent progressent moins. (résumé lu)
- [Berkowitz et coll. (2015), *Math at home adds up to achievement in school*, Science](https://doi.org/10.1126/science.aac7427) : 587 jeunes enfants : des petites histoires de maths à la maison font progresser. Une [réanalyse](https://ui.adsabs.harvard.edu/abs/2016Sci...351.1161F) le conteste. (résumé lu)
- [Doss et coll. (2018), *More Than Just a Nudge*, Journal of Human Resources](https://doi.org/10.3368/jhr.54.3.0317-8637r) : Messages adaptés aux parents, en lecture, à la maternelle. (résumé lu)

### Ce qui a été écarté

- [Pashler et coll. (2008), *Learning Styles*, Psychological Science in the Public Interest](https://doi.org/10.1111/j.1539-6053.2009.01038.x) : Styles d'apprentissage : pas de preuve suffisante. (résumé lu)
- [Clinton-Lisell et Litzinger (2024), *Is it really a neuromyth? A meta-analysis of the learning styles matching hypothesis*, Frontiers in Psychology](https://doi.org/10.3389/fpsyg.2024.1428732) : Styles d'apprentissage : l'effet attendu n'apparaît que dans 26 % des mesures. (résumé lu)
- [Czyż et coll. (2024), *High contextual interference improves retention in motor learning: systematic review and meta-analysis*, Scientific Reports](https://doi.org/10.1038/s41598-024-65753-3) : Sport : mélanger aide en laboratoire, presque pas sur le terrain ni chez les jeunes. (résumé lu)
- [Ammar et coll. (2023), *The myth of contextual interference learning benefit in sports practice: A systematic review and meta-analysis*, Educational Research Review](https://doi.org/10.1016/j.edurev.2023.100537) : Sport : même critique. Résumé non obtenu. (notice seulement)
- [Carter et Grahn (2016), *Optimizing Music Learning: Exploring How Blocked and Interleaved Practice Schedules Affect Advanced Performance*, Frontiers in Psychology](https://doi.org/10.3389/fpsyg.2016.01251) : Musique : 10 clarinettistes seulement. (résumé lu)
- [Duke, Simmons et Cash (2009), *It's Not How Much; It's How*, Journal of Research in Music Education](https://doi.org/10.1177/0022429408328851) : Musique, 17 pianistes : la part d'essais justes compte plus que le temps passé. (résumé lu)
- [Macnamara, Hambrick et Oswald (2014), *Deliberate Practice and Performance in Music, Games, Sports, Education, and Professions: A Meta-Analysis*, Psychological Science](https://doi.org/10.1177/0956797614535810) : La pratique explique 4 % des écarts à l'école, 21 % en musique. (résumé lu)
- [Settles et Meeder (2016), *A Trainable Spaced Repetition Model for Language Learning*, Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)](https://doi.org/10.18653/v1/p16-1174) : Duolingo : +12 % d'usage quotidien. Apprentissage non mesuré. (résumé lu)
- [Yancey et Settles (2020), *A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications*, Proceedings of the 26th ACM SIGKDD International Conference on Knowledge Discovery &amp; Data Mining](https://doi.org/10.1145/3394486.3403351) : Duolingo : des rappels mieux choisis, +0,5 % d'utilisateurs actifs. (résumé lu)

### Algorithmes

- [FSRS-6, bibliothèque ts-fsrs 5.4.2](https://github.com/open-spaced-repetition/ts-fsrs) : Choix de ce qu'il faut revoir : programme de 4 semaines, séance du jour, tables. Réglages par défaut : ils viennent de cartes mémoire, pas d'exercices de maths. (texte lu)
- [Banc d'essai de FSRS](https://github.com/open-spaced-repetition/srs-benchmark) : Comparaison des planificateurs de révision. (lu en partie)
- [Ye, Su et Cao (2022), *A Stochastic Shortest Path Algorithm for Optimizing Spaced Repetition Scheduling*, Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining](https://doi.org/10.1145/3534678.3539081) : Planifier les révisions, sur du vocabulaire. (résumé lu)
- [Klinkenberg, Straatemeier et van der Maas (2011), *Computer adaptive practice of Maths ability using a new item response model for on the fly ability and difficulty estimation*, Computers &amp; Education](https://doi.org/10.1016/j.compedu.2011.02.003) : Math Garden : estimer le niveau au fil des réponses. (notice seulement)
- [Pelánek (2016), *Applications of the Elo rating system in adaptive educational systems*, Computers &amp; Education](https://doi.org/10.1016/j.compedu.2016.03.017) : Le classement Elo dans l'éducation. A inspiré le test, qui utilise un autre calcul. (lu en partie)
- [Bolsinova, Gergely et Brinkhuis (2025), *Keeping Elo alive*](https://pmc.ncbi.nlm.nih.gov/articles/PMC12784335) : Les notes Elo sont en général biaisées : à ne pas utiliser pour noter un élève. (résumé lu)

### Protection des élèves

- [Commission européenne, lignes directrices sur la protection des mineurs, C/2025/5519](https://eur-lex.europa.eu/eli/C/2025/5519/oj) : Séries et notifications coupées par défaut. Elles visent les plateformes ; le site s'en sert comme repère. (lu en partie)
- [CNIL, recommandation 4 : moins de 15 ans](https://www.cnil.fr/fr/recommandation-4-rechercher-le-consentement-dun-parent-pour-les-mineurs-de-moins-de-15-ans) : D'où l'accord d'un parent pour créer un compte. (texte lu)
- [CNIL, recommandation 6 : information des mineurs](https://www.cnil.fr/fr/recommandation-6-renforcer-linformation-et-les-droits-des-mineurs-par-le-design) : Dire simplement ce qui est gardé et comment l'effacer. (texte lu)
- [CNIL, anonymisation et pseudonymisation](https://www.cnil.fr/fr/technologies/lanonymisation-de-donnees-personnelles) : Des initiales ou un identifiant restent des données personnelles. (texte lu)
- [CNIL, mesure d'audience](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience) : Règles à suivre si le site comptait un jour ses visites. Il ne le fait pas. (texte lu)
- [ICO, code pour les enfants, règle 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/) : Ne pas pousser un enfant à rester. (résumé lu)
- [Radesky et coll. (2022), *Prevalence and Characteristics of Manipulative Design in Mobile Applications Used by Children*, JAMA Network Open](https://doi.org/10.1001/jamanetworkopen.2022.17641) : Procédés manipulateurs dans les applis d'enfants de 3 à 5 ans. (résumé lu)

### Outils du site

- [jsPDF 2.5.1](https://github.com/parallax/jsPDF) : Fabrique les PDF dans le navigateur. Licence MIT. (texte lu)
- [Police Andika, SIL International](https://software.sil.org/andika/) : Lettres bien distinctes, pour les jeunes lecteurs. Licence OFL. (notice seulement)
- [Code source du site](https://github.com/AEmanuelli/fiches-de-calcul) : Tout est lisible et vérifiable. (texte lu)
