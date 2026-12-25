/* Questions flash : réglage, écran projeté, clavier, taille du texte à quatre formats d'écran. */
const L = require("./outils.js");
const T = {
  async trajet(t) {
    const o = await L.ouvrir({ viewport: { width: 1280, height: 720 } }),
      p = o.page;
    p.setDefaultTimeout(5000);
    await o.ctx.addInitScript(() => {
      if (!localStorage.getItem("fiches-accueil")) localStorage.setItem("fiches-accueil", '{"vu":1}');
    });
    await p.goto(o.url);
    await p.click('#nav a[href="#flash"]');
    await p.waitForSelector("#flgo");
    await p.click('[data-fcl="quatrieme"]');
    t("classe choisie", (await p.getAttribute('[data-fcl="quatrieme"]', "aria-pressed")) === "true");
    await p.click('[data-fall="0"]');
    t("rien de coché : bouton éteint", await p.locator("#flgo").isDisabled());
    await p.check('[data-fch="r5"]');
    await p.check('[data-fch="s3"]');
    await p.check('[data-fch="tb"]');
    await p.check('[data-fch="pb4"]');
    t("bouton allumé", await p.locator("#flgo").isEnabled());
    await p.reload();
    await p.waitForSelector("#flgo");
    t("réglage retenu", (await p.isChecked('[data-fch="tb"]')) && !(await p.isChecked('[data-fch="r1"]')));
    await p.click("#flgo");
    await p.waitForSelector("#proj .pjq");
    const C = await p.evaluate(() => __T("FE").L.map((q) => q[2]));
    t("5 questions, chapitres variés : " + C, C.length === 5 && new Set(C).size === 4 && C.at(-1).startsWith("pb"));
    t("la réponse n'est pas montrée", !(await p.locator(".pjr").count()));
    await p.keyboard.press(" ");
    t("espace : réponse", await p.locator(".pjr").isVisible());
    await p.keyboard.press("s");
    t("S : comment faire", await p.locator(".proj .et").isVisible());
    await p.keyboard.press("ArrowRight");
    t("→ : question 2", /Question 2/.test(await p.innerText(".pjh")));
    await p.keyboard.press("ArrowLeft");
    t("← : retour à la 1, réponse visible", /Question 1/.test(await p.innerText(".pjh")) && (await p.locator(".pjr").isVisible()));
    for (let i = 0; i < 12 && !(await p.locator(".pjl").count()); i++) await p.keyboard.press("ArrowRight");
    t("fin : les 5 réponses", (await p.locator(".pjl em").count()) === 5);
    const av = await p.evaluate(() => __T("FE").L.map((q) => q[2] + __T("fmq")(q)));
    await p.click('[data-pj="jum"]');
    const ap = await p.evaluate(() => __T("FE").L.map((q) => q[2] + __T("fmq")(q)));
    t("mêmes questions, autres nombres", ap.length === 5 && ap.filter((x, i) => x === av[i]).length >= 4);
    await p.keyboard.press("Escape");
    t(
      "Échap : retour au réglage",
      !(await p.locator("#proj").isVisible()) && (await p.locator("#flgo").isVisible()) && !(await p.evaluate(() => document.body.classList.contains("proj"))),
    );
    await p.click('[data-fm="toutes"]');
    await p.click("#flgo");
    t("toutes ensemble, sans réponse", (await p.locator(".pjl li").count()) === 5 && !(await p.locator(".pjl em").count()));
    await p.keyboard.press(" ");
    t("réponses ensemble", (await p.locator(".pjl em").count()) === 5);
    await p.click('[data-pj="v2"]');
    t("une question en grand", /Question 3/.test(await p.innerText(".pjh")));
    await p.click('[data-pj="sol"]');
    t("sa solution", await p.locator(".proj .et").isVisible());
    await p.click('[data-pj="prec"]');
    t("retour à la liste", (await p.locator(".pjl li").count()) === 5);
    await p.click('[data-pj="quit"]');
    t("quitter", !(await p.locator("#proj").isVisible()));
    await p.fill("#q", "automatismes");
    await p.waitForSelector(".hit");
    t("recherche « automatismes »", /Questions flash/.test(await p.innerText(".hit")));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  async tailles(t) {
    const R = await Promise.all(
      [
        [1280, 720],
        [1024, 768],
        [390, 844],
        [1920, 1080],
      ].map(async ([w, h]) => {
        const o = await L.ouvrir({ viewport: { width: w, height: h } }),
          p = o.page;
        await o.ctx.addInitScript(() => localStorage.setItem("fiches-accueil", '{"vu":1}'));
        await p.goto(o.url + "#flash");
        await p.waitForSelector("#flgo");
        const r = await p.evaluate(() => {
          const T = __T,
            out = { n: 0, trop: [], min: { q: 999, rep: 999, sol: 999, liste: 999 }, pire: {} };
          const mes = (k, q) => {
            T("flRend")();
            const c = document.getElementById("pjc"),
              f = parseFloat(c.style.fontSize);
            out.n++;
            if (c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2) out.trop.push(k + " " + (q ? q[3] : ""));
            const e = k === "sol" ? 0.46 * f : k === "liste" ? 0.56 * f : q && q.pb ? 0.62 * f : f;
            if (e < out.min[k]) {
              out.min[k] = Math.round(e);
              out.pire[k] = q ? q[3] : "";
            }
          };
          const FE = T("FE"),
            FL = T("FL");
          FE.on = true;
          document.getElementById("proj").hidden = false;
          document.body.classList.add("proj");
          for (const cl of Object.keys(T("TRAIN"))) {
            FL.cls = cl;
            FL.mode = "une";
            for (const [c] of T("flCh")(cl))
              for (let k = 0; k < 5; k++) {
                const q = T("flQ")(c);
                Object.assign(FE, { L: [q], i: 0, rep: false, sol: false, fin: false, seule: false });
                mes("q", q);
                FE.rep = true;
                mes("rep", q);
                FE.sol = true;
                mes("sol", q);
              }
            FL.mode = "toutes";
            for (let k = 0; k < 12; k++) {
              Object.assign(FE, { L: T("flSerie")(), i: 0, rep: false, sol: false, fin: true, seule: false });
              mes("liste");
            }
          }
          return out;
        });
        await o.close();
        return [w + "×" + h, r, o.errs];
      }),
    );
    for (const [n, r, e] of R) {
      t(n + " : rien ne déborde (" + r.trop.length + ") " + r.trop.slice(0, 3), !r.trop.length && !e.length);
    }
  },
};

L.lance(T, "questions flash");
