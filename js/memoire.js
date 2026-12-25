/* Fiches de calcul : quand revoir, et dans quel ordre ?

   FSRS-6, avec les paramètres par défaut de ts-fsrs 5.4.2 (github.com/open-spaced-repetition/ts-fsrs). Pour chaque chapitre
   ou chaque produit des tables, on garde { S : stabilité en jours, D : difficulté de 1 à 10, j : jour du dernier passage }.
   La stabilité est le nombre de jours au bout desquels il reste 90 % de chances de s'en souvenir.
   Ces paramètres viennent de cartes mémoire, pas d'exercices de maths : ils conviennent aux tables, et servent de repère pour
   les chapitres. tests/memoire.js compare ce fichier à la bibliothèque d'origine. Aucune dépendance. */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.Memoire = fabrique();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";

const W = [.212, 1.2931, 2.3065, 8.2956, 6.4133, .8334, 3.0194, .001, 1.8722, .1666, .796, 1.4835, .0614, .2629, 1.6483, .6014, 1.8729, .5425, .0912, .0658, .1542];
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const FACT = Math.pow(.9, -1 / W[20]) - 1;
const D0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;

/* probabilité de s'en souvenir le jour j */
const rappel = (e, j) => Math.pow(1 + FACT * Math.max(0, j - e.j) / e.S, -W[20]);

/* nouvel état après un passage le jour j ; note : 1 raté, 2 difficile, 3 réussi, 4 facile */
function passe(e, note, j) {
  if (!e || !(e.S > 0)) return { S: Math.max(W[note - 1], .1), D: borne(D0(note), 1, 10), j };
  const t = Math.max(0, j - e.j), R = rappel(e, j), D1 = e.D - W[6] * (note - 3) * (10 - e.D) / 9;
  let S;
  if (t === 0) { const k = Math.exp(W[17] * (note - 3 + W[18])) * Math.pow(e.S, -W[19]); S = e.S * (note >= 2 ? Math.max(k, 1) : k); }
  else if (note === 1) S = Math.min(W[11] * Math.pow(e.D, -W[12]) * (Math.pow(e.S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)), e.S / Math.exp(W[17] * W[18]));
  else S = e.S * (1 + Math.exp(W[8]) * (11 - e.D) * Math.pow(e.S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (note === 2 ? W[15] : 1) * (note === 4 ? W[16] : 1));
  return { S: borne(S, .001, 36500), D: borne(W[7] * D0(4) + (1 - W[7]) * D1, 1, 10), j };
}

/* à revoir dès que le souvenir risque de passer sous 90 %, et au plus tard après « max » jours */
const aRevoir = (e, j, max) => !!e && e.S > 0 && j > e.j && (rappel(e, j) < .9 || j - e.j >= (max || Infinity));
/* premier jour où il faudra revoir */
const rendezVous = (e, max) => e.j + Math.min(max || Infinity, Math.max(1, Math.floor(e.S) + 1));
/* parmi { clé: état }, les clés à revoir, la plus menacée d'abord */
const menaces = (T, j, max) => Object.keys(T).filter(k => aRevoir(T[k], j, max)).sort((a, b) => rappel(T[a], j) - rappel(T[b], j));

/* ---------- tables de multiplication : les 36 produits de 2 × 2 à 9 × 9 ---------- */
/* du plus simple au plus difficile : tables de 2 et 5, carrés, puis 3, 4, 9, 6, 7, 8 */
const PRODUITS = (() => {
  const L = [], vu = {}, ajoute = (a, b) => { const k = Math.min(a, b) + "x" + Math.max(a, b); if (!vu[k]) { vu[k] = 1; L.push(k); } };
  for (const t of [2, 5]) for (let b = 2; b <= 9; b++) ajoute(t, b);
  ajoute(3, 3); ajoute(4, 4); ajoute(3, 4); ajoute(6, 6);
  for (const t of [3, 4, 9, 6, 7, 8]) for (let b = 2; b <= 9; b++) ajoute(t, b);
  return L;
})();
const facteurs = k => k.split("x").map(Number);
/* un moyen de retrouver le produit, à partir de produits plus simples */
function astuce(k) {
  const [a, b] = facteurs(k), p = a * b;
  if (a === 2) return ["Le double de " + b + ".", b + " + " + b + " = " + p];
  if (a === b && a !== 3) return ["C'est un carré : on l'apprend par cœur.", a + " × " + (a - 1) + " = " + a * (a - 1) + ", et encore " + a + " : " + p];
  if (b === 9 && a !== 5) return ["9 fois, c'est 10 fois moins 1 fois.", 10 * a + " – " + a + " = " + p];
  if (a === 5 || b === 5) { const n = a === 5 ? b : a; return ["5 fois, c'est la moitié de 10 fois.", 10 * n + " ÷ 2 = " + p]; }
  if (a === 3) return ["3 fois, c'est le double, plus 1 fois.", 2 * b + " + " + b + " = " + p];
  if (a === 4) return ["4 fois, c'est le double du double.", "2 × " + b + " = " + 2 * b + ", puis 2 × " + 2 * b + " = " + p];
  if (b === 6 || a === 6) { const n = a === 6 ? b : a; return ["6 fois, c'est 5 fois, plus 1 fois.", 5 * n + " + " + n + " = " + p]; }
  return ["8 fois, c'est le double de 4 fois.", "4 × " + a + " = " + 4 * a + ", puis 2 × " + 4 * a + " = " + p]; /* 7 × 8 */
}
/* note d'une réponse : lente mais juste compte moins que sue par cœur ; ms : temps avant la première touche */
const noteTable = (juste, ms) => (!juste ? 1 : ms > 7000 ? 2 : ms > 2500 ? 3 : 4);
/* où en est un produit : 0 jamais vu, 1 en cours, 2 su (tiendra au moins une semaine), 3 bien ancré (au moins trois semaines) */
const etatProduit = e => (!e ? 0 : e.S < 7 ? 1 : e.S < 21 ? 2 : 3);
/* une séance de tables : ce qui risque d'être oublié, puis quelques produits nouveaux */
function seanceTables(T, j, n, nouveaux) {
  const du = menaces(T, j).slice(0, n), neuf = PRODUITS.filter(k => !T[k]).slice(0, Math.min(nouveaux, n - du.length)), L = du.concat(neuf);
  if (L.length < n) L.push(...Object.keys(T).filter(k => !L.includes(k) && T[k].j < j).sort((a, b) => T[a].S - T[b].S).slice(0, n - L.length));
  return L;
}

return { passe, rappel, aRevoir, rendezVous, menaces, PRODUITS, facteurs, astuce, noteTable, etatProduit, seanceTables };
});
