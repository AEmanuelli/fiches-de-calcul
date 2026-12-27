/* Des défauts trouvés en relisant le site écran par écran : chacun est rejoué ici pour ne pas revenir.
   Demande poppler (pdftotext). */
const L = require("./outils.js"),
  { execFileSync } = require("child_process");
const TEL = { width: 390, height: 844 },
  FEUILLE = "https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec";
const G = (p, k, v) => p.click(v ? `#guide [data-g="${k}"][data-v="${v}"]` : `#guide [data-g="${k}"]`);
const lire = (p, s) => p.innerText(s);
const neuf = async (opt = {}) => {
  const o = await L.ouvrir({ viewport: TEL, ...opt });
  o.page.setDefaultTimeout(6000);
  await o.page.goto(o.url);
  return o;
};
const accueil = async (o) => {
  await o.page.goto(o.url + "#");
  await o.page.waitForSelector("#gh");
};
const fin = async (t, o) => {
  t("0 erreur " + o.errs, !o.errs.length);
  await o.close();
};
const T = {
  async ajout(t) {
    const o = await neuf(),
      p = o.page,
      f = L.tmp("ajout.pdf");
    await G(p, "besoin", "feuille");
    await G(p, "unchap");
    await G(p, "chap", "r5");
    await G(p, "ajout");
    await G(p, "chap", "r8");
    t("« Ajouter un autre chapitre » : le chapitre touché est ajouté, et se voit", /4 fiches/.test(await lire(p, "#ftxt")) && (await p.getAttribute('#guide [data-v="r8"]', "aria-pressed")) === "true");
    const [d] = await Promise.all([p.waitForEvent("download"), p.click("#fprint")]);
    await d.saveAs(f);
    const x = execFileSync("pdftotext", ["-layout", f, "-"]).toString();
    t("les deux chapitres sont dans le PDF", /Pythagore/.test(x) && /Thalès/.test(x));
    await G(p, "chap", "r8");
    t("touché encore, il est retiré", /2 fiches/.test(await lire(p, "#ftxt")));
    await p.goBack();
    t("Retour : la feuille du premier chapitre", /Pythagore/.test(await lire(p, "#gh")));
    await G(p, "ajout");
    t("il n'est pas ajouté deux fois", /2 fiches/.test(await lire(p, "#ftxt")));
    await fin(t, o);
  },
  async inconnue(t) {
    const o = await neuf(),
      p = o.page;
    await G(p, "besoin", "feuille");
    t("la feuille est celle d'une classe", /De quelle classe/.test(await lire(p, "#guide")));
    await G(p, "nsp");
    await p.waitForSelector("#tskip");
    for (let i = 0; i < 40 && (await p.locator("#tskip").count()); i++) {
      await p.click("#tskip");
      if (await p.locator("#tform .go2").count()) await p.click("#tform .go2");
    }
    await accueil(o);
    await G(p, "besoin", "feuille");
    t("« je ne sais pas », puis le test : la feuille vient sans redemander la classe", /Ta feuille/.test(await lire(p, "#gh")));
    await fin(t, o);
  },
  async deuxieme(t) {
    const o = await neuf(),
      p = o.page,
      etat = () => p.evaluate(() => [__T("PR").cur, __T("me")().cls, __T("TS").view, __T("TS").les.i].join());
    await G(p, "besoin", "jour");
    await G(p, "cls", "quatrieme");
    await p.click("#tform .go2");
    await p.fill("#tans", "1");
    await p.press("#tans", "Enter");
    await p.click("#tquit");
    await p.click("#tswitch");
    await accueil(o);
    await G(p, "besoin", "jour");
    await p.waitForSelector("#tini");
    const x = await lire(p, "#tin");
    t("deuxième élève : personne ne se reconnaît par erreur dans « Moi »", /Premier élève/.test(x) && !/\bMoi\b/.test(x) && /Qui s'entraîne/.test(x) && !/vingtaine/.test(x));
    await p.fill("#tini", "CD");
    await p.click("#tstart");
    await p.waitForSelector('#guide [data-g="cls"]');
    await G(p, "cls", "sixieme");
    await p.waitForSelector("#qb");
    t("son choix est gardé : sa classe, puis sa leçon", (await etat()) === "CD,sixieme,les,0");
    await p.click("#tquit");
    await p.click("#tswitch");
    await accueil(o);
    await G(p, "besoin", "jour");
    await p.click('[data-prof="MOI"]');
    await p.waitForSelector("#qb");
    t("le premier retrouve sa séance et sa classe", (await etat()) === "MOI,quatrieme,les,2");
    await fin(t, o);
  },
  async apart(t) {
    const o = await neuf({ viewport: { width: 1280, height: 800 } }),
      p = o.page,
      va = (k) => p.evaluate((k) => __T("vers")(k), k);
    await p.evaluate(() => (__T("AC").cls = "troisieme"));
    await va("test");
    t("test : le corrigé est à part, et c'est dit", /Corrigé sur une feuille à part/.test(await lire(p, "#guide")) && /Voir le corrigé/.test(await lire(p, "#guide")) && !/au dos/.test(await lire(p, "#guide")));
    await p.click(".gflip");
    t("l'aperçu aussi", /Le corrigé, à part/.test(await lire(p, "#guide")) && /Voir la feuille/.test(await lire(p, "#guide")));
    await Promise.all([p.waitForEvent("download"), G(p, "print")]);
    await p.waitForSelector(".gok");
    await p.reload();
    await va("test");
    t("le lendemain : encore le test A", /Test A/.test(await lire(p, "#gh")));
    await p.evaluate(() => (__T("HIST").tA3.last = "2026-01-02"));
    await va("test");
    t("un mois après : le test B", /Test B/.test(await lire(p, "#gh")));
    await va("feuille");
    t("la feuille, elle, a son corrigé au dos", /Corrigé au dos/.test(await lire(p, "#guide")) && /Voir le dos/.test(await lire(p, "#guide")));
    await va("mois");
    t("huit feuilles : chacune dit quand la faire", /Chacune dit quand la faire/.test(await lire(p, "#guide")));
    await fin(t, o);
  },
  async rechargee(t) {
    const o = await neuf(),
      p = o.page;
    await G(p, "besoin", "chap");
    await G(p, "chap", "r5");
    await p.waitForSelector("#qb");
    await p.reload();
    await p.waitForSelector("#qb");
    t("page rechargée pendant l'exemple : le même chapitre revient", /Pythagore/.test(await lire(p, "#tin")));
    await p.click("#tquit");
    await p.reload();
    await p.waitForSelector("#tch");
    t("après « Quitter » : le parcours", (await p.evaluate(() => __T("TS").view)) === "path");
    /* une séance commencée suit l'élève qui accepte le lien de son professeur */
    await p.evaluate(() => __T("startLesson")("r5"));
    await p.click("#tform .go2");
    await p.fill("#tans", "1");
    await p.press("#tans", "Enter");
    await p.goto(o.url + "?feuille=" + encodeURIComponent(FEUILLE) + "#entrainement");
    await p.fill("#aini", "AB");
    await p.click("#askok");
    t("lien du professeur : la séance commencée n'est pas perdue", (await p.locator("#trep").count()) === 1 && (await p.evaluate(() => __T("PR").cur)) === "AB");
    await fin(t, o);
  },
  async apres(t) {
    const o = await neuf(),
      p = o.page;
    await G(p, "besoin", "feuille");
    await G(p, "cls", "troisieme");
    await Promise.all([p.waitForEvent("download"), G(p, "print")]);
    await p.waitForSelector(".gok");
    await G(p, "fin");
    t("après la première impression, l'accueil est complet", (await p.locator("#nav").isVisible()) && !(await p.locator("#skip").isVisible()) && /aujourd'hui/.test(await lire(p, "#gh")));
    await G(p, "besoin", "tout");
    await p.waitForFunction(() => document.activeElement.id === "h1").catch(() => {});
    t("nouvelle page : le titre reçoit le focus", (await p.evaluate(() => document.activeElement.id)) === "h1");
    await p.goto(o.url + "#sixieme");
    await accueil(o);
    await G(p, "besoin", "feuille");
    t("regarder les fiches d'une autre classe ne change pas la sienne", (await p.inputValue('#guide [data-gs="cls"]')) === "troisieme");
    for (const [q, r] of [["equation 5e", /Premières équations/], ["fraction 6ème", /Fractions : premiers calculs/]]) {
      await p.fill("#q", q);
      await p.waitForTimeout(180);
      t(`recherche « ${q} »`, r.test(await lire(p, "#sres")));
    }
    await fin(t, o);
  },
  async carte(t) {
    for (const [w, c] of [[320, "light"], [360, "dark"], [1280, "light"], [1280, "dark"]]) {
      const o = await L.ouvrir({ vu: true, viewport: { width: w, height: 700 }, colorScheme: c }),
        p = o.page;
      await p.goto(o.url + "#carte-r5");
      await p.waitForSelector("#kd .act");
      const r = await p.evaluate(() => {
        const lum = (c) => c.match(/[\d.]+/g).slice(0, 3).map((x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0),
          fond = (e) => { while (e) { const b = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(b)) return b; e = e.parentElement; } return "rgb(255,255,255)"; },
          z = document.getElementById("kd").getBoundingClientRect();
        return {
          tient: [...document.querySelectorAll("#kd .act>*")].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= z.right),
          c: Math.min(...[...document.querySelectorAll(".kg.sel .kn")].map((e) => { const a = lum(getComputedStyle(e).color), b = lum(fond(e)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); })),
        };
      });
      t(`carte, ${w} px, ${c === "dark" ? "sombre" : "clair"} : boutons entiers, tous les chapitres lisibles (contraste ${r.c.toFixed(1)})`, r.tient && r.c >= 4.5);
      await o.close();
    }
  },
  /* le papier : chaque caractère existe dans sa police, et sa largeur est la vraie (sinon l'exposant tombe sur le chiffre) */
  async papier(t) {
    const o = await neuf({ vu: true }),
      p = o.page;
    await p.goto(o.url + "#brevet");
    await p.waitForFunction(() => window.jspdf);
    const r = await p.evaluate(() => {
      const T = __T, I = T("ITEM"), P = jspdf.jsPDF, vus = {}, larg = T("largeur");
      let n = 0;
      jspdf.jsPDF = function (x) {
        const d = new P(x), w = d.text.bind(d);
        d.text = (s, ...a) => { n++; for (const c of String(s)) if (!/[\x20-\x7e\u00a0-\u00b1\u00b4-\u00ff\u0152\u0153\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u20ac]/.test(c)) vus[c] = String(s).slice(0, 40); return w(s, ...a); };
        return d;
      };
      for (const c of Object.keys(I)) for (let k = 0; k < 2; k++) T("buildPDF")([{ code: c, f: [T("fiche")(c)] }]);
      for (const cl of Object.keys(T("TRAIN"))) { T("MIX").cls = cl; T("buildPDF")([{ code: "seance", f: T("seances")(cl, T("mixCodes")(), 8) }]); }
      jspdf.jsPDF = P;
      return { n, vus, x: larg("×"), a: larg("2 × 3 × 5 = 30"), b: larg("Équations"), g: larg("Équations", true) };
    });
    t(`${r.n} textes imprimés, tous les caractères existent ${JSON.stringify(r.vus)}`, r.n > 5000 && !Object.keys(r.vus).length);
    /* valeurs d'Adobe pour Helvetica et Helvetica gras, en millièmes : É 667, q u a n o 556, t 278, i 222, s 500 ; gras : q u n o 611, a s 556, t 333, i 278 */
    t("largeurs vraies", Math.abs(r.x - 0.584) < 1e-9 && Math.abs(r.a - (5 * 0.556 + 3 * 0.584 + 6 * 0.278)) < 1e-9 && Math.abs(r.b - (0.667 + 5 * 0.556 + 0.278 + 0.222 + 0.5)) < 1e-9 && Math.abs(r.g - (0.667 + 4 * 0.611 + 0.556 + 0.333 + 0.278 + 0.556)) < 1e-9);
    await fin(t, o);
  },
};

L.lance(T, "détails des écrans et du papier");
