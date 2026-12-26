/* Brevets blancs : refait chaque égalité écrite dans les sujets et les corrigés, et guette les phrases mal accordées.
   node tests/site/brevets.js [nombre de sujets par niveau, 250 au départ] */
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), http = require("http");
const RACINE = path.join(__dirname, "..", ".."), N = +process.argv[2] || 250;

/* ---- calculer une écriture : 5 × 9 ÷ 3, {2/3} × π × 5³, √{1 156} ; fin : la phrase continue après le nombre ---- */
function valeur(t, x, fin) {
  if (fin) t = t.replace(/ (?:€ et|cases|élèves|valeurs|cm et|m et|donne|qui|dans)\b.*$/, "");
  if (x !== undefined) t = t.replace(/\bx\b/g, "(" + x + ")").replace(/(\d)[x]/g, "$1(" + x + ")").replace(/(\d|\))\(/g, "$1 × (");
  t = t.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, "$1").replace(/\s*(?:km\/h|km|cm|mm|dm|hm|dam|m|hL|cL|mL|dL|L|hg|kg|mg|g|h|min|s|€|°C|°)[²³]?\s*$/, "").trim();
  if (!t || /[A-Za-zÀ-ÿ?|]/.test(t.replace(/π/g, ""))) return null;
  let e = t.replace(/√\{([^{}]*)\}/g, "Q($1)").replace(/√(\d+)/g, "Q($1)").replace(/\{([^{}/]*)\/([^{}/]*)\}/g, "(($1)/($2))").replace(/\^\{([^{}]*)\}/g, "**($1)").replace(/²/g, "**2").replace(/³/g, "**3")
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/–/g, "-").replace(/,/g, ".").replace(/π/g, "Math.PI").replace(/(\d|\))\(/g, "$1*(").replace(/(\d|\))Q/g, "$1*Q").replace(/-(\d+(?:\.\d+)?)\*\*/g, "-1*$1**");
  if (/[^-+*/().\d MathPIQ]/.test(e)) return null;
  e = e.replace(/Q\(/g, "Math.sqrt(");
  try { const v = Function("return " + e)(); return typeof v === "number" && isFinite(v) ? v : null; } catch (x) { return null; }
}
const chiffres = (t) => { const m = /(\d)(?:,(\d+))?\s*(?:[a-zA-Z€°].*)?$/.exec(t.trim()); return m && m[2] ? m[2].length : 0; };
const UNITE = /\s(km\/h|km|cm|mm|dm|hm|dam|m|hL|cL|mL|dL|L|hg|kg|mg|g|h|min|s|€|°C)[²³]?$/;
let calculs = 0; const sautes = {};
function egalites(t) {
  const F = [];
  /* « Résultat = », « E = », « F = » : la même expression du début à la fin, vraie pour tout x */
  if (/^(Résultat|E|F) = .*x/.test(t)) {
    const L = t.replace(/\.$/, "").replace(/^(Résultat|E|F) = /, "").split(" = ");
    for (let i = 0; i + 1 < L.length; i++) for (const x of [1.7, 3.3]) {
      const a = valeur(L[i], x), b = valeur(L[i + 1], x);
      if (a === null || b === null) { sautes["x : " + L[i] + " = " + L[i + 1]] = 1; continue; }
      calculs++;
      if (Math.abs(a - b) > 1e-6 * (1 + Math.abs(a))) F.push(L[i] + " = " + L[i + 1]);
    }
    return F;
  }
  for (const phrase of t.split(/ ; | donc |, soit | soit |\. |, | : /)) {
    const L = phrase.replace(/\.$/, "").split(/ (=|≈) /);
    for (let i = 0; i + 2 < L.length; i += 2) {
      const a = valeur(L[i]), b = valeur(L[i + 2], undefined, true);
      if (a === null || b === null) { const k = L.slice(i, i + 3).join(" ").replace(/\d+(?:,\d+)?/g, "#").replace(/\b[A-Z]{1,3}\b/g, "P"); sautes[k] = (sautes[k] || 0) + 1; continue; }
      if (/%\s*$/.test(L[i + 2]) !== /%\s*$/.test(L[i])) continue;
      const u = UNITE.exec(L[i].trim()), v = UNITE.exec(L[i + 2].trim()); /* 20 cL = 200 cm³ : une conversion, pas une égalité de nombres */
      if (u && v && u[1] !== v[1]) continue;
      calculs++;
      const tol = L[i + 1] === "≈" ? 0.5000001 * 10 ** -chiffres(L[i + 2]) : 1e-9 * (1 + Math.abs(a));
      if (Math.abs(a - b) > tol) F.push(L.slice(i, i + 3).join(" "));
    }
  }
  return F;
}

(async () => {
  let html = fs.readFileSync(path.join(RACINE, "index.html"), "utf8"); const i = html.lastIndexOf("\n}\n</script>"); html = html.slice(0, i) + "\nwindow.__T=c=>eval(c);" + html.slice(i);
  const srv = http.createServer((q, r) => { const u = q.url.split("?")[0]; if (u === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(html); } const f = path.join(RACINE, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": u.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(fs.readFileSync(f)); });
  await new Promise((f) => srv.listen(0, "127.0.0.1", f));
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/#brevet`);
  const D = await p.evaluate((N) => { const T = __T, o = []; for (const n of [1, 2, 3]) for (let g = 1; g <= N; g++) { const x = T("seeded")(g, () => T("fiche")("b" + n)); const L = []; JSON.stringify(x, (k, v) => { if ((k === "s" || k === "a") && typeof v === "string") L.push(v); return v; }); o.push([n, g, L]); } return o; }, N);
  const M = new Map(), dit = (quoi, n, g) => { const k = quoi.replace(/\d+(?:,\d+)?/g, "#"); if (!M.has(k)) M.set(k, `niveau ${n}, sujet ${g} : ${quoi}`); };
  let phrases = 0;
  for (const [n, g, L] of D) for (const s of L) {
    phrases++;
    egalites(s).forEach((e) => dit("faux : " + e, n, g));
    if (/(?:^|[\s(])(?:la|le|de|que|La|Le|De|Que) (?:[aeiouéèêâî]|heure|hypot)/.test(s)) dit("élision : " + s, n, g);
    if (/undefined|NaN|\[object|  |\s\.$| ,|(?:^|[\s(=])-\d/.test(s)) dit("écriture : " + s, n, g);
    if (/^E = (–?\d+) = \1\.$/.test(s)) dit("E ne dépend pas de x : " + s, n, g);
    const v = /puis (\d+) km sur route départementale en (\d+) minutes/.exec(s); if (v && v[1] / v[2] * 60 > 80) dit("trop vite sur route départementale : " + s, n, g);
  }
  await b.close(); srv.close();
  if (process.argv[3] === "sautes") console.log(Object.entries(sautes).sort((a, b) => b[1] - a[1]).slice(0, 60).map((x) => x[1] + "  " + x[0]).join("\n"));
  if (calculs < 3 * D.length) dit("trop peu d'égalités relues : " + calculs, 0, 0);
  console.log([...M.values()].slice(0, 40).join("\n") + (M.size ? "\n" : "") + (M.size ? "ÉCHEC  " + M.size : "OK    ") + ` brevets : ${D.length} sujets, ${phrases} phrases, ${calculs} égalités refaites`);
  process.exit(M.size ? 1 : 0);
})().catch((e) => { console.log("ÉCHEC  " + (e.stack || e)); process.exit(1); });
