/* Problèmes : tous les modèles de js/problemes.js, refaits par tests/problemes_verif.py à partir de l'énoncé seul,
   puis essayés avec les façons d'écrire d'un élève.
   Lancer : node tests/problemes.js [tirages par modèle, 100 par défaut]     (Python 3) */
const fs = require("fs"), os = require("os"), path = require("path"), { spawn } = require("child_process");
const P = require("../js/problemes.js"), D = require("../js/dessins.js"), N = +process.argv[2] || 100, dossier = fs.mkdtempSync(path.join(os.tmpdir(), "problemes-"));
const L = []; let mal = 0, essais = 0; const nf = x => String(Math.round(Math.abs(x) * 1e6) / 1e6).replace(".", ",");
const attendu = (p, g, ok) => { essais++; const j = P.juste(p, g); if (j && (j.ok !== ok || (ok && j.mot)) && mal++ < 12) console.log("  mal jugé : " + [p.id, p.r, g, JSON.stringify(j)].join(" | ")); };
for (const c of P.classes) for (let i = 0; i < P.combien(c); i++) for (let k = 0; k < N; k++) {
  const p = P.lire(`#${c}.${i}.${(k * 7919 + 11) % 1000000}`); L.push({ id: p.id, t: p.t, r: p.r, v: p.v === undefined ? null : p.v, u: p.u || "", k: p.k, e: p.e, s: p.s, x: p.x });
  if (p.d && (!D.schema(p.d) || /undefined|NaN/.test(D.schema(p.d))) && mal++ < 12) console.log("  schéma cassé : " + p.id);
  if (p.k === "n") { attendu(p, p.r, true); attendu(p, p.nu.replace(/ /g, "").replace(",", "."), true); attendu(p, "il y a " + p.nu + " " + p.u, true); attendu(p, nf(p.v + 1), false); for (const [z] of p.x) { attendu(p, (z < 0 ? "-" : "") + nf(z), false); essais++; if (!P.piege(p, (z < 0 ? "-" : "") + nf(z)) && mal++ < 12) console.log("  conseil muet : " + [p.id, z].join(" | ")); } }
  if (p.k === "h") { attendu(p, p.r.replace(/ /g, ""), true); attendu(p, p.r.replace(" h ", ":"), true); }
}
Promise.all([0, 1, 2, 3].map(i => new Promise(fin => {
  const f = path.join(dossier, i + ".json"); fs.writeFileSync(f, JSON.stringify(L.filter((_, k) => k % 4 === i)));
  const p = spawn("python3", [path.join(__dirname, "problemes_verif.py"), f, "3"]); let t = ""; p.stdout.on("data", x => t += x); p.stderr.on("data", x => t += x); p.on("close", code => { console.log(t.trim()); fin(code); });
}))).then(C => { fs.rmSync(dossier, { recursive: true, force: true }); console.log(essais + " réponses d'élève essayées, " + mal + " défaut(s)"); process.exit(mal || C.some(Boolean) ? 1 : 0); });
