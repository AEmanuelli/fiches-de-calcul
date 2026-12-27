/* Comptes de bout en bout : le vrai site contre le vrai script Google, exécuté dans un faux Google. */
const L = require("./outils.js"),
  F = require("./faux-google.js"),
  fs = require("fs");
const U = "https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec",
  src = () => fs.readFileSync(L.RACINE + "/google/script.gs", "utf8");
async function app(g, opt = {}) {
  const o = await L.ouvrir(opt.vp ? { viewport: opt.vp } : {});
  o.page.setDefaultTimeout(6000);
  o.net = { off: false, n: 0 };
  await o.ctx.route("https://script.google.com/**", async (r) => {
    o.net.n++;
    if (o.net.off) return r.abort();
    const q = r.request();
    const H = { "access-control-allow-origin": "*", "content-type": "application/json" };
    if (opt.v1)
      return q.method() === "GET"
        ? r.fulfill({ status: 200, body: "<html>Script function not found: doGet</html>" })
        : r.fulfill({ headers: { "access-control-allow-origin": "*" }, body: "ok" });
    r.fulfill({ headers: H, body: JSON.stringify(q.method() === "GET" ? g.get() : g.post(q.postData())) });
  });
  return o;
}
const lien = (o, s = "") => o.url + "?feuille=" + encodeURIComponent(U) + s + "#entrainement";
const entre = async (o) => {
  const p = o.page;
  await p.goto(lien(o));
  await p.click("#askok");
  await p.waitForSelector(".cpt");
};
const lecon = async (p, c) => {
  await p.evaluate((c) => __T("startLesson")(c), c);
  await L.joue(p);
  await p.waitForTimeout(250);
};
const T = {
  async cycle(t) {
    const g = F(src()),
      o = await app(g),
      p = o.page;
    await entre(o);
    await p.click("#fccre .go2");
    t("initiales demandées", /initiales/.test(await p.innerText("#terr")));
    await p.click('#tcls [data-v="cinquieme"]');
    t("la classe se choisit sans perdre la page", await p.locator("#fccre").isVisible());
    await p.fill("#tini", "éb");
    await p.fill("#tgrp", "5E2");
    await p.click("#fccre .go2");
    await p.waitForSelector(".cid");
    const [id, code] = await p.locator(".cid dd").allInnerTexts();
    t("identifiant et code : " + id + " / " + code, /^EB\d{3}$/.test(id) && code.split(" ").length === 3);
    const [d] = await Promise.all([p.waitForEvent("download"), p.click("#cppdf")]);
    await d.saveAs(L.tmp("carte.pdf"));
    await p.click("#cpok");
    t("le test commence", await p.locator("#tskip").isVisible());
    for (let i = 0; i < 3; i++) {
      await p.click("#tskip");
      await p.click("#tform .go2");
    }
    await p.click("#tquit");
    await p.waitForTimeout(300);
    const C = g.SS.s.Comptes.r;
    t("pause sauvegardée dans la feuille", /"n":3/.test(C[1][17]) && C[1][1] === "5E2" && C[1][2] === "Cinquième");
    t("la page dit « sauvegardée »", /sauvegardée à/.test(await p.innerText("#sytxt")));
    await lecon(p, "c1");
    await lecon(p, "c1");
    t("leçons dans la feuille, reçues", g.SS.s["Résultats"].r.length === 3 && /bien reçu/.test(await p.innerText("#tin")) && C[1][12] >= 100);
    t("synthèse par chapitre et par élève", g.SS.s["Par chapitre"].r.length === 2 && g.SS.s["Par élève"].r.length === 2 && g.SS.s["Par élève"].r[1][1] === id);
    t("code et jeton absents du stockage et de la feuille", !(await p.evaluate(() => JSON.stringify(localStorage))).includes(code) && !JSON.stringify(g.SS.s).includes(code));
    // autre appareil
    const o2 = await app(g),
      q = o2.page;
    await entre(o2);
    await q.click('[data-vc="entrer"]');
    await q.fill("#cid", id.toLowerCase());
    await q.fill("#ccode", "x y z");
    await q.click("#fcent .go2");
    await q.waitForFunction(() => document.getElementById("terr").textContent);
    t("mauvais code : message clair", /incorrect/.test(await q.innerText("#terr")));
    await q.fill("#ccode", code.toUpperCase());
    await q.click("#fcent .go2");
    await q.waitForSelector(".cpl");
    t("progression retrouvée ailleurs", (await q.evaluate(() => __T("me")().sk.c1.lvl)) === 2 && /3 questions déjà faites/.test(await q.innerText("#tin")));
    // travail sur les deux, sans perte
    await lecon(q, "c2");
    await lecon(p, "c5");
    await p.reload();
    await p.waitForTimeout(500);
    const m = await p.evaluate(() => {
      const s = __T("me")().sk;
      return [s.c1.lvl, s.c2 && s.c2.lvl, s.c5 && s.c5.lvl];
    });
    t("deux appareils : rien ne se perd " + m, m.join() === "2,1,1");
    // hors ligne
    o.net.off = true;
    await lecon(p, "c6");
    t("hors ligne : dit clairement", /tout seul/.test(await p.innerText("#tin")));
    await p.click("#tpath");
    t("hors ligne : pas encore sauvegardée", /Pas encore sauvegardée/.test(await p.innerText("#sytxt")));
    await p.click("#cpout");
    await p.waitForTimeout(200);
    t("souci de sauvegarde visible tout en haut", (await p.locator("#cpsav").boundingBox()).y < 700);
    t("déconnexion refusée tant que rien n'est sauvé", (await p.locator("#cpout").count()) === 1);
    o.net.off = false;
    await p.click("#cpsav");
    await p.waitForTimeout(300);
    t("réessai : sauvegardée", /"c6"/.test(g.SS.s.Comptes.r[1][17]));
    await p.evaluate(() => __T("startLesson")("c6"));
    await p.fill("#tans", "987654");
    await p.press("#tans", "Enter");
    await p.click("#tquit");
    t("une séance commencée est gardée", (await p.evaluate(() => localStorage.getItem("fiches-lecon") || "")).includes(id));
    await p.click("#cpout");
    await p.waitForSelector(".cpt");
    t("déconnexion : rien ne reste sur l'appareil", !(await p.evaluate(() => JSON.stringify(localStorage))).includes(id));
    // suppression
    await q.click("#tpath");
    await q.click("#cpdel");
    t("suppression : confirmation demandée", /Confirmer/.test(await q.innerText("#cpdel")) && g.SS.s.Comptes.r.length === 2);
    await q.click("#cpdel");
    await q.waitForSelector(".cpt");
    t("compte supprimé", g.SS.s.Comptes.r.length === 1);
    t("aucune formule, 0 erreur", !g.formules.length && !o.errs.length && !o2.errs.length);
    await o.close();
    await o2.close();
  },
  async ancien(t) {
    const g = F(src()),
      o = await app(g),
      p = o.page;
    await p.goto(o.url);
    await p.evaluate(() =>
      localStorage.setItem(
        "fiches-progres",
        JSON.stringify({ cur: "ZZ", list: { ZZ: { grp: "4B", cls: "quatrieme", xp: 120, streak: 2, last: "2026-12-20", day: null, sk: { r1: { lvl: 3, h: [true, true] } } } } }),
      ),
    );
    await p.goto(lien(o));
    await p.reload();
    await p.click("#askok");
    await p.waitForSelector("#cpup");
    await p.click("#cpup");
    await p.waitForSelector(".cid");
    const id = await p.locator(".cid dd").first().innerText();
    t("progression existante reprise dans le compte " + id, await p.evaluate(() => __T("me")().xp === 120 && !__T("PR").list.ZZ));
    await p.waitForTimeout(300);
    t("et sauvegardée", /"xp":120/.test(g.SS.s.Comptes.r[1][17]));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async vieux(t) {
    const o = await app(null, { v1: true }),
      p = o.page;
    await p.goto(lien(o));
    await p.click("#askok");
    await p.waitForSelector("#tstart");
    await p.waitForTimeout(300);
    t("ancien script : l'entraînement marche sans compte", !(await p.locator(".cpt").count()));
    await p.fill("#tini", "AB");
    await p.click("#tstart");
    await p.click("#tquit");
    await lecon(p, "r1");
    t("ancien script : résultat reçu", /bien reçu/.test(await p.innerText("#tin")));
    await o.close();
    const n = await app(null),
      q = n.page;
    n.net.off = true;
    await q.goto(lien(n));
    await q.click("#askok");
    await q.waitForSelector("#tstart", { timeout: 15000 });
    t("feuille injoignable : le site marche quand même", true);
    t("0 erreur", !o.errs.length && !n.errs.length);
    await n.close();
  },
  async prof(t) {
    const g = F(src()),
      o = await app(g),
      p = o.page;
    await p.goto(o.url + "#entrainement");
    t("sans feuille : pas de compte proposé", (await p.locator("#tstart").isVisible()) && !(await p.locator(".cpt").count()));
    await p.click('#tin a[href="#suivi"]');
    await p.waitForSelector("#turl");
    await p.fill("#turl", U);
    await p.click("#tsave");
    await p.waitForFunction(() => /Liaison vérifiée/.test(document.getElementById("tetat").textContent));
    t("liaison vérifiée, code montré", /PROF01/.test(await p.innerText("#tlink")));
    const v = await app(null, { v1: true });
    await v.page.goto(v.url + "#suivi");
    await v.page.fill("#turl", U);
    await v.page.click("#tsave");
    await v.page.waitForFunction(() => /ne répond pas comme prévu/.test(document.getElementById("tetat").textContent));
    t("ancien script : signalé", true);
    {
      const g2 = F(src()),
        q = await app(g2);
      const vrai = g2.get;
      g2.get = () => ({ ok: true, v: 2 });
      await q.page.goto(q.url + "#suivi");
      await q.page.fill("#turl", U);
      await q.page.click("#tsave");
      await q.page.waitForFunction(() => /Liaison vérifiée/.test(document.getElementById("tetat").textContent));
      t("version 2 : comptes acceptés, mise à jour proposée", /nouvelle version du script/i.test(await q.page.innerText("#tlink")));
      await q.close();
      t("version 3 : pas de message", !/nouvelle version du script/i.test(await p.innerText("#tlink")));
    }
    t("0 erreur", !o.errs.length && !v.errs.length);
    await o.close();
    await v.close();
  },
  async code(t) {
    const g = F(src()),
      o = await app(g),
      p = o.page;
    await entre(o);
    await p.fill("#tini", "AB");
    await p.click("#fccre .go2");
    await p.waitForSelector(".cid");
    const id = await p.locator(".cid dd").first().innerText();
    await p.click("#cpok");
    await p.click("#tquit");
    g.SS.s.Comptes.r[1][13] = "bateau rouge lune";
    const q = await app(g);
    await entre(q);
    await q.page.click('[data-vc="entrer"]');
    await q.page.fill("#cid", id);
    await q.page.fill("#ccode", "Bateau rouge lune");
    await q.page.click("#fcent .go2");
    await q.page.waitForSelector(".cpl");
    t("nouveau code donné par le professeur", true);
    await p.reload();
    await p.waitForSelector("#cprec");
    t("ancien appareil : invité à se reconnecter", true);
    await p.click("#cprec");
    await p.fill("#ccode", "bateau rouge lune");
    await p.click("#fcent .go2");
    await p.waitForFunction(() => /sauvegardée/.test(document.getElementById("sytxt")?.textContent || ""));
    t("reconnexion", true);
    t("0 erreur", !o.errs.length && !q.errs.length);
    await o.close();
    await q.close();
  },
  async hostile(t) {
    const g = F(src()),
      o = await app(g),
      p = o.page;
    await entre(o);
    await p.fill("#tini", "AB");
    await p.click("#fccre .go2");
    await p.waitForSelector(".cid");
    await p.click("#cpok");
    await p.click("#tquit");
    await p.waitForTimeout(300);
    g.SS.s.Comptes.r[1][17] = JSON.stringify({
      grp: "<img src=x onerror=window.PWN=1>",
      cls: "constructor",
      xp: "<b>1</b>",
      days: { "<img src=x onerror=window.PWN=1>": 1 },
      sk: { r1: { lvl: "<img src=x onerror=window.PWN=1>", h: "101" }, __proto__: { lvl: 5 } },
      niv: { nb: 99, fr: "<img src=x onerror=window.PWN=1>" },
      enc: { lk: {}, n: "<img src=x onerror=window.PWN=1>" },
    });
    await p.reload();
    await p.waitForTimeout(600);
    t("feuille malveillante : rien ne s'exécute", await p.evaluate(() => !window.PWN && !document.querySelector("#tin img")));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async raz(t) {
    const o = await app(null),
      p = o.page;
    await p.goto(o.url + "#aide");
    await p.evaluate(() => localStorage.setItem("fiches-progres", '{"cur":"AB","list":{"AB":{"cls":"troisieme","sk":{}}}}'));
    await p.evaluate(() => (document.getElementById("a-vie").open = true));
    await p.click("[data-raz]");
    t("effacer : confirmation", await p.evaluate(() => !!localStorage.getItem("fiches-progres")));
    await Promise.all([p.waitForNavigation(), p.click("[data-raz]")]);
    await p.waitForTimeout(200);
    t("effacer : tout est parti", (await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("fiches-") && k !== "fiches-panier-2").length)) === 0);
    await o.close();
  },
};

L.lance(T, "comptes");
