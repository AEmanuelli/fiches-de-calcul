/* Les erreurs fréquentes (js/erreurs.js). Lancer : node tests/erreurs.js
   Chaque erreur est fabriquée exprès, sur des questions tirées au hasard. On vérifie : le conseil attendu arrive, la réponse est bien refusée,
   chaque égalité écrite dans un conseil est vraie, et une bonne réponse ne reçoit jamais de conseil.
   La liste « officielles » reprend les mauvaises réponses comptées par le ministère à l'entrée en 2nde
   (DEPP, document de travail n° 2025-E15, janvier 2026), pour les questions que le site sait poser. */
const L = require("./site/outils.js");
const n = (s) => +String(s).replace("–", "-").replace(",", "."), F = (x) => String(+(+x).toFixed(9)).replace("-", "–").replace(".", ",");
/* [chapitres, énoncé, mauvaise réponse à partir de l'énoncé, conseil attendu] ; null : cette question ne se prête pas à l'erreur */
const CAS = [
  [["c4", "s3", "a6"], /^(\d+)\/(\d+) – (\d+)\/(\d+) =$/, (p, q, u, w) => (+q === +w || +p === +u || (+p - u) * (+q - w) < 0 ? null : Math.abs(p - u) + "/" + Math.abs(q - w)), /On ne soustrait pas les dénominateurs/],
  [["c4", "s3"], /^(\d+)\/(\d+) – (\d+)\/(\d+) =$/, (p, q, u, w) => (+q === +w || +p <= +u ? null : p - u + "/" + (+q + +w)), /On n'ajoute pas les dénominateurs\. Mets/],
  [["c4", "s3", "a6"], /^(\d+)\/(\d+) \+ (\d+)\/(\d+) =$/, (p, q, u, w) => (+q === +w ? null : +p + +u + "/" + (+q + +w)), /On n'ajoute pas les dénominateurs\. Mets/],
  [["c4", "a6"], /^(\d+)\/(\d+) \+ (\d+)\/(\d+) =$/, (p, q, u, w) => (+q !== +w ? null : +p + +u + "/" + (+q + +w)), /la taille des parts ne change pas/],
  [["c4"], /^(\d+)\/(\d+) \+ (\d+)\/(\d+) =$/, (p, q, u, w) => (+q === +w || (+p + +u) * (1 / +q + 1 / +w) === 1 ? null : +p + +u + "/" + q * w), /Quand le dénominateur change, le numérateur change aussi/],
  [["c4"], /^(\d+) ([+–]) (\d+)\/(\d+) =$/, (e, s, p, q) => (+q === 1 ? null : (s === "+" ? +e + +p : e - p) + "/" + q), /Un entier s'écrit aussi en fraction/],
  [["s3"], /^(\d+)\/(\d+) × (\d+)\/(\d+) =$/, (p, q, u, w) => (+u === +w ? null : p * w + "/" + q * u), /on ne croise pas/],
  [["s3"], /^(\d+)\/(\d+) × (\d+)\/(\d+) =$/, (p, q, u, w) => (p * w === q * u * p * u ? null : p * u * q * w + "/" + q * w), /pas besoin du même dénominateur/],
  [["s3"], /^(\d+)\/(\d+) ÷ (\d+)\/(\d+) =$/, (p, q, u, w) => (+u === +w ? null : p * u + "/" + q * w), /c'est multiplier par/],
  [["s3"], /^(\d+)\/(\d+) ÷ (\d+)\/(\d+) =$/, (p, q, u, w) => (p * w === q * u || p * u === q * w ? null : q * u + "/" + p * w), /deuxième fraction/],
  [["r3"], /^10\^–(\d) =$/, (k) => "–" + 10 ** k, /ne donne pas un nombre négatif/],
  [["r3"], /^10\^–(\d) =$/, (k) => (+k < 2 ? null : F(k / 10 ** k)), /L'exposant ne multiplie pas/],
  [["r3"], /^10\^–(\d) =$/, (k) => (+k < 2 ? null : "–" + 10 * k), /L'exposant ne multiplie pas/],
  [["r3"], /^10\^(\d) =$/, (k) => (+k < 2 ? null : 10 * k + ""), /pas 10 × \d/],
  [["r3"], /^10\^(–?\d+) × 10\^(–?\d+) =$/, (a, b) => (n(a) * n(b) === n(a) + n(b) || n(a) * n(b) === 2 * (n(a) + n(b)) || !(n(a) * n(b)) ? null : "10^" + F(n(a) * n(b))), /On ajoute les exposants/],
  [["r3"], /^10\^(–?\d+) × 10\^(–?\d+) =$/, (a, b) => (n(a) + n(b) ? "100^" + F(n(a) + n(b)) : null), /La base ne change pas/],
  [["r3"], /^10\^(–?\d+) ÷ 10\^(–?\d+) =$/, (a, b) => (n(a) + n(b) === 2 * (n(a) - n(b)) || !n(b) ? null : "10^" + F(n(a) + n(b))), /on soustrait les exposants/],
  [["r3"], /^\(10\^(–?\d+)\)\^(–?\d+) =$/, (a, b) => (n(a) * n(b) === n(a) + n(b) ? null : "10^" + F(n(a) + n(b))), /on multiplie les exposants/],
  [["r4", "c6"], /^(?:développer|Développer :) (–?\d+)\((–?\d*x) ([+–]) (\d+)\)(?: :)?$/, (k, u, s, w) => (Math.abs(n(k)) === 1 ? null : F(n(k) * n(u === "x" ? 1 : u === "–x" ? -1 : u.replace("x", ""))) + "x " + s + " " + w), /multiplie les deux termes/],
  [["r4", "c6"], /^(?:développer|Développer :) (–?\d+)\((\d*x) ([+–]) (\d+)\)(?: :)?$/, (k, u, s, w) => { const a = u === "x" ? 1 : +u.replace("x", ""), S = n(k) * (s === "+" ? a + +w : a - w); return S ? F(S) + "x" : null; }, /ne se réduit pas/],
  [["r4"], /^Développer : –(\d+)\((\d*x) – (\d+)\)$/, (k, u, w) => "–" + k * (u === "x" ? 1 : u.replace("x", "")) + "x – " + k * w, /Regarde les signes/],
  [["r4"], /^Réduire : (–?\d*)x × \(?(–?\d*)x\)?$/, (a, b) => { const c = (z) => (z === "" ? 1 : z === "–" ? -1 : n(z)); return F(c(a) * c(b)) + "x"; }, /x × x, c'est x²/],
  [["c6"], /^(\d)x ([+–]) (\d+) pour x = (\d) :$/, (a, s, b, x) => (a * x === n(a + x) ? null : F(n(a + x) + (s === "+" ? +b : -b))), /x, c'est \d × x/],
  [["c6"], /^(\d+)x ([+–]) (\d+) pour x = (\d+) :$/, (a, s, b, x) => (a * x === +a + +x ? null : F(+a + +x + (s === "+" ? +b : -b))), /x, c'est \d+ × x/],
  [["l1", "c7"], /^Résoudre : (–?\d+)x = (–?\d+)$/, (a, c) => (n(c) - n(a) === n(c) / n(a) || n(c) === n(a) || Math.abs(n(a)) === 1 || n(c) - n(a) === -n(c) / n(a) ? null : F(n(c) - n(a))), /Pour trouver x, on divise par/],
  [["l1", "c7"], /^Résoudre : (–?\d+)x = (–?\d+)$/, (a, c) => (Math.abs(n(a)) === 1 || n(c) * n(a) === n(c) - n(a) || n(c) * n(a) === n(c) + n(a) ? null : F(n(c) * n(a))), /on ne multiplie pas/],
  [["l1"], /^Résoudre : –(\d+)x = (–?\d+)$/, (a, c) => (n(c) / +a === n(c) + +a || n(c) / +a === n(c) - a || +a === 1 ? null : F(n(c)) + "/" + a), /avec son signe/],
  [["l1"], /^Résoudre : (–?\d+)x ([+–]) (\d+) = (–?\d+)$/, (a, s, b, c) => { const B = s === "+" ? +b : -b, x = n(c) + B; return Math.abs(n(a)) === 1 || !x ? null : (x * n(a) < 0 ? "–" : "") + Math.abs(x) + "/" + Math.abs(n(a)); }, /des deux côtés/],
  [["l1"], /^Résoudre : (–?\d+)x ([+–]) (\d+) = (–?\d+)$/, (a, s, b, c) => { const B = s === "+" ? +b : -b, d = n(c) - B; return Math.abs(n(a)) === 1 || !d || d === (n(c) + B) / n(a) ? null : F(d); }, /Il reste à diviser par/],
  [["l1"], /^Résoudre : x\/(\d+) = (–?\d+)$/, (q, c) => F(n(c)) + "/" + q, /on multiplie les deux côtés par/],
  [["l2"], /^Résoudre : (–?\d+)\((–?\d+)x ([+–]) (\d+)\) = (–?\d+)$/, (k, u, s, w, c) => { const a = n(k) * n(u), b = s === "+" ? +w : -w, d = n(c) - b; return !d || n(c) - n(k) * b === d ? null : (d * a < 0 ? "–" : "") + Math.abs(d) + "/" + Math.abs(a); }, /multiplie les deux termes/],
  [["r14", "s4"], /^CM\(\+(\d+) %\) =$/, (p) => (+p > 9 ? null : F(1 + p / 10)), /, pas 0,/],
  [["r14", "s4"], /^CM\(\+(\d+) %\) =$/, (p) => (+p === 100 ? null : F(p / 100)), /la hausse seule/],
  [["r14", "s4"], /^CM\(–(\d+) %\) =$/, (p) => (+p === 50 ? null : F(p / 100)), /la part enlevée/],
  [["r14", "s4"], /^CM\(–(\d+) %\) =$/, (p) => F(1 + p / 100), /plus petit que 1/],
  [["r14", "s4"], /^CM\(\+(\d+) %\) =$/, (p) => F(1 + +p), /÷ 100/],
  [["r13", "r14"], /^(\d+)(?:, c'est (\d+) % de quel nombre \?| = (\d+) % de)$/, (x, p, q) => ((p || q) === "100" ? null : F((x * (p || q)) / 100)), /déjà le résultat/],
  [["a9", "r11", "c8"], /^(\d+) (?:kg|L|cahiers) coûtent ([\d,]+) € ; (\d+) (?:kg|L|cahiers?) :$/, (a, p, b) => (+a === +b || n(p) + +b - a <= 0 || Math.abs((n(p) * b) / a - (n(p) + +b - a)) < 1e-9 ? null : F(n(p) + +b - a)), /On n'ajoute pas, on multiplie/],
  [["a9", "r11", "c8"], /^(\d+) (?:kg|L|cahiers) coûtent ([\d,]+) € ; (\d+) (?:kg|L|cahiers?) :$/, (a, p, b) => (+b === 1 || +a === +b || Math.abs(n(p) / a - (n(p) + +b - a)) < 1e-9 || Math.abs(n(p) / a - (n(p) - b + +a)) < 1e-9 ? null : F(n(p) / a)), /C'est le prix d/],
  [["r8"], /^\(MN\) \/\/ \(BC\), \w+ = ([\d,]+), \w+ = ([\d,]+), \w+ = ([\d,]+) : \w+ =$/, (x, y, z, q) => { const s = q.a > n(z) ? 1 : -1, b = n(z) + s * Math.abs(n(y) - n(x)); return b <= 0 || Math.abs(b - q.a) < 1e-9 ? null : F(b); }, /on multiplie par le même nombre/],
  [["r10", "r15", "c11"], /^moyenne de ([\d ;]+) =$/, (l) => F(l.split(" ; ").reduce((s, x) => s + +x, 0)), /C'est la somme/],
  [["r10", "r15"], /^moyenne de ([\d ;]+) =$/, (l) => { const S = l.split(" ; ").map(Number).sort((a, b) => a - b), k = S.length, M = k % 2 ? S[(k - 1) / 2] : (S[k / 2 - 1] + S[k / 2]) / 2, m = S.reduce((s, x) => s + x, 0) / k; return Math.abs(M - m) < 1e-6 || M === m * k ? null : F(M); }, /c'est la médiane/],
  [["r10", "r15"], /^médiane de ([\d ;]+) =$/, (l) => { const S = l.split(" ; ").map(Number), k = S.length, T = S.slice().sort((a, b) => a - b), M = k % 2 ? T[(k - 1) / 2] : (T[k / 2 - 1] + T[k / 2]) / 2, x = k % 2 ? S[(k - 1) / 2] : (S[k / 2 - 1] + S[k / 2]) / 2; return x === M ? null : F(x); }, /As-tu rangé/],
  [["r10"], /^étendue de ([\d ;]+) =$/, (l) => { const S = l.split(" ; ").map(Number); return Math.min(...S) ? F(Math.max(...S)) : null; }, /enlever la plus petite/],
  [["r5"], /^(\w)\w\w rectangle en \1, \w\w = ([\d,]+), \w\w = ([\d,]+) : (\w\w) =$/, (s, a, b, c) => (c.includes(s) ? null : F(n(a) + n(b))), /Les longueurs ne s'ajoutent pas/],
  [["r5"], /^(\w)\w\w rectangle en \1, \w\w = ([\d,]+), \w\w = ([\d,]+) : (\w\w) =$/, (s, a, b, c) => (c.includes(s) ? "√" + F(n(a) ** 2 + n(b) ** 2) : null), /est déjà l'hypoténuse/],
  [["r5"], /^(\w)\w\w rectangle en \1, \w\w = ([\d,]+), \w\w = ([\d,]+) : (\w\w) =$/, (s, a, b, c) => (c.includes(s) || +a === +b ? null : "√" + F(Math.abs(n(a) ** 2 - n(b) ** 2))), /est l'hypoténuse, le plus grand côté/],
  [["r1", "c2"], /^(–?\d+) – \(–(\d+)\) =$/, (a, b) => (+b ? F(n(a) - b) : null), /Enlever –\d+, c'est ajouter/],
  [["r1", "c2"], /^(–?\d+) \+ \(–(\d+)\) =$/, (a, b) => (+b ? F(n(a) + +b) : null), /Ajouter –\d+, c'est enlever/],
  [["r1", "c2"], /^–(\d+) \+ (\d+) =$/, (a, b) => (+b && +a ? "–" + (+a + +b) : null), /on se rapproche de zéro/],
  [["c5"], /^\((\d+) \+ (\d+)\)² =$/, (a, b) => a * a + b * b + "", /D'abord la parenthèse/],
];
/* le nom de l'erreur, la question telle que le site l'écrit, la mauvaise réponse, la part d'élèves, le conseil attendu ("" : pas de conseil) */
const OFFICIELLES = [
  ["r3", "10^{–3} =", "{1/1000}", [["–1000", 4.2, /négatif/], ["–30", 5.4, /ne multiplie pas/], ["0,003", 16.4, /ne multiplie pas/]]],
  ["s3", "{2/5} × {2/3} =", "{4/15}", [["6/10", 7.6, /ne croise pas/], ["60/15", 6.3, /même dénominateur/], ["8/25", 1.3, ""]]],
  ["c6", "2x – 5 pour x = 8 :", "11", [["59", 4.5, /2 × x/], ["5", 3.9, /2 × x/], ["23", 1.3, /2 × x/]]],
  ["c6", "développer 3(5x + 1) :", "15x + 3", [["15x + 1", 20.3, /deux termes/], ["18x", 3.7, /ne se réduit pas/], ["35x + 1", 0.7, ""]]],
  ["l1", "Résoudre : –2x = 3", "{–3/2}", [["5", 17.9, /on divise par –2/], ["3/2", 20.5, /avec son signe/], ["–6", 13.4, /ne multiplie pas/]]],
  ["r3", "10^{3} × 10^{5} =", "10^{8}", [["10^15", 18.2, /On ajoute les exposants/], ["100^8", 14.5, /La base ne change pas/], ["100^15", 9.9, /La base ne change pas/]]],
  ["c4", "{4/5} – {1/3} =", "{7/15}", [["3/2", 23.3, /On ne soustrait pas/], ["1/5", 5.9, /le numérateur change aussi/], ["3/8", 4.9, /On n'ajoute pas/]]],
  ["r14", "CM(+3 %) =", "1,03", [["0,03", 40.7, /hausse seule/], ["3", 13.8, /÷ 100/], ["1,3", 12.7, /pas 0,3/]], "autre"], /* le ministère demande « x augmenté de 3 % » (x + 0,03…) : trop différent pour être compté */
  ["a9", "5 kg coûtent 8 € ; 10 kg :", "16 €", [["4", 11.5, /d'abord le prix/], ["13", 6.6, /on multiplie/], ["6,25", 2.4, ""]]],
];
(async () => {
  const o = await L.ouvrir({ vu: true }), p = o.page;
  await p.goto(o.url + "#entrainement");
  await p.waitForFunction(() => window.Erreurs && window.__T);
  let mal = 0;
  const t = (nom, c, x = "") => { if (!c) { mal++; console.log("ÉCHEC  " + nom + (x ? " : " + x : "")); } else if (process.env.DETAIL) console.log("ok     " + nom); };
  /* des questions par chapitre, avec la valeur juste */
  const codes = [...new Set(CAS.flatMap((x) => x[0]))];
  const Q = await p.evaluate((C) => { const T = __T, o = {}; for (const c of C) { o[c] = []; const V = new Set(); for (let i = 0; i < 2500; i++) { const q = T("mkQ")(c); if (V.has(q[0])) continue; V.add(q[0]); const z = T("num")(T("sansU")(q[1], "1")[0]); o[c].push({ q, t: T("plainT")(q[0]).replace(/ (?=\d{3}(?!\d))/g, ""), a: z ? z[0] : null }); } } return o; }, codes);
  /* une égalité écrite dans un conseil doit être vraie */
  const val = (s) => { try { return Function("return " + s.replace(/−|–/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".").replace(/(\d) (?=\d{3})/g, "$1").replace(/(\d+)\^(\(?-?\d+\)?)/g, "$1**$2"))(); } catch (e) { return NaN; } };
  const fausse = (m) => { for (const x of m.matchAll(/((?:\(?–?\d[\d,]*\)?(?:\/\d+)?)(?: [×÷+–] \(?–?\d[\d,]*\)?(?:\/\d+)?)*) = (\(?–?\d[\d,]*\)?(?:\/\d+)?(?! ?[×÷]))/g)) { const a = val(x[1]), b = val(x[2]); if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) > 1e-6 * (1 + Math.abs(a))) return x[0]; } return ""; };
  const lot = CAS.map(([C, r, f], i) => { const E = []; for (const c of C) { let k = 0; for (const x of Q[c]) { const m = r.exec(x.t); if (!m) continue; const g = f(...m.slice(1), x); if (g === null || g === undefined) continue; E.push([x.q, String(g)]); if (++k > 40) break; } } return E; });
  const R = await p.evaluate((L) => L.map((E) => E.map(([q, g]) => { const T = __T, J = T("juger")(q, g); return [J.ok, T("enMots")(T("piste")(q, g)).replace(/\u00a0/g, " "), T("piste")(q, g)]; })), lot);
  const mots = (h) => h.replace(/ sur (?=\d)/g, "/").replace(/ puissance /g, "^");
  let essais = 0;
  CAS.forEach(([C, r, , m], i) => {
    const E = R[i]; essais += E.length;
    const nul = E.findIndex((x) => x[0]), autre = E.findIndex((x) => !m.test(x[1])), f = E.map((x) => fausse(mots(x[1]))).find(Boolean);
    t(`${C.join(", ")} : ${m.source} (${E.length} questions)`, E.length >= 3 && nul < 0 && autre < 0 && !f, E.length < 3 ? "trop peu de questions : " + E.length : f ? "égalité fausse : " + f : `${JSON.stringify(lot[i][nul >= 0 ? nul : autre])} → ${JSON.stringify(E[nul >= 0 ? nul : autre])}`);
  });
  /* une bonne réponse n'a jamais de conseil */
  const bon = await p.evaluate(() => { const T = __T, out = []; let n = 0; for (const c of Object.keys(T("POS"))) for (let i = 0; i < 150; i++) { const q = T("mkQ")(c), z = T("num")(T("sansU")(q[1], "1")[0]); if (!z || !isFinite(z[0])) continue; n++; const m = T("piste")(q, T("plainT")(q[1])); if (m) out.push(T("plainT")(q[0]) + " → " + q[1] + " : " + m); } return [n, out]; });
  t(`${bon[0]} bonnes réponses : aucun conseil`, !bon[1].length, bon[1].slice(0, 5).join(" | "));
  /* les mauvaises réponses comptées par le ministère */
  let vues = 0, tout = 0;
  for (const [c, q, a, D, autre] of OFFICIELLES) for (const [g, part, m] of D) {
    const [ok, z] = await p.evaluate(([q, g]) => [__T("juger")(q, g).ok, __T("enMots")(__T("piste")(q, g)).replace(/\u00a0/g, " ")], [[q, a, c, q], g]);
    if (!autre) { tout++; if (z) vues++; }
    t(`officielle : ${q} ${g} (${part} % des élèves)`, !ok && (m ? m.test(z) : !z), z || "aucun conseil");
    if (process.argv.includes("--liste")) console.log(`${String(part).padStart(5)} %  ${q} ${g}  →  ${z || "—"}${autre ? "  (question différente, non comptée)" : ""}`);
  }
  /* « Bravo ! » : les chiffres sont ceux du ministère, et seules les questions qui demandent la même chose, ou plus, le reçoivent */
  const br = await p.evaluate(() => {
    const T = __T, B = (q) => window.Erreurs.bravo(q), vus = {};
    for (const c of Object.keys(T("POS"))) for (let i = 0; i < 500; i++) { const q = T("mkQ")(c), b = T("bravoDe")(q); if (b) (vus[b.k] = vus[b.k] || {})[c] = q[0]; }
    return { vus, oui: ["Résoudre : –2x = 3", "Résoudre : 15 – 2x = –19", "Résoudre : –2 = –3x + 19", "CM(+3 %) =", "10^3 × 10^5 =", "10^6 × 10^–4 =", "4/5 – 1/3 ="].map((x) => B(x)), non: ["Résoudre : 2x = 3", "Résoudre : –x + 13 = 13", "Résoudre : –2x = –4x – 16", "Résoudre : –9 = –4x²", "Résoudre : –3(2x + 7) = 5", "Résoudre : x/2 = –9", "CM(+20 %) =", "CM(–3 %) =", "10^7 × 10^1 =", "10^8 ÷ 10^3 =", "2/3 – 5/9 =", "7/6 + 7/4 ="].map((x) => B(x)) };
  });
  t("bravo : les bonnes questions", br.oui.map((b) => b && b.k).join() === "neg,neg,neg,hausse,dix,dix,frac", JSON.stringify(br.oui));
  t("bravo : rien sur une question plus facile", br.non.every((b) => b === null), JSON.stringify(br.non));
  t("bravo : seulement dans les chapitres prévus", JSON.stringify(Object.entries(br.vus).map(([k, v]) => k + ":" + Object.keys(v).sort().join("+")).sort()) === JSON.stringify(["dix:r3+s1", "frac:c4+s3", "hausse:r14+s4", "neg:l1"]), JSON.stringify(br.vus));
  for (const [i, part, mots, dit] of [[0, 17.9 + 20.5 + 13.4, /plus de la moitié/, 50], [3, 40.7 + 13.8 + 12.7, /deux élèves sur trois/, 66.7], [4, 9.9 + 14.5 + 18.2, /quatre élèves sur dix/, 40], [6, 23.3 + 4.9 + 5.9, /un élève sur trois/, 33.4]]) { const b = br.oui[i]; t(`bravo : ${b.k}, ${b.part} % des élèves se trompent`, Math.abs(b.part - part) < 0.06 && part >= dit && mots.test(b.qui)); }
  t("la page n'a pas d'erreur", !o.errs.length, o.errs.join());
  await o.close();
  console.log((mal ? "ÉCHEC  " : "OK     ") + `erreurs fréquentes : ${CAS.length} erreurs, ${essais} essais ; ${vues} des ${tout} mauvaises réponses comptées par la DEPP sur ${OFFICIELLES.filter((x) => !x[4]).length} questions ont leur conseil` + (mal ? ` : ${mal} défaut(s)` : ""));
  process.exit(mal ? 1 : 0);
})();
