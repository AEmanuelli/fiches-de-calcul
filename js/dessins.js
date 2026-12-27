/* Fiches de calcul : les dessins des questions et des solutions.

   Dessins.enonce(énoncé, chapitre) → un SVG à montrer avec la question, ou "" ; il ne donne jamais la réponse.
   Dessins.solution(énoncé, réponse, chapitre) → un SVG à montrer avec la solution, ou "".
   Dessins.schema(description) → le schéma d'un problème de js/problemes.js, avec « ? » à la place de ce qu'on cherche.
   Chaque dessin porte une description (aria-label) pour les lecteurs d'écran. Les couleurs viennent de la page
   (classes .ds dans index.html). Aucune image décorative : elles gênent les élèves en difficulté
   (Cooper, Sidney et Alibali 2018, doi 10.1002/acp.3371). Ce fichier ne dépend de rien. */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique();
  else racine.Dessins = fabrique();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";

const abs = Math.abs, PI = Math.PI;
const esp = t => String(t).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const nf = x => { x = Math.round(x * 1e6) / 1e6; const [i, d] = String(abs(x)).split("."); return (x < 0 ? "–" : "") + esp(i) + (d ? "," + d : ""); };
const pn = t => +String(t).replace(/\s/g, "").replace(/[–−]/g, "-").replace(",", ".");
const r1 = x => Math.round(x * 10) / 10;
const borne = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- briques ---------- */
const svg = (w, h, c, alt) => `<svg class="ds" viewBox="0 0 ${r1(w)} ${r1(h)}" role="img" aria-label="${alt.replace(/"/g, "'")}">${c}</svg>`;
const ligne = (a, b, k) => `<line class="${k || "t"}" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`;
const poly = (P, k) => `<polygon class="${k || "t"}" points="${P.map(p => r1(p[0]) + "," + r1(p[1])).join(" ")}"/>`;
const rect = (x, y, w, h, k, r) => `<rect class="${k || "t"}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${r ? ` rx="${r}"` : ""}/>`;
const rond = (x, y, r, k) => `<circle class="${k || "t"}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
const chemin = (d, k) => `<path class="${k || "t"}" d="${d}"/>`;
const txt = (x, y, s, al, k) => `<text x="${r1(x)}" y="${r1(y)}"${al ? ` text-anchor="${al}"` : ' text-anchor="middle"'}${k ? ` class="${k}"` : ""}>${s}</text>`;
const larg = s => String(s).length * 8.4;
/* étiquette jaune : ce qu'on cherche, ou ce qu'on a trouvé */
const cle = (x, y, s) => { const w = Math.max(24, larg(s) + 12); return rect(x - w / 2, y - 16, w, 23, "cle", 7) + txt(x, y + .8, s, "middle", "ck"); };
const etiq = (x, y, s, cherche) => (cherche ? cle(x, y, s) : txt(x, y, s));
const vers = (a, b, d) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / n * d, a[1] + (b[1] - a[1]) / n * d]; };
const mil = (a, b, t) => [a[0] + (b[0] - a[0]) * (t === undefined ? .5 : t), a[1] + (b[1] - a[1]) * (t === undefined ? .5 : t)];
const angleDroit = (a, b, c, s) => { const p = vers(a, b, s || 11), q = vers(a, c, s || 11); return `<polyline class="f" points="${r1(p[0])},${r1(p[1])} ${r1(p[0] + q[0] - a[0])},${r1(p[1] + q[1] - a[1])} ${r1(q[0])},${r1(q[1])}"/>`; };
const arc = (a, b, c, r) => { const p = vers(a, b, r), q = vers(a, c, r), s = (p[0] - a[0]) * (q[1] - a[1]) - (p[1] - a[1]) * (q[0] - a[0]) > 0 ? 1 : 0; return chemin(`M${r1(p[0])} ${r1(p[1])}A${r} ${r} 0 0 ${s} ${r1(q[0])} ${r1(q[1])}`, "a"); };
const tiret = (a, b) => { const m = mil(a, b), n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [-(b[1] - a[1]) / n * 6, (b[0] - a[0]) / n * 6]; return ligne([m[0] - u[0], m[1] - u[1]], [m[0] + u[0], m[1] + u[1]], "f"); };
/* étiquette le long d'un côté, à l'extérieur d'un triangle dont le centre est g */
const cote = (a, b, g, s, cherche, d, t) => { const m = mil(a, b, t), n = Math.hypot(b[0] - a[0], b[1] - a[1]); let u = [-(b[1] - a[1]) / n, (b[0] - a[0]) / n]; if ((m[0] - g[0]) * u[0] + (m[1] - g[1]) * u[1] < 0) u = [-u[0], -u[1]]; const w = Math.abs(u[0]) * larg(s) / 2, D = (d || 13) + w; return etiq(m[0] + u[0] * D, m[1] + u[1] * D + 5, s, cherche); };
const pointe = (a, b, k) => { const p = vers(b, a, 9), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [-(b[1] - a[1]) / n * 4.5, (b[0] - a[0]) / n * 4.5]; return ligne(a, vers(b, a, 6), k) + `<polygon class="${k}p" points="${r1(b[0])},${r1(b[1])} ${r1(p[0] + u[0])},${r1(p[1] + u[1])} ${r1(p[0] - u[0])},${r1(p[1] - u[1])}"/>`; };
/* bond au-dessus d'une droite graduée */
const bond = (x1, x2, y, h, s) => { const m = (x1 + x2) / 2, d = x2 > x1 ? 1 : -1; return chemin(`M${r1(x1)} ${y}Q${r1(m)} ${r1(y - 2 * h)} ${r1(x2)} ${y - 3}`, "a") + `<polygon class="ap" points="${r1(x2)},${y - 1} ${r1(x2 - d * 9)},${y - 7} ${r1(x2 - d * 2)},${y - 12}"/>` + (s ? txt(m, y - h - 7, s, "middle", "g") : ""); };

/* ---------- triangle rectangle : Pythagore, cosinus, trigonométrie ---------- */
function triRect(q, rep) {
  const m = /^(\w)(\w)(\w) rectangle en \w, (.*) : (.*) [=≈]$/.exec(q), A = m[1], B = m[2], C = m[3], L = {}, ch = m[5]; let g = null;
  m[4].split(", ").forEach(t => { const u = /^(angle )?(\w+) = ([\d ,]+)/.exec(t); if (u[1]) g = pn(u[3]); else L[u[2]] = pn(u[3]); });
  const ab = A + B, ac = A + C, bc = B + C;
  let a = L[ab], b = L[ac]; const h = L[bc];
  if (g !== null) { if (h) { a = h * Math.cos(g * PI / 180); b = h * Math.sin(g * PI / 180); } else if (a) b = a * Math.tan(g * PI / 180); }
  if (h && a && !b) b = Math.sqrt(h * h - a * a); if (h && b && !a) a = Math.sqrt(h * h - b * b);
  const k = borne(b / a, .42, 1.25), W = k > .8 ? 150 / k * 1.0 : 190, H = W * k, x0 = (320 - W) / 2, y0 = 30 + H;
  const pA = [x0, y0], pB = [x0 + W, y0], pC = [x0, y0 - H], G = [x0 + W / 3, y0 - H / 3];
  const v = rep ? rep.replace(/^.*≈ /, "≈ ") : "?", lab = n => (ch === n ? v : L[n] !== undefined ? nf(L[n]) : "");
  let c = poly([pA, pB, pC], "t z") + angleDroit(pA, pB, pC);
  [[pA, pB, ab], [pA, pC, ac], [pB, pC, bc]].forEach(([u, w, n]) => { const s = lab(n); if (s) c += cote(u, w, G, s, ch === n); });
  c += txt(pA[0] - 12, pA[1] + 14, A, 0, "b") + txt(pB[0] + 12, pB[1] + 14, B, 0, "b") + txt(pC[0] - 4, pC[1] - 9, C, 0, "b");
  const angC = /^angle/.test(ch);
  if (g !== null || angC) {
    c += arc(pB, pA, pC, 30);
    const s = angC ? v : g + "°", al = Math.atan(k) / 2, d = al < .32 ? 62 : 50;
    c += etiq(pB[0] - Math.cos(al) * (d + larg(s) * .28), pB[1] - Math.sin(al) * d + 3, s, angC);
  }
  const dit = Object.keys(L).map(n => n + " = " + nf(L[n])).concat(g !== null ? ["angle en " + B + " de " + g + " degrés"] : []).join(", ");
  return svg(320, y0 + 28, c, `Triangle ${A}${B}${C}, rectangle en ${A}. ${dit}. On cherche ${ch}${rep ? " : " + rep : ""}.`);
}

/* ---------- Thalès ---------- */
function thales(q, rep) {
  const D = {}; q.replace(/(\w\w) = ([\d ]+(?:,\d+)?)/g, (_, k, v) => { D[k] = pn(v); return ""; });
  const ch = / : (\w\w) =$/.exec(q)[1], v = rep || "?", s = n => (n === ch ? v : D[n] !== undefined ? nf(D[n]) : "");
  const k = borne(D.AM !== undefined && D.AB !== undefined ? D.AM / D.AB : D.AN / D.AC, .34, .72);
  const A = [165, 28], B = [78, 172], C = [262, 172], M = mil(A, B, k), N = mil(A, C, k), G = [165, 120];
  let c = poly([A, B, C], "t z") + ligne(M, N, "a2");
  const mesure = (p, q2, n, sens) => { if (!s(n)) return ""; const u = Math.hypot(q2[0] - p[0], q2[1] - p[1]), o = [-(q2[1] - p[1]) / u * 30 * sens, (q2[0] - p[0]) / u * 30 * sens], a = [p[0] + o[0], p[1] + o[1]], b = [q2[0] + o[0], q2[1] + o[1]], m = mil(a, b, .56), w = larg(s(n)) / 2 + 9; return pointe(mil(a, b), a, "f") + pointe(mil(a, b), b, "f") + etiq(m[0] + (sens > 0 ? -w : w), m[1] + 5, s(n), n === ch); };
  c += mesure(A, B, "AB", 1) + mesure(A, C, "AC", -1);
  if (s("AM")) c += cote(A, M, G, s("AM"), ch === "AM", 6, .55); if (s("AN")) c += cote(A, N, G, s("AN"), ch === "AN", 6, .55);
  if (s("MN")) c += etiq((M[0] + N[0]) / 2, M[1] + 21, s("MN"), ch === "MN"); if (s("BC")) c += etiq(170, 193, s("BC"), ch === "BC");
  c += txt(A[0], 18, "A", 0, "b") + txt(B[0] - 12, B[1] + 14, "B", 0, "b") + txt(C[0] + 12, C[1] + 14, "C", 0, "b") + txt(M[0] - 14, M[1] + 3, "M", 0, "b") + txt(N[0] + 13, N[1] + 3, "N", 0, "b");
  return svg(340, 206, c, `Triangle ABC, M sur le côté AB, N sur le côté AC, MN parallèle à BC. ${Object.keys(D).map(n => n + " = " + nf(D[n])).join(", ")}. On cherche ${ch}${rep ? " : " + rep : ""}.`);
}

/* ---------- angles d'un triangle ---------- */
function angles(q, rep) {
  let m = /^(?:triangle )?(\w)(\w)(\w)(.*)$/.exec(q); const N = [m[1], m[2], m[3]], V = {}, ch = / : angle (\w) =$/.exec(q)[1];
  q.replace(/angle (\w) = (\d+)°/g, (_, n, v) => { V[n] = +v; return ""; });
  const droit = /rectangle/.test(q), iso = /isocèle/.test(q); if (droit) V[N[0]] = 90;
  if (iso) { if (V[N[0]] !== undefined) V[N[1]] = V[N[2]] = (180 - V[N[0]]) / 2; else { V[N[1]] = V[N[2]] = V[N[1]] || V[N[2]]; V[N[0]] = 180 - 2 * V[N[1]]; } }
  const manque = N.filter(n => V[n] === undefined); if (manque.length === 1) V[manque[0]] = 180 - N.reduce((s, n) => s + (V[n] || 0), 0);
  /* sommet principal en haut pour l'isocèle, à gauche sinon */
  const T = iso ? [N[1], N[2], N[0]] : [N[0], N[1], N[2]], a = V[T[0]] * PI / 180, b = V[T[1]] * PI / 180, u = Math.sin(b) / Math.sin(a + b), P0 = [[0, 0], [1, 0], [u * Math.cos(a), u * Math.sin(a)]];
  const xs = P0.map(p => p[0]), ys = P0.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys), e = Math.min(200 / w, 130 / h), dx = (320 - w * e) / 2 - Math.min(...xs) * e;
  const P = P0.map(p => [p[0] * e + dx, 34 + h * e - p[1] * e]), G = mil(mil(P[0], P[1]), P[2], 1 / 3), dit = n => (n === ch ? (rep || "?") : q.indexOf("angle " + n + " = ") >= 0 ? V[n] + "°" : "");
  let c = poly(P, "t z");
  T.forEach((n, i) => {
    const o = [P[(i + 1) % 3], P[(i + 2) % 3]];
    if (droit && n === N[0]) c += angleDroit(P[i], o[0], o[1]); else if (dit(n)) c += arc(P[i], o[0], o[1], 20);
    const s = dit(n), dir = vers(G, P[i], 1), ux = dir[0] - G[0], uy = dir[1] - G[1];
    const x = P[i][0] + ux * 15, y = P[i][1] + uy * 14 + 5;
    const bas = i < 2 && P[i][1] > P[2][1] - 1;
    c += txt(x, y, n, 0, "b");
    if (s) c += etiq(x + (ux < 0 ? -1 : 1) * (bas || abs(ux) > .35 ? larg(s) / 2 + (n === ch ? 18 : 12) : 0) + (abs(ux) <= .35 && !bas ? larg(s) / 2 + (n === ch ? 19 : 14) : 0), y, s, n === ch);
  });
  if (iso) c += tiret(P[2], P[0]) + tiret(P[2], P[1]);
  return svg(320, Math.max(...P.map(p => p[1])) + 26, c, `Triangle ${N.join("")}${droit ? " rectangle en " + N[0] : iso ? " isocèle en " + N[0] : ""}. ${N.filter(n => dit(n) && n !== ch).map(n => "Angle " + n + " : " + V[n] + " degrés").join(", ")}. On cherche l'angle ${ch}${rep ? " : " + rep : ""}.`);
}

/* ---------- périmètres, aires, volumes ---------- */
const fleche2 = (a, b) => pointe(mil(a, b), a, "f") + pointe(mil(a, b), b, "f");
function plan(q, rep) {
  let m, c; const v = rep || "?";
  if ((m = /^carré de côté (\d+) cm : (périmètre|aire)/.exec(q))) { const p = m[2] === "périmètre"; c = rect(105, 22, 110, 110, p ? "tour" : "t z2") + txt(160, 152, m[1] + " cm") + txt(222, 82, m[1] + " cm", "start") + etiq(160, 83, p ? "tour : " + v : v, 1); return svg(320, 162, c, `Carré de ${m[1]} centimètres de côté. On cherche ${p ? "la longueur du tour" : "la surface à l'intérieur"}${rep ? " : " + rep : ""}.`); }
  if ((m = /^rectangle (\d+) cm × (\d+) cm : (périmètre|aire)/.exec(q))) { const p = m[3] === "périmètre", k = borne(m[2] / m[1], .35, .85), H = 190 * k, y = 20; c = rect(50, y, 190, H, p ? "tour" : "t z2") + txt(145, y + H + 20, m[1] + " cm") + txt(247, y + H / 2 + 5, m[2] + " cm", "start") + etiq(145, y + H / 2 + 6, p ? "tour : " + v : v, 1); return svg(320, y + H + 30, c, `Rectangle de ${m[1]} centimètres sur ${m[2]}. On cherche ${p ? "la longueur du tour" : "la surface à l'intérieur"}${rep ? " : " + rep : ""}.`); }
  if ((m = /^carré de périmètre (\d+) cm/.exec(q))) { c = rect(105, 22, 110, 110, "tour") + txt(160, 82, "tour : " + m[1] + " cm") + etiq(160, 154, v, 1); return svg(320, 164, c, `Carré dont le tour mesure ${m[1]} centimètres. On cherche un côté${rep ? " : " + rep : ""}.`); }
  if ((m = /^rectangle : aire (\d+) cm², longueur (\d+) cm/.exec(q))) { const k = borne(m[1] / m[2] / m[2], .35, .85), H = 190 * k, y = 20; c = rect(50, y, 190, H, "t z2") + txt(145, y + H / 2 + 5, m[1] + " cm²") + txt(145, y + H + 20, m[2] + " cm") + etiq(272, y + H / 2 + 6, v, 1); return svg(320, y + H + 30, c, `Rectangle d'aire ${m[1]} centimètres carrés et de longueur ${m[2]} centimètres. On cherche la largeur${rep ? " : " + rep : ""}.`); }
  if ((m = /^cercle de diamètre (\d+) cm/.exec(q))) { c = rond(160, 78, 58, "tour") + fleche2([102, 78], [218, 78]) + rond(160, 78, 2.5, "p") + txt(160, 71, m[1] + " cm") + etiq(160, 112, "tour : " + v, 1); return svg(320, 148, c, `Cercle de diamètre ${m[1]} centimètres. On cherche la longueur du tour${rep ? " : " + rep : ""}.`); }
  if ((m = /^triangle, base (\d+) cm, hauteur (\d+) cm/.exec(q))) { const k = borne(m[2] / m[1], .4, .8), H = 170 * k, y = 18 + H; c = poly([[65, y], [255, y], [150, y - H]], "t z2") + ligne([150, y - H], [150, y], "d") + angleDroit([150, y], [255, y], [150, y - H], 9) + txt(144, y - H * .2, m[2] + " cm", "end") + txt(160, y + 20, m[1] + " cm") + etiq(184, y - H * .28, v, 1); return svg(320, y + 30, c, `Triangle de base ${m[1]} centimètres et de hauteur ${m[2]} centimètres. On cherche son aire${rep ? " : " + rep : ""}.`); }
  if ((m = /^parallélogramme, base (\d+) cm, hauteur (\d+) cm/.exec(q))) { const k = borne(m[2] / m[1], .35, .65), H = 160 * k, y = 18 + H; c = poly([[55, y], [215, y], [260, y - H], [100, y - H]], "t z2") + ligne([100, y - H], [100, y], "d") + angleDroit([100, y], [215, y], [100, y - H], 9) + txt(106, y - H * .4, m[2] + " cm", "start") + txt(135, y + 20, m[1] + " cm") + etiq(200, y - H * .4 + 1, v, 1); return svg(320, y + 30, c, `Parallélogramme de base ${m[1]} centimètres et de hauteur ${m[2]} centimètres. On cherche son aire${rep ? " : " + rep : ""}.`); }
  if ((m = /^pavé (\d+) cm × (\d+) cm × (\d+) cm/.exec(q)) || (m = /^cube d'arête (\d+) cm/.exec(q))) {
    const cube = !m[2], L = +m[1], l = +(m[2] || m[1]), h = +(m[3] || m[1]), M = Math.max(L, l, h), f = x => borne(x / M, .34, 1), a = 130 * f(L), b = 62 * f(l), e = 105 * f(h), x = (320 - a - b) / 2 - 8, y = 18 + e + b * .7;
    const S = [x, y], u = [x + a, y], w = [x + a, y - e], t = [x, y - e], d = [b, -b * .7], p = z => [z[0] + d[0], z[1] + d[1]];
    c = poly([S, u, w, t], "t z") + poly([u, p(u), p(w), w], "t z") + poly([t, w, p(w), p(t)], "t z2") + ligne(S, p(S), "d") + ligne(p(S), p(u), "d") + ligne(p(S), p(t), "d");
    c += txt(x + a / 2, y + 19, L + " cm") + (cube ? "" : txt(x + a + b / 2 + 8, y - b * .35 + 17, l + " cm", "start") + txt(x - 8, y - e / 2 + 5, h + " cm", "end"));
    c += etiq(x + a / 2, y - e / 2 + 6, v, 1);
    return svg(320, y + 28, c, cube ? `Cube de ${L} centimètres d'arête. On cherche son volume${rep ? " : " + rep : ""}.` : `Pavé droit de ${L} centimètres sur ${l} sur ${h}. On cherche son volume${rep ? " : " + rep : ""}.`);
  }
  if ((m = /^prisme, base (\d+) cm², hauteur (\d+) cm/.exec(q))) { const A = [88, 128], B = [188, 128], C = [150, 96], h = 74, up = p => [p[0], p[1] - h + 6]; c = poly([A, B, C], "t z2") + ligne(A, C, "d") + ligne(B, C, "d") + poly([up(A), up(B), up(C)], "t z") + ligne(A, up(A)) + ligne(B, up(B)) + ligne(C, up(C), "d") + fleche2([212, 128], [212, 60]) + txt(219, 99, m[2] + " cm", "start") + txt(138, 149, "base : " + m[1] + " cm²") + etiq(137, 90, v, 1); return svg(320, 158, c, `Prisme dont la base a une aire de ${m[1]} centimètres carrés, de hauteur ${m[2]} centimètres. On cherche son volume${rep ? " : " + rep : ""}.`); }
  if ((m = /^disque de rayon (\d+) cm/.exec(q))) { c = rond(160, 74, 56, "t z2") + pointe([160, 74], [216, 74], "f") + rond(160, 74, 2.5, "p") + txt(188, 67, m[1] + " cm") + etiq(150, 108, v, 1); return svg(320, 140, c, `Disque de rayon ${m[1]} centimètres. On cherche son aire${rep ? " : " + rep : ""}.`); }
  return "";
}

/* ---------- probabilités : urne, roue, dé ---------- */
function hasard(q, rep) {
  let m;
  if ((m = /^urne : (\d+) rouges?, (\d+) bleues?(?:, (\d+) vertes?)? : P\((.*)\)/.exec(q))) {
    const n = [+m[1], +m[2], +(m[3] || 0)], B = [], L = ["R", "B", "V"]; n.forEach((k, i) => { for (let j = 0; j < k; j++) B.push(i); });
    const par = B.length > 16 ? 8 : B.length > 8 ? 7 : 6, li = Math.ceil(B.length / par), h = li * 27 + 14, ev = m[4], ok = i => (/^pas/.test(ev) ? !ev.includes(["rouge", "bleue", "verte"][i]) : ev.includes(["rouge", "bleue", "verte"][i]));
    const W = par * 27 + 18, x0 = (320 - W) / 2; let c = chemin(`M${x0} 8v${h}q0 12 12 12h${W - 24}q12 0 12-12v-${h}`, "t");
    B.forEach((k, i) => { const x = x0 + 22 + (i % par) * 27, y = h - Math.floor(i / par) * 27; c += rond(x, y, 11, "bo" + k + (rep && ok(k) ? " vu" : "")) + txt(x, y + 5, L[k], "middle", "bl"); });
    return svg(320, h + 28, c, `Urne avec ${n[0]} boule${n[0] > 1 ? "s" : ""} rouge${n[0] > 1 ? "s" : ""}, ${n[1]} bleue${n[1] > 1 ? "s" : ""}${n[2] ? ", " + n[2] + " verte" + (n[2] > 1 ? "s" : "") : ""}.`);
  }
  if ((m = /^roue de (\d+) parts, (\d+) gagnantes?/.exec(q))) {
    const n = +m[1], g = +m[2]; let c = "";
    for (let i = 0; i < n; i++) { const a = -PI / 2 + 2 * PI * i / n, b = a + 2 * PI / n; c += chemin(`M160 72L${r1(160 + 60 * Math.cos(a))} ${r1(72 + 60 * Math.sin(a))}A60 60 0 ${n === 1 ? 1 : 0} 1 ${r1(160 + 60 * Math.cos(b))} ${r1(72 + 60 * Math.sin(b))}Z`, "t " + (i < g ? "gag" : "z")); }
    return svg(320, 142, c, `Roue partagée en ${n} parts égales, ${g} en jaune : ${g > 1 ? "les parts gagnantes" : "la part gagnante"}.`);
  }
  if ((m = /^dé équilibré à 6 faces, P\((.*)\)/.exec(q)) && rep) {
    const F = { "un nombre pair": [2, 4, 6], "nombre pair": [2, 4, 6], "un nombre impair": [1, 3, 5], "nombre impair": [1, 3, 5], "un multiple de 3": [3, 6], "nombre multiple de 3": [3, 6], "un nombre plus grand que 4": [5, 6], "nombre supérieur à 4": [5, 6], "au moins 2": [2, 3, 4, 5, 6], "un nombre plus petit que 3": [1, 2], "nombre inférieur ou égal à 2": [1, 2], "nombre premier": [2, 3, 5], "nombre inférieur à 7": [1, 2, 3, 4, 5, 6], "moins de 7": [1, 2, 3, 4, 5, 6], "nombre égal à 6": [6] }, u = /^obtenir ([1-6])$/.exec(m[1]), V = u ? [+u[1]] : F[m[1]] || [];
    const PTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    let c = ""; for (let i = 1; i <= 6; i++) { const x = 10 + (i - 1) * 51; c += rect(x, 6, 44, 44, "t " + (V.includes(i) ? "gag" : ""), 8); PTS[i].forEach(p => { c += rond(x + 22 + p[0] * 11, 28 + p[1] * 11, 4, V.includes(i) ? "pn" : "p"); }); }
    return svg(320, 56, c, `Les six faces du dé. ${V.length ? "En jaune, celles qui conviennent : " + V.join(", ") : "Aucune ne convient"}.`);
  }
  return "";
}

/* ---------- barres de fractions ---------- */
const lireF = t => { const m = /^(–?)\{([\d ]+)\/([\d ]+)\}$/.exec(t.trim()); return m ? [(m[1] ? -1 : 1) * pn(m[2]), pn(m[3])] : [pn(t), 1]; };
/* une barre par entier, d parts chacune ; T = [[nombre de parts, classe], …] à la suite */
function barre(y, d, T, nom, ents, h) {
  const n = ents || Math.max(1, Math.ceil(T.reduce((s, t) => s + t[0], 0) / d)), x0 = nom ? 62 : 14, W = (320 - x0 - 12 - (n - 1) * 8) / n; let c = nom ? txt(x0 - 10, y + (h || 26) / 2 + 5, nom, "end") : "", i = 0; const K = [];
  T.forEach(([k, cl]) => { for (let j = 0; j < k; j++) K.push(cl); });
  for (let e = 0; e < n; e++) for (let j = 0; j < d; j++, i++) c += rect(x0 + e * (W + 8) + j * W / d, y, W / d, h || 26, "t1 " + (K[i] || "vide"));
  return c;
}
const fh = (n, d) => n + "/" + d, pt = n => n + " part" + (pn(String(n)) >= 2 ? "s" : "");
function fractions(q, rep) {
  let m;
  if ((m = /^(–?\{\d+\/\d+\}|\d+) ([+–]) (\{\d+\/\d+\}) =$/.exec(q)) && !/^–/.test(q)) {
    const a = lireF(m[1]), b = lireF(m[3]), g = (x, y) => (y ? g(y, x % y) : x), D = a[1] / g(a[1], b[1]) * b[1], x = a[0] * D / a[1], y = b[0] * D / b[1], s = m[2] === "+" ? x + y : x - y, E = Math.max(1, Math.ceil(Math.max(x, m[2] === "+" ? s : x) / D));
    if (D > 20 || E > 3 || s < 0) return "";
    if (m[2] === "+") return svg(320, 92, barre(6, D, [[x, "c1"], [y, "c2"]], "", E) + txt(160, 56, `${fh(x, D)} + ${fh(y, D)} = ${fh(s, D)}`) + rect(84, 72, 13, 13, "t1 c1") + txt(102, 84, fh(x, D), "start") + rect(180, 72, 13, 13, "t1 c2") + txt(198, 84, fh(y, D), "start"), `Barre partagée en ${pt(D)} : ${pt(x)}, puis ${pt(y)}. En tout ${pt(s)} sur ${D}.`);
    return svg(320, 92, barre(6, D, [[s, "c1"], [y, "ote"]], "", E) + txt(160, 56, `${fh(x, D)} – ${fh(y, D)} = ${fh(s, D)}`) + rect(84, 72, 13, 13, "t1 c1") + txt(102, 84, "reste " + fh(s, D), "start") + rect(196, 72, 13, 13, "t1 ote") + txt(214, 84, "enlevé", "start"), `Barre partagée en ${pt(D)} : on part de ${pt(x)}, on en enlève ${y}. Il en reste ${s} sur ${D}.`);
  }
  if ((m = /^(\d+) × \{(\d+)\/(\d+)\} =$/.exec(q))) { const k = +m[1], a = +m[2], d = +m[3], T = [], E = Math.ceil(k * a / d); if (E > 3 || d * E > 27) return ""; for (let i = 0; i < k; i++) T.push([a, i % 2 ? "c2" : "c1"]); return svg(320, 62, barre(6, d, T, "", E) + txt(160, 56, `${k} fois ${fh(a, d)} = ${fh(k * a, d)}`), `${k} fois ${pt(a)}, chaque entier est partagé en ${d}. En tout ${pt(k * a)}.`); }
  if ((m = /^\{(\d+)\/(\d+)\} = \{\?\/(\d+)\} : \? =$/.exec(q))) return +m[3] > 27 ? "" : svg(320, 74, barre(6, +m[2], [[+m[1], "c1"]], fh(m[1], m[2])) + barre(40, +m[3], [[pn(rep), "c1"]], fh(rep, m[3])), `Deux barres de même longueur : ${pt(m[1])} sur ${m[2]}, c'est ${pt(rep)} sur ${m[3]}.`);
  if ((m = /^\{(\d+)\/(\d+)\} de (\d+) =$/.exec(q))) { const a = +m[1], d = +m[2], n = +m[3], E = Math.ceil(a / d); if (E > 1) return ""; let c = txt(160, 18, n + " en tout") + barre(26, d, [[a, "c1"]]); if (d <= 8) for (let j = 0; j < d; j++) c += txt(14 + 294 / d * (j + .5), 44, nf(n / d), "middle", j < a ? "b" : "g"); return svg(320, 78, c + txt(14 + 147 * a / d, 72, rep, "middle", "b"), `Barre de ${n}, partagée en ${d} parts de ${nf(n / d)}. ${a} part${a > 1 ? "s" : ""} : ${rep}.`); }
  if ((m = /^(\{\d+\/\d+\}) … (\{\d+\/\d+\}|1) : /.exec(q))) { const a = lireF(m[1]), b = m[2] === "1" ? [a[1], a[1]] : lireF(m[2]), E = Math.max(Math.ceil(a[0] / a[1]), Math.ceil(b[0] / b[1])); if (E > 2 || Math.max(a[1], b[1]) > 24) return ""; return svg(320, 74, barre(6, a[1], [[a[0], "c1"]], fh(a[0], a[1]), E) + barre(40, b[1], [[b[0], "c2"]], m[2] === "1" ? "1" : fh(b[0], b[1]), E), `Deux barres de même longueur. La première montre ${pt(a[0])} sur ${a[1]}, la seconde ${pt(b[0])} sur ${b[1]}.`); }
  return "";
}

/* ---------- droites graduées ---------- */
/* axe de a à b, pas des graduations, pas des nombres écrits */
function axe(a, b, pas, lab, y, x0, x1) {
  x0 = x0 || 16; x1 = x1 || 304;
  if (lab) { const w = Math.max(larg(nf(Math.ceil(a))), larg(nf(Math.floor(b)))) * .92 + 6; while (lab / (b - a) * (x1 - x0) < w && lab < 40) lab = { .05: .1, .1: .5, .5: 1, 1: 2, 2: 5, 5: 10, 10: 20, 20: 40 }[lab] || 40; }
  const X = v => x0 + (v - a) / (b - a) * (x1 - x0); let c = pointe([x0 - 8, y], [x1 + 14, y], "f");
  for (let v = Math.ceil(a / pas - 1e-9) * pas; v <= b + 1e-9; v += pas) { const r = Math.round(v / pas) * pas, g = lab && abs(r / lab - Math.round(r / lab)) < 1e-6; c += ligne([X(r), y - (g ? 6 : 4)], [X(r), y + (g ? 6 : 4)], "f"); if (g) c += txt(X(r), y + 22, nf(r), "middle", abs(r) < 1e-9 ? "b" : "g"); }
  return { c, X };
}
const echelle = d => (d <= 2.5 ? [.1, .5] : d <= 5 ? [.5, 1] : d <= 14 ? [1, 1] : d <= 24 ? [1, 5] : d <= 60 ? [5, 10] : d <= 130 ? [10, 20] : [20, 40]);
function sauts(a, S, alt) { /* part de a, ajoute chaque terme de S */
  const L = [a]; S.forEach(s => L.push(L[L.length - 1] + s)); const lo = Math.min(0, ...L), hi = Math.max(0, ...L), d = hi - lo, m = Math.max(1, d * .06), [p, l] = echelle(d + 2 * m);
  /* deux bonds qui se recouvrent : le second passe nettement au-dessus */
  const X0 = v => (v - lo + m) / (d + 2 * m) * 288, mi = i => X0((L[i] + L[i + 1]) / 2), monte = S.map((_, i) => i > 0 && abs(mi(i) - mi(i - 1)) < 34), H = monte.includes(true) ? 16 : 0;
  const A = axe(lo - m, hi + m, p, l, 62 + H); let c = A.c;
  S.forEach((s, i) => { const x = A.X(L[i]), y = A.X(L[i + 1]); c += bond(x, y, 58 + H, monte[i] ? 45 : borne(abs(y - x) / 5, 10, 20), (s < 0 ? "– " : "+ ") + nf(abs(s))); });
  c += rond(A.X(a), 62 + H, 5, "dep") + rond(A.X(L[L.length - 1]), 62 + H, 5.5, "arr");
  return svg(320, 88 + H, c, alt || `Droite graduée. On part de ${nf(a)}${S.map(s => (s < 0 ? ", on recule de " : ", on avance de ") + nf(abs(s))).join("")} : on arrive à ${nf(L[L.length - 1])}.`);
}
function relatifs(q) {
  const t = q.replace(/ =$/, "").replace(/\(\+([\d,]+)\)/g, "$1"), N = "(\\(–[\\d,]+\\)|[\\d,]+)", m = new RegExp("^(–?[\\d,]+) ([+–]) " + N + "$").exec(t), g = x => pn(x.replace(/[()]/g, ""));
  if (m) { const b = g(m[3]) * (m[2] === "+" ? 1 : -1); return abs(g(m[1])) > 60 ? "" : sauts(g(m[1]), [b]); }
  const u = /^(opposé|valeur absolue) de (.*)$/.exec(t);
  if (u) { const v = pn(u[2]), M = abs(v), [p, l] = echelle(2.3 * M), A = axe(-M * 1.12, M * 1.12, p, l, 56); let c = A.c; if (u[1] === "opposé") c += bond(A.X(0), A.X(v), 52, 16, nf(M)) + bond(A.X(0), A.X(-v), 52, 16, nf(M)) + rond(A.X(v), 56, 5, "dep") + rond(A.X(-v), 56, 5.5, "arr"); else c += bond(A.X(v), A.X(0), 52, 16, "distance : " + nf(M)) + rond(A.X(v), 56, 5, "dep"); return svg(320, 84, c, u[1] === "opposé" ? `Droite graduée : ${nf(v)} et ${nf(-v)} sont à la même distance de zéro.` : `Droite graduée : la distance de ${nf(v)} à zéro est ${nf(M)}.`); }
  return "";
}
function deuxPoints(x, y) {
  const a = pn(x), b = pn(y), lo = Math.min(a, b), hi = Math.max(a, b), neg = lo < 0, bas = neg && hi - lo > 1 ? Math.min(lo, 0) : lo, haut = neg && hi - lo > 1 ? Math.max(hi, 0) : hi, d = Math.max(haut - bas, .02), m = d * .18, D = d + 2 * m;
  const pas = D <= .12 ? [.01, .05] : D <= .35 ? [.01, .1] : echelle(D), A = axe(bas - m, haut + m, pas[0], pas[1], 46), pres = abs(A.X(a) - A.X(b)) < (larg(x) + larg(y)) / 2 + 18;
  const e = (v, s, k, dy) => rond(A.X(v), 46, 5, k) + txt(borne(A.X(v), 20, 300), 33 - dy, s, "middle", "b");
  if (a === b) return svg(320, 74, A.c + e(a, x + " = " + y, "arr", 0), `Droite graduée : ${x} et ${y} sont au même endroit.`);
  return svg(320, 74, A.c + e(a, x, "dep", 0) + e(b, y, "arr", pres ? 16.5 : 0), `Droite graduée : ${nf(lo)} est à gauche de ${nf(hi)}, donc plus petit.`);
}
function intervalle(I) {
  const m = /^([\[\]])(.*) ; (.*)([\[\]])$/.exec(I); if (!m) return ""; const lit = t => { if (/∞/.test(t)) return null; const f = lireF(t.replace(/\+/, "")); return f[0] / f[1]; }, a = lit(m[2]), b = lit(m[3]), nom = t => { const f = /^(–?)\{(\d+)\/(\d+)\}$/.exec(t); return f ? f[1] + f[2] + "/" + f[3] : t; };
  const lo = a === null ? b - 5 : a, hi = b === null ? a + 5 : b, d = hi - lo, g = Math.max(1.2, d * .22), [p] = echelle(d + 2 * g), A = axe(lo - g, hi + g, p, 0, 44), xa = a === null ? 8 : A.X(a), xb = b === null ? 312 : A.X(b);
  const croch = (x, s) => { const u = s === "[" ? 7 : -7; return chemin(`M${r1(x + u)} 32H${r1(x)}V56H${r1(x + u)}`, "cr"); };
  let c = A.c + ligne([xa, 44], [xb, 44], "sol"); if (a !== null) c += croch(xa, m[1]) + txt(xa, 76, nom(m[2]), "middle", "b"); if (b !== null) c += croch(xb, m[4]) + txt(xb, 76, nom(m[3]), "middle", "b");
  if (lo - g < 0 && hi + g > 0 && (a === null || abs(A.X(0) - xa) > 30) && (b === null || abs(A.X(0) - xb) > 30)) c += txt(A.X(0), 76, "0", "middle", "g");
  return svg(320, 84, c, `Droite graduée : les solutions vont de ${a === null ? "moins l'infini" : nom(m[2])} à ${b === null ? "plus l'infini" : nom(m[3])}.`);
}

/* ---------- pourcentages : une barre, deux échelles ---------- */
function barrePct(t, n, v, uniteN) {
  const x0 = 16, W = 288, M = Math.max(100, t), X = p => x0 + W * p / M, u = uniteN || "";
  let c = rect(x0, 26, X(100) - x0, 26, "t1 vide") + rect(x0, 26, X(t) - x0, 26, "t1 c1"); if (t > 100) c += ligne([X(100), 22], [X(100), 56], "t");
  const etq = (p, s, y, k) => txt(borne(X(p), larg(s) / 2 + 2, 318 - larg(s) / 2), y, s, "middle", k), pres = abs(X(100) - X(t)) < 60;
  c += (X(t) - x0 > 62 ? txt(x0, 18, "0 %", "start", "g") : "") + (X(t) - x0 > 40 ? txt(x0, 70, "0", "start", "g") : "") + etq(t, nf(t) + " %", 18, "b") + etq(t, nf(v) + u, 70, "b"); if (t !== 100 && !pres) c += etq(100, "100 %", 18, "g") + etq(100, nf(n) + u, 70, "g");
  return svg(320, 76, c, `Barre : 100 % représente ${nf(n)}, et ${nf(t)} % représente ${nf(v)}.`);
}
function pourcents(q, rep) {
  let m;
  if ((m = /^([\d,]+) % de ([\d ,]+) =$/.exec(q))) return barrePct(pn(m[1]), pn(m[2]), pn(rep));
  if ((m = /^fréquence (\d+) % sur (\d+) élèves/.exec(q))) return barrePct(+m[1], +m[2], pn(rep));
  if ((m = /^(\d+)(?: élèves?)? sur (\d+), (?:fréquence )?en % =$/.exec(q))) return barrePct(pn(rep.replace(" %", "")), +m[2], +m[1]);
  if ((m = /^([\d ,]+), c'est (\d+) % de quel nombre \?$/.exec(q)) || (m = /^([\d ,]+) = (\d+) % de$/.exec(q))) return barrePct(+m[2], pn(rep), pn(m[1]));
  if ((m = /^([\d ,]+) (augmenté|diminué) de ([\d,]+) % =$/.exec(q))) {
    const n = pn(m[1]), v = n * pn(m[3]) / 100, up = m[2] === "augmenté", M = up ? n + v : n, X = z => 16 + 288 * z / M, a = up ? n : n - v;
    const c = rect(16, 26, X(a) - 16, 26, "t1 c1") + rect(X(a), 26, X(up ? n + v : n) - X(a), 26, "t1 " + (up ? "c2" : "ote")) + txt((16 + X(a)) / 2, 44, nf(a), "middle", "b") + txt(borne((X(a) + X(M)) / 2, 30, 300 - larg(nf(v)) / 2), 18, (up ? "+ " : "– ") + nf(v) + " (" + m[3] + " %)", X(a) > 200 ? "end" : "middle") + txt(up ? 160 : (16 + X(a)) / 2, 70, up ? "en tout : " + rep : "il reste : " + rep, "middle", "b");
    return svg(320, 78, c, up ? `Barre : ${nf(n)}, plus ${nf(v)}, en tout ${rep}.` : `Barre : ${nf(n)}, on enlève ${nf(v)}, il reste ${rep}.`);
  }
  return "";
}

/* ---------- tableaux de proportionnalité ---------- */
function tableau(L1, L2, A, noms, alt) { /* deux lignes de nombres, A = flèches [de, vers, texte] au-dessus */
  const n = L1.length, x0 = Math.max(...noms.map(larg)) > 74 ? 98 : 84, w = (320 - x0 - 8) / n; let c = "";
  A.forEach(([i, j, s]) => { const a = x0 + w * (i + .5) + (j > i ? 8 : -8), b = x0 + w * (j + .5) - (j > i ? 8 : -8); c += chemin(`M${r1(a)} 37Q${r1((a + b) / 2)} 11 ${r1(b)} 35`, "a") + `<polygon class="ap" points="${r1(b)},37 ${r1(b - 9)},32 ${r1(b - 1)},25"/>` + txt((a + b) / 2, 16, s, "middle", "b"); });
  [L1, L2].forEach((L, r) => { c += rect(8, 41 + r * 30, x0 - 8, 30, "t1 ent") + txt(14, 61 + r * 30, noms[r], "start"); L.forEach((v, i) => { const k = v && v[0] === "*"; c += rect(x0 + w * i, 41 + r * 30, w, 30, "t1 " + (k ? "cle" : "vide")) + txt(x0 + w * (i + .5), 61 + r * 30, k ? v.slice(1) : v, "middle", k ? "ck" : ""); }); });
  return svg(320, 106, c, alt);
}
function proportion(q, rep) {
  let m; const R = rep.replace(/ (€|g|km|m)$/, "");
  if ((m = /^1 kg coûte ([\d,]+) € ; ([\d,]+) kg :$/.exec(q))) return tableau(["1", m[2]], [m[1], "*" + R], [[0, 1, "× " + m[2]]], ["kilos", "euros"], `Tableau : 1 kilo coûte ${m[1]} euros, ${m[2]} kilos coûtent ${rep}.`);
  if ((m = /^(\d+) kg coûtent ([\d,]+) € ; (\d+) kg :$/.exec(q))) { const k = m[3] / m[1]; return tableau([m[1], m[3]], [m[2], "*" + R], [[0, 1, k < 1 ? "÷ 2" : "× " + k]], ["kilos", "euros"], `Tableau : ${m[1]} kilos coûtent ${m[2]} euros, ${m[3]} kilos coûtent ${rep}.`); }
  if ((m = /^(\d+) (cahiers|L) coûtent ([\d,]+) € ; (\d+) (?:cahiers|L) :$/.exec(q))) { const u = nf(Math.round(pn(m[3]) / m[1] * 100) / 100).replace(/,(\d)$/, ",$10"); return tableau([m[1], "1", m[4]], [m[3], u, "*" + R], [[0, 1, "÷ " + m[1]], [1, 2, "× " + m[4]]], [m[2] === "L" ? "litres" : "cahiers", "euros"], `Tableau : ${m[1]} coûtent ${m[3]} euros, 1 coûte ${u}, ${m[4]} coûtent ${rep}.`); }
  if ((m = /^([\d ]+) g de farine pour (\d+) personnes ; (\d+) personnes :$/.exec(q)) && Math.abs(pn(m[1]) / m[2] * 100 % 1) < 1e-9) return tableau([m[2], "1", m[3]], [m[1], nf(pn(m[1]) / m[2]), "*" + R], [[0, 1, "÷ " + m[2]], [1, 2, "× " + m[3]]], ["personnes", "farine (g)"], `Tableau : ${m[1]} grammes pour ${m[2]} personnes, ${rep} pour ${m[3]}.`);
  if ((m = /^(\d+) personnes : (\d+) œufs? ; (\d+) personnes :$/.exec(q))) return tableau([m[1], "1", m[3]], [m[2], nf(m[2] / m[1]), "*" + R], [[0, 1, "÷ " + m[1]], [1, 2, "× " + m[3]]], ["personnes", "œufs"], `Tableau : ${m[2]} œufs pour ${m[1]} personnes, ${rep} pour ${m[3]}.`);
  if ((m = /^partager (\d+) € selon le ratio (\d+):(\d+), petite part :$/.exec(q))) { const a = +m[2], b = +m[3], u = m[1] / (a + b), w = 292 / (a + b); let c = ""; for (let i = 0; i < a + b; i++) c += rect(14 + i * w, 24, w, 28, "t1 " + (i < a ? "c1" : "vide")) + txt(14 + (i + .5) * w, 43, u, "middle", i < a ? "b" : "g"); return svg(320, 80, c + txt(160, 16, m[1] + " € en " + (a + b) + " parts") + txt(14 + a * w / 2, 72, rep, "middle", "b") + txt(14 + (a + b / 2) * w, 72, b * u + " €", "middle", "g"), `Barre de ${m[1]} euros partagée en ${pt(a + b)} de ${u} euros. ${pt(a)} : ${rep}.`); }
  return "";
}

/* ---------- durées ---------- */
function duree(q, rep) {
  const m = /^de (.*) à (.*), en min :$/.exec(q); if (!m) return "";
  const H = t => { const u = /^(\d+) h(?: (\d+))?$/.exec(t); return u[1] * 60 + +(u[2] || 0); }, a = H(m[1]), b = H(m[2]), P = [a]; if (a % 60 && Math.ceil(a / 60) * 60 < b) P.push(Math.ceil(a / 60) * 60); const h = Math.floor(b / 60) * 60; if (h > P[P.length - 1]) P.push(h); if (b > P[P.length - 1]) P.push(b);
  if (P.length < 3) return ""; const n = P.length - 1, X = i => 34 + i * 252 / n, f = t => Math.floor(t / 60) + " h" + (t % 60 ? " " + String(t % 60).padStart(2, "0") : ""); let c = ligne([20, 58], [300, 58], "f");
  P.forEach((t, i) => { c += ligne([X(i), 52], [X(i), 64], "f") + txt(X(i), 80, f(t), "middle", i === 0 || i === n ? "b" : "g"); if (i) c += bond(X(i - 1), X(i), 54, 16, P[i] - P[i - 1] + " min"); });
  return svg(320, 88, c, `Ligne du temps : ${P.slice(1).map((t, i) => "de " + f(P[i]) + " à " + f(t) + ", " + (t - P[i]) + " minutes").join(" ; ")}. En tout ${rep}.`);
}

/* ---------- nombres décimaux : tableau de numération, opération posée ---------- */
const RANG = ["milliers", "centaines", "dizaines", "unités", "dixièmes", "centièmes", "millièmes", "1/10 000"], COURT = ["mil.", "cent.", "diz.", "unités", "1/10", "1/100", "1/1 000", "1/10 000"];
function numeration(L, alt) { /* un ou deux nombres, chiffre par chiffre */
  const D = L.map(t => { const [i, d] = t.replace(/\s/g, "").split(","); return { i, d: d || "" }; }), g = Math.max(...D.map(x => x.i.length)), d = Math.max(...D.map(x => x.d.length)); if (g > 4 || d > 4) return "";
  const n = g + d, w = Math.min(60, 304 / n), x0 = (320 - w * n) / 2; let c = "";
  for (let k = 0; k < n; k++) { const r = 4 - g + k; c += `<text class="pt" x="${r1(x0 + w * (k + .5))}" y="14" text-anchor="middle">${w < 58 ? COURT[r] : RANG[r]}</text>`; }
  D.forEach((x, l) => { const s = x.i.padStart(g, " ") + x.d; for (let k = 0; k < n; k++) { c += rect(x0 + w * k, 20 + l * 32, w, 32, "t1 " + (l === D.length - 1 ? "c1" : "vide")); if (s[k] && s[k] !== " ") c += txt(x0 + w * (k + .5), 42 + l * 32, s[k], "middle", "b gr"); } if (x.d) c += txt(x0 + w * g, 46 + l * 32, ",", "middle", "b gr"); });
  return svg(320, 26 + D.length * 32, c, alt);
}
function posee(q, rep) {
  const m = /^([\d ,]+) ([+–]) ([\d ,]+) =$/.exec(q), A = [m[1], m[3], rep].map(t => t.replace(/\s/g, "")), d = Math.max(...A.map(t => (t.split(",")[1] || "").length)), Z = A.map(t => { const [i, x] = t.split(","); return i + (d ? "," + (x || "").padEnd(d, "0") : ""); }), g = Math.max(...Z.map(t => t.split(",")[0].length)), n = g + (d ? d + 1 : 0), w = 24, x0 = 160 - n * w / 2 + 8;
  const L = Z.map(t => t.padStart(n, " ")); let c = "", ret = 0; const R = {};
  if (m[2] === "+") for (let k = n - 1; k >= 0; k--) { if (L[0][k] === ",") continue; const s = +(L[0][k] === " " ? 0 : L[0][k] || 0) + +(L[1][k] === " " ? 0 : L[1][k] || 0) + ret; ret = s > 9 ? 1 : 0; if (ret) { let j = k - 1; if (j >= 0 && L[0][j] === ",") j--; if (j >= 0) R[j] = 1; } }
  Object.keys(R).forEach(k => { c += `<text class="pt rt" x="${r1(x0 + w * (+k + .5))}" y="13" text-anchor="middle">1</text>`; });
  L.forEach((t, l) => [...t].forEach((x, k) => { if (x !== " ") c += txt(x0 + w * (k + .5), 34 + l * 27 + (l === 2 ? 8 : 0), x, "middle", "gr" + (l === 2 ? " b" : "")); }));
  c += txt(x0 - 12, 61, m[2], "middle", "gr") + ligne([x0 - 22, 70], [x0 + n * w + 4, 70], "t");
  return svg(320, 104, c, `Opération posée : ${Z[0]} ${m[2] === "+" ? "plus" : "moins"} ${Z[1]}, virgules alignées. Résultat : ${rep}.`);
}
function decimaux(q, rep) {
  let m;
  if ((m = /^([\d ,]+) ([×÷]) (10|100|1 000|0,1|0,01|0,001) =$/.exec(q))) return numeration([m[1], rep], `Tableau de numération : les chiffres de ${m[1]} changent de colonne et donnent ${rep}.`);
  if (/arrondi/.test(q)) return "";
  return numeration([rep], `Tableau de numération : ${rep}, chiffre par chiffre.`);
}

/* ---------- médiane : valeurs rangées, milieu entouré ---------- */
function mediane(q) {
  const m = /^médiane de (.*) =$/.exec(q); if (!m) return ""; const S = m[1].split(" ; ").map(pn).sort((a, b) => a - b), n = S.length, w = Math.min(40, 300 / n), x0 = (320 - w * n) / 2, mi = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2]; let c = "";
  S.forEach((v, i) => { const k = mi.includes(i); c += rect(x0 + w * i + 2, 8, w - 4, 32, "t1 " + (k ? "cle" : "vide"), 6) + txt(x0 + w * (i + .5), 29, nf(v), "middle", k ? "ck" : ""); });
  const g = mi[0], d = n - 1 - mi[mi.length - 1]; if (g) c += txt(x0 + w * g / 2, 58, g + " avant", "middle", "g") + txt(x0 + w * (n - d / 2), 58, d + " après", "middle", "g");
  return svg(320, 64, c, `Valeurs rangées : ${S.join(", ")}. Au milieu : ${mi.map(i => S[i]).join(" et ")}.`);
}

/* ---------- double distributivité : tableau des produits ---------- */
function distrib(q) {
  const m = /^\(([^()]*)\)(?:\(([^()]*)\)|²) =$/.exec(q); if (!m) return "";
  const T = t => t.split(/ (?=[+–] )/).map(x => x.replace(/^([+–]) /, (_, s) => (s === "+" ? "" : "–"))), co = t => { const k = /^(–?)(\d*)(x?)$/.exec(t); return [(k[1] ? -1 : 1) * (k[2] || 1), k[3] ? 1 : 0]; }, f = (c, p) => (c < 0 ? "–" : "") + (abs(c) === 1 && p ? "" : abs(c)) + ["", "x", "x²"][p];
  const A = T(m[1]), B = T(m[2] || m[1]), w = 78, x0 = 86; let c = rect(x0 - 52, 8, 52, 30, "t1 ent") + txt(x0 - 26, 29, "×");
  B.forEach((b, j) => { c += rect(x0 + j * w, 8, w, 30, "t1 ent") + txt(x0 + (j + .5) * w, 29, b, "middle", "b"); });
  A.forEach((a, i) => { c += rect(x0 - 52, 38 + i * 32, 52, 32, "t1 ent") + txt(x0 - 26, 60 + i * 32, a, "middle", "b"); B.forEach((b, j) => { const u = co(a), v = co(b); c += rect(x0 + j * w, 38 + i * 32, w, 32, "t1 " + (u[1] + v[1] === 1 ? "c1" : "vide")) + txt(x0 + (j + .5) * w, 60 + i * 32, f(u[0] * v[0], u[1] + v[1])); }); });
  return svg(270, 108, c, `Tableau des produits de ${m[1]} par ${m[2] || m[1]}.`);
}

/* ---------- repère ---------- */
let numero = 0;
function repere(q, rep) {
  const N = "\\((–?[\\d,]+) ; (–?[\\d,]+)\\)"; let m = new RegExp("^A" + N + ", B" + N + " : (.*)$").exec(q), u;
  if (!m && (u = new RegExp("^→\\{u\\}" + N + ", →\\{v\\}" + N).exec(q))) m = u;
  if (!m) return ""; const V = [1, 2, 3, 4].map(i => pn(m[i])), quoi = u ? "det" : m[5].replace(/ =$/, ""), P = u ? [[0, 0], [V[0], V[1]], [V[2], V[3]]] : [[0, 0], [V[0], V[1]], [V[2], V[3]]];
  const etend = L => { let lo = Math.min(...L) - 1, hi = Math.max(...L) + 1; while (hi - lo < 5) { hi++; if (hi - lo < 5) lo--; } return [lo, hi]; };
  const [a, b] = etend(P.map(p => p[0])), [c0, d] = etend(P.map(p => p[1])), e = Math.min(288 / (b - a), 210 / (d - c0), 26), W = (b - a) * e, H = (d - c0) * e, x0 = (320 - W) / 2, y0 = 14, X = x => x0 + (x - a) * e, Y = y => y0 + (d - y) * e;
  if (b - a > 40 || d - c0 > 40) return ""; let c = "";
  for (let x = Math.ceil(a); x <= b; x++) c += ligne([X(x), y0], [X(x), y0 + H], x ? "gr0" : "f"); for (let y = Math.ceil(c0); y <= d; y++) c += ligne([x0, Y(y)], [x0 + W, Y(y)], y ? "gr0" : "f");
  const pas = e < 12 ? 5 : e < 18 ? 2 : 1, gx = pas <= b ? pas : -pas, gy = pas <= d ? pas : -pas; c += (gx >= a ? txt(X(gx), Y(0) + 14, nf(gx), "middle", "pt") : "") + (gy >= c0 ? txt(X(0) - 6, Y(gy) + 4, nf(gy), "end", "pt") : "");
  const A = [X(V[0]), Y(V[1])], B = [X(V[2]), Y(V[3])], O = [X(0), Y(0)], noms = [], nomme = (p, s, o) => { const x = borne(p[0] + (p[0] >= o[0] ? 11 : -11), 12, 308), y = borne(p[1] + (p[1] >= o[1] ? 16 : -8), 12, y0 + H + 4); noms.push([x, y]); return txt(x, y, s, "middle", "b"); };
  if (u) c += pointe(O, A, "a") + pointe(O, B, "a3") + nomme(A, "u", O) + nomme(B, "v", O);
  else if (/AB\)$/.test(quoi)) { const dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy), k = 400 / n; const id = "ds" + ++numero; c += `<clipPath id="${id}"><rect x="${r1(x0)}" y="${y0}" width="${r1(W)}" height="${r1(H)}"/></clipPath><g clip-path="url(#${id})">` + ligne([A[0] - dx * k, A[1] - dy * k], [B[0] + dx * k, B[1] + dy * k], "a2") + "</g>"; }
  else if (/→/.test(quoi)) c += ligne(A, [B[0], A[1]], "d") + ligne([B[0], A[1]], B, "d") + pointe(A, B, "a");
  else if (quoi === "pente" || quoi === "AB") c += ligne(A, [B[0], A[1]], "d") + ligne([B[0], A[1]], B, "d") + ligne(A, B, "a2");
  else c += ligne(A, B, "a2");
  if (!u) { c += rond(...A, 4, "p") + rond(...B, 4, "p") + nomme(A, "A", B) + nomme(B, "B", A); if (quoi === "milieu") { const I = mil(A, B); c += rond(...I, 5, "arr") + txt(I[0] + 12, I[1] - 8, "I", "middle", "b"); } }
  if (noms.every(n => abs(n[0] - O[0] + 10) > 15 || abs(n[1] - O[1] - 13) > 15)) c += txt(O[0] - 6, O[1] + 13, "0", "end", "pt"); /* le zéro s'efface devant le nom d'un point */
  return svg(320, y0 + H + 10, c, u ? "Les deux vecteurs dans un repère." : `Repère avec les points A(${m[1]} ; ${m[2]}) et B(${m[3]} ; ${m[4]}).${quoi === "milieu" ? " I est le milieu : " + rep + "." : ""}`);
}

/* ---------- schémas des problèmes (js/problemes.js) : ce qu'on cherche est un « ? » jaune ---------- */
/* largeur des cases : proportionnelle, mais jamais plus petite que l'étiquette */
function largeurs(C, W) {
  const min = C.map(p => Math.max(14, larg(p[1]) * .86 + 10)), S = C.reduce((s, p) => s + p[0], 0); let w = C.map(p => W * p[0] / S);
  for (let k = 0; k < 5; k++) { const court = w.map((x, i) => x < min[i] - .01), pris = w.reduce((s, x, i) => s + (court[i] ? min[i] : 0), 0), reste = w.reduce((s, x, i) => s + (court[i] ? 0 : x), 0); if (!reste || !court.includes(true)) break; w = w.map((x, i) => (court[i] ? min[i] : x * (W - pris) / reste)); }
  return w;
}
const accolade = (a, b, y, s, cherche) => chemin(`M${r1(a)} ${y + 7}V${y}H${r1(b)}V${y + 7}`, "f") + etiq((a + b) / 2, y - 7, s, cherche);
const sous = (a, b, y, s) => chemin(`M${r1(a)} ${y - 6}V${y}H${r1(b)}V${y - 6}`, "f") + etiq((a + b) / 2, y + 19, s, s === "?");
function rangee(x, y, W, h, C, k0) {
  let c = ""; largeurs(C, W).forEach((w, i) => { const [, q, k] = C[i], z = q === "?"; c += rect(x, y, w, h, "t1 " + (z ? "cle" : k || (k0 || (i % 2 ? "c3" : "c1")))) + (q ? txt(x + w / 2, y + h / 2 + 5, q, "middle", z ? "ck" : "") : ""); x += w; }); return c;
}
const dit = C => C.filter(p => p[1]).map(p => (p[1] === "?" ? "ce qu'on cherche" : p[1])).join(", ");
const SCHEMA = {
  barre: (tout, C) => { const z = /\?$/.test(tout); return svg(320, 74, accolade(12, 308, 26, tout, z) + rangee(12, 34, 296, 34, C), `Schéma en barre. En tout : ${tout}. Parties : ${dit(C)}.`); },
  lignes: (L, note) => {
    const x0 = Math.max(...L.map(l => larg(l[0]))) + 18, M = Math.max(...L.map(l => l[1].reduce((s, p) => s + p[0], 0))), W = 308 - x0; let c = "";
    L.forEach(([nom, C], i) => { c += txt(x0 - 8, 31 + i * 42, nom, "end") + rangee(x0, 10 + i * 42, W * C.reduce((s, p) => s + p[0], 0) / M, 32, C, i ? "c3" : "c1"); });
    const h = 10 + L.length * 42; return svg(320, h + (note ? 20 : 0), c + (note ? txt(160, h + 13, note, "middle", "b") : ""), `Schéma : ${L.map(([n, C]) => n + ", " + (dit(C) || C.length + " parts")).join(" ; ")}.${note ? " " + note + "." : ""}`);
  },
  parts: (tout, n, a, A, B) => { const w = 296 / n; let c = accolade(12, 308, 26, tout); for (let i = 0; i < n; i++) c += rect(12 + i * w, 34, w, 30, "t1 " + (i < a ? "c1" : "vide")); return svg(320, 100, c + sous(13, 11 + a * w, 73, A) + sous(13 + a * w, 307, 73, B), `Barre de ${tout}, partagée en ${n} parts égales : ${a} pour « ${A} », ${n - a} pour « ${B === "?" ? "ce qu'on cherche" : B} ».`); },
  grad: (tout, D, C) => {
    const w = 296 / D; let c = accolade(12, 308, 26, tout), i = 0, t = ""; const serre = C.some(p => larg(p[1]) > p[0] * w - 4);
    C.forEach(([k, q], j) => { for (let z = 0; z < k; z++) c += rect(12 + (i + z) * w, 34, w, 30, "t1 " + (q === "?" ? "cle" : q === "vide" ? "vide" : j % 2 ? "c3" : "c1")); const a = 12 + i * w, b = a + k * w, y = 73 + (serre && j % 2 ? 22 : 0); t += chemin(`M${r1(a + 1)} 67V${y}H${r1(b - 1)}V67`, "f") + etiq(borne((a + b) / 2, larg(q) / 2 + 2, 318 - larg(q) / 2), y + 18, q, q === "?"); i += k; });
    return svg(320, serre ? 118 : 98, c + t, `${tout}, partagé en ${D} parts : ${C.map(([k, q]) => k + " pour « " + (q === "?" ? "ce qu'on cherche" : q) + " »").join(", ")}.`);
  },
  rect: (L, l, dedans, tour) => svg(320, 142, rect(50, 14, 190, 96, tour ? "tour" : "t z2") + etiq(145, 131, L, L === "?") + etiq(247 + larg(l) / 2, 67, l, l === "?") + (dedans ? etiq(145, 68, dedans, /\?/.test(dedans)) : ""), `Rectangle. Longueur : ${L}. Largeur : ${l}.${dedans ? " " + dedans + "." : ""}`),
  tri: (b, h, hyp, ang) => {
    const A = [92, 142], B = [232, 142], C = [92, 32], G = [140, 105], t = (p, q, s) => (s ? cote(p, q, G, s, s === "?") : ""); let c = poly([A, B, C], "t z") + angleDroit(A, B, C) + t(A, B, b) + t(A, C, h) + t(B, C, hyp);
    if (ang) c += arc(B, A, C, 30) + txt(180, 134, ang); return svg(320, 170, c, `Triangle rectangle. ${[["base", b], ["hauteur", h], ["hypoténuse", hyp], ["angle avec le sol", ang]].filter(z => z[1]).map(z => z[0] + " : " + (z[1] === "?" ? "ce qu'on cherche" : z[1])).join(", ")}.`);
  },
  temps: (T, S) => { const n = S.length, X = i => 34 + i * 252 / n; let c = ligne([20, 58], [300, 58], "f"); T.forEach((t, i) => { c += ligne([X(i), 52], [X(i), 64], "f") + etiq(X(i), 82, t, t === "?"); if (i) c += bond(X(i - 1), X(i), 54, 16, S[i - 1]); }); return svg(320, 92, c, `Ligne du temps : départ à ${T[0]}, puis on ajoute ${S.join(", ")}.`); },
  pave: (a, b, c) => plan(`pavé ${a} cm × ${b} cm × ${c} cm : volume =`),
  c9: q => angles(q),
  sauts: (a, S) => sauts(a, S),
  tableau: (L1, L2, A, noms, tetes) => { const t = tableau(L1, L2, A, noms, `Tableau : ${noms[0]} ${L1.filter(Boolean).join(", ")} ; ${noms[1]} ${L2.filter(Boolean).join(", ").replace("*?", "ce qu'on cherche") || "à trouver"}.`); if (!tetes) return t; const x0 = Math.max(...noms.map(larg)) > 74 ? 98 : 84, w = (320 - x0 - 8) / L1.length; return t.replace("</svg>", tetes.map((s, i) => txt(x0 + w * (i + .5), 32, s, "middle", "g")).join("") + "</svg>"); },
  pct: (t, p, n) => { const X = 12 + 296 * t / 100; return svg(320, 88, rect(12, 28, 296, 30, "t1 vide") + rect(12, 28, X - 12, 30, "t1 c1") + txt(X, 20, t + " %", "middle", "b") + txt(306, 20, "100 %", "end") + txt(X, 79, p, "middle", "b") + etiq(294, 79, n, n === "?"), `Barre de pourcentage : ${t} %, c'est ${p}. On cherche ce que représente 100 %.`); },
  ombres: (b, o, O) => {
    const S = 128, p = [[30, S], [78, S], [30, S - 36]], g = [[138, S], [286, S], [138, S - 104]];
    return svg(320, 156, ligne([12, S], [308, S], "f") + ligne(p[0], p[2], "a2") + ligne(p[2], p[1], "d") + ligne(g[0], g[2], "a2") + ligne(g[2], g[1], "d") + txt(24, S - 44, b, "start") + txt(56, S + 20, o) + cle(118, S - 48, "?") + txt(214, S + 20, O), `Un bâton de ${b} et son ombre de ${o}. À côté, un arbre de hauteur inconnue et son ombre de ${O}.`);
  },
  lampe: (h, o, D, k) => { const S = 132, x0 = 24, x2 = 250, x1 = x0 + (x2 - x0) / k, H = 100; return svg(320, 162, poly([[x0, S], [x2, S], [x2, S - H]], "f") + ligne([x2, S], [x2, S - H], "a2") + ligne([x1, S], [x1, S - H / k], "a2") + txt(x1 + 7, S - H / k / 2 + 6, h, "start") + txt((x0 + x1) / 2, S + 20, o) + txt((x1 + x2) / 2, S + 20, D) + ligne([x1, S], [x1, S + 8], "f") + cle(x2 + 24, S - H / 2, "?"), `Triangle : l'ombre mesure ${o}, l'enfant ${h}, et le lampadaire est à ${D} de l'enfant. On cherche la hauteur du lampadaire.`); },
  carres: k => { const x = 88, y = 14, a = 92, b = 34, t = k + " cm"; return svg(320, 168, rect(x, y, a, a, "t z2") + rect(x + a, y, b, a, "t c1") + rect(x, y + a, a, b, "t c1") + rect(x + a, y + a, b, b, "t c2") + txt(x + a / 2, y + a / 2 + 5, "x²") + txt(x - 10, y + a / 2 + 5, "x", "end", "b") + txt(x - 8, y + a + b / 2 + 5, t, "end") + txt(x + a / 2, y + a + b + 19, "x", "middle", "b") + txt(x + a + b / 2, y + a + b + 19, t), `Un carré de côté x, agrandi de ${k} centimètres : l'aire gagnée est faite de deux rectangles et d'un petit carré.`); },
  ecart: (c, d) => svg(320, 92, ligne([20, 58], [300, 58], "f") + [70, 160, 250].map(x => ligne([x, 52], [x, 64], "f")).join("") + bond(160, 70, 54, 16, "– " + d) + bond(160, 250, 54, 16, "+ " + d) + txt(160, 82, c, "middle", "b") + cle(70, 82, "?") + cle(250, 82, "?"), `Droite graduée : ${c} au milieu, un écart de ${d} de chaque côté.`)
};
function schema(d) { const f = d && SCHEMA[d[0]]; if (!f) return ""; try { return f(...d.slice(1)) || ""; } catch (x) { return ""; } }

/* ---------- puissances : un escalier de 10, ou des tuiles qu'on compte ---------- */
const haut = (b, n) => `${b}<tspan dy="-7" font-size="11.5">${n < 0 ? "–" + -n : n}</tspan>`;
function puiss(q) {
  let m;
  if ((m = /^10\^\{(–?\d+)\} =$/.exec(q))) { /* 1, puis × 10 ou ÷ 10 à chaque marche */
    const n = pn(m[1]), N = abs(n), s = n < 0 ? "÷ 10" : "× 10"; if (N < 2 || N > 7) return "";
    const val = k => (n < 0 ? (k ? "0," + "0".repeat(k - 1) + "1" : "1") : esp("1" + "0".repeat(k))), K = N < 5 ? Array.from({ length: N + 1 }, (_, k) => k) : [0, 1, -1, N - 1, N];
    const L = K.map(k => (k < 0 ? 26 : Math.max(40, larg(val(k)) * .9 + 12))), g = Math.max(8, (320 - 8 - L.reduce((a, b) => a + b, 0)) / (K.length - 1)), W = 8 + L.reduce((a, b) => a + b, 0) + g * (K.length - 1); let x = 4, c = ""; const X = [];
    K.forEach((k, i) => { X.push(x + L[i] / 2); c += k < 0 ? txt(x + 13, 70, "…", "middle", "b") : rect(x, 50, L[i], 30, "t1 " + (k === N ? "cle" : "c1"), 4) + txt(x + L[i] / 2, 70, val(k), "middle", k === N ? "ck" : "") + txt(x + L[i] / 2, 100, haut("10", n < 0 ? -k : k), "middle", k === N ? "b" : "g"); x += L[i] + g; });
    K.forEach((k, i) => { if (i && k >= 0 && K[i - 1] >= 0) c += bond(X[i - 1], X[i], 46, 11, s); });
    return svg(W, 108, c, `On part de 1 et on ${n < 0 ? "divise" : "multiplie"} par 10, ${N} fois : ${val(1)}, ${N > 2 ? "puis " + val(2) + ", " : ""}${N > 3 ? "et ainsi de suite, " : ""}jusqu'à ${val(N)}.`);
  }
  if ((m = /^(\d+|[a-z])\^\{(\d+)\} ([×÷]) \1\^\{(\d+)\} =$/.exec(q))) { /* on compte les facteurs */
    const a = +m[2], b = +m[4], f = m[3] === "×", n = f ? a + b : a, w = 30; if (!a || !b || n > 9 || !f && b >= a) return "";
    let c = "", x = (320 - n * w - 14) / 2; const x0 = x, t = i => (f ? (i < a ? "c1" : "c3") : i < a - b ? "c1" : "ote"), r = f ? n : a - b;
    for (let i = 0; i < n; i++) { if (i === (f ? a : a - b)) x += 14; c += rect(x, 36, w, 28, "t1 " + t(i), 3) + txt(x + w / 2, 55, m[1], "middle", !f && i >= a - b ? "g" : ""); x += w; }
    const k = f ? a : a - b, xm = x0 + k * w;
    c += f ? accolade(x0 + 1, xm - 1, 28, "", false) + txt((x0 + xm) / 2, 18, haut(m[1], a)) + accolade(xm + 15, x - 1, 28, "", false) + txt((xm + 14 + x) / 2, 18, haut(m[1], b)) + sous(x0 + 1, x - 1, 72, "") + txt(160, 92, haut(m[1], r), "middle", "b")
      : accolade(x0 + 1, x - 1, 28, "", false) + txt((x0 + x) / 2, 18, haut(m[1], a)) + sous(x0 + 1, xm - 1, 72, "") + txt((x0 + xm) / 2, 92, haut(m[1], r), "middle", "b") + txt((xm + 14 + x) / 2, 84, "enlevés", "middle", "g");
    return svg(320, 100, c, f ? `${a} fois ${m[1]}, puis ${b} fois ${m[1]} : en tout ${n} fois ${m[1]}.` : `${a} fois ${m[1]}, on en enlève ${b} : il en reste ${r}.`);
  }
  return "";
}
/* un nombre au carré : un carré de petits carreaux */
function auCarre(q) {
  const m = /^(\d+)² =$/.exec(q), n = m && +m[1]; if (!n || n < 2 || n > 12) return "";
  const s = Math.min(16, 132 / n), T = n * s, x = 160 - T / 2, y = 6; let c = rect(x, y, T, T, "t c1");
  for (let i = 1; i < n; i++) c += ligne([x + i * s, y], [x + i * s, y + T], "f") + ligne([x, y + i * s], [x + T, y + i * s], "f");
  return svg(320, T + 34, c + txt(160, y + T + 20, String(n)) + txt(x + T + 14, y + T / 2 + 5, String(n)), `Un carré de ${n} carreaux sur ${n}.`);
}

/* ---------- ce que le site appelle ---------- */
const QUESTION = { r5: triRect, r7: triRect, r17: triRect, r8: thales, c9: angles, a10: plan, c10: plan, a12: hasard, c12: hasard, r9: hasard };
const SOLUTION = {
  a1: decimaux, a2: posee, a3: decimaux, a6: fractions, a7: fractions, c4: fractions, s3: fractions, a8: pourcents, a9: proportion, a11: duree,
  a13: (q, r) => { const m = /^(.*) … (.*) : /.exec(q); return /\{/.test(q) ? fractions(q, r) : deuxPoints(m[1], m[2]); }, c13: (q, r) => { const m = /^(.*) … (.*) : /.exec(q); return /\{/.test(q) ? fractions(q, r) : deuxPoints(m[1], m[2]); },
  c2: relatifs, r1: relatifs, c8: (q, r) => (/%/.test(q) ? pourcents(q, r) : proportion(q, r)), c11: pourcents, r11: proportion, r13: pourcents, r14: pourcents, s4: pourcents,
  r10: mediane, r15: mediane, s5: (q, r) => (/^[\[\]]/.test(r) ? intervalle(r) : ""), s10: (q, r) => intervalle(r), s7: distrib, s11: repere, s12: repere, r3: puiss, s1: puiss, c5: auCarre
};
function enonce(q, code) { const f = QUESTION[code]; if (!f) return ""; try { return f(q) || ""; } catch (x) { return ""; } }
function solution(q, rep, code) { const f = SOLUTION[code] || QUESTION[code]; if (!f) return ""; try { return f(q, rep) || ""; } catch (x) { return ""; } }
return { enonce, solution, schema, codes: Object.keys(Object.assign({}, QUESTION, SOLUTION)) };
});
