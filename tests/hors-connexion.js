/* Le site sans connexion : première visite en ligne, puis réseau coupé, puis nouvelle version.
   Lancer : node tests/hors-connexion.js   (demande Playwright et Chromium) */
const http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert");
const { chromium } = require("playwright");
const R = path.join(__dirname, ".."), TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json" };
let coupe = false, lent = 0, change = null; const vus = [];
const serveur = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]), f = path.join(R, u === "/" ? "index.html" : u); vus.push(q.url);
  if (coupe) return r.destroy();
  for (const t = Date.now(); lent && Date.now() - t < lent;) await new Promise(f => setTimeout(f, 100));
  if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (u === "/" && change) b = Buffer.from(change(b.toString()));
  r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(b);
});
const essai = (n, c) => { assert(c, n); console.log("OK     " + n); };

(async () => {
  await new Promise(f => serveur.listen(0, "127.0.0.1", f));
  const url = "http://127.0.0.1:" + serveur.address().port + "/", nav = await chromium.launch(), ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await ctx.newPage(), err = [];
  p.setDefaultTimeout(9000); p.on("pageerror", e => err.push(String(e)));
  await p.goto(url + "#entrainement");
  /* la page ne s'enregistre qu'en https : ici, on fait la même chose à la main */
  await p.evaluate(async () => { await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(f => navigator.serviceWorker.addEventListener("controllerchange", f)); });
  const gardes = await p.evaluate(async () => { const L = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) L.push(new URL(r.url).pathname); return L.sort(); });
  for (const f of ["/", "/js/etapes.js", "/js/dessins.js", "/js/memoire.js", "/js/problemes.js", "/js/attendus.js", "/js/erreurs.js", "/lib/jspdf.umd.min.js", "/lib/fs-Regular.woff"]) essai("gardé dès la première visite : " + f, gardes.includes(f));

  coupe = true; await p.goto(url + "?x=1#entrainement"); await p.waitForSelector("#tstart");
  essai("réseau coupé : la page s'ouvre", await p.evaluate(() => !!(window.FICHES && window.Etapes && window.Problemes && window.Memoire && window.Dessins && window.jspdf)));
  await p.click("#tstart"); await p.click("#tskip"); await p.click("#tform .go2"); await p.click("#tquit"); await p.click("#tjour");
  essai("réseau coupé : la séance commence", await p.locator("#qb").isVisible());
  await p.goto(url + "#troisieme"); const [d] = await Promise.all([p.waitForEvent("download"), p.click('#mix [data-mix="1"]')]);
  essai("réseau coupé : une feuille se télécharge", fs.statSync(await d.path()).size > 8000);

  coupe = false; const pied = () => p.locator(".foot").textContent(); change = h => h.replace("Sans publicité ni cookie.", "Nouvelle version").replace(/js\/etapes\.js\?v=[0-9a-f]+/, "js/etapes.js?v=abcdef01");
  await p.goto(url + "?y=1"); essai("en ligne : la nouvelle version arrive tout de suite", /Nouvelle version/.test(await pied())); await p.waitForTimeout(500);
  const v = await p.evaluate(async () => { const L = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/etapes/.test(r.url)) L.push(new URL(r.url).search); return L; });
  essai("l'ancien fichier est remplacé : " + v, v.join() === "?v=abcdef01");
  lent = 60000; const t = Date.now(); await p.goto(url + "?z=1", { waitUntil: "domcontentloaded" }); lent = 0;
  essai("réseau très lent : la copie s'ouvre en " + Math.round((Date.now() - t) / 1000) + " s", /Nouvelle version/.test(await pied()) && Date.now() - t < 45000);

  await p.goto(url + "#aide"); await p.evaluate(() => { document.getElementById("a-vie").open = true; }); await p.click("[data-raz]"); await Promise.all([p.waitForNavigation(), p.click("[data-raz]")]); await p.waitForTimeout(400);
  essai("« Effacer » retire aussi la copie du site", await p.evaluate(async () => !(await caches.keys()).length && !(await navigator.serviceWorker.getRegistrations()).length));
  essai("aucune erreur " + err, !err.length); await nav.close(); serveur.close(); process.exit(0);
})().catch(e => { console.log("ÉCHEC  " + (e.stack || e)); process.exit(1); });
