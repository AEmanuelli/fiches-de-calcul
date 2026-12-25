/* Le site quand un fichier js/ ne charge pas, puis sur un iPhone bloqué à iOS 15 (simulé : fonctions récentes retirées). */
const L = require("./outils.js");
const T = {
  async fichiers(t) {
    await Promise.all(
      [
        ["tous", /\/js\//],
        ["etapes", /js\/etapes/],
        ["dessins", /js\/dessins/],
        ["memoire", /js\/memoire/],
        ["problemes", /js\/problemes/],
      ].map(async ([nom, re]) => {
        const o = await L.ouvrir(),
          p = o.page;
        p.setDefaultTimeout(5000);
        await o.ctx.addInitScript(() => localStorage.setItem("fiches-accueil", '{"vu":1}'));
        await o.ctx.route(re, (r) => r.abort());
        try {
          await p.goto(o.url + "#entrainement");
          await p.fill("#tini", "AB");
          await p.click("#tstart");
          await p.click("#tskip");
          await p.click("#tform .go2");
          await p.click("#tquit");
          await p.click("#tjour");
          const v = await L.joue(p, [2]);
          t(nom + " absent : séance jouée (" + v.length + " écrans)", v.length > 4 && (await p.locator(".score").isVisible()));
          await p.click("#tpath");
          await p.goto(o.url + "#flash");
          await p.click("#flgo");
          await p.keyboard.press(" ");
          await p.keyboard.press("s");
          t(nom + " absent : questions flash", await p.locator(".pjr").isVisible());
          await p.keyboard.press("Escape");
          await p.goto(o.url + "#troisieme");
          await p.waitForTimeout(100);
          const [d] = await Promise.all([p.waitForEvent("download"), p.click('#mix [data-mix="1"]')]);
          t(nom + " absent : feuille imprimée", !!d);
          t(nom + " : 0 erreur " + o.errs.slice(0, 2), !o.errs.length);
        } catch (e) {
          t(nom + " " + String(e).slice(0, 200) + " " + o.errs.slice(0, 2), false);
        }
        await o.close();
      }),
    );
  },
  async ios15(t) {
    const o = await L.ouvrir({
        viewport: { width: 390, height: 664 },
        isMobile: true,
        hasTouch: true,
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1",
      }),
      p = o.page;
    p.setDefaultTimeout(5000);
    await o.ctx.addInitScript(() => {
      localStorage.setItem("fiches-accueil", '{"vu":1}');
      for (const k of ["at", "findLast", "findLastIndex", "toSorted", "toReversed", "with", "toSpliced"]) delete Array.prototype[k];
      delete String.prototype.at;
      delete Object.hasOwn;
      delete window.structuredClone;
      delete Element.prototype.requestFullscreen;
      delete Document.prototype.exitFullscreen;
      const v = CSS.supports.bind(CSS);
      CSS.supports = (a, b) => (/cqi|:has|svh/.test(a + (b || "")) ? false : v(a, b));
    });
    await p.goto(o.url + "#entrainement");
    await p.fill("#tini", "AB");
    await p.click("#tstart");
    for (let i = 0; i < 3; i++) {
      await p.click("#tskip");
      await p.click("#tform .go2");
    }
    await p.click("#tquit");
    await p.click("#tjour");
    const v = await L.joue(p, [2, 3]);
    await p.click("#tpath");
    await p.click("#ttab");
    for (let i = 0; i < 30; i++) {
      if ((await p.evaluate(() => __T("TS").view)) !== "tab") break;
      await p.fill("#tans", await p.evaluate(() => __T("TS").tab.q[1]));
      await p.waitForTimeout(20);
    }
    await p.click("#tpath");
    await p.click('[data-node="pb3"]');
    await p.click('[data-les="pb3"]');
    await L.joue(p);
    await p.goto(o.url + "#flash");
    await p.click("#flgo");
    await p.click('[data-pj="rep"]');
    await p.click('[data-pj="sol"]');
    t("iOS 15 simulé : séance, tables, problèmes, projection " + o.errs, !o.errs.length);
    await o.close();
  },
};
L.lance(T, "robustesse");
