/* « Ce que demande le programme » (js/attendus.js).
   Contrôler la forme, sans Internet :            node tests/attendus.js
   Relire chaque phrase dans son texte officiel : node tests/attendus.js --textes
   La seconde commande télécharge les six textes en vigueur et cherche chaque phrase, mot pour mot, à la page indiquée.
   Il faut alors Internet, curl et poppler (pdftotext). */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, execFile } = require("child_process");
const R = path.join(__dirname, ".."), w = {};
new Function("window", fs.readFileSync(path.join(R, "js", "attendus.js"), "utf8"))(w);
const { textes, ch, notes } = w.Attendus, page = fs.readFileSync(path.join(R, "index.html"), "utf8");
let mal = 0;
const t = (nom, c) => { if (!c) { mal++; console.log("ÉCHEC  " + nom); } else if (process.env.DETAIL) console.log("ok     " + nom); };

/* les chapitres du site : ceux de la constante DOM */
const i = page.indexOf("const DOM=["), dom = new Function("return " + page.slice(i + 10, page.indexOf("\n];", i) + 2))(),
  C = [...new Set(dom.flatMap((d) => Object.values(d.r).flat()))];
const classe = (c) => { for (const n of [0, 1, 2, 3, 4]) if (dom.some((d) => (d.r[n] || []).includes(c))) return n; };
t(`${C.length} chapitres, tous avec leur phrase du programme`, C.length === 60 && C.every((c) => Array.isArray(ch[c]) && ch[c].length));
t("aucun chapitre inconnu", Object.keys(ch).every((c) => C.includes(c)) && Object.keys(notes).every((c) => C.includes(c)));
/* le texte de la classe du chapitre ; « c0 », programme de fin de cycle, vaut pour la 4e et la 3e */
const POUR = { c6: [0], c5: [1], c4: [2], c3: [3], c0: [2, 3], c2: [4] };
for (const c of C)
  for (const [k, p, s] of ch[c]) {
    t(`${c} : texte connu, page et phrase`, textes[k] && Number.isInteger(p) && p > 0 && typeof s === "string" && s.length > 15 && s === s.trim());
    t(`${c} : le texte est celui de sa classe, ou la différence est signalée`, POUR[k].includes(classe(c)) || !!notes[c]);
  }
for (const k in textes) t(`${k} : adresse officielle`, /^https:\/\/(www\.education\.gouv\.fr|eduscol\.education\.fr)\//.test(textes[k][1]));
t("les correspondances partielles sont signalées", Object.keys(notes).sort().join() === "c3,c8,r12,r2,s13");

const net = (x) => x.normalize("NFKC").replace(/’/g, "'").replace(/[–−]/g, "-").replace(/•/g, " ").replace(/⩽/g, "≤").replace(/\s+/g, "").toLowerCase();
(async () => {
  if (process.argv.includes("--textes")) {
    const D = fs.mkdtempSync(path.join(os.tmpdir(), "programmes-"));
    await Promise.all(Object.keys(textes).map((k) => new Promise((fin) => execFile("curl", ["-sSL", "-m", "90", "-A", "Mozilla/5.0", "-o", path.join(D, k + ".pdf"), textes[k][1]], () => fin()))));
    let n = 0;
    for (const k in textes) {
      let P = [];
      try { P = execFileSync("pdftotext", ["-layout", path.join(D, k + ".pdf"), "-"], { maxBuffer: 1e9, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\f").map(net); } catch (e) {}
      t(`${textes[k][0]} : le texte se télécharge`, P.length > 5);
      if (P.length > 5) for (const c in ch) for (const [k2, p, s] of ch[c]) if (k2 === k) { n++; t(`${c}, ${textes[k][0]}, page ${p} : « ${s.slice(0, 60)}… »`, s.split("[…]").every((m) => P[p - 1] && P[p - 1].includes(net(m)))); }
    }
    console.log(`${n} phrases cherchées dans ${Object.keys(textes).length} textes officiels`);
    fs.rmSync(D, { recursive: true });
  }
  console.log((mal ? "ÉCHEC  " : "OK     ") + "programmes" + (mal ? " : " + mal + " défaut(s)" : ""));
  process.exit(mal ? 1 : 0);
})();
