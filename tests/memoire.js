/* js/memoire.js comparé à la bibliothèque ts-fsrs 5.4.2 (FSRS-6, réglages par défaut).
   Chaque ligne est une suite de passages [jours écoulés, note, stabilité, difficulté], calculés avec next_state de ts-fsrs.
   Contrôle aussi les 36 produits des tables et leurs astuces. Lancer : node tests/memoire.js */
const M = require("../js/memoire.js"), assert = require("assert");
const REF = [
  [[0,3,2.3065,2.118104],[25,3,35.33089,2.111214],[3,4,56.031616,1],[19,3,121.351546,1],[24,2,167.625202,4.010609]],
  [[0,3,2.3065,2.118104],[2,3,10.964332,2.111214],[10,2,30.790889,4.748285],[5,3,43.583226,4.738765],[24,3,93.348038,4.729254]],
  [[0,4,8.2956,1],[13,4,88.040019,1],[2,2,92.452974,4.010609],[3,4,106.675698,1.994462],[13,3,146.350603,1.987696]],
  [[0,3,2.3065,2.118104],[8,4,40.629181,1],[0,4,57.553062,1],[29,1,3.136909,7.02699],[9,3,13.855532,7.015191]],
  [[0,3,2.3065,2.118104],[2,1,0.60758,7.394503],[43,2,4.950454,8.255578],[11,2,10.601116,8.8272],[21,1,1.511868,9.599737]],
  [[0,4,8.2956,1],[13,2,33.902036,4.010609],[1,4,39.513564,1.994462],[5,3,57.480216,1.987696],[24,2,100.672195,4.666288]],
  [[0,4,8.2956,1],[26,3,71.860945,1],[9,3,104.385749,1],[0,3,104.385749,1],[3,2,110.800858,4.010609]],
  [[0,1,0.212,6.4133],[19,3,4.208424,6.402115],[24,1,1.089823,8.802628],[40,4,12.725067,8.387751],[19,3,28.126757,8.374591]],
  [[0,1,0.212,6.4133],[45,3,4.823629,6.402115],[1,3,7.3359,6.390941],[23,3,33.785011,6.379779],[20,4,92.726735,5.155298]],
  [[0,3,2.3065,2.118104],[13,1,0.791789,7.394503],[9,2,4.153604,8.255578],[2,3,6.910447,8.242551],[4,3,11.826134,8.229536]],
  [[0,4,8.2956,1],[0,4,13.046065,1],[33,2,62.733392,4.010609],[0,3,62.733392,4.001827],[5,2,70.679549,6.003361]],
  [[0,4,8.2956,1],[5,1,1.325048,7.02699],[41,3,14.005891,7.015191],[3,4,24.218415,6.003035],[16,1,2.006423,8.671453]],
  [[0,2,1.2931,5.112171],[0,3,1.3359,5.102287],[7,2,7.63089,6.733898],[9,3,21.66556,6.722393],[25,3,54.742245,6.710899]],
  [[0,2,1.2931,5.112171],[11,2,8.7413,6.74046],[25,2,24.949495,7.821394],[1,1,1.787494,9.269135],[7,4,8.198923,9.010143]]
];
let n = 0, ecart = 0;
for (const suite of REF) { let e = null, j = 100; for (const [t, note, S, D] of suite) { j += t; e = M.passe(e, note, j); ecart = Math.max(ecart, Math.abs(e.S - S) / S, Math.abs(e.D - D)); n++; } }
assert(ecart < 1e-5, "écart avec ts-fsrs : " + ecart);
/* réussi à chaque fois, au plus 30 jours d'écart */
let e = null, j = 0; const J = []; for (let i = 0; i < 6; i++) { e = M.passe(e, 3, j); J.push(j); j = M.rendezVous(e, 30); }
assert.deepStrictEqual(J, [0, 3, 17, 47, 77, 107]);
assert(M.aRevoir({ S: 5, D: 5, j: 0 }, 6) && !M.aRevoir({ S: 5, D: 5, j: 0 }, 4) && M.aRevoir({ S: 400, D: 5, j: 0 }, 30, 30));
/* tables */
assert.strictEqual(new Set(M.PRODUITS).size, 36);
for (const k of M.PRODUITS) {
  const [a, b] = M.facteurs(k), [phrase, calcul] = M.astuce(k); assert(phrase && a <= b);
  assert.strictEqual(+calcul.match(/(\d+)\s*$/)[1], a * b, k);
  for (const m of calcul.split(/, puis |, et encore /)) { const u = /^([\d ×÷+–]+) = (\d+)$/.exec(m); if (u) assert.strictEqual(Function("return " + u[1].replace(/×/g, "*").replace(/÷/g, "/").replace(/–/g, "-"))(), +u[2], calcul); }
}
const L = M.seanceTables({}, 10, 14, 5); assert.deepStrictEqual(L, M.PRODUITS.slice(0, 5));
console.log("mémoire : " + n + " passages identiques à ts-fsrs, 36 produits et astuces justes");
