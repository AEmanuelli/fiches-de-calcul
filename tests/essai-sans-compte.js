/* Trajet complet : lien du professeur, essai sans compte, retour un autre jour, création du compte, autre appareil.
   Lancer : node tests/essai-sans-compte.js            (index.html du dépôt)
            node tests/essai-sans-compte.js --en-ligne (site publié ; le script Google reste simulé)
            node tests/essai-sans-compte.js trajet     (seulement les essais dont le nom contient ce mot)
   Demande Playwright et Chromium. */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const { chromium } = require("playwright");
const { googleSimule } = require("./google-simule.js");

const RACINE = path.join(__dirname, ".."), LIGNE = process.argv.includes("--en-ligne");
const SITE = LIGNE ? "https://aemanuelli.github.io/fiches-de-calcul/" : "http://fiches.test/";
const EXEC = "https://script.google.com/macros/s/AKfycbSIMULE-essai123456/exec";
const LIEN = SITE + "?feuille=" + encodeURIComponent(EXEC) + "#entrainement";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".woff": "font/woff", ".png": "image/png", ".pdf": "application/pdf" };
const JOUR1 = new Date("2027-01-11T17:00:00"), JOUR2 = new Date("2027-01-13T17:00:00"), JOUR3 = new Date("2027-01-14T17:00:00");
const dossiers = [], erreurs = [];
let google, html, coupe = false;

/* une fenêtre sur l'état interne de la page, ajoutée à la copie servie au test seulement */
const SONDE = `
window.ESSAI={vue:()=>TS.view,
 eleve:()=>JSON.parse(JSON.stringify({cur:PR.cur,noms:Object.keys(PR.list),u:me()||null})),
 table:()=>TS.tab.q[1],genre:()=>TS.view==="les"?TS.les.qs[TS.les.i].k:"",
 reponse:()=>{const q=TS.view==="les"?TS.les.qs[TS.les.i]:TS.pl.q;return[plainT(q[1]),q[1]].find(g=>check(q[1],g)&&!forme(q[1],g,q[2]))??q[1]}};
`;
function avecSonde(h) { const i = h.lastIndexOf("\nhook(0);\n"); assert(i > 0, "fin du script introuvable dans index.html"); return h.slice(0, i) + SONDE + h.slice(i); }

const nouvelAppareil = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "fiches-")); dossiers.push(d); return d; };

/* ouvre le navigateur d'un appareil ; le dossier garde ce que le navigateur retient entre deux visites */
async function ouvrir(dossier, quand, url = LIEN) {
  const ctx = await chromium.launchPersistentContext(dossier, { viewport: { width: 390, height: 844 }, serviceWorkers: "block" }); /* sinon la copie hors connexion (sw.js) répond à la place de la page de test */
  await ctx.route("**/*", async r => {
    const q = r.request(), u = new URL(q.url());
    if (u.origin + u.pathname === EXEC) {
      if (coupe) return r.abort();
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: q.method() === "POST" ? google.post(q.postData()) : google.get() });
    }
    if (!q.url().startsWith(SITE)) return /^(data|blob):/.test(q.url()) ? r.continue() : r.abort();
    if (u.pathname === new URL(SITE).pathname) return r.fulfill({ status: 200, contentType: TYPES[".html"], body: avecSonde(html) });
    if (LIGNE) return r.continue();
    const f = path.join(RACINE, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: "" });
    return r.fulfill({ status: 200, contentType: TYPES[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
  const page = ctx.pages()[0] || await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", e => erreurs.push(String(e)));
  await page.clock.install({ time: quand });
  await page.goto(url);
  return { ctx, page };
}
const bouton = (p, nom) => p.locator("#tin").getByRole("button", { name: nom, exact: true });
const eleve = p => p.evaluate(() => ESSAI.eleve());
/* ce qui compte pour l'élève */
const acquis = u => ({ cls: u.cls, nc: u.nc || 0, grp: u.grp, xp: u.xp, days: u.days, niv: u.niv, nivD: u.nivD, sj: u.sj || "", er: u.er || [], vi: u.vi || [], vn: u.vn || 0, tb: u.tb || {},
  sk: Object.fromEntries(Object.entries(u.sk).sort().map(([k, s]) => [k, { lvl: s.lvl, h: s.h, p: s.p || 0, pd: s.pd || "", v: s.v || 0, S: s.S || 0, D: s.D || 0, j: s.j || 0, ko: s.ko || "" }])) });
const memeProgres = (a, b, m) => assert.deepStrictEqual(acquis(a), acquis(b), m);

/* répond à la question affichée, en tapant dans la page */
async function repondre(p, juste) {
  const rep = await p.evaluate(() => ESSAI.reponse());
  await p.locator("#tans").fill(juste ? rep : "987654");
  await p.locator("#tform button").click();
  await p.locator("#tin .fb.good, #tin .fb.bad, #tin .fb.neu").first().waitFor();
  assert.equal(await p.locator("#tin .fb.good").count() > 0, juste, "correction de la réponse « " + rep + " »");
  await p.locator("#tform button").click();
}
/* une leçon ou une séance entière : l'exemple se lit, les « rates » premières questions sont ratées, puis leurs jumelles sont réussies.
   Renvoie le nombre de réponses justes. */
async function lecon(p, rates = 0) {
  let n = 0, jumelles = 0;
  for (let garde = 0; await p.evaluate(() => ESSAI.vue()) === "les"; garde++) {
    assert(garde < 40, "la leçon finit");
    const k = await p.evaluate(() => ESSAI.genre());
    if (k === "ex") { assert.equal(await p.locator("#tans").count(), 0, "l'exemple se lit, il ne demande rien"); await p.locator("#tform button").click(); continue; }
    if (k === "ju") { jumelles++; await repondre(p, true); continue; }
    await repondre(p, n++ >= rates);
  }
  await p.locator("#tin .score").waitFor();
  await p.getByText("Résultat bien reçu par la feuille du professeur").waitFor();
  assert.equal(await p.locator("#tin .score").textContent(), (n - rates) + " / " + n);
  assert.equal(jumelles, Math.min(rates, 3), "une question jumelle par erreur, trois au plus");
  return n - rates + jumelles;
}
/* essai sans compte jusqu'au début du test de niveau */
async function commencer(p, ini) {
  await bouton(p, "Oui, c'est mon professeur").click();
  await bouton(p, "Essayer sans compte").click();
  await p.locator("#tini").fill(ini);
  await p.locator("#tgrp").fill("4B");
  await bouton(p, "Commencer").click();
  await p.locator("#tans").waitFor();
}
/* la classe est facultative : on la dit sur la page du parcours */
async function maClasse(p, nom) {
  if (!await p.locator("#tcls").isVisible()) await p.locator("#tin summary", { hasText: "Ma classe" }).click();
  await p.locator("#tcls").getByRole("button", { name: nom }).click();
}
async function sauvegarde(p) { await p.getByText(/Progression sauvegardée à/).waitFor(); }
async function noterCarte(p) {
  await p.getByRole("heading", { name: "Ton compte est prêt" }).waitFor();
  const [id, code] = await p.locator(".cid dd").allTextContents();
  assert.match(id, /^[A-Z]{1,4}\d{3}$/); assert.match(code, /^[a-z]+ [a-z]+ [a-z]+$/);
  await bouton(p, "C'est noté").click();
  return { id, code };
}

const essais = {
  async "trajet complet"() {
    const tel = nouvelAppareil();
    let { ctx, page: p } = await ouvrir(tel, JOUR1);
    await p.getByRole("heading", { name: "Envoyer tes résultats à cette feuille ?" }).waitFor();
    assert.equal(google.demandes.length, 0, "rien ne part avant l'accord");
    await commencer(p, "ab");
    for (let i = 0; i < 6; i++) await repondre(p, i % 3 !== 2);
    await bouton(p, "Faire une pause").click();
    assert.equal((await eleve(p)).u.nc, 1, "tant que l'élève ne dit pas sa classe, elle reste inconnue");
    await maClasse(p, "Quatrième");
    const pause = await eleve(p); assert.equal(pause.cur, "AB"); assert.equal(pause.u.enc.n, 6); assert.equal(pause.u.cls, "quatrieme"); assert.equal(pause.u.nc, undefined);
    assert.equal(google.lignes("Comptes").length, 0, "aucun compte créé pendant l'essai");
    await ctx.close();

    ({ ctx, page: p } = await ouvrir(tel, JOUR1));
    assert.equal(await p.locator("#askok").count(), 0, "l'accord n'est pas redemandé");
    await bouton(p, "Reprendre le test (6 questions déjà faites)").click();
    for (let i = 6; await p.evaluate(() => ESSAI.vue()) === "pl"; i++) { assert(i < 60, "le test finit"); await repondre(p, i % 3 !== 2); }
    await p.getByText("Résultat bien reçu par la feuille du professeur").waitFor();
    await p.locator("#tin .go2[data-les]").first().click();
    let justes = await lecon(p);
    await bouton(p, "Refaire une leçon").click();
    justes += await lecon(p, 1);
    const avant = await eleve(p);
    assert.equal(avant.u.xp, 10 * justes); assert(avant.u.niv); assert.equal(avant.u.er.length, 1, "la question ratée est gardée pour un autre jour");
    await ctx.close();

    ({ ctx, page: p } = await ouvrir(tel, JOUR2));
    await p.getByRole("heading", { name: "Garde ta progression" }).waitFor();
    memeProgres((await eleve(p)).u, avant.u, "progression retrouvée au retour");
    coupe = true;
    await bouton(p, "Créer mon compte").click();
    await p.getByText("Pas de réponse. Vérifie la connexion, puis réessaie.").waitFor();
    memeProgres((await eleve(p)).u, avant.u, "sans connexion, rien n'est perdu");
    coupe = false;
    await bouton(p, "Créer mon compte").click();
    const carte = await noterCarte(p);
    await sauvegarde(p);
    let e = await eleve(p);
    assert.deepStrictEqual(e.noms, [carte.id], "le profil d'essai est devenu le compte");
    memeProgres(e.u, avant.u, "progression conservée dans le compte");
    const L = google.lignes("Comptes"); assert.equal(L.length, 1); assert.equal(L[0][0], carte.id); assert.equal(L[0][12], 10 * justes);
    assert(!JSON.stringify(L).includes(carte.code), "le code n'est pas gardé en clair");
    await bouton(p, "Commencer").click();
    justes += await lecon(p);
    await p.getByText("Rattrapée").first().waitFor();
    await bouton(p, "Terminer").click();
    await sauvegarde(p);
    assert.equal(await p.getByRole("heading", { name: "Séance du jour faite" }).count(), 1);
    /* les tables sont aussi une progression à garder */
    await bouton(p, "Commencer les tables").click();
    for (let i = 0; await p.evaluate(() => ESSAI.vue()) === "tab"; i++) { assert(i < 40, "la série de tables finit"); await p.locator("#tans").fill(await p.evaluate(() => ESSAI.table())); await p.waitForTimeout(30); justes++; }
    await bouton(p, "Terminer").click();
    await sauvegarde(p);
    /* changer de classe est aussi une progression à garder */
    await maClasse(p, "Cinquième");
    await sauvegarde(p);
    const fin = await eleve(p); assert.equal(fin.u.xp, 10 * justes); assert.equal(fin.u.vi.length, 1); assert.equal(Object.keys(fin.u.tb).length, 5); assert.equal(fin.u.cls, "cinquieme");
    await ctx.close();

    ({ ctx, page: p } = await ouvrir(tel, JOUR3));
    await sauvegarde(p);
    memeProgres((await eleve(p)).u, fin.u, "compte retrouvé à la visite suivante");
    await ctx.close();

    ({ ctx, page: p } = await ouvrir(nouvelAppareil(), JOUR3));
    await bouton(p, "Oui, c'est mon professeur").click();
    await bouton(p, "J'ai déjà un compte").click();
    await p.locator("#cid").fill(carte.id.toLowerCase()); await p.locator("#ccode").fill(carte.code);
    await bouton(p, "Me connecter").click();
    await sauvegarde(p);
    memeProgres((await eleve(p)).u, fin.u, "même progression sur un autre appareil");
    await ctx.close();
  },

  async "compte créé au milieu du test de niveau"() {
    const tel = nouvelAppareil();
    let { ctx, page: p } = await ouvrir(tel, JOUR1);
    await commencer(p, "CD");
    for (let i = 0; i < 5; i++) await repondre(p, true);
    await bouton(p, "Faire une pause").click();
    const enc = (await eleve(p)).u.enc;
    await bouton(p, "Créer mon compte").click();
    await noterCarte(p); await sauvegarde(p);
    await ctx.close();
    ({ ctx, page: p } = await ouvrir(tel, JOUR2));
    await sauvegarde(p);
    const n = (await eleve(p)).u.enc;
    for (const k of ["c0", "haut", "lk", "nd", "n", "ok", "log", "last"]) assert.deepStrictEqual(n[k], enc[k], "test en pause conservé : " + k);
    await bouton(p, "Reprendre le test (5 questions déjà faites)").click();
    await repondre(p, true);
    await ctx.close();
  },

  async "leçons sans test, puis compte : retour au parcours"() {
    const { ctx, page: p } = await ouvrir(nouvelAppareil(), JOUR1);
    await commencer(p, "EF");
    await bouton(p, "Faire une pause").click();
    await bouton(p, "Commencer").click();
    await lecon(p);
    await bouton(p, "Terminer").click();
    const avant = await eleve(p);
    await bouton(p, "Créer mon compte").click();
    await noterCarte(p);
    memeProgres((await eleve(p)).u, avant.u);
    assert.equal(await p.evaluate(() => ESSAI.vue()), "path", "l'élève revoit sa progression, pas un test imposé");
    await ctx.close();
  },

  async "mêmes initiales après « Changer d'élève »"() {
    const { ctx, page: p } = await ouvrir(nouvelAppareil(), JOUR1);
    await commencer(p, "GH");
    await bouton(p, "Faire une pause").click();
    await bouton(p, "Commencer").click();
    await lecon(p);
    await bouton(p, "Terminer").click();
    const avant = await eleve(p);
    await bouton(p, "Changer d'élève").click();
    await p.locator("#tini").fill("gh");
    await bouton(p, "Créer mon compte").last().click();
    await p.getByText("« GH » a déjà une progression sur cet appareil").waitFor();
    if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE, fullPage: true });
    assert.equal(google.lignes("Comptes").length, 0, "pas de compte vide créé sans prévenir");
    await bouton(p, "GH").click();
    await bouton(p, "Créer mon compte").click();
    await noterCarte(p);
    memeProgres((await eleve(p)).u, avant.u);
    await ctx.close();
  },

  async "autre élève, mêmes initiales : compte neuf, essai intact"() {
    const { ctx, page: p } = await ouvrir(nouvelAppareil(), JOUR1);
    await commencer(p, "IJ");
    await repondre(p, true);
    await bouton(p, "Faire une pause").click();
    await bouton(p, "Changer d'élève").click();
    await p.locator("#tini").fill("IJ");
    await bouton(p, "Créer mon compte").last().click();
    await p.getByText("« IJ » a déjà une progression sur cet appareil").waitFor();
    await bouton(p, "Créer mon compte").last().click();
    const { id } = await noterCarte(p);
    assert.deepStrictEqual((await eleve(p)).noms.sort(), ["IJ", id].sort());
    assert.equal((await eleve(p)).u.enc, undefined, "le compte neuf ne prend pas l'essai de l'autre élève");
    await ctx.close();
  }
};

(async () => {
  html = LIGNE ? await (await fetch(SITE + "?v=" + Date.now())).text() : fs.readFileSync(path.join(RACINE, "index.html"), "utf8");
  let rates = 0;
  const choix = process.argv.slice(2).filter(a => !a.startsWith("--"));
  for (const [nom, f] of Object.entries(essais).filter(([n]) => !choix.length || choix.some(c => n.includes(c)))) {
    google = googleSimule(html); coupe = false; erreurs.length = 0;
    try { await f(); assert.deepStrictEqual(erreurs, [], "erreurs JavaScript dans la page"); console.log("OK     " + nom); }
    catch (e) { rates++; console.log("ÉCHEC  " + nom + "\n" + (e.stack || e)); }
  }
  dossiers.forEach(d => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} });
  process.exit(rates ? 1 : 0);
})();
