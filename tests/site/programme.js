/* La page « Programme de l'année » et les liens « Voir en images » : ce qui s'entraîne ici, ce qui s'apprend ailleurs, ce qu'il reste. */
const L = require("./outils.js");
const TEL = { width: 390, height: 844 }, CLASSES = ["sixieme", "cinquieme", "quatrieme", "troisieme", "seconde"];
const ouvre = async (h = "", opt = {}) => { const o = await L.ouvrir({ vu: true, viewport: TEL, ...opt }); o.page.setDefaultTimeout(6000); await o.page.goto(o.url + h); return o; };
const fin = async (t, o) => { t("0 erreur " + o.errs, !o.errs.length); await o.close(); };
const larg = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const T = {
  /* chaque classe s'affiche, à toutes les tailles, avec le bon compte */
  async classes(t) {
    const o = await ouvre("#programme"), p = o.page;
    t("sans classe connue, on la demande", /Choisis une classe/.test(await p.innerText("#catalog")) && (await p.locator("#niv a").count()) === 5);
    for (const c of CLASSES) {
      await p.click(`#niv a[href="#programme-${c}"]`); await p.waitForFunction((n) => document.querySelector("#h1").textContent.endsWith(n) && document.querySelector(".pgm"), { sixieme: "6e", cinquieme: "5e", quatrieme: "4e", troisieme: "3e", seconde: "2nde" }[c]);
      const r = await p.evaluate((c) => { const D = Programme.an[c].flatMap((d) => d.l), N = D.filter((x) => !x.pb); return { l: document.querySelectorAll(".nt").length, L: D.length, t: document.querySelector(".pgt").innerText, ici: N.filter((x) => x.c.length).length, n: N.length, cases: document.querySelectorAll(".nt input").length, ext: D.filter((x) => x.id).length, h: document.querySelector("#h1").innerText }; }, c);
      t(`${c} : ${r.L} lignes, ${r.ici} ici sur ${r.n}, ${r.ext} cases`, r.l === r.L && r.cases === r.ext && r.t.replace(/\u00a0/g, " ").includes(`${r.ici} notions sur ${r.n}`) && /^Le programme de (6e|5e|4e|3e|2nde)$/.test(r.h.replace(/\u00a0/g, " ")));
      /* tout ouvrir : rien ne dépasse, et chaque notion dit où aller */
      await p.evaluate(() => document.querySelectorAll(".nt details").forEach((d) => (d.open = true)));
      t(`${c} : chaque notion mène quelque part`, await p.evaluate(() => [...document.querySelectorAll(".nt .pgd")].every((d) => d.querySelector("[data-kles],.vl a,[data-avis]"))));
      t(`${c} : chaque lien s'ouvre à part, sans donner la page d'origine`, await p.evaluate(() => [...document.querySelectorAll(".pgm a[href^=http]")].every((a) => a.target === "_blank" && /noopener/.test(a.rel))));
      for (const w of [320, 390, 768, 1280]) { await p.setViewportSize({ width: w, height: 800 }); t(`${c}, ${w} px : rien ne dépasse`, (await larg(p)) <= 0); }
      await p.setViewportSize(TEL);
    }
    await fin(t, o);
  },
  /* cocher, retrouver, décocher ; filtrer ce qu'il reste ; sans élève puis avec */
  async cocher(t) {
    const o = await ouvre("#programme-quatrieme"), p = o.page, reste = async () => +(await p.innerText("#pgn"));
    const n0 = await reste(); await p.check('[data-nt="4tra"]');
    t("une notion cochée n'est plus à apprendre", (await reste()) === n0 - 1 && (await p.locator(".nt.ok").count()) === 1);
    t("aucun élève créé pour une simple case", await p.evaluate(() => !JSON.parse(localStorage.getItem("fiches-progres") || '{"cur":""}').cur));
    await p.reload(); await p.waitForSelector(".pgm");
    t("la case est retrouvée au retour", await p.isChecked('[data-nt="4tra"]'));
    await p.click('[data-pgr="1"]');
    t("« ce qu'il me reste » cache ce qui est su", !(await p.locator('[data-nt="4tra"]').isVisible()) && (await p.locator('[data-nt="4agr"]').isVisible()) && (await p.evaluate(() => document.activeElement.dataset.pgr)) === "1");
    await p.click('[data-pgr=""]');
    /* un élève commence : il garde ses cases */
    await p.evaluate(() => __T("nouveau")("MOI")); t("l'élève garde ses cases", await p.evaluate(() => __T("me")().nt["4tra"] > 0 && !localStorage.getItem("fiches-notions")));
    await p.uncheck('[data-nt="4tra"]'); await p.check('[data-nt="4agr"]'); await p.reload(); await p.waitForSelector(".pgm");
    t("décocher et cocher se gardent", !(await p.isChecked('[data-nt="4tra"]')) && (await p.isChecked('[data-nt="4agr"]')));
    /* deux appareils : le dernier choix gagne ; ce qui vient de la feuille est contrôlé */
    const f = await p.evaluate(() => { const F = __T("fusion"), b = { cls: "quatrieme", sk: {} }; return [F({ ...b, nt: { "4tra": 100, "4rot": 9 } }, { ...b, nt: { "4tra": -101, "4agr": 5 } }).nt, F({ ...b, nt: { "4tra": -100 } }, { ...b, nt: { "4tra": 100 } }).nt, __T("propre")({ ...b, nt: { "4tra": 7, '"><img src=x>': 3, "4agr": "8", "4vol": 1e9, __proto__: 4 } }).nt, __T("propre")({ ...b, nt: "zut" }).nt]; });
    t("deux appareils : le choix le plus récent " + JSON.stringify(f[0]), f[0]["4tra"] === -101 && f[0]["4agr"] === 5 && !("4rot" in f[0]) && f[1]["4tra"] === 100);
    t("rien d'inconnu n'est repris " + JSON.stringify(f[2]), JSON.stringify(f[2]) === '{"4tra":7}' && f[3] === undefined);
    await fin(t, o);
  },
  /* les notions du site suivent les résultats ; le bouton lance la leçon */
  async suivi(t) {
    const o = await ouvre("#programme-cinquieme"), p = o.page;
    await p.evaluate(() => { const T = __T; T("nouveau")("MOI"); const u = T("me")(), j = T("jour")(); u.cls = "cinquieme"; u.sk = { c2: { lvl: 1, h: [true], p: 2, S: 40, D: 5, j }, c4: { lvl: 1, h: [true], p: 1, S: 10, D: 5, j } }; T("renderPgm")("cinquieme"); });
    const l = async (s) => p.locator(".nt", { has: p.locator(`summary:has-text("${s}")`) }).first();
    t("un chapitre validé est acquis", /\bok\b/.test(await (await l("Additionner et soustraire des relatifs")).getAttribute("class")) && /validé/.test(await (await l("Additionner et soustraire des relatifs")).innerText()));
    t("un chapitre réussi une fois est en cours", /\bec\b/.test(await (await l("Additionner et soustraire des fractions")).getAttribute("class")));
    t("un chapitre pas encore vu dit seulement « ici »", /ici/.test(await (await l("Les priorités de calcul")).innerText()));
    await (await l("Les priorités de calcul")).locator("summary").first().click(); await (await l("Les priorités de calcul")).locator("[data-kles]").click();
    await p.waitForSelector("#tform"); t("« M'entraîner » ouvre la leçon", /Priorités de calcul/.test(await p.innerText("#tin")));
    await p.goBack(); await p.waitForSelector(".pgm"); t("Retour ramène au programme de 5e", /programme de 5e/.test(await p.innerText("#h1")));
    await (await l("Résoudre des problèmes")).locator("summary").first().click(); await (await l("Résoudre des problèmes")).locator("[data-kles]").click();
    await p.waitForSelector(".pbt,.kq"); t("les petits problèmes s'ouvrent aussi", /problème/i.test(await p.innerText("#tin")));
    await fin(t, o);
  },
  /* les entrées : bas de page, page de classe, « Tout le site », recherche, accueil d'un élève qui revient */
  async entrees(t) {
    const o = await ouvre("#troisieme"), p = o.page;
    await p.click('a[href="#programme-troisieme"]'); await p.waitForSelector(".pgm"); t("depuis la page de 3e", /3e/.test(await p.innerText("#h1")));
    await p.goto(o.url + "#aide"); await p.click('.foot a[href="#programme"]'); await p.waitForSelector(".pgm"); t("depuis le bas de page : la classe déjà choisie", /3e/.test(await p.innerText("#h1")));
    await p.goto(o.url + "#tout"); await p.click('[data-plan="programme"]'); await p.waitForSelector(".pgm"); t("depuis « Tout le site »", true);
    for (const [q, id, cl] of [["symétrie centrale", "5sym", "5e"], ["homothétie", "3hom", "3e"], ["médiatrice", "6med", "6e"], ["tableau de variations", "2var", "2nde"]]) {
      await p.fill("#q", q); await p.waitForSelector("#sres .hit"); const b = p.locator(`#sres [data-nvoir$="|${id}"]`);
      t(`« ${q} » se trouve`, (await b.count()) === 1); await b.click(); await p.waitForSelector(`[data-nt="${id}"]`); await p.waitForTimeout(260);
      t(`« ${q} » s'ouvre à la bonne ligne`, new RegExp(cl).test(await p.innerText("#h1")) && (await p.locator(`.nt:has([data-nt="${id}"]) .vl a`).first().isVisible()));
    }
    await p.fill("#q", "programme"); await p.waitForSelector("#sres .hit"); t("« programme » mène à la page", /Programme de l'année/.test(await p.innerText("#sres")));
    await fin(t, o);
  },
  /* voir en images : replié, au bon endroit, et rien ne part avant qu'on touche un lien */
  async images(t) {
    const o = await ouvre("#entrainement"), p = o.page, dehors = []; p.on("request", (r) => { if (!r.url().startsWith(o.url) && !/^(data|blob):/.test(r.url())) dehors.push(r.url()); });
    await p.evaluate(() => { const T = __T; T("nouveau")("MOI"); T("startLesson")("r3"); });
    await p.waitForSelector(".vim"); t("dans l'exemple : replié", !(await p.locator(".vim .vl").isVisible()));
    await p.click(".vim summary"); const A = await p.locator(".vim .vl a").evaluateAll((L) => L.map((a) => a.innerText.replace(/\s+/g, " ") + " " + a.href));
    t("les puissances ont une vidéo en images et une simulation " + A.length, A.length >= 3 && A.some((x) => /Vidéo Les puissances en images 5 min/.test(x)) && A.some((x) => /À essayer/.test(x)));
    await p.evaluate(() => { const T = __T, l = T("TS").les; l.qs[0] = T("genre")(["10^{–3} =", "0,001", "r3", "10^{–3} ="], "q"); l.i = 0; l.fb = null; T("renderTrain")(); });
    t("jamais avant la réponse", (await p.locator(".vim").count()) === 0);
    await p.fill("#tans", "0,003"); await p.press("#tans", "Enter"); await p.waitForSelector(".cf");
    t("après une erreur : « Pas encore clair ? »", /Pas encore clair \? Voir en images/.test(await p.innerText(".vim summary")));
    t("le dessin montre l'escalier de 10", /divise par 10, 3 fois/.test((await p.locator("svg.ds").first().getAttribute("aria-label")) || ""));
    t("des mots simples, sans « inverse »", !/inverse/.test(await p.innerText("#tin")) && /signe – en haut veut dire/.test(await p.innerText("#tin")));
    await p.evaluate(() => { const T = __T, l = T("TS").les; l.fb = null; T("renderTrain")(); }); await p.fill("#tans", "0,001"); await p.press("#tans", "Enter"); await p.waitForSelector(".fb.good");
    t("après une bonne réponse : rien de plus", (await p.locator(".vim").count()) === 0);
    await p.goto(o.url + "#carte-r5"); await p.waitForSelector(".kd .vim"); await p.click(".kd .vim summary"); t("sur la carte aussi", await p.locator(".kd .vim .vl a").first().isVisible());
    t("rien n'est parti vers un autre site " + dehors.join(), !dehors.length);
    await fin(t, o);
  },
  /* au clavier, et lisible par un lecteur d'écran */
  async clavier(t) {
    const o = await ouvre("#programme-seconde"), p = o.page;
    await p.focus('[data-nt="2vec"]'); await p.keyboard.press("Space"); t("Espace coche", await p.isChecked('[data-nt="2vec"]'));
    await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); t("Tab puis Entrée ouvre la notion", await p.locator('.nt:has([data-nt="2vec"]) .vl a').first().isVisible());
    t("chaque case a un nom complet", await p.evaluate(() => [...document.querySelectorAll(".nt input")].every((x) => /: je sais faire$/.test(x.getAttribute("aria-label").replace(/\u00a0/g, " ")))));
    t("des cibles assez grandes", await p.evaluate(() => [...document.querySelectorAll(".nt summary")].filter((x) => x.offsetParent).every((x) => x.getBoundingClientRect().height >= 40)));
    await fin(t, o);
  },
};
L.lance(T, "le programme et les images");
