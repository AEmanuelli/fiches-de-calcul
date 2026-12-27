/* Le programme de chaque année, notion par notion, et des ressources visuelles pour chacune.
   But : voir ce que le site entraîne, ce qu'il n'entraîne pas, et où l'apprendre ailleurs.
   - Une notion avec un chapitre du site (champ c) s'entraîne ici. Sinon elle a un identifiant : l'élève la coche lui-même.
   - o : phrases des textes officiels, avec leur page ; mêmes textes que js/attendus.js. « ~ » devant une phrase : le chapitre ne l'entraîne pas.
   - Les liens sortent du site. Aucun n'est chargé d'avance : rien ne part tant qu'on ne touche pas le lien.
   Contrôles : node tests/programme.js ; avec Internet : --textes (phrases et objectifs oubliés), --liens (chaque adresse). */
(function () {
  /* ---- ressources : clé, titre, minutes ; l'adresse vient de la source ---- */
  var LUMNI = {
    dec: ["dixiemes-centiemes-et-unites-tout-savoir-sur-les-nombres-decimaux", "Les chiffres après la virgule", 3],
    adddec: ["comment-additionner-des-nombres-decimaux", "Additionner avec des virgules", 3],
    fois10: ["multiplier-par-10-100-ou-1000-astuces-rapides", "Multiplier par 10, 100, 1 000", 3],
    div10: ["diviser-par-10-100-ou-1000-methode-simple", "Diviser par 10, 100, 1 000", 3],
    divi: ["comprendre-la-division-methode-et-exemples", "Diviser, c'est partager", 3],
    divdec: ["maitriser-les-divisions-decimales", "Diviser avec une virgule", 3],
    compdec: ["comment-comparer-simplement-des-nombres-decimaux", "Comparer deux nombres à virgule", 4],
    drdec: ["placer-les-decimaux-sur-la-droite-graduee", "Placer un nombre à virgule", 3],
    drgrad: ["comment-reperer-des-nombres-sur-une-droite-graduee", "Lire une droite graduée", 5],
    encdec: ["comment-encadrer-des-nombres-decimaux", "Encadrer un nombre à virgule", 3],
    milliard: ["lire-et-ecrire-les-grands-nombres-jusqu-au-milliard", "Lire et écrire jusqu'au milliard", 5],
    addfr: ["additionner-des-fractions-7-mai", "Additionner des parts", 4],
    frdr: ["les-fractions-sur-la-droite-graduee", "Une fraction sur une droite graduée", 2],
    egfr: ["des-egalites-de-fractions", "Une part, plusieurs écritures", 4],
    fr23: ["comment-calculer-23-d-une-quantite", "Prendre les 2/3 d'une quantité", 3],
    pct: ["proportionnalite-et-pourcentages", "Pourquoi « pour cent » ?", 2],
    pctc: ["comment-calculer-un-pourcentage", "Calculer un pourcentage", 2],
    propi: ["qu-est-ce-que-la-proportionnalite", "C'est quoi, la proportionnalité ?", 3],
    regle3: ["la-regle-de-3-expliquee-simplement-cas-pratiques", "Adapter une recette", 3],
    aireper: ["quelle-est-la-difference-entre-laire-et-le-perimetre-5-mai", "Aire ou périmètre ?", 2],
    minh: ["comment-convertir-des-minutes-en-heures-et-minutes-facilement", "Des minutes aux heures", 3],
    addh: ["additionner-des-heures-methode-simple", "Ajouter des heures", 3],
    prio: ["quelles-sont-les-priorites-operatoires", "Dans quel ordre calculer ?", 3],
    addrel: ["comment-additionner-des-nombres-relatifs", "Additionner des relatifs", 3],
    prem: ["qu-est-ce-qu-un-nombre-premier", "C'est quoi, un nombre premier ?", 3],
    addfr2: ["comment-additionner-les-fractions", "Additionner deux fractions", 3],
    ratio: ["a-quoi-servent-les-ratios", "C'est quoi, un ratio ?", 3],
    ech: ["proportionnalite-et-echelles", "Lire l'échelle d'une carte", 2],
    moy: ["c-est-quoi-une-moyenne", "C'est quoi, une moyenne ?", 2],
    freq: ["comment-calculer-une-frequence", "Calculer une fréquence", 3],
    des: ["les-des-ne-mentent-jamais-les-probabilites", "Les dés ne mentent jamais", 5],
    aire: ["comment-calculer-une-aire", "Calculer une aire", 3],
    disque: ["comment-calculer-l-aire-d-un-disque", "L'aire d'un disque", 3],
    vol: ["comment-calculer-des-volumes", "Calculer un volume", 3],
    vit: ["comment-calculer-une-vitesse", "Calculer une vitesse", 3],
    soldes: ["vive-les-soldes-les-pourcentages", "Vive les soldes !", 4],
    moymed: ["moyenne-mediane-et-statistique-comment-les-dissocier", "Moyenne ou médiane ?", 3],
    balance: ["comment-resoudre-une-equation-sans-se-planter", "Une équation, c'est une balance", 3],
    boucher: ["comment-resoudre-une-equation-22", "Une équation chez le boucher", 2],
    pyth: ["a-quoi-sert-le-theoreme-de-pythagore", "À quoi sert Pythagore ?", 3],
    djpyth: ["dj-pythagore-le-theoreme-de-pythagore", "L'écran passe-t-il par la porte ?", 4],
    thales: ["a-quoi-sert-le-theoreme-de-thales", "À quoi sert Thalès ?", 3],
    street: ["le-street-art-theoreme-de-thales", "La hauteur d'un immeuble", 3],
    cosi: ["a-quoi-sert-le-cosinus-en-trigonometrie", "À quoi sert le cosinus ?", 2],
    rac: ["qu-est-ce-que-la-racine-carree-d-un-nombre", "C'est quoi, une racine carrée ?", 3],
    racs: ["simplifier-avec-des-racines-carrees", "Simplifier une racine carrée", 3],
    pct2: ["comment-calculer-2-pourcentages-successifs", "Deux baisses à la suite", 3],
    ident: ["l-egalite-remarquable-absup2-asup22abbsup2", "Développer (a + b)²", 4],
    factid: ["factoriser-avec-les-egalites-remarquables", "Factoriser avec une identité", 6],
    ineq: ["les-inequations-du-premier-degre", "Résoudre une inéquation", 5],
    fonc: ["a-quoi-servent-les-fonctions", "À quoi servent les fonctions ?", 3],
    symax: ["c-est-quoi-la-symetrie-axiale", "C'est quoi, la symétrie axiale ?", 2],
    transl: ["c-est-quoi-une-translation", "C'est quoi, une translation ?", 3],
    rot: ["c-est-quoi-une-rotation", "C'est quoi, une rotation ?", 2],
    homo: ["c-est-quoi-une-homothetie", "C'est quoi, une homothétie ?", 3],
    plan: ["comment-se-reperer-dans-le-plan", "Se repérer dans le plan", 2],
    terre: ["comment-se-reperer-sur-une-sphere", "Se repérer sur la Terre", 3],
    angle: ["qu-est-ce-qu-un-angle", "C'est quoi, un angle ?", 4],
    rapport: ["comment-mesurer-un-angle-avec-precision", "Mesurer avec un rapporteur", 3],
    cercle: ["decouvrir-le-cercle-et-son-vocabulaire", "Le cercle et ses mots", 4],
    trianc: ["comment-construire-un-triangle-avec-le-compas", "Un triangle au compas", 4],
    graph: ["lire-et-representer-des-donnees-en-graphique", "D'un tableau à un graphique", 4],
    algo: ["introduction-aux-algorithmes-guide-pratique", "C'est quoi, un algorithme ?", 4],
    convlong: ["convertir-les-unites-de-longueur-cm-m-km", "Convertir des longueurs", 4],
    bissec: ["tracer-une-bissectrice", "Tracer une bissectrice", 3],
    courbe: ["comment-lire-un-graphique", "Lire un graphique", 2],
    scratch1: ["decouverte-de-la-plateforme-de-programmation-coder-un-jeu-sur-scratch-1-8", "Coder un jeu avec Scratch", 3],
    arbre: ["le-menu-de-la-cantine-les-arbres-de-probabilites", "L'arbre du menu de la cantine", 5],
    deuxep: ["a-quoi-servent-les-probabilites-a-deux-epreuves", "Quel jeu choisir à la fête ?", 2],
    rumeur: ["la-rumeur-la-puissance-d-un-nombre", "La rumeur qui double", 5]
  };
  /* vidéos sur YouTube : adresse, titre, minutes, auteur (o Paul Olivier, m Yvan Monka, h Hedacademy, j Jaicompris) */
  var TUBE = {
    arr: ["Nq7ax7GxlAE", "Arrondir un nombre", 3, "o"], multdec: ["p_5OB_blFuc", "Multiplier avec des virgules", 5, "o"], fois01: ["XFXZJgOcOzY", "Multiplier par 0,1", 4, "m"],
    cercleper: ["5TAygrgsxQU", "Le tour et l'aire d'un cercle", 5, "o"], perfig: ["wm0pfj3U3LI", "Le tour d'une figure avec un cercle", 5, "m"],
    angtri: ["btOTYeao_4Q", "Trouver l'angle qui manque", 3, "o"], som180: ["Ey03seuBoBg", "Les angles d'un triangle", 4, "h"],
    proba: ["OUEwD3t5OQo", "C'est quoi, une probabilité ?", 3, "h"], proba6: ["a9Mb5v7Z4Mw", "Calculer une probabilité", 7, "m"], proba4: ["5zR0yzhd0vA", "Les mots des probabilités", 5, "h"],
    relsous: ["-0WgwL-KQKE", "Ajouter et soustraire des relatifs", 5, "o"], comprel: ["DYbRr4B42h8", "Comparer des relatifs", 5, "m"], placrel: ["SImiMoRB0vU", "Placer des relatifs", 5, "m"], relmult: ["ssNlXZPPnq8", "Multiplier des relatifs", 4, "h"],
    divpar: ["HSaAIP-zY-8", "Diviser par un nombre à virgule", 4, "m"], carcub: ["VEZsnBEXbKI", "Au carré, au cube", 5, "m"],
    puis: ["X9LSQICY97k", "Les puissances en images", 5, "o"], puis10: ["TX51-QmSZhk", "Les puissances de 10", 8, "h"], puisneg: ["P3WCD9EcDiY", "Avec un exposant négatif", 4, "h"], scient: ["dVYxFkGamCY", "L'écriture scientifique", 6, "o"], puisr: ["TrHxDAN9UmA", "Calculer avec des puissances", 5, "o"], prefix: ["PlxaQEZ00wI", "De nano à giga", 8, "m"],
    facprem: ["NGrAFTa1TFA", "Décomposer un nombre", 4, "o"], crit: ["n0aXMGLusXQ", "Divisible par 2, 3, 5, 9 ?", 5, "h"], divprob: ["QoRWa45dQig", "Un problème de partage", 11, "m"], pairs: ["xCLLqx11Le0", "Prouver avec des pairs et des impairs", 7, "m"],
    simplfr: ["drcdSxZY3DI", "Simplifier une fraction", 5, "o"], frmult: ["SIJLTBEepiY", "Multiplier des fractions", 3, "o"], frdiv: ["zdwUtcSsbes", "Diviser des fractions", 4, "o"],
    distnum: ["ByzozWOSOAY", "43 × 999, de tête", 8, "m"], traduire: ["_yF5ItbcN28", "Un calcul, une phrase", 5, "m"], formule: ["FOSVfFdDi7w", "Remplacer une lettre par un nombre", 6, "m"], tester: ["xZCXVgGT_Bk", "Tester une égalité", 5, "m"], barres: ["cy13LxIERrg", "Résoudre avec un schéma en barres", 5, "j"],
    dev1: ["htExX8_2_ko", "Développer", 4, "o"], devred: ["lx3SkPAGZTI", "Développer et réduire", 6, "o"], dbl: ["hly4i9QDUT0", "La double distributivité", 5, "o"], fact: ["57p1gjWlxdI", "Factoriser", 7, "o"], progeq: ["-iw4OkMhgCA", "Deux programmes, un même résultat ?", 7, "m"], isoler: ["CVOk8k9t6Cc", "Isoler une lettre dans v = d ÷ t", 6, "o"],
    eq1: ["Yfov5FlqQls", "Résoudre 3x = 15", 4, "o"], eq2: ["LYJDibXb2fM", "Des x des deux côtés", 6, "o"], prodnul: ["8wk0IljMadk", "Un produit égal à zéro", 4, "o"], x2a: ["ef15aeQRs6w", "Résoudre x² = a", 7, "m"], eqprob: ["q3ijSWk1iF8", "Mettre un problème en équation", 8, "m"], eqprob3: ["Xn8rUSZPO34", "Mettre un problème en équation", 8, "m"], eqquo: ["zhY1HD4oLHg", "Une équation avec un quotient", 3, "m"], syst: ["TXRkdmRrm1Y", "Résoudre un système", 5, "o"],
    ineqp: ["POjZ14LyJ-I", "Résoudre une inéquation", 7, "o"], inegop: ["6I4MbRM0pqs", "Calculer avec des inégalités", 6, "m"], interv: ["YpctDQf1fqI", "Les intervalles", 7, "o"], vabs: ["jKfQVv2TNa4", "La valeur absolue", 4, "o"], encr: ["sJIXJT3fdcU", "Encadrer un nombre réel", 6, "m"], ensnb: ["w92-onm8k3s", "Les ensembles de nombres", 12, "h"], signes: ["GxCrSt1twE0", "Le tableau de signes", 7, "h"],
    vdt: ["hJiBJnFDSVg", "Vitesse, distance, temps", 4, "o"], kmh: ["eRNMT33Eq6Q", "De km/h à m/s", 3, "o"], massev: ["M-k2exp7krM", "La masse volumique", 4, "o"], debit: ["3dYAbDm3jNI", "Un problème de débit", 5, "m"], pctn: ["89bRRHJc5W4", "Le pourcentage d'un nombre", 4, "o"], augdim: ["wD2SbmIPGeQ", "Augmenter, baisser d'un pourcentage", 7, "o"], evols: ["qOg2eXd8Hv0", "Deux évolutions à la suite", 6, "m"], evolr: ["NiCxHYkpNiM", "L'évolution réciproque", 6, "m"], pct3: ["nPPRsOW2veU", "Un pourcentage de pourcentage", 4, "m"], tabprop: ["B3rQ1jD0FQQ", "Un tableau de proportionnalité ?", 7, "o"], graprop5: ["VSmXKN5pS-Q", "Le voir sur un graphique", 7, "m"], graprop4: ["Ta0fHOtLJKw", "Le voir sur un graphique", 9, "m"],
    media: ["DtQppvuYOu4", "Trouver la médiane", 4, "o"], moypond: ["88_16UbkdZM", "Une moyenne avec des coefficients", 5, "m"], interq: ["IjsDK0ODwlw", "Les quartiles", 9, "m"], ectype: ["CiFoBkipJQk", "L'écart type", 7, "m"], croise: ["SkhjnCoExD8", "Lire un tableau croisé", 6, "m"], histo: ["BJMLHFmTMcE", "Construire un histogramme", 7, "m"], diagc: ["gpCY_3zq3bk", "Tracer un diagramme circulaire", 12, "m"], diagb: ["NZnhF5VDy04", "Tracer un diagramme en bâtons", 5, "m"], grafic: ["i3js20bsfgc", "Construire et lire un graphique", 8, "m"],
    tab2: ["5DGQ-49xzgI", "Deux tirages, un tableau", 7, "m"], arbre2: ["o1HQ6xJ7o4U", "Compléter un arbre", 8, "m"], condtab: ["7tS60nk6Z2I", "Une probabilité dans un tableau", 9, "m"],
    fonde: ["bpYh7tvfI_Y", "Que veut dire « en fonction de » ?", 7, "m"], lineaire: ["87FgV4ZIBfU", "C'est quoi, une fonction linéaire ?", 5, "h"], image: ["iOmrdC-GKuw", "Calculer une image", 5, "o"], antec: ["6IK0xqev6cU", "Calculer un antécédent", 6, "o"], lirefon: ["b8v2XVwwwLU", "Lire une image, un antécédent", 6, "o"], tracaff: ["OQ37ZFZnqZg", "Tracer une fonction affine", 7, "m"], affsig: ["zZ9SbX8mC2o", "Le signe d'une fonction affine", 9, "m"], ensdef: ["ngzGb45n8S4", "L'ensemble de définition", 5, "m"], fref: ["7BlHXCcTEx8", "Les fonctions de référence", 18, "m"], fgk: ["nwdv78G1kII", "Résoudre sur un graphique", 11, "m"], varia: ["yGqqoBMq8Fw", "Le tableau de variations", 8, "m"],
    eqdr: ["tfagLy6QRuw", "L'équation d'une droite", 5, "m"], cartes: ["NosYmlLLFB4", "Une équation cartésienne", 3, "m"], tracdr: ["EchUv2cGtzo", "Tracer une droite", 4, "m"], vecadd: ["tZEvPv-7JQQ", "Additionner deux vecteurs", 5, "o"], coordv: ["lbVWGY3q8NY", "Les coordonnées d'un vecteur", 5, "o"], colin: ["EfP6JUWif6s", "Des vecteurs colinéaires", 6, "o"], longseg: ["pP8ebg8W9o8", "La longueur d'un segment", 3, "m"], milieu: ["YTQCtSvxAmM", "Le milieu d'un segment", 2, "m"], coursvec: ["aSSDBNn_rRI", "Les vecteurs, le cours entier", 32, "m"],
    pythc: ["GdrigNNJNy4", "Pythagore, étape par étape", 10, "o"], rectang: ["DKM5N1zZvgg", "Ce triangle est-il rectangle ?", 4, "o"], thalc: ["w-ZtRqYd80I", "Calculer avec Thalès", 6, "o"], papil: ["cq3wBbXYB4A", "Thalès, la figure « papillon »", 8, "m"], rthal4: ["U9XX5w8FeOI", "Ces droites sont-elles parallèles ?", 7, "m"], rthal3: ["uaPicwUSQz0", "Ces droites sont-elles parallèles ?", 7, "m"], coslong: ["8MQ0ecvoSOc", "Calculer une longueur", 10, "m"], trigo: ["EvTw4124Quo", "Sinus, cosinus, tangente", 5, "o"], trigang: ["md7hgVVKVI0", "Calculer un angle", 7, "m"], racdef: ["3B8PIg1RZaQ", "La racine carrée, avec des exemples", 7, "o"], racsimp: ["KLTBaYxXFF8", "Simplifier √18 et √72", 7, "o"],
    convaire: ["qkDy6lguF80", "Convertir des aires", 10, "m"], convvol: ["nnXfRWe4WDE", "Convertir des volumes", 9, "m"], m3l: ["wF_BzbfJC6s", "Des m³ aux litres", 2, "o"], cubes: ["hQsUbBJfubA", "Compter des cubes", 4, "m"], cylind: ["eJ8BSaTIpYU", "Le volume d'un cylindre", 5, "m"], pyrcone: ["RzIJ5Fq2fiU", "Une pyramide, un cône", 6, "m"], boule: ["pxbelimaItQ", "Le volume d'une boule", 4, "o"], agrand: ["YBwMKghrSOE", "Et le volume, quand on agrandit ?", 12, "m"],
    dist6: ["WPrr9ov_Hfw", "Distances, cercle, médiatrice", 20, "m"], mediat: ["9CCbE3eMSqM", "Tracer une médiatrice", 4, "m"], circons: ["4M9XuFxg3c8", "Le cercle par les trois sommets", 7, "m"], tri2: ["6mFBqacFzws", "Construire un triangle", 4, "m"], inegt: ["JPinXSVQGWE", "Ce triangle existe-t-il ?", 6, "m"], hauteur: ["NYKW2MHECnQ", "Tracer une hauteur", 5, "m"], median: ["jN3544Sofx8", "Tracer les médianes", 4, "m"], paraq: ["T5homjZ1BWE", "C'est quoi, un parallélogramme ?", 2, "h"], parac: ["UHreCqzqgpo", "Construire un parallélogramme", 5, "m"], altint: ["v7XmtQhOP9I", "Angles et droites parallèles", 7, "m"], triegal: ["rLNa5Iu_X3E", "Des triangles égaux", 5, "m"], sembl: ["TAeQhd1r3QI", "Des triangles semblables", 6, "m"],
    symcq: ["mzwJJFqbyg8", "C'est quoi, la symétrie centrale ?", 2, "h"], symc: ["gQZIWxzOfaE", "Construire le symétrique", 4, "m"], translc: ["chYUBSVEoFo", "Construire l'image", 5, "m"], rotc: ["_lr-qTQVtCg", "Construire l'image", 6, "m"], homoc: ["4H0YCqT93PE", "Construire l'image", 4, "m"],
    patron: ["W19gAsMX8hk", "Le patron d'un prisme", 13, "m"], persp: ["Mg3unYhw0aI", "Dessiner un prisme, un cylindre", 6, "m"], patpyr: ["GXkxA__A44A", "Le patron d'une pyramide", 11, "m"], espace: ["PvCndyPcEng", "Se repérer dans un pavé", 12, "m"], section: ["hNj4ySy-NaU", "Couper un solide", 8, "m"],
    scratch: ["pdtMUgnmRa4", "Programmer avec Scratch", 16, "m"], scrbrev: ["7zL-41sUGnM", "Scratch au brevet", 25, "m"], py1: ["VmOPhT4HFNE", "Python : les bases", 6, "m"], py2: ["UYE9Do3-5XE", "Python : les fonctions", 5, "m"], py3: ["V8BpSU-3qhU", "Python : si… alors", 6, "m"], py4: ["i_imOJ9Vw0U", "Python : les boucles", 15, "m"]
  };
  /* simulations PhET (université du Colorado), en français, sans compte */
  var PHET = {
    pFrac: ["fractions-intro", "Fabrique des fractions"], pEgal: ["fraction-matcher", "Le jeu des fractions égales"], pAire: ["area-builder", "Construis une aire"], pAlg: ["area-model-algebra", "Développe avec des rectangles"],
    pEq0: ["equality-explorer-basics", "La balance : trouve ce qui manque"], pEq: ["equality-explorer", "La balance des équations"], pMed: ["center-and-variability", "La médiane, balle au pied"], pMoy: ["mean-share-and-balance", "La moyenne, avec des verres d'eau"],
    pRel: ["number-line-integers", "Au-dessus et au-dessous de zéro"], pRelop: ["number-line-operations", "Avance et recule sur la droite"], pPente: ["graphing-lines", "La pente d'une droite"], pAff: ["graphing-slope-intercept", "Fais bouger la droite"], pCarre: ["graphing-quadratics", "Fais bouger la courbe"],
    pUnit: ["unit-rates", "Le prix d'une orange"], pProp: ["proportion-playground", "Garde la même proportion"], pVec: ["vector-addition", "Ajoute des vecteurs"], pPara: ["quadrilateral", "Déforme un quadrilatère"], pBille: ["plinko-probability", "Lâche des billes au hasard"], pFonc: ["function-builder", "La machine à fonctions"]
  };
  var WEB = { univers: ["https://scaleofuniverse.com/fr", "L'échelle de l'Univers", "scaleofuniverse.com"] };
  var AUT = { o: "Paul Olivier", m: "Yvan Monka", h: "Hedacademy", j: "Jaicompris" };
  /* educmat.fr : exercices corrigés, par Nicolas Jadot, professeur de mathématiques */
  var EDU = "https://educmat.fr/categories/exercices_maths/", DOSS = { 6: "6eme/", 5: "5eme/", 4: "4eme/", 3: "3eme/", 2: "2de/" };
  function exo(k) { /* « 5e 02-02 », « 4 3B », « 3 08D » */
    var m;
    if ((m = /^([65]) (\d\d-\d\d)$/.exec(k))) return EDU + DOSS[m[1]] + (m[1] === "6" ? "6e " + m[2] + " Exercices.pdf" : "5e_" + m[2] + "_Exercices.pdf").replace(/ /g, "%20");
    if ((m = /^3 (\d\d-\d\d)$/.exec(k))) return EDU + DOSS[3] + "3e%20" + m[1] + "%20Exercices.pdf";
    if ((m = /^3 (\d\d)([A-E])$/.exec(k))) return EDU + DOSS[3] + "3e_" + m[1] + "_" + m[2] + ".pdf";
    if ((m = /^4 (\d)([A-G])$/.exec(k))) return EDU + DOSS[4] + "4_" + m[1] + "_" + m[2] + ".pdf";
    if ((m = /^2 (\d\d-\d\d)$/.exec(k))) return EDU + DOSS[2] + "2de%20" + m[1] + "%20Exercices.pdf";
    return "";
  }
  /* une ressource prête à afficher : g genre, t titre, s source, d minutes, u adresse */
  function res(k) {
    if (LUMNI[k]) return { g: "video", t: LUMNI[k][1], s: "Lumni", d: LUMNI[k][2], u: "https://www.lumni.fr/video/" + LUMNI[k][0] };
    if (TUBE[k]) return { g: "video", t: TUBE[k][1], s: AUT[TUBE[k][3]] + ", YouTube", d: TUBE[k][2], u: "https://www.youtube.com/watch?v=" + TUBE[k][0] };
    if (PHET[k]) return { g: "essai", t: PHET[k][1], s: "PhET", d: 0, u: "https://phet.colorado.edu/sims/html/" + PHET[k][0] + "/latest/" + PHET[k][0] + "_fr.html" };
    if (WEB[k]) return { g: "essai", t: WEB[k][1], s: WEB[k][2], d: 0, u: WEB[k][0] };
    var u = exo(k); return u ? { g: "exos", t: "Exercices corrigés", s: "educmat.fr, PDF", d: 0, u: u } : null;
  }

  /* ---- chapitres du site : ce qu'on peut regarder quand la leçon ne suffit pas ---- */
  var VOIR = {
    a1: "dec arr", a2: "adddec", a3: "fois10 div10", a4: "multdec", a5: "divi divdec", a13: "compdec drdec", a6: "pFrac addfr egfr", a7: "fr23", a8: "pct pctn", a9: "propi regle3 pUnit", a10: "aireper pAire cercleper", c9: "som180 angtri", a11: "minh addh", a12: "proba proba6",
    c1: "prio", c2: "pRelop addrel relsous", c13: "pRel comprel", c14: "divpar", c5: "carcub puis", c3: "prem facprem", c4: "addfr2 pEgal", c8: "ratio ech pProp", c11: "moy freq pMoy", c12: "des proba", c6: "pAlg dev1 formule", c7: "pEq0 eq1", c10: "aire disque vol",
    r1: "relmult", r2: "prio", r3: "puis puis10 puisneg scient univers", s3: "frmult frdiv", r11: "vit vdt ech", r13: "soldes pctc", r15: "moymed pMed", r9: "proba4 proba", r4: "pAlg devred", l1: "balance pEq", r5: "pyth djpyth pythc", r8: "thales street thalc", r17: "cosi coslong",
    r6: "facprem prem", r14: "augdim soldes", r10: "moymed media pMed", s7: "dbl pAlg ident", r16: "fact", l2: "eq2 pEq", p2: "prodnul", r12: "image antec pFonc", r7: "trigo trigang",
    s1: "puis puisr puisneg rumeur", s2: "rac racs racsimp", s5: "interv vabs", s4: "pct2 evols evolr", s8: "factid fact", s9: "isoler", p1: "x2a", s10: "ineqp ineq", s13: "image pFonc", s12: "eqdr syst pPente", s11: "coordv longseg milieu"
  };

  /* ---- le programme : [domaine, [[nom, chapitres ou « = identifiant », ressources, phrases, feuille à imprimer]]] ----
     « + » à la place du chapitre : les petits problèmes du site. */
  var AN = {
    sixieme: { t: "c6", d: [
      ["Nombres et calculs", [
        ["Les grands nombres, jusqu'au milliard", "=6gra", "milliard|6 01-01", ["14:Connaître des grands nombres entiers"]],
        ["Écrire un nombre à virgule", "a1", "", ["14:Connaître et utiliser la valeur des chiffres selon leur rang dans l’écriture d’un nombre", "14:Connaître les liens entre les unités de numération", "14:Reconnaître un nombre décimal", "14:Associer et utiliser différentes écritures d’un nombre décimal", "14:Donner la valeur arrondie à l’unité, au dixième ou au centième, d’un nombre décimal"]],
        ["Placer un nombre sur une droite graduée", "=6dro", "drgrad|drdec|6 03-01", ["14:Placer sur une demi-droite graduée un point dont l’abscisse est un nombre décimal", "14:Repérer un nombre décimal sur une demi-droite graduée"]],
        ["Comparer et ranger des nombres", "a13", "", ["14:Comparer deux nombres décimaux", "14:Ordonner une liste de nombres décimaux", "16:Comparer et encadrer des fractions", "16:Ordonner une liste de nombres écrits sous forme de fractions ou de nombres mixtes"]],
        ["Encadrer un nombre", "=6enc", "encdec|6 03-03", ["14:Encadrer un nombre décimal par deux nombres décimaux, intercaler un nombre décimal entre deux nombres décimaux", "14:Déterminer ou connaître la valeur arrondie de certains nombres non décimaux"], "d1"],
        ["Additionner et soustraire", "a2", "", ["14:Additionner et soustraire des nombres décimaux"]],
        ["Multiplier, diviser par 10, 100, 1 000", "a3", "", ["13:L’élève applique de manière automatique la procédure de multiplication d’un nombre décimal par 1, par 10, par 100 ou par 1 000", "13:Il applique de manière automatique la procédure de division d’un nombre décimal par 1, par 10, par 100 ou par 1 000."]],
        ["Multiplier par 0,1 ou 0,01", "=6zer", "fois01|6 07-02", ["14:Multiplier un nombre entier ou un nombre décimal par 0,1, par 0,01, et par 0,001", "14:Connaître le lien avec la division par 10, 100 et par 1 000"]],
        ["Multiplier deux nombres à virgule", "a4", "", ["14:Comprendre le sens de la multiplication de deux nombres décimaux", "14:Calculer le produit de deux nombres décimaux"]],
        ["Diviser", "a5", "", ["14:Diviser un nombre décimal par un nombre entier non nul inférieur à 10", "14:Effectuer la division euclidienne d’un nombre entier par un nombre entier inférieur à 100"]],
        ["Résoudre des problèmes", "+", "barres|6 05-02", ["14:Résoudre des problèmes mettant en jeu des multiplications entre des nombres décimaux", "14:Résoudre des problèmes mettant en jeu des divisions décimales", "14:Résoudre des problèmes mettant en jeu des divisions euclidiennes", "14:Contrôler les résultats à l’aide d’ordres de grandeur"]]
      ]],
      ["Fractions et pourcentages", [
        ["Une fraction, c'est une division", "=6quo", "frdr|6 10-01", ["15:Relier une fraction au résultat exact de la division de son numérateur par son dénominateur", "15:Comprendre et connaître la définition du quotient d’un entier a par un entier b non nul", "15:Compléter des égalités à trous multiplicatives", "15:Placer une fraction sur une demi-droite graduée dans des cas simples", "15:Graduer un segment de longueur donnée", "15:peut représenter un nombre entier, un nombre décimal non entier ou un nombre non décimal"]],
        ["Fractions égales, additions", "a6", "", ["16:Établir des égalités de fractions", "16:Additionner et soustraire des fractions", "16:Multiplier une fraction par un nombre entier", "~16:Résoudre des problèmes mettant en jeu des fractions", "~16:Inventer des problèmes mettant en jeu des fractions"]],
        ["Prendre une fraction d'une quantité", "a7", "", ["15:Utiliser une multiplication pour appliquer une fraction à un nombre entier"]],
        ["Les pourcentages", "a8", "", ["14:Connaître la définition d’un pourcentage", "16:Comprendre le sens d’un pourcentage", "16:Calculer une proportion (rapport entre une partie et le tout) et l’exprimer sous forme de pourcentage dans des cas simples", "16:Appliquer un pourcentage à une grandeur ou à un nombre"]]
      ]],
      ["Vers l'algèbre", [
        ["Trouver un nombre inconnu avec un schéma", "=6sch", "barres|6 05-02", ["16:Utiliser des modèles pré-algébriques pour résoudre des problèmes algébriques"]],
        ["Continuer une suite de motifs", "=6mot", "", ["16:Identifier la structure d’un motif évolutif en repérant une régularité et en identifiant une structure"]]
      ]],
      ["Grandeurs et mesures", [
        ["Convertir des longueurs", "=6lon", "convlong|6 04-02", ["19:L’élève sait convertir en mètre une longueur donnée dans une autre unité, multiple ou sous-multiple du mètre."]],
        ["Périmètre et aire : carré, rectangle, cercle", "a10", "", ["19:L’élève sait calculer le périmètre d’un carré et d’un rectangle.", "19:Savoir que le périmètre du disque est proportionnel à son diamètre", "19:Connaître la formule du périmètre d’un disque", "19:Calculer le périmètre d’un disque", "19:Connaître la formule de l’aire d’un carré ou d’un rectangle", "19:Calculer l’aire d’un carré ou d’un rectangle"]],
        ["Le périmètre d'une figure composée", "=6com", "perfig|6 04-05", ["19:Calculer des périmètres de figures composées", "19:Résoudre des problèmes impliquant des longueurs"]],
        ["Convertir des aires", "=6cva", "convaire|6 09-03", ["19:Effectuer des conversions d’aire"]],
        ["Mesurer un volume en cm³", "=6vol", "cubes|vol|6 15-03", ["20:Connaître l’unité centimètre cube", "20:Comparer des volumes", "20:Déterminer un volume"]],
        ["Les durées", "a11", "", ["20:Effectuer des calculs sur des horaires et des durées", "20:Résoudre des problèmes impliquant des horaires et des durées", "20:Convertir des durées"]]
      ]],
      ["Géométrie", [
        ["Distance et milieu", "=6dis", "dist6|6 04-01", ["23:Connaître et utiliser la définition de la distance entre deux points", "23:Connaître et utiliser la définition du milieu d’un segment"]],
        ["Cercle et disque", "=6cer", "cercle|6 04-03", ["23:Connaître les définitions d’un cercle, d’un disque, d’un rayon, d’un diamètre, d’une corde", "23:Comprendre la définition d’un cercle et celle d’un disque sous la forme d’ensembles de points", "23:Résoudre des problèmes mettant en jeu des distances à un point"]],
        ["La médiatrice d'un segment", "=6med", "mediat|6 04-04", ["23:Connaître la définition de la médiatrice d’un segment", "23:Comprendre et utiliser la propriété caractéristique de la médiatrice d’un segment", "23:Résoudre des problèmes en s’appuyant sur la propriété caractéristique de la médiatrice"]],
        ["Nommer, mesurer, construire un angle", "=6ang", "angle|rapport|6 06-03", ["23:Connaître et utiliser les angles ainsi que le lexique et les notations qui s’y rapportent", "23:Mesurer un angle", "23:Construire un angle de mesure donnée"]],
        ["La bissectrice d'un angle", "=6bis", "bissec", ["23:Connaître la définition de la bissectrice d’un angle saillant", "23:Utiliser la définition de la bissectrice d’un angle pour effectuer des constructions et résoudre des problèmes"]],
        ["Construire un triangle", "=6tri", "trianc|6 08-02", ["23:Construire des triangles"]],
        ["Les angles d'un triangle", "c9", "", ["23:Connaître la valeur de la somme des mesures des angles d’un triangle", "23:Connaître et utiliser les propriétés angulaires des triangles particuliers", "23:L’utiliser pour calculer des angles, effectuer des constructions et résoudre des problèmes"]],
        ["Le cercle qui passe par les trois sommets", "=6cir", "circons|6 08-05", ["23:Savoir que les médiatrices d’un triangle sont concourantes", "23:Connaître et construire le cercle circonscrit à un triangle"]],
        ["La symétrie axiale", "=6sym", "symax|6 11-03", ["23:Connaître la définition du symétrique d’un point par rapport à une droite", "23:Connaître et utiliser les propriétés de la symétrie axiale pour effectuer des constructions"]],
        ["Voir dans l'espace : des cubes empilés", "=6cub", "cubes|6 15-02", ["24:Voir dans l’espace des assemblages de cubes"]]
      ]],
      ["Données et probabilités", [
        ["Faire une enquête, lire un graphique", "=6don", "graph|6 14-02", ["26:Planifier une enquête et recueillir des données", "26:Réaliser des mesures et les consigner dans un tableau", "26:Construire un tableau simple pour présenter des données (observations, caractères)", "26:Faire un choix en filtrant les données d’un tableau selon un critère"]],
        ["Calculer une probabilité", "a12", "", ["26:Savoir que la probabilité d’un évènement est un nombre compris entre 0 et 1", "26:Calculer des probabilités dans des situations simples d’équiprobabilité"]],
        ["Répéter une expérience au hasard", "=6has", "pBille|6 16-02", ["26:Comparer des résultats d’une expérience aléatoire répétée à une probabilité calculée"]]
      ]],
      ["Proportionnalité", [
        ["Reconnaître la proportionnalité", "=6pro", "propi|6 13-01", ["27:Connaître la définition de la proportionnalité entre deux grandeurs et la mettre en lien avec des expressions de la vie courante", "27:Identifier si une situation relève du « modèle » de la proportionnalité", "27:Représenter une situation de proportionnalité à l’aide d’un tableau ou de notations symboliques"]],
        ["Prix et recettes", "a9", "", ["27:Résoudre un problème de proportionnalité en choisissant une procédure adaptée"]],
        ["Lire une échelle", "=6ech", "ech|6 13-04", ["27:S’initier à la résolution de problèmes d’échelles"]]
      ]],
      ["Pensée informatique", [
        ["Suivre et écrire des instructions", "=6alg", "algo|scratch1", ["28:Identifier une instruction ou une séquence d’instructions", "28:Produire et exécuter une séquence d’instructions", "28:Répéter à la main une séquence d’instructions pour accomplir une tâche imposée", "28:Programmer la construction d’un chemin simple"]]
      ]]
    ] },
    cinquieme: { t: "c5", d: [
      ["Nombres et calculs", [
        ["Les priorités de calcul", "c1", "", ["7:Enchainer des opérations.", "7:Connaitre et utiliser les priorités opératoires."]],
        ["Écrire un problème en un seul calcul", "=5exp", "traduire|5 03-02", ["7:Traduire un problème, une succession donnée d’opérations, un programme de calcul, en une seule expression", "7:Nommer un calcul, distinguer sommes et produits, termes et facteurs."]],
        ["Calculer plus vite avec la distributivité", "=5dis", "distnum|5 03-05", ["7:Connaitre et utiliser la distributivité simple sur des exemples numériques."]],
        ["Diviser par un nombre à virgule", "c14", "", ["7:Diviser par un nombre décimal."]],
        ["Résoudre des problèmes", "+", "5 05-02", ["7:Additionner, soustraire, multiplier et diviser pour résoudre des problèmes et contrôler la vraisemblance de son résultat.", "7:Connaitre le sens et les situations d’emploi de ces opérations.", "8:Résoudre des problèmes mobilisant addition et soustraction de nombres décimaux relatifs.", "8:Résoudre des problèmes avec des additions et soustractions de fractions."]],
        ["Multiples et diviseurs", "=5mul", "crit|5 09-01", ["7:Utiliser les notions de multiples et diviseurs.", "7:Connaitre les critères de divisibilité par 3 et par 9.", "7:Mobiliser un algorithme dans le cadre du calcul numérique."]],
        ["Les nombres relatifs : où les placer ?", "=5rel", "pRel|placrel|5 01-02", ["7:Définir les nombres relatifs.", "7:Définir la notion de nombre positif, strictement positif, négatif, strictement négatif.", "7:Utiliser les nombres relatifs pour représenter des grandeurs observables qui peuvent prendre des valeurs inférieures à zéro", "8:Lire l’abscisse d’un nombre relatif sur une droite graduée et placer un nombre relatif d’abscisse donnée."]],
        ["Additionner et soustraire des relatifs", "c2", "", ["7:Définir l’opposé et la valeur absolue d’un nombre.", "8:Additionner deux nombres décimaux relatifs.", "8:Additionner plusieurs nombres décimaux relatifs.", "8:Soustraire deux nombres décimaux relatifs.", "8:Connaitre et justifier les situations dans lesquelles des parenthèses sont indispensables au sens des écritures.", "8:Simplifier l’écriture de sommes comportant des parenthèses.", "8:Enchainer additions et soustractions de décimaux relatifs."]],
        ["Comparer des relatifs, des fractions", "c13", "", ["8:Comparer et ranger dans l’ordre croissant et décroissant des nombres décimaux relatifs.", "8:Comparer des fractions."]],
        ["Additionner et soustraire des fractions", "c4", "", ["8:Additionner et soustraire des fractions de dénominateurs quelconques."]],
        ["Carrés et cubes", "c5", "", ["8:Découvrir la notion de puissance d’un nombre et sa notation dans le cas du carré et du cube.", "8:Connaitre les carrés des entiers de 0 à 12.", "8:Connaitre le cube de 10.", "~8:Savoir écrire un nombre sous la forme d’une puissance 2 ou 3.", "8:Calculer la valeur numérique d’expressions contenant des puissances simples, additions, soustractions et produits."]]
      ]],
      ["Calcul littéral et équations", [
        ["Écrire une formule avec une lettre", "=5for", "formule|5 07-02", ["8:Produire des formules (double, triple, carré, successeur, prédécesseur, aire, périmètre, etc.)."]],
        ["Développer, factoriser, réduire", "c6", "", ["8:Calculer la valeur d’une expression littérale par substitution.", "~8:Calculer la valeur d’une expression littérale contenant une puissance simple.", "~9:Déterminer si une expression littérale est une somme ou un produit.", "9:pour factoriser, ou développer une expression littérale.", "9:Réduire une expression littérale de la forme"]],
        ["Tester une égalité, prouver avec une lettre", "=5tes", "tester|5 07-03", ["9:Tester si une égalité entre expressions algébriques comportant une variable est vraie ou fausse.", "9:Démontrer une propriété générale par le calcul littéral.", "9:Utiliser un contre-exemple pour démontrer qu’une assertion est fausse.", "9:Formuler des conjectures en s’appuyant sur un langage algorithmique ou un tableur."]],
        ["Premières équations", "c7", "", ["9:Donner à la lettre le statut d’inconnue.", "~9:Modéliser des problèmes relevant des opérations à trous par des équations du type", "9:par des méthodes arithmétiques s'appuyant sur les opérations inverses."]]
      ]],
      ["Grandeurs et géométrie", [
        ["Se repérer : droite et plan", "=5rep", "plan|5 01-03", ["12:lire l’abscisse d’un point donné", "12:placer un point d’abscisse donnée.", "12:lire les coordonnées d’un point donné", "12:placer un point de coordonnées données."]],
        ["Dessiner un solide, reconnaître son patron", "=5sol", "persp|patron|5 14-04", ["12:Construire et mettre en relation différentes représentations en perspectives cavalières des solides suivants", "12:Savoir mettre en relation une représentation en perspective cavalière et un patron d’un pavé, d’un prisme droit ou d’un cylindre de révolution."]],
        ["Aires et volumes", "c10", "", ["12:Calculer le volume du cube, du pavé droit, du prisme droit.", "12:Calculer l’aire du disque", "13:Calculer l’aire d’un triangle.", "13:Savoir calculer l’aire d’un parallélogramme et de figures complexes."]],
        ["Le volume d'un cylindre", "=5cyl", "cylind|5 14-03", ["12:le volume du cylindre de révolution."]],
        ["Convertir des volumes, des litres", "=5con", "convvol|m3l", ["12:Connaitre et convertir des unités usuelles (volume et capacité).", "13:Résoudre des problèmes faisant appel à des conversions d’unités de longueur et d’unités d’aires."], "s6"],
        ["La symétrie centrale", "=5sym", "symcq|symc|5 02-02", ["12:Définir le demi-tour, ou symétrie centrale.", "12:Connaitre les propriétés du demi-tour."]],
        ["Angles et droites parallèles", "=5ang", "altint|5 04-02", ["13:Caractériser le parallélisme par les angles : angles alternes internes, angles correspondants."]],
        ["Les angles d'un triangle", "c9", "", ["13:Connaitre la somme des angles d’un triangle et savoir la démontrer."]],
        ["Construire un triangle", "=5tri", "tri2|inegt|5 08-02", ["13:Construire des triangles à partir de données partielles."]],
        ["Médiatrices, hauteurs, médianes", "=5dro", "hauteur|median|5 08-04", ["13:Connaitre les propriétés des médiatrices et du cercle circonscrit dans le cas de triangles particuliers.", "13:Définir et tracer les hauteurs dans un triangle.", "13:Savoir que les hauteurs d’un triangle sont concourantes.", "13:Définir et tracer les médianes dans un triangle.", "13:Démontrer qu’une médiane partage un triangle en deux triangles d’aires égales.", "13:Utiliser ces propriétés dans le cas de triangles particuliers."]],
        ["Les parallélogrammes", "=5par", "paraq|parac|pPara|5 06-01", ["13:Définir le parallélogramme.", "13:Construire des parallélogrammes.", "13:Connaitre les propriétés caractéristiques des côtés opposés et des diagonales.", "13:Utiliser une propriété caractéristique sur les diagonales ou les côtés pour les construire ou donner la nature du quadrilatère.", "13:Définir les parallélogrammes particuliers (rectangle, losange, carré).", "13:Connaitre les propriétés caractéristiques."]]
      ]],
      ["Données et probabilités", [
        ["Tableaux, diagrammes, graphiques", "=5dia", "graph|diagb|5 12-02", ["16:Recueillir et organiser des données.", "16:Lire et interpréter des informations présentées sous forme de tableaux, de diagrammes et de graphiques.", "16:Représenter, sur papier ou à l’aide d’un tableur-grapheur, des données sous la forme d’un tableau, d’un diagramme", "16:Choisir une représentation adaptée à ce qu’il convient de mettre en avant."]],
        ["Moyenne et fréquence", "c11", "", ["16:Calculer des effectifs et des fréquences (exprimées sous forme décimale, fractionnaire ou de pourcentage).", "16:Calculer et interpréter la moyenne simple d’une série de données."]],
        ["Probabilités", "c12", "", ["17:Aborder les questions relatives au hasard à partir de problèmes simples.", "~17:Utiliser le vocabulaire des probabilités dans des contextes concrets : expérience aléatoire, issue, évènement.", "17:Attribuer des probabilités dans des cas simples (équiprobabilité)."]],
        ["Répéter une expérience au hasard", "=5has", "pBille|5 13-02", ["17:Répéter matériellement une expérience aléatoire simple. Enregistrer les résultats observés dans un tableau d’effectifs et de fréquences."]]
      ]],
      ["Proportionnalité et fonctions", [
        ["Proportionnalité, pourcentages, ratios", "c8", "", ["18:Utiliser des proportions, des pourcentages.", "18:Calculer, appliquer des proportions, des pourcentages.", "18:Identifier des situations de proportionnalité dans des contextes concrets (prix, recettes, distances, échelles).", "18:Utiliser un coefficient de proportionnalité dans des contextes concrets (prix unitaire, vitesse moyenne, échelle, etc.)."]],
        ["Reconnaître la proportionnalité", "=5pro", "tabprop|graprop5|5 11-02", ["18:Représenter une situation de proportionnalité par un tableau ou un graphique.", "18:Reconnaitre une situation de proportionnalité à partir d’un tableau ou d’un graphique.", "18:Reconnaitre graphiquement qu’un nuage de points est ou n’est pas associé à une situation de proportionnalité", "19:Caractériser graphiquement la proportionnalité."]],
        ["Une grandeur en fonction d'une autre", "=5fon", "fonde|grafic", ["19:Introduire l’expression : « en fonction de » dans des contextes concrets ou mathématiques.", "19:Produire un tableau de valeurs.", "19:Lire et interpréter un tableau de valeurs.", "19:Placer dans un repère orthogonal donné des points correspondant à un tableau de valeurs.", "19:Lire et interpréter un graphique cartésien donné par une courbe ou un nuage de points.", "19:Traduire la relation de dépendance entre deux grandeurs par un tableau de valeurs à partir d’une formule.", "19:Produire une formule simple représentant la dépendance de deux grandeurs."]]
      ]],
      ["Pensée informatique", [
        ["Programmer avec des blocs", "=5pgm", "algo|scratch1|scratch", ["20:Manipuler des instructions simples et les séquencer.", "20:Identifier les entrées et sorties d’un programme.", "20:Représenter des formules sous la forme d’une expression informatique dans un langage de programmation par blocs.", "20:Calculer la valeur de formules à l’aide d’une suite d’instruction dans un langage de programmation par blocs.", "20:Prévoir la valeur d’une expression informatique avant son exécution.", "20:Analyser un programme simple donné et modifier ses paramètres.", "20:Effectuer une boucle inconditionnelle simple permettant de répéter une séquence linéaire d’instructions un nombre précis de fois."]]
      ]]
    ] },
    quatrieme: { t: "c4", d: [
      ["Nombres et calculs", [
        ["Puissances de 10, écriture scientifique", "r3", "", ["2:Il utilise les puissances de 10 d’exposants positifs ou négatifs.", "2:Il associe, dans le cas des nombres décimaux, écriture décimale, écriture fractionnaire et notation scientifique.", "~2:Il utilise des puissances de 10 pour comparer des nombres."]],
        ["Les préfixes, de nano à giga", "=4pre", "prefix|univers|4 6F", ["2:Il utilise les préfixes de nano à giga.", "2:Il associe à des objets des ordres de grandeur en lien avec d’autres disciplines."]],
        ["Les puissances d'un nombre", "=4pui", "puis|rumeur|4 6A", ["2:Il utilise les puissances d’exposants strictement positifs d’un nombre pour simplifier l’écriture des produits."]],
        ["La racine carrée", "=4rac", "rac|racdef", ["2:Il utilise les carrés parfaits de 1 à 144.", "2:Il connaît la définition de la racine carrée d’un nombre positif.", "2:Il encadre la racine carrée d’un nombre positif entre deux entiers.", "3:Il utilise la calculatrice pour déterminer une valeur approchée de la racine carrée d’un nombre positif.", "3:Il utilise la racine carrée d’un nombre positif en lien avec des situations géométriques"]],
        ["Comparer des relatifs, des fractions", "c13", "", ["2:Il compare, range et encadre des nombres rationnels (positifs ou négatifs)."]],
        ["Multiplier et diviser des relatifs", "r1", "", ["3:Il effectue avec des nombres décimaux relatifs, des produits et des quotients."]],
        ["Les priorités, avec des relatifs", "r2", "", ["c0/132:Calculer avec des nombres relatifs, des fractions, des nombres décimaux."]],
        ["Les quatre opérations sur les fractions", "s3", "", ["3:Il calcule avec les nombres rationnels : addition, soustraction, multiplication, division.", "3:Il utilise l’inverse pour calculer."]],
        ["Résoudre des problèmes", "+", "4 1D", ["3:Il résout des problèmes avec des nombres rationnels.", "3:Il utilise les ordres de grandeur pour vérifier ses résultats."]],
        ["Nombres premiers", "c3", "", ["3:Il détermine la liste des nombres premiers inférieurs à 100.", "3:Il décompose un nombre entier en produit de facteurs premiers."]],
        ["Simplifier une fraction", "=4sim", "simplfr|4 2A", ["3:reconnaître et produire des fractions égales", "3:simplifier des fractions."], "f1"],
        ["Problèmes de partage et de diviseurs", "=4div", "crit|divprob", ["3:Il modélise et résout des problèmes simples mettant en jeu les notions de divisibilité et de nombre premier."]]
      ]],
      ["Calcul littéral et équations", [
        ["Développer, factoriser, réduire", "r4", "", ["~4:Il identifie la structure d’une expression littérale (somme, produit).", "4:Il utilise la propriété de distributivité simple pour développer un produit, factoriser une somme ou réduire une expression littérale."]],
        ["Comparer deux programmes de calcul", "=4prg", "progeq|4 4D", ["4:Il démontre l’équivalence de deux programmes de calcul."]],
        ["Mettre un problème en équation", "=4meq", "boucher|eqprob|4 4F", ["4:Il introduit une lettre pour désigner une valeur inconnue et met un problème en équation.", "4:Il teste si un nombre est solution d’une équation."]],
        ["Résoudre une équation", "l1", "", ["4:Il résout algébriquement une équation du premier degré."]]
      ]],
      ["Données et probabilités", [
        ["Le diagramme circulaire", "=4dia", "diagc|4 8A", ["5:Il lit, interprète et représente des données sous forme de diagrammes circulaires."]],
        ["Moyenne et médiane", "r15", "", ["5:Il calcule et interprète la médiane d’une série de données de petit effectif total."]],
        ["Probabilités", "r9", "", ["~5:Il utilise le vocabulaire des probabilités : expérience aléatoire, issues, événement, probabilité, événement certain, événement impossible, événement contraire.", "5:Il reconnaît des événements contraires et s’en sert pour calculer des probabilités.", "5:Il calcule des probabilités.", "5:Il sait que la probabilité d’un événement est un nombre compris entre 0 et 1.", "5:Il exprime des probabilités sous diverses formes."]]
      ]],
      ["Proportionnalité et fonctions", [
        ["Prix, vitesses, échelles", "r11", "", ["6:Il calcule une quatrième proportionnelle par la procédure de son choix.", "6:Il utilise une formule liant deux grandeurs dans une situation de proportionnalité."]],
        ["Pourcentages", "r13", "", ["c0/134:Résoudre des problèmes utilisant la proportionnalité (pourcentages, échelles, agrandissement réduction)."]],
        ["La proportionnalité sur un graphique", "=4gra", "graprop4|4 7D", ["6:Il reconnaît sur un graphique une situation de proportionnalité ou de non proportionnalité."]],
        ["Une grandeur en fonction d'une autre", "=4fon", "courbe|fonde", ["6:Il produit une formule littérale représentant la dépendance de deux grandeurs.", "6:Il représente la dépendance de deux grandeurs par un graphique.", "6:Il utilise un graphique représentant la dépendance de deux grandeurs pour lire et interpréter différentes valeurs sur l’axe des abscisses ou l’axe des ordonnées."]]
      ]],
      ["Grandeurs et géométrie", [
        ["Pythagore : calculer une longueur", "r5", "", ["10:Il sait calculer une longueur d’un côté d’un triangle rectangle à partir de la connaissance des longueurs des deux autres côtés."]],
        ["Ce triangle est-il rectangle ?", "=4rpy", "rectang|4 5B", ["9:le théorème de Pythagore et sa réciproque", "10:Il démontre qu’un triangle est un triangle rectangle à partir de la connaissance des longueurs de ses côtés."]],
        ["Thalès : calculer une longueur", "r8", "", ["6:Il résout des problèmes en utilisant la proportionnalité dans le cadre de la géométrie."]],
        ["Ces droites sont-elles parallèles ?", "=4rth", "rthal4", ["9:le théorème de Thalès et sa réciproque dans la configuration des triangles emboîtés", "10:Il démontre le parallélisme de deux droites en s’appuyant sur des rapports de longueurs."]],
        ["Le cosinus", "r17", "", ["9:le cosinus d’un angle d’un triangle rectangle", "10:Dans un triangle rectangle, il utilise le cosinus pour déterminer la mesure d’un angle."]],
        ["Les triangles égaux", "=4ega", "triegal", ["9:les cas d’égalité des triangles"]],
        ["La translation", "=4tra", "transl|translc|4 3B", ["8:Il comprend l’effet d’une translation : conservation du parallélisme, des longueurs, des aires et des angles.", "9:Il transforme une figure par translation.", "9:Il identifie des translations dans des frises et des pavages."]],
        ["Agrandir, réduire", "=4agr", "agrand|4 7E", ["8:Il utilise un rapport d’agrandissement ou de réduction pour calculer, des longueurs, des aires, des volumes.", "8:Il construit un agrandissement ou une réduction d’une figure donnée."]],
        ["Volume d'une pyramide, d'un cône", "=4vol", "pyrcone|4 9D", ["8:Il calcule le volume d’une pyramide, d’un cône."]],
        ["Dessin et patron d'une pyramide", "=4pat", "patpyr|4 9C", ["9:Il construit et met en relation une représentation en perspective cavalière et un patron d’une pyramide, d’un cône de révolution."]],
        ["Se repérer dans un pavé", "=4esp", "espace", ["9:Il utilise le vocabulaire du repérage : abscisse, ordonnée, altitude.", "9:Il se repère dans un pavé droit."]],
        ["Convertir une vitesse, un débit", "=4con", "kmh", ["8:Il effectue des conversions d’unités sur des grandeurs composées."], "s6"],
        ["Construire et démontrer", "=4dem", "4 5D", ["9:il met en œuvre et écrit un protocole de construction de figures.", "10:Il mobilise les connaissances des figures, des configurations et de la translation pour déterminer des grandeurs géométriques.", "10:Il mène des raisonnements en utilisant des propriétés des figures, des configurations et de la translation."]]
      ]],
      ["Pensée informatique", [
        ["Programmer avec Scratch", "=4pgm", "scratch1|scratch", ["11:Il réalise des activités d’algorithmique débranchée.", "11:Il met en ordre et/ou complète des blocs fournis par le professeur pour construire un programme simple sur un logiciel de programmation.", "11:Il écrit un script de déplacement ou de construction géométrique utilisant des instructions conditionnelles et/ou la boucle « Répéter … fois ».", "11:Il gère le déclenchement d'un script en réponse à un événement.", "11:Il écrit une séquence d’instructions (condition « si … alors » et boucle « répéter … fois »).", "11:Il intègre une variable dans un programme de déplacement, de construction géométrique ou de calcul."]]
      ]]
    ] },
    troisieme: { t: "c3", d: [
      ["Nombres et calculs", [
        ["Écriture scientifique", "r3", "", ["2:Il résout des problèmes avec des puissances, notamment en utilisant la notation scientifique."]],
        ["Calculer avec des puissances", "s1", "", ["2:Il utilise les puissances d’exposants positifs ou négatifs pour simplifier l’écriture des produits."]],
        ["Fractions", "s3", "", ["2:Il calcule avec les nombres rationnels, notamment dans le cadre de résolution de problèmes."]],
        ["Problèmes avec des racines carrées", "=3rac", "rac|racdef", ["2:Il résout des problèmes mettant en jeu des racines carrées."]],
        ["Facteurs premiers", "r6", "", ["2:Il décompose un nombre entier en produit de facteurs premiers (à la main, à l’aide d’un tableur ou d’un logiciel de programmation)."]],
        ["Fraction irréductible", "=3irr", "simplfr|3 01-04", ["2:Il simplifie une fraction pour la rendre irréductible."], "f2"],
        ["Problèmes de partage et de diviseurs", "=3div", "divprob|3 01-02", ["2:Il modélise et résout des problèmes mettant en jeu la divisibilité"]]
      ]],
      ["Calcul littéral et équations", [
        ["Développer", "s7", "", ["3:Il détermine l’opposé d’une expression littérale.", "3:Il développe (par simple et double distributivités), factorise, réduit des expressions algébriques simples."]],
        ["Factoriser", "r16", "", ["3:Il développe (par simple et double distributivités), factorise, réduit des expressions algébriques simples."]],
        ["Factoriser a² – b²", "s8", "", ["c0/132:Factorisation de a² - b²."]],
        ["Équations du premier degré", "l2", "", ["3:Il résout algébriquement différents types d’équations"]],
        ["Un produit égal à zéro", "p2", "", ["3:équation s’y ramenant (équations produits)"]],
        ["x² = a", "p1", "", ["c0/132:en particulier des équations du type x² = a."]],
        ["Mettre un problème en équation", "=3meq", "eqprob3|3 03-03", ["3:Il résout des problèmes s’y ramenant, qui peuvent être internes aux mathématiques ou en lien avec d’autres disciplines."]]
      ]],
      ["Données et probabilités", [
        ["Étendue, moyenne, médiane", "r10", "", ["4:Il calcule et interprète l’étendue d’une série présentée sous forme de données brutes, d’un tableau"]],
        ["Effectifs et fréquences", "c11", "", ["4:Il calcule des effectifs et des fréquences."]],
        ["L'histogramme", "=3his", "histo|3 05-03", ["4:Il lit, interprète et représente des données sous forme d’histogrammes pour des classes de même amplitude."]],
        ["Probabilités : une seule épreuve", "r9", "", ["4:À partir de dénombrements, il calcule des probabilités pour des expériences aléatoires simples à une ou deux épreuves."]],
        ["Probabilités : deux épreuves", "=3deu", "arbre|tab2|3 08D", ["4:À partir de dénombrements, il calcule des probabilités pour des expériences aléatoires simples à une ou deux épreuves."]],
        ["Fréquence et probabilité", "=3fre", "pBille|deuxep", ["4:Il fait le lien entre stabilisation des fréquences et probabilités."]]
      ]],
      ["Proportionnalité et fonctions", [
        ["Pourcentages et évolutions", "r14", "", ["5:Il utilise le lien entre pourcentage d’évolution et coefficient multiplicateur."]],
        ["La fonction linéaire", "=3lin", "lineaire|3 06-03", ["5:Il modélise une situation de proportionnalité à l’aide d’une fonction linéaire."]],
        ["Images et antécédents, par le calcul", "r12", "", ["5:Il utilise les notations et le vocabulaire fonctionnels.", "5:Il détermine, à partir de tous les modes de représentation, l’image d’un nombre.", "5:Il détermine de manière algébrique l’antécédent par une fonction, dans des cas se ramenant à la résolution d’une équation du premier degré."]],
        ["Images et antécédents, sur un graphique", "=3gra", "lirefon|3 06-02", ["5:Il passe d’un mode de représentation d’une fonction à un autre.", "5:Il détermine un antécédent à partir d‘une représentation graphique ou d’un tableau de valeurs d’une fonction."]],
        ["Tracer une fonction affine", "=3tra", "pAff|tracaff|3 06-04", ["5:Il représente graphiquement une fonction linéaire, une fonction affine.", "5:Il interprète les paramètres d’une fonction affine suivant l’allure de sa courbe représentative."]],
        ["Résoudre un problème avec une fonction", "=3mod", "fonc|3 06-01", ["5:Il modélise un phénomène continu par une fonction.", "5:Il résout des problèmes modélisés par des fonctions en utilisant un ou plusieurs modes de représentation."]]
      ]],
      ["Grandeurs et géométrie", [
        ["Thalès : triangles emboîtés", "r8", "", ["9:En appliquant le théorème de Thalès, il effectue des calculs de longueurs."]],
        ["Thalès : la figure « papillon »", "=3pap", "papil|rthal3|3 02-06", ["8:le théorème de Thalès et sa réciproque dans la configuration papillon"]],
        ["Les triangles semblables", "=3sem", "sembl|3 02-05", ["8:les triangles semblables : une définition et une propriété caractéristique", "7:Il résout des problèmes en utilisant la proportionnalité en géométrie dans le cadre de certaines configurations ou transformations", "5:Il résout des problèmes en utilisant la proportionnalité dans le cadre de la géométrie."]],
        ["Sinus, cosinus, tangente", "r7", "", ["8:les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente"]],
        ["La rotation", "=3rot", "rot|rotc|3 04-02", ["8:il transforme une figure par rotation et par homothétie et il comprend l’effet d’une rotation et d’une homothétie."]],
        ["L'homothétie", "=3hom", "homo|homoc|3 04-01", ["8:Il identifie des rotations et des homothéties dans des frises, des pavages et des rosaces.", "7:Il calcule des grandeurs géométriques (longueurs, aires et volumes) en utilisant les transformations (symétries, rotations, translations, homothétie)."]],
        ["Volume d'une boule, solides assemblés", "=3bou", "boule|3 09C", ["7:Il calcule le volume d’une boule.", "7:Il calcule les volumes d’assemblages de solides étudiés au cours du cycle."]],
        ["Couper un solide, le voir de dessus", "=3sec", "section|3 09A", ["8:Il construit et met en relation différentes représentations des solides étudiés au cours du cycle"]],
        ["Se repérer sur la Terre", "=3ter", "terre|3 09B", ["8:Il se repère sur une sphère (latitude, longitude)."]],
        ["Vitesse, débit, masse volumique", "=3gra2", "massev|debit|kmh", ["7:Il mène des calculs sur des grandeurs mesurables, notamment des grandeurs composées, et exprime les résultats dans les unités adaptées.", "7:Il résout des problèmes utilisant les conversions d’unités sur des grandeurs composées.", "7:Il vérifie la cohérence des résultats du point de vue des unités pour les calculs de grandeurs simples ou composées."], "s6"],
        ["Démontrer en géométrie", "=3dem", "3 04-03", ["8:Il mobilise les connaissances des figures, des configurations, de la rotation et de l’homothétie pour déterminer des grandeurs géométriques.", "8:Il mène des raisonnements en utilisant des propriétés des figures, des configurations, de la rotation et de l’homothétie."]]
      ]],
      ["Pensée informatique", [
        ["Programmer avec Scratch", "=3pgm", "scratch|scrbrev", ["10:Il réalise des activités d’algorithmique débranchée.", "10:Il met en ordre et/ou complète des blocs fournis par le professeur pour construire un programme simple sur un logiciel de programmation.", "10:Il écrit un script de déplacement ou de construction géométrique utilisant des instructions conditionnelles et/ou la boucle « Répéter … fois ».", "10:Il gère le déclenchement d'un script en réponse à un événement.", "10:Il écrit une séquence d’instructions (condition « si … alors » et boucle « répéter … fois »).", "10:Il intègre une variable dans un programme de déplacement, de construction géométrique ou de calcul.", "10:Il décompose un problème en sous-problèmes et traduit un sous-problème en créant un « bloc-personnalisé ».", "10:Il construit une figure en créant un motif et en le reproduisant à l’aide d’une boucle.", "10:Il utilise simultanément les boucles « Répéter … fois » et « Répéter jusqu’à … » ainsi que les instructions conditionnelles", "10:Il écrit plusieurs scripts fonctionnant en parallèle pour gérer des interactions et créer des jeux."]]
      ]]
    ] },
    seconde: { t: "c2", d: [
      ["Nombres et calculs", [
        ["Les ensembles de nombres", "=2ens", "ensnb|2 01-03", ["339:Ensemble ℝ des nombres réels, droite numérique.", "339:Ensemble ℚ des nombres rationnels.", "339:Lire l’abscisse d’un nombre réel sur une droite graduée et placer un nombre réel d’abscisse donnée."]],
        ["Multiples, nombres pairs et impairs", "=2par", "pairs", ["339:Modéliser et résoudre des problèmes mobilisant les notions de multiple, de diviseur, de nombre pair, de nombre impair."]],
        ["Fraction irréductible", "=2irr", "simplfr", ["339:Présenter les fractions sous forme irréductible."], "f2"],
        ["Encadrer et arrondir un nombre réel", "=2enc", "encr|arr", ["339:Donner un encadrement, d’amplitude donnée, d’un nombre réel par des décimaux.", "339:Dans le cadre de la résolution de problèmes, arrondir en donnant le nombre de chiffres significatifs adapté à la situation étudiée."], "d3"],
        ["Intervalles et valeur absolue", "s5", "", ["339:Représenter un intervalle de la droite numérique. Déterminer si un nombre réel appartient à un intervalle donné.", "339:Notation en valeur absolue"]],
        ["Puissances", "s1", "", ["337:Effectuer des opérations sur les puissances."]],
        ["Racines carrées", "s2", "", ["340:Effectuer des calculs numériques ou littéraux mettant en jeu des puissances, des racines carrées, des écritures fractionnaires."]],
        ["Fractions", "s3", "", ["337:Effectuer des opérations et des comparaisons entre des fractions simples."]],
        ["Convertir des unités", "=2con", "convvol|kmh", ["337:Effectuer des conversions d’unités : longueurs, aires, volumes, contenances, durées, vitesses, masses."], "s6"]
      ]],
      ["Algèbre", [
        ["Développer", "s7", "", ["337:Développer, factoriser, réduire une expression algébrique simple"]],
        ["Factoriser", "s8", "", ["337:Développer, factoriser, réduire une expression algébrique simple", "~340:Choisir la forme la plus adaptée (factorisée, développée réduite) d’une expression en vue de la résolution d’un problème."]],
        ["Isoler une variable", "s9", "", ["337:Isoler une variable dans une égalité qui en comporte plusieurs, sur des exemples internes aux mathématiques ou issus des autres disciplines.", "340:Sur des cas simples de relations entre variables"]],
        ["Équations du premier degré", "l2", "", ["340:Donner l’ensemble des solutions d’une équation du premier degré du type"]],
        ["Un produit égal à zéro", "p2", "", ["340:(équation produit nul)"]],
        ["x² = a", "p1", "", ["340:d’une équation du type"]],
        ["Une équation avec un quotient", "=2quo", "eqquo", ["340:en lien avec l’ensemble de définition d’une expression."]],
        ["Inéquations du premier degré", "s10", "", ["340:d’une inéquation du premier degré"]],
        ["Comparer, calculer avec des inégalités", "=2ine", "inegop", ["339:Somme d’inégalités. Produit d’une inégalité par un réel positif, négatif, en liaison avec le sens de variation d’une fonction affine.", "340:Comparer deux quantités en utilisant leur différence, ou leur rapport (ratio) dans le cas de quantités positives.", "340:Modéliser un problème par une inéquation."]],
        ["Le tableau de signes", "=2sig", "signes", ["342:Tableau de signes pour une fonction produit ou quotient.", "342:à l’aide d’un tableau de signes, lorsque ƒ est un produit ou un quotient."]]
      ]],
      ["Géométrie", [
        ["Les vecteurs : égalité et somme", "=2vec", "pVec|vecadd", ["341:Égalité de deux vecteurs.", "341:Représenter la somme de deux vecteurs à partir de représentants de même origine.", "341:Représenter un vecteur dont on connait les coordonnées. Lire les coordonnées d’un vecteur."]],
        ["Coordonnées, longueur, milieu", "s11", "", ["341:Calculer la distance entre deux points. Calculer les coordonnées du milieu d’un segment.", "341:Déterminant de deux vecteurs dans une base orthonormée, critère de colinéarité."]],
        ["Vecteurs : alignement, parallèles", "=2col", "colin|coordv", ["341:Calculer les coordonnées d’une somme de vecteurs, d’un produit d’un vecteur par un nombre réel.", "341:Caractériser alignement et parallélisme par la colinéarité de vecteurs."]],
        ["Équation d'une droite, systèmes", "s12", "", ["341:Déterminer une équation de droite à partir de deux points, un point et un vecteur directeur ou un point et la pente.", "341:Déterminer le point d’intersection de deux droites sécantes données par leur équation réduite."]],
        ["Tracer une droite, équation cartésienne", "=2dro", "pPente|cartes|tracdr", ["341:Déterminer la pente ou un vecteur directeur d’une droite donnée par une équation ou une représentation graphique.", "341:Tracer une droite connaissant son équation cartésienne ou réduite.", "341:Établir que trois points sont alignés ou non.", "341:Déterminer si deux droites sont parallèles ou sécantes."]],
        ["Problèmes de géométrie", "=2geo", "coursvec", ["341:Résoudre des problèmes en utilisant la représentation la plus adaptée des vecteurs.", "341:Résoudre des problèmes avec des méthodes diverses (méthodes vectorielles, repérées ou non, méthodes géométriques)."]]
      ]],
      ["Fonctions", [
        ["Calculer une image", "s13", "", ["342:d’une courbe : appartenance, calcul de coordonnées."]],
        ["Lire une courbe : images, antécédents", "=2lir", "lirefon", ["338:Déterminer graphiquement des images et des antécédents."]],
        ["L'ensemble de définition", "=2def", "ensdef", ["342:Recherche de domaine d’étude (ensemble de définition)."]],
        ["Les fonctions de référence", "=2ref", "pCarre|fref", ["342:Fonctions valeur absolue, carré, inverse : définitions et courbes représentatives.", "343:Fonctions valeur absolue, carré : signe et variations.", "343:Pour deux nombres a et b donnés et une fonction de référence"]],
        ["Résoudre sur un graphique", "=2res", "fgk", ["342:en choisissant une méthode adaptée : graphique, algébrique, logicielle.", "343:Pour les fonctions affines, valeur absolue, carré, inverse, racine carrée et cube, résoudre graphiquement ou algébriquement une équation ou une inéquation", "343:Résoudre, graphiquement ou à l’aide d’un outil numérique, une équation ou inéquation du type"]],
        ["Variations, maximum, minimum", "=2var", "varia", ["343:Relier représentation graphique et tableau de variations.", "343:Déterminer graphiquement les extrémums d’une fonction sur un intervalle.", "343:Exploiter un logiciel de géométrie dynamique ou de calcul formel, la calculatrice ou Python pour décrire les variations d’une fonction donnée par une formule."]],
        ["La fonction affine : sens et signe", "=2aff", "pAff|affsig", ["343:Pour une fonction affine, relier sens de variation, signe de la fonction et droite représentative."]],
        ["Modéliser, trouver le meilleur choix", "=2mod", "fonc", ["342:Modéliser par des fonctions des situations issues des mathématiques, des autres disciplines ou de la vie courante ou citoyenne.", "343:Traiter de problèmes d’optimisation."]]
      ]],
      ["Statistiques et probabilités", [
        ["Proportions et pourcentages", "r14", "", ["338:Calculer, appliquer, exprimer une proportion sous différentes formes (décimale, fractionnaire, pourcentage).", "338:Utiliser une proportion pour calculer une partie connaissant le tout, ou le tout connaissant une partie.", "344:Exploiter la relation entre effectifs, proportions et pourcentages."]],
        ["Un pourcentage de pourcentage", "=2pct", "pct3", ["344:Traiter des situations simples mettant en jeu des pourcentages de pourcentages."]],
        ["Évolutions successives et réciproques", "s4", "", ["344:Exploiter la relation entre deux valeurs successives et leur taux d’évolution.", "344:Calculer le taux d’évolution global à partir des taux d’évolution successifs. Calculer un taux d’évolution réciproque."]],
        ["Moyenne avec des coefficients, classes", "=2moy", "moypond", ["344:Pour une série statistique regroupée en classes", "344:Linéarité de la moyenne.", "344:Influence sur la moyenne, la médiane de l’ajout ou de la suppression d’une valeur dans la série.", "344:Calcul de la moyenne à partir de la moyenne et des effectifs de chaque classe (moyenne pondérée)", "344:Détermination de la classe médiane à partir des effectifs des classes"]],
        ["Quartiles et écart type", "=2dis", "interq|ectype", ["338:Comparer des distributions à l’aide de boites à moustaches.", "344:Indicateurs de dispersion : écart type.", "344:Décrire les différences entre deux séries statistiques"]],
        ["Le tableau croisé", "=2tab", "croise", ["344:Calculer des fréquences conditionnelles et des fréquences marginales.", "344:Compléter un tableau croisé par des raisonnements sur les effectifs ou en utilisant des fréquences conditionnelles."]],
        ["Probabilités : les bases", "r9", "", ["338:Savoir qu’une probabilité est un nombre entre 0 et 1.", "338:Savoir calculer la probabilité de l’évènement contraire.", "338:Calculer la probabilité d’un évènement comme somme des probabilités des issues qui le composent."]],
        ["Probabilité conditionnelle, arbre", "=2arb", "arbre2|condtab", ["345:Construire un arbre pondéré ou un tableau en lien avec une situation donnée.", "345:Calculer des probabilités conditionnelles lorsque les évènements sont présentés sous forme de tableau croisé d’effectifs", "345:Interpréter les pondérations de chaque branche d’un arbre en termes de probabilités, et notamment de probabilités conditionnelles.", "345:Faire le lien entre la définition des probabilités conditionnelles et la multiplication des probabilités des branches du chemin correspondant.", "345:Distinguer en situation"]],
        ["Répéter beaucoup de fois", "=2rep", "pBille", ["345:Observer la loi des grands nombres à l’aide d’une simulation sur Python ou tableur."]]
      ]],
      ["Logique et Python", [
        ["« Et », « ou », « si… alors »", "=2log", "", ["336:lire et écrire des propositions contenant les connecteurs « et », « ou »", "336:mobiliser un contre-exemple pour montrer qu’une proposition est fausse", "336:formuler une implication, une équivalence logique, et à les mobiliser dans un raisonnement simple", "336:formuler la réciproque d’une implication, la contraposée", "336:formuler la négation de propositions simples (sans implication ni quantificateurs)"]],
        ["Python : variables, conditions, boucles", "=2pya", "py1|py3|py4", ["337:Choisir ou déterminer le type d’une variable (entier, flottant ou chaine de caractères).", "337:Concevoir et écrire une instruction d’affectation, une séquence d’instructions, une instruction conditionnelle.", "337:Écrire une formule permettant un calcul combinant des variables.", "337:Programmer, dans des cas simples, une boucle bornée, une boucle non bornée.", "337:Dans des cas plus complexes : lire, comprendre, modifier ou compléter un algorithme ou un programme."]],
        ["Python : écrire une fonction", "=2pyb", "py2", ["337:Écrire des fonctions simples ; lire, comprendre, modifier, compléter des fonctions plus complexes. Appeler une fonction.", "337:Lire et comprendre une fonction renvoyant une moyenne, un écart type.", "337:Écrire des fonctions renvoyant le résultat numérique d’une expérience aléatoire, d’une répétition d’expériences aléatoires indépendantes."]]
      ]]
    ] }
  };
  /* ---- la carte : la bande d'une notion, puis ce qu'il faut savoir avant, le plus important d'abord ----
     Chapitres du site (a1, c4…) ou autres notions (6dro…). Établi d'après l'ordre des programmes, pas encore relu par un enseignant.
     Bandes : es espace et repérage, tr symétries et vecteurs, fi figures, me grandeurs et mesures, al programmer et raisonner ; les autres sont les compétences du site. */
  var CARTE = {
    "6gra": "nb", "6dro": "nb a1", "6enc": "nb a13", "6zer": "nb a3", "6quo": "fr a5", "6sch": "eq a2 a5", "6mot": "li",
    "6lon": "me a3", "6com": "me a10", "6cva": "me 6lon a10", "6vol": "me 6cub", "6dis": "fi", "6cer": "fi 6dis", "6med": "fi 6dis", "6ang": "fi", "6bis": "fi 6ang",
    "6tri": "fi 6cer 6ang", "6cir": "fi 6med 6tri", "6sym": "tr 6med", "6cub": "es", "6don": "do", "6has": "do a12", "6pro": "pr a5", "6ech": "pr a9 6lon", "6alg": "al",
    "5exp": "nb c1", "5dis": "nb c1", "5mul": "nb a5", "5rel": "nb 6dro", "5for": "li 6mot c1", "5tes": "eq 5for", "5rep": "es 5rel", "5sol": "es 6cub", "5cyl": "me c10",
    "5con": "me 6vol 6cva", "5sym": "tr 6sym", "5ang": "fi 6ang 5sym", "5tri": "fi 6tri", "5dro": "fi 6med 5tri", "5par": "fi 5sym", "5dia": "do 6don", "5has": "do 6has c12",
    "5pro": "pr 6pro", "5fon": "fo 5rep 5for", "5pgm": "al 6alg",
    "4pre": "nb r3", "4pui": "nb c5", "4rac": "nb c5", "4sim": "fr c4 c3", "4div": "nb 5mul c3", "4prg": "li r4", "4meq": "eq 5for l1", "4dia": "do 5dia 6ang c8", "4gra": "pr 5rep c8",
    "4fon": "fo 5fon", "4rpy": "fi r5", "4rth": "fi r8", "4ega": "fi 5tri", "4tra": "tr 5par", "4agr": "tr c8", "4vol": "me 5cyl", "4pat": "es 5sol", "4esp": "es 5rep 5sol",
    "4con": "me r11 a11", "4dem": "fi 5par 5dro", "4pgm": "al 5pgm",
    "3rac": "nb 4rac r5", "3irr": "fr 4sim r6", "3div": "nb 4div r6", "3meq": "eq 4meq l2", "3his": "do 5dia", "3deu": "do r9", "3fre": "do 5has r9", "3lin": "fo 4gra 4fon", "3gra": "fo 4fon",
    "3tra": "fo r12", "3mod": "fo r12 3gra", "3pap": "fi r8", "3sem": "fi 4ega 4agr", "3rot": "tr 5sym 6ang", "3hom": "tr 4agr r8", "3bou": "me 4vol c5", "3sec": "es 4pat", "3ter": "es 4esp 6ang",
    "3gra2": "me 4con 5con", "3dem": "fi 4dem 4rpy 4rth", "3pgm": "al 4pgm",
    "2ens": "nb 3irr 4rac", "2par": "nb 5mul s7", "2irr": "fr 3irr", "2enc": "nb 6enc 2ens", "2con": "me 3gra2 r3", "2quo": "eq p2", "2ine": "eq s10", "2sig": "eq s10 p2", "2vec": "tr 4tra",
    "2col": "tr 2vec s11", "2dro": "fo s12 2col", "2geo": "fi 3dem s11", "2lir": "fo 3gra", "2def": "fo s13 s5", "2ref": "fo s13 2lir", "2res": "fo 2lir s5", "2var": "fo 2lir s5",
    "2aff": "fo 3tra 2sig", "2mod": "fo 3mod 2var", "2pct": "pr r14", "2moy": "do r10", "2dis": "do r10", "2tab": "do c11 r14", "2arb": "do 2tab 3deu", "2rep": "do 3fre",
    "2log": "al 3dem", "2pya": "al 3pgm", "2pyb": "al 2pya s13"
  };
  /* des notions qui aident un chapitre du site : montrées sur la carte, jamais imposées par la séance du jour */
  var AIDE = { a4: "6zer", a6: "6quo", a9: "6pro", a10: "6cer", c9: "6ang", c2: "5rel", c13: "5rel", c3: "5mul", c6: "5for 5dis", c7: "5tes 6sch", c8: "5pro", c10: "6vol", c11: "5dia",
    r3: "6gra", r5: "4rac", r8: "4agr", r11: "6ech", r12: "3lin", s1: "4pui", s2: "4rac", s11: "5rep", s12: "3tra" };

  /* mise en forme : une notion = { n nom, c [chapitres], id, pb, r [ressources], f feuille, o [[texte, page, phrase, entraînée ici]] } */
  var K, out = {};
  for (K in AN) (function (cl) {
    var A = AN[cl];
    out[cl] = A.d.map(function (D) {
      return { nom: D[0], l: D[1].map(function (x) {
        var ext = x[1].charAt(0) === "=", pb = x[1] === "+";
        return { n: x[0], id: ext ? x[1].slice(1) : "", pb: pb, c: ext || pb ? [] : x[1].split(" "),
          r: (x[2] ? x[2].split("|") : []).map(res), rk: x[2] ? x[2].split("|") : [], f: x[4] || "",
          o: x[3].map(function (s) { var pas = s.charAt(0) === "~", m = /^(?:(c\d)\/)?(\d+):([\s\S]+)$/.exec(pas ? s.slice(1) : s); return [m[1] || A.t, +m[2], m[3], !pas]; }) };
      }) };
    });
  })(K);
  var voir = {};
  for (K in VOIR) voir[K] = VOIR[K].split(" ").map(res);
  /* les notions que le site n'entraîne pas, par identifiant, pour la carte : cl classe, ci son rang, b bande, av à savoir avant */
  var notions = {}, aide = {}, rang = 0;
  for (K in out) (function (cl, ci) {
    out[cl].forEach(function (d) { d.l.forEach(function (x) { if (x.id && CARTE[x.id]) { var m = CARTE[x.id].split(" "); x.cl = cl; x.ci = ci; x.b = m[0]; x.av = m.slice(1); notions[x.id] = x; } }); });
  })(K, rang++);
  for (K in AIDE) aide[K] = AIDE[K].split(" ");
  window.Programme = { an: out, notions: notions, aide: aide, voir: voir, voirK: VOIR, res: res, cles: Object.keys(LUMNI).concat(Object.keys(TUBE), Object.keys(PHET), Object.keys(WEB)) };
})();
