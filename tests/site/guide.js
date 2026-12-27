/* L'accueil : une question à la fois, jusqu'à la bonne page ou la bonne feuille. Première visite, retour, liens directs, clavier.
   Demande poppler (pdftotext, pdfinfo). */
const L = require("./outils.js"),
  { execSync: x } = require("child_process");
const txt = (f) => x("pdftotext -layout " + f + " -").toString(),
  pg = (f) => +x("pdfinfo " + f).toString().match(/Pages:\s+(\d+)/)[1];
/* memoire : ce que l'appareil a gardé d'une visite précédente */
const go = async (vp, memoire = {}, adresse = "", plus = {}) => {
  const o = await L.ouvrir({ ...(vp ? { viewport: vp } : {}), ...plus });
  o.page.setDefaultTimeout(4000);
  await o.ctx.addInitScript((m) => {
    if (sessionStorage.getItem("mémoire posée")) return;
    sessionStorage.setItem("mémoire posée", 1);
    for (const k in m) localStorage.setItem(k, typeof m[k] === "string" ? m[k] : JSON.stringify(m[k]));
  }, memoire);
  await o.page.goto(o.url + adresse);
  return o;
};
const deja = (role, cls, plus = {}) => ({ "fiches-accueil": { vu: 1, role, ...(cls ? { cls } : {}), ...plus } });
const dl = async (p, f) => {
  const [d] = await Promise.all([p.waitForEvent("download"), p.click('[data-g="print"]')]);
  await d.saveAs(f);
  await p.waitForSelector(".gok");
};
const v = (p, ...A) => A.reduce((a, k) => a.then(() => p.click(`#guide [data-v="${k}"]`)), Promise.resolve());
const titre = (p) => p.innerText("#gh");
const guide = (p) => p.locator("#guide").isVisible();
const SCRIPT = "https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec";

const T = {
  async parent(t) {
    const o = await go(), p = o.page;
    t("1re visite : une question, sans menu", (await guide(p)) && !(await p.locator("#nav").isVisible()) && (await p.locator("#guide .gch button").count()) === 3);
    t("on peut passer ou chercher tout de suite", (await p.locator("#skip").isVisible()) && (await p.locator("#q").isVisible()));
    await v(p, "parent");
    t("vouvoiement", /cherchez-vous/.test(await titre(p)));
    await v(p, "feuille", "troisieme");
    const N = (z) => z.replace(/[\s\u00a0\u202f]/g, ""),
      Q = (await p.evaluate(() => [...document.querySelectorAll(".pap:not(.bk) .dq")].filter((d) => !d.querySelector(".f,sup,.rad")).map((d) => d.querySelector("span").textContent)))
        .map(N)
        .filter((q) => !/[²≈]/.test(q));
    await dl(p, L.tmp("t1.pdf"));
    t("PDF 2 pages", pg(L.tmp("t1.pdf")) === 2);
    const A = N(txt(L.tmp("t1.pdf")));
    t("feuille montrée = feuille imprimée", Q.length > 3 && Q.every((q) => A.includes(q)));
    t("lien « Ouvrir le PDF »", /^blob:/.test(await p.getAttribute("#guide a.go2", "href")));
    t("l'essentiel est dit : recto-verso, sans regarder le dos, dans 3 jours", /Recto-verso, bord long/.test(await p.innerText(".gok")) && /sans regarder le dos/.test(await p.innerText(".gok")) && /dans 3 jours/.test(await p.innerText(".gok")));
    /* il revient : le rôle et la classe sont là, une seule question */
    await p.goto(o.url + "?z=1");
    t("visite suivante : une seule question", (await guide(p)) && /aujourd'hui/.test(await titre(p)) && (await p.locator("#nav").isVisible()));
    t("rôle et classe gardés", (await p.inputValue('[data-gs="role"]')) === "parent" && (await p.inputValue('[data-gs="cls"]')) === "troisieme");
    await v(p, "feuille");
    t("un seul choix, et la feuille de 3e est là", /Votre feuille/.test(await titre(p)) && /Troisième/.test(await p.innerText(".pap:not(.bk)")));
    await p.selectOption('[data-gs="cls"]', "cinquieme");
    t("classe changée d'un geste, la feuille suit", /Cinquième/.test(await p.innerText(".pap:not(.bk)")));
    await p.goBack();
    await p.selectOption('[data-gs="role"]', "prof");
    t("rôle changé d'un geste, les choix suivent", await p.locator('#guide [data-v="classe"]').isVisible());
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  async mois(t) {
    const o = await go(), p = o.page;
    await v(p, "parent", "mois", "quatrieme");
    await p.click("#guide summary");
    await p.uncheck('[data-gch="r5"]');
    await p.click(".gflip");
    t("dos visible", /Corrigé/.test(await p.innerText(".pap:not(.bk)")));
    await dl(p, L.tmp("t2.pdf"));
    t("8 séances : 16 pages, sans Pythagore", pg(L.tmp("t2.pdf")) === 16 && !/Pythagore/.test(txt(L.tmp("t2.pdf"))));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  async eleve(t) {
    const o = await go(), p = o.page;
    await v(p, "eleve");
    t("tutoiement", /cherches-tu/.test(await titre(p)));
    t("« Améliorer mon niveau en maths » en premier", /Améliorer mon niveau en maths/.test(await p.locator("#guide .gch button").first().innerText()));
    await v(p, "ecran");
    await p.waitForSelector("#tstart");
    t("page Entraînement, sans demander la classe", p.url().endsWith("#entrainement") && !/Sixième|Troisième|classe/i.test(await p.innerText("#tin")));
    await p.click("#tstart");
    await p.waitForSelector("#tform");
    t("test de niveau lancé", /question 1/.test(await p.innerText("#tin")));
    t("pendant le test, le menu s'efface", !(await p.locator("#nav").isVisible()) && !(await p.locator("#skip").isVisible()));
    await p.click("#tskip");
    await p.click("#tform .go2");
    await p.click("#tquit");
    await p.click('#nav a[href="#"]');
    await p.waitForSelector("#gh");
    const un = p.locator("#guide .gch button").first();
    t("accueil : reprendre le test, en premier", /Reprendre mon test\s+1 question déjà faite/.test(await un.innerText()));
    await un.click();
    await p.waitForSelector("#tans");
    t("un seul choix, et on est à la question 2", /question 2/.test(await p.innerText("#tin")));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
    /* un chapitre précis : la leçon commence, sans test ni initiales */
    const c = await go(), q = c.page;
    await v(q, "eleve", "chap", "r5");
    t("un chapitre : à l'écran d'abord, ou sur papier", /à l'écran/.test(await q.locator("#guide .act .go2").innerText()) && /Imprimer/.test(await q.locator("#guide .act .gln").innerText()));
    await q.click('[data-g="ecran"]');
    await q.waitForSelector("#qb");
    t("la leçon de Pythagore commence", (await q.evaluate(() => __T("TS").les.code)) === "r5");
    t("0 erreur " + c.errs, !c.errs.length);
    await c.close();
  },
  async prof(t) {
    const o = await go(), p = o.page;
    await v(p, "prof", "classe", "r8");
    await dl(p, L.tmp("t3.pdf"));
    t("30 fiches : 30 pages", pg(L.tmp("t3.pdf")) === 30);
    await p.click('[data-g="fin"]');
    const un = p.locator("#guide .gch button").first();
    t("au retour, le dernier chapitre en premier", /Thalès/.test(await un.innerText()));
    await un.click();
    await p.selectOption('[data-gs="nb"]', "26");
    await dl(p, L.tmp("t3b.pdf"));
    t("26 élèves : 26 pages", pg(L.tmp("t3b.pdf")) === 26);
    await p.goto(o.url + "?z=1");
    await p.locator("#guide .gch button").first().click();
    t("le nombre d'élèves est retenu, le mode d'emploi ne revient pas", (await p.inputValue('[data-gs="nb"]')) === "26" && !(await p.locator(".gok").count()));
    await p.click('[data-g="ajout"]');
    await v(p, "r5");
    await p.click('[data-g="ajout"]');
    t("plusieurs chapitres dans la même feuille", /52 fiches/.test(await p.innerText("#fbar")));
    await p.goto(o.url + "?z=2");
    await v(p, "classe");
    await p.click('[data-g="mel"][data-v="quatrieme"]');
    t("plusieurs chapitres mélangés, en 4e", /Séance mélangée · Quatrième/.test(await p.innerText(".pap:not(.bk)")));
    await o.close();
    const a = await go();
    await v(a.page, "prof", "test", "seconde");
    await dl(a.page, L.tmp("t4.pdf"));
    t("test A de 2nde", /Test A/.test(txt(L.tmp("t4.pdf"))));
    await a.page.goto(a.url + "?z=1");
    await v(a.page, "test");
    t("la fois suivante : test B", /Test B/.test(await titre(a.page)));
    await a.page.click('[data-g="ab"]');
    t("le test A reste à une touche", /Test A/.test(await titre(a.page)) && /Test A/.test(await a.page.innerText(".pap:not(.bk)")));
    await a.close();
    const b = await go();
    await v(b.page, "prof", "suivi");
    await b.page.waitForSelector("#turl");
    t("suivi : la page pour relier sa feuille", b.page.url().endsWith("#suivi") && (await b.page.locator("#cgas").isVisible()));
    await b.close();
    const f = await go(null, deja("prof", "quatrieme"));
    await v(f.page, "flash");
    await f.page.waitForSelector("#flgo");
    t("questions flash, dans sa classe", (await f.page.getAttribute('[data-fcl="quatrieme"]', "aria-pressed")) === "true");
    await f.close();
    const g = await go(null, deja("prof", "troisieme"));
    await v(g.page, "classe", "r5");
    await g.page.click('[data-g="proj"]');
    await g.page.waitForSelector("#flgo");
    t("projeter ce chapitre : lui seul est coché", (await g.page.$$eval("[data-fch]:checked", (L) => L.map((x) => x.dataset.fch))).join() === "r5");
    t("0 erreur " + [o, a, b, f, g].flatMap((z) => z.errs), ![o, a, b, f, g].some((z) => z.errs.length));
    await g.close();
  },
  /* tables, encadrements, divisions : sous la 6e, pour chacun des trois rôles */
  async avant(t) {
    for (const r of ["eleve", "parent", "prof"])
      for (const c of ["x7", "e1", "q10"]) {
        const o = await go(), p = o.page;
        await v(p, r, r === "prof" ? "classe" : "chap", c);
        await dl(p, L.tmp(`ta-${r}${c}.pdf`));
        t(`bases, ${r} ${c} : ${pg(L.tmp(`ta-${r}${c}.pdf`))} p.`, pg(L.tmp(`ta-${r}${c}.pdf`)) === (r === "prof" ? 30 : 2) && !o.errs.length);
        await o.close();
      }
    const o = await go(), p = o.page;
    await v(p, "parent", "feuille");
    await p.click('[data-g="base"]');
    t("« Plus simple » mène aux tables et aux divisions", await p.locator('#guide [data-v="x7"]').isVisible());
    await o.close();
  },
  async retour(t) {
    const o = await go(), p = o.page;
    await v(p, "parent", "chap", "r8");
    t("la fiche demandée", /Thalès/.test(await titre(p)));
    await p.goBack();
    t("retour : choix du chapitre", /Quel chapitre/.test(await titre(p)));
    await p.goBack();
    t("retour : besoins", await p.locator('[data-v="mois"]').isVisible());
    await p.goBack();
    t("retour : qui", (await p.locator('[data-g="role"]').count()) === 3);
    await p.goForward();
    await p.goForward();
    t("en avant : on retrouve le chapitre", /Quel chapitre/.test(await titre(p)));
    await v(p, "r5");
    await p.click('[data-g="back"]');
    t("le bouton Retour de la page fait pareil", /Quel chapitre/.test(await titre(p)));
    /* une page rechargée, ou rendue par le téléphone, garde sa place */
    await v(p, "r5");
    await p.reload();
    t("rechargée : la même fiche", /Pythagore/.test(await titre(p)));
    /* aller-retour vers une autre page du site */
    await p.click('[data-g="ajout"]');
    await p.click("#skip");
    await p.waitForSelector("[data-plan]");
    t("passer : tout le site, et le menu", p.url().endsWith("#tout") && (await p.locator("#nav").isVisible()) && (await p.locator("[data-plan]").count()) >= 15);
    await p.goBack();
    t("retour depuis une autre page : on retrouve l'étape", /Quel chapitre/.test(await titre(p)));
    await p.goto(o.url + "?z=1");
    t("le guide s'ouvre à chaque arrivée", (await guide(p)) && /aujourd'hui/.test(await titre(p)));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* chaque adresse mène où elle dit, sans écran devant ; le guide reste à une touche */
  async liens(t) {
    const F = "?feuille=" + encodeURIComponent(SCRIPT);
    for (const [nom, adresse, ok, m] of [
      ["une classe", "#troisieme", (p) => p.locator("#mix").isVisible()],
      ["une fiche", "#fiche-r8", async (p) => (await p.locator("#p-r8 .buy .pn").isVisible()) && (await p.locator("#p-r8").boundingBox()).y < 700],
      ["une fiche, ancienne forme", "#p-c4", (p) => p.locator("#p-c4 .buy .pn").isVisible()],
      ["un encadrement", "#fiche-d2", (p) => p.locator("#p-enc").isVisible()],
      ["un chapitre de la carte", "#carte-r8", async (p) => /Thalès/.test(await p.innerText("#kd"))],
      ["un exemple corrigé", "#exemple-r8-12", async (p) => /Thalès/.test(await p.innerText("#h1")) && (await p.locator(".exv .sol").isVisible())],
      ["un problème corrigé", "#exemple-pb4-4-7", (p) => p.locator(".exv .phr").isVisible()],
      ["une feuille et son corrigé", "#feuille-b2-17", async (p) => /Brevet blanc/.test(await p.innerText("#h1")) && (await p.locator(".fvue .sheet").count()) === 2 && (await p.locator("#fvi").isVisible())],
      ["le brevet", "#brevet", (p) => p.locator("#r-ann").isVisible()],
      ["les questions flash", "#flash", (p) => p.locator("#flgo").isVisible()],
      ["un professeur", F + "#entrainement", (p) => p.locator("#askok").isVisible()],
      ["un professeur, sans #", F, (p) => p.locator("#askok").isVisible()],
      ["un professeur, déjà accepté, sans #", F, (p) => p.locator("#tin").isVisible(), { ...deja("eleve"), "fiches-feuille": SCRIPT, "fiches-feuille-ok": SCRIPT }],
    ])
      for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
        const o = await go(vp, m, adresse), p = o.page;
        await p.waitForTimeout(250);
        const direct = !(await guide(p)) && (await ok(p)), b = await p.locator("#skip").isVisible();
        await p.click("#skip");
        await p.waitForSelector("#gh");
        t(`lien vers ${nom} (${vp.width}) : page demandée, guide à une touche`, direct && b && (await guide(p)) && !o.errs.length);
        await o.close();
      }
    const o = await go(null, deja("parent"), "#nimporte"), p = o.page;
    t("adresse inconnue : l'accueil", await guide(p));
    await p.goto(o.url + "#constructor");
    await p.reload();
    t("adresse piégée : l'accueil aussi", (await guide(p)) && !o.errs.length);
    await o.close();
    const q = await L.ouvrir({ viewport: { width: 390, height: 844 } });
    await q.page.goto(q.url + F);
    t("lien prof : bouton de réponse dans l'écran", (await q.page.locator("#askok").boundingBox()).y < 760);
    await q.close();
  },
  /* « Autre chose » : chaque entrée du plan mène à une page qui existe */
  async tout(t) {
    const o = await go(null, deja("parent")), p = o.page;
    await v(p, "tout");
    await p.waitForSelector("[data-plan]");
    const n = await p.locator("[data-plan]").count();
    let bons = 0;
    for (let i = 0; i < n; i++) {
      await p.goto(o.url + "?i=" + i + "#tout");
      const b = p.locator("[data-plan]").nth(i), nom = await b.innerText();
      await b.click();
      await p.waitForTimeout(160);
      const ou = await p.evaluate(() => [location.hash, document.querySelector(document.getElementById("guide").hidden ? "#h1" : "#gh").textContent, document.querySelector("#tin #qb,#tin #tans") ? "exercice" : ""]);
      if (ou[0] !== "#tout" && ou[1]) bons++;
      else t("entrée sans page : " + nom, false);
    }
    t(`plan du site : ${bons} entrées sur ${n} mènent quelque part`, bons === n && n >= 18);
    const plan = await p.evaluate(() => { location.hash = "#tout"; return new Promise((f) => setTimeout(() => f(document.getElementById("catalog").innerText), 120)); });
    t("cours, annales, brevets blancs, flash, suivi : tout y est", ["Cours", "Annales", "Brevets blancs", "Questions flash", "Suivre mes élèves", "Tables", "Carte", "Tests A et B"].every((k) => plan.includes(k)));
    t("et quelqu'un à qui écrire", /Il manque quelque chose/.test(plan));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* la visite guidée a disparu, avec tout ce qui y menait */
  async plusdevisite(t) {
    const code = require("fs").readFileSync(require("path").join(L.RACINE, "index.html"), "utf8");
    t("plus rien dans le code", !/visite guidée|data-guide|startTour|id="tour"|id="promo"/i.test(code));
    const o = await go({ width: 390, height: 844 }), p = o.page;
    for (const h of ["", "#fiches", "#troisieme", "#entrainement", "#aide", "#tout"]) {
      await p.goto(o.url + "?v=" + h.length + h);
      const s = await p.evaluate(() => document.body.innerText);
      t(`page « ${h || "accueil"} » : aucune invitation à une visite`, !/visite (guidée|d'une minute)|première visite|découvrir le site/i.test(s));
    }
    await o.close();
  },
  async clavier(t) {
    const o = await go(), p = o.page;
    const press = async (...K) => {
      for (const k of K) await p.keyboard.press(k);
    };
    const actif = () => p.evaluate(() => (document.activeElement.dataset.v || document.activeElement.id || document.activeElement.tagName));
    await p.focus('[data-v="parent"]');
    await press("Enter");
    t("focus sur la question", (await actif()) === "gh");
    await press("Tab");
    t("puis sur le premier choix", (await actif()) === "ecran");
    await press("Tab", "Tab", "Enter", "Tab", "Tab", "Tab", "Tab", "Enter");
    t("au clavier seul : une feuille de 3e", /Votre feuille/.test(await titre(p)) && /Troisième/.test(await p.innerText(".pap:not(.bk)")));
    await press("/");
    t("« / » : chercher tout de suite", (await actif()) === "q");
    await p.keyboard.type("pythagore");
    await p.waitForSelector(".hit");
    t("chercher un chapitre depuis l'accueil", /Pythagore/.test(await p.innerText(".hit")));
    await press("Escape");
    t("Échap referme la recherche", !(await p.locator("#sres").isVisible()));
    const w = [];
    for (const width of [320, 360, 768, 1024, 1440])
      for (const role of ["eleve", "parent", "prof"]) {
        const a = await go({ width, height: 700 });
        for (const k of [null, role, role === "prof" ? "classe" : "chap", "r8"]) {
          if (k) await v(a.page, k);
          w.push(await a.page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
        }
        await a.close();
      }
    t("aucun débordement de 320 à 1440", w.length === 60 && w.every((x) => x <= 0));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* tout tient sur un écran : on ne fait pas défiler pour voir les choix */
  async ecran(t) {
    for (const [w, h] of [[390, 844], [360, 740], [375, 667], [1280, 800], [1366, 768]])
      for (const role of ["eleve", "parent", "prof"]) {
        const o = await go({ width: w, height: h }, deja(role, "quatrieme", { der: "r8" })), p = o.page;
        await p.click("#chanx");
        const b = await p.locator("#guide .gch button").last().boundingBox(), n = await p.locator("#guide .gch button").count();
        t(`${role} ${w} × ${h} : ${n} choix, tous visibles`, n <= 7 && b.y + b.height <= h);
        await o.close();
      }
  },
  async chantier(t) {
    const relie = /const AVIS=(\{[^}]*\})/.exec(require("fs").readFileSync(require("path").join(L.RACINE, "index.html"), "utf8"))[1];
    t("formulaire du site : bien écrit, ou aucun", /^\{f:"",q:""\}$|^\{f:"1FAIpQL[\w-]{40,}",q:"\d+"\}$/.test(relie));
    /* formulaire Google relié : « Donner mon avis » ouvre la case, sans quitter le site */
    const a = await go({ width: 390, height: 844 }, {}, "", { avis: true }), q = a.page;
    t("formulaire relié : le bandeau se voit, sans lien vers GitHub", (await q.locator("#chan").isVisible()) && /en chantier/.test(await q.innerText("#chan")) && !(await q.locator("#chan a").count()));
    t("il tient sur une ligne", (await q.locator("#chan").boundingBox()).height < 50);
    await q.click("#chan [data-avis]");
    t("… et il ouvre la case où écrire", (await q.locator("#avd #avm").isVisible()) && !a.errs.length);
    await a.close();
    /* sans formulaire : le lien vers GitHub */
    const o = await go({ width: 390, height: 844 }, {}, "", { avis: false }), p = o.page;
    t("première visite : le bandeau « en chantier » se voit", (await p.locator("#chan").isVisible()) && /en chantier/.test(await p.innerText("#chan")) && /issues\/new/.test(await p.getAttribute("#chan a", "href")));
    t("il tient sur une ligne", (await p.locator("#chan").boundingBox()).height < 50);
    await p.goto(o.url + "?z=1#brevet");
    await p.click(".foot [data-aide]");
    await p.waitForTimeout(200);
    t("« Le projet » s'ouvre, et dit le but", (await p.locator("#a-projet .go2").isVisible()) && /brique par brique/.test(await p.innerText("#a-projet")));
    await p.click("#chanx");
    await p.reload();
    t("fermé, il ne revient pas ; le lien reste en bas de page", !(await p.locator("#chan").isVisible()) && /Donner mon avis/.test(await p.innerText(".foot")));
    await p.evaluate(() => localStorage.removeItem("fiches-chantier"));
    await p.goto(o.url + "?z=2#entrainement");
    await p.click("#tstart");
    t("absent pendant le test", !(await p.locator("#chan").isVisible()));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
};

L.lance(T, "l'accueil et son guide");
