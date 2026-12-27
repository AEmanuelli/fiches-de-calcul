/* Outils communs : sert le dépôt sur l'appareil, ouvre le site dans Chromium, déroule une leçon.
   window.__T("nom") donne accès aux fonctions de la page, dans la copie servie au test seulement. */
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path"),
  http = require("http"),
  os = require("os");
const RACINE = path.join(__dirname, "..", "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".woff": "font/woff", ".png": "image/png", ".svg": "image/svg+xml", ".pdf": "application/pdf" };

exports.RACINE = RACINE;
exports.tmp = (f) => path.join(os.tmpdir(), "fiches-" + process.pid + "-" + f);
/* options : celles de newContext, vu: true pour sauter le guide de première visite,
   avis: true pour relier « Donner mon avis » à un faux formulaire Google (FORMULAIRE, question 123456), avis: false pour n'en relier aucun */
exports.ouvrir = async ({ vu, avis, ...opt } = {}) => {
  const srv = http
    .createServer((q, r) => {
      const u = decodeURIComponent(q.url.split("?")[0]),
        f = path.join(RACINE, u === "/" ? "index.html" : u);
      if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        r.writeHead(404);
        return r.end();
      }
      let b = fs.readFileSync(f);
      if (u === "/") {
        b = b.toString();
        if (avis !== undefined) b = b.replace(/const AVIS=\{[^}]*\}/, `const AVIS={f:"${avis ? "FORMULAIRE" : ""}",q:"${avis ? "123456" : ""}"}`);
        const i = b.lastIndexOf("\n}\n</script>");
        b = b.slice(0, i) + "\nwindow.__T=c=>eval(c);" + b.slice(i);
      }
      r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
      r.end(b);
    })
    .listen(0, "127.0.0.1");
  await new Promise((f) => srv.on("listening", f));
  const url = "http://127.0.0.1:" + srv.address().port + "/",
    br = await chromium.launch();
  const ctx = await br.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 }, locale: "fr-FR", ...opt });
  await ctx.route(
    (u) => !u.href.startsWith(url),
    (r) => r.abort(),
  );
  if (vu)
    await ctx.addInitScript(() => {
      if (!localStorage.getItem("fiches-accueil")) localStorage.setItem("fiches-accueil", '{"vu":1}');
    });
  const page = await ctx.newPage(),
    errs = [],
    lu = page.innerText.bind(page);
  page.innerText = async (...a) => (await lu(...a)).replace(/\u00a0/g, " "); /* une espace insécable se lit comme une espace */
  page.on("pageerror", (e) => errs.push(String(e)));
  return {
    srv,
    br,
    ctx,
    page,
    url,
    errs,
    close: async () => {
      await br.close();
      srv.close();
    },
  };
};
/* écran de départ sans compte : un élève seul commence sans rien donner ; ses initiales sont derrière « Vous êtes plusieurs… » */
exports.commence = async (p, ini) => {
  if (ini) {
    if (!(await p.locator("#tini").isVisible())) await p.click("#tin details summary");
    await p.fill("#tini", ini);
  }
  await p.click("#tstart");
};
/* déroule la leçon en cours jusqu'au bilan ; faux : numéros des questions à rater */
exports.joue = async (p, faux = [], max = 40) => {
  const vus = [];
  let n = 0;
  for (let g = 0; g < max * 2; g++) {
    const q = await p.evaluate(() => {
      const T = __T("TS");
      if (T.view !== "les") return null;
      const L = T.les,
        x = L.qs[L.i];
      return { k: x.k, c: x[2], q: x[0], a: __T("plainT")(x[1]), fb: !!L.fb };
    });
    if (!q) break;
    if (q.k === "ex" || q.fb) {
      if (q.k === "ex") vus.push(q);
      await p.click("#tform .go2");
      continue;
    }
    n++;
    vus.push(q);
    await p.fill("#tans", faux.includes(n) ? "987654" : q.a.includes("≈") ? q.a.split("≈ ")[1] : q.a);
    await p.press("#tans", "Enter");
  }
  return vus;
};
/* lance les essais demandés (tous par défaut), quatre à la fois */
exports.lance = async (T, titre) => {
  let ko = 0;
  const K = process.argv.slice(2).filter((a) => a in T),
    file = (K.length ? K : Object.keys(T)).slice();
  const t = (nom, c) => {
    if (!c) ko++;
    if (!c || process.env.DETAIL) console.log((c ? "  ok     " : "  ÉCHEC  ") + nom);
  };
  await Promise.all(
    [0, 1, 2, 3].map(async () => {
      while (file.length) {
        const k = file.shift();
        try {
          await T[k](t);
        } catch (e) {
          ko++;
          console.log("  ÉCHEC  " + k + " : " + String(e).slice(0, 400));
        }
      }
    }),
  );
  console.log((ko ? "ÉCHEC  " : "OK     ") + titre + (ko ? " : " + ko + " défaut(s)" : ""));
  process.exit(ko ? 1 : 0);
};
