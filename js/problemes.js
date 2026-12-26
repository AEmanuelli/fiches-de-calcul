/* Fiches de calcul : les problèmes, de la 6e à la 2nde.

   Problemes.lire("#4.3.12345") → le problème n° 3 de 4e, tiré avec la graine 12345 : la même adresse donne toujours le même problème.
   Problemes.tire(classe, ok, papier) → l'adresse d'un problème ; ok(chapitre) dit si l'élève connaît le chapitre utile.
   Un problème : { t: énoncé, r: réponse écrite, v: valeur, u: unité, k: genre, e: étapes [{t, c}], s: phrase de réponse,
                   d: schéma à dessiner (js/dessins.js), x: erreurs fréquentes [[valeur, conseil]], c: chapitre utile }
   Genres : "n" un nombre, "h" une heure, "p" une évolution en %, "e" une écriture jugée par le correcteur du site,
   "d" une démonstration, sur papier seulement.
   Écriture : « – » pour moins, {a/b} pour une fraction, ^{n} pour un exposant, √{…} pour une racine, →{AB} pour un vecteur.

   Pourquoi ces choix : voir RECHERCHE.md (problèmes rangés par structure, schéma, étapes, phrase de réponse).
   tests/problemes_verif.py refait chaque problème à partir de son énoncé, avec d'autres calculs. Ce fichier ne dépend de rien. */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.Problemes = fabrique();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";

/* ---------- écrire ---------- */
const abs = Math.abs, rd = (x, n) => Math.round(x * 10 ** n + Math.sign(x) * 1e-9) / 10 ** n;
const nf = x => { x = Math.round(x * 1e6) / 1e6; const [i, d] = String(abs(x)).split("."); return (x < 0 ? "–" : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
const eur = x => { x = rd(x, 2); return (x % 1 ? nf(x).replace(/,(\d)$/, ",$10") : nf(x)) + " €"; };
const P = x => (x < 0 ? "(" + nf(x) + ")" : nf(x));
const hh = m => Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : "");
const dur = m => Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "");
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a), ppcm = (a, b) => a / pgcd(a, b) * b;
const F = (n, d) => { const g = pgcd(n, d); return d / g === 1 ? String(n / g) : "{" + n / g + "/" + d / g + "}"; }; /* simplifiée */
const f = (n, d) => "{" + n + "/" + d + "}"; /* telle quelle */
const simp = (n, d) => (pgcd(n, d) > 1 ? [["On simplifie : on divise en haut et en bas par " + pgcd(n, d) + ".", f(n, d) + " = " + F(n, d)]] : []);
const pl = (n, m) => nf(n) + " " + m + (abs(n) >= 2 ? "s" : "");
const QUI = [["Léo", "il"], ["Inès", "elle"], ["Adam", "il"], ["Lina", "elle"], ["Noé", "il"], ["Jade", "elle"], ["Yanis", "il"], ["Sarah", "elle"], ["Hugo", "il"], ["Aya", "elle"]];
const deux = ({ un }) => { const a = un(QUI); let b; do b = un(QUI); while (b === a); return [a, b]; };
const voy = n => /^[AEIOUÉ]/.test(n), que = n => (voy(n) ? "qu'" : "que ") + n, de = n => (voy(n) ? "d'" : "de ") + n;
const facteurs = n => { const L = []; for (let p = 2; n > 1; p++) while (n % p === 0) { L.push(p); n /= p; } return L; };

/* ---------- pourcentages simples : t % de n ---------- */
const pct = (t, n, u) => {
  const v = n * t / 100, m = x => nf(x) + (u ? " " + u : "");
  if (t === 50) return [["50 %, c'est la moitié.", `${m(n)} ÷ 2 = ${m(v)}`]];
  if (t === 25) return [["25 %, c'est le quart.", `${m(n)} ÷ 4 = ${m(v)}`]];
  const L = [["10 %, c'est le dixième.", `${m(n)} ÷ 10 = ${m(n / 10)}`]];
  if (t !== 10) L.push([`${t} %, c'est ${nf(t / 10)} fois 10 %.`, `${nf(t / 10)} × ${m(n / 10)} = ${m(v)}`]);
  return L;
};
const soldes = (quoi, N, t) => {
  const R = N * t / 100, v = N - R;
  return { t: `${quoi} coûte ${N} €. Il est soldé à –${t} %. Quel est son nouveau prix ?`, v, u: "€", e: pct(t, N, "€").concat([["On enlève la réduction.", `${N} € – ${nf(R)} € = ${nf(v)} €`]]),
    s: `Le nouveau prix est ${eur(v)}.`, x: [[R, "C'est la réduction. Il reste à l'enlever du prix."], [N - t, `On n'enlève pas ${t} € : on enlève ${t} % de ${N} €.`], [N + R, "Un prix soldé est plus petit que le prix de départ."]],
    d: ["barre", `${N} € : 100 %`, [[100 - t, "?"], [t, `– ${t} %`, "ote"]]] };
};

/* ---------- les modèles : [chapitre utile, fabrique] ---------- */
const MODELES = {
6: [
  ["a4", ({ e, un }) => {
    const q = un(QUI)[0], n = e(2, 4), m = e(2, 5), a = e(15, 34) / 10, b = e(5, 19) / 10, A = n * a, B = m * b, T = A + B, K = T < 10 ? 10 : T < 20 ? 20 : 50;
    return { t: `Un cahier coûte ${eur(a)} et un stylo ${eur(b)}. ${q} achète ${n} cahiers et ${m} stylos, et paie avec un billet de ${K} €. Combien doit-on lui rendre ?`, v: K - T, u: "€",
      e: [["Le prix des cahiers :", `${n} × ${eur(a)} = ${eur(A)}`], ["Le prix des stylos :", `${m} × ${eur(b)} = ${eur(B)}`], ["On ajoute : c'est ce qu'il faut payer.", `${eur(A)} + ${eur(B)} = ${eur(T)}`], ["On enlève ce total du billet.", `${K} € – ${eur(T)} = ${eur(K - T)}`]],
      s: `On doit lui rendre ${eur(K - T)}.`, x: [[T, "C'est le prix à payer. Il reste à trouver ce qu'on lui rend."], [K - a - b, `Il y a ${n} cahiers et ${m} stylos, pas un seul de chaque.`]],
      d: ["barre", `billet de ${K} €`, [[A, `${n} cahiers`], [B, `${m} stylos`], [K - T, "?"]]] };
  }],
  ["a11", ({ e }) => {
    const a = e(13, 18) * 60 + e(1, 11) * 5, m = e(4, 11) * 5, b = a + 60, z = b + m, r = Math.ceil(b / 60) * 60, S = [["On ajoute d'abord l'heure.", `${hh(a)} + 1 h = ${hh(b)}`]];
    if (z > r) S.push(["On va jusqu'à l'heure ronde.", `${hh(b)} + ${r - b} min = ${hh(r)}`], [`Il reste ${m} – ${r - b} = ${z - r} minutes à ajouter.`, `${hh(r)} + ${z - r} min = ${hh(z)}`]); else S.push(["On ajoute les minutes.", `${hh(b)} + ${m} min = ${hh(z)}`]);
    return { t: `Un film commence à ${hh(a)} et dure 1 h ${m} min. À quelle heure finit-il ?`, k: "h", v: z, r: hh(z), e: S, s: `Le film finit à ${hh(z)}.`, x: [[b, "Il reste à ajouter les minutes."], [a + m, "Il reste à ajouter l'heure."]],
      d: ["temps", [hh(a), hh(b)].concat(z > r ? [hh(r)] : []).concat("?"), ["1 h"].concat(z > r ? [`${r - b} min`, "le reste"] : [`${m} min`])] };
  }],
  ["a10", ({ e }) => {
    const l = e(5, 12), L = l + e(3, 10), p = e(4, 9), T = 2 * (L + l);
    return { t: `Un jardin rectangulaire mesure ${L} m sur ${l} m. On l'entoure d'un grillage à ${p} € le mètre. Combien coûte le grillage ?`, v: T * p, u: "€",
      e: [["Le grillage fait le tour : on calcule le périmètre.", `2 × (${L} m + ${l} m) = ${T} m`], ["On multiplie par le prix d'un mètre.", `${T} × ${p} € = ${nf(T * p)} €`]], s: `Le grillage coûte ${nf(T * p)} €.`,
      x: [[(L + l) * p, "Le tour compte les quatre côtés."], [L * l * p, "Le grillage fait le tour : c'est le périmètre qu'il faut, pas l'aire."], [T, "C'est la longueur du grillage, en mètres. On cherche son prix."]], d: ["rect", `${L} m`, `${l} m`, "tour : ?", 1] };
  }],
  ["a7", ({ e, un }) => {
    const [a, b] = un([[3, 4], [2, 3], [3, 5], [5, 6], [2, 5]]), n = b * e(4, 7), w = n / b, k = a * w;
    return { t: `Dans une classe de ${n} élèves, les {${a}/${b}} mangent à la cantine. Combien d'élèves n'y mangent pas ?`, v: n - k, u: "élèves",
      e: [[`On partage la classe en ${b} parts égales.`, `${n} ÷ ${b} = ${w}`], [`${a} parts mangent à la cantine.`, `${a} × ${w} = ${k}`], ["Les autres n'y mangent pas.", `${n} – ${k} = ${n - k}`]], s: `${n - k} élèves ne mangent pas à la cantine.`,
      x: [[k, "C'est le nombre d'élèves qui mangent à la cantine. On cherche les autres."], [w, "C'est une seule part."]].filter(z => z[0] !== n - k), d: ["parts", `${n} élèves`, b, a, "cantine", "?"] };
  }],
  ["a5", ({ e, un }) => {
    const [T, K, u, une] = un([[(n, k) => `On range ${n} œufs dans des boîtes de ${k}. Combien de boîtes faut-il pour les ranger tous ?`, [6, 12], "boîtes", "une boîte"], [(n, k) => `${n} élèves partent en minibus. Un minibus a ${k} places pour les élèves. Combien de minibus faut-il ?`, [8, 9], "minibus", "un minibus"], [(n, k) => `Un album contient ${k} photos par page. Combien de pages faut-il pour coller ${n} photos ?`, [6, 8, 9], "pages", "une page"]]), k = un(K), q = e(4, 14), r = e(1, k - 1), n = k * q + r;
    return { t: T(n, k), v: q + 1, u, e: [[`On cherche le plus grand multiple de ${k} qui ne dépasse pas ${n}.`, `${k} × ${q} = ${k * q}`], ["Il en reste.", `${n} – ${k * q} = ${r}`], [`Il faut ${une} de plus pour ce reste.`, `${q} + 1 = ${q + 1}`]],
      s: `Il faut ${q + 1} ${u}.`, x: [[q, `Avec ${q} ${u}, il en reste encore ${r}. Il faut ${une} de plus.`], [rd(n / k, 1), "Le résultat doit être un nombre entier. Combien en faut-il pour que tout rentre ?"], [rd(n / k, 2), "Le résultat doit être un nombre entier. Combien en faut-il pour que tout rentre ?"]] };
  }],
  ["a5", g => {
    const [[a], [b]] = deux(g), k = g.e(2, 5), v = g.e(6, 15), T = (k + 1) * v;
    return { t: `${a} a ${k} fois plus de cartes ${que(b)}. En tout, cela fait ${T} cartes. Combien de cartes a ${b} ?`, v, u: "cartes", e: [[`${b} a 1 part et ${a} a ${k} parts.`, `1 + ${k} = ${k + 1}`], ["On partage le total en parts égales.", `${T} ÷ ${k + 1} = ${v}`]], s: `${b} a ${v} cartes.`,
      x: [[T / k, `Les ${T} cartes font ${k + 1} parts : ${k} pour ${a} et 1 pour ${b}.`], [k * v, `C'est le nombre de cartes ${de(a)}.`]], d: ["lignes", [[a, Array(k).fill([1, ""])], [b, [[1, "?"]]]], `${T} cartes en tout`] };
  }],
  ["a2", g => {
    const [[a], [b, il]] = deux(g), A = g.e(150, 400) / 10, d = g.e(35, 120) / 10, v = rd(A - d, 2);
    return { t: `${a} a ${eur(A)}. C'est ${eur(d)} de plus ${que(b)}. Combien d'argent ${b} a-t-${il} ?`, v, u: "€", e: [[`${a} a plus d'argent, donc ${b} en a moins.`, `${eur(A)} – ${eur(d)} = ${eur(v)}`]], s: `${b} a ${eur(v)}.`,
      x: [[A + d, `${a} a plus d'argent ${que(b)}. Le résultat doit être plus petit que ${eur(A)}.`]], d: ["lignes", [[a, [[A, eur(A)]]], [b, [[v, "?"], [d, eur(d), "ote"]]]]] };
  }],
  ["a9", ({ e, un }) => {
    const [quoi, u, nom] = un([["pommes", "kg", "kilos"], ["ruban", "m", "mètres"], ["riz", "kg", "kilos"], ["jus de fruits", "L", "litres"]]), n = e(2, 5), p = e(12, 39) / 10; let m; do m = e(2, 9); while (m === n || m % n === 0);
    return { t: `${n} ${u} de ${quoi} coûtent ${eur(n * p)}. Combien coûtent ${m} ${u} ?`, v: m * p, u: "€", e: [[`Le prix pour 1 ${u} :`, `${eur(n * p)} ÷ ${n} = ${eur(p)}`], [`Le prix pour ${m} ${u} :`, `${m} × ${eur(p)} = ${eur(m * p)}`]], s: `${m} ${u} coûtent ${eur(m * p)}.`,
      x: [[p, `C'est le prix pour 1 ${u}. Il en faut ${m}.`], [n * p + m - n, `On n'ajoute pas la différence : chaque ${nom.slice(0, -1)} coûte le même prix.`]], d: ["tableau", [String(n), "1", String(m)], [eur(n * p).slice(0, -2), "", "*?"], [[0, 1, "÷ " + n], [1, 2, "× " + m]], [nom, "euros"]] };
  }],
  ["a10", ({ e, un }) => {
    let L, l, k; do { L = 5 * e(4, 8); l = 2 * e(4, 9); k = un([20, 25, 30, 40]); } while (L * l % k || L <= l); const A = L * l, v = A / k;
    return { t: `Un jardinier sème du gazon sur un terrain rectangulaire de ${L} m sur ${l} m. Il faut 1 kg de graines pour ${k} m². Combien de kilos de graines lui faut-il ?`, v, u: "kg", e: [["On couvre une surface : on calcule l'aire.", `${L} m × ${l} m = ${nf(A)} m²`], [`On cherche combien de fois il y a ${k} m².`, `${nf(A)} ÷ ${k} = ${v}`]], s: `Il lui faut ${v} kg de graines.`,
      x: [[2 * (L + l) / k, "On couvre une surface : c'est l'aire qu'il faut, pas le périmètre."], [A, `C'est l'aire du terrain, en m². Il reste à chercher combien de fois il y a ${k} m².`]], d: ["rect", `${L} m`, `${l} m`, "aire : ?"] };
  }],
  ["a8", ({ e, un }) => soldes(un(["Un jeu", "Un sac", "Un ballon"]), 20 * e(1, 6), un([10, 20, 25, 50]))],
  ["a2", ({ e }) => {
    const D = e(15, 24), a = e(32, 58) / 10, p = e(5, 24) / 10, b = rd(a + p, 1), T = rd(a + b, 1), v = rd(D - T, 1);
    return { t: `Un randonneur doit marcher ${D} km. Il fait ${nf(a)} km le matin, et ${nf(p)} km de plus l'après-midi que le matin. Combien de kilomètres lui reste-t-il à faire ?`, v, u: "km",
      e: [["L'après-midi, il marche plus que le matin.", `${nf(a)} + ${nf(p)} = ${nf(b)}`], ["On ajoute le matin et l'après-midi.", `${nf(a)} + ${nf(b)} = ${nf(T)}`], ["On enlève ce total de la distance prévue.", `${D} – ${nf(T)} = ${nf(v)}`]], s: `Il lui reste ${nf(v)} km à faire.`,
      x: [[D - a - p, `L'après-midi, il fait ${nf(p)} km de plus que le matin, pas ${nf(p)} km en tout.`], [T, "C'est la distance déjà faite. On cherche ce qui reste."], [b, "C'est la distance de l'après-midi."]], d: ["barre", `${D} km`, [[a, "matin"], [b, "après-midi"], [v, "?"]]] };
  }]
],
5: [
  ["c2", ({ e }) => {
    const a = -e(2, 9), b = e(5, 12), c = e(2, 6), m = a + b, v = m - c;
    return { t: `À 6 h, il fait ${nf(a)} °C. La température monte de ${b} °C jusqu'à midi, puis baisse de ${c} °C jusqu'au soir. Quelle température fait-il le soir ?`, v, u: "°C", e: [["La température monte : on ajoute.", `${nf(a)} + ${b} = ${nf(m)}`], ["Puis elle baisse : on enlève.", `${nf(m)} – ${c} = ${nf(v)}`]], s: `Le soir, il fait ${nf(v)} °C.`,
      x: [[-a + b - c, "Au départ, la température est négative."], [m, "C'est la température à midi. Elle baisse ensuite."], [-v, "Le nombre est bon, mais pas le signe : place les températures sur une droite graduée."]], d: ["sauts", a, [b, -c]] };
  }],
  ["c8", ({ e, un }) => {
    const p = un([4, 6]), q = un([3, 9, 10, 15]), w = 10 * e(5, 9), g = p * w, v = w * q;
    return { t: `Une recette pour ${p} personnes demande ${g} g de riz. Quelle quantité de riz faut-il pour ${q} personnes ?`, v, u: "g", e: [["Pour 1 personne :", `${g} g ÷ ${p} = ${w} g`], [`Pour ${q} personnes :`, `${q} × ${w} g = ${nf(v)} g`]], s: `Il faut ${nf(v)} g de riz.`, x: [[w, `C'est la quantité pour 1 personne. Il en faut pour ${q}.`]],
      d: ["tableau", [String(p), "1", String(q)], [String(g), "", "*?"], [[0, 1, "÷ " + p], [1, 2, "× " + q]], ["personnes", "riz (g)"]] };
  }],
  ["c10", ({ e }) => {
    const a = 10 * e(4, 8), b = 10 * e(2, 4), c = 10 * e(3, 5), V = a * b * c;
    return { t: `Un aquarium a la forme d'un pavé droit : ${a} cm de long, ${b} cm de large, ${c} cm de haut. Combien de litres d'eau contient-il quand il est plein ? (1 L = 1 000 cm³)`, v: V / 1000, u: "L", e: [["Volume du pavé : longueur × largeur × hauteur.", `${a} cm × ${b} cm × ${c} cm = ${nf(V)} cm³`], ["1 L, c'est 1 000 cm³ : on divise.", `${nf(V)} ÷ 1 000 = ${nf(V / 1000)}`]], s: `L'aquarium contient ${nf(V / 1000)} L.`,
      x: [[V, "C'est le volume en cm³. Combien de litres cela fait-il ?"], [a + b + c, "Pour un volume, on multiplie les trois longueurs."]], d: ["pave", a, b, c] };
  }],
  ["a10", ({ e }) => {
    const c = 3 * e(2, 8), T = 4 * c, v = T / 3;
    return { t: `Un triangle équilatéral a le même périmètre qu'un carré de ${c} cm de côté. Combien mesure un côté du triangle ?`, v, u: "cm", e: [["Le tour du carré : 4 côtés.", `4 × ${c} cm = ${T} cm`], ["Le triangle a 3 côtés égaux.", `${T} cm ÷ 3 = ${v} cm`]], s: `Un côté du triangle mesure ${v} cm.`,
      x: [[T, "C'est le périmètre. On cherche un seul côté."], [c, "Le carré a 4 côtés et le triangle 3 : leurs côtés ne sont pas égaux."]], d: ["lignes", [["carré", Array(4).fill([3, String(c)])], ["triangle", Array(3).fill([4, "?"])]]] };
  }],
  ["c8", ({ e, un }) => {
    const [a, b] = un([[1, 4], [1, 7], [2, 5], [2, 3], [1, 9], [3, 5]]), n = a + b, w = 5 * e(2, 8), T = n * w, v = a * w;
    return { t: `Pour une boisson, on mélange du sirop et de l'eau dans le ratio ${a}:${b}. On veut ${T} cL de boisson. Combien de centilitres de sirop faut-il ?`, v, u: "cL", e: [["On compte les parts.", `${a} + ${b} = ${n}`], ["Une part :", `${T} cL ÷ ${n} = ${w} cL`]].concat(a > 1 ? [[`Le sirop, c'est ${a} parts.`, `${a} × ${w} cL = ${v} cL`]] : []), s: `Il faut ${v} cL de sirop.`,
      x: [[b * w, "C'est la quantité d'eau. On cherche le sirop."], [T * a / b, `En tout, il y a ${n} parts : ${a} de sirop et ${b} d'eau.`], [w, `C'est une part. Le sirop en compte ${a}.`]], d: ["parts", `${T} cL`, n, a, "sirop", "eau"] };
  }],
  ["c1", ({ e }) => {
    const A = e(2, 5), E = e(3, 8), p = e(8, 12), q = e(4, 7), R = 5 * e(1, 4), a = A * p, b = E * q, T = a + b, v = T - R;
    return { t: `${A} adultes et ${E} enfants vont au cinéma. Une place adulte coûte ${p} €, une place enfant ${q} €. Ils ont une réduction de ${R} € sur le total. Combien paient-ils ?`, v, u: "€", e: [["Les adultes :", `${A} × ${p} € = ${a} €`], ["Les enfants :", `${E} × ${q} € = ${b} €`], ["On ajoute.", `${a} € + ${b} € = ${T} €`], ["On enlève la réduction.", `${T} € – ${R} € = ${v} €`]], s: `Ils paient ${v} €.`,
      x: [[T, "Il reste à enlever la réduction."], [T + R, "Une réduction s'enlève."], [p + q - R, `Ils sont plusieurs : ${A} adultes et ${E} enfants.`]], d: ["barre", "prix sans réduction", [[a, `${A} × ${p} €`], [b, `${E} × ${q} €`]]] };
  }],
  ["c4", ({ un }) => {
    const [a, b, c, d] = un([[1, 4, 1, 3], [1, 3, 2, 5], [1, 2, 1, 5], [2, 5, 1, 4], [1, 6, 1, 2], [3, 8, 1, 4], [1, 3, 1, 4], [2, 7, 1, 2]]), D = ppcm(b, d), x = a * D / b, y = c * D / d, z = D - x - y;
    return { t: `Un jardin est planté de tomates sur {${a}/${b}} de sa surface, et de salades sur {${c}/${d}}. Le reste est en fleurs. Quelle fraction du jardin est en fleurs ?`, k: "e", r: F(z, D), e: [["On met au même dénominateur.", [[a, b, x], [c, d, y]].filter(q => q[1] !== D).map(q => `${f(q[0], q[1])} = ${f(q[2], D)}`).join(" ; ")], ["On ajoute les deux parts.", `${f(x, D)} + ${f(y, D)} = ${f(x + y, D)}`], [`Le jardin entier, c'est ${f(D, D)}. On enlève.`, `${f(D, D)} – ${f(x + y, D)} = ${f(z, D)}`]].concat(simp(z, D)), s: `Les fleurs occupent ${F(z, D)} du jardin.`,
      x: [[F(x + y, D), "C'est la part des légumes. On cherche le reste."]], d: ["grad", "jardin entier", D, [[x, "tomates"], [y, "salades"], [z, "?"]]] };
  }],
  ["c7", ({ e }) => {
    const l = e(4, 9), L = l + e(2, 9), A = L * l, v = 2 * (L + l);
    return { t: `Un terrain rectangulaire a une aire de ${A} m² et une largeur de ${l} m. Quel est son périmètre ?`, v, u: "m", e: [["Aire = longueur × largeur : on retrouve la longueur.", `${A} ÷ ${l} = ${L}`], ["Le périmètre, c'est le tour.", `2 × (${L} + ${l}) = ${v}`]], s: `Le périmètre du terrain est ${v} m.`, x: [[L, "C'est la longueur. On cherche le périmètre."], [L + l, "Le tour compte les quatre côtés."]], d: ["rect", "?", `${l} m`, `${A} m²`] };
  }],
  ["c9", ({ e }) => {
    const S = 2 * e(45, 70), R = 180 - S;
    return { t: `Vu de face, un toit forme un triangle isocèle. L'angle au sommet mesure ${S}°. Combien mesure chaque angle de la base ?`, v: R / 2, u: "°", e: [["Les trois angles d'un triangle font 180° en tout.", `180 – ${S} = ${R}`], ["Les deux angles de la base sont égaux.", `${R} ÷ 2 = ${R / 2}`]], s: `Chaque angle de la base mesure ${R / 2}°.`, x: [[R, "C'est la somme des deux angles de la base. Ils sont égaux."], [S, "L'angle au sommet n'est pas égal aux deux autres."]], d: ["c9", `ABC isocèle en A, angle A = ${S}° : angle B =`] };
  }],
  ["c11", ({ e }) => {
    let m, L, S, v; do { m = e(2, 4); L = [e(1, 6), e(1, 6), e(1, 6), e(1, 6)]; S = L.reduce((x, y) => x + y, 0); v = 5 * m - S; } while (v < 1 || v > 6 || v === m);
    return { t: `Une équipe a joué 5 matchs. Elle a marqué ${m} buts par match en moyenne. Aux quatre premiers matchs, elle a marqué ${L.slice(0, 3).join(", ")} et ${pl(L[3], "but")}. Combien de buts a-t-elle marqués au cinquième ?`, v, u: "buts", e: [["Le total des 5 matchs :", `5 × ${m} = ${5 * m}`], ["Le total des quatre premiers :", `${L.join(" + ")} = ${S}`], ["Il manque :", `${5 * m} – ${S} = ${v}`]], s: `Elle a marqué ${pl(v, "but")} au cinquième match.`,
      x: [[m, "La moyenne ne dit pas ce qui se passe à chaque match. Cherche d'abord le total."], [S, "C'est le total des quatre premiers matchs."], [5 * m, "C'est le total des cinq matchs."]], d: ["barre", `5 × ${m} buts en tout`, L.map(z => [z, String(z)]).concat([[v, "?"]])] };
  }],
  ["c3", ({ un }) => {
    const [a, b] = un([[12, 18], [10, 15], [8, 12], [9, 12], [6, 10], [15, 20], [12, 20], [8, 10], [6, 8]]), v = ppcm(a, b), L = n => Array.from({ length: v / n }, (_, i) => n * (i + 1)).join(" ; ");
    return { t: `Deux bus partent ensemble de la gare à 8 h. Le premier part toutes les ${a} minutes, le second toutes les ${b} minutes. Dans combien de minutes partiront-ils à nouveau ensemble ?`, v, u: "min", e: [["Départs du premier bus, en minutes après 8 h :", L(a)], ["Départs du second :", L(b)], ["Le premier nombre qui est dans les deux listes :", String(v)]], s: `Ils partiront à nouveau ensemble dans ${v} minutes.`,
      x: [[a * b, "Ils partiront bien ensemble à ce moment-là, mais ce n'est pas la première fois."], [a + b, "On n'ajoute pas : on cherche un multiple des deux nombres."]] };
  }],
  ["c12", ({ un }) => {
    const [N, g] = un([[50, 4], [100, 5], [100, 8], [200, 12], [80, 5], [60, 4], [150, 6], [40, 6]]), p = N - g;
    return { t: `Dans une tombola, ${N} billets sont vendus et ${g} sont gagnants. On achète un billet. Quelle est la probabilité de perdre ?`, k: "e", r: F(p, N), e: [["On compte les billets perdants.", `${N} – ${g} = ${p}`], ["Billets perdants sur nombre total de billets :", `P = ${f(p, N)}`]].concat(simp(p, N)), s: `La probabilité de perdre est ${F(p, N)}.`, x: [[F(g, N), "C'est la probabilité de gagner. On cherche celle de perdre."]], d: ["barre", `${N} billets`, [[p, "perdants"], [g, `${g}`]]] };
  }]
],
4: [
  ["r5", ({ un }) => {
    const [a, b, c] = un([[3, 4, 5], [1.5, 2, 2.5], [4.5, 6, 7.5], [2.5, 6, 6.5], [4, 7.5, 8.5], [1.8, 2.4, 3], [2, 4.8, 5.2]]), n = x => nf(x), q = x => nf(rd(x * x, 4));
    return { t: `Une échelle de ${n(c)} m est posée contre un mur vertical. Son pied est à ${n(a)} m du mur. À quelle hauteur touche-t-elle le mur ?`, v: b, u: "m", e: [["Le mur et le sol sont perpendiculaires : l'échelle est l'hypoténuse. D'après le théorème de Pythagore :", `hauteur² = ${n(c)}² – ${n(a)}² = ${q(c)} – ${q(a)} = ${q(b)}`], [`On cherche le nombre positif dont le carré est ${q(b)}.`, `hauteur = √{${q(b)}} = ${n(b)}`]], s: `Elle touche le mur à ${n(b)} m de haut.`,
      x: [[c - a, "Les longueurs ne se soustraient pas : ce sont leurs carrés."], [b * b, "C'est le carré de la hauteur. Il reste à prendre la racine carrée."], [rd(Math.sqrt(c * c + a * a), 1), "L'échelle est le plus grand côté : on soustrait les carrés, on ne les ajoute pas."]], d: ["tri", `${n(a)} m`, "?", `${n(c)} m`] };
  }],
  ["r11", ({ un }) => {
    const w = un([80, 90, 100, 120]), t = un([90, 120, 150]), m = un([90, 120, 150, 180, 210].filter(z => z !== t)), d = w * t / 60, v = w * m / 60;
    return { t: `Un train parcourt ${nf(d)} km en ${dur(t)}. À la même vitesse, quelle distance parcourt-il en ${dur(m)} ?`, v, u: "km", e: [["Vitesse = distance ÷ durée, avec la durée en heures.", `${nf(d)} ÷ ${nf(t / 60)} = ${w}`], ["Distance = vitesse × durée.", `${w} × ${nf(m / 60)} = ${nf(v)}`]], s: `Il parcourt ${nf(v)} km.`,
      x: [[w, "C'est la vitesse, en km/h. On cherche la distance."]].concat(m % 60 ? [[rd(w * (Math.floor(m / 60) + .3), 1), `30 min, c'est la moitié d'une heure : ${dur(m)}, c'est ${nf(m / 60)} h.`]] : []), d: ["tableau", [nf(t / 60), "1", nf(m / 60)], [nf(d), "", "*?"], [[0, 1, "÷ " + nf(t / 60)], [1, 2, "× " + nf(m / 60)]], ["heures", "km"]] };
  }],
  ["r13", ({ e, un }) => soldes(un(["Un blouson", "Un casque", "Un vélo d'enfant"]), 10 * e(6, 15), un([20, 30, 40]))],
  ["r13", ({ e, un }) => {
    const t = un([20, 25, 30, 40, 60]), N = 20 * e(15, 40), p = N * t / 100, w = N / 100;
    return { t: `Dans un collège, ${p} élèves viennent à vélo. C'est ${t} % des élèves. Combien d'élèves y a-t-il dans ce collège ?`, v: N, u: "élèves", e: [[`${t} % des élèves, c'est ${p}. On cherche 1 %.`, `${p} ÷ ${t} = ${nf(w)}`], ["Le collège entier, c'est 100 %.", `100 × ${nf(w)} = ${N}`]], s: `Il y a ${N} élèves dans ce collège.`, x: [[p * t / 100, "Le collège entier a plus d'élèves que ceux qui viennent à vélo."], [w, "C'est 1 % des élèves. On cherche 100 %."]], d: ["pct", t, String(p), "?"] };
  }],
  ["l1", ({ e, un }) => {
    const q = un(QUI)[0], a = e(15, 40), s = e(3, 8), n = e(6, 15), T = a + s * n;
    return { t: `Un club demande ${a} € d'inscription, puis ${s} € par séance. ${q} a payé ${T} € en tout. Combien de séances cela fait-il ?`, v: n, u: "séances", e: [["On note x le nombre de séances.", `${s}x + ${a} = ${T}`], [`On enlève ${a} des deux côtés.`, `${s}x = ${T} – ${a} = ${T - a}`], [`On divise les deux côtés par ${s}.`, `x = ${T - a} ÷ ${s} = ${n}`]], s: `Cela fait ${n} séances.`,
      x: [[T - a, "C'est le prix de toutes les séances. Il reste à diviser par le prix d'une séance."], [rd(T / s, 1), "Il faut d'abord enlever l'inscription."]], d: ["barre", `${T} €`, [[a, `${a} €`], [T - a, `x séances à ${s} €`]]] };
  }],
  ["r15", ({ e, un }) => {
    const q = un(QUI)[0]; let L, m, S, v; do { L = [e(6, 18), e(6, 18), e(6, 18)]; m = e(10, 15); S = L[0] + L[1] + L[2]; v = 4 * m - S; } while (v < 5 || v > 20 || v === m);
    return { t: `${q} a eu ${L[0]}, ${L[1]} et ${L[2]} aux trois premiers contrôles. Quelle note faut-il au quatrième pour avoir ${m} de moyenne ?`, v, u: "", e: [[`Pour ${m} de moyenne sur 4 contrôles, il faut en tout :`, `4 × ${m} = ${4 * m}`], ["Les trois premiers contrôles font :", `${L.join(" + ")} = ${S}`], ["Il manque :", `${4 * m} – ${S} = ${v}`]], s: `Il faut ${v} au quatrième contrôle.`,
      x: [[m, `Avec ${m} au quatrième, la moyenne ne serait pas ${m}. Cherche d'abord le total des points.`], [3 * m - S, "Il y a 4 contrôles, pas 3."], [S, "C'est le total des trois premiers contrôles."]], d: ["barre", `4 × ${m} points`, L.map(z => [z, String(z)]).concat([[v, "?"]])] };
  }],
  ["r8", ({ un }) => {
    const h = un([1.5, 1.6, 1.2, 1.8]), o = un([2, 1.5, 3]), k = un([3, 4]), D = o * (k - 1), T = o * k, v = rd(h * k, 2);
    return { t: `Un enfant de ${nf(h)} m se tient debout à ${nf(D)} m d'un lampadaire. Son ombre mesure ${nf(o)} m. Quelle est la hauteur du lampadaire ?`, v, u: "m", e: [["Du bout de l'ombre au pied du lampadaire :", `${nf(o)} + ${nf(D)} = ${nf(T)}`], ["L'enfant et le lampadaire sont verticaux, donc parallèles. D'après le théorème de Thalès :", `{hauteur/${nf(h)}} = {${nf(T)}/${nf(o)}}`], ["Produit en croix.", `hauteur = ${nf(h)} × ${nf(T)} ÷ ${nf(o)} = ${nf(v)}`]], s: `Le lampadaire mesure ${nf(v)} m.`,
      x: [[h * D / o, "La grande longueur va du bout de l'ombre au pied du lampadaire : il faut compter l'ombre aussi."]].filter(z => z[0] !== v), d: ["lampe", `${nf(h)} m`, `${nf(o)} m`, `${nf(D)} m`, k] };
  }],
  ["r17", ({ e }) => {
    const L = e(15, 40), g = e(35, 70), z = L * Math.cos(g * Math.PI / 180), v = rd(z, 1);
    return { t: `Un câble de ${L} m relie le haut d'un mât au sol. Il fait un angle de ${g}° avec le sol. À quelle distance du pied du mât est-il fixé ? Arrondir au dixième de mètre.`, v, ex: z, pas: .1, u: "m", e: [["Le câble est l'hypoténuse. On cherche le côté adjacent à l'angle : c'est le cosinus.", `cos(${g}°) = {distance/${L}}`], [`On multiplie par ${L}, puis on arrondit au dixième.`, `distance = ${L} × cos(${g}°) ≈ ${nf(v)}`]], s: `Il est fixé à environ ${nf(v)} m du pied du mât.`,
      x: [[rd(L * Math.sin(g * Math.PI / 180), 1), "C'est la hauteur du mât. La distance au sol est le côté adjacent à l'angle : c'est le cosinus."], [rd(L * Math.cos(g), 1), "Ta calculatrice semble être en radians. Mets-la en degrés."], [rd(L / Math.cos(g * Math.PI / 180), 1), "Le câble est le plus grand côté : la distance est plus petite que " + L + " m."]], d: ["tri", "?", "", `${L} m`, `${g}°`] };
  }],
  ["s3", ({ un }) => {
    const [a, b] = un([[3, 5], [3, 4], [2, 3], [4, 5], [5, 6], [5, 8]]), [c, nom] = un([[2, "la moitié"], [3, "le tiers"], [4, "le quart"], [5, "le cinquième"]]), n = a * (c - 1), D = b * c;
    return { t: `Un réservoir est rempli aux {${a}/${b}}. On utilise ${nom} de cette eau. Quelle fraction du réservoir contient encore de l'eau ?`, k: "e", r: F(n, D), e: [["Il reste une partie de cette eau.", `1 – {1/${c}} = ${f(c - 1, c)}`], [`Prendre ${f(c - 1, c)} de ${f(a, b)}, c'est multiplier.`, `${f(c - 1, c)} × ${f(a, b)} = ${f(n, D)}`]].concat(simp(n, D)), s: `Il reste de l'eau dans ${F(n, D)} du réservoir.`,
      x: [a * c - b > 0 && [F(a * c - b, D), `On utilise ${nom} de l'eau qu'il y a, pas ${nom} du réservoir.`], [F(a, D), "C'est l'eau utilisée. On cherche ce qui reste."]].filter(z => z && z[0] !== F(n, D)), d: D > 30 ? undefined : ["grad", "réservoir entier", D, [[n, "?"], [a, "utilisée"], [D - n - a, "vide"]]] };
  }],
  ["r3", ({ un }) => {
    const m = un([4, 5]), V = un([.5, 1, 1.5, 2]), v = Math.round(V / m * 1e5), w = rd(V / m, 4);
    return { t: `Une goutte d'eau contient environ ${m} × 10^{–5} L. Combien faut-il de gouttes pour remplir une bouteille de ${nf(V)} L ?`, v, u: "gouttes", e: [["On cherche combien de gouttes tiennent dans la bouteille : on divise. D'abord les nombres.", `${nf(V)} ÷ ${m} = ${nf(w)}`], ["Diviser par 10^{–5}, c'est multiplier par 10^{5}.", `${nf(w)} × 10^{5} = ${nf(v)}`]], s: `Il faut environ ${nf(v)} gouttes.`, x: [[rd(V * m * 1e-5, 8), "Une goutte est minuscule : il en faut beaucoup. On divise, on ne multiplie pas."], [rd(V / m * 1e-5, 9), "Diviser par 10^{–5}, c'est multiplier par 10^{5}."]] };
  }],
  ["r11", ({ un }) => {
    const w = un([12, 15, 18, 20, 24, 30]), v = un([12, 15, 18, 24, 30, 36, 42, 45, 48]), d = rd(w * v / 60, 2);
    return { t: `Un cycliste roule à ${w} km/h. Combien de minutes met-il pour parcourir ${nf(d)} km ?`, v, u: "min", e: [["Durée = distance ÷ vitesse. Elle est en heures.", `${nf(d)} ÷ ${w} = ${nf(v / 60)}`], ["Une heure, c'est 60 minutes.", `${nf(v / 60)} × 60 = ${v}`]], s: `Il met ${v} minutes.`, x: [[v / 60, "C'est la durée en heures. Combien de minutes cela fait-il ?"], [v / 60 * 100, "Une heure, c'est 60 minutes, pas 100."]], d: ["tableau", [String(w), nf(d)], ["60", "*?"], [], ["km", "minutes"]] };
  }],
  ["r4", ({ e }) => {
    const k = e(2, 9), r = `4x + ${2 * k}`;
    return { t: `La largeur d'un rectangle est x cm. Sa longueur fait ${k} cm de plus que sa largeur. Écrire son périmètre en fonction de x, sous forme réduite.`, k: "e", r, e: [["Le tour : deux largeurs et deux longueurs. La longueur est x + " + k + ".", `2x + 2(x + ${k}) = 2x + 2x + ${2 * k}`], ["On regroupe les x.", `2x + 2x + ${2 * k} = ${r}`]], s: `Le périmètre est ${r}, en centimètres.`, x: [[`2x + ${k}`, "Le tour compte les quatre côtés."], [`4x + ${k}`, `La longueur apparaît deux fois : ${k} aussi.`]], d: ["rect", `x + ${k}`, "x", "tour : ?", 1] };
  }]
],
3: [
  ["r8", ({ un }) => {
    const b = un([1.5, 1.2, 1.8, 1]), o = un([2, 2.5, 1.6]), k = un([4, 5, 6, 8]), O = rd(o * k, 1), v = rd(b * k, 1);
    return { t: `Un bâton vertical de ${nf(b)} m a une ombre de ${nf(o)} m. Au même moment, un arbre a une ombre de ${nf(O)} m. Quelle est la hauteur de l'arbre ?`, v, u: "m", e: [["Les rayons du soleil sont parallèles : d'après le théorème de Thalès, hauteurs et ombres sont proportionnelles.", `${nf(O)} ÷ ${nf(o)} = ${k}`], [`L'ombre est ${k} fois plus longue, donc l'arbre est ${k} fois plus haut que le bâton.`, `${k} × ${nf(b)} = ${nf(v)}`]], s: `L'arbre mesure ${nf(v)} m.`,
      x: [[b + O - o, "On n'ajoute pas la différence : les longueurs sont multipliées par le même nombre."], [k, "C'est le coefficient. Il reste à multiplier la hauteur du bâton."]].filter(z => rd(z[0], 2) !== v), d: ["ombres", `${nf(b)} m`, `${nf(o)} m`, `${nf(O)} m`] };
  }],
  ["r14", ({ e, un }) => {
    const L = 10 * e(40, 80), t = un([2, 3, 4, 5]), c = rd(1 + t / 100, 2), v = rd(L * c, 2);
    return { t: `Un loyer de ${L} € augmente de ${t} %. Quel est le nouveau loyer ?`, v, u: "€", e: [[`Augmenter de ${t} %, c'est multiplier par :`, `1 + ${nf(t / 100)} = ${nf(c)}`], ["On multiplie l'ancien loyer.", `${L} € × ${nf(c)} = ${eur(v)}`]], s: `Le nouveau loyer est ${eur(v)}.`, x: [[L * t / 100, "C'est l'augmentation. Il reste à l'ajouter."], [L + t, `On n'ajoute pas ${t} € : on ajoute ${t} % du loyer.`], [L * (1 + t / 10), `${t} %, c'est ${nf(t / 100)}, pas ${nf(t / 10)}.`]], d: ["barre", "nouveau loyer : ?", [[80, `${L} €`], [20, `+ ${t} %`]]] };
  }],
  ["r6", ({ un }) => {
    const g = un([6, 10, 12, 14, 15, 18]), [a, b] = un([[3, 4], [4, 5], [5, 7], [3, 5], [2, 5]]), A = g * a, B = g * b, w = n => facteurs(n).join(" × "), div = []; for (let i = 1; i < g; i++) if (g % i === 0) div.push([i, "C'est possible, mais on peut faire encore plus de bouquets."]);
    return { t: `Une fleuriste a ${A} roses et ${B} tulipes. Elle veut faire le plus grand nombre possible de bouquets identiques, en utilisant toutes les fleurs. Combien de bouquets peut-elle faire ?`, v: g, u: "bouquets", e: [["On décompose les deux nombres en facteurs premiers.", `${A} = ${w(A)} ; ${B} = ${w(B)}`], ["On garde les facteurs qui sont dans les deux.", `${w(g)} = ${g}`]], s: `Elle peut faire ${g} bouquets, avec ${a} roses et ${b} tulipes chacun.`, x: div.concat([[a + b, "C'est le nombre de fleurs dans un bouquet."], [A + B, "On n'ajoute pas les fleurs : on cherche un nombre qui divise les deux."]]).filter(z => z[0] !== g) };
  }],
  ["l2", ({ e }) => {
    const q = e(3, 6), k = e(2, 4), p = q + k, n = e(6, 12), A = k * n;
    return { t: `Une piscine propose deux tarifs : ${p} € par entrée, ou un abonnement de ${A} € puis ${q} € par entrée. À partir de combien d'entrées l'abonnement coûte-t-il moins cher ?`, v: n + 1, u: "entrées", e: [["On note x le nombre d'entrées. Les deux prix sont égaux quand :", `${p}x = ${q}x + ${A}`], [`On enlève ${q}x des deux côtés.`, `${k}x = ${A}`], [`On divise les deux côtés par ${k}.`, `x = ${A} ÷ ${k} = ${n}`], [`Pour ${n} entrées, les prix sont égaux. Il en faut une de plus.`, `${n} + 1 = ${n + 1}`]], s: `L'abonnement coûte moins cher à partir de ${n + 1} entrées.`,
      x: [[n, `Pour ${n} entrées, les deux prix sont égaux. Il en faut une de plus.`], [rd(A / p, 1), "Avec l'abonnement, on paie aussi chaque entrée."]] };
  }],
  ["r12", ({ e, un }) => {
    const x = un([2, 4, 6]), T = e(18, 30), y = T - 6.5 * x;
    return { t: `Un ballon-sonde monte. Au sol, il fait ${T} °C. À x km de hauteur, la température est environ f(x) = ${T} – 6,5x. À quelle hauteur, en km, fait-il ${nf(y)} °C ?`, v: x, u: "km", e: [[`On cherche x pour que f(x) = ${nf(y)}.`, `${T} – 6,5x = ${nf(y)}`], [`On enlève ${T} des deux côtés.`, `–6,5x = ${nf(y)} – ${T} = ${nf(y - T)}`], ["On divise les deux côtés par –6,5.", `x = ${nf(y - T)} ÷ (–6,5) = ${x}`]], s: `Il fait ${nf(y)} °C à environ ${x} km de hauteur.`, x: [[T - 6.5 * y, `Tu as calculé f(${nf(y)}). Ici, on connaît l'image et on cherche x.`], [-x, "Une hauteur est positive. Vérifie les signes dans la division."]] };
  }],
  ["r7", ({ e }) => {
    const D = 500 * e(4, 12), g = e(8, 15), z = D * Math.tan(g * Math.PI / 180), v = Math.round(z);
    return { t: `Un avion décolle et monte en ligne droite, avec un angle de ${g}° par rapport au sol. Quelle est son altitude quand il a survolé ${nf(D)} m de sol ? Arrondir au mètre.`, v, ex: z, pas: 1, u: "m", e: [["On connaît le côté adjacent à l'angle et on cherche le côté opposé : c'est la tangente.", `tan(${g}°) = {altitude/${nf(D)}}`], [`On multiplie par ${nf(D)}, puis on arrondit au mètre.`, `altitude = ${nf(D)} × tan(${g}°) ≈ ${nf(v)}`]], s: `Son altitude est d'environ ${nf(v)} m.`,
      x: [[Math.round(D * Math.sin(g * Math.PI / 180)), "Le sinus utilise la longueur de la trajectoire. Ici, on connaît la distance au sol : c'est la tangente."], [Math.round(D * Math.tan(g)), "Ta calculatrice semble être en radians. Mets-la en degrés."], [Math.round(D / Math.tan(g * Math.PI / 180)), "Avec un si petit angle, l'altitude est bien plus petite que la distance au sol."]], d: ["tri", `${nf(D)} m`, "?", "", `${g}°`] };
  }],
  ["r14", ({ un }) => {
    const [a, b] = un([[20, -20], [10, -10], [50, -20], [30, -10], [-50, 50], [25, 20], [-20, -10], [40, -50], [-10, 10], [20, 30]]), c = 1 + a / 100, d = 1 + b / 100, m = rd(c * d, 4), v = rd((m - 1) * 100, 2), dit = z => (z > 0 ? "augmente" : "baisse") + " de " + abs(z) + " %", co = z => `1 ${z > 0 ? "+" : "–"} ${nf(abs(z) / 100)} = ${nf(1 + z / 100)}`;
    return { t: `Un prix ${dit(a)}, puis ${dit(b)}. Quelle est l'évolution globale, en pourcentage ?`, k: "p", v, r: (v > 0 ? "+" : "") + nf(v) + " %", u: "%", e: [["Chaque évolution multiplie le prix.", `${co(a)} ; ${co(b)}`], ["On multiplie les deux coefficients.", `${nf(c)} × ${nf(d)} = ${nf(m)}`], ["On enlève 1 pour lire l'évolution.", `${nf(m)} – 1 = ${nf(rd(m - 1, 4))}`]], s: `En tout, le prix ${dit(v)}.`, x: [[a + b, "On n'ajoute pas les pourcentages : le second se calcule sur un prix qui a déjà changé."]] };
  }],
  ["r10", ({ e, un }) => {
    const n = un([4, 9]), m = e(9, 14), y = m + un([-5, -4, -3, 3, 4, 5, 6]), T = n * m + y, v = rd(T / (n + 1), 2);
    return { t: `Un groupe de ${n} élèves a ${m} de moyenne à un contrôle. Un élève de plus le passe et obtient ${y}. Quelle est la nouvelle moyenne ?`, v, u: "", e: [["Le total des points du groupe :", `${n} × ${m} = ${n * m}`], ["Avec le nouvel élève :", `${n * m} + ${y} = ${T}`], [`On divise par ${n + 1}, car ils sont ${n + 1}.`, `${T} ÷ ${n + 1} = ${nf(v)}`]], s: `La nouvelle moyenne est ${nf(v)}.`, x: [[(m + y) / 2, `On ne fait pas la moyenne de ${m} et ${y} : ${n} élèves comptent pour ${m}, un seul pour ${y}.`], [T, `C'est le total des points. Il reste à diviser par ${n + 1}.`]], d: ["barre", "total des points", [[n * m, `${n} × ${m}`], [y, String(y)]]] };
  }],
  ["r9", ({ e }) => {
    const R = e(2, 5), B = e(1, 5), N = R + B;
    return { t: `Une urne contient ${R} boules rouges et ${B} ${B > 1 ? "boules bleues" : "boule bleue"}. On tire une boule, on la remet, puis on en tire une autre. Quelle est la probabilité de tirer deux boules rouges ?`, k: "e", r: F(R * R, N * N), e: [["Pour un tirage, on compte les rouges sur toutes les boules.", `P = ${f(R, N)}`], ["On a remis la boule : le second tirage a la même probabilité. On multiplie.", `${f(R, N)} × ${f(R, N)} = ${f(R * R, N * N)}`]].concat(simp(R * R, N * N)), s: `La probabilité de tirer deux boules rouges est ${F(R * R, N * N)}.`,
      x: [[F(R, N), "C'est la probabilité pour un seul tirage. Il en faut deux."], [F(2 * R, N), "On n'ajoute pas les probabilités : il faut rouge, puis encore rouge. On multiplie."], [F(R * (R - 1), N * (N - 1)), "On remet la boule : le second tirage se fait avec toutes les boules."]].filter(z => z[0] !== F(R * R, N * N)) };
  }],
  ["s7", ({ e }) => {
    const k = e(2, 5), x = k + e(1, 8), G = 2 * k * x + k * k;
    return { t: `Quand on ajoute ${k} cm au côté d'un carré, son aire augmente de ${G} cm². Combien mesurait le côté au départ ?`, v: x, u: "cm", e: [["On note x le côté de départ. La nouvelle aire est :", `(x + ${k})² = x² + ${2 * k}x + ${k * k}`], [`Elle dépasse l'ancienne aire, x², de ${G}.`, `${2 * k}x + ${k * k} = ${G}`], [`On enlève ${k * k} des deux côtés.`, `${2 * k}x = ${G} – ${k * k} = ${G - k * k}`], [`On divise les deux côtés par ${2 * k}.`, `x = ${G - k * k} ÷ ${2 * k} = ${x}`]], s: `Le côté mesurait ${x} cm au départ.`, x: [[x + k, "C'est le côté après. On cherche le côté au départ."], [G / k, "L'aire gagnée a trois morceaux : regarde le schéma."]].filter(z => z[0] !== x), d: ["carres", k] };
  }],
  ["r11", ({ un }) => {
    const [a, b, D] = un([[60, 30, 60], [90, 45, 90], [20, 30, 60], [12, 6, 12], [40, 60, 120], [15, 10, 30], [80, 120, 240], [30, 20, 60]]), s = D / a, t = D / b, v = 2 * D / (s + t);
    return { t: `${a >= 40 ? "Une voiture" : "Un cycliste"} parcourt ${D} km à ${a} km/h, puis revient par la même route à ${b} km/h. Quelle est sa vitesse moyenne sur l'aller-retour ?`, v, u: "km/h", e: [["Durée de l'aller, puis du retour, en heures :", `${D} ÷ ${a} = ${s} ; ${D} ÷ ${b} = ${t}`], ["Distance totale, puis durée totale :", `${D} + ${D} = ${2 * D} ; ${s} + ${t} = ${s + t}`], ["Vitesse moyenne = distance totale ÷ durée totale.", `${2 * D} ÷ ${s + t} = ${v}`]], s: `Sa vitesse moyenne est ${v} km/h.`, x: [[(a + b) / 2, "On ne fait pas la moyenne des vitesses : on roule plus longtemps à la vitesse la plus lente."]], d: ["tableau", [String(D), String(D), String(2 * D)], ["", "", ""], [], ["km", "heures"], ["aller", "retour", "en tout"]] };
  }]
],
2: [
  ["s4", ({ un }) => {
    const [a, b] = un([[25, 20], [100, 50], [60, 37.5], [300, 75], [150, 60]]), c = 1 + a / 100, i = rd(1 / c, 4);
    return { t: `Un prix augmente de ${a} %. De quel pourcentage doit-il ensuite baisser pour revenir au prix de départ ?`, v: b, u: "%", sg: 1, e: [[`Augmenter de ${a} %, c'est multiplier par :`, `1 + ${nf(a / 100)} = ${nf(c)}`], ["Pour revenir au départ, on multiplie par l'inverse.", `1 ÷ ${nf(c)} = ${nf(i)}`], ["On enlève 1 pour lire l'évolution.", `${nf(i)} – 1 = ${nf(rd(i - 1, 4))}`]], s: `Le prix doit baisser de ${nf(b)} %.`, x: [[a, a < 100 ? `${a} % du nouveau prix, c'est plus que ${a} % de l'ancien : le prix descendrait trop.` : a === 100 ? "Avec une baisse de 100 %, le prix serait nul." : `Un prix ne peut pas baisser de ${a} % : il deviendrait négatif.`], [i, "C'est le coefficient. Quelle baisse cela fait-il, en pourcentage ?"], [i * 100, "C'est ce qui reste du prix. On cherche la baisse."]].filter(z => rd(z[0], 4) !== b) };
  }],
  ["s10", ({ e }) => {
    const a = e(20, 60), b = e(3, 9), n = e(8, 20), T = a + b * n + e(1, b - 1), R = T - a;
    return { t: `Un club demande ${a} € d'inscription, puis ${b} € par séance. Avec un budget de ${T} €, combien de séances peut-on faire au maximum ?`, v: n, u: "séances", e: [["On note x le nombre de séances.", `${b}x + ${a} ≤ ${T}`], [`On enlève ${a} des deux côtés.`, `${b}x ≤ ${T} – ${a} = ${R}`], [`On divise par ${b}, positif : le sens ne change pas.`, `x ≤ ${f(R, b)} ≈ ${nf(rd(R / b, 1))}`], ["x est un nombre entier : on garde le plus grand qui convient.", `x = ${n}`]], s: `On peut faire ${n} séances au maximum.`,
      x: [[n + 1, `Avec ${n + 1} séances, on dépasse le budget.`], [rd(R / b, 1), "Un nombre de séances est entier."], [Math.floor(T / b), "Il faut d'abord enlever l'inscription."]].filter(z => z[0] !== n), d: ["barre", `${T} €`, [[a, `${a} €`], [R, `x séances à ${b} €`]]] };
  }],
  ["s1", ({ un }) => {
    const m = un([1.5, 2.4, 4.5, 6]), k = un([10, 11]), q = rd(m / 3, 2), v = Math.round(q * 10 ** (k - 8));
    return { t: `La lumière parcourt 3 × 10^{8} m par seconde. Combien de secondes met-elle pour parcourir ${nf(m)} × 10^{${k}} m ?`, v, u: "s", e: [["Durée = distance ÷ vitesse. On divise les nombres, puis les puissances de 10.", `${nf(m)} ÷ 3 = ${nf(q)} ; 10^{${k}} ÷ 10^{8} = 10^{${k - 8}}`], ["On rassemble.", `${nf(q)} × 10^{${k - 8}} = ${nf(v)}`]], s: `Elle met ${nf(v)} s.`, x: [[m * 3 * 10 ** (k + 8), "On divise la distance par la vitesse."], [q, "Il manque la puissance de 10."]] };
  }],
  ["s11", ({ e }) => {
    let a, b, c; do { a = [e(-4, 4), e(-4, 4)]; b = [e(-4, 5), e(-4, 5)]; c = [e(-4, 6), e(-4, 6)]; } while (abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 4 || abs(b[0] - a[0]) < 1 || abs(b[1] - a[1]) < 1);
    const u = [b[0] - a[0], b[1] - a[1]], d = [c[0] - u[0], c[1] - u[1]], z = [c[0] + u[0], c[1] + u[1]], p = q => `(${nf(q[0])} ; ${nf(q[1])})`;
    return { t: `On donne A${p(a)}, B${p(b)} et C${p(c)}. Quelles sont les coordonnées du point D pour que ABCD soit un parallélogramme ?`, k: "e", r: p(d), e: [["ABCD est un parallélogramme quand →{AB} = →{DC}. On calcule →{AB}, arrivée moins départ.", `${nf(b[0])} – ${P(a[0])} = ${nf(u[0])} ; ${nf(b[1])} – ${P(a[1])} = ${nf(u[1])}`], [`On cherche D pour que →{DC} = ${p(u)}. On l'enlève aux coordonnées de C.`, `${nf(c[0])} – ${P(u[0])} = ${nf(d[0])} ; ${nf(c[1])} – ${P(u[1])} = ${nf(d[1])}`]], s: `Le point D a pour coordonnées ${p(d)}.`, x: [[p(z), "Ce point donne le parallélogramme ABDC. Dans ABCD, on fait le tour dans l'ordre A, B, C, D : →{AB} = →{DC}."]] };
  }],
  ["s4", ({ un }) => {
    const [t, n] = un([[10, 2], [10, 3], [20, 2], [20, 3], [30, 2], [50, 2], [5, 2]]), c = 1 + t / 100, m = rd(c ** n, 6), v = rd((m - 1) * 100, 4);
    return { t: `Une population augmente de ${t} % par an. De quel pourcentage augmente-t-elle en ${n === 2 ? "deux" : "trois"} ans ?`, v, u: "%", e: [["Chaque année, on multiplie par :", `1 + ${nf(t / 100)} = ${nf(c)}`], [`En ${n === 2 ? "deux" : "trois"} ans, on multiplie ${n} fois.`, `${nf(c)}^{${n}} = ${nf(m)}`], ["On enlève 1 pour lire l'évolution.", `${nf(m)} – 1 = ${nf(rd(m - 1, 6))}`]], s: `Elle augmente de ${nf(v)} %.`, x: [[t * n, `Chaque année, les ${t} % se calculent sur une population plus grande : cela fait plus que ${t * n} %.`], [m * 100, "C'est la population obtenue, en % de celle du départ. On cherche l'augmentation."], [m, "C'est le coefficient. Quelle hausse cela fait-il, en pourcentage ?"]] };
  }],
  ["s5", ({ un }) => {
    const c = un([20, 50, 80, 120]), d = un([.1, .2, .5]), a = rd(c - d, 1), b = rd(c + d, 1), r = `[${nf(a)} ; ${nf(b)}]`;
    return { t: `Une machine coupe des tiges de ${c} mm. Une tige est acceptée si l'écart ne dépasse pas ${nf(d)} mm. À quel intervalle doit appartenir sa longueur, en mm ?`, k: "e", r, e: [["La plus petite longueur acceptée :", `${c} – ${nf(d)} = ${nf(a)}`], ["La plus grande :", `${c} + ${nf(d)} = ${nf(b)}`], ["Un écart exactement égal est accepté : les deux crochets se ferment.", r]], s: `La longueur doit appartenir à ${r}.`, x: [[`]${nf(a)} ; ${nf(b)}[`, `Un écart de ${nf(d)} mm exactement est accepté : les crochets se ferment.`]], d: ["ecart", String(c), nf(d)] };
  }],
  ["s9", ({ un }) => {
    let R, I, U; do { R = un([20, 25, 40, 50, 80, 100, 200, 250]); I = un([.02, .05, .1, .2, .25, .4, .5]); U = rd(R * I, 2); } while (U < 2 || U > 50 || U === R); const v = I;
    return { t: `La tension U (en volts), la résistance R (en ohms) et l'intensité I (en ampères) sont liées par U = RI. Quelle est l'intensité quand U = ${nf(U)} V et R = ${R} Ω ?`, v, u: "A", e: [["On isole I : on divise les deux côtés par R.", "I = {U/R}"], ["On remplace U et R.", `I = ${nf(U)} ÷ ${R} = ${nf(v)}`]], s: `L'intensité est ${nf(v)} A.`, x: [[R / U, "I = U ÷ R : c'est la tension qu'on divise."], [U * R, "Pour isoler I, on divise les deux côtés par R."]] };
  }],
  ["p1", ({ un }) => {
    const [a, b, v] = un([[8, 18, 12], [4, 9, 6], [9, 16, 12], [5, 20, 10], [4, 25, 10], [12, 27, 18], [8, 32, 16], [9, 25, 15], [3, 27, 9]]), A = a * b;
    return { t: `Un terrain carré a la même aire qu'un terrain rectangulaire de ${a} m sur ${b} m. Combien mesure son côté ?`, v, u: "m", e: [["L'aire du rectangle :", `${a} × ${b} = ${A}`], [`Le carré du côté vaut ${A}, et une longueur est positive.`, `√{${A}} = ${v}`]], s: `Son côté mesure ${v} m.`, x: [[(a + b) / 2, "Avec ce côté, le carré aurait le même périmètre, pas la même aire."], [A, "C'est l'aire. On cherche le côté."], [A / 4, "Le côté d'un carré est la racine carrée de son aire."]].filter(z => z[0] !== v), d: ["rect", `${b} m`, `${a} m`, "même aire"] };
  }],
  ["s4", ({ un }) => {
    const a = un([60, 40, 80, 70, 25]), b = un([45, 30, 35, 20, 60, 40].filter(z => z !== a)), v = rd(a * b / 100, 2);
    return { t: `Dans un lycée, ${a} % des élèves sont en voie générale. Parmi eux, ${b} % étudient l'espagnol. Quel pourcentage des élèves du lycée sont en voie générale et étudient l'espagnol ?`, v, u: "%", e: [[`On cherche ${b} % de ${a} % : on multiplie.`, `${nf(a / 100)} × ${nf(b / 100)} = ${nf(v / 100)}`], ["On écrit le résultat en pourcentage.", `${nf(v / 100)} × 100 = ${nf(v)}`]], s: `Cela fait ${nf(v)} % des élèves du lycée.`, x: [[a + b, `On n'ajoute pas : les ${b} % se prennent sur une partie des élèves seulement.`], [b, `Ces ${b} % ne portent que sur la voie générale.`], [v / 100, "Il reste à l'écrire en pourcentage."]], d: ["barre", "tout le lycée : 100 %", [[a, `générale : ${a} %`], [100 - a, "", "vide"]]] };
  }],
  ["p1", ({ un }) => {
    const t = un([2, 3, 4, 5]), h = 5 * t * t;
    return { t: `Un objet tombe d'une hauteur de ${h} m. Au bout de t secondes, il est à h(t) = ${h} – 5t² mètres du sol. Au bout de combien de secondes touche-t-il le sol ?`, v: t, u: "s", e: [["Au sol, la hauteur vaut 0.", `${h} – 5t² = 0`], ["On isole t².", `t² = ${h} ÷ 5 = ${t * t}`], ["Une durée est positive : on garde la solution positive.", `t = √{${t * t}} = ${t}`]], s: `Il touche le sol au bout de ${t} s.`, x: [[t * t, "C'est t². Il reste à prendre la racine carrée."], [h, "C'est la hauteur de départ."]] };
  }],
  ["l2", ({ e, un }) => {
    const b = un([.5, 1, 2]), k = un([.5, 1, 1.5, 2]), c = b + k, x = 2 * e(3, 8), a = k * x, co = z => (z === 1 ? "" : nf(z)) + "x";
    return { t: `Pour un téléphone, le forfait A coûte ${nf(a)} € par mois, plus ${eur(b)} par Go. Le forfait B coûte ${eur(c)} par Go, sans abonnement. Pour combien de Go les deux forfaits coûtent-ils le même prix ?`, v: x, u: "Go", e: [["On note x le nombre de Go. On veut le même prix.", `${nf(a)} + ${co(b)} = ${co(c)}`], [`On enlève ${co(b)} des deux côtés.`, `${nf(a)} = ${co(k)}`]].concat([[k === 1 ? "On échange les deux côtés." : `On divise les deux côtés par ${nf(k)}.`, `x = ${k === 1 ? "" : `${nf(a)} ÷ ${nf(k)} = `}${x}`]]), s: `Les deux forfaits coûtent le même prix pour ${x} Go.`, x: [[rd(a / c, 1), "Avec le forfait A, on paie aussi chaque Go."]].filter(z => z[0] !== x) };
  }],
  ["s11", ({ e, un }) => {
    const x = e(-3, 3), y = e(-3, 3), [u, v] = un([[3, 4], [4, 2], [2, 5], [3, 1]]), n = u * u + v * v, q = (a, b) => `(${nf(a)} ; ${nf(b)})`;
    return { t: `Dans un repère orthonormé, A${q(x, y)}, B${q(x + u, y + v)} et C${q(x + u - v, y + v + u)}. Montrer que le triangle ABC est rectangle isocèle en B.`, k: "d", r: "", e: [["On calcule les carrés des trois longueurs.", `AB² = ${u * u} + ${v * v} = ${n} ; BC² = ${v * v} + ${u * u} = ${n} ; AC² = ${(u - v) ** 2} + ${(u + v) ** 2} = ${2 * n}`], ["AB = BC, donc ABC est isocèle en B. On compare :", `AB² + BC² = ${2 * n} = AC²`]], s: "D'après la réciproque du théorème de Pythagore, ABC est rectangle isocèle en B." };
  }, 1]
]
};

/* ---------- lire, tirer ---------- */
function tirage(g) {
  let s = g | 0; const R = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { e: (a, b) => a + Math.floor(R() * (b - a + 1)), un: L => L[Math.floor(R() * L.length)] };
}
const FORME = /^#([2-6])\.(\d{1,2})\.(\d{1,7})$/;
function lire(id) {
  const m = FORME.exec(id), M = m && MODELES[m[1]][+m[2]]; if (!M) return null;
  const p = M[1](tirage(+m[3])); p.id = id; p.c = M[0]; p.cl = +m[1]; p.k = p.k || "n"; p.x = p.x || [];
  p.e = p.e.map(([t, c]) => ({ t, c: c || "" }));
  if (typeof p.v === "number") p.v = rd(p.v, 9);
  if (p.u && abs(p.v) < 2 && /^(élèves|boîtes|pages|cartes|buts|séances|gouttes|bouquets|entrées)$/.test(p.u)) p.u = p.u.slice(0, -1);
  if (!p.r) p.r = p.u === "€" ? eur(p.v) : nf(p.v) + (p.u ? (p.u === "°" ? "" : " ") + p.u : "");
  p.nu = typeof p.v === "number" && p.k === "n" ? nf(p.v) : p.r; /* la réponse sans son unité, pour le correcteur du site */
  p.x = p.x.map(z => (typeof z[0] === "number" ? [rd(z[0], 9), z[1]] : z)).filter(z => (typeof z[0] === "string" ? z[0] !== p.r : abs(z[0] - p.v) > 1e-9));
  return p;
}
const combien = cl => MODELES[cl].length;
const chapitre = id => { const m = FORME.exec(id), M = m && MODELES[m[1]][+m[2]]; return M ? M[0] : ""; };
/* papier : 1 si le problème est à imprimer (les démonstrations sont alors permises) */
function tire(cl, ok, papier, hasard) {
  const R = hasard || Math.random, T = MODELES[cl].map((M, i) => [M[0], i, M[2]]).filter(z => papier || !z[2]), L = T.filter(z => !ok || ok(z[0])), C = L.length ? L : T;
  return "#" + cl + "." + C[Math.floor(R() * C.length)][1] + "." + Math.floor(R() * 1e6);
}

/* ---------- juger une réponse : { ok, mot } ; mot = conseil d'écriture, rien n'est compté faux ; null = au correcteur du site de décider ---------- */
const UNITES = /^(km\/h|mm|cm|dm|m|km|g|kg|L|cL|mL|€|%|°C|°|min|h|s|A|V|Go)([²³23]?)(?![a-zà-ÿ])/i;
const lit = t => +t.replace(/\s/g, "").replace(/[–−—]/g, "-").replace(",", ".");
function juste(p, saisie) {
  let s = String(saisie).trim().replace(/[\u00a0\u202f]/g, " ").replace(/[−—-]/g, "–").replace(/\s*\.$/, "");
  if (p.k === "h") {
    const m = /(\d{1,2})\s*(?:h(?:eures?)?|:)\s*(?:et\s*)?(\d{1,2})?/i.exec(s);
    if (!m) return { ok: false, mot: /^\d+([,.]\d+)?$/.test(s) ? "Écris l'heure comme ceci : 15 h 30." : "" };
    return { ok: +m[1] * 60 + +(m[2] || 0) === p.v, mot: "" };
  }
  if (p.k === "e") return null;
  if (p.u === "") s = s.replace(/^(\d+(?:[.,]\d+)?)\s*\/\s*20$/, "$1"); /* une note : 15/20 */
  if (s.includes("=")) s = s.slice(s.lastIndexOf("=") + 1).trim();
  if (s.includes("≈")) s = s.slice(s.lastIndexOf("≈") + 1).trim();
  if (/[×÷*\/^√+]|\d\s*–\s*\d|\d\s*x\s*\d/.test(s.replace(/km\/h/, "").replace(/^\+/, ""))) return null;
  const N = [...s.matchAll(/(–\s*)?\d+(?:\s\d{3})*(?:[.,]\d+)?/g)]; if (N.length !== 1) return { ok: false, mot: N.length ? "Écris seulement le résultat." : "" };
  const v = lit(N[0][0]), apres = s.slice(N[0].index + N[0][0].length).trim();
  if (p.k === "p") {
    const sens = /baiss|dimin|réduc|moins/i.test(s) ? -1 : /augm|hauss|plus/i.test(s) ? 1 : 0, x = sens ? sens * abs(v) : v;
    if (abs(x - p.v) < 1e-6) return { ok: true, mot: "" };
    return { ok: false, mot: abs(abs(v) - abs(p.v)) < 1e-6 && !sens && v > 0 ? "Est-ce une hausse ou une baisse ? Écris +" + nf(abs(v)) + " % ou –" + nf(abs(v)) + " %." : "" };
  }
  const x = p.sg ? abs(v) : v, bon = abs(x - p.v) < 1e-6 || (p.ex !== undefined && abs(x - p.ex) <= p.pas / 2 + 1e-9);
  if (bon) {
    const m = UNITES.exec(apres), n = m && p.u && UNITES.exec(p.u), c = z => (z[1] + z[2]).toLowerCase().replace("2", "²").replace("3", "³");
    if (m && n && c(m) !== c(n) && !(p.u === "€" && /^e/i.test(apres))) return { ok: true, mot: "Le nombre est juste, mais vérifie l'unité." };
  }
  return { ok: bon, mot: "" };
}
/* une erreur fréquente reconnue : le conseil, ou "" ; egal(attendu, saisie) compare deux écritures (correcteur du site) */
function piege(p, saisie, egal) {
  for (const [z, conseil] of p.x) {
    if (typeof z === "string") { if (egal && egal(z, saisie)) return conseil; continue; }
    const q = { k: p.k === "h" ? "h" : "n", v: z, u: "" }, J = juste(q, saisie); if (J && J.ok) return conseil;
  }
  return "";
}
/* l'exemple à finir : les mêmes étapes, réponse cachée */
function aFinir(p) {
  const S = p.e.slice(0, -1), d = p.e[p.e.length - 1], m = /^(.*[=≈]) ([^=≈]*)$/.exec(d.c), n = m && /^–?\d[\d ]*(?:,\d+)?/.exec(m[2]);
  if (d.c === p.r || d.c === p.nu) return S.concat({ t: d.t, c: "?" });
  if (m && (m[2] === p.r || (p.k === "n" && n && abs(lit(n[0]) - p.v) < 1e-9))) return S.concat({ t: d.t, c: m[1] + " ?" });
  return p.e.concat({ t: "À toi de conclure.", c: "?" + (p.u ? " " + p.u : "") });
}
/* pour la feuille imprimée : le corrigé en une phrase par étape */
const corrige = p => p.e.map(z => z.t + (z.c ? " " + z.c + "." : "")).join(" ") + " " + p.s;

/* chapitres utiles aux problèmes d'une classe (sans les démonstrations) */
const chapitres = cl => MODELES[cl].filter(M => !M[2]).map(M => M[0]);

return { lire, tire, juste, piege, aFinir, corrige, combien, chapitre, chapitres, classes: Object.keys(MODELES).map(Number) };
});
