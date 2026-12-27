/* Fiches de calcul : la solution pas à pas de chaque question.

   Etapes.etapes(énoncé, réponse, chapitre) → [{t: phrase, c: calcul}, …] ou null si la forme n'est pas reconnue.
   Etapes.aFinir(énoncé, réponse, chapitre) → les mêmes étapes, arrêtées à la réponse, qui est remplacée par « ? ».
   Etapes.durete(énoncé, réponse, chapitre) → un nombre : plus il est grand, plus la question demande de travail.

   L'énoncé est celui des générateurs de index.html (sans « Résoudre : » devant). Écriture : « – » pour moins,
   {a/b} pour une fraction, ^{n} pour un exposant, √n ou √{…} pour une racine.
   Ce fichier ne dépend de rien : il marche dans le navigateur et dans Node.
   tests/etapes.js tire des milliers de questions, et tests/etapes_verif.py refait chaque calcul avec un autre programme. */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.Etapes = fabrique();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";

/* ---------- écrire et lire les nombres ---------- */
const M = "–"; /* signe moins des énoncés */
const abs = Math.abs;
const pgcd = (a, b) => (b ? pgcd(b, a % b) : abs(a));
const ppcm = (a, b) => (a / pgcd(a, b)) * b;
const esp = t => String(t).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const nf = x => {
  x = Math.round(x * 1e6) / 1e6;
  const [i, d] = String(abs(x)).split(".");
  return (x < 0 ? M : "") + esp(i) + (d ? "," + d : "");
};
const pn = t => +String(t).replace(/\s/g, "").replace(/[–−]/g, "-").replace(",", ".");
const P = x => (x < 0 ? "(" + nf(x) + ")" : nf(x)); /* entre parenthèses s'il est négatif */
const nbDec = x => (String(Math.round(abs(x) * 1e6) / 1e6).split(".")[1] || "").length;
const e = (t, c) => ({ t: t, c: c || "" });
const rangs = n => (n === 1 ? "1 rang" : n + " rangs");
const pl = (n, m) => n + " " + m + (n > 1 ? "s" : "");
const eur = x => nf(Math.round(x * 100) / 100).replace(/,(\d)$/, ",$10") + " €";
const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
const liste = L => (L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " et " + L[L.length - 1]);

/* ---------- fractions : [numérateur, dénominateur], dénominateur positif ---------- */
const Q = (n, d) => { d = d === undefined ? 1 : d; if (d < 0) { n = -n; d = -d; } const g = pgcd(n, d) || 1; return [n / g, d / g]; };
const fb = (n, d) => (d === 1 ? nf(n) : (n < 0 ? M : "") + "{" + esp(abs(n)) + "/" + esp(d) + "}"); /* telle quelle, sans simplifier */
const fq = r => fb(r[0], r[1]);
const Pq = r => (r[0] < 0 ? "(" + fq(r) + ")" : fq(r));
const plus = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const fois = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const oppo = a => [-a[0], a[1]];
const sur = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const lireF = t => {
  t = t.trim().replace(/^\((.*)\)$/, "$1");
  const m = /^(–?)\{([\d ]+)\/([\d ]+)\}$/.exec(t);
  return m ? [(m[1] ? -1 : 1) * pn(m[2]), pn(m[3])] : [pn(t), 1];
};
/* une ligne de plus si la fraction se simplifie */
function simplifie(n, d) {
  const g = pgcd(n, d);
  if (d === 1 || g === 1) return [];
  return [e(d / g === 1 ? (d === g && abs(n) === d ? "Autant de parts en haut qu'en bas : cela fait " + (n < 0 ? "–1." : "1 entier.") : "La division tombe juste.") : "On simplifie : on divise en haut et en bas par " + g + ".", fb(n, d) + " = " + fb(n / g, d / g))];
}

/* ---------- additionner deux nombres relatifs ---------- */
const suite = (a, b) => nf(a) + (b < 0 ? " – " + nf(-b) : " + " + nf(b));
function ajoute(a, b, debut) {
  const s = Math.round((a + b) * 1e6) / 1e6, c = suite(a, b) + " = " + nf(s), D = debut ? debut + " " : "";
  if (a === 0 || b === 0 || (a > 0 && b > 0)) return e(debut || "On ajoute.", c);
  if (a > 0 && s >= 0) return e(debut || "On soustrait.", c);
  if (s === 0) return e(D + maj(nf(a)) + " et " + nf(b) + " sont opposés : ils s'annulent.", c);
  if (a < 0 && b < 0) return e(D + "Deux nombres négatifs : " + nf(-a) + " + " + nf(-b) + " = " + nf(-s) + ", et le signe reste –.", c);
  const g = abs(a) > abs(b) ? a : b, p = g === a ? b : a;
  return e(D + "Signes contraires : " + nf(abs(g)) + " – " + nf(abs(p)) + " = " + nf(abs(s)) + ". On garde le signe de " + nf(g) + ", le plus loin de zéro.", c);
}
/* a + b ou a – b, avec b écrit entre parenthèses s'il est négatif */
function relatif(a, op, b, debut) {
  const v = op === "+" ? b : -b, D = debut ? debut + " " : "";
  if (b < 0) return [e(D + (op === "+" ? "Ajouter " + nf(b) + ", c'est enlever " + nf(-b) + "." : "Enlever " + nf(b) + ", c'est ajouter " + nf(-b) + "."), nf(a) + " " + (op === "+" ? "+" : M) + " " + P(b) + " = " + suite(a, v)), ajoute(a, v)];
  return [ajoute(a, v, debut)];
}
/* produit ou quotient de deux relatifs */
function produit(a, op, b, debut) {
  const r = op === "×" ? a * b : a / b, D = debut ? debut + " " : "", neg = (a < 0) + (b < 0);
  const s = neg === 2 ? "Deux nombres négatifs : le résultat est positif." : neg === 1 && r !== 0 ? "Un seul nombre négatif : le résultat est négatif." : "";
  return e((D + s).trim() || (op === "×" ? "On multiplie." : "On divise."), P(a) + " " + op + " " + P(b) + " = " + nf(r));
}

/* ---------- calcul avec priorités : + – × ÷ ² ³ et parenthèses ---------- */
function arbre(t) {
  const J = t.match(/\d[\d ]*(?:,\d+)?|[()+–×÷²³]/g).map(x => x.trim());
  let i = 0;
  const E = () => { let g = T(); while (J[i] === "+" || J[i] === M) { const o = J[i++]; g = { o, g, d: T() }; } return g; };
  const T = () => { let g = F(); while (J[i] === "×" || J[i] === "÷") { const o = J[i++]; g = { o, g, d: F() }; } return g; };
  const F = () => {
    let b;
    if (J[i] === M) { i++; b = { v: -pn(J[i++]) }; }
    else if (J[i] === "(") { i++; b = E(); i++; if (b.o) b.par = 1; }
    else b = { v: pn(J[i++]) };
    if (J[i] === "²" || J[i] === "³") b = { p: J[i++] === "²" ? 2 : 3, b };
    return b;
  };
  return E();
}
function calculer(t) {
  const S = [], A = arbre(t);
  const nbop = n => (n.o ? 1 + nbop(n.g) + nbop(n.d) : n.p ? 1 + nbop(n.b) : 0), tot = nbop(A);
  let fait = 0;
  let avant = "";
  const mot = () => { fait++; return tot === 1 ? "" : fait === 1 ? "D'abord" : fait === tot && tot > 2 ? "Enfin" : "Puis"; };
  const nom = (o, n) => { const x = o === avant ? "l'autre " + n.replace(/^l'|^la |^le /, "") : n; avant = o; return x; };
  const NOM = { "+": "l'addition", "–": "la soustraction", "×": "la multiplication", "÷": "la division" };
  const val = n => {
    if (n.v !== undefined) return n.v;
    if (n.p) {
      const b = val(n.b), m = mot(), r = Math.pow(b, n.p), x = P(b);
      S.push(e(m ? m + " " + nom("p", n.p === 2 ? "le carré" : "le cube") + "." : n.p === 2 ? "Au carré : le nombre multiplié par lui-même." : "Au cube : un produit de trois facteurs égaux.", x + (n.p === 2 ? "²" : "³") + " = " + (n.p === 2 ? x + " × " + x : x + " × " + x + " × " + x) + " = " + nf(r)));
      return r;
    }
    const a = val(n.g), b = val(n.d), m = mot(), q = m ? m + (n.par ? " la parenthèse." : " " + nom(n.o, NOM[n.o]) + ".") : ""; if (n.par) avant = "";
    if (n.o === "×" || n.o === "÷") { S.push(produit(a, n.o, b, q)); return n.o === "×" ? a * b : a / b; }
    relatif(a, n.o, b, q).forEach(s => S.push(s));
    return Math.round((n.o === "+" ? a + b : a - b) * 1e6) / 1e6;
  };
  val(A);
  return S;
}

/* ---------- pourcentage d'un nombre, comme on le fait de tête ---------- */
function pourcent(t, n) {
  const v = t * n / 100, N = nf(n), f = [], de = " de " + N;
  if (t === 100) return [e("100 %, c'est le tout.", "100 %" + de + " = " + N)];
  if (t > 100) return pourcent(t - 100, n).concat(e("On ajoute 100 %, c'est-à-dire " + N + ".", N + " + " + nf(v - n) + " = " + nf(v)));
  if (t === 50) return [e("50 %, c'est la moitié.", N + " ÷ 2 = " + nf(v))];
  if (t === 25) return [e("25 %, c'est le quart.", N + " ÷ 4 = " + nf(v))];
  if (t === 75) return [e("25 %, c'est le quart.", N + " ÷ 4 = " + nf(n / 4)), e("75 %, c'est 3 fois 25 %.", "3 × " + nf(n / 4) + " = " + nf(v))];
  if (t === 1) return [e("1 %, c'est le centième.", N + " ÷ 100 = " + nf(v))];
  if (t % 10 === 0 || t % 5 === 0) {
    const d = n / 10, k = Math.floor(t / 10);
    f.push(e("10 %, c'est le dixième.", N + " ÷ 10 = " + nf(d)));
    if (t === 5) return f.concat(e("5 %, c'est la moitié de 10 %.", nf(d) + " ÷ 2 = " + nf(v)));
    if (k > 1) f.push(e(10 * k + " %, c'est " + k + " fois 10 %.", k + " × " + nf(d) + " = " + nf(k * d)));
    if (t % 10) { f.push(e("5 %, c'est la moitié de 10 %.", nf(d) + " ÷ 2 = " + nf(d / 2))); f.push(e(10 * k + " % + 5 % = " + t + " %.", nf(k * d) + " + " + nf(d / 2) + " = " + nf(v))); }
    return f;
  }
  return [e("1 %, c'est le centième.", N + " ÷ 100 = " + nf(n / 100)), e(t + " %, c'est " + t + " fois 1 %.", t + " × " + nf(n / 100) + " = " + nf(v))];
}
/* « a sur b » en pourcentage */
function enPourcent(a, b, A) {
  if (100 % b === 0 && b < 100) return [e("On cherche combien cela fait sur 100. On multiplie en haut et en bas par " + 100 / b + ".", "{" + a + "/" + b + "} = {" + nf(a * 100 / b) + "/100}"), e("« Sur 100 », c'est « pour cent ».", "{" + nf(a * 100 / b) + "/100} = " + A)];
  if (b === 100) return [e("« Sur 100 », c'est « pour cent ».", "{" + a + "/100} = " + A)];
  if (b % 100 === 0) return [e("On cherche combien cela fait sur 100. On divise en haut et en bas par " + b / 100 + ".", "{" + a + "/" + b + "} = {" + nf(a * 100 / b) + "/100}"), e("« Sur 100 », c'est « pour cent ».", "{" + nf(a * 100 / b) + "/100} = " + A)];
  return [e("On divise.", a + " ÷ " + b + " = " + nf(a / b)), e("On multiplie par 100 pour avoir des pour cent.", nf(a / b) + " × 100 = " + nf(a / b * 100) + ", donc " + A)];
}

/* ---------- polynômes en x : p[i] est le coefficient de xⁱ, en fraction ---------- */
const zero = [0, 1];
const norm = p => { const r = p.slice(); while (r.length > 1 && !r[r.length - 1][0]) r.pop(); return r; };
const pAdd = (a, b) => norm(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => plus(a[i] || zero, b[i] || zero)));
const pNeg = a => a.map(oppo);
const pMul = (a, b) => { const r = Array.from({ length: a.length + b.length - 1 }, () => zero); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = plus(r[i + j], fois(x, y)); })); return norm(r); };
const k = (p, i) => (p[i] || zero);
const estNul = p => p.every(c => !c[0]);
/* écrire une somme de termes [coefficient, "x²" | "x" | ""] */
function somme(T) {
  let s = "";
  T.forEach(([c, v]) => {
    if (!c[0]) return;
    const n = (abs(c[0]) === 1 && v ? "" : esp(abs(c[0]))) + v, corps = c[1] === 1 ? n : "{" + n + "/" + c[1] + "}";
    s += s ? (c[0] < 0 ? " – " : " + ") + corps : (c[0] < 0 ? M : "") + corps;
  });
  return s || "0";
}
const VAR = ["", "x", "x²", "x³"];
const pol = p => somme(p.map((c, i) => [c, VAR[i]]).reverse());
/* lire une expression en x : 3x² – 5x + 2, 2(x – 3) – 4, (x + 1)(2x – 3), (x + 2)², x/3 + 5 */
function lirePol(t) {
  const J = t.match(/\d+|x|[()+–\/×²³]/g); let i = 0;
  const E = () => { let v = J[i] === M ? (i++, pNeg(T())) : T(); while (J[i] === "+" || J[i] === M) v = J[i++] === "+" ? pAdd(v, T()) : pAdd(v, pNeg(T())); return v; };
  const T = () => { let v = F(); while (i < J.length && !/^[+–)]$/.test(J[i])) { if (J[i] === "/") { i++; const d = +J[i++]; v = v.map(c => fois(c, [1, d])); } else { if (J[i] === "×") i++; v = pMul(v, F()); } } return v; };
  const F = () => {
    let b;
    if (J[i] === "(") { i++; b = E(); i++; } else if (J[i] === "x") { i++; b = [zero, [1, 1]]; } else b = [[+J[i++], 1]];
    if (J[i] === "²") { i++; b = pMul(b, b); } else if (J[i] === "³") { i++; b = pMul(pMul(b, b), b); }
    return b;
  };
  return norm(E());
}
/* termes d'une somme sans parenthèses, avec leur signe : « 3x – 5 + 2x » → ["3x","–5","2x"] */
const termes = t => t.replace(/^–/, "–").split(/ (?=[+–] )/).map(x => x.replace(/^([+–]) /, (_, s) => (s === "+" ? "" : M)));
const val = r => (r[1] === 1 ? nf(r[0]) : fq(r));

/* développe ce qui a des parenthèses, un produit à la fois */
function developper(t) {
  const S = [];
  /* morceaux au premier niveau, séparés par + ou – */
  const G = []; let cur = "", d = 0;
  for (const m of t.match(/ [+–] |./g)) { const c = m.trim() || m; if (c === "(") d++; if (c === ")") d--; if (d === 0 && / [+–] /.test(m)) { G.push(cur); cur = m; } else cur += m; }
  G.push(cur);
  const dev = [];
  G.forEach(g => {
    const brut = g.replace(/^ [+–] /, "").replace(/^–(?=[(])/, "");
    const moins = / – /.test(g.slice(0, 3)) || (/^–\(/.test(g));
    let m;
    if ((m = /^\(([^()]*)\)²$/.exec(brut))) {
      const p = lirePol(m[1]), a = k(p, 1), b = k(p, 0), r = pMul(p, p);
      S.push(e("Identité remarquable : (a " + (b[0] < 0 !== a[0] < 0 ? M : "+") + " b)² = a² " + (b[0] < 0 !== a[0] < 0 ? M : "+") + " 2ab + b².", brut + " = " + pol(r)));
      dev.push([moins, r, 1]);
    } else if ((m = /^\(([^()]*)\)\(([^()]*)\)$/.exec(brut))) {
      const p = lirePol(m[1]), q = lirePol(m[2]), r = pMul(p, q);
      if (estNul(pAdd(p, [oppo(k(q, 0)), k(q, 1)])) === false && k(p, 1)[0] === k(q, 1)[0] && k(p, 0)[0] === -k(q, 0)[0] && k(p, 0)[0]) S.push(e("Identité remarquable : (a + b)(a – b) = a² – b².", brut + " = " + pol(r)));
      else {
        const T1 = [[k(p, 1), "x"], [k(p, 0), ""]], T2 = [[k(q, 1), "x"], [k(q, 0), ""]], L = [];
        T1.forEach(x => T2.forEach(y => L.push([fois(x[0], y[0]), VAR[x[1].length + y[1].length]])));
        S.push(e("Chaque terme de la première parenthèse multiplie chaque terme de la seconde.", brut + " = " + somme(L)));
        S.push(e("On regroupe les x.", somme(L) + " = " + pol(r)));
      }
      dev.push([moins, r, 1]);
    } else if ((m = /^(–?)(\d*)(x?)\(([^()]*)\)$/.exec(brut))) {
      const f = [[(m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * (moins ? -1 : 1), 1]], fx = m[3] ? pMul(f, [zero, [1, 1]]) : f, p = lirePol(m[4]), r = pMul(fx, p), s = pol(fx);
      const seul = !m[2] && !m[3], T = termes(m[4]).map(lirePol), tx = p => { const u = pol(p); return u[0] === M ? "(" + u + ")" : u; };
      if (seul) S.push(e("Un signe – devant la parenthèse : on change tous les signes.", M + "(" + m[4] + ") = " + pol(r)));
      else {
        S.push(e("Le " + s + " multiplie chaque terme de la parenthèse.", T.map(p => s + " × " + tx(p) + " = " + pol(pMul(fx, p))).join(" ; ")));
        if (G.length === 1) S.push(e("On rassemble.", t + " = " + pol(r)));
      }
      dev.push([false, r, 0]);
    } else dev.push([false, pAdd([zero], lirePol(g.replace(/^ \+ /, "").replace(/^ – /, M))), 0]);
  });
  const tot = dev.reduce((s, [m, p]) => pAdd(s, m ? pNeg(p) : p), [zero]);
  if (G.length === 1 && dev[0][0]) S.push(e("Le signe – devant change tous les signes.", t + " = " + pol(tot)));
  if (G.length > 1) {
    if (dev.some(x => x[0])) S.push(e("Le signe – devant change tous les signes de ce qu'on enlève.", ""));
    S.push(e(dev.some(([, p]) => k(p, 2)[0]) ? "On regroupe : les x² ensemble, les x ensemble, les nombres ensemble." : "On regroupe : les x ensemble, les nombres ensemble.", dev.map(([m, p], i) => { const u = pol(m ? pNeg(p) : p); return i ? (u[0] === M ? " – " + u.slice(1) : " + " + u) : u; }).join("") + " = " + pol(tot)));
  }
  return { S, p: tot };
}

/* ---------- équations et inéquations du premier degré ---------- */
const RET = { "<": ">", ">": "<", "≤": "≥", "≥": "≤", "=": "=" };
const enleve = (c, v) => (c[0] < 0 ? "On ajoute " : "On enlève ") + (v ? somme([[[abs(c[0]), c[1]], v]]) : val([abs(c[0]), c[1]])) + " des deux côtés.";
/* une expression où x prend la valeur v : « 3x – 5 » → « 3 × (–2) – 5 » */
const remplace = (t, v) => t.replace(/(\d)\(/g, "$1 × (").replace(/(\d)x/g, "$1 × x").replace(/x\/(\d+)/, "x ÷ $1").replace(/x/g, (_, i, u) => (v < 0 && i && !/\($/.test(u.slice(0, i)) ? P(v) : nf(v)));
const evalue = (t, v) => lirePol(t).reduce((n, c, i) => n + c[0] / c[1] * Math.pow(v, i), 0);
function lineaire(t, verif) {
  const m = /^(.*) (=|<|>|≤|≥) (.*)$/.exec(t), S = []; let g = m[1], d = m[3], s = m[2];
  let L = lirePol(g), R = lirePol(d);
  const ligne = () => pol(L) + " " + s + " " + pol(R);
  if (/\(/.test(t)) {
    [g, d].forEach(u => { if (/\(/.test(u)) { const D = developper(u); D.S.filter(x => x.c && x.t !== "On rassemble.").forEach(x => S.push(x)); } });
    S.push(e("On réécrit avec les parenthèses développées.", ligne()));
  } else {
    const plusieurs = [g, d].some(u => { const T = termes(u); return T.filter(x => /x/.test(x)).length > 1 || T.filter(x => !/x/.test(x)).length > 1; });
    if (plusieurs) S.push(e("On réduit chaque côté.", ligne()));
  }
  const echange = () => { [L, R] = [R, L]; s = RET[s]; S.push(e(s === "=" ? "On échange les deux côtés, pour avoir x à gauche." : "On échange les deux côtés : le sens de l'inégalité se retourne aussi.", ligne())); };
  if (k(L, 1)[0] && k(R, 1)[0]) { /* dans une équation, on garde les x là où il y en a le plus : le nombre devant x reste positif */
    const l = k(L, 1), d = k(R, 1), c = s === "=" && l[0] * d[1] < d[0] * l[1] ? l : d;
    L = pAdd(L, [zero, oppo(c)]); R = pAdd(R, [zero, oppo(c)]);
    S.push(e(enleve(c, "x"), ligne()));
  }
  if (!k(L, 1)[0] && k(R, 1)[0]) echange();
  const a = k(L, 1);
  if (!a[0]) {
    const vrai = estNul(pAdd(L, pNeg(R)));
    S.push(e(vrai ? "Il n'y a plus de x, et l'égalité est toujours vraie : tous les nombres conviennent." : "Il n'y a plus de x, et " + pol(L) + " n'est pas égal à " + pol(R) + " : il n'y a aucune solution."));
    return S;
  }
  if (k(L, 0)[0]) { const c = k(L, 0), d = k(R, 0); L = [zero, a]; R = pAdd(R, [oppo(c)]); S.push(e(enleve(c), pol(L) + " " + s + " " + (d[0] ? val(d) + (c[0] < 0 ? " + " : " – ") + val([abs(c[0]), c[1]]) + " = " : "") + val(k(R, 0)))); }
  const b = k(R, 0), x = sur(b, a);
  if (a[1] !== 1 && a[0] === 1) S.push(e("On multiplie les deux côtés par " + a[1] + ".", "x " + s + " " + a[1] + " × " + Pq(b) + " = " + fq(x)));
  else if (a[0] === -1 && a[1] === 1) { s = RET[s]; S.push(e(s === "=" ? "On change le signe des deux côtés." : "On change le signe des deux côtés : le sens de l'inégalité change.", "x " + s + " " + fq(x))); }
  else if (!(a[0] === 1 && a[1] === 1)) {
    if (a[0] < 0) s = RET[s];
    const brut = b[0] % a[0] ? fb(b[0] * Math.sign(a[0]), abs(a[0])) : "", fin = fq(x);
    const mil = nf(b[0]) + " ÷ " + P(a[0]) + " = " + (brut && brut !== fin ? brut + " = " : "");
    S.push(e("On divise les deux côtés par " + nf(a[0]) + (s !== "=" && a[0] < 0 ? ", un nombre négatif : le sens de l'inégalité change." : "."), "x " + s + " " + mil + fin));
  }
  if (verif && x[1] === 1 && !/^x = /.test(t)) {
    const v = x[0], G = remplace(g, v), D = remplace(d, v), n = nf(evalue(g, v));
    S.push(e("On vérifie : avec x = " + nf(v) + ", les deux côtés doivent être égaux.", /x/.test(g) && /x/.test(d) ? G + " = " + n + " ; " + D + " = " + n : /x/.test(g) ? G + " = " + d : D + " = " + g));
  }
  return S;
}

/* ---------- racines carrées ---------- */
function carre(n) { let s = 1, r = n; for (let q = 2; q * q <= r; q++) while (r % (q * q) === 0) { r /= q * q; s *= q; } return [s, r]; }
const rac = (c, r) => (r === 1 ? nf(c) : (c === 1 ? "" : c === -1 ? M : nf(c)) + "√" + r);
function simplRac(n) {
  const [s, r] = carre(n);
  if (r === 1) return [e(s + "² = " + s * s + ".", "√" + n + " = " + s)];
  if (s === 1) return [];
  return [e("Le plus grand carré qui divise " + n + " est " + s * s + ".", n + " = " + s * s + " × " + r), e("√" + s * s + " = " + s + ".", "√" + n + " = √" + s * s + " × √" + r + " = " + rac(s, r))];
}

/* ---------- puissances ---------- */
const ex = n => "^{" + nf(n) + "}";
/* décale la virgule d'un nombre écrit en français, sans perte de chiffres */
function decale(t, n) {
  const neg = /^–/.test(t), [i, d] = t.replace(/[–\s]/g, "").split(","), c = i + (d || ""); let p = i.length + n, s = c;
  if (p <= 0) { s = "0".repeat(1 - p) + s; p = 1; }
  if (p > s.length) s += "0".repeat(p - s.length);
  const I = s.slice(0, p).replace(/^0+(?=\d)/, ""), D = s.slice(p).replace(/0+$/, "");
  return (neg ? M : "") + esp(I) + (D ? "," + D : "");
}
function puissances(q, A) {
  let m;
  if ((m = /^(\S+?)\^\{(–?\d+)\} ([×÷]) \1\^\{(–?\d+)\} =$/.exec(q))) {
    const a = pn(m[2]), b = pn(m[4]), f = m[3] === "×", r = f ? a + b : a - b, S = [e(f ? "On multiplie : on ajoute les exposants, les petits chiffres en haut." : "On divise : on soustrait les exposants, les petits chiffres en haut.", nf(a) + (f ? " + " : " – ") + P(b) + " = " + nf(r))];
    S.push(e(r === 0 ? "Un nombre à la puissance 0 vaut 1." : r === 1 ? "La puissance 1, c'est le nombre lui-même." : "On garde " + m[1] + ", avec ce nouveau petit chiffre.", m[1] + ex(a) + " " + m[3] + " " + m[1] + ex(b) + " = " + (r === 0 || r === 1 ? m[1] + ex(r) + " = " : "") + A));
    return S;
  }
  if ((m = /^\((\d+|[ax])\^\{(–?\d+)\}\)\^\{(–?\d+)\} =$/.exec(q))) {
    const a = pn(m[2]), b = pn(m[3]);
    return [e((b > 1 && b < 5 ? m[1] + ex(a) + " est écrit " + b + " fois. " : "") + "On multiplie les exposants, les petits chiffres en haut.", P(a) + " × " + P(b) + " = " + nf(a * b)), e("On garde " + m[1] + ".", "(" + m[1] + ex(a) + ")" + ex(b) + " = " + A)];
  }
  if ((m = /^\((\d+)([ax])\)\^\{(\d)\} =$/.exec(q))) return [e("L'exposant porte sur les deux facteurs.", "(" + m[1] + m[2] + ")" + ex(+m[3]) + " = " + m[1] + ex(+m[3]) + " × " + m[2] + ex(+m[3])), e("On calcule le nombre.", m[1] + ex(+m[3]) + " = " + nf(Math.pow(+m[1], +m[3])) + ", donc " + A)];
  if ((m = /^10\^\{(–?\d+)\} =$/.exec(q))) {
    const a = pn(m[1]);
    if (a === 0) return [e("Un nombre à la puissance 0 vaut 1.", "10^{0} = 1")];
    if (a < 0) return [e("Le signe – en haut veut dire « on divise ». On part de 1 et on divise " + (a === -1 ? "une" : -a) + " fois par 10.", "10" + ex(a) + " = " + (a > -5 ? "1" + " ÷ 10".repeat(-a) + " = " : "") + "{1/" + esp("1" + "0".repeat(-a)) + "}"), e("Le 1 est le " + (a === -1 ? "1er" : -a + "e") + " chiffre après la virgule.", "10" + ex(a) + " = " + A)];
    return (a > 1 && a < 7 ? [e("Le petit " + a + " en haut dit combien de fois on écrit 10.", "10" + ex(a) + " = " + Array(a).fill("10").join(" × "))] : []).concat(e("C'est 1 suivi de " + pl(a, "zéro") + ".", "10" + ex(a) + " = " + A));
  }
  if ((m = /^(–?)(\(–\d+\)|\d+)\^\{(–?\d+)\} =$/.exec(q))) {
    const b = pn(m[2].replace(/[()]/g, "")), n = pn(m[3]), dv = pn(m[3].replace(M, "")), v = Math.pow(b, dv), S = [];
    if (n === 0) return [e("Un nombre non nul à la puissance 0 vaut 1.", m[2] + "^{0} = 1")].concat(m[1] ? [e("Le signe – est devant la puissance.", m[1] + m[2] + "^{0} = –1")] : []);
    if (n === 1) return [e("La puissance 1, c'est le nombre lui-même.", m[2] + "^{1} = " + nf(b))].concat(m[1] ? [e("Le signe – est devant.", A)] : []);
    if (dv > 1) S.push(e((n < 0 ? "On calcule d'abord sans le signe – du haut. " : "") + (b < 0 ? (dv % 2 ? "Un nombre impair de signes – : le résultat est négatif." : "Un nombre pair de signes – : le résultat est positif.") : "On multiplie " + b + " par lui-même : " + dv + " facteurs."), m[2] + ex(dv) + " = " + Array(dv).fill(P(b)).join(" × ") + " = " + nf(v)));
    if (n < 0) S.push(e("Le signe – en haut veut dire « 1 divisé par ce résultat ».", m[2] + ex(n) + " = " + (v < 0 ? "{1/–" + esp(-v) + "} = " : "") + A));
    if (m[1]) S.push(e("La puissance passe avant le signe –. Le signe – reste devant.", M + b + ex(n) + " = " + A));
    return S;
  }
  if ((m = /^([\d ]+(?:,\d+)?) × 10\^\{(–?\d+)\} =$/.exec(q))) {
    const n = pn(m[2]);
    return [e(n > 0 ? "Multiplier par 10" + ex(n) + ", c'est multiplier par " + esp("1" + "0".repeat(n)) + " : la virgule se décale de " + rangs(n) + " vers la droite." : "Multiplier par 10" + ex(n) + ", c'est diviser par " + esp("1" + "0".repeat(-n)) + " : la virgule se décale de " + rangs(-n) + " vers la gauche.", m[1] + " × 10" + ex(n) + " = " + A)];
  }
  if ((m = /^([\d ]+(?:,\d+)?) =$/.exec(q))) {
    const r = /^(\S+) × 10\^\{(–?\d+)\}$/.exec(A), n = pn(r[2]);
    return [e("On place la virgule après le premier chiffre qui n'est pas zéro.", r[1]), e("Pour revenir à " + m[1] + ", il faut décaler la virgule de " + rangs(abs(n)) + " vers la " + (n > 0 ? "droite : pas de signe – en haut." : "gauche : on met un signe – en haut."), m[1] + " = " + A)];
  }
  return null;
}

/* ---------- triangles rectangles ---------- */
const TRI = /^(\w)(\w)(\w) rectangle en (\w), (.*) : (.*) [=≈]$/;
function lireTri(q) {
  const m = TRI.exec(q); if (!m) return null;
  const o = { A: m[1], B: m[2], C: m[3], ch: m[6], L: {}, ang: null };
  m[5].split(", ").forEach(t => { const u = /^(angle )?(\w+) = ([\d ,]+)(°?)$/.exec(t); if (u[1]) o.ang = pn(u[3]); else o.L[u[2]] = pn(u[3]); });
  return o;
}
const co2 = x => nf(Math.round(x * x * 1e6) / 1e6);
function pythagore(q, A) {
  const o = lireTri(q), h = o.B + o.C, L = o.L, c = o.ch;
  const S = [e("L'angle droit est en " + o.A + " : l'hypoténuse est [" + h + "], le côté en face. D'après le théorème de Pythagore :", h + "² = " + o.A + o.B + "² + " + o.A + o.C + "²")];
  if (c === h) {
    const a = L[o.A + o.B], b = L[o.A + o.C], s = Math.round((a * a + b * b) * 1e6) / 1e6;
    S.push(e("On remplace par les longueurs connues.", h + "² = " + nf(a) + "² + " + nf(b) + "² = " + co2(a) + " + " + co2(b) + " = " + nf(s)));
    S.push(e(/≈/.test(A) ? "On prend la racine carrée, puis on arrondit au dixième." : "On cherche le nombre positif dont le carré est " + nf(s) + ".", h + " = " + (/≈/.test(A) ? A : "√{" + nf(s) + "} = " + A)));
  } else {
    const H = L[h], y = c === o.A + o.B ? o.A + o.C : o.A + o.B, b = L[y], s = Math.round((H * H - b * b) * 1e6) / 1e6;
    S.push(e("On cherche un côté de l'angle droit : on soustrait.", c + "² = " + h + "² – " + y + "² = " + nf(H) + "² – " + nf(b) + "² = " + co2(H) + " – " + co2(b) + " = " + nf(s)));
    S.push(e("On cherche le nombre positif dont le carré est " + nf(s) + ".", c + " = √{" + nf(s) + "} = " + A));
  }
  return S;
}
function trigo(q, A) {
  const o = lireTri(q), adj = o.A + o.B, opp = o.A + o.C, hyp = o.B + o.C, L = o.L, c = o.ch, ang = "angle " + o.A + o.B + o.C;
  const roles = "Pour l'" + ang + " : [" + adj + "] est le côté adjacent, [" + opp + "] le côté opposé, [" + hyp + "] l'hypoténuse.";
  if (/^angle/.test(c)) {
    const f = L[hyp] !== undefined ? "cos" : "tan", h = f === "cos" ? adj : opp, b = f === "cos" ? hyp : adj;
    return [e(roles), e("On connaît [" + adj + "] et [" + (f === "cos" ? hyp : opp) + "] : c'est " + (f === "cos" ? "le cosinus." : "la tangente."), f + "(" + ang + ") = {" + h + "/" + b + "} = {" + nf(L[h]) + "/" + nf(L[b]) + "}"), e("À la calculatrice, en degrés, touche " + (f === "cos" ? "arccos (ou cos^{–1})." : "arctan (ou tan^{–1})."), ang + " ≈ " + A)];
  }
  const g = o.ang, con = Object.keys(L)[0];
  let f, S = [e(roles)];
  if (con === hyp) {
    f = c === adj ? "cos" : "sin";
    S.push(e("On connaît l'hypoténuse et on cherche le côté " + (f === "cos" ? "adjacent : c'est le cosinus." : "opposé : c'est le sinus."), f + "(" + g + "°) = {" + c + "/" + hyp + "}"));
    S.push(e("On multiplie par " + hyp + ", puis on arrondit au dixième.", c + " = " + nf(L[hyp]) + " × " + f + "(" + g + "°) ≈ " + A));
  } else if (c === hyp) {
    S.push(e("On connaît le côté adjacent et on cherche l'hypoténuse : c'est le cosinus.", "cos(" + g + "°) = {" + adj + "/" + hyp + "}"));
    S.push(e("L'hypoténuse est en bas de la fraction : on divise, puis on arrondit au dixième.", c + " = " + nf(L[adj]) + " ÷ cos(" + g + "°) ≈ " + A));
  } else {
    S.push(e("On connaît le côté adjacent et on cherche le côté opposé : c'est la tangente.", "tan(" + g + "°) = {" + opp + "/" + adj + "}"));
    S.push(e("On multiplie par " + adj + ", puis on arrondit au dixième.", c + " = " + nf(L[adj]) + " × tan(" + g + "°) ≈ " + A));
  }
  return S;
}

/* ---------- comparer ---------- */
function comparer(q, A) {
  const m = /^(.*) … (.*) : < , > ou =$/.exec(q); let x = m[1], y = m[2];
  if (/\{/.test(q)) {
    const a = lireF(x), b = lireF(y);
    if (b[1] === 1 && b[0] === 1) return [e("1, c'est " + a[1] + " parts sur " + a[1] + ".", "1 = {" + a[1] + "/" + a[1] + "}"), e(a[0] === a[1] ? "C'est exactement un entier." : a[0] + " parts, c'est " + (a[0] < a[1] ? "moins" : "plus") + " que " + a[1] + ".", x + " " + A + " 1")];
    if (a[1] === b[1]) return [e("Même dénominateur : les parts ont la même taille. On compare le nombre de parts.", a[0] + " " + A + " " + b[0]), e("Donc :", x + " " + A + " " + y)];
    if (a[0] === b[0]) return [e("Même numérateur : autant de parts. Plus on partage, plus les parts sont petites."), e("Les parts de " + x + " sont les plus " + (a[1] < b[1] ? "grandes" : "petites") + " : " + a[1] + " est plus " + (a[1] < b[1] ? "petit" : "grand") + " que " + b[1] + ".", x + " " + A + " " + y)];
    const c = b[1] / a[1], X = "{" + a[0] * c + "/" + b[1] + "}";
    return [e("On met au même dénominateur : on multiplie en haut et en bas par " + c + ".", x + " = " + X), e(A === "=" ? "Ce sont les mêmes fractions." : "On compare les numérateurs.", A === "=" ? X + " = " + y : a[0] * c + " " + A + " " + b[0]), e("Donc :", x + " " + A + " " + y)];
  }
  const a = pn(x), b = pn(y);
  if (a <= 0 && b <= 0 && (a < 0 || b < 0)) {
    if (a === 0 || b === 0) return [e("Un nombre négatif est plus petit que zéro.", x + " " + A + " " + y)];
    const pr = a > b ? x : y, lo = a > b ? y : x;
    return [e("Deux nombres négatifs : on regarde leur distance à zéro.", nf(-pn(pr)) + " < " + nf(-pn(lo))), e(maj(pr) + " est plus près de zéro : c'est le plus grand.", x + " " + A + " " + y)];
  }
  if (a < 0 || b < 0) return [e("Un nombre négatif est toujours plus petit qu'un nombre positif.", x + " " + A + " " + y)];
  const S = [], n = Math.max((x.split(",")[1] || "").length, (y.split(",")[1] || "").length);
  if (a === b) return [e("Un zéro à la fin, après la virgule, ne change pas le nombre.", x + " = " + y)];
  if (Math.floor(a) !== Math.floor(b)) return [e("On compare d'abord les parties entières.", nf(Math.floor(a)) + " " + A + " " + nf(Math.floor(b))), e("Elles suffisent pour conclure.", x + " " + A + " " + y)];
  const z = t => { const [i, d] = t.split(","); return i + "," + (d || "").padEnd(n, "0"); };
  if (z(x) !== x || z(y) !== y) { S.push(e("Mêmes parties entières. On écrit autant de chiffres après la virgule.", [x, y].filter(t => z(t) !== t).map(t => t + " = " + z(t)).join(" ; "))); }
  else S.push(e("Mêmes parties entières : on compare ce qui suit la virgule."));
  S.push(e("On compare les " + (n === 1 ? "dixièmes" : "centièmes") + ".", z(x).split(",")[1].replace(/^0(?=\d)/, "") + " " + A + " " + z(y).split(",")[1].replace(/^0(?=\d)/, "")));
  S.push(e("Donc :", x + " " + A + " " + y));
  return S;
}

/* ---------- statistiques ---------- */
function stats(q, A) {
  const m = /^(moyenne|médiane|étendue) de (.*) =$/.exec(q), L = m[2].split(" ; ").map(pn), n = L.length;
  if (m[1] === "moyenne") { const s = L.reduce((a, b) => a + b, 0); return [e("On ajoute toutes les valeurs.", L.join(" + ") + " = " + s), e("On divise par le nombre de valeurs : il y en a " + n + ".", s + " ÷ " + n + " = " + A)]; }
  const S = L.slice().sort((a, b) => a - b);
  if (m[1] === "étendue") return [e("On repère la plus grande valeur et la plus petite : " + S[n - 1] + " et " + S[0] + "."), e("On soustrait.", S[n - 1] + " – " + S[0] + " = " + A)];
  const R = [e("On range les valeurs de la plus petite à la plus grande.", S.join(" ; "))];
  if (n % 2) R.push(e("Il y a " + n + " valeurs : la médiane est celle du milieu, la " + (n + 1) / 2 + "e. Il y en a " + (n - 1) / 2 + " avant et " + (n - 1) / 2 + " après.", A));
  else R.push(e("Il y a " + n + " valeurs, un nombre pair : on prend la moyenne des deux du milieu.", "(" + S[n / 2 - 1] + " + " + S[n / 2] + ") ÷ 2 = " + A));
  return R;
}

/* ---------- probabilités ---------- */
const DE = { "un nombre pair": [2, 4, 6], "un nombre impair": [1, 3, 5], "un multiple de 3": [3, 6], "un nombre plus grand que 4": [5, 6], "au moins 2": [2, 3, 4, 5, 6], "un nombre plus petit que 3": [1, 2],
  "nombre pair": [2, 4, 6], "nombre impair": [1, 3, 5], "nombre multiple de 3": [3, 6], "nombre supérieur à 4": [5, 6], "nombre inférieur ou égal à 2": [1, 2], "nombre premier": [2, 3, 5], "nombre égal à 7": [], "nombre inférieur à 7": [1, 2, 3, 4, 5, 6], "nombre égal à 6": [6], "obtenir 7": [], "moins de 7": [1, 2, 3, 4, 5, 6] };
const CARTES = { "un as": "Il y a 4 as : un par couleur.", "un cœur": "Il y a 8 cartes de cœur.", "une figure": "Valet, dame, roi : 3 figures dans chacune des 4 couleurs, donc 12.", "un roi rouge": "Le roi de cœur et le roi de carreau : 2 cartes.", "un trèfle": "Il y a 8 cartes de trèfle.", "une carte noire": "8 trèfles et 8 piques : 16 cartes noires." };
const NCARTES = { "un as": 4, "un cœur": 8, "une figure": 12, "un roi rouge": 2, "un trèfle": 8, "une carte noire": 16 };
const proba = (n, d, t) => [e((t ? t + " " : "") + "Probabilité = cas favorables ÷ nombre total de cas.", "P = " + fb(n, d))].concat(simplifie(n, d));
function probas(q, A) {
  let m;
  if (/^pièce/.test(q)) return [e("Une pièce a 2 faces, et chacune a autant de chances. Une seule est « pile ».", "P = {1/2}")];
  if ((m = /^dé équilibré à 6 faces, P\((.*)\) =$/.exec(q))) {
    const u = /^obtenir ([1-6])$/.exec(m[1]), F = u ? [+u[1]] : DE[m[1]];
    if (!F.length) return [e("Aucune face ne convient : c'est impossible. La probabilité est 0.", "P = {0/6} = 0")];
    if (F.length === 6) return [e("Toutes les faces conviennent : c'est certain. La probabilité est 1.", "P = {6/6} = 1")];
    return [e(F.length === 1 ? "Le dé a 6 faces. Une seule convient : " + F[0] + "." : "Le dé a 6 faces. Conviennent : " + liste(F) + ". Cela fait " + F.length + " faces.")].concat(proba(F.length, 6));
  }
  if ((m = /^urne : (\d+) rouges?, (\d+) bleues?(?:, (\d+) vertes?)? : P\((.*)\) =$/.exec(q))) {
    const r = +m[1], b = +m[2], v = +(m[3] || 0), T = r + b + v, c = m[4], tot = [r, b].concat(v ? [v] : []);
    const N = { rouge: [r], bleue: [b], verte: [v], "pas rouge": v ? [b, v] : [b], "pas bleue": v ? [r, v] : [r], "rouge ou verte": [r, v], "rouge ou bleue": [r, b] }[c], n = N.reduce((x, y) => x + y, 0);
    const S = [e("On compte toutes les boules.", tot.join(" + ") + " = " + T)];
    const qui = { rouge: "les rouges", bleue: "les bleues", verte: "les vertes", "pas rouge": v ? "les bleues et les vertes" : "les bleues", "pas bleue": v ? "les rouges et les vertes" : "les rouges", "rouge ou verte": "les rouges et les vertes", "rouge ou bleue": "les rouges et les bleues" }[c];
    if (N.length > 1) S.push(e("« " + maj(c) + " » : on compte " + qui + ".", N.join(" + ") + " = " + n));
    return S.concat(proba(n, T, N.length > 1 ? "" : /^pas/.test(c) ? "« " + maj(c) + " », ce sont " + qui + " : " + n + " sur " + T + "." : n + " " + qui.replace("les ", "").replace(/s$/, n > 1 ? "s" : "") + " sur " + T + " boules."));
  }
  if ((m = /^roue de (\d+) parts, (\d+) gagnantes?/.exec(q))) return proba(+m[2], +m[1], (+m[2] > 1 ? m[2] + " parts gagnantes" : "1 part gagnante") + " sur " + m[1] + " parts égales.");
  if ((m = /^1 chance sur (\d+)/.exec(q))) return [e("Sur 100, cela fait 100 ÷ " + m[1] + ".", "100 ÷ " + m[1] + " = " + nf(100 / m[1]) + ", donc " + A)];
  if ((m = /^P\(pluie\) = (\d+) %/.exec(q))) return [e("Soit il pleut, soit il ne pleut pas : à eux deux, 100 %.", "100 – " + m[1] + " = " + (100 - m[1]) + ", donc " + A)];
  if ((m = /^jeu de 32 cartes, P\((.*)\) =$/.exec(q))) return [e(CARTES[m[1]])].concat(proba(NCARTES[m[1]], 32));
  return null;
}

/* ---------- facteurs premiers ---------- */
function facteurs(n, A) {
  const S = []; let r = n, prem = true;
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19]) {
    if (r % p || r === p) continue; const L = [];
    while (r % p === 0 && r > p) { L.push(esp(r) + " ÷ " + p + " = " + esp(r / p)); r /= p; }
    S.push(e(prem ? "On divise par " + p + " tant que c'est possible." : "Puis par " + p + ".", L.join(" ; "))); prem = false;
  }
  S.push(e(r + " est un nombre premier : on s'arrête, et on regroupe.", esp(n) + " = " + A));
  return S;
}

/* ---------- durées ---------- */
const HM = t => { const m = /^(\d+) h(?: (\d+))?$/.exec(t); return [+m[1], +(m[2] || 0)]; };
const MOTS_H = { "une demi-heure": ["Une heure, c'est 60 min. La moitié :", "60 ÷ 2 = 30"], "un quart d'heure": ["Une heure, c'est 60 min. Le quart :", "60 ÷ 4 = 15"], "trois quarts d'heure": ["Un quart d'heure, c'est 15 min. Trois quarts :", "3 × 15 = 45"], "1 h et demie": ["1 h = 60 min, et une demi-heure = 30 min.", "60 + 30 = 90"], "2 h et quart": ["2 h = 120 min, et un quart d'heure = 15 min.", "120 + 15 = 135"] };
function durees(q, A) {
  let m;
  if ((m = /^(\d+) (h|min) (\d+) (min|s), en (min|s) =$/.exec(q))) return [e(m[2] === "h" ? "Une heure, c'est 60 minutes." : "Une minute, c'est 60 secondes.", m[1] + " × 60 = " + m[1] * 60), e("On ajoute " + m[3] + " " + m[4] + ".", m[1] * 60 + " + " + m[3] + " = " + A)];
  if ((m = /^(.*), en min =$/.exec(q)) && MOTS_H[m[1]]) return [e(MOTS_H[m[1]][0], MOTS_H[m[1]][1] + " min")];
  if ((m = /^(\d+),(\d+) h, en min =$/.exec(q))) { const x = pn(m[1] + "," + m[2]); return [e("Attention : " + nf(x) + " h, ce n'est pas " + m[1] + " h " + m[2] + " min. On multiplie par 60.", nf(x) + " × 60 = " + A)]; }
  if ((m = /^de (.*) à (.*), en min :$/.exec(q))) {
    const [h1, m1] = HM(m[1]), [h2, m2] = HM(m[2]), S = [], L = [];
    if (h1 === h2) return [e("C'est la même heure : on soustrait les minutes.", m2 + " – " + m1 + " = " + A)];
    if (m1) { S.push(e("De " + m[1] + " à " + (h1 + 1) + " h :", "60 – " + m1 + " = " + (60 - m1) + " min")); L.push(60 - m1); }
    const H = h2 - h1 - (m1 ? 1 : 0), dep = h1 + (m1 ? 1 : 0);
    if (H) { S.push(e("De " + dep + " h à " + h2 + " h : " + H + " h.", H + " × 60 = " + H * 60 + " min")); L.push(H * 60); }
    if (m2) { S.push(e("De " + h2 + " h à " + m[2] + " :", m2 + " min")); L.push(m2); }
    if (L.length > 1) S.push(e("On ajoute.", L.join(" + ") + " = " + A));
    return S;
  }
  return null;
}

/* ---------- formules à retourner (2nde) ---------- */
const FORM = {
  "U = RI|R": [["On divise les deux côtés par I.", "R = {U/I}"]], "U = RI|I": [["On divise les deux côtés par R.", "I = {U/R}"]],
  "d = vt|v": [["On divise les deux côtés par t.", "v = {d/t}"]], "d = vt|t": [["On divise les deux côtés par v.", "t = {d/v}"]],
  "v = {d/t}|d": [["On multiplie les deux côtés par t.", "d = vt"]], "v = {d/t}|t": [["On multiplie les deux côtés par t.", "vt = d"], ["On divise les deux côtés par v.", "t = {d/v}"]],
  "F = ma|m": [["On divise les deux côtés par a.", "m = {F/a}"]], "F = ma|a": [["On divise les deux côtés par m.", "a = {F/m}"]],
  "P = UI|I": [["On divise les deux côtés par U.", "I = {P/U}"]], "E = mc²|m": [["On divise les deux côtés par c².", "m = {E/c²}"]],
  "V = abc|b": [["On divise les deux côtés par ac.", "b = {V/ac}"]], "S = Ll|l": [["On divise les deux côtés par L.", "l = {S/L}"]],
  "A = {bh/2}|h": [["On multiplie les deux côtés par 2.", "2A = bh"], ["On divise les deux côtés par b.", "h = {2A/b}"]], "A = {bh/2}|b": [["On multiplie les deux côtés par 2.", "2A = bh"], ["On divise les deux côtés par h.", "b = {2A/h}"]],
  "P = 2(L + l)|l": [["On divise les deux côtés par 2.", "{P/2} = L + l"], ["On enlève L des deux côtés.", "l = {P/2} – L"]], "P = 2(L + l)|L": [["On divise les deux côtés par 2.", "{P/2} = L + l"], ["On enlève l des deux côtés.", "L = {P/2} – l"]],
  "y = 3x + 2|x": [["On enlève 2 des deux côtés.", "y – 2 = 3x"], ["On divise les deux côtés par 3.", "x = {y – 2/3}"]],
  "y = ax + b|b": [["On enlève ax des deux côtés.", "b = y – ax"]], "y = ax + b|x": [["On enlève b des deux côtés.", "y – b = ax"], ["On divise les deux côtés par a.", "x = {y – b/a}"]], "y = ax + b|a": [["On enlève b des deux côtés.", "y – b = ax"], ["On divise les deux côtés par x.", "a = {y – b/x}"]],
  "M = {a + b/2}|a": [["On multiplie les deux côtés par 2.", "2M = a + b"], ["On enlève b des deux côtés.", "a = 2M – b"]], "T = {1/f}|f": [["On multiplie les deux côtés par f.", "Tf = 1"], ["On divise les deux côtés par T.", "f = {1/T}"]],
  "D = {m/V}|V": [["On multiplie les deux côtés par V.", "DV = m"], ["On divise les deux côtés par D.", "V = {m/D}"]], "D = {m/V}|m": [["On multiplie les deux côtés par V.", "m = DV"]],
  "c² = a² + b²|a": [["On enlève b² des deux côtés.", "c² – b² = a²"], ["a est positif : on prend la racine carrée.", "a = √{c² – b²}"]], "E = {1/2}mv²|m": [["On multiplie les deux côtés par 2.", "2E = mv²"], ["On divise les deux côtés par v².", "m = {2E/v²}"]],
  "I = {U/R}|R": [["On multiplie les deux côtés par R.", "IR = U"], ["On divise les deux côtés par I.", "R = {U/I}"]], "C = {Q/U}|Q": [["On multiplie les deux côtés par U.", "Q = CU"]],
  "2x + 3y = 6|y": [["On enlève 2x des deux côtés.", "3y = 6 – 2x"], ["On divise les deux côtés par 3.", "y = {6 – 2x/3}"]], "k = {y/x}|x": [["On multiplie les deux côtés par x.", "kx = y"], ["On divise les deux côtés par k.", "x = {y/k}"]],
  "p = {F/S}|S": [["On multiplie les deux côtés par S.", "pS = F"], ["On divise les deux côtés par p.", "S = {F/p}"]], "V = Sh|h": [["On divise les deux côtés par S.", "h = {V/S}"]],
  "x = {a + b/2}|b": [["On multiplie les deux côtés par 2.", "2x = a + b"], ["On enlève a des deux côtés.", "b = 2x – a"]]
};

/* ---------- repérage ---------- */
const PT = "\\((–?[\\d,]+) ; (–?[\\d,]+)\\)";
const xy = (m, i) => [pn(m[i]), pn(m[i + 1])];
/* lire « y = mx + p » */
const lireDroite = t => { const m = /^y = (?:(–?)(?:\{(\d+)\/(\d+)\}|(\d*))x)?(?:( ?[+–] ?|)(\d+))?$/.exec(t); if (!m) return null; const a = /x/.test(t) ? [(m[1] ? -1 : 1) * (m[2] ? +m[2] : m[4] ? +m[4] : 1), m[3] ? +m[3] : 1] : zero; return [a, m[6] ? [(/–/.test(m[5]) ? -1 : 1) * +m[6], 1] : zero]; };

/* ---------- un chapitre, une fonction ---------- */
const CH = {
  a1(q, A) {
    let m;
    if ((m = /^(.*) arrondi au (dixième|centième) =$/.exec(q))) {
      const p = m[2] === "dixième" ? 1 : 2, d = m[1].split(",")[1], c = +d[p], bas = m[1].split(",")[0] + "," + d.slice(0, p), S = [e("Le chiffre des " + m[2] + "s est " + d[p - 1] + ". On regarde le chiffre juste après : " + c + ".")];
      if (c >= 5) S.push(e(c + " est 5 ou plus : on ajoute 1 " + m[2] + ".", bas + " + " + (p === 1 ? "0,1" : "0,01") + " = " + A));
      S.push(e(c >= 5 ? "Donc :" : c + " est plus petit que 5 : on garde ce qui précède.", m[1] + " ≈ " + A));
      return S;
    }
    if ((m = /^(\d+) unités? et (\d) (dixième|centième|millième)s? =$/.exec(q))) {
      const r = { dixième: 10, centième: 100, millième: 1000 }[m[3]], v = +m[2] / r;
      return [e("Les " + m[3] + "s sont au " + { 10: "1er", 100: "2e", 1000: "3e" }[r] + " rang après la virgule." + (r > 10 ? " On met des 0 aux rangs vides." : ""), "{" + m[2] + "/" + esp(r) + "} = " + nf(v)), e("On ajoute les unités.", m[1] + " + " + nf(v) + " = " + A)];
    }
    if ((m = /^\{([\d ]+)\/([\d ]+)\} =$/.exec(q))) {
      const n = pn(m[1]), d = pn(m[2]), z = { 10: 1, 100: 2, 1000: 3 }[d];
      if (z) return [e("Diviser par " + esp(d) + ", c'est décaler la virgule de " + rangs(z) + " vers la gauche.", esp(n) + " ÷ " + esp(d) + " = " + A)];
      const f = d === 8 ? 1000 : d === 4 ? 100 : 10, u = f / d;
      return [e("On cherche une fraction égale, avec " + esp(f) + " en bas. On multiplie en haut et en bas par " + u + ".", "{" + n + "/" + d + "} = {" + n * u + "/" + esp(f) + "}"), e("On l'écrit avec une virgule.", "{" + n * u + "/" + esp(f) + "} = " + A)];
    }
    const T = q.replace(/ =$/, "").split(" + "), v = T.map(t => { const f = lireF(t); return f[0] / f[1]; }), F = T.filter(t => /\{/.test(t));
    const trou = v.some(x => x % 1) && !F.some(t => /\/10\}/.test(t));
    return [e("Les dixièmes sont au 1er rang après la virgule, les centièmes au 2e, les millièmes au 3e." + (trou ? " Il n'y a pas de dixième : on met un 0." : ""), F.map(t => { const f = lireF(t); return t + " = " + nf(f[0] / f[1]); }).join(" ; "))].concat(T.length > 1 ? [e("On ajoute.", v.map(nf).join(" + ") + " = " + A)] : []);
  },
  a2(q, A) {
    const m = /^([\d ,]+) ([+–]) ([\d ,]+) =$/.exec(q), a = pn(m[1]), b = pn(m[3]), n = Math.max(nbDec(a), nbDec(b)), z = t => { const [i, d] = t.split(","); return n ? i + "," + (d || "").padEnd(n, "0") : i; }, S = [];
    const C = [m[1], m[3]].filter(t => z(t) !== t);
    if (C.length) S.push(e("On écrit autant de chiffres après la virgule.", C.map(t => t + " = " + z(t)).join(" ; ")));
    S.push(e("On pose l'opération, virgule sous virgule, et on calcule colonne par colonne en partant de la droite.", z(m[1]) + " " + m[2] + " " + z(m[3]) + " = " + (z(A) !== A ? z(A) + " = " : "") + A));
    const ra = Math.round(a), rb = Math.round(b);
    S.push(e("On vérifie avec des nombres ronds : ce doit être proche.", nf(ra) + " " + m[2] + " " + nf(rb) + " = " + nf(m[2] === "+" ? ra + rb : ra - rb)));
    return S;
  },
  a3(q, A) {
    let m = /^([\d ,]+) ([×÷]) (10|100|1 000) =$/.exec(q);
    if (m) { const z = String(pn(m[3])).length - 1, f = m[2] === "×"; return [e("Le résultat est " + m[3] + " fois plus " + (f ? "grand" : "petit") + " : la virgule se décale de " + rangs(z) + " vers la " + (f ? "droite" : "gauche") + "." + (f && nbDec(pn(m[1])) < z || !f && String(Math.floor(pn(m[1]))).length <= z ? " On complète avec des zéros." : ""), m[1] + " " + m[2] + " " + m[3] + " = " + A)]; }
    m = /^([\d ,]+) × (0,1|0,01|0,001) =$/.exec(q);
    const z = m[2].length - 2, k10 = esp(Math.pow(10, z));
    return [e("Multiplier par " + m[2] + ", c'est diviser par " + k10 + ".", m[1] + " × " + m[2] + " = " + m[1] + " ÷ " + k10), e("La virgule se décale de " + rangs(z) + " vers la gauche.", m[1] + " ÷ " + k10 + " = " + A)];
  },
  a4(q, A) {
    const m = /^([\d ,]+) × ([\d ,]+) =$/.exec(q), a = pn(m[1]), b = pn(m[2]), da = nbDec(a), db = nbDec(b), x = Math.round(a * Math.pow(10, da)), y = Math.round(b * Math.pow(10, db)), S = [], p = x * y;
    const g = Math.max(x, y), s = Math.min(x, y), t = Math.floor(g / 10) * 10, u = g - t;
    S.push(e("On calcule d'abord sans les virgules.", g > 10 && u && s > 1 && s !== 10 ? g + " × " + s + " = " + t + " × " + s + " + " + u + " × " + s + " = " + t * s + " + " + u * s + " = " + p : x + " × " + y + " = " + esp(p)));
    const n = da + db, brut = decale(String(p), -n), large = (() => { const c = String(p).padStart(n + 1, "0"); return esp(c.slice(0, -n)) + "," + c.slice(-n); })();
    S.push(e(da && db ? "On compte les chiffres après la virgule : " + da + " + " + db + " = " + n + ". Le résultat en a " + n + "." : "Il y a " + pl(n, "chiffre") + " après la virgule : le résultat en a " + n + ".", m[1] + " × " + m[2] + " = " + (large !== brut ? large + " = " : "") + A));
    return S;
  },
  a5(q, A) {
    let m = /^(\d+) divisé par (\d+) : (reste|quotient entier) =$/.exec(q);
    if (m) {
      const n = +m[1], d = +m[2], c = Math.floor(n / d), r = n - c * d;
      return [e("On cherche le plus grand multiple de " + d + " qui ne dépasse pas " + n + ".", d + " × " + c + " = " + d * c), e("Un de plus, ce serait trop.", d + " × " + (c + 1) + " = " + d * (c + 1)), e(m[3] === "reste" ? "On calcule ce qui reste." : "Le quotient entier est " + c + ". Et il reste :", n + " – " + d * c + " = " + r)];
    }
    m = /^([\d ,]+) ÷ (\d+) =$/.exec(q);
    const n = Math.round(pn(m[1]) * 10), d = +m[2], c = n / d, t = Math.floor(c / 10) * 10, u = c - t;
    return [e("On compte en dixièmes : " + m[1] + ", c'est " + n + " dixièmes.", n + " = " + (u && t ? t * d + " + " + u * d : d + " × " + c)), e("On divise par " + d + ".", u && t ? t * d + " ÷ " + d + " = " + t + " ; " + u * d + " ÷ " + d + " = " + u + " ; " + t + " + " + u + " = " + c : n + " ÷ " + d + " = " + c), e(c + " dixièmes, c'est " + A + ".", m[1] + " ÷ " + d + " = " + A)];
  },
  a6(q, A) {
    let m;
    if ((m = /^\{(\d+)\/(\d+)\} = \{\?\/(\d+)\} : \? =$/.exec(q))) { const c = m[3] / m[2]; return [e("On regarde par combien le dénominateur est multiplié.", m[2] + " × " + c + " = " + m[3]), e("On multiplie le numérateur par le même nombre.", m[1] + " × " + c + " = " + A)]; }
    if ((m = /^(\d+) × \{(\d+)\/(\d+)\} =$/.exec(q))) { const n = m[1] * m[2]; return [e(m[1] + " fois " + pl(+m[2], "part") + " : on multiplie le numérateur, la taille des parts ne change pas.", m[1] + " × {" + m[2] + "/" + m[3] + "} = {" + n + "/" + m[3] + "}")].concat(simplifie(n, +m[3])); }
    return CH.c4(q, A);
  },
  a7(q, A) {
    const m = /^\{(\d+)\/(\d+)\} de (\d+) =$/.exec(q), a = +m[1], d = +m[2], n = +m[3];
    return [e("On partage " + n + " en " + d + " parts égales.", n + " ÷ " + d + " = " + n / d)].concat(a > 1 ? [e("On prend " + a + " parts.", a + " × " + n / d + " = " + A)] : []);
  },
  a8(q, A) {
    let m = /^(\d+) % de ([\d ]+) =$/.exec(q); if (m) return pourcent(+m[1], pn(m[2]));
    m = /^(\d+) sur (\d+), en % =$/.exec(q); return enPourcent(+m[1], +m[2], A);
  },
  a9(q, A) {
    let m;
    if ((m = /^1 kg coûte ([\d,]+) € ; ([\d,]+) kg :$/.exec(q))) return [e("On multiplie le prix d'un kilo par le nombre de kilos.", m[2] + " × " + m[1] + " € = " + A)];
    if ((m = /^(\d+) kg coûtent ([\d,]+) € ; (\d+) kg :$/.exec(q))) {
      const a = +m[1], b = +m[3];
      return b > a ? [e(b + " kg, c'est " + b / a + " fois " + a + " kg.", b + " ÷ " + a + " = " + b / a), e("Le prix est donc " + b / a + " fois plus grand.", b / a + " × " + m[2] + " € = " + A)] : [e(b + " kg, c'est la moitié de " + a + " kg.", a + " ÷ 2 = " + b), e("Le prix est donc deux fois plus petit.", m[2] + " € ÷ 2 = " + A)];
    }
    if ((m = /^(\d+) personnes : (\d+) œufs? ; (\d+) personnes :$/.exec(q))) { const u = m[2] / m[1]; return [e("On cherche pour 1 personne.", m[2] + " ÷ " + m[1] + " = " + nf(u)), e("Puis pour " + m[3] + " personnes.", m[3] + " × " + nf(u) + " = " + A)]; }
    if ((m = /^(\d+) (cahiers|L) coûtent ([\d,]+) € ; (\d+) (cahiers|L) :$/.exec(q))) { const u = pn(m[3]) / m[1]; return [e(m[2] === "L" ? "Prix d'un litre :" : "Prix d'un cahier :", m[3] + " € ÷ " + m[1] + " = " + eur(u)), e("Prix de " + m[4] + " " + (m[2] === "L" ? "litres" : "cahiers") + " :", m[4] + " × " + eur(u) + " = " + A)]; }
    return null;
  },
  a10(q, A) {
    let m;
    if ((m = /^carré de côté (\d+) cm : périmètre =$/.exec(q))) return [e("Le périmètre, c'est la longueur du tour. Un carré a 4 côtés égaux.", "4 × " + m[1] + " cm = " + A)];
    if ((m = /^carré de côté (\d+) cm : aire =$/.exec(q))) return [e("L'aire, c'est la surface à l'intérieur : côté × côté.", m[1] + " cm × " + m[1] + " cm = " + A)];
    if ((m = /^rectangle (\d+) cm × (\d+) cm : périmètre =$/.exec(q))) return [e("Le périmètre, c'est la longueur du tour. On ajoute la longueur et la largeur.", m[1] + " + " + m[2] + " = " + (+m[1] + +m[2])), e("Le tour compte deux longueurs et deux largeurs : on double.", "2 × " + (+m[1] + +m[2]) + " cm = " + A)];
    if ((m = /^rectangle (\d+) cm × (\d+) cm : aire =$/.exec(q))) return [e("L'aire, c'est la surface à l'intérieur : longueur × largeur.", m[1] + " cm × " + m[2] + " cm = " + A)];
    if ((m = /^carré de périmètre (\d+) cm : côté =$/.exec(q))) return [e("Le périmètre d'un carré, c'est 4 fois le côté. On divise donc par 4.", m[1] + " cm ÷ 4 = " + A)];
    if ((m = /^rectangle : aire (\d+) cm², longueur (\d+) cm ; largeur =$/.exec(q))) return [e("Aire = longueur × largeur. On divise l'aire par la longueur.", m[1] + " ÷ " + m[2] + " = " + A), e("On vérifie.", m[2] + " cm × " + A + " = " + m[1] + " cm²")];
    if ((m = /^cercle de diamètre (\d+) cm \(π ≈ 3,14\) : périmètre ≈$/.exec(q))) return [e("Périmètre du cercle = π × diamètre.", "3,14 × " + m[1] + " cm = " + A)];
    return null;
  },
  a11: durees,
  a12: probas,
  a13: comparer,
  c1: q => calculer(q),
  c2(q, A) {
    let m;
    if ((m = /^opposé de (.*) =$/.exec(q))) return [e("L'opposé est à la même distance de zéro, de l'autre côté : on change le signe. L'opposé de " + m[1] + " est " + A + ".")];
    if ((m = /^valeur absolue de (.*) =$/.exec(q))) return [e("La valeur absolue, c'est la distance à zéro : elle n'est jamais négative. De " + m[1] + " à 0, il y a " + A + ".")];
    return CH.r1(q, A);
  },
  c3(q, A) {
    let m = /^décomposer (\d+)/.exec(q); if (m) return facteurs(+m[1], A);
    m = /après (\d+) =$/.exec(q);
    const p = +m[1], n = pn(A), L = []; for (let x = p + 1; x < n; x++) for (const d of [2, 3, 5]) if (x % d === 0) { L.push(x + " = " + d + " × " + x / d); break; }
    return (L.length ? [e(L.length > 1 ? "Ces nombres ne sont pas premiers : ils se divisent." : "Ce nombre n'est pas premier : il se divise.", L.join(" ; "))] : []).concat(e(n + " n'a que deux diviseurs, 1 et lui-même : il est premier.", "" + n));
  },
  c4(q) {
    let m = /^(\d+) ([+–]) \{(\d+)\/(\d+)\} =$/.exec(q); const op = (a, o, b) => (o === "+" ? a + b : a - b);
    if (m) { const u = +m[1], a = +m[3], d = +m[4], r = op(u * d, m[2], a); return [e((u === 1 ? "1, c'est " : u + " entiers, c'est ") + d + (u === 1 ? "" : " × " + u + " = " + d * u) + " parts sur " + d + ".", u + " = {" + u * d + "/" + d + "}"), e("Même dénominateur : on " + (m[2] === "+" ? "ajoute" : "soustrait") + " les numérateurs.", "{" + u * d + "/" + d + "} " + m[2] + " {" + a + "/" + d + "} = {" + r + "/" + d + "}")].concat(simplifie(r, d)); }
    m = /^\{(\d+)\/(\d+)\} ([+–]) \{(\d+)\/(\d+)\} =$/.exec(q); if (!m) return null;
    const a = +m[1], b = +m[2], c = +m[4], d = +m[5], D = ppcm(b, d), x = a * D / b, y = c * D / d, r = op(x, m[3], y), S = [];
    if (b !== d) S.push(e("On met au même dénominateur : " + D + "." + (D === b || D === d ? "" : " C'est un multiple de " + b + " et de " + d + "."), [[a, b, x], [c, d, y]].filter(t => t[1] !== D).map(t => "{" + t[0] + "/" + t[1] + "} = {" + t[2] + "/" + D + "}").join(" ; ")));
    S.push(e((b === d ? "Même dénominateur : on " : "On ") + (m[3] === "+" ? "ajoute" : "soustrait") + " les numérateurs. Le dénominateur ne change pas.", "{" + x + "/" + D + "} " + m[3] + " {" + y + "/" + D + "} = {" + r + "/" + D + "}"));
    return S.concat(simplifie(r, D));
  },
  c5: q => calculer(q),
  c6(q, A) {
    let m;
    if ((m = /^réduire (\d+)x ([+–]) (\d+)x :$/.exec(q))) { const r = m[2] === "+" ? +m[1] + +m[3] : m[1] - m[3]; return [e("On compte les x : " + m[1] + " x " + (m[2] === "+" ? "et encore " + m[3] + " x." : "moins " + m[3] + " x."), m[1] + " " + m[2] + " " + m[3] + " = " + r), e(r === 1 ? "1x s'écrit x." : "On écrit x derrière.", m[1] + "x " + m[2] + " " + m[3] + "x = " + A)]; }
    if ((m = /^développer (\d+)\((\d*)x ([+–]) (\d+)\) :$/.exec(q))) return [e("Le " + m[1] + " multiplie chaque terme de la parenthèse.", m[1] + " × " + m[2] + "x = " + m[1] * (m[2] || 1) + "x ; " + m[1] + " × " + m[4] + " = " + m[1] * m[4]), e("On garde le signe " + m[3] + ".", m[1] + "(" + m[2] + "x " + m[3] + " " + m[4] + ") = " + A)];
    if ((m = /^factoriser (\d+)x ([+–]) (\d+) :$/.exec(q))) { const g = pgcd(+m[1], +m[3]), p = m[1] / g; return [e("On cherche le plus grand nombre qui divise " + m[1] + " et " + m[3] + " : c'est " + g + ".", m[1] + "x = " + g + " × " + (p === 1 ? "" : p) + "x ; " + m[3] + " = " + g + " × " + m[3] / g), e("On le met devant la parenthèse.", m[1] + "x " + m[2] + " " + m[3] + " = " + A)]; }
    if ((m = /^(\d+)x ([+–]) (\d+) pour x = (\d+) :$/.exec(q))) { const v = m[1] * m[4]; return [e(m[1] + "x veut dire " + m[1] + " × x. On remplace x par " + m[4] + ".", m[1] + " × " + m[4] + " = " + v), e(m[2] === "+" ? "On ajoute " + m[3] + "." : "On enlève " + m[3] + ".", v + " " + m[2] + " " + m[3] + " = " + A)]; }
    return null;
  },
  c7(q, A) {
    let m;
    if ((m = /^x \+ ([\d,]+) = ([\d,]+) :$/.exec(q)) || (m = /^([\d,]+) = ([\d,]+) \+ x :$/.exec(q))) { const b = / \+ x/.test(q) ? m[2] : m[1], c = / \+ x/.test(q) ? m[1] : m[2]; return [e("On enlève " + b + " des deux côtés.", "x = " + c + " – " + b + " = " + A), e("On vérifie.", A + " + " + b + " = " + c)]; }
    if ((m = /^x – ([\d,]+) = ([\d,]+) :$/.exec(q))) return [e("On ajoute " + m[1] + " des deux côtés.", "x = " + m[2] + " + " + m[1] + " = " + A), e("On vérifie.", A + " – " + m[1] + " = " + m[2])];
    m = /^(\d+)x = (\d+) :$/.exec(q); if (!m) return null;
    const a = +m[1], c = +m[2];
    if (c % a === 0) return [e(a + "x veut dire " + a + " × x. On divise les deux côtés par " + a + ".", "x = " + c + " ÷ " + a + " = " + A), e("On vérifie.", a + " × " + A + " = " + c)];
    return [e(a + "x veut dire " + a + " × x. On divise les deux côtés par " + a + ".", "x = {" + c + "/" + a + "}")].concat(simplifie(c, a).map(s => e(s.t, "x = " + s.c)));
  },
  c8(q, A) {
    let m;
    if (/coûtent/.test(q)) return CH.a9(q, A);
    if ((m = /^partager (\d+) € selon le ratio (\d+):(\d+), petite part :$/.exec(q))) { const a = +m[2], b = +m[3], s = +m[1], u = s / (a + b); return [e("Ratio " + a + ":" + b + " : on fait " + a + " + " + b + " parts égales.", a + " + " + b + " = " + (a + b)), e("Valeur d'une part :", s + " € ÷ " + (a + b) + " = " + u + " €")].concat(a > 1 ? [e("La petite part en compte " + a + ".", a + " × " + u + " € = " + A)] : [e("La petite part en compte une seule.", A)]); }
    if ((m = /^échelle 1\/([\d ]+), (\d+) cm sur le plan, en m :$/.exec(q))) { const v = pn(m[1]) * m[2]; return [e("En vrai, tout est " + m[1] + " fois plus grand.", m[2] + " × " + m[1] + " = " + esp(v) + " cm"), e("100 cm font 1 m : on divise par 100.", esp(v) + " ÷ 100 = " + A)]; }
    return CH.a8(q, A);
  },
  c9(q, A) {
    let m;
    if ((m = /^triangle \w+, angle \w = (\d+)°, angle \w = (\d+)° : angle (\w) =$/.exec(q))) { const s = +m[1] + +m[2]; return [e("Les trois angles d'un triangle font 180° à eux trois. On ajoute les deux angles connus.", m[1] + " + " + m[2] + " = " + s), e("L'angle " + m[3] + " est ce qui manque pour aller à 180.", "180 – " + s + " = " + A)]; }
    if ((m = /rectangle en (\w), angle (\w) = (\d+)° : angle (\w) =$/.exec(q))) return [e("L'angle droit mesure 90°. Les deux autres font 90° à eux deux.", "180 – 90 = 90"), e("On enlève l'angle connu.", "90 – " + m[3] + " = " + A)];
    if ((m = /isocèle en (\w), angle (\w) = (\d+)° : angle (\w) =$/.exec(q))) {
      if (m[1] === m[2]) return [e("Isocèle en " + m[1] + " : les deux autres angles sont égaux. À eux deux, ils font :", "180 – " + m[3] + " = " + (180 - m[3])), e("On partage en deux.", 180 - m[3] + " ÷ 2 = " + A)];
      return [e("Isocèle en " + m[4] + " : les deux autres angles sont égaux. À eux deux, ils font :", "2 × " + m[3] + " = " + 2 * m[3]), e("Il reste, pour aller à 180 :", "180 – " + 2 * m[3] + " = " + A)];
    }
    return null;
  },
  c10(q, A) {
    let m;
    if ((m = /^triangle, base (\d+) cm, hauteur (\d+) cm/.exec(q))) return [e("Base × hauteur, c'est l'aire du parallélogramme.", m[1] + " × " + m[2] + " = " + m[1] * m[2]), e("Le triangle en est la moitié.", m[1] * m[2] + " ÷ 2 = " + A)];
    if ((m = /^parallélogramme, base (\d+) cm, hauteur (\d+) cm/.exec(q))) return [e("Aire du parallélogramme = base × hauteur.", m[1] + " cm × " + m[2] + " cm = " + A)];
    if ((m = /^pavé (\d+) cm × (\d+) cm × (\d+) cm/.exec(q))) return [e("L'aire du fond : longueur × largeur.", m[1] + " × " + m[2] + " = " + m[1] * m[2]), e("On multiplie par la hauteur.", m[1] * m[2] + " × " + m[3] + " = " + A)];
    if ((m = /^cube d'arête (\d+) cm/.exec(q))) return [e("Volume du cube = arête × arête × arête.", m[1] + " × " + m[1] + " × " + m[1] + " = " + A)];
    if ((m = /^prisme, base (\d+) cm², hauteur (\d+) cm/.exec(q))) return [e("Volume du prisme = aire de la base × hauteur.", m[1] + " cm² × " + m[2] + " cm = " + A)];
    if ((m = /^disque de rayon (\d+) cm/.exec(q))) return [e("Aire du disque = π × rayon × rayon. D'abord rayon × rayon.", m[1] + " × " + m[1] + " = " + m[1] * m[1]), e("Puis on multiplie par π.", "3,14 × " + m[1] * m[1] + " = " + A)];
    return null;
  },
  c11(q, A) {
    let m;
    if (/^moyenne/.test(q)) return stats(q, A);
    if ((m = /^(\d+) élèves? sur (\d+), fréquence en % =$/.exec(q))) return enPourcent(+m[1], +m[2], A);
    m = /^fréquence (\d+) % sur (\d+) élèves : effectif =$/.exec(q); return m ? pourcent(+m[1], +m[2]) : null;
  },
  c12: probas,
  c13: comparer,
  c14(q, A) {
    const m = /^([\d ,]+) ÷ ([\d ,]+) =$/.exec(q), n = pn(m[1]), d = pn(m[2]), z = nbDec(d), f = Math.pow(10, z), D = Math.round(d * f), Nn = Math.round(n * f * 1e6) / 1e6;
    return [e("On multiplie les deux nombres par " + f + " pour diviser par un entier. Le résultat ne change pas.", m[1] + " ÷ " + m[2] + " = " + nf(Nn) + " ÷ " + D), e("On divise.", nf(Nn) + " ÷ " + D + " = " + A), e("On vérifie.", A + " × " + m[2] + " = " + m[1])];
  },
  r1(q) {
    const t = q.replace(/ =$/, "").replace(/\(\+([\d,]+)\)/g, "$1"); let m;
    if ((m = /^(\(–?[\d,]+\)|–?[\d,]+) ([×÷]) (\(–?[\d,]+\)|–?[\d,]+)$/.exec(t))) return [produit(pn(m[1].replace(/[()]/g, "")), m[2], pn(m[3].replace(/[()]/g, "")))];
    const N = "(\\(–[\\d,]+\\)|[\\d,]+)", u = new RegExp("^(–?[\\d,]+) ([+–]) " + N + "(?: ([+–]) " + N + ")?$").exec(t), g = x => pn(x.replace(/[()]/g, ""));
    if (!u) return null;
    const a = g(u[1]), b = g(u[3]);
    if (!u[4]) return relatif(a, u[2], b);
    const c = g(u[5]), vb = u[2] === "+" ? b : -b, vc = u[4] === "+" ? c : -c, S = [];
    if (b < 0 || c < 0) S.push(e("On enlève les parenthèses : ajouter un négatif, c'est enlever ; enlever un négatif, c'est ajouter.", t + " = " + suite(a, vb) + (vc < 0 ? " – " + nf(-vc) : " + " + nf(vc))));
    const s = Math.round((a + vb) * 1e6) / 1e6;
    S.push(ajoute(a, vb, "On calcule de gauche à droite.")); S.push(ajoute(s, vc));
    return S;
  },
  r2: q => calculer(q),
  r3: puissances,
  r4(q, A) {
    const t = q.replace(/ =$/, ""); let m;
    if ((m = /^(–?)(\d*)x × (\(–(\d*)x\)|(\d*)x)$/.exec(t))) { const a = (m[1] ? -1 : 1) * (m[2] || 1), b = m[3][0] === "(" ? -(m[4] || 1) : +(m[5] || 1); return [e("Les nombres ensemble, les x ensemble.", P(a) + " × " + P(b) + " = " + nf(a * b) + " ; x × x = x²"), e("On rassemble.", t + " = " + A)]; }
    if (/\(/.test(t)) return developper(t).S;
    const T = termes(t), g = r => T.filter(x => r.test(x)), co = x => { const c = x.replace(/x²?$/, ""); return c === "" ? 1 : c === M ? -1 : pn(c); }, S = [];
    const add = (L, v, nom) => { if (!L.length) return; const N = L.map(co), s = N.reduce((a, b) => a + b, 0); S.push(e(s === 0 && v ? nom.replace(/ :.*$|\.$/, "") + " : ils s'annulent." : nom, N.map((x, i) => (i ? (x < 0 ? " – " + -x : " + " + x) : nf(x))).join("") + " = " + nf(s) + (v && s ? ", donc " + somme([[[s, 1], v]]) : ""))); };
    const X2 = g(/x²$/), X1 = g(/x$/), X0 = T.filter(x => !/x/.test(x));
    if (X2.length > 1) add(X2, "x²", "On regroupe les x².");
    if (X1.length > 1) add(X1, "x", "On " + (X2.length ? "regroupe les x." : "regroupe les x : on ajoute leurs coefficients."));
    if (X0.length > 1) add(X0, "", "On regroupe les nombres.");
    if (X2.length && X1.length === 1) S.push(e("Les x et les x² ne s'ajoutent pas entre eux."));
    if (S.length > 1 || X2.length) S.push(e("On rassemble.", t + " = " + A));
    return S;
  },
  r5: pythagore,
  r6: (q, A) => facteurs(pn(q.replace(/ =$/, "")), A),
  r7: trigo,
  r17: trigo,
  r8(q, A) {
    const D = {}; q.replace(/(\w\w) = ([\d ,]+?)(?=,? |$)/g, (_, k1, v) => { D[k1] = pn(v.replace(/,$/, "")); return ""; });
    const m = / : (\w\w) =$/.exec(q), c = m[1], haut = { AM: "AB", AN: "AC", MN: "BC" }, r = D.AM !== undefined ? "AM" : "AN", R = haut[r];
    const S = [e("M est sur [AB], N sur [AC] et (MN) // (BC). D'après le théorème de Thalès :", "{AM/AB} = {AN/AC} = {MN/BC}")];
    const p = c === "MN" ? "BC" : c === "AC" ? "AN" : "MN", f = c === "MN" ? "{MN/BC}" : "{" + p + "/" + c + "}", plein = c === "MN" ? "{MN/" + nf(D.BC) + "}" : "{" + nf(D[p]) + "/" + c + "}";
    S.push(e("On garde le rapport connu et celui qu'on cherche, puis on remplace.", "{" + r + "/" + R + "} = " + f + ", donc {" + nf(D[r]) + "/" + nf(D[R]) + "} = " + plein));
    const u = c === "MN" ? [D[p], D[r], D[R]] : [D[p], D[R], D[r]];
    S.push(e("Produit en croix : on multiplie les deux nombres en diagonale, on divise par le troisième.", c + " = " + nf(u[0]) + " × " + nf(u[1]) + " ÷ " + nf(u[2]) + " = " + A));
    return S;
  },
  r9: probas,
  r10: stats,
  r15: stats,
  r11(q, A) {
    let m;
    if (/cahiers/.test(q)) return CH.a9(q, A);
    if ((m = /^à (\d+) km\/h pendant (?:(\d+) h ?)?(?:(\d+) min)? ?:$/.exec(q))) { const h = +(m[2] || 0), mi = +(m[3] || 0), t = h + mi / 60, S = []; if (mi) S.push(e("On écrit la durée en heures. 60 min font 1 h : on divise les minutes par 60.", mi + " ÷ 60 = " + nf(mi / 60) + (h ? " ; " + h + " + " + nf(mi / 60) + " = " + nf(t) : ""))); S.push(e("Distance = vitesse × durée.", m[1] + " × " + nf(t) + " = " + A)); return S; }
    if ((m = /^échelle 1\/([\d ]+), ([\d,]+) cm sur la carte :$/.exec(q))) { const v = pn(m[1]) * pn(m[2]); return [e("En vrai, tout est " + m[1] + " fois plus grand.", m[2] + " × " + m[1] + " = " + esp(v) + " cm"), e("100 000 cm font 1 km : on divise par 100 000.", esp(v) + " ÷ 100 000 = " + A)]; }
    if ((m = /^([\d ]+) g de farine pour (\d+) personnes ; (\d+) personnes :$/.exec(q))) { const u = pn(m[1]) / m[2], w = pn(m[1]) * m[3]; if (Math.abs(u * 100 - Math.round(u * 100)) > 1e-9) return [e("La quantité est proportionnelle au nombre de personnes. On multiplie par " + m[3] + "…", m[1] + " × " + m[3] + " = " + nf(w)), e("… et on divise par " + m[2] + ".", nf(w) + " ÷ " + m[2] + " = " + A)]; return [e("On cherche pour 1 personne.", m[1] + " ÷ " + m[2] + " = " + nf(u)), e("Puis pour " + m[3] + " personnes.", m[3] + " × " + nf(u) + " = " + A)]; }
    return null;
  },
  r12(q, A) {
    let m;
    if ((m = /^f affine, f\((–?\d+)\) = (–?\d+), f\((–?\d+)\) = (–?\d+) : f\(x\) =$/.exec(q))) {
      const x1 = pn(m[1]), y1 = pn(m[2]), x2 = pn(m[3]), y2 = pn(m[4]), a = (y2 - y1) / (x2 - x1), b = y1 - a * x1;
      return [e("f(x) = ax + b. Quand x augmente de " + (x2 - x1) + ", f(x) varie de " + nf(y2 - y1) + ".", "a = {" + nf(y2) + " – " + P(y1) + "/" + nf(x2) + " – " + P(x1) + "} = " + (x2 - x1 === 1 ? "" : fb(y2 - y1, x2 - x1) + " = ") + nf(a)), e("On trouve b avec f(" + nf(x1) + ") = " + nf(y1) + ".", "b = " + nf(y1) + " – " + P(a) + " × " + P(x1) + " = " + nf(b)), e("On écrit f.", "f(x) = " + A)];
    }
    m = /^f\(x\) = (.*) ; (?:f\((–?\d+)\) =|antécédent de (–?\d+) :)$/.exec(q); if (!m) return null;
    const p = lirePol(m[1]), a = k(p, 1)[0], b = k(p, 0)[0];
    if (m[2] !== undefined) {
      const x = pn(m[2]), v = a * x, D = "On remplace x par " + nf(x) + ".";
      if (a === 1) return [b ? ajoute(x, b, D) : e(D, A)];
      const S = [a === -1 ? e(D + " Le signe – devant donne l'opposé.", x < 0 ? M + P(x) + " = " + nf(v) : "") : e(D, P(a) + " × " + P(x) + " = " + nf(v))];
      if (b) S.push(ajoute(v, b)); else if (!S[0].c) S[0].c = "f(" + nf(x) + ") = " + nf(v);
      return S;
    }
    return [e("On cherche x pour que f(x) = " + m[3] + ".", m[1] + " = " + m[3])].concat(lineaire(m[1] + " = " + m[3]));
  },
  r13(q, A) { return pourcents(q, A, true); },
  r14(q, A) { return pourcents(q, A, false); },
  s4(q, A) { return pourcents(q, A, false); },
  r16: factoriser,
  s8: factoriser,
  s7: q => developper(q.replace(/ =$/, "")).S,
  l1: q => lineaire(q, true),
  l2: q => lineaire(q, true),
  p1: carres,
  p2: produitNul,
  s1: puissances,
  s2(q, A) {
    let m;
    if ((m = /^√(\d+) =$/.exec(q))) return simplRac(+m[1]);
    if ((m = /^√(\d+) × √(\d+) =$/.exec(q))) { const p = m[1] * m[2]; return [e("√a × √b = √(a × b).", "√" + m[1] + " × √" + m[2] + " = √" + p)].concat(simplRac(p)); }
    if ((m = /^\((\d*)√(\d+)\)² =$/.exec(q))) return [e(m[1] ? "On met au carré chaque facteur." : "Le carré d'une racine carrée, c'est le nombre lui-même.", m[1] ? "(" + m[1] + "√" + m[2] + ")² = " + m[1] + "² × (√" + m[2] + ")² = " + m[1] * m[1] + " × " + m[2] + " = " + A : "(√" + m[2] + ")² = " + A)];
    if ((m = /^\(√(\d+) \+ (√?)(\d+)\)\(√\1 – \2\3\) =$/.exec(q))) return [e("Identité remarquable : (a + b)(a – b) = a² – b².", "(√" + m[1] + ")² – " + (m[2] ? "(√" + m[3] + ")²" : m[3] + "²") + " = " + m[1] + " – " + (m[2] ? m[3] : m[3] * m[3])), e("On calcule.", m[1] + " – " + (m[2] ? m[3] : m[3] * m[3]) + " = " + A)];
    if ((m = /^(\d*)√(\d+) ([+–]) (\d*)√(\d+) =$/.exec(q))) {
      const U = [[+(m[1] || 1), +m[2]], [+(m[4] || 1), +m[5]]], S = [], R = U.map(([c, n]) => { const [s, r] = carre(n); return [c * s, r]; });
      U.forEach(([c, n], i) => { if (R[i][0] !== c && !(i && U[0][1] === n)) S.push(e("On écrit √" + n + " avec le plus petit nombre possible sous la racine.", "√" + n + " = √" + (R[i][0] / c) * (R[i][0] / c) + " × √" + R[i][1] + " = " + rac(R[i][0] / c, R[i][1]))); });
      const c = m[3] === "+" ? R[0][0] + R[1][0] : R[0][0] - R[1][0];
      S.push(e("On compte les √" + R[0][1] + ", comme on compte des x.", rac(R[0][0], R[0][1]) + " " + m[3] + " " + rac(R[1][0], R[1][1]) + " = " + (c === 0 ? "0" : A)));
      return S;
    }
    return null;
  },
  s3(q) {
    const t = q.replace(/ =$/, ""), m = /^(–?(?:\{[\d ]+\/[\d ]+\}|\d+)) ([+–×÷]) (\(–(?:\{[\d ]+\/[\d ]+\}|\d+)\)|\{[\d ]+\/[\d ]+\}|\d+)$/.exec(t); if (!m) return null;
    let a = lireF(m[1]), b = lireF(m[3]), o = m[2]; const S = [];
    if (o === "÷") {
      const inv = [b[1] * Math.sign(b[0]), abs(b[0])];
      S.push(e("Diviser, c'est multiplier par l'inverse. L'inverse de " + fq(b) + " est " + fq(inv) + ".", fq(a) + " ÷ " + Pq(b) + " = " + fq(a) + " × " + Pq(inv)));
      b = inv; o = "×";
    }
    if (o === "×") {
      const neg = (a[0] < 0) + (b[0] < 0), n = a[0] * b[0], d = a[1] * b[1];
      S.push(e((neg === 2 ? "Deux nombres négatifs : le résultat est positif. " : neg === 1 ? "Un seul nombre négatif : le résultat est négatif. " : "") + "On multiplie les numérateurs entre eux et les dénominateurs entre eux.", fq(a) + " × " + Pq(b) + " = " + fb(n, d)));
      return S.concat(simplifie(n, d));
    }
    if (b[0] < 0) { S.push(e(o === "+" ? "Ajouter un nombre négatif, c'est enlever." : "Enlever un nombre négatif, c'est ajouter.", t + " = " + fq(a) + (o === "+" ? " – " : " + ") + fq(oppo(b)))); b = oppo(b); o = o === "+" ? M : "+"; }
    const D = ppcm(a[1], b[1]), x = a[0] * D / a[1], y = b[0] * D / b[1], r = o === "+" ? x + y : x - y, chg = [[a, x], [b, y]].filter(z => z[0][1] !== D);
    if (chg.length) S.push(e("On met au même dénominateur : " + D + ".", chg.map(z => fq(z[0]) + " = " + fb(z[1], D)).join(" ; ")));
    S.push(e("On calcule les numérateurs. Le dénominateur ne change pas.", nf(x) + " " + o + " " + y + " = " + nf(r) + ", donc " + fb(r, D)));
    return S.concat(simplifie(r, D));
  },
  s5(q, A) {
    let m;
    if ((m = /^(–?\d+) (<|≤) x (<|≤) (–?\d+) :$/.exec(q))) return [e((m[2] === "≤" ? "x peut être égal à " + m[1] + " : crochet tourné vers l'intérieur." : "x n'est pas égal à " + m[1] + " : crochet tourné vers l'extérieur.") + " " + (m[3] === "≤" ? maj(m[4]) + " est compris : crochet vers l'intérieur." : maj(m[4]) + " n'est pas compris : crochet vers l'extérieur."), A)];
    if ((m = /^\|x(?: ([+–]) (\d+))?\| (<|≤) (\d+) :$/.exec(q))) { const c = m[1] ? (m[1] === M ? +m[2] : -m[2]) : 0, r = +m[4], s = m[3]; return [e("|x" + (m[1] ? " " + m[1] + " " + m[2] : "") + "|, c'est la distance entre x et " + nf(c) + ". Elle doit être " + (s === "<" ? "plus petite que " : "au plus ") + r + "."), e("On part de " + nf(c) + " et on va de " + r + " de chaque côté.", nf(c) + " – " + r + " = " + nf(c - r) + " ; " + nf(c) + " + " + r + " = " + nf(c + r)), e(s === "≤" ? "Les bornes conviennent : crochets vers l'intérieur." : "Les bornes ne conviennent pas : crochets vers l'extérieur.", A)]; }
    if ((m = /^\|(–?\d+)\| =$/.exec(q))) return [e("La valeur absolue, c'est la distance à zéro. De " + m[1] + " à 0, il y a " + A + ".", "|" + m[1] + "| = " + A)];
    if ((m = /^\|(–?\d+) – (\(–\d+\)|\d+)\| =$/.exec(q))) { const a = pn(m[1]), b = pn(m[2].replace(/[()]/g, "")); return [e("On calcule d'abord à l'intérieur.", nf(a) + " – " + P(b) + " = " + nf(a - b)), e("La valeur absolue est la distance à zéro : toujours positive.", "|" + nf(a - b) + "| = " + A)]; }
    m = /^(?:x (<|≤|>|≥) (–?\d+)|(–?\d+) (<|≤|>|≥) x) :$/.exec(q); if (!m) return null;
    const s = m[1] || RET[m[4]], v = m[2] || m[3], S = [];
    if (m[4]) S.push(e("On lit dans l'autre sens.", "x " + s + " " + v));
    S.push(e((/[<≤]/.test(s) ? "x est plus petit : on part de –∞ et on s'arrête à " + v + "." : "x est plus grand : on part de " + v + " et on va jusqu'à +∞.") + (/[≤≥]/.test(s) ? " " + maj(v) + " convient : crochet vers l'intérieur." : " " + maj(v) + " ne convient pas : crochet vers l'extérieur."), A));
    return S;
  },
  s9(q, A) {
    let m = /^(.*) : (\w) =$/.exec(q); const v = m[2], F = m[1];
    if (FORM[F + "|" + v]) return FORM[F + "|" + v].map(x => e(x[0], x[1]));
    const T = F.split(", "), D = {}; T.slice(1).forEach(t => { const u = t.split(" = "); D[u[0]] = pn(u[1]); });
    const R = { "U = RI": () => [["R et I sont côte à côte : on multiplie.", "U = " + nf(D.R) + " × " + nf(D.I) + " = " + A]], "d = vt": () => [["v et t sont côte à côte : on multiplie.", "d = " + nf(D.v) + " × " + nf(D.t) + " = " + A]], "v = {d/t}": () => [["On remplace d et t.", "v = " + nf(D.d) + " ÷ " + nf(D.t) + " = " + A]],
      "A = {bh/2}": () => [["On remplace b et h.", nf(D.b) + " × " + nf(D.h) + " = " + nf(D.b * D.h)], ["On divise par 2.", "A = " + nf(D.b * D.h) + " ÷ 2 = " + A]], "P = 2(L + l)": () => [["D'abord la parenthèse.", nf(D.L) + " + " + nf(D.l) + " = " + nf(D.L + D.l)], ["On multiplie par 2.", "P = 2 × " + nf(D.L + D.l) + " = " + A]],
      "y = 3x + 2": () => [["On remplace x par " + nf(D.x) + ".", "3 × " + P(D.x) + " = " + nf(3 * D.x)], ["On ajoute 2.", "y = " + nf(3 * D.x) + " + 2 = " + A]] }[T[0]];
    return R ? R().map(x => e(x[0], x[1])) : null;
  },
  s10(q, A) { const S = lineaire(q.replace(/ :$/, "")); S.push(e("On écrit l'intervalle.", A)); return S; },
  s11(q, A) {
    let m;
    if ((m = new RegExp("^→\\{u\\}" + PT + ", →\\{v\\}" + PT + " : det =$").exec(q))) { const u = xy(m, 1), v = xy(m, 3); return [e("det = x × y' – y × x', avec →{u}(x ; y) et →{v}(x' ; y').", nf(u[0]) + " × " + P(v[1]) + " – " + P(u[1]) + " × " + P(v[0])), e("On calcule." + (pn(A) === 0 ? " Le résultat est 0 : les vecteurs sont colinéaires." : ""), nf(u[0] * v[1]) + " – " + P(u[1] * v[0]) + " = " + A)]; }
    m = new RegExp("^A" + PT + ", B" + PT + " : (.*) =$").exec(q); if (!m) return null;
    const a = xy(m, 1), b = xy(m, 3);
    if (m[5] === "milieu") return [e("Les coordonnées du milieu sont les moyennes. Pour x :", "(" + nf(a[0]) + " + " + P(b[0]) + ") ÷ 2 = " + nf((a[0] + b[0]) / 2)), e("Pour y :", "(" + nf(a[1]) + " + " + P(b[1]) + ") ÷ 2 = " + nf((a[1] + b[1]) / 2)), e("Donc :", A)];
    const dx = b[0] - a[0], dy = b[1] - a[1], S = [e("On fait « arrivée moins départ » : B moins A. Pour x :", nf(b[0]) + " – " + P(a[0]) + " = " + nf(dx)), e("Pour y :", nf(b[1]) + " – " + P(a[1]) + " = " + nf(dy))];
    if (m[5] !== "AB") return S.concat(e("Donc :", "→{AB}" + A));
    const s = dx * dx + dy * dy;
    S.push(e("On utilise Pythagore.", "AB² = " + P(dx) + "² + " + P(dy) + "² = " + dx * dx + " + " + dy * dy + " = " + s));
    const [u, r] = carre(s);
    S.push(e("AB est une longueur : on prend la racine carrée.", "AB = √" + s + (u > 1 && r > 1 ? " = √" + u * u + " × √" + r : "") + ("√" + s === A ? "" : " = " + A)));
    return S;
  },
  s12: droites,
  s13(q, A) {
    const m = /^f\(x\) = (.*), f\((–?\d+)\) =$/.exec(q), f = m[1], x = pn(m[2]), X = P(x); let u;
    if (f === "√x") return [e("On cherche le nombre positif dont le carré est " + nf(x) + ".", A + "² = " + nf(x) + ", donc √" + x + " = " + A)];
    if ((u = /^\|(.*)\|$/.exec(f))) { const v = k(lirePol(u[1]), 0)[0] + x; return [e("On remplace x par " + nf(x) + " à l'intérieur.", u[1].replace("x", nf(x)) + " = " + nf(v)), e("La valeur absolue est la distance à zéro.", "|" + nf(v) + "| = " + A)]; }
    if ((u = /^(–?)\{(\d+)\/x\}$/.exec(f))) { const n = (u[1] ? -1 : 1) * u[2], S = [e("On remplace x par " + nf(x) + ".", x < 0 ? (u[1] ? "–{" : "{") + u[2] + "/" + nf(x) + "} = " + fb(-n, -x) : fb(n, x))], r = x < 0 ? [-n, -x] : [n, x]; return r[1] === 1 ? S.slice(0, 0).concat(e("On remplace x par " + nf(x) + ".", nf(n) + " ÷ " + X + " = " + A)) : S.concat(simplifie(r[0], r[1])); }
    if ((u = /^\{(.*)\/(.*)\}$/.exec(f))) {
      const a = k(lirePol(u[1]), 0)[0] + x, b = k(lirePol(u[2]), 0)[0] + x, S = [e("On remplace x par " + nf(x) + ", en haut puis en bas.", u[1].replace("x", nf(x)) + " = " + nf(a) + " ; " + u[2].replace("x", nf(x)) + " = " + nf(b))];
      if (a === 0) return S.concat(e("Zéro divisé par un nombre non nul, c'est zéro.", "0 ÷ " + P(b) + " = 0"));
      if (a % b === 0) return S.concat(e("On divise.", nf(a) + " ÷ " + P(b) + " = " + A));
      const s = b < 0 ? -1 : 1; if (s < 0) S.push(e(a < 0 ? "Deux nombres négatifs : le résultat est positif." : "Un seul nombre négatif : le résultat est négatif.", nf(a) + " ÷ " + P(b) + " = " + fb(a * s, b * s))); else S.push(e("On écrit la fraction.", fb(a, b)));
      return S.concat(simplifie(a * s, b * s));
    }
    if ((u = /^\(x ([+–]) (\d+)\)\(x ([+–]) (\d+)\)$/.exec(f))) { const a = x + (u[1] === "+" ? +u[2] : -u[2]), b = x + (u[3] === "+" ? +u[4] : -u[4]); return [e("On remplace x par " + nf(x) + " dans chaque parenthèse.", nf(x) + " " + u[1] + " " + u[2] + " = " + nf(a) + " ; " + nf(x) + " " + u[3] + " " + u[4] + " = " + nf(b)), produit(a, "×", b)]; }
    if ((u = /^(–?\d*)\((.*)\)²(?: ([+–]) (\d+))?$/.exec(f))) {
      const c = u[1] === "" ? 1 : u[1] === M ? -1 : pn(u[1]), a = k(lirePol(u[2]), 0)[0] + x, v = c * a * a, S = [e("On remplace x par " + nf(x) + " dans la parenthèse.", lirePol(u[2]).length > 1 && /^x/.test(u[2]) ? u[2].replace("x", nf(x)) + " = " + nf(a) : u[2].replace("x", P(x)) + " = " + nf(a)), e("Puis le carré.", P(a) + "² = " + a * a)];
      if (c !== 1) S.push(produit(c, "×", a * a, "Puis la multiplication."));
      if (u[3]) S.push(ajoute(v, (u[3] === "+" ? 1 : -1) * u[4], "Enfin, on calcule."));
      return S;
    }
    if ((u = /^(–?)x³(?: \+ (\d+))?$/.exec(f))) { const c = x * x * x, S = [e("On remplace x par " + nf(x) + ".", X + "³ = " + X + " × " + X + " × " + X + " = " + nf(c))]; if (u[1]) S.push(e("Le signe – devant donne l'opposé." + (u[2] ? " Puis on ajoute " + u[2] + "." : ""), nf(-c) + " + " + u[2] + " = " + A)); return S; }
    const p = lirePol(f), a = k(p, 2)[0], b = k(p, 1)[0], c = k(p, 0)[0], S = [e("On remplace x par " + nf(x) + ". D'abord le carré.", X + "² = " + x * x)], T = [a * x * x];
    if (a !== 1) S.push(produit(a, "×", x * x, "Le terme en x²."));
    if (b) { T.push(b * x); if (b !== 1) S.push(produit(b, "×", x, "Le terme en x.")); }
    if (c) T.push(c);
    if (T.length > 1) S.push(e("On ajoute tout.", T.map((y, i) => (i ? (y < 0 ? " – " + nf(-y) : " + " + nf(y)) : nf(y))).join("") + " = " + A));
    return S;
  }
};

/* pourcentages du collège et de 2nde ; simple : sans coefficient multiplicateur (4e) */
function pourcents(q, A, simple) {
  let m; const cm = t => nf(1 + t / 100), sg = t => (/^\+/.test(t) ? 1 : -1) * pn(t.replace(/[+–% ]/g, ""));
  if ((m = /^([\d,]+) % de ([\d ,]+) =$/.exec(q))) return pourcent(pn(m[1]), pn(m[2]));
  if ((m = /^(\d+) % de (\d+) % =$/.exec(q))) return [e("On écrit les pourcentages avec une virgule et on multiplie.", nf(m[1] / 100) + " × " + nf(m[2] / 100) + " = " + nf(m[1] * m[2] / 1e4)), e("On revient aux pour cent : on multiplie par 100.", nf(m[1] * m[2] / 1e4) + " × 100 = " + nf(m[1] * m[2] / 100) + ", donc " + A)];
  if ((m = /^(\d+) sur (\d+), en % =$/.exec(q))) return enPourcent(+m[1], +m[2], A);
  if ((m = /^([\d ,]+), c'est (\d+) % de quel nombre \?$/.exec(q)) || (m = /^([\d ,]+) = (\d+) % de$/.exec(q))) {
    const v = pn(m[1]), t = +m[2], f = { 50: ["50 %, c'est la moitié. Le tout est le double.", 2], 25: ["25 %, c'est le quart. Le tout est 4 fois plus grand.", 4], 20: ["20 %, c'est le cinquième. Le tout est 5 fois plus grand.", 5], 10: ["10 %, c'est le dixième. Le tout est 10 fois plus grand.", 10], 5: ["5 %, c'est un vingtième. Le tout est 20 fois plus grand.", 20] }[t];
    if (f) return [e(f[0], f[1] + " × " + m[1] + " = " + A)];
    const g = t === 75 ? 25 : 10; return [e(t + " %, c'est " + t / g + " fois " + g + " %. On trouve " + g + " %.", m[1] + " ÷ " + t / g + " = " + nf(v / t * g)), e("100 %, c'est " + 100 / g + " fois " + g + " %.", 100 / g + " × " + nf(v / t * g) + " = " + A)];
  }
  if ((m = /^([\d ,]+) (augmenté|diminué) de ([\d,]+) % =$/.exec(q))) {
    const n = pn(m[1]), t = pn(m[3]), up = m[2] === "augmenté", v = n * t / 100;
    if (simple) return pourcent(t, n).concat(e(up ? "On augmente : on ajoute." : "On diminue : on enlève.", m[1] + (up ? " + " : " – ") + nf(v) + " = " + A));
    return [e((up ? "Augmenter" : "Diminuer") + " de " + m[3] + " %, c'est multiplier par 1 " + (up ? "+" : M) + " " + nf(t / 100) + ".", "1 " + (up ? "+" : M) + " " + nf(t / 100) + " = " + cm(up ? t : -t)), e("On multiplie.", m[1] + " × " + cm(up ? t : -t) + " = " + A)];
  }
  if ((m = /^CM\(([+–][\d,]+) %\) =$/.exec(q))) { const t = sg(m[1]); return [e((t > 0 ? "Une hausse : on part de 1 et on ajoute." : "Une baisse : on part de 1 et on enlève.") + " " + nf(abs(t)) + " %, c'est " + nf(abs(t) / 100) + ".", "1 " + (t > 0 ? "+" : M) + " " + nf(abs(t) / 100) + " = " + A)]; }
  if ((m = /^taux\(×([\d,]+)\) =$/.exec(q))) { const c = pn(m[1]); return [e("On enlève 1.", m[1] + " – 1 = " + nf(c - 1)), e(nf(c - 1) + ", c'est " + nf(Math.round((c - 1) * 1e4) / 100) + " centièmes" + (c > 1 ? " : une hausse." : " : une baisse."), A)]; }
  if ((m = /^([+–][\d,]+) % puis ([+–][\d,]+) % :$/.exec(q))) { const a = sg(m[1]), b = sg(m[2]), c = (1 + a / 100) * (1 + b / 100), d = c - 1; return [e("On ne peut pas ajouter les pourcentages : on multiplie les coefficients.", cm(a) + " × " + cm(b) + " = " + nf(c)), e("On enlève 1 pour retrouver l'évolution.", nf(c) + " – 1 = " + nf(d)), e(Math.abs(d) < 1e-9 ? "On revient au point de départ." : d > 0 ? "C'est une hausse." : "C'est une baisse.", A)]; }
  if ((m = /^réciproque de ([+–][\d,]+) % :$/.exec(q))) { const a = sg(m[1]), c = 1 + a / 100; return [e("Le coefficient de cette évolution est " + nf(c) + ". Pour revenir, on multiplie par son inverse.", "1 ÷ " + nf(c) + " = " + nf(1 / c)), e("On enlève 1.", nf(1 / c) + " – 1 = " + nf(1 / c - 1) + ", donc " + A)]; }
  return null;
}

/* factoriser : facteur commun, identités, facteur (x + m) commun */
function factoriser(q, A) {
  const t = q.replace(/ =$/, ""); let m;
  if ((m = /^\(([^()]*)\)² – (\d+)$/.exec(t))) { const r = Math.sqrt(+m[2]); return [e(m[2] + " est un carré : " + r + "². On reconnaît a² – b² = (a – b)(a + b).", t + " = (" + m[1] + " – " + r + ")(" + m[1] + " + " + r + ")"), e("On calcule dans chaque parenthèse.", "= " + A)].map((s, i) => (i ? e(s.t, "(" + m[1] + " – " + r + ")(" + m[1] + " + " + r + ") = " + A) : s)); }
  if ((m = /^\(([^()]*)\)\(([^()]*)\) ([+–]) (\d*)\(\1\)$/.exec(t))) { const c = m[4] || "1", p = lirePol(m[2]), f = pAdd(p, [[(m[3] === "+" ? 1 : -1) * +c, 1]]); return [e("(" + m[1] + ") est dans les deux termes : c'est le facteur commun." + (m[4] ? "" : " Le deuxième terme, c'est 1 × (" + m[1] + ")."), t + " = (" + m[1] + ")[(" + m[2] + ") " + m[3] + " " + c + "]"), e("On calcule dans le crochet.", m[2] + " " + m[3] + " " + c + " = " + pol(f)), e("Donc :", A)]; }
  const p = lirePol(t), a = k(p, 2)[0], b = k(p, 1)[0], c = k(p, 0)[0];
  if (a && !b && c < 0) { const u = Math.sqrt(a), v = Math.sqrt(-c), U = (u === 1 ? "" : u) + "x"; return [e("Deux carrés, avec un signe – entre eux : a² – b².", (u === 1 ? "x²" : a + "x² = (" + U + ")²") + (u === 1 ? "" : " ; ") + (u === 1 ? " – " : "") + (u === 1 ? -c + " = x² – " + v + "²" : -c + " = " + v + "²")), e("a² – b² = (a – b)(a + b).", t + " = " + A)]; }
  if (a && b && c) { const u = Math.sqrt(a), v = Math.sqrt(c), U = (u === 1 ? "" : u) + "x"; return [e("Le premier et le dernier terme sont des carrés.", a === 1 ? c + " = " + v + "²" : a + "x² = (" + U + ")² ; " + c + " = " + v + "²"), e("Celui du milieu est le double produit.", "2 × " + U + " × " + v + " = " + 2 * u * v + "x"), e("a² " + (b < 0 ? M : "+") + " 2ab + b² = (a " + (b < 0 ? M : "+") + " b)².", t + " = " + A)]; }
  const g = pgcd(a || b, a ? b : c) * ((a || b) < 0 ? -1 : 1);
  if (a) { const G = somme([[[g, 1], "x"]]), x = somme([[[a / g, 1], "x"]]); return [e(g < 0 ? "On met " + G + " en facteur. Avec le signe –, le premier terme de la parenthèse devient positif." : "On cherche ce qui est dans les deux termes : " + G + ".", somme([[[a, 1], "x²"]]) + " = " + G + " × " + (x[0] === M ? "(" + x + ")" : x) + " ; " + somme([[[b, 1], "x"]]) + " = " + G + " × " + P(b / g)), e("On le met devant la parenthèse.", t + " = " + A)]; }
  const x = somme([[[b / g, 1], "x"]]);
  return [e(g < 0 ? abs(g) === 1 ? "On met –1 en facteur : tous les signes changent." : "On met " + nf(g) + " en facteur : " + abs(g) + " divise les deux termes, et le signe – rend le premier terme de la parenthèse positif." : "On cherche le plus grand nombre qui divise les deux termes : " + nf(g) + ".", somme([[[b, 1], "x"]]) + " = " + nf(g) + " × " + x + " ; " + nf(c) + " = " + nf(g) + " × " + P(c / g)), e("On le met devant la parenthèse.", t + " = " + A)];
}

/* x² = a et (ax + b)² = c */
function carres(q, A) {
  const m = /^(.*) = (.*)$/.exec(q), S = []; let P0 = pAdd(lirePol(m[1]), pNeg(lirePol(m[2]))), par = /\(([^()]*)\)²/.exec(q);
  const fini = (nom, r) => {
    if (r[0] < 0) { S.push(e("Un carré n'est jamais négatif : " + nom + " ne peut pas valoir " + fq(r) + ". Il n'y a aucune solution.")); return null; }
    return r;
  };
  const racine = r => { const n = Math.sqrt(r[0]), d = Math.sqrt(r[1]); return Number.isInteger(n) && Number.isInteger(d) ? [n, d] : null; };
  if (par) {
    const X = par[1], L = lirePol(X), a = k(L, 1), b = k(L, 0), reste = pAdd(P0, pNeg(pMul(L, L))), c = oppo(k(reste, 0));
    /* (X)² + reste = 0, au signe près */
    const val2 = estNul([k(reste, 1)]) && !k(reste, 2)[0] ? c : k(pAdd(P0, pMul(L, L)), 0);
    if (!/^\([^()]*\)² = –?\d+$/.test(q)) S.push(e("On isole le carré.", "(" + X + ")² = " + fq(val2)));
    if (!fini("(" + X + ")²", val2)) return S;
    if (!val2[0]) { S.push(e("Seul zéro a pour carré zéro.", X + " = 0")); S.push(e("On résout.", "x = " + (A.includes("/") ? fq(sur(oppo(b), a)) : A))); return S; }
    const r = racine(val2);
    if (r) {
      const s = val(r);
      S.push(e("Deux nombres ont pour carré " + fq(val2) + " : " + s + " et –" + s + ".", X + " = " + s + " ou " + X + " = " + M + s));
      S.push(e("On résout les deux équations.", "x = " + fq(sur(plus(r, oppo(b)), a)) + " ou x = " + fq(sur(plus(oppo(r), oppo(b)), a))));
      return S;
    }
    const [u, w] = carre(val2[0]), R = rac(u, w);
    S.push(e(val2[0] + " n'est pas un carré parfait : on garde la racine.", (u > 1 ? "√" + val2[0] + " = " + R + ", donc " : "") + X + " = " + R + " ou " + X + " = " + M + R));
    S.push(e("On isole x. Le signe ± veut dire : une solution avec +, une avec –.", "x = " + A));
    return S;
  }
  let a = k(P0, 2), c = k(P0, 0); const v = sur(oppo(c), a);
  const dejaSeul = /^–?\d*x² = –?\d+$/.test(q);
  const co = a[0] < 0 && c[0] >= 0 ? [oppo(a), c] : [a, oppo(c)];
  if (!dejaSeul) S.push(e("On regroupe : les x² d'un côté, les nombres de l'autre.", somme([[co[0], "x²"]]) + " = " + fq(co[1])));
  const ici = dejaSeul ? lirePol(m[1]) : [zero, zero, co[0]], ka = k(ici, 2);
  if (!(ka[0] === 1)) S.push(e(ka[0] === -1 ? "On change les signes." : "On divise les deux côtés par " + nf(ka[0]) + ".", "x² = " + fq(v)));
  if (!fini("x²", v)) return S;
  if (!v[0]) { S.push(e("Seul zéro a pour carré zéro.", "x = 0")); return S; }
  const r = racine(v);
  if (r) { S.push(e("Deux nombres ont pour carré " + fq(v) + " : " + val(r) + " et –" + val(r) + ".", "x = " + M + val(r) + " ou x = " + val(r))); return S; }
  if (v[1] === 1) { const [u, w] = carre(v[0]); S.push(e(v[0] + " n'est pas un carré parfait : on garde la racine. ± veut dire : deux solutions.", (u > 1 ? "√" + v[0] + " = " + rac(u, w) + ", donc " : "") + "x = " + A)); return S; }
  const n = v[0] * v[1];
  S.push(e("On prend la racine carrée. ± veut dire : deux solutions.", "√{" + v[0] + "/" + v[1] + "} = √{" + n + "/" + v[1] * v[1] + "}, donc x = " + A));
  return S;
}

/* produit nul */
function produitNul(q) {
  const S = []; let m;
  const racines = L => L.map(p => sur(oppo(k(p, 0)), k(p, 1)));
  const fin = L => { /* L : facteurs en texte */
    const F = L.filter(t => /x/.test(t)), P1 = F.map(lirePol), R = racines(P1);
    const T = F.map(t => t + " = 0").filter((t, i, Z) => Z.indexOf(t) === i);
    if (T.length === 1) { S.push(e("Un carré est nul seulement si le nombre est nul.", T[0])); S.push(e("On résout.", "x = " + fq(R[0]))); return; }
    S.push(e("Un produit est nul quand l'un des facteurs est nul.", T.join(" ou ")));
    const V = R.map(fq).filter((t, i, Z) => Z.indexOf(t) === i);
    if (T.some((t, i) => t !== "x = " + V[i])) S.push(e(V.length === 1 ? "Les deux équations ont la même solution." : "On résout chaque équation.", V.map(v => "x = " + v).join(" ou ")));
  };
  const g = /^0 = (.*)$/.exec(q) || /^(.*) = 0$/.exec(q);
  if (g && /\(/.test(g[1])) {
    if ((m = /^\(([^()]*)\)²$/.exec(g[1]))) { fin([m[1]]); return S; }
    m = /^(–?\d*x?)?(\([^()]*\))(\([^()]*\))?$/.exec(g[1]);
    const L = []; if (m[1] && /x/.test(m[1])) L.push(m[1]); L.push(m[2].slice(1, -1)); if (m[3]) L.push(m[3].slice(1, -1));
    if (m[1] && !/x/.test(m[1])) S.push(e((m[1] === M ? "Le signe – devant ne change rien : l'opposé de zéro, c'est zéro." : "Le " + m[1] + " devant n'est pas nul.") + " On regarde les parenthèses."));
    fin(L); return S;
  }
  if ((m = /^\(([^()]*)\)² = \(([^()]*)\)²$/.exec(q))) {
    const p = lirePol(m[1]), r = lirePol(m[2]), R = [sur(plus(k(r, 0), oppo(k(p, 0))), plus(k(p, 1), oppo(k(r, 1)))), sur(oppo(plus(k(r, 0), k(p, 0))), plus(k(p, 1), k(r, 1)))];
    S.push(e("Deux nombres qui ont le même carré sont égaux ou opposés.", m[1] + " = " + m[2] + " ou " + m[1] + " = –(" + m[2] + ")"));
    S.push(e("On résout la première.", m[1] + " = " + m[2] + ", donc x = " + fq(R[0]))); S.push(e("On résout la seconde, sans oublier de changer tous les signes.", m[1] + " = " + pol(pNeg(r)) + ", donc x = " + fq(R[1])));
    return S;
  }
  if (/\(/.test(q)) { /* (x + m)(ax + b) = k(x + m) */
    const [G, D] = q.split(" = "), prod = /\)\(/.test(G) ? G : D, au = prod === G ? D : G, f = /^\(([^()]*)\)\(([^()]*)\)$/.exec(prod), X = f[1];
    const c = /\(/.test(au) ? /^(–?\d*)\(/.exec(au)[1] : "", kk = c === "" ? 1 : c === M ? -1 : pn(c), p = pAdd(lirePol(f[2]), [[-kk, 1]]);
    S.push(e("On ne divise pas par " + X + ", qui pourrait être nul. On met tout du même côté.", prod + (kk < 0 ? " + " : " – ") + (abs(kk) === 1 ? "" : abs(kk)) + "(" + X + ") = 0"));
    S.push(e("On factorise par (" + X + ").", "(" + X + ")(" + pol(p) + ") = 0")); fin([X, pol(p)]);
    return S;
  }
  const [G, D] = q.split(" = "), P0 = pAdd(lirePol(G), pNeg(lirePol(D))), s = k(P0, 2)[0] < 0 ? pNeg(P0) : P0, a = k(s, 2)[0], b = k(s, 1)[0];
  if (!(D === "0" && pol(P0) === G) && !(G === "0" && pol(P0) === D)) S.push(e("On met tout du même côté.", pol(s) + " = 0"));
  else if (s !== P0) S.push(e("On change tous les signes.", pol(s) + " = 0"));
  const F = somme([[[a, 1], "x"], [[b, 1], ""]]);
  S.push(e("x est dans les deux termes : on factorise.", "x(" + F + ") = 0"));
  fin(["x", F]);
  return S;
}

/* droites, pentes et systèmes */
function droites(q, A) {
  let m; const pq = (a, b) => Q(b[1] - a[1], b[0] - a[0]);
  const ordonnee = (S, pente, a) => {
    const v = fois(pente, [a[0], 1]), p = plus([a[1], 1], oppo(v));
    S.push(e("La droite passe par A : " + nf(a[1]) + " = " + (pente[0] === 1 && pente[1] === 1 ? "" : fq(pente) + " × ") + P(a[0]) + " + p.", "p = " + nf(a[1]) + " – " + Pq(v) + " = " + fq(p)));
    S.push(e("On écrit y = mx + p.", A));
  };
  if ((m = new RegExp("^A" + PT + ", B" + PT + " : (.*)$").exec(q))) {
    const a = xy(m, 1), b = xy(m, 3), S = [];
    if (a[0] === b[0]) return [e("A et B ont la même abscisse : la droite est verticale.", A)];
    const dy = b[1] - a[1], dx = b[0] - a[0], p = pq(a, b);
    S.push(e("Pente = {différence des y/différence des x}.", "m = {" + nf(b[1]) + " – " + P(a[1]) + "/" + nf(b[0]) + " – " + P(a[0]) + "} = " + (dx < 0 ? "{" + nf(dy) + "/" + nf(dx) + "}" : fb(dy, dx)) + (dx < 0 || dx !== p[1] ? " = " + fq(p) : "")));
    if (/pente/.test(m[5])) return S;
    if (dy === 0) return [e("A et B ont la même ordonnée : la droite est horizontale.", A)];
    ordonnee(S, p, a); return S;
  }
  if ((m = new RegExp("^pente (.*), passe par A" + PT + " :$").exec(q))) { const S = [e("La droite a pour équation y = mx + p, avec m = " + m[1] + ".")]; ordonnee(S, lireF(m[1]), xy(m, 2)); return S; }
  if ((m = /^(y = .*) et (y = .*) : point commun$/.exec(q))) {
    const u = lireDroite(m[1]), v = lireDroite(m[2]), g = m[1].slice(4), d = m[2].slice(4), sol = /\((–?\d+) ; (–?\d+)\)/.exec(A), x = pn(sol[1]);
    const S = [e("Au point commun, les deux y sont égaux.", g + " = " + d)].concat(lineaire(g + " = " + d));
    const s = u[0][1] === 1 ? u : v, c = s[0][0], p = s[1][0];
    S.push(e("On calcule y en remplaçant x par " + nf(x) + " dans la première équation.", "y = " + (c === 1 ? "" : nf(c) + " × ") + (c === 1 ? nf(x) : P(x)) + (p ? (p < 0 ? " – " + -p : " + " + p) : "") + " = " + sol[2])); S.push(e("Donc :", A));
    return S;
  }
  if ((m = /^(–?\d*)x ([+–]) (\d*)y = (–?\d+) et (–?\d*)x ([+–]) (\d*)y = (–?\d+) :$/.exec(q))) {
    const co = t => (t === "" ? 1 : t === M ? -1 : pn(t)), a = co(m[1]), b = (m[2] === "+" ? 1 : -1) * co(m[3]), c1 = pn(m[4]), c = co(m[5]), d = (m[6] === "+" ? 1 : -1) * co(m[7]), c2 = pn(m[8]);
    const eqn = (x, y, z) => somme([[[x, 1], "x"], [[y, 1], "y"]]) + " = " + nf(z), S = [], L = ppcm(abs(b), abs(d)), k1 = L / abs(b), k2 = L / abs(d), op = Math.sign(b) === Math.sign(d) ? -1 : 1;
    const sol = /\((–?\d+) ; (–?\d+)\)/.exec(A), x = pn(sol[1]), y = pn(sol[2]), X = a * k1 + op * c * k2, Z = c1 * k1 + op * c2 * k2;
    if (k1 > 1 || k2 > 1) S.push(e("On veut faire disparaître y. On multiplie " + (k1 > 1 ? "la 1re équation par " + k1 : "") + (k1 > 1 && k2 > 1 ? " et " : "") + (k2 > 1 ? (k1 > 1 ? "la 2e par " : "la 2e équation par ") + k2 : "") + ".", eqn(a * k1, b * k1, c1 * k1) + " et " + eqn(c * k2, d * k2, c2 * k2)));
    S.push(e((op < 0 ? "On soustrait" : "On ajoute") + " les deux équations : y disparaît.", somme([[[X, 1], "x"]]) + " = " + nf(Z)));
    if (X !== 1) S.push(e("On trouve x.", "x = " + nf(Z) + " ÷ " + P(X) + " = " + nf(x)));
    S.push(e("On remplace x par " + nf(x) + " dans la 1re équation.", (a === 1 ? nf(x) : nf(a) + " × " + P(x)) + " " + m[2] + " " + m[3] + "y = " + nf(c1)));
    const r = c1 - a * x;
    S.push(e("On trouve y.", (b === 1 ? "" : somme([[[b, 1], "y"]]) + " = " + nf(r) + ", donc ") + "y = " + nf(y))); S.push(e("Donc :", A));
    return S;
  }
  return null;
}

/* ---------- ce que le site appelle ---------- */
function etapes(enonce, reponse, code) {
  const f = CH[code]; if (!f) return null;
  try { const S = f(enonce, reponse, code); return S && S.length ? S : null; } catch (x) { return null; }
}
/* travail demandé : nombre d'étapes, taille et nature des nombres */
function durete(enonce, reponse, code) {
  const S = etapes(enonce, reponse, code) || [], t = enonce + " " + reponse;
  const chiffres = (enonce.match(/\d/g) || []).length, neg = (enonce.match(/\(–|^–/g) || []).length, virg = (t.match(/\d,\d/g) || []).length;
  return 3 * S.length + .6 * chiffres + 1.5 * neg + virg + (/\{|\/|√/.test(reponse) ? 2 : 0) + (/aucune|tout|±/.test(reponse) ? 12 : 0);
}
/* l'exemple à finir : les étapes jusqu'à la réponse, puis « ? » à la place de la réponse */
const simple = t => String(t).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, "$1/$2").replace(/[{}]/g, "");
const colle = t => simple(t).replace(/\s/g, "");
function aFinir(enonce, reponse, code) {
  const S = etapes(enonce, reponse, code);
  if (!S) return null;
  if (/quotient entier/.test(enonce)) return [e(S[0].t, S[0].c.replace(/× [\d ]+ =/, "× ? ="))];
  if (/^[ac]13$/.test(code)) return S.slice(0, -1).concat(e(S[S.length - 1].t, "?")); /* comparer : la réponse est un signe */
  const A = colle(reponse).replace(/^x=/, ""), deux = /[(\[\]]/.test(A) ? [] : A.split(";");
  const fin = c => {
    const n = colle(c), g = n.split("=")[0];
    if (!/x/.test(A) && /x/.test(g) && g !== "x") return false; /* « 2x = 4 » n'est pas encore la réponse */
    return n === A || n.endsWith("=" + A) || n.endsWith("≈" + A) || (deux.length > 1 && deux.every(z => n.includes("=" + z)));
  };
  /* la réponse dite dans une phrase : « … = 8 », « … est 0 » */
  const dit = /aucune|tout/.test(reponse) ? /aucune solution|tous les nombres/ : new RegExp("(=|≈|est|vaut|reste|donc|:|il y a) " + simple(reponse).replace(/^x = /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\d,/]*\\d)");
  let k = S.findIndex(x => x.c && fin(x.c));
  if (k < 0) { k = S.findIndex(x => dit.test(simple(x.t))); if (k < 0) k = S.length - 1; }
  const c = S[k].c, phrases = S[k].t.replace(/\.$/, "").split(/\. (?=[A-ZÀ-Ý«])/).filter(p => !dit.test(simple(p)));
  const cache = !c ? "?" : / ou /.test(c) && /x = /.test(c) ? c.replace(/x = .*?(?= ou |$)/g, "x = ?")
    : /, donc [^=≈]*$/.test(c) ? c.replace(/, donc [^=≈]*$/, ", donc ?")
    : /[=≈]/.test(c) && !/^[\[\]]/.test(c) ? c.replace(/([=≈]) [^=≈]*$/, "$1 ?").replace(/= (–?\d[\d ]*,\d*0|\{0\/\d+\}) = \?$/, "= ?") : "?";
  return S.slice(0, k).concat(e(phrases.length ? phrases.join(". ") + (/[:?!]$/.test(phrases[phrases.length - 1]) ? "" : ".") : "À toi de conclure.", cache));
}
/* questions trop particulières pour servir d'exemple : multiplier par 1, ajouter 0… */
const banal = t => /(^|[^\d,])[01] [×÷]|[×÷] \(?–?[01]\)?(?![\d,])|[+–] 0(?![\d,])|= 1(?![\d,])|f\([01]\)/.test(t);
return { etapes, aFinir, banal, durete, nf, chapitres: Object.keys(CH) };
});
