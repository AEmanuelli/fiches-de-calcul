/* L'accueil : à quoi sert le site, puis une seule question, jusqu'à la bonne page ou la bonne feuille.
   Première visite, retour, liens directs, clavier, appareils qui gardaient un ancien rôle, carte et programme.
   Demande poppler (pdftotext, pdfinfo). */
const L = require("./outils.js"),
  { execSync: x } = require("child_process"),
  fs = require("fs"),
  path = require("path");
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
const deja = (cls, plus = {}) => ({ "fiches-accueil": { vu: 1, ...(cls ? { cls } : {}), ...plus } });
const dl = async (p, f) => {
  const [d] = await Promise.all([p.waitForEvent("download"), p.click('[data-g="print"]')]);
  await d.saveAs(f);
  await p.waitForSelector(".gok");
};
const v = (p, ...A) => A.reduce((a, k) => a.then(() => p.click(`#guide [data-v="${k}"]`)), Promise.resolve());
const titre = (p) => p.innerText("#gh");
const guide = (p) => p.locator("#guide").isVisible();
/* ce que le site propose derrière « Autre chose » */
const autre = async (p, nom) => {
  await v(p, "tout");
  await p.waitForSelector("[data-plan]");
  await p.locator("[data-plan]", { hasText: nom }).first().click();
  await p.waitForFunction(() => location.hash !== "#tout");
  await p.waitForTimeout(120);
};
const SCRIPT = "https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec";
const SIX = ["point", "jour", "chap", "feuille", "prep", "flash"];

const T = {
  /* le premier écran : le pitch, puis une question, sans jamais demander qui est là */
  async premier(t) {
    for (const [w, h] of [[390, 844], [360, 640], [320, 568], [1280, 800]]) {
      const o = await go({ width: w, height: h }), p = o.page;
      const bas = await p.evaluate(() => [".pit", ".gq"].map((s) => document.querySelector("#guide " + s).getBoundingClientRect().bottom));
      t(`${w} × ${h} : pitch et question visibles sans défiler (${bas.map(Math.round)})`, bas.every((y) => y > 0 && y < h) && !o.errs.length);
      await o.close();
    }
    const o = await go(), p = o.page, g = (await p.innerText("#guide")).replace(/\s+/g, " ");
    t("le pitch choisi, mot pour mot", g.includes("2 + 2 ? La réponse est venue toute seule : c'est un réflexe. Ici, tu entraînes les autres : fractions, équations, Pythagore. Chaque erreur est expliquée, pas à pas. À ton rythme, en plus des cours."));
    t("une seule question", (g.match(/\?/g) || []).length === 2 && /Qu'est-ce qui t'aiderait \?/.test(g)); /* 2 + 2 ?, puis la question */
    t("six besoins au même niveau, et « Autre chose »", (await p.$$eval("#guide .gch button", (B) => B.map((b) => b.dataset.v))).join() === SIX.join() && (await p.locator('#guide [data-v="tout"]').isVisible()) && !(await p.locator("#guide .fort").count()));
    t("personne n'est trié : ni élève, ni parent, ni enseignant", !/élève|parent|enseignant|professeur/i.test(g));
    t("tutoiement, sans aucun « vous »", /t'aiderait/.test(g) && !/\b(vous|votre|vos)\b/i.test(g));
    t("la classe n'est pas demandée", !/6e|5e|4e|3e|classe \?/.test(g));
    t("on peut passer ou chercher tout de suite, sans menu", (await p.locator("#skip").isVisible()) && (await p.locator("#q").isVisible()) && !(await p.locator("#nav").isVisible()));
    await p.click('#guide a[href="#pourquoi"]');
    await p.waitForSelector(".pq");
    t("« Comment on avance ici » : à un clic", /Comment on avance ici/.test(await p.innerText("#h1")) && (await p.locator(".pq").isVisible()));
    await p.goBack();
    await p.waitForSelector("#guide .pit");
    t("et retour au même écran", /2 \+ 2/.test(await titre(p)));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* combien de choix avant que l'activité soit à l'écran : 2 au plus, 3 si une classe ou un chapitre est nécessaire */
  async choix(t) {
    const C = [
      ["Savoir où j'en suis", ["point"], "#tans", 1],
      ["M'entraîner chaque jour", ["jour", "troisieme"], "#qb", 2],
      ["M'entraîner chaque jour, sans savoir la classe", ["jour", "@nsp"], "#tans", 2],
      ["Reprendre un chapitre qui coince", ["chap", "r5"], "#qb", 2],
      ["Reprendre les tables", ["chap", "x7"], "#qb", 2],
      ["Reprendre un chapitre, sans savoir lequel", ["chap", "@nsp"], "#tans", 2],
      ["Imprimer une feuille", ["feuille", "quatrieme"], ".pap .dq", 3],
      ["Imprimer un seul chapitre", ["feuille", "@unchap", "r8"], ".pap .ops", 3],
      ["Préparer un contrôle", ["prep", "l1"], "#qb", 2],
      ["Préparer le brevet", ["prep", "@blanc"], ".pap .docs", 2],
      ["Lire les annales", ["prep", "@ann"], "#r-ann a.add", 2],
      ["Projeter des questions", ["flash", "#flgo"], "#proj .pjq", 2],
    ];
    await Promise.all([{ width: 390, height: 844 }, { width: 1280, height: 800 }].map(async (vp) => {
      for (const [nom, E, fin, max] of C) {
        const o = await go(vp), p = o.page;
        for (const e of E) await p.click(e[0] === "@" ? `#guide [data-g="${e.slice(1)}"]` : e[0] === "#" ? e : `#guide [data-v="${e}"]`);
        const la = await p.waitForSelector(fin, { state: "visible" }).then(() => true, () => false);
        t(`${nom} (${vp.width}) : ${E.length} choix`, la && E.length <= max && !o.errs.length);
        /* le bouton Retour ramène à la première question */
        if (/^#proj/.test(fin)) await p.keyboard.press("Escape");
        for (const e of E) if (e !== "#flgo") await p.goBack();
        await p.waitForTimeout(80);
        t(`${nom} (${vp.width}) : retour au départ`, (await guide(p)) && (await p.locator('#guide [data-v="point"]').isVisible()));
        await o.close();
      }
    }));
  },
  async feuille(t) {
    const o = await go(), p = o.page;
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
    const ok = await p.innerText(".gok");
    t("l'essentiel est dit : recto-verso, sans regarder le dos, dans 3 jours", /Recto-verso, bord long/.test(ok) && /sans regarder le dos/.test(ok) && /dans 3 jours/.test(ok) && !/\bvo(us|s|tre)\b/i.test(ok));
    /* au retour : plus de pitch, une seule question, la classe est gardée */
    await p.goto(o.url + "?z=1");
    t("visite suivante : une seule question, sans le pitch", (await guide(p)) && /aujourd'hui/.test(await titre(p)) && !(await p.locator(".pit").count()) && (await p.locator("#nav").isVisible()));
    await v(p, "feuille");
    t("un seul choix, et la feuille de 3e est là", /Ta feuille/.test(await titre(p)) && /Troisième/.test(await p.innerText(".pap:not(.bk)")) && (await p.inputValue('[data-gs="cls"]')) === "troisieme");
    t("sans durée annoncée", !/minute/.test(await p.innerText("#guide .q")));
    await p.selectOption('[data-gs="cls"]', "cinquieme");
    t("classe changée d'un geste, la feuille suit", /Cinquième/.test(await p.innerText(".pap:not(.bk)")));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  async mois(t) {
    const o = await go(), p = o.page;
    await v(p, "feuille", "quatrieme");
    await p.click('[data-g="mois"]');
    await p.click("#guide summary");
    await p.uncheck('[data-gch="r5"]');
    await p.click(".gflip");
    t("dos visible", /Corrigé/.test(await p.innerText(".pap:not(.bk)")));
    await dl(p, L.tmp("t2.pdf"));
    t("8 séances : 16 pages, sans Pythagore", pg(L.tmp("t2.pdf")) === 16 && !/Pythagore/.test(txt(L.tmp("t2.pdf"))));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
    const a = await go();
    await autre(a.page, "Un mois de feuilles");
    t("un mois de feuilles, aussi depuis « Autre chose »", /classe/.test(await titre(a.page)));
    await v(a.page, "sixieme");
    t("8 feuilles de 6e", /Tes 8 feuilles/.test(await titre(a.page)) && /Sixième/.test(await a.page.innerText(".pap:not(.bk)")) && !a.errs.length);
    await a.close();
  },
  async ecran(t) {
    const o = await go(), p = o.page;
    await v(p, "point");
    await p.waitForSelector("#tform");
    t("un choix, et la première question est là, sans demander la classe", p.url().endsWith("#entrainement") && /question 1/.test(await p.innerText("#tin")) && !/Sixième|Troisième|classe/i.test(await p.innerText("#tin")));
    t("le test commence sans juger : ne pas savoir est normal", /d'abord où tu en es/.test(await p.innerText("#tin")) && /Ne pas savoir est normal/.test(await p.innerText("#tin")));
    t("pendant le test, le menu s'efface", !(await p.locator("#nav").isVisible()) && !(await p.locator("#skip").isVisible()));
    await p.click("#tskip");
    await p.click("#tform .go2");
    await p.click("#tquit");
    await p.click('#nav a[href="#"]');
    await p.waitForSelector("#gh");
    const un = p.locator("#guide .gch button").first();
    t("accueil : reprendre le test, en premier, et pas deux fois", /Reprendre mon test\s+1 question déjà faite/.test(await un.innerText()) && !(await p.locator('#guide [data-v="point"]').count()));
    await un.click();
    await p.waitForSelector("#tans");
    t("un seul choix, et on est à la question 2", /question 2/.test(await p.innerText("#tin")));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
    /* un chapitre précis : la leçon commence tout de suite, avec ce qu'il faut savoir avant et la version papier */
    const c = await go(), q = c.page;
    await v(q, "chap", "r5");
    await q.waitForSelector("#qb");
    t("la leçon de Pythagore commence", (await q.evaluate(() => __T("TS").les.code)) === "r5");
    t("à savoir avant, avant et après, papier : tout est sous l'exemple", /À savoir avant\s: Carrés et cubes, Aires et volumes/.test(await q.innerText(".av")) && (await q.locator('.av a[href="#carte-r5"]').isVisible()) && (await q.locator('.av [data-print="r5"]').isVisible()));
    await q.locator('.av [data-les="c5"]').click();
    t("une touche, et on est sur la base qui manque", (await q.evaluate(() => __T("TS").les.code)) === "c5");
    t("0 erreur " + c.errs, !c.errs.length);
    await c.close();
    /* chaque jour : la classe une seule fois, puis un seul choix */
    const j = await go(), r = j.page;
    await v(r, "jour", "cinquieme");
    await r.waitForSelector("#qb");
    t("chaque jour : la première leçon est de 5e", await r.evaluate(() => { const u = __T("me")(); return u.cls === "cinquieme" && !u.nc && __T("TRAIN").cinquieme.th.some((x) => x[0] === __T("TS").les.qs[0][2]); }));
    await r.click("#tform .go2");
    await r.click("#tquit");
    await r.goto(j.url + "?z=1");
    t("le lendemain : reprendre la séance, en premier", /Reprendre ma séance/.test(await r.locator("#guide .gch button").first().innerText()) && !(await r.locator('#guide [data-v="jour"]').count()));
    t("0 erreur " + j.errs, !j.errs.length);
    await j.close();
  },
  /* pratique en classe : une fiche par élève, tests, suivi, projection */
  async classe(t) {
    const o = await go(), p = o.page;
    await autre(p, "Une fiche par élève");
    await v(p, "r8");
    await dl(p, L.tmp("t3.pdf"));
    t("30 fiches : 30 pages", pg(L.tmp("t3.pdf")) === 30);
    await p.click('[data-g="fin"]');
    const un = p.locator("#guide .gch button").first();
    t("au retour, le dernier chapitre en premier", /Thalès/.test(await un.innerText()));
    await un.click();
    await p.selectOption('[data-gs="nb"]', "26");
    t("le nombre se lit dans la phrase", /26 fiches, toutes différentes/.test(await p.innerText("#guide .q")));
    await dl(p, L.tmp("t3b.pdf"));
    t("26 élèves : 26 pages", pg(L.tmp("t3b.pdf")) === 26);
    await p.goto(o.url + "?z=1");
    await p.locator("#guide .gch button").first().click();
    t("le nombre d'élèves est retenu, le mode d'emploi ne revient pas", (await p.inputValue('[data-gs="nb"]')) === "26" && !(await p.locator(".gok").count()));
    await p.click('[data-g="ajout"]');
    await v(p, "r5");
    t("plusieurs chapitres dans la même feuille, sans quitter la liste", /52 fiches/.test(await p.innerText("#fbar")));
    await p.goto(o.url + "?z=2");
    await v(p, "prep");
    await p.click('[data-g="feuille"]');
    await v(p, "quatrieme");
    t("un contrôle sur plusieurs chapitres : une feuille mélangée, en 4e", /Séance mélangée · Quatrième/.test(await p.innerText(".pap:not(.bk)")));
    await o.close();
    const a = await go();
    await autre(a.page, "Tests A et B");
    await v(a.page, "seconde");
    await dl(a.page, L.tmp("t4.pdf"));
    t("test A de 2nde", /Test A/.test(txt(L.tmp("t4.pdf"))));
    await a.page.goto(a.url + "?z=1");
    await autre(a.page, "Tests A et B");
    t("le jour même : encore le test A", /Test A/.test(await titre(a.page)));
    await a.page.evaluate(() => { const H = JSON.parse(localStorage.getItem("fiches-historique")), d = new Date(Date.now() - 28 * 864e5); H.tA2.last = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); localStorage.setItem("fiches-historique", JSON.stringify(H)); });
    await a.page.goto(a.url + "?z=2");
    await autre(a.page, "Tests A et B");
    t("quatre semaines après : le test B", /Test B/.test(await titre(a.page)));
    await a.page.click('[data-g="ab"]');
    t("le test A reste à une touche", /Test A/.test(await titre(a.page)) && /Test A/.test(await a.page.innerText(".pap:not(.bk)")));
    await a.close();
    const b = await go();
    await autre(b.page, "Suivre mes élèves");
    await b.page.waitForSelector("#turl");
    t("suivi : la page pour relier sa feuille", b.page.url().endsWith("#suivi") && (await b.page.locator("#cgas").isVisible()));
    await b.close();
    const f = await go(null, deja("quatrieme"));
    await v(f.page, "flash");
    await f.page.waitForSelector("#flgo");
    t("questions flash, dans sa classe", (await f.page.getAttribute('[data-fcl="quatrieme"]', "aria-pressed")) === "true");
    await f.close();
    const g = await go(null, deja("troisieme", { der: "r5" }));
    await v(g.page, "der");
    await g.page.click('[data-g="proj"]');
    await g.page.waitForSelector("#flgo");
    t("projeter ce chapitre : lui seul est coché", (await g.page.$$eval("[data-fch]:checked", (L) => L.map((x) => x.dataset.fch))).join() === "r5");
    t("0 erreur " + [o, a, b, f, g].flatMap((z) => z.errs), ![o, a, b, f, g].some((z) => z.errs.length));
    await g.close();
  },
  /* brevet blanc : trois difficultés, et la feuille montrée est celle du PDF */
  async brevet(t) {
    const o = await go({ width: 390, height: 844 }), p = o.page;
    await v(p, "prep");
    await p.click('[data-g="blanc"]');
    t("un brevet blanc, difficulté du jour J", /brevet blanc/i.test(await titre(p)) && (await p.inputValue('[data-gs="bn"]')) === "2");
    await p.selectOption('[data-gs="bn"]', "1");
    const n = (await p.innerText(".pap:not(.bk)")).match(/sujet n° (\d+)/)[1];
    await dl(p, L.tmp("tb.pdf"));
    const A = txt(L.tmp("tb.pdf"));
    t("le sujet montré est le sujet imprimé, avec son corrigé", new RegExp("Niveau 1.*sujet n° " + n).test(A) && /Corrigé/.test(A) && !o.errs.length);
    await o.close();
  },
  /* tables, encadrements, divisions : sous la 6e, à l'unité ou pour toute une classe */
  async avant(t) {
    for (const r of ["un", "classe"])
      for (const c of ["x7", "e1", "q10"]) {
        const o = await go(), p = o.page;
        if (r === "un") {
          await v(p, "feuille");
          await p.click('[data-g="unchap"]');
        } else await autre(p, "Une fiche par élève");
        await v(p, c);
        await dl(p, L.tmp(`ta-${r}${c}.pdf`));
        t(`bases, ${r} ${c} : ${pg(L.tmp(`ta-${r}${c}.pdf`))} p.`, pg(L.tmp(`ta-${r}${c}.pdf`)) === (r === "classe" ? 30 : 2) && !o.errs.length);
        await o.close();
      }
    const o = await go(), p = o.page;
    await v(p, "chap", "q10");
    t("un chapitre sans version à l'écran : sa feuille, tout de suite", /division|quotient/i.test(await titre(p)) && (await p.locator('[data-g="print"]').isVisible()) && !(await p.locator('[data-g="ecran"]').count()));
    await o.close();
  },
  async retour(t) {
    const o = await go(), p = o.page;
    await v(p, "feuille");
    await p.click('[data-g="unchap"]');
    await v(p, "r8");
    t("la fiche demandée", /Thalès/.test(await titre(p)));
    await p.goBack();
    t("retour : choix du chapitre", /Quel chapitre/.test(await titre(p)));
    await p.goBack();
    t("retour : quelle feuille", /Quelle feuille/.test(await titre(p)));
    await p.goBack();
    t("retour : la première question", (await p.locator("#guide .gch button").count()) === 6 && /2 \+ 2/.test(await titre(p)));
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
    t("retour depuis une autre page : on retrouve l'étape", /Quel chapitre ajouter/.test(await titre(p)));
    await p.goto(o.url + "?z=1");
    t("la question s'ouvre à chaque arrivée", (await guide(p)) && /aujourd'hui/.test(await titre(p)));
    /* un aller-retour par le programme : la carte d'un chapitre, puis retour à la fiche */
    await v(p, "feuille");
    if (await p.locator('[data-v="troisieme"]').count()) await v(p, "troisieme");
    await p.click('[data-g="unchap"]');
    await v(p, "r8");
    await p.click('#guide a[href="#carte-r8"]');
    await p.waitForSelector("#kd h3");
    await p.goBack();
    t("carte du chapitre, puis retour à la fiche", /Thalès/.test(await titre(p)));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* un visiteur d'avant : son appareil garde un rôle, une étape ou un historique qui n'existent plus */
  async ancien(t) {
    for (const role of ["eleve", "parent", "prof", "nimporte", 3, null])
      for (const plus of [{}, { cls: "quatrieme" }, { cls: "quatrieme", der: "r8" }, { nb: 24, der: "r8", cls: "constructor" }]) {
        const o = await go({ width: 390, height: 844 }, { "fiches-accueil": { vu: 1, role, ...plus } }), p = o.page;
        const nom = `ancien rôle ${role}, ${JSON.stringify(plus)}`;
        const mem = await p.evaluate(() => JSON.parse(localStorage.getItem("fiches-accueil")));
        const g = await p.innerText("#guide");
        t(`${nom} : la question, sans rôle ni « vous »`, /aujourd'hui/.test(await titre(p)) && !("role" in mem) && !/\b(vous|votre|vos)\b|élève|parent|enseignant/i.test(g) && (await p.locator("#guide .gch button").count()) === (plus.der ? 7 : 6));
        if (plus.der) {
          await v(p, "der");
          const nb = await p.inputValue('[data-gs="nb"]');
          t(`${nom} : sa dernière fiche, en ${nb} exemplaires`, /Thalès/.test(await titre(p)) && nb === String(plus.nb || (role === "prof" ? 30 : 2)));
        } else {
          await v(p, "feuille");
          t(`${nom} : sa classe est gardée`, plus.cls ? /Quatrième/.test(await p.innerText(".pap:not(.bk)")) : /Quelle feuille/.test(await titre(p)));
        }
        t(`${nom} : 0 erreur ${o.errs}`, !o.errs.length);
        await o.close();
      }
    /* l'historique du navigateur aussi peut venir d'avant */
    for (const etat of [{ g: "qui" }, { g: "besoin" }, { g: "niveau", s: { need: "mois", chap: "" } }, { g: "pret", s: { need: "classe", chap: "r8" } }, { g: "pret", s: { need: "chap", chap: "disparu" } }, { g: "pret", s: { need: "feuille", chap: "" } }]) {
      const o = await go(null, { "fiches-accueil": { vu: 1, role: "prof" } }), p = o.page;
      await p.evaluate((e) => history.replaceState(e, ""), etat);
      await p.reload();
      t(`ancienne étape ${JSON.stringify(etat)} : ${(await titre(p)).slice(0, 30)}`, (await guide(p)) && !/undefined|NaN/.test(await p.innerText("#guide")) && (etat.g === "pret" && etat.s.chap === "r8" ? /Thalès/ : /aujourd'hui/).test(await titre(p)) && !o.errs.length);
      await o.close();
    }
    /* mémoire abîmée */
    for (const m of ["null", "[]", "3", "\"eleve\"", "{", "{\"vu\":1,\"role\":{}}"]) {
      const o = await go(null, { "fiches-accueil": m });
      t(`mémoire abîmée ${m} : l'accueil s'ouvre`, (await guide(o.page)) && (await o.page.locator("#guide .gch button").count()) === 6 && !o.errs.length);
      await o.close();
    }
  },
  /* chaque adresse mène où elle dit, sans écran devant ; la question reste à une touche */
  async liens(t) {
    const F = "?feuille=" + encodeURIComponent(SCRIPT);
    const D = [
      ["une classe", "#troisieme", (p) => p.locator("#mix").isVisible()],
      ["une fiche", "#fiche-r8", async (p) => (await p.locator("#p-r8 .buy .pn").isVisible()) && (await p.locator("#p-r8").boundingBox()).y < 700],
      ["une fiche, ancienne forme", "#p-c4", (p) => p.locator("#p-c4 .buy .pn").isVisible()],
      ["un encadrement", "#fiche-d2", (p) => p.locator("#p-enc").isVisible()],
      ["un chapitre de la carte", "#carte-r8", async (p) => /Thalès/.test(await p.innerText("#kd")) && (await p.locator('#kg [data-kn="r8"]').isVisible())],
      ["comment on avance ici", "#pourquoi", (p) => p.locator(".pq").isVisible()],
      ["un exemple corrigé", "#exemple-r8-12", async (p) => /Thalès/.test(await p.innerText("#h1")) && (await p.locator(".exv .sol").isVisible())],
      ["un problème corrigé", "#exemple-pb4-4-7", (p) => p.locator(".exv .phr").isVisible()],
      ["une feuille et son corrigé", "#feuille-b2-17", async (p) => /Brevet blanc/.test(await p.innerText("#h1")) && (await p.locator(".fvue .sheet").count()) === 2 && (await p.locator("#fvi").isVisible())],
      ["le brevet", "#brevet", (p) => p.locator("#r-ann").isVisible()],
      ["les questions flash", "#flash", (p) => p.locator("#flgo").isVisible()],
      ["un professeur", F + "#entrainement", (p) => p.locator("#askok").isVisible()],
      ["un professeur, sans #", F, (p) => p.locator("#askok").isVisible()],
      ["un professeur, déjà accepté, sans #", F, (p) => p.locator("#tin").isVisible(), { "fiches-accueil": { vu: 1, role: "eleve" }, "fiches-feuille": SCRIPT, "fiches-feuille-ok": SCRIPT }],
    ];
    await Promise.all([{ width: 390, height: 844 }, { width: 1280, height: 800 }].map(async (vp) => {
      for (const [nom, adresse, ok, m] of D) {
        const o = await go(vp, m, adresse), p = o.page;
        await p.waitForTimeout(250);
        const direct = !(await guide(p)) && (await ok(p)), b = await p.locator("#skip").isVisible();
        await p.click("#skip");
        await p.waitForSelector("#gh");
        t(`lien vers ${nom} (${vp.width}) : page demandée, question à une touche`, direct && b && (await guide(p)) && !o.errs.length);
        await o.close();
      }
    }));
    const o = await go(null, deja(), "#nimporte"), p = o.page;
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
  /* « Autre chose » : chaque entrée du plan mène à une page qui existe, et rien n'est devenu introuvable */
  async tout(t) {
    const o = await go(null, deja()), p = o.page;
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
    t(`plan du site : ${bons} entrées sur ${n} mènent quelque part`, bons === n && n >= 19);
    const plan = await p.evaluate(() => { location.hash = "#tout"; return new Promise((f) => setTimeout(() => f(document.getElementById("catalog").innerText), 120)); });
    t("cours, annales, brevets blancs, flash, suivi : tout y est", ["Cours", "Annales", "Brevets blancs", "Questions flash", "Suivre mes élèves", "Tables", "Carte", "Tests A et B", "Un mois de feuilles", "Une fiche par élève", "Comment on avance ici", "Programme de l'année"].every((k) => plan.includes(k)));
    t("et quelqu'un à qui écrire", /Il manque quelque chose/.test(plan));
    /* « Par où commencer » suit les six mêmes besoins, et chaque lien y mène */
    for (const k of [...SIX, "tout"]) {
      const a = await go(null, {}, "#aide");
      await a.page.click(k === "tout" ? '#a-debut [data-plan="tout"]' : `#a-debut [data-x="${k}"]`);
      await a.page.waitForTimeout(200);
      const ou = await a.page.evaluate(() => (document.getElementById("guide").hidden ? location.hash + (document.querySelector("#tans,#qb,#flgo,[data-plan]") ? " ok" : "") : document.getElementById("gh").textContent));
      t(`mode d'emploi, « ${k} » : ${ou}`, { point: /entrainement ok/, jour: /quelle classe/, chap: /Quel chapitre/, feuille: /Quelle feuille/, prep: /prépares/, flash: /flash ok/, tout: /tout ok/ }[k].test(ou) && !a.errs.length);
      await a.close();
    }
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* la carte : avant, après, et la phrase exacte du programme en vigueur, pour chacun des 60 chapitres */
  async carte(t) {
    const code = fs.readFileSync(path.join(L.RACINE, "js", "attendus.js"), "utf8"), w = {};
    new Function("window", code)(w);
    const A = w.Attendus;
    for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
      const o = await go(vp, {}, "#carte"), p = o.page;
      const C = await p.evaluate(() => Object.keys(__T("POS")));
      const bon = await p.evaluate((C) => {
        const T = __T, PRE = T("PRE"), CN = T("CN"), POS = T("POS"), { notions: N, aide: H } = window.Programme, av = (x) => (N[x] ? N[x].av : [...(PRE[x] || []), ...(H[x] || [])]), aval = (c) => [...Object.keys(POS), ...Object.keys(N)].filter((x) => av(x).includes(c)), out = [];
        for (const c of C) {
          const b = document.querySelector(`#kg [data-kn="${c}"]`);
          if (!b) { out.push(c + " absent"); continue; }
          b.click();
          const k = document.getElementById("kd"), l = [...k.querySelectorAll(".kl")].map((x) => x.dataset.kn), a = k.querySelector(".att"), h = a && [...a.querySelectorAll("a")];
          if (l.join() !== [...av(c), ...aval(c)].join()) out.push(c + " : avant ou après");
          if (!k.querySelector("h3").textContent.includes(CN[POS[c].ci])) out.push(c + " : classe");
          if (!a || a.open || !/^« .{12,} »$/s.test(a.querySelector("p").textContent.replace(/\u00a0/g, " "))) out.push(c + " : programme");
          if (!h || !h.length || !h.every((x) => /^https:\/\/(www\.education\.gouv\.fr|eduscol\.education\.fr)\/.+#page=\d+$/.test(x.href) && x.rel === "noopener")) out.push(c + " : lien officiel");
          b.click();
        }
        return out;
      }, C);
      t(`carte (${vp.width}) : ${C.length} chapitres, avant, après et programme pour chacun ${bon}`, C.length === 60 && !bon.length && Object.keys(A.ch).length === 60);
      if (vp.width < 760) {
        t("sur téléphone, tout le programme : une classe à la fois", (await p.locator(".ke section:visible").count()) === 1 && (await p.locator("#niv [data-kcl]:visible").count()) === 5);
        await p.click('[data-kto=""]');
        const e = await p.$$eval(".ke section h2", (H) => H.filter((h) => h.offsetParent).map((h) => h.textContent));
        t("les chapitres du site seulement : un immeuble, la 6e en bas", e.join() === "2nde,3e,4e,5e,6e" && !(await p.locator(".kw").count()));
        await p.click('#kg [data-kn="l2"]');
        const on = await p.$$eval("#kg .on", (B) => B.map((b) => b.dataset.kn));
        t("les étages sous une équation de 3e descendent jusqu'aux fractions", ["l1", "r4", "s3", "c4", "a6"].every((c) => on.includes(c)) && on.includes("p2"));
        const b = await p.locator("#kd").boundingBox();
        t("le panneau laisse voir la carte", b.height < 844 * 0.65);
        await p.locator('#kd [data-kn="s3"]').click();
        t("on descend d'un étage d'une touche", /Fractions · 4e/.test(await p.innerText("#kd h3")));
      }
      t(`0 erreur (${vp.width}) ${o.errs}`, !o.errs.length);
      await o.close();
    }
    /* l'élève placé voit ses étages : su, prochain ; aucun mot qui juge */
    const o = await go({ width: 390, height: 844 }, {}, "#entrainement"), p = o.page;
    await p.evaluate(() => { const T = __T; T("nouveau")("MOI"); const u = T("me")(); Object.assign(u, { nc: 0, cls: "troisieme", niv: { nb: 2, fr: 1, pr: 1, do: 1, li: 0, eq: 0, fo: 0, ge: 1 }, sur: {}, nivD: T("today")() }); T("saveP")(); T("TS").pl = { n: 22, ok: 11, t0: 0, log: [], sent: "" }; T("TS").view = "plend"; T("renderTrain")(); });
    const r = await p.innerText("#tin");
    t("un élève de 3e placé en 5e : ce qu'il sait, par où continuer, rien qui juge", /Voici ce que tu sais déjà/.test(r) && /Jusqu'en 5e, d'après le test/.test(r) && !/niveau|faible|lacune|retard|vaux|mauvais|raté|échec|difficulté/i.test(r));
    await p.goto(o.url + "?c=1#carte");
    t("la carte montre ses étages sus et la suite", (await p.locator(".kn.est").count()) > 8 && (await p.locator(".kn.nxt").count()) > 0 && !o.errs.length);
    await o.close();
  },
  /* « Comment on avance ici » : l'exemple est juste, la limite est dans la même phrase, les liens marchent */
  async pourquoi(t) {
    const o = await go({ width: 390, height: 844 }, {}, "#pourquoi"), p = o.page, s = (await p.innerText(".pq")).replace(/\s+/g, " ");
    t("il ne remplace pas les cours", /Ce site ne remplace pas les cours/.test(s));
    t("rien ne dit qu'il faut revenir en arrière : on part de ce qu'on sait, et on choisit", /part de ce que tu sais déjà/.test(s) && /tu avances directement/.test(s) && /toujours toi qui choisis/.test(s) && !/en arrière|en dessous|remonte|reviens|il faut/i.test(s));
    const f = await p.$$eval(".pqe .f", (F) => F.map((x) => [...x.querySelectorAll("span")].map((y) => +y.textContent)));
    const [a, b, c, d] = f.map(([n, m]) => n / m), X = c + d;
    t(`l'équation est juste : x = ${f[2].join("/")} + ${f[3].join("/")}`, f.length === 4 && Math.abs(5 * X - a - (4 * X + b)) < 1e-12);
    t("d'autres matières : une différence de degré", /Révolution française/.test(s) && /Moyen Âge/.test(s) && /langue/.test(s) && /physique/.test(s) && /question de degré/.test(s));
    t("l'observation de l'auteur porte sa limite dans la même phrase", /D'après une « étude » limitée à l'entourage de l'auteur, beaucoup de gens se disent mauvais en maths[^.]*\./.test(s));
    t("aucune promesse", !/tu (vas|pourras|réussiras|progresseras)|garanti|prouvé/i.test(s) && s.split(" ").length < 260);
    await p.click('[data-src="Reprendre une base"]');
    await p.waitForTimeout(250);
    const src = await p.innerText("#s-" + (await p.evaluate(() => __T("SRC").findIndex((x) => x[0] === "Reprendre une base"))));
    t("les études des deux bords, dans les sources", /Siegler/.test(src) && (src.match(/Contre\s:/g) || []).length >= 3);
    await p.goto(o.url + "?z=1#pourquoi");
    await p.click('[data-pq="c4"]');
    await p.waitForSelector("#qb");
    t("entraîner les fractions : la leçon commence", (await p.evaluate(() => __T("TS").les.code)) === "c4");
    await p.goto(o.url + "?z=2#pourquoi");
    await p.click('.pq a[href="#carte-l2"]');
    t("voir tous les étages : la carte", /Équations · 3e/.test(await p.innerText("#kd h3")));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* la visite guidée a disparu, avec tout ce qui y menait ; la question « qui êtes-vous » aussi */
  async plusdevisite(t) {
    const code = fs.readFileSync(path.join(L.RACINE, "index.html"), "utf8");
    t("plus rien dans le code", !/visite guidée|data-guide|startTour|id="tour"|id="promo"/i.test(code) && code.split("AC.role").length === 3 && /if\("role"in AC\)\{if\(AC\.role==="prof"&&!AC\.nb\)AC\.nb=30;delete AC\.role;saveAC\(\)\}/.test(code)); /* le rôle n'est plus lu que pour être oublié */
    const o = await go({ width: 390, height: 844 }), p = o.page;
    for (const h of ["", "#fiches", "#troisieme", "#entrainement", "#aide", "#tout"]) {
      await p.goto(o.url + "?v=" + h.length + h);
      const s = await p.evaluate(() => document.body.innerText);
      t(`page « ${h || "accueil"} » : aucune invitation à une visite`, !/visite (guidée|d'une minute)|première visite|découvrir le site/i.test(s));
    }
    /* « tu » partout ; « vous » seulement dans les parties écrites pour un parent ou pour la classe */
    for (const h of ["", "#fiches", "#troisieme", "#brevet", "#cours", "#carte", "#flash", "#entrainement", "#tout", "#pourquoi", "#sources"]) {
      await p.goto(o.url + "?w=" + h.length + h);
      await p.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      const s = await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll("script,style,.vieux,noscript,.docs,.sl a").forEach((e) => e.remove()); return c.textContent; });
      const m = s.match(/.{0,30}\b(vous|votre|vos)\b.{0,20}/i);
      t(`page « ${h || "accueil"} » : aucun « vous » ${m ? m[0] : ""}`, !m);
    }
    await p.goto(o.url + "?x=1#aide");
    const sec = await p.$$eval(".asec", (S) => S.filter((s) => /\b(vous|votre|vos)\b/i.test(s.textContent)).map((s) => s.id));
    t("mode d'emploi : « vous » seulement pour un parent ou la classe " + sec, sec.join() === "a-par,a-prof,a-feu");
    await o.close();
  },
  async clavier(t) {
    const o = await go(), p = o.page;
    const press = async (...K) => {
      for (const k of K) await p.keyboard.press(k);
    };
    const actif = () => p.evaluate(() => (document.activeElement.dataset.v || document.activeElement.dataset.g || document.activeElement.id || document.activeElement.getAttribute("href") || document.activeElement.tagName));
    await p.focus('[data-v="point"]');
    await press("Tab", "Tab", "Tab");
    t("les choix se suivent à la tabulation", (await actif()) === "feuille");
    await press("Enter");
    t("focus sur la question", (await actif()) === "gh");
    await press("Tab");
    t("puis sur le premier choix", (await actif()) === "sixieme");
    await press("Tab", "Tab", "Tab", "Enter");
    t("au clavier seul : une feuille de 3e", /Ta feuille/.test(await titre(p)) && /Troisième/.test(await p.innerText(".pap:not(.bk)")));
    await press("/");
    t("« / » : chercher tout de suite", (await actif()) === "q");
    await p.keyboard.type("pythagore");
    await p.waitForSelector(".hit");
    t("chercher un chapitre depuis l'accueil", /Pythagore/.test(await p.innerText(".hit")));
    await press("Escape");
    t("Échap referme la recherche", !(await p.locator("#sres").isVisible()));
    await p.fill("#q", "pourquoi");
    await p.waitForSelector(".hit");
    t("« pourquoi » se trouve aussi par la recherche", /Comment on avance ici/.test(await p.innerText("#sres")));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
  },
  /* aucune étape ne déborde, de 320 à 1440 pixels */
  async largeurs(t) {
    const w = [];
    await Promise.all([[320, 1024], [360, 768, 1440]].map(async (W) => {
      for (const width of W)
        for (const E of [["chap"], ["feuille", "@unchap", "r8"], ["feuille", "quatrieme"], ["prep", "@blanc"], ["jour"]]) {
          const a = await go({ width, height: 700 });
          for (const e of [null, ...E]) {
            if (e) await a.page.click(e[0] === "@" ? `#guide [data-g="${e.slice(1)}"]` : `#guide [data-v="${e}"]`);
            w.push(await a.page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
          }
          for (const h of ["#pourquoi", "#carte-l2"]) {
            await a.page.goto(a.url + "?w=" + h.length + h);
            w.push(await a.page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
          }
          await a.close();
        }
    }));
    t(`aucun débordement de 320 à 1440 (${w.length} mesures)`, w.length === 120 && w.every((x) => x <= 0));
  },
  /* au retour, tout tient sur un écran : on ne fait pas défiler pour voir les choix */
  async place(t) {
    for (const [w, h] of [[390, 844], [360, 740], [375, 667], [1280, 800], [1366, 768]]) {
      const o = await go({ width: w, height: h }, { ...deja("quatrieme", { der: "r8" }), "fiches-chantier": "1" }), p = o.page;
      const b = await p.locator("#guide .gch button").last().boundingBox(), n = await p.locator("#guide .gch button").count();
      t(`${w} × ${h} : ${n} choix, tous visibles (${Math.round(b.y + b.height)})`, n === 7 && b.y + b.height <= h);
      await o.close();
    }
  },
  async chantier(t) {
    const relie = /const AVIS=(\{[^}]*\})/.exec(fs.readFileSync(path.join(L.RACINE, "index.html"), "utf8"))[1];
    t("formulaire du site : bien écrit, ou aucun", /^\{f:"",q:""\}$|^\{f:"1FAIpQL[\w-]{40,}",q:"\d+"\}$/.test(relie));
    /* formulaire Google relié : « Donner mon avis » ouvre la case, sans quitter le site */
    const a = await go({ width: 390, height: 844 }, {}, "", { avis: true }), q = a.page;
    t("formulaire relié : le bandeau se voit, sans lien vers GitHub", (await q.locator("#chan").isVisible()) && /en chantier/.test(await q.innerText("#chan")) && !(await q.locator("#chan a").count()));
    t("il tient sur une ligne", (await q.locator("#chan").boundingBox()).height < 50);
    await q.click("#chan [data-avis]");
    t("… et il ouvre la case où écrire", (await q.locator("#avd #avm").isVisible()) && !a.errs.length);
    await a.page.click("#avd [data-avx]");
    await a.page.goto(a.url + "?z=1#brevet");
    await a.page.click(".foot [data-aide]");
    await a.page.waitForTimeout(200);
    t("« Le projet » s'ouvre, et dit le but", (await a.page.locator("#a-projet .go2").isVisible()) && /réflexes en maths, brique par brique/.test(await a.page.innerText("#a-projet")));
    await a.close();
    /* sans formulaire : on n'envoie personne sur GitHub, et aucun bouton ne reste mort */
    const o = await go({ width: 390, height: 844 }, {}, "", { avis: false }), p = o.page;
    t("sans formulaire : le bandeau « en chantier » reste, sans lien ni bouton d'avis", (await p.locator("#chan").isVisible()) && /en chantier/.test(await p.innerText("#chan")) && !(await p.locator("#chan a, [data-avis]").count()));
    for (const h of ["#aide", "#tout", "#brevet"]) {
      await p.goto(o.url + "?z=" + h.length + h);
      t(`sans formulaire, ${h} : aucun avis sur GitHub`, !(await p.locator('a[href*="issues"]').count()) && !/Donner mon avis/.test(await p.innerText("body")));
    }
    t("il tient sur une ligne aussi", (await p.locator("#chan").boundingBox()).height < 50);
    await p.click("#chanx");
    await p.reload();
    t("fermé, il ne revient pas", !(await p.locator("#chan").isVisible()));
    await p.evaluate(() => localStorage.removeItem("fiches-chantier"));
    await p.goto(o.url + "?z=2#entrainement");
    await p.click("#tstart");
    t("absent pendant le test", !(await p.locator("#chan").isVisible()));
    t("0 erreur " + o.errs, !o.errs.length);
    await o.close();
    const f = await go({ width: 390, height: 844 }, { "fiches-chantier": "1" }, "#brevet", { avis: true });
    t("bandeau fermé : le lien reste en bas de page", !(await f.page.locator("#chan").isVisible()) && /Donner mon avis/.test(await f.page.innerText(".foot")) && !f.errs.length);
    await f.close();
  },
};

L.lance(T, "l'accueil et sa question");
