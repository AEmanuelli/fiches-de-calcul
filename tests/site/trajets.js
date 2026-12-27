/* Trajets complets, de l'arrivée à la bonne page ou à la bonne feuille : au doigt, à la souris, au clavier seul, et sans réseau.
   Pour chacun : le nombre de choix, et une estimation du temps d'une personne qui découvre l'écran.
   Estimation (ce n'est pas une mesure sur de vraies personnes) : lire le titre et la moitié des choix à 4 mots par seconde,
   1,2 seconde pour se décider, 1 seconde pour toucher, 0,8 seconde par défilement d'un écran.
   Deux limites : la présentation de la première visite, lue en entier, tient en moins de 10 secondes ; ensuite, on trouve en moins de 20 secondes. */
const L = require("./outils.js");
const deja = (role, cls, plus = {}) => ({ "fiches-accueil": { vu: 1, role, ...(cls ? { cls } : {}), ...plus } });
/* mémoire d'un élève déjà placé ; enc : test en pause ; lec : séance commencée */
const eleve = (p, quoi) =>
  p.evaluate((quoi) => {
    const T = __T;
    T("nouveau")("MOI");
    const u = T("me")();
    if (quoi === "enc") u.enc = { ...T("newTest")(0.9, 1), n: 7 };
    else Object.assign(u, { niv: { nb: 3, fr: 2, pr: 2, do: 2, li: 1, eq: 1, fo: 0, ge: 2 }, sur: {}, nivD: T("today")(), xp: 240 });
    T("saveP")();
    if (quoi === "lec") {
      T("startJour")();
      const l = T("TS").les;
      l.i = 2;
      l.log = [{ ok: true, c: "r1", k: "q" }];
      T("gardeLec")();
    }
  }, quoi);

/* [nom, mémoire, préparation, étapes (sélecteurs), arrivée, choix au plus] ; le nom dit qui on imagine, le site ne le demande jamais */
const R = {
  premiere: [
    ["élève : savoir où j'en suis", {}, null, ['[data-v="point"]'], "#tans", 1],
    ["élève : m'entraîner chaque jour, en 3e", {}, null, ['[data-v="jour"]', '[data-v="troisieme"]'], "#qb", 2],
    ["élève : m'entraîner, sans savoir par quelle classe commencer", {}, null, ['[data-v="jour"]', '[data-g="nsp"]'], "#tans", 2],
    ["élève : revoir Pythagore", {}, null, ['[data-v="chap"]', '[data-v="r5"]'], "#qb", 2],
    ["élève : un contrôle sur les équations", {}, null, ['[data-v="prep"]', '[data-v="l1"]'], "#qb", 2],
    ["élève : préparer le brevet", {}, null, ['[data-v="prep"]', '[data-g="blanc"]'], '[data-g="print"]', 2],
    ["parent : une feuille pour ce soir", {}, null, ['[data-v="feuille"]', '[data-v="cinquieme"]'], '[data-g="print"]', 2],
    ["parent : les fractions coincent, sur papier", {}, null, ['[data-v="feuille"]', '[data-g="unchap"]', '[data-v="c4"]'], '[data-g="print"]', 3],
    ["parent : comprendre l'idée avant de commencer", {}, null, ['a[href="#pourquoi"]'], ".pq", 1],
    ["enseignant : Thalès, pour la classe", {}, null, ['[data-v="feuille"]', '[data-g="unchap"]', '[data-v="r8"]'], '[data-gs="nb"]', 3],
    ["enseignant : questions à projeter", {}, null, ['[data-v="flash"]'], "#flgo", 1],
    ["enseignant : annales du brevet", {}, null, ['[data-v="prep"]', '[data-g="ann"]'], "#r-ann", 2],
    ["n'importe qui : autre chose", {}, null, ['[data-v="tout"]'], "[data-plan]", 1],
    ["pressé : passer", {}, null, ["#skip"], "[data-plan]", 1],
  ],
  retour: [
    ["élève : reprendre la séance commencée", deja("eleve"), "lec", ['[data-v="lec"]'], "#tform", 1],
    ["élève : reprendre le test en pause", deja("eleve"), "enc", ['[data-v="enc"]'], "#tans", 1],
    ["élève : la séance du jour", deja("eleve"), "jour", ['[data-v="jour"]'], "#tform", 1],
    ["élève : revoir où j'en suis", deja("eleve"), "jour", ['[data-v="point"]'], "#dniv[open]", 1],
    ["parent : une nouvelle feuille", deja("parent", "cinquieme"), null, ['[data-v="feuille"]'], '[data-g="print"]', 1],
    ["parent : la séance du jour de l'enfant", deja("parent", "cinquieme"), "jour", ['[data-v="jour"]'], "#tform", 1],
    ["enseignant : le même chapitre que la dernière fois", deja("prof", "troisieme", { der: "r8", nb: 26 }), null, ['[data-v="der"]'], '[data-g="print"]', 1],
    ["enseignant : questions à projeter, sa classe déjà choisie", deja("prof", "troisieme"), null, ['[data-v="flash"]'], "#flgo", 1],
    ["enseignant : le suivi, les tests, tout le reste", deja("prof", "troisieme"), null, ['[data-v="tout"]'], '[data-plan="suivi"]', 1],
  ],
};
const ECRANS = { téléphone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, ordinateur: { viewport: { width: 1280, height: 800 } } };

/* temps qu'il faudrait à quelqu'un pour trouver et toucher ce choix sur l'écran affiché */
const temps = (p, s) =>
  p.evaluate((s) => {
    const mots = (e) => (e ? e.innerText.trim().split(/\s+/).filter(Boolean).length : 0),
      b = document.querySelector(s),
      G = document.querySelector("#guide"),
      titres = [...G.querySelectorAll(".mur h2")],
      B = [...G.querySelectorAll("button[data-g]")].filter((x) => x.dataset.g !== "back");
    /* longue liste rangée par thèmes : on lit les titres, puis les chapitres du bon thème */
    const sec = b.closest(".mur section"),
      lire = sec ? titres.reduce((n, h) => n + mots(h), 0) / 2 + [...sec.querySelectorAll("button")].reduce((n, x) => n + mots(x), 0) / 2 : B.reduce((n, x) => n + mots(x), 0) / 2;
    const pit = G.querySelector(".pit"); /* première visite : le titre fait partie de la présentation */
    return { pitch: pit ? (mots(document.getElementById("gh")) + mots(pit)) / 4 : 0, s: ((pit ? 0 : mots(document.getElementById("gh"))) + mots(G.querySelector(".gq")) + lire) / 4 + 1.2 + 1 + 0.8 * Math.max(0, Math.ceil((b.getBoundingClientRect().bottom - innerHeight) / innerHeight)), y: Math.round(b.getBoundingClientRect().bottom) };
  }, s);

const suivre = async (t, [nom, memoire, prepa, etapes, arrivee, max], quand, ecran, facon) => {
  const o = await L.ouvrir(ECRANS[ecran]), p = o.page;
  p.setDefaultTimeout(5000);
  await o.ctx.addInitScript((m) => {
    if (sessionStorage.getItem("posée")) return;
    sessionStorage.setItem("posée", 1);
    for (const k in m) localStorage.setItem(k, JSON.stringify(m[k]));
  }, memoire);
  await p.goto(o.url);
  if (prepa) {
    await eleve(p, prepa);
    await p.goto(o.url + "?z=1");
  }
  let sec = 0, pitch = 0;
  for (const s of etapes) {
    if (s !== "#skip") {
      const x = await temps(p, "#guide " + s);
      sec += x.s;
      pitch += x.pitch;
    } else sec += 3;
    if (facon === "clavier") {
      /* Tabulation jusqu'au choix, puis Entrée : rien d'autre */
      let k = 0;
      while (!(await p.evaluate((s) => document.activeElement.matches(s), s)) && k++ < 90) await p.keyboard.press("Tab");
      await p.keyboard.press("Enter");
    } else if (ecran === "téléphone") await p.tap(s);
    else await p.click(s);
    await p.waitForTimeout(90);
  }
  await p.waitForSelector(arrivee);
  /* bouton Retour : on revient d'où l'on vient, jusqu'à la première question */
  for (const _ of etapes) await p.goBack();
  await p.waitForSelector("#gh");
  const debut = await p.locator(etapes[0] === "#skip" ? '[data-v="chap"]' : "#guide " + etapes[0]).isVisible();
  const n = etapes.length;
  t(`${nom} · ${ecran}${facon ? ", " + facon : ""} : ${n} choix, environ ${Math.round(sec)} s${pitch ? `, après ${pitch.toFixed(1)} s de présentation` : ""}, retour au départ`, n <= max && sec < 20 && pitch < 10 && debut && !o.errs.length);
  await o.close();
  return sec + pitch;
};

const T = {};
for (const quand of ["premiere", "retour"])
  for (const ecran of Object.keys(ECRANS))
    T[`${quand}_${ecran}`] = async (t) => {
      const S = [];
      for (const r of R[quand]) S.push(await suivre(t, r, quand, ecran));
      t(`${quand === "premiere" ? "première visite" : "retour"}, ${ecran} : ${S.length} trajets, ${Math.round(Math.min(...S))} à ${Math.round(Math.max(...S))} s`, true);
    };
/* au clavier seul */
T.clavier = async (t) => {
  for (const [quand, i] of [["premiere", 1], ["premiere", 3], ["premiere", 5], ["premiere", 7], ["premiere", 10], ["retour", 0], ["retour", 4], ["retour", 6]]) await suivre(t, R[quand][i], quand, "ordinateur", "clavier");
};
/* sans réseau, après une première ouverture : le guide marche, et la feuille se fabrique */
T.sansreseau = async (t) => {
  const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
  const TY = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
  let coupe = false;
  const srv = http.createServer((q, r) => {
    if (coupe) return q.socket.destroy();
    const u = decodeURIComponent(q.url.split("?")[0]), f = path.join(L.RACINE, u === "/" ? "index.html" : u);
    if (!f.startsWith(L.RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TY[path.extname(f)] || "application/octet-stream" });
    r.end(fs.readFileSync(f));
  });
  await new Promise((f) => srv.listen(0, "127.0.0.1", f));
  const url = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(), ctx = await br.newContext({ ...ECRANS.téléphone, acceptDownloads: true }), p = await ctx.newPage(), errs = [];
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(url);
  await p.evaluate(async () => { await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise((f) => navigator.serviceWorker.addEventListener("controllerchange", f, { once: true })); });
  coupe = true;
  await p.goto(url + "?x=1");
  const vide = async (n) => { await p.evaluate(() => localStorage.clear()); await p.goto(url + "?x=" + n); };
  for (const s of ["feuille", "quatrieme"]) await p.tap(`#guide [data-v="${s}"]`);
  const [d] = await Promise.all([p.waitForEvent("download"), p.tap('[data-g="print"]')]);
  t("sans réseau, première visite : une feuille de 4e", fs.statSync(await d.path()).size > 8000);
  /* chacun des six besoins, sans réseau */
  for (const [nom, E, fin] of [
    ["savoir où j'en suis", ['[data-v="point"]'], "#tans"],
    ["chaque jour", ['[data-v="jour"]', '[data-v="sixieme"]'], "#qb"],
    ["un chapitre", ['[data-v="chap"]', '[data-v="r5"]'], "#qb"],
    ["un brevet blanc", ['[data-v="prep"]', '[data-g="blanc"]'], ".pap .docs"],
    ["projeter", ['[data-v="flash"]', "#flgo"], "#proj .pjq"],
    ["pourquoi", ['a[href="#pourquoi"]'], ".pqe .f"],
  ]) {
    await vide(nom.length);
    for (const s of E) await p.tap(s === "#flgo" ? s : "#guide " + s);
    t(`sans réseau : ${nom}`, await p.waitForSelector(fin).then(() => true, () => false));
  }
  await p.goto(url + "?x=99#carte-r8");
  await p.tap(".att summary");
  t("sans réseau : la carte et la phrase du programme", /Thalès, il sait calculer/.test(await p.innerText("#kd")));
  t("sans réseau : 0 erreur " + errs, !errs.length);
  await br.close();
  srv.close();
};
L.lance(T, "trajets");
