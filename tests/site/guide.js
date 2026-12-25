/* Première visite : guide pas à pas (élève, parent, enseignant), visite guidée, clavier. Demande poppler (pdftotext, pdfinfo). */
const L = require("./outils.js"),
  { execSync: x } = require("child_process");
const txt = (f) => x("pdftotext -layout " + f + " -").toString(),
  pg = (f) =>
    +x("pdfinfo " + f)
      .toString()
      .match(/Pages:\s+(\d+)/)[1];
const go = async (vp) => {
  const o = await L.ouvrir(vp ? { viewport: vp } : {});
  o.page.setDefaultTimeout(4000);
  await o.page.goto(o.url);
  return o;
};
const dl = async (p, f) => {
  const [d] = await Promise.all([p.waitForEvent("download"), p.click('[data-g="print"]')]);
  await d.saveAs(f);
  await p.waitForSelector(".gdo");
};
const v = (p, ...L) => L.reduce((a, k) => a.then(() => p.click(`#guide [data-v="${k}"]`)), Promise.resolve());
const T = {
  async parent(t) {
    const o = await go(),
      p = o.page;
    t("1re visite : guide, sans menu", (await p.locator("#guide").isVisible()) && !(await p.locator("#nav").isVisible()));
    await v(p, "parent", "troisieme", "feuille");
    const N = (z) => z.replace(/[\s\u00a0\u202f]/g, ""),
      Q = (
        await p.evaluate(() => [...document.querySelectorAll(".pap:not(.bk) .dq")].filter((d) => !d.querySelector(".f,sup,.rad")).map((d) => d.querySelector("span").textContent))
      )
        .map(N)
        .filter((q) => !/[²≈]/.test(q));
    await dl(p, L.tmp("t1.pdf"));
    t("PDF 2 pages", pg(L.tmp("t1.pdf")) === 2);
    const A = N(txt(L.tmp("t1.pdf")));
    t("feuille montrée = feuille imprimée", Q.length > 3 && Q.filter((q) => !N(txt(L.tmp("t1.pdf"))).includes(q)).length === 0);
    t("lien « Ouvrir le PDF »", /^blob:/.test(await p.getAttribute(".gdo a", "href")));
    await p.reload();
    t(
      "visite suivante : accueil normal, 3e gardée",
      (await p.locator("#mix0").isVisible()) && !(await p.locator("#guide").isVisible()) && (await p.getAttribute('[data-mcls="troisieme"]', "aria-pressed")) === "true",
    );
    await p.click('#acc [data-guide="start"]');
    t("guide relancé", await p.locator("#guide").isVisible());
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async mois(t) {
    const o = await go(),
      p = o.page;
    await v(p, "parent", "quatrieme", "mois");
    await p.click("#guide summary");
    await p.uncheck('[data-gch="r5"]');
    await p.click(".gflip");
    t("dos visible", /Corrigé/.test(await p.innerText(".pap:not(.bk)")));
    await dl(p, L.tmp("t2.pdf"));
    t("8 séances : 16 pages, sans Pythagore", pg(L.tmp("t2.pdf")) === 16 && !/Pythagore/.test(txt(L.tmp("t2.pdf"))));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async eleve(t) {
    const o = await go(),
      p = o.page;
    await v(p, "eleve");
    t("tutoiement", /es-tu/.test(await p.innerText("#gh")));
    await v(p, "seconde", "ecran");
    await p.click("#gform button");
    t("initiales demandées", /quatre lettres/.test(await p.innerText("#gerr")));
    await p.fill("#gini", "ab");
    await p.click("#gform button");
    await p.waitForSelector("#tform");
    t("test de niveau de 2nde lancé", /question 1/.test(await p.innerText("#tin")));
    t("page Entraînement", p.url().endsWith("#entrainement"));
    t("pendant le test, le menu s'efface", !(await p.locator("#nav").isVisible()));
    await p.click("#tquit");
    await p.click('#nav a[href="#"]');
    await p.waitForTimeout(200);
    t("accueil : continuer AB", /parcours de AB/.test(await p.innerText("#acc")));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async prof(t) {
    const o = await go(),
      p = o.page;
    await v(p, "prof", "troisieme", "classe", "r8");
    await dl(p, L.tmp("t3.pdf"));
    t("30 fiches : 30 pages", pg(L.tmp("t3.pdf")) === 30);
    await o.close();
    const a = await go();
    await v(a.page, "prof", "seconde", "test");
    await dl(a.page, L.tmp("t4.pdf"));
    t("test A de 2nde", /Test A/.test(txt(L.tmp("t4.pdf"))));
    await a.close();
    const b = await go();
    await v(b.page, "prof", "quatrieme", "suivi");
    await b.page.waitForSelector(".teach[open]");
    t("suivi : panneau enseignant ouvert", await b.page.locator("#turl").isVisible());
    t("0 erreur", !o.errs.length && !a.errs.length && !b.errs.length);
    await b.close();
  },
  async avant(t) {
    for (const r of ["eleve", "parent", "prof"])
      for (const c of ["x7", "e1", "q10"]) {
        const o = await go(),
          p = o.page;
        await v(p, r, "avant");
        await p.click(`[data-g="chap"][data-v="${c}"]`);
        await dl(p, L.tmp(`ta-${r}${c}.pdf`));
        t(`avant la 4e ${r} ${c} : ${pg(L.tmp(`ta-${r}${c}.pdf`))} p.`, pg(L.tmp(`ta-${r}${c}.pdf`)) === (r === "prof" ? 30 : 2) && !o.errs.length);
        if (c === "x7") {
          await p.click('[data-guide="tour"]');
          await p.waitForSelector("#pop .go2");
          t("visite sur Toutes les fiches", p.url().endsWith("#fiches"));
        }
        await o.close();
      }
  },
  async retour(t) {
    const o = await go(),
      p = o.page;
    await v(p, "parent", "troisieme", "chap", "r8");
    await p.goBack();
    t("retour : choix du chapitre", await p.locator(".gchips").isVisible());
    await p.goBack();
    t("retour : besoins", await p.locator('[data-v="mois"]').isVisible());
    await p.click('[data-g="back"]');
    t("bouton Retour : classe", /classe/.test(await p.innerText("#gh")));
    await p.goBack();
    t("retour : étape 1", /Étape 1/.test(await p.innerText(".gst")));
    await v(p, "eleve", "quatrieme");
    await p.click(".skip");
    t("passer : accueil et menu", (await p.locator("#nav").isVisible()) && (await p.locator("#mix0").isVisible()));
    await p.reload();
    t("le guide ne revient pas", !(await p.locator("#guide").isVisible()));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async visite(t) {
    for (const vp of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
      { width: 360, height: 640 },
    ])
      for (const pgn of ["fiches", "sixieme", "troisieme", "seconde"]) {
        const o = await L.ouvrir({ viewport: vp }),
          p = o.page;
        p.setDefaultTimeout(4000);
        await p.goto(o.url + "#" + pgn);
        const pr = await p.locator("#promo [data-guide]").isVisible();
        await p.click("#promo [data-guide]");
        let n = 0,
          bad = [];
        for (;;) {
          await p.waitForTimeout(230);
          n++;
          const g = await p.evaluate(() => {
            const a = document.getElementById("pop").getBoundingClientRect(),
              s = document.getElementById("spot").getBoundingClientRect();
            const ov = Math.max(0, Math.min(a.right, s.right) - Math.max(a.left, s.left)) * Math.max(0, Math.min(a.bottom, s.bottom) - Math.max(a.top, s.top));
            return {
              ok: a.left >= 0 && a.right <= innerWidth && a.top >= 0 && a.bottom <= innerHeight && s.top > -10 && s.bottom < innerHeight + 10 && s.width > 30,
              ov,
              t: document.getElementById("popt").textContent,
            };
          });
          if (!g.ok || g.ov > 0) bad.push(g);
          const z = (await p.innerText("#pop .go2")) === "Terminer";
          await p.click("#pop .go2");
          if (z) break;
        }
        t(`visite ${pgn} ${vp.width} : ${n} étapes`, pr && n === (pgn === "fiches" ? 6 : 7) && !bad.length && !o.errs.length && !(await p.locator("#tour").isVisible()));
        if (bad.length) console.log(bad);
        await o.close();
      }
  },
  async clavier(t) {
    const o = await go(),
      p = o.page;
    const press = async (...K) => {
      for (const k of K) await p.keyboard.press(k);
    };
    await p.focus('[data-v="parent"]');
    await press("Enter");
    t("focus sur la question", (await p.evaluate(() => document.activeElement.id)) === "gh");
    await press("Tab", "Tab", "Enter");
    t("clavier : 3e choisie", await p.evaluate(() => document.querySelector(".gst").textContent.includes("3 sur 4")));
    await p.click(".skip");
    await p.click('#acc [data-guide="tour"]');
    await p.waitForSelector("#pop .go2");
    await press("Tab", "Tab", "Tab");
    t("focus gardé dans la visite", await p.evaluate(() => !!document.activeElement.closest("#pop")));
    await press("Escape");
    t("Échap ferme", !(await p.locator("#tour").isVisible()));
    const w = [];
    for (const width of [320, 360, 768, 1024, 1440]) {
      const a = await go({ width, height: 700 });
      for (const k of [null, "prof", "troisieme", "classe", "r8"]) {
        if (k) await v(a.page, k);
        w.push(await a.page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
      }
      await a.close();
    }
    t(
      "aucun débordement de 320 à 1440",
      w.every((x) => x <= 0),
    );
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async chantier(t) {
    const o = await go({ width: 390, height: 844 }), p = o.page;
    t("première visite : le bandeau « en chantier » se voit", (await p.locator("#chan").isVisible()) && /en chantier/.test(await p.innerText("#chan")) && /issues\/new/.test(await p.getAttribute("#chan a", "href")));
    t("il tient en trois lignes au plus", (await p.locator("#chan").boundingBox()).height < 100);
    await p.click("#chan [data-aide]"); await p.waitForTimeout(200); t("« Le projet » s'ouvre", await p.locator("#a-projet .go2").isVisible());
    await p.click("#chanx"); await p.reload(); t("fermé, il ne revient pas ; le lien reste en bas de page", !(await p.locator("#chan").isVisible()) && /Donner mon avis/.test(await p.innerText(".foot")));
    await p.evaluate(() => { localStorage.removeItem("fiches-chantier"); localStorage.setItem("fiches-accueil", '{"vu":1}'); }); await p.goto(o.url + "#entrainement"); await p.reload(); await p.fill("#tini", "AB"); await p.click("#tstart");
    t("absent pendant le test", !(await p.locator("#chan").isVisible())); t("0 erreur", !o.errs.length); await o.close();
  },
  async lien(t) {
    const o = await L.ouvrir(),
      p = o.page;
    await p.goto(o.url + "?feuille=" + encodeURIComponent("https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec"));
    t("lien prof sans # : question en premier, visible", (await p.locator(".ask").isVisible()) && !(await p.locator("#guide").isVisible()));
    t("bouton de réponse dans l'écran", (await p.locator("#askok").boundingBox()).y < 760);
    await o.close();
  },
};

L.lance(T, "guide de première visite");
