/* Envoi des résultats au professeur : rien ne part sans accord ; après une coupure, un résultat part une seule fois. */
const L = require("./outils.js"),
  F = require("./faux-google.js"),
  fs = require("fs"),
  path = require("path");
const src = fs.readFileSync(path.join(L.RACINE, "google", "script.gs"), "utf8");
const A = "https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec",
  B = "https://script.google.com/macros/s/AKfycbPIRATE_bbbbbbPIRA66/exec";
const u = (o, f) => o.url + "?feuille=" + encodeURIComponent(f) + "#entrainement";
const st = (p) => p.evaluate(() => [localStorage.getItem("fiches-feuille"), localStorage.getItem("fiches-feuille-ok")].join("|"));
async function mk(init) {
  const o = await L.ouvrir();
  o.posts = [];
  await o.ctx.route("https://script.google.com/**", (r) => {
    if (r.request().method() === "GET") return r.fulfill({ body: "non" });
    o.posts.push([r.request().url(), r.request().postData()]);
    r.fulfill({ headers: { "access-control-allow-origin": "*" }, body: "ok" });
  });
  if (init) await o.ctx.addInitScript(init);
  return o;
}
const prof = () => {
  if (!localStorage.getItem("fiches-progres"))
    localStorage.setItem(
      "fiches-progres",
      JSON.stringify({ cur: "AB", list: { AB: { grp: "3B", cls: "troisieme", xp: 0, streak: 0, last: "", day: null, sk: {}, pl: { troisieme: 1 } } } }),
    );
};
async function lecon(p) {
  await p.click("#tjour");
  await L.joue(
    p,
    Array.from({ length: 40 }, (_, i) => i),
  );
  await p.waitForTimeout(150);
  return p.innerText("#tin");
}
const T = {
  async accord(t) {
    let o = await mk(prof),
      p = o.page;
    await p.goto(u(o, B));
    t("la question est posée", await p.locator(".ask").isVisible());
    t("rien enregistré", (await st(p)) === "|");
    let x = await lecon(p);
    t("sans réponse : 0 envoi", o.posts.length === 0);
    t("message clair", /réponds d'abord/.test(x));
    await p.goto(o.url + "#entrainement");
    await p.reload();
    t("lien quitté sans accord : rien ne reste", (await st(p)) === "|" && !(await p.locator(".ask").count()));
    await p.goto(u(o, B));
    await p.click("#askno");
    t("refus : rien, adresse nettoyée", (await st(p)) === "|" && !p.url().includes("feuille="));
    await lecon(p);
    t("refus : 0 envoi", o.posts.length === 0);
    await p.goto(u(o, A));
    t("code affiché", (await p.innerText(".askc")).includes("PROF01"));
    await p.click("#askok");
    t("accord enregistré", (await st(p)) === A + "|" + A);
    x = await lecon(p);
    t("accord : 1 envoi à la bonne feuille", o.posts.length === 1 && o.posts[0][0] === A && /PROF01/.test(x));
    // détournement : l'appareil est relié au prof, un lien pirate arrive
    await p.goto(u(o, B));
    t("avertit du remplacement", /PROF01/.test(await p.innerText(".ask")));
    t("la feuille du prof reste", (await st(p)) === A + "|" + A);
    await lecon(p);
    t("pendant la question, envoi au prof", o.posts.at(-1)[0] === A);
    await p.reload();
    await p.click("#askno");
    t("refus : toujours le prof", (await st(p)) === A + "|" + A);
    await p.reload();
    t("après rechargement aussi", await p.locator(".sheeton").isVisible());
    await p.click("#askoff");
    const n = o.posts.length;
    await lecon(p);
    t("ne plus envoyer : 0 envoi", o.posts.length === n && (await st(p)) === "|");
    await p.goto(o.url + "?feuille=" + encodeURIComponent("https://evil.example/macros/s/x/exec") + "#entrainement");
    t("adresse hors Apps Script ignorée", !(await p.locator(".ask").count()));
    t("0 erreur", !o.errs.length);
    await o.close();
    // ancienne liaison silencieuse
    o = await mk(prof);
    p = o.page;
    await p.goto(o.url);
    await p.evaluate((b) => localStorage.setItem("fiches-feuille", b), B);
    await p.goto(o.url + "#entrainement");
    await p.reload();
    t("ancienne liaison : redemandée une fois", await p.locator(".ask").isVisible());
    await lecon(p);
    t("ancienne liaison : 0 envoi avant accord", o.posts.length === 0);
    await o.close();
    // enseignant
    o = await mk();
    p = o.page;
    await p.goto(o.url + "#entrainement");
    await p.click(".teach summary");
    await p.fill("#turl", A);
    await p.click("#tsave");
    t("enseignant : lien et code", /PROF01/.test(await p.innerText("#tlink")) && (await st(p)) === A + "|" + A);
    await p.goto(u(o, A));
    t("son propre lien : pas de question", !(await p.locator(".ask").count()));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async coupure(t) {
    const U = A,
      V = "https://script.google.com/macros/s/AKfycbAUTR_bbbbbbbAUTR02/exec";
    const g = F(src),
      h = F(src),
      o = await L.ouvrir(),
      p = o.page;
    p.setDefaultTimeout(6000);
    const net = { off: false, perdu: false, occupe: false };
    await o.ctx.addInitScript(() => {
      if (!localStorage.getItem("fiches-accueil")) localStorage.setItem("fiches-accueil", '{"vu":1}');
    });
    await o.ctx.route("https://script.google.com/**", async (r) => {
      const q = r.request(),
        G = q.url().startsWith(U) ? g : h;
      if (net.off) return r.abort();
      if (q.method() === "POST") {
        G.occupe = net.occupe;
        const x = G.post(q.postData());
        if (net.perdu && !JSON.parse(q.postData()).action) return r.abort();
        return r.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(x) });
      }
      r.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(G.get()) });
    });
    const lignes = (G) => (G.SS.s["Résultats"] || { r: [[]] }).r.length - 1,
      att = () => p.evaluate(() => JSON.parse(localStorage.getItem("fiches-attente") || "[]").length);
    await p.goto(o.url + "?feuille=" + encodeURIComponent(U) + "#entrainement");
    await p.click("#askok");
    await p.click('[data-vc="sans"]');
    await p.fill("#tini", "AB");
    await p.click("#tstart");
    await p.click("#tquit");
    const seance = async () => {
      await p.click("#tjour");
      await L.joue(p);
      await p.waitForFunction(() => __T("TS").les.sent);
      const x = await p.innerText("#tin");
      await p.click("#tpath");
      return x;
    };
    net.off = true;
    let x = await seance();
    t("hors ligne : message rassurant", /repartira tout seul|partira tout seul/.test(x));
    await seance();
    t("deux résultats en attente, rien reçu", (await att()) === 2 && lignes(g) === 0);
    await p.reload();
    t("gardés après rechargement", (await att()) === 2);
    net.off = false;
    await p.evaluate(() => dispatchEvent(new Event("online")));
    await p.waitForFunction(() => !localStorage.getItem("fiches-attente"), null, { timeout: 9000 });
    t("retour du réseau : les deux arrivent", lignes(g) === 2);
    t("à leur vraie date, dans l'ordre", +g.SS.s["Résultats"].r[1][0] < +g.SS.s["Résultats"].r[2][0] && Date.now() - g.SS.s["Résultats"].r[1][0] < 60000);
    // la feuille a reçu, mais la réponse s'est perdue
    net.perdu = true;
    await seance();
    t("réponse perdue : mis en attente", (await att()) === 1 && lignes(g) === 3);
    net.perdu = false;
    await p.evaluate(() => __T("renvoyer")());
    await p.waitForTimeout(300);
    t("renvoyé sans doublon", (await att()) === 0 && lignes(g) === 3);
    // feuille occupée
    net.occupe = true;
    await seance();
    t("feuille occupée : mis en attente", (await att()) === 1);
    net.occupe = false;
    await seance();
    await p.waitForTimeout(400);
    t("repart avec le résultat suivant", (await att()) === 0 && lignes(g) === 5);
    // changement de feuille : l'ancien résultat ne part pas chez l'autre
    net.off = true;
    await seance();
    net.off = false;
    await p.goto(o.url + "?feuille=" + encodeURIComponent(V) + "#entrainement");
    await p.click("#askok");
    await p.evaluate(() => __T("renvoyer")());
    await p.waitForTimeout(400);
    t("autre feuille : rien de l'ancienne n'y part", lignes(h) === 0 && (await att()) === 0);
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
};
L.lance(T, "envoi des résultats");
