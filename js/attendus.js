/* Ce que demande le programme, chapitre par chapitre. Phrases recopiées mot pour mot des textes officiels en vigueur en 2026-2027 ;
   […] : passage coupé. En 4e et en 3e, l'ancien programme s'applique encore : la réforme du collège arrive en 4e en 2027 et en 3e en 2028.
   Vérifier que chaque phrase est bien dans son texte, à la bonne page : node tests/attendus.js --textes (Internet et poppler). */
(function () {
  /* texte : [nom, adresse du PDF] */
  var T = {
    c6: ["Programme de 6e (2025)", "https://www.education.gouv.fr/sites/default/files/programme-de-math-matiques-pour-le-cycle-3-439827.pdf"],
    c5: ["Programme de 5e (2026)", "https://www.education.gouv.fr/sites/default/files/document/Annexe%202%20%E2%80%93%20Programme%20de%20math%C3%A9matiques%20pour%20le%20cycle%204-480716.pdf"],
    c4: ["Attendus de fin de 4e (2019)", "https://eduscol.education.fr/document/14056/download"],
    c3: ["Attendus de fin de 3e (2019)", "https://eduscol.education.fr/document/14068/download"],
    c0: ["Programme du cycle 4 (2020)", "https://eduscol.education.fr/document/621/download"],
    c2: ["Programme de 2nde (2026)", "https://www.education.gouv.fr/sites/default/files/document/boenjs_14_ok.pdf-515480.pdf"]
  };
  /* chapitre : [[texte, page du PDF, phrase], …] */
  var C = {
    a1: [["c6", 14, "Associer et utiliser différentes écritures d’un nombre décimal : écriture à virgule, fraction, nombre mixte, pourcentage"], ["c6", 14, "Donner la valeur arrondie à l’unité, au dixième ou au centième, d’un nombre décimal"]],
    a2: [["c6", 14, "Additionner et soustraire des nombres décimaux"]],
    a3: [["c6", 13, "Il applique de manière automatique la procédure de division d’un nombre décimal par 1, par 10, par 100 ou par 1 000."], ["c6", 14, "Multiplier un nombre entier ou un nombre décimal par 0,1, par 0,01, et par 0,001"]],
    a4: [["c6", 14, "Calculer le produit de deux nombres décimaux"]],
    a5: [["c6", 14, "Diviser un nombre décimal par un nombre entier non nul inférieur à 10"], ["c6", 14, "Effectuer la division euclidienne d’un nombre entier par un nombre entier inférieur à 100"]],
    a13: [["c6", 14, "Comparer deux nombres décimaux"], ["c6", 16, "Comparer et encadrer des fractions"]],
    a6: [["c6", 16, "Établir des égalités de fractions"], ["c6", 16, "Additionner et soustraire des fractions"]],
    a7: [["c6", 15, "Utiliser une multiplication pour appliquer une fraction à un nombre entier"]],
    a8: [["c6", 16, "Calculer une proportion (rapport entre une partie et le tout) et l’exprimer sous forme de pourcentage dans des cas simples"], ["c6", 16, "Appliquer un pourcentage à une grandeur ou à un nombre"]],
    a9: [["c6", 27, "Résoudre un problème de proportionnalité en choisissant une procédure adaptée […] retour à l’unité"]],
    a10: [["c6", 19, "L’élève sait calculer le périmètre d’un carré et d’un rectangle."], ["c6", 19, "Calculer l’aire d’un carré ou d’un rectangle"]],
    a11: [["c6", 20, "Convertir des durées"], ["c6", 20, "Effectuer des calculs sur des horaires et des durées"]],
    a12: [["c6", 26, "Calculer des probabilités dans des situations simples d’équiprobabilité"]],
    c9: [["c6", 23, "Connaître la valeur de la somme des mesures des angles d’un triangle"], ["c6", 23, "Connaître et utiliser les propriétés angulaires des triangles particuliers : triangle rectangle, triangle isocèle, triangle équilatéral"]],
    c1: [["c5", 7, "Connaitre et utiliser les priorités opératoires."]],
    c2: [["c5", 8, "Additionner deux nombres décimaux relatifs."], ["c5", 8, "Soustraire deux nombres décimaux relatifs."]],
    c13: [["c5", 8, "Comparer et ranger dans l’ordre croissant et décroissant des nombres décimaux relatifs."], ["c5", 8, "Comparer des fractions."]],
    c14: [["c5", 7, "Diviser par un nombre décimal."]],
    c5: [["c5", 8, "Découvrir la notion de puissance d’un nombre et sa notation dans le cas du carré et du cube."], ["c5", 8, "Connaitre les carrés des entiers de 0 à 12."]],
    c3: [["c4", 3, "Il décompose un nombre entier en produit de facteurs premiers."]],
    c4: [["c5", 8, "Additionner et soustraire des fractions de dénominateurs quelconques."]],
    c8: [["c5", 18, "Identifier des situations de proportionnalité dans des contextes concrets (prix, recettes, distances, échelles)."], ["c5", 18, "Calculer, appliquer des proportions, des pourcentages."]],
    c11: [["c5", 16, "Calculer et interpréter la moyenne simple d’une série de données."], ["c5", 16, "Calculer des effectifs et des fréquences (exprimées sous forme décimale, fractionnaire ou de pourcentage)."]],
    c12: [["c5", 17, "Attribuer des probabilités dans des cas simples (équiprobabilité)."]],
    c6: [["c5", 9, "Exploiter les relations k(a + b) = ka + kb ou k(a – b) = ka – kb pour factoriser, ou développer une expression littérale."]],
    c7: [["c5", 9, "Résoudre des équations du type ax = c ou x + b = c par des méthodes arithmétiques s'appuyant sur les opérations inverses."]],
    c10: [["c5", 13, "Savoir calculer l’aire d’un parallélogramme et de figures complexes."], ["c5", 12, "Calculer le volume du cube, du pavé droit, du prisme droit."]],
    r1: [["c4", 3, "Il effectue avec des nombres décimaux relatifs, des produits et des quotients."]],
    r2: [["c0", 132, "Calculer avec des nombres relatifs, des fractions, des nombres décimaux."]],
    s3: [["c4", 3, "Il calcule avec les nombres rationnels : addition, soustraction, multiplication, division."]],
    r3: [["c4", 2, "Il utilise les puissances de 10 d’exposants positifs ou négatifs."], ["c4", 2, "Il associe, dans le cas des nombres décimaux, écriture décimale, écriture fractionnaire et notation scientifique."]],
    r4: [["c4", 4, "Il utilise la propriété de distributivité simple pour développer un produit, factoriser une somme ou réduire une expression littérale."]],
    l1: [["c4", 4, "Il résout algébriquement une équation du premier degré."]],
    r11: [["c4", 6, "Il calcule une quatrième proportionnelle par la procédure de son choix."], ["c4", 6, "Il utilise une formule liant deux grandeurs dans une situation de proportionnalité."]],
    r13: [["c0", 134, "Résoudre des problèmes utilisant la proportionnalité (pourcentages, échelles, agrandissement réduction)."]],
    r15: [["c4", 5, "Il calcule et interprète la médiane d’une série de données de petit effectif total."]],
    r9: [["c4", 5, "Il calcule des probabilités."], ["c4", 5, "Il reconnaît des événements contraires et s’en sert pour calculer des probabilités."]],
    r5: [["c4", 10, "Il sait calculer une longueur d’un côté d’un triangle rectangle à partir de la connaissance des longueurs des deux autres côtés."]],
    r8: [["c4", 6, "Dans le cadre d’un agrandissement-réduction ou dans une configuration de Thalès, il sait calculer une longueur manquante en utilisant la proportionnalité."]],
    r17: [["c4", 10, "Dans un triangle rectangle, il utilise le cosinus pour déterminer la mesure d’un angle."]],
    r6: [["c3", 2, "Il décompose un nombre entier en produit de facteurs premiers (à la main, à l’aide d’un tableur ou d’un logiciel de programmation)."]],
    s7: [["c3", 3, "Il développe (par simple et double distributivités), factorise, réduit des expressions algébriques simples."]],
    r16: [["c3", 3, "Il développe (par simple et double distributivités), factorise, réduit des expressions algébriques simples."]],
    l2: [["c3", 3, "Il résout algébriquement différents types d’équations : […] équation du premier degré"]],
    p2: [["c0", 132, "Résoudre algébriquement des équations du premier degré ou s’y ramenant (équations produits)"]],
    r12: [["c3", 5, "Il détermine, à partir de tous les modes de représentation, l’image d’un nombre."], ["c3", 5, "Il détermine de manière algébrique l’antécédent par une fonction, dans des cas se ramenant à la résolution d’une équation du premier degré."]],
    r14: [["c3", 5, "Il utilise le lien entre pourcentage d’évolution et coefficient multiplicateur."]],
    r10: [["c3", 4, "Il calcule et interprète l’étendue d’une série présentée sous forme de données brutes, d’un tableau"]],
    r7: [["c3", 8, "les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente"]],
    s5: [["c2", 339, "Intervalles de ℝ. Représentation graphique, notations du type [a, +∞[, ] –∞, a], [a, b], etc."], ["c2", 339, "Inéquation du type |x – a| ≤ r. Représentation graphique des solutions, intervalle [a – r, a + r]."]],
    s1: [["c2", 337, "Effectuer des opérations sur les puissances."]],
    s2: [["c2", 340, "Effectuer des calculs numériques ou littéraux mettant en jeu des puissances, des racines carrées, des écritures fractionnaires."]],
    s8: [["c2", 337, "Développer, factoriser, réduire une expression algébrique simple : […] (a + b)², (a – b)², (a + b)(a – b)"]],
    s9: [["c2", 337, "Isoler une variable dans une égalité qui en comporte plusieurs, sur des exemples internes aux mathématiques ou issus des autres disciplines."]],
    p1: [["c2", 340, "Donner l’ensemble des solutions […] d’une équation du type x² = a."]],
    s10: [["c2", 340, "Donner l’ensemble des solutions […] d’une inéquation du premier degré"]],
    s13: [["c3", 5, "Il détermine, à partir de tous les modes de représentation, l’image d’un nombre."]],
    s12: [["c2", 341, "Déterminer une équation de droite à partir de deux points, un point et un vecteur directeur ou un point et la pente."], ["c2", 341, "Déterminer le point d’intersection de deux droites sécantes données par leur équation réduite."]],
    s11: [["c2", 341, "Calculer la distance entre deux points. Calculer les coordonnées du milieu d’un segment."], ["c2", 341, "Déterminant de deux vecteurs dans une base orthonormée, critère de colinéarité."]],
    s4: [["c2", 344, "Calculer le taux d’évolution global à partir des taux d’évolution successifs. Calculer un taux d’évolution réciproque."]]
  };
  /* correspondances en partie seulement : à relire par des enseignants */
  var N = {
    c3: "En 5e, cette année, les nombres premiers sont un prolongement possible, pas un attendu.",
    c8: "Le partage selon un ratio n'est pas dans la liste de 5e.",
    r2: "Les priorités ne sont pas nommées dans les textes de 4e.",
    r12: "Trouver l'expression à partir de deux images n'y est pas écrit tel quel.",
    s13: "En 2nde, calculer une image est considéré comme déjà su."
  };
  window.Attendus = { textes: T, ch: C, notes: N };
})();
