/* Test de niveau : un élève simulé, qui sait tout jusqu'à une classe donnée dans chaque compétence, puis deux leçons. */
const L = require("./outils.js");
const go = async (cls, prof, shot, vp) => {
  const o = await L.ouvrir(vp ? { viewport: vp } : {}),
    p = o.page;
  p.setDefaultTimeout(5000);
  /* cls : classe déjà connue du site (choisie pour imprimer) ; null : élève qui n'a rien dit */
  if (cls)
    await o.ctx.addInitScript((c) => {
      if (!localStorage.getItem("fiches-accueil")) localStorage.setItem("fiches-accueil", JSON.stringify({ vu: 1, role: "eleve", cls: c }));
    }, cls);
  await p.goto(o.url + "#entrainement");
  await L.commence(p);
  let n = 0,
    seen = [];
  while (await p.locator("#tform").count()) {
    const q = await p.evaluate(() => {
      const P = __T("TS").pl;
      return { k: P.dk, j: P.j, q: P.q[0], a: __T("plainT")(P.q[1]), c: P.q[2], ci: __T("DOM").find((d) => d.k === P.dk).R[P.j] };
    });
    n++;
    seen.push(q);
    if (q.ci <= prof[q.k]) {
      await p.fill("#tans", q.a.includes("≈") ? q.a.split("≈ ")[1] : q.a);
      await p.press("#tans", "Enter");
      if (!(await p.locator(".fb.good").count())) {
        throw Error("bonne réponse refusée : " + JSON.stringify(q) + " " + (await p.innerText("#tin .fb")));
      }
    } else await p.click("#tskip");
    await p.click("#tform .go2");
    if (n > 30) {
      throw Error("test sans fin");
    }
  }
  const r = await p.evaluate(() => {
    const u = __T("me")(),
      D = __T("DOM");
    return Object.fromEntries(D.map((d) => [d.k, __T("nivCi")(u, d)]));
  });
  return { o, p, n, r, seen };
};
const cap = { fr: 2, do: 2 };
const T = {
  /* multiplier par 10 pour s'échauffer (presque tout en dépend), puis les carrefours : proportionnalité 5e, relatifs, équations, Pythagore ; un raté ne fait pas poser plus dur */
  async carrefours(t) {
    const tout = Object.fromEntries("nb fr pr do li eq fo ge".split(" ").map((k) => [k, 4])), rien = Object.fromEntries(Object.keys(tout).map((k) => [k, -1]));
    const [x, y, z] = await Promise.all([go(null, tout), go(null, rien), go("sixieme", tout)]), C = ["c8", "r1", "l1", "r5", "a3"], d = (r) => r.seen.map((q) => q.c);
    t("du plus abordable au plus dur, puis les carrefours " + d(x).slice(0, 5), d(x).slice(0, 5).sort().join() === [...C].sort().join() && d(x)[0] === "a3" && d(x)[1] === "c8" && d(y)[0] === "a3");
    t("aucun carrefour posé deux fois au départ", new Set(d(x).slice(0, 5)).size === 5);
    t("après un raté, pas d'équation ni de Pythagore " + d(y).slice(0, 4), !d(y).slice(1, 4).some((c) => ["l1", "r5"].includes(c)));
    t("un élève de 6e ne commence pas par un chapitre de 4e " + d(z).slice(0, 2), z.seen.slice(0, 2).every((q) => q.ci <= 1));
    t("vingt-quatre questions au plus", [x, y, z].every((r) => r.n <= 24));
    const g = await x.p.evaluate(() => { const T = __T, P = T("newTest")(0.9, 1), D = T("DOM").find((d) => d.k === "eq"); T("noter")(P, D, 1, true, false, "l1"); const li = T("post")(P, T("DOM").find((d) => d.k === "li")), Q = T("newTest")(0.9, 1), l0 = T("post")(Q, T("DOM").find((d) => d.k === "li")); const o = T("propre")({ cls: "quatrieme", enc: { ...P, vu: ["l1", "<b>"] } }).enc; return [li[0] < l0[0], P.nd.li, o.vu.join(), Object.keys(o.nl).length > 0]; });
    t("une équation réussie rend le calcul littéral plus probable, sans compter comme une question", g[0] && g[1] === 0);
    t("la pause garde les carrefours déjà posés", g[2] === "l1" && g[3]);
    for (const r of [x, y, z]) { t("0 erreur", !r.o.errs.length); await r.o.close(); }
  },
  async profils(tt) {
    for (const k of ["troisieme", null]) {
      const t = (n, v) => tt((k ? "classe connue : " : "classe inconnue : ") + n, v);
      const A = { nb: 2, fr: 1, pr: 2, do: 2, li: 1, eq: 1, fo: -1, ge: 3 };
      const x = await go(k, A, "n3-");
      let e = 0;
      for (const k in A) {
        const v = x.r[k],
          w = A[k];
        if (k === "fo" ? v >= 3 : v !== w) e++;
      }
      t("profil irrégulier retrouvé (écarts : " + e + ")", e <= 1);
      t("questions de plusieurs classes : " + [...new Set(x.seen.map((q) => q.ci))].sort(), new Set(x.seen.map((q) => q.ci)).size >= 3);
      t("conseil : classe la plus basse d'abord", /Commencer\s: (Ajouter des fractions|Fractions|Calcul littéral|Équations)/.test(await x.p.innerText("#tin")));
      await x.p.click("#tpath");
      await x.p.click("#dniv .note2 a");
      await x.p.waitForTimeout(300);
      t("carte : chapitres acquis cochés", (await x.p.locator(".kn.acq").count()) > 5 && (await x.p.locator(".kn.est").count()) > 3 && (await x.p.locator(".kn.nxt").count()) > 3);
      t("0 erreur", !x.o.errs.length);
      await x.o.close();
    }
  },
  async sixieme(tt) {
    for (const k of ["sixieme", null]) {
      const t = (n, v) => tt((k ? "classe connue : " : "classe inconnue : ") + n, v);
      const x = await go(k, Object.fromEntries("nb fr pr do li eq fo ge".split(" ").map((k) => [k, -1])), "n6-", { width: 390, height: 844 });
      t("tout à « 6e en cours » ou « pas commencé »", Object.values(x.r).every((v) => v < 0 || (v <= 0 && 0)) || Object.values(x.r).every((v) => v === -1));
      t("message encourageant", /point de départ est trouvé/.test(await x.p.innerText("#tin")));
      t("0 débordement", (await x.p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) === 0);
      t("0 erreur", !x.o.errs.length);
      await x.o.close();
    }
  },
  async tout(tt) {
    for (const k of ["seconde", null]) {
      const t = (n, v) => tt((k ? "classe connue : " : "classe inconnue : ") + n, v);
      const x = await go(k, Object.fromEntries("nb fr pr do li eq fo ge".split(" ").map((k) => [k, 4])), "n2-");
      t("tout au plus haut", x.r.nb === 4 && x.r.eq === 4 && x.r.fr === 2 && x.r.ge === 4);
      t("0 erreur", !x.o.errs.length);
      await x.o.close();
    }
  },
  async cinq(tt) {
    for (const k of ["cinquieme", null]) {
      const t = (n, v) => tt((k ? "classe connue : " : "classe inconnue : ") + n, v);
      const x = await go(k, { nb: 3, fr: 2, pr: 2, do: 2, li: 3, eq: 3, fo: 3, ge: 3 }, "");
      t("5e en avance : niveau 3e trouvé", x.r.nb >= 3 && x.r.eq >= 3 && x.r.ge >= 3);
      await x.o.close();
    }
  },
  async pause(t) {
    const o = await L.ouvrir(),
      p = o.page;
    p.setDefaultTimeout(5000);
    await p.goto(o.url + "#entrainement");
    await L.commence(p, "CD");
    for (let i = 0; i < 4; i++) {
      await p.click("#tskip");
      await p.click("#tform .go2");
    }
    await p.click("#tquit");
    await p.reload();
    t("pause puis reprise après rechargement", /Reprendre le test \(4 questions déjà faites\)/.test(await p.innerText("#tplace")));
    await p.click("#tplace");
    t("reprend à la question 5", /question 5/.test(await p.innerText(".prog")));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async lecon(t) {
    const x = await go("quatrieme", { nb: 1, fr: 1, pr: 1, do: 1, li: 1, eq: 1, fo: -1, ge: 1 }, "");
    const { p } = x;
    const d = await p.evaluate(() => {
      const u = __T("me")();
      return __T("rung")(
        u,
        __T("DOM").find((d) => d.k === "fr"),
      );
    });
    t("fractions : 5e au départ", d === 2);
    {
      for (let l = 0; l < 2; l++) {
        await p.evaluate(() => __T("startLesson")("c5"));
        await L.joue(p);
      }
      t("deux leçons le même jour : ne comptent qu'une fois", (await p.evaluate(() => __T("skill")("c5").p)) === 1 && /un autre jour/.test(await p.innerText("#tin")));
    }
    for (let l = 0; l < 2; l++) {
      await p.evaluate(() => {
        const k = __T("skill")("s3");
        if (k.pd) k.pd = "2026-01-01";
        __T("startLesson")("s3");
      });
      await L.joue(p);
    }
    await p.evaluate(() => 0);
    t("deux leçons, deux jours : Fractions passe en 4e", /Tu as gagné la case 4e en «\sFractions\s»/.test(await p.innerText("#tin")));
    t("0 erreur", !x.o.errs.length);
    await x.o.close();
  },
  async ancien(t) {
    const o = await L.ouvrir(),
      p = o.page;
    await p.goto(o.url);
    await p.evaluate(() =>
      localStorage.setItem(
        "fiches-progres",
        JSON.stringify({
          cur: "ZZ",
          list: {
            ZZ: {
              grp: "",
              cls: "quatrieme",
              xp: 120,
              streak: 2,
              last: "2026-12-20",
              day: null,
              sk: { r1: { lvl: 3, h: [true, true] }, r2: { lvl: 1, h: [true] } },
              pl: { quatrieme: { d: "2026-12-01", f: 2 } },
            },
          },
        }),
      ),
    );
    await p.goto(o.url + "#entrainement");
    await p.reload();
    const x = await p.innerText("#tin");
    t("ancien élève : progression gardée, nouveau test proposé", /12\s+réponses justes/.test(x) && /Faire le test/.test(x) && (await p.locator(".node.lock").count()) === 0);
    t("0 erreur", !o.errs.length);
    await o.close();
  },
};

L.lance(T, "test de niveau");
