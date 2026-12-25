/* Solutions pas à pas : tire des questions avec les générateurs du site, écrit leurs étapes avec js/etapes.js,
   puis les fait recalculer par tests/etapes_verif.py, qui n'utilise pas le code du site.
   Lancer : node tests/etapes.js [questions par chapitre, 150 par défaut]     (Playwright, Chromium et Python 3) */
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process");
const { ouvrir } = require("./site/outils.js"), E = require("../js/etapes.js"), D = require("../js/dessins.js");
const N = +process.argv[2] || 150, dossier = fs.mkdtempSync(path.join(os.tmpdir(), "etapes-"));
(async () => {
  const o = await ouvrir(); await o.page.goto(o.url);
  const Q = await o.page.evaluate(n => { const T = __T, L = []; for (const c of Object.keys(T("POS"))) { const vu = new Set(); for (let k = 0; k < n * 6 && vu.size < n; k++) { const q = T("mkQ")(c); if (!q || vu.has(q[3]) || /^x = –?\d+$/.test(q[3])) continue; vu.add(q[3]); L.push([c, q[3], q[1]]); } } return L; }, N);
  await o.close();
  let mal = 0; const dire = (n, x) => { if (mal++ < 12) console.log("  " + n + " : " + x.join(" | ")); };
  for (const [c, q, r] of Q) {
    if (!E.etapes(q, r, c)) dire("pas de solution", [c, q, r]);
    const f = E.aFinir(q, r, c); if (f && !/\?/.test(f[f.length - 1].c)) dire("exemple à finir sans « ? »", [c, q, r]);
    for (const s of [D.enonce(q, c), D.solution(q, r, c)]) if (/undefined|NaN/.test(s)) dire("dessin cassé", [c, q, r]);
  }
  const L = Q.map(([c, q, r]) => [c, q, r, (E.etapes(q, r, c) || []).map(e => [e.t, e.c])]);
  const codes = await Promise.all([0, 1, 2, 3].map(i => new Promise(fin => {
    const f = path.join(dossier, i + ".json"); fs.writeFileSync(f, JSON.stringify(L.filter((_, k) => k % 4 === i)));
    const p = spawn("python3", ["-W", "ignore", path.join(__dirname, "etapes_verif.py"), f, "4"]); let t = ""; p.stdout.on("data", x => t += x); p.stderr.on("data", x => t += x); p.on("close", code => { console.log(t.trim()); fin(code || (/défaut : 0/.test(t) ? 0 : 1)); });
  })));
  fs.rmSync(dossier, { recursive: true, force: true });
  console.log(Q.length + " questions, " + mal + " défaut(s) de forme"); process.exit(mal || codes.some(Boolean) ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
