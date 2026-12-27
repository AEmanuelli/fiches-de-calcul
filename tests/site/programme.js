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
  /* la carte des maths : les 60 chapitres et les notions qui s'apprennent ailleurs, reliés */
  async carte(t) {
    const o = await ouvre("#carte", { viewport: { width: 1280, height: 900 } }), p = o.page, nb = (s) => p.locator(s).count();
    t("60 chapitres en couleur, 115 notions en contour", (await nb("#kg .kn:not(.kx)")) === 60 && (await nb("#kg .kn.kx")) === 115);
    const r = await p.evaluate(() => {
      const T = __T, { notions: N, aide: H } = window.Programme, PRE = T("PRE"), POS = T("POS"), out = [], av = (x) => (N[x] ? N[x].av : [...(PRE[x] || []), ...(H[x] || [])]), K = [...Object.keys(POS), ...Object.keys(N)], tr = [...document.querySelectorAll("#kg path")];
      if (tr.length !== K.reduce((n, c) => n + av(c).length, 0)) out.push(tr.length + " traits");
      if (tr.some((x) => (N[x.dataset.a] || N[x.dataset.b]) && getComputedStyle(x).opacity !== "0")) out.push("au repos, les traits des notions se voient");
      for (const id in N) {
        const b = document.querySelector(`#kg [data-kn="${id}"]`); b.click(); const k = document.getElementById("kd"), x = N[id], ap = K.filter((c) => av(c).includes(id));
        if ([...k.querySelectorAll(".kl")].map((e) => e.dataset.kn).join() !== [...x.av, ...ap].join()) out.push(id + " : avant ou après");
        if (!k.querySelector("h3").textContent.replace(/\u00a0/g, " ").startsWith(x.n)) out.push(id + " : nom");
        if (k.querySelectorAll(".kou .vl a").length !== x.r.length || !x.r.length && !k.querySelector(".kou [data-avis]")) out.push(id + " : où l'apprendre");
        if (!k.querySelector(".att a") || !k.querySelector(`[data-nt="${id}"]`) || k.querySelector("[data-kles]")) out.push(id + " : programme ou case");
        const A = new Set([id]), monte = (c) => av(c).forEach((q) => { if (!A.has(q)) { A.add(q); monte(q); } }); monte(id);
        const on = [...document.querySelectorAll("#kg .kn.on")].map((e) => e.dataset.kn).sort().join(); if (on !== [...new Set([...A, ...ap])].sort().join()) out.push(id + " : cases allumées");
        if ([...document.querySelectorAll("#kg path.on")].length < x.av.length + ap.length) out.push(id + " : traits allumés");
        if (b.closest(".kcell") !== b.closest(".kc").children[x.ci]) out.push(id + " : colonne");
        b.click();
      }
      return out;
    });
    t("chaque notion : avant, après, où l'apprendre, le programme, sa colonne " + r.slice(0, 4).join(), !r.length);
    await p.click('#kg [data-kn="5sym"]'); await p.waitForTimeout(300); t("touchée, ses traits apparaissent", await p.evaluate(() => [...document.querySelectorAll("#kg path.on")].every((x) => getComputedStyle(x).opacity === "1")));
    await p.check('#kd [data-nt="5sym"]'); t("« je sais faire » coche la case de la carte", (await nb('#kg [data-kn="5sym"].acq')) === 1 && /tu sais faire/.test(await p.locator('#kg [data-kn="5sym"] .sr').textContent()));
    await p.goto(o.url + "?z=1#programme-cinquieme"); t("et celle du programme", await p.isChecked('[data-nt="5sym"]'));
    await p.locator('.nt:has([data-nt="5sym"]) summary').first().click(); await p.locator('.nt:has([data-nt="5sym"]) a[href="#carte-5sym"]').click(); await p.waitForSelector("#kd h3");
    t("du programme à la carte", /La symétrie centrale · 5e/.test((await p.innerText("#kd h3")).replace(/\u00a0/g, " ")) && (await nb('#kg [data-kn="5sym"].acq.me')) === 1);
    await p.click('[data-kto=""]'); t("« Chapitres du site » : les 60 chapitres et leurs 89 liens", (await nb("#kg .kn")) === 60 && (await nb("#kg path")) === 89 && (await nb("#kd h3")) === 0 && (await p.evaluate(() => document.activeElement.dataset.kto)) === "");
    await p.click('#kg [data-kn="r5"]'); t("sans les notions, un chapitre ne cite que des chapitres", !(await p.$$eval("#kd .kl", (L) => L.some((x) => window.Programme.notions[x.dataset.kn]))));
    await p.click('[data-kto="1"]'); t("la case choisie reste choisie", /Pythagore/.test(await p.innerText("#kd h3")) && (await nb("#kg .kn")) === 175);
    await p.evaluate(() => { document.querySelector('[data-kto=""]').click(); location.hash = "#carte-2arb"; }); await p.waitForFunction(() => /arbre/.test((document.querySelector("#kd h3") || {}).textContent || "")); t("un lien vers une notion la montre toujours", (await nb("#kg .kn")) === 175);
    for (const w of [320, 390, 768, 1024, 1280]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(60); t(`carte, ${w} px : rien ne dépasse, aucun nom coupé`, (await larg(p)) <= 0 && (await p.evaluate(() => [...document.querySelectorAll("#kg .kn")].filter((x) => x.offsetParent && !x.matches(".acq")).every((x) => x.scrollWidth <= x.clientWidth + 1 && x.scrollHeight <= x.clientHeight + 1)))); } /* la coche verte déborde exprès */
    await p.evaluate(() => scrollTo(0, 2200)); await p.waitForTimeout(80); t("en descendant, les classes restent visibles", await p.evaluate(() => { const a = document.querySelector(".kh").getBoundingClientRect(), b = document.querySelector("header").getBoundingClientRect(); return a.top >= b.bottom - 2 && a.top < 200; }));
    /* sur téléphone : une classe à la fois, et le panneau passe de l'une à l'autre */
    await p.setViewportSize(TEL); await p.goto(o.url + "?z=2#carte-5rel"); await p.waitForSelector("#kd h3"); const cl = () => p.locator('#niv [aria-pressed="true"]').innerText();
    t("téléphone : la classe de la notion s'ouvre", (await cl()) === "5e" && (await p.locator('#kg [data-kn="5rel"]').isVisible()) && !(await p.locator('#kg [data-kn="6dro"]').isVisible()));
    await p.click('#kd [data-kn="6dro"]'); t("téléphone : une case du panneau change de classe", (await cl()) === "6e" && (await p.locator('#kg [data-kn="6dro"]').isVisible()) && (await p.evaluate(() => document.activeElement.dataset.kn)) === "6dro");
    t("téléphone : le panneau laisse voir la carte, ses boutons entiers", await p.evaluate(() => { const z = document.getElementById("kd").getBoundingClientRect(); return z.height < innerHeight * 0.65 && [...document.querySelectorAll("#kd .act>*")].every((b) => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= z.right); }));
    await p.click('#niv [data-kcl="4"]'); t("téléphone : un onglet montre sa classe", (await p.locator('#kg [data-kn="2vec"]').isVisible()) && !(await p.locator('#kg [data-kn="6dro"]').isVisible()));
    t("téléphone : des cases assez hautes", await p.evaluate(() => [...document.querySelectorAll("#kg .kn")].filter((x) => x.offsetParent).every((x) => x.offsetHeight >= 40)));
    /* au clavier */
    await p.focus('#kg [data-kn="2vec"]'); await p.keyboard.press("Enter"); t("au clavier : Entrée ouvre la case", /Les vecteurs/.test(await p.innerText("#kd h3")));
    await fin(t, o);
    /* si js/programme.js ne charge pas, la carte des 60 chapitres marche comme avant */
    const o2 = await L.ouvrir({ vu: true, viewport: { width: 1280, height: 800 } }); await o2.page.route("**/js/programme.js*", (x) => x.abort()); await o2.page.goto(o2.url + "#carte"); await o2.page.locator("#kg .kn").first().waitFor();
    t("sans le programme : 60 chapitres, pas de bouton en trop", (await o2.page.locator("#kg .kn").count()) === 60 && !(await o2.page.locator("[data-kto]").count())); await o2.close();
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
