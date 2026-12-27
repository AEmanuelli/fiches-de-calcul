/* Séance du jour : exemple, exemple à finir, erreurs reprises, rappels au bon moment, tables, problèmes, et un mois simulé. */
const L = require("./outils.js");
const LUNDI = new Date("2027-01-04T17:00:00"), JOUR = 864e5;
const ouvre = async (cls = "quatrieme", plus = {}) => {
  const o = await L.ouvrir({ vu: true, viewport: { width: 390, height: 844 } }), p = o.page; p.setDefaultTimeout(5000);
  await p.clock.install({ time: LUNDI }); await p.goto(o.url + "#entrainement");
  await p.evaluate(([cls, plus]) => { const T = __T; T("PR").list.AB = T("propre")({ cls, ...plus }); T("PR").cur = "AB"; T("saveP")(); T("renderTrain")(); }, [cls, plus]);
  return o;
};
const etat = p => p.evaluate(() => { const T = __T("TS").les; if (!T || __T("TS").view !== "les") return null; const q = T.qs[T.i]; return { k: q.k, c: q[2], q: q[0], id: q[3], a: __T("plainT")(q[1]), n: T.qs.length, i: T.i, fb: !!T.fb }; });
const repond = async (p, g) => { await p.fill("#tans", g); await p.press("#tans", "Enter"); };
const juste = async p => { const q = await etat(p); await repond(p, q.a.includes("≈") ? q.a.split("≈ ")[1] : q.a); };
const suivant = p => p.click("#tform .go2");
const NIV = { niv: { nb: 2, fr: 2, pr: 2, do: 2, li: 1, eq: 1, fo: 0, ge: 2 }, sur: {}, nivD: "2027-01-01" };

const T = {
  async trois_jours(t) {
    const o = await ouvre("quatrieme", NIV), p = o.page;
    t("le premier chapitre est annoncé", /Découvrir : Nombres relatifs/.test(await p.innerText(".jour")));
    await p.click("#tjour");
    t("un exemple d'abord, avec ses étapes, sans rien demander", (await etat(p)).k === "ex" && (await p.locator(".et li").count()) > 0 && !(await p.locator("#tans").count()));
    await suivant(p); const co = await etat(p), vu = await p.innerText(".sol");
    t("puis un exemple à finir", co.k === "co" && vu.includes("?"));
    await repond(p, ""); t("une réponse vide n'est pas une faute", /Écris une réponse/.test(await p.innerText(".fb.form")) && !(await etat(p)).fb);
    await juste(p); t("bonne réponse", (await p.locator(".fb.good").count()) === 1); await suivant(p);
    const rate = await etat(p); await repond(p, "987654");
    t("après une erreur : la réponse et la façon de faire", /La réponse/.test(await p.innerText(".fb.bad")) && /Comment faire/.test(await p.innerText("#tin")) && (await etat(p)).n === rate.n + 1);
    await suivant(p); await p.click("#tskip"); t("« Je ne sais pas » : pas de reproche", (await p.locator(".fb.neu").count()) === 1 && (await p.locator(".et li").count()) > 0); await suivant(p);
    const reste = await L.joue(p); t("les deux questions ratées reviennent, avec d'autres nombres", reste.filter(q => q.k === "ju").length === 2 && !reste.some(q => q.q === rate.q));
    t("bilan : 3 sur 5, on reviendra demain", /3 \/ 5/.test(await p.innerText(".score")) && /reviendra demain/.test(await p.innerText("#tin")));
    await p.click("#tpath"); t("séance du jour faite, rien n'oblige à continuer", /Séance du jour faite/.test(await p.innerText(".jour")));

    await p.clock.fastForward(JOUR); await p.reload(); t("le lendemain : les deux questions manquées sont annoncées, avec leur chapitre", /Retenter deux questions\s: \S/.test(await p.innerText(".jour")));
    await p.click("#tjour"); const er = await etat(p); t("la même question revient, avec sa date", er.k === "er" && er.q === rate.q && /4 janvier/.test(await p.innerText("#tin")));
    await juste(p); t("rattrapée !", /Rattrapée/.test(await p.innerText(".fb.good"))); await suivant(p); await L.joue(p);
    t("réussi une fois", /Réussi une fois/.test(await p.innerText("#tin"))); await p.click("#tpath");
    await p.click(".voir summary"); t("la preuve du progrès : avant, après", /987654/.test(await p.innerText(".vi")) && /5 janvier : juste/.test(await p.innerText(".vi")));

    await p.clock.fastForward(JOUR); await p.reload(); t("troisième jour : valider", /Valider : Nombres relatifs/.test(await p.innerText(".jour")));
    await p.click("#tjour"); t("plus d'exemple : le chapitre est connu", (await etat(p)).k === "q"); await L.joue(p); t("validé", /Validé/.test(await p.innerText("#tin"))); await p.click("#tpath");
    await p.clock.fastForward(15 * JOUR); await p.reload(); t("quinze jours après : ne pas oublier", /Ne pas oublier : Nombres relatifs/.test(await p.innerText(".jour")));
    t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  },
  async mois(t) {
    for (const [cls, force, g] of [["quatrieme", 0.7, 1], ["cinquieme", 0.42, 3], ["seconde", 0.9, 4]]) {
      const o = await ouvre(cls, NIV), p = o.page;
      await p.evaluate(g => { let s = g; window.R = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, g);
      const J = [];
      for (let d = 0; d < 26; d++) {
        J.push(await p.evaluate(async force => {
          const T = __T, u = T("me")(), TS = T("TS"); TS.view = "path"; T("renderTrain")();
          const P = T("planJour")(u), r = { mal: [], c: P.c };
          if (P.rv.some(c => !(u.sk[c].lvl > 0))) r.mal.push("rappel d'un chapitre jamais réussi");
          if (P.c && [u.sk[P.c]].some(s => s && (s.pd === T("today")() || s.ko === T("today")()))) r.mal.push("chapitre déjà fait aujourd'hui");
          T("startJour")(); let n = 0;
          while (TS.view === "les" && n++ < 60) {
            const l = TS.les, q = l.qs[l.i];
            if (q.k !== "ex") {
              const s = u.sk[q[2]] || { h: [] }, sait = Math.min(0.96, force + 0.05 * s.h.filter(Boolean).length), a = T("plainT")(q[1]);
              T("repondre")(R() < sait ? (a.includes("≈") ? a.split("≈ ")[1] : a) : "987654", false);
              if (l.hint) { r.mal.push("bonne réponse refusée : " + q[0]); break; }
              l.fb = null;
            }
            l.i++; if (l.i >= l.qs.length) { await T("endLesson")(); break; } T("renderTrain")();
          }
          const Q = TS.les.qs.map(q => q[3]); if (new Set(Q).size < Q.length) r.mal.push("question posée deux fois");
          r.n = n; r.val = Object.values(u.sk).filter(s => s.p >= 2).length; r.poids = JSON.stringify(u).length; return r;
        }, force));
        await p.clock.fastForward(JOUR);
      }
      const mal = J.flatMap(r => r.mal), max = Math.max(...J.map(r => r.n)), suite = J.reduce((m, r, i) => (i && r.c && r.c === J[i - 1].c ? [m[0] + 1, Math.max(m[1], m[0] + 1)] : [1, m[1]]), [1, 1])[1];
      t(`${cls} : 26 séances sans défaut ${mal.slice(0, 3)}`, !mal.length && !o.errs.length);
      t(`${cls} : ${max} écrans au plus`, max <= 15); t(`${cls} : jamais bloqué sur un chapitre (${suite} jours de suite au plus)`, suite <= 4);
      t(`${cls} : ça avance (${J[25].val} chapitres validés)`, J[25].val >= (force < 0.5 ? 3 : 8)); t(`${cls} : ${J[25].poids} caractères gardés`, J[25].poids < 40000);
      await o.close();
    }
  },
  async tables(t) {
    const o = await ouvre("sixieme"), p = o.page; await p.click("#ttab");
    const tab = () => p.evaluate(() => { const T = __T("TS"); return T.view === "tab" ? { q: T.tab.q, fb: !!T.tab.fb, n: T.tab.L.length } : null; });
    t("cinq produits pour commencer", (await tab()).n === 5); await repond(p, "1");
    t("erreur : un moyen de retrouver", (await p.locator(".fb.bad").count()) === 1 && (await p.locator(".pts circle").count()) > 0); await p.fill("#tans", (await tab()).q[1]);
    t("on écrit le bon résultat, et la question reviendra", !(await tab()).fb && (await tab()).n === 6);
    for (let i = 0; i < 20 && (await tab()); i++) await p.fill("#tans", (await tab()).q[1]);
    t("bilan et carte", (await p.locator(".tb").count()) === 1 && /5 \/ 6/.test(await p.innerText(".score"))); await p.click("#tpath"); t("pas de chronomètre avant de savoir", !(await p.locator("#tdefi").count()));
    await p.evaluate(() => { const T = __T, u = T("me")(), j = T("jour")(); T("ME").PRODUITS.forEach((k, i) => { u.tb[k] = [i < 26 ? 20 : 2, 5, j - 1]; }); T("renderTrain")(); });
    await p.click("#tdefi"); await p.fill("#tans", (await tab()).q[1]); await p.clock.runFor(61000); t("défi : une minute, puis le score", /1/.test(await p.innerText(".score")) && !(await p.locator("#tans").count()));
    t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  },
  async problemes(t) {
    const o = await ouvre("troisieme", { ...NIV, niv: { nb: 4, fr: 3, pr: 4, do: 3, li: 3, eq: 3, fo: 1, ge: 3 } }), p = o.page;
    await p.click('[data-ccl="pb"]'); await p.click('[data-node="pb3"]'); await p.click('[data-les="pb3"]'); t("exemple avec un schéma et une phrase", (await p.locator(".ds").count()) > 0 && (await p.locator(".phr").count()) === 1); await suivant(p); await juste(p); await suivant(p);
    await p.click("#taide"); t("première aide : par où commencer", /Pour commencer/.test(await p.innerText(".rap")));
    const x = await p.evaluate(() => { const q = __T("TS").les.qs[__T("TS").les.i], z = q.pb.x[0]; return z && [typeof z[0] === "number" ? __T("numF")(z[0]) : __T("plainT")(z[0]), z[1]]; });
    if (x) { await repond(p, x[0]); t("erreur classique reconnue", (await p.innerText(".fb.bad")).replace(/\s/g, "").includes(x[1].replace(/\s/g, "").slice(0, 25))); await suivant(p); }
    await L.joue(p); t("bilan", (await p.locator(".score").count()) === 1); t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  },
  async choisir(t) {
    const o = await ouvre("quatrieme", NIV), p = o.page;
    /* les 60 chapitres et les 5 niveaux de problèmes, chacun une seule fois, du plus simple au plus avancé */
    const vus = [], ordre = ["6e", "5e", "4e", "3e", "2nde"];
    for (const k of await p.$$eval("[data-ccl]", (B) => B.map((b) => b.dataset.ccl))) {
      await p.click(`[data-ccl="${k}"]`);
      const x = await p.$$eval(".lch .chb", (B) => B.map((b) => [b.dataset.node, b.querySelector("small").textContent]));
      vus.push(...x.map((y) => y[0]));
      const r = x.map((y) => ordre.indexOf(y[1]));
      t(`${k} : ${x.length} lignes, du plus simple au plus avancé`, x.length >= 3 && r.every((v, i) => v >= 0 && (!i || v >= r[i - 1])));
    }
    const tous = await p.evaluate(() => Object.keys(__T("POS")));
    t(`${vus.length} lignes : tous les chapitres, une fois chacun, et les problèmes`, vus.length === tous.length + 5 && new Set(vus).size === vus.length && tous.every((c) => vus.includes(c)) && tous.length === 60);
    await p.click('[data-ccl="li"]');
    await p.click('[data-node="s7"]'); t("la méthode s'ouvre dans la liste", /Méthode/.test(await p.innerText(".chp"))); await p.click('[data-les="s7"]'); t("la leçon commence", (await etat(p)).k === "ex"); await p.click("#tquit"); t("rien de commencé : rien à reprendre", !(await p.locator("#trep").count()));
    await p.click("#tmix"); const m = await L.joue(p); t(`séance mélangée : ${m.length} questions, chapitres variés`, m.length === 10 && new Set(m.map(q => q.c)).size >= 3); t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  }
  ,
  /* une séance commencée survit à « Quitter », à une page rechargée, à un écran de correction ; elle ne se mélange pas */
  async reprendre(t) {
    const o = await ouvre("quatrieme", NIV), p = o.page;
    const ou = () => p.evaluate(() => { const L = __T("TS").les; return { i: L.i, n: L.qs.length, ok: L.ok, log: L.log.length, q: L.qs.map((q) => q[3] + q.k).join("|"), titre: L.title }; });
    await p.click("#tjour");
    while ((await etat(p)).k === "ex") await suivant(p);
    await juste(p); await suivant(p);
    while ((await etat(p)).k === "ex") await suivant(p);
    const a = await ou();
    await p.click("#tquit"); t("« Quitter » : la séance attend, à la bonne question", new RegExp(`question ${a.i + 1} sur ${a.n}`).test(await p.innerText(".jour")));
    await p.reload(); await p.click("#trep"); const b = await ou();
    t("page rechargée : mêmes questions, même place, même score", JSON.stringify(a) === JSON.stringify(b));
    await repond(p, "987654"); const xp = await p.evaluate(() => __T("me")().sk && JSON.stringify(__T("me")().sk)); await p.reload();
    t("rechargée sur une correction : on passe à la suite, rien n'est compté deux fois", (await p.evaluate(() => JSON.stringify(__T("me")().sk))) === xp && new RegExp(`question ${a.i + 2} sur ${a.n + 1}`).test(await p.innerText(".jour")));
    await p.goto(o.url); await p.reload();
    t("à l'accueil, c'est le premier choix", /Reprendre/.test(await p.locator("#guide .gch button").first().innerText()) && new RegExp(`question ${a.i + 2} sur`).test(await p.locator("#guide .gch button").first().innerText()));
    await p.locator("#guide .gch button").first().click(); await p.waitForSelector("#qb"); t("une touche, et on y est", (await ou()).i === a.i + 1);
    /* un autre élève sur le même appareil ne la voit pas */
    await p.evaluate(() => { const P = __T("PR"); P.list.ZZ = __T("propre")({ cls: "quatrieme" }); P.cur = "ZZ"; __T("saveP")(); }); await p.reload();
    t("un autre élève ne la voit pas", !(await p.locator("#trep").count()));
    await p.evaluate(() => { __T("PR").cur = "AB"; __T("saveP")(); }); await p.reload(); await p.click("#trep");
    await L.joue(p); t("finie : bilan complet", (await p.locator(".score").count()) === 1 && (await p.evaluate(() => localStorage.getItem("fiches-lecon"))) === null);
    await p.click("#tpath"); t("finie : plus rien à reprendre", !(await p.locator("#trep").count()));
    /* trop vieille ou abîmée : ignorée */
    await p.evaluate(() => __T("startLesson")("r1")); while ((await etat(p)).k === "ex") await suivant(p); await juste(p); await p.click("#tquit"); t("une leçon choisie se reprend aussi", (await p.locator("#trep").count()) === 1);
    await p.clock.fastForward(3 * 864e5); await p.reload(); t("après trois jours, on repart à neuf", !(await p.locator("#trep").count()));
    for (const z of ["{", "[]", '{"id":"AB","qs":[]}', JSON.stringify({ id: "AB", d: "2099-01-01", i: 0, log: [], vi: [], ch: {}, qs: [["x", "y", "zz", "x", "q"]] })]) { await p.evaluate((v) => localStorage.setItem("fiches-lecon", v), z); await p.reload(); t("mémoire abîmée ignorée : " + z.slice(0, 22), (await p.locator("#tjour").count()) === 1 && !(await p.locator("#trep").count())); }
    t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  },
  /* un élève seul ne donne rien : ni classe, ni initiales ; on ne les lui demande que si un professeur doit le reconnaître */
  async seul(t) {
    const o = await L.ouvrir({ vu: true }), p = o.page; p.setDefaultTimeout(5000);
    await p.goto(o.url + "#entrainement"); t("ni classe ni initiales demandées", !(await p.locator("#tcls").count()) && !(await p.locator("#tini").isVisible()));
    await p.click("#tstart"); await p.waitForSelector("#tans"); t("une touche, et le test commence", /question 1/.test(await p.innerText("#tin")));
    const u = () => p.evaluate(() => ({ cur: __T("PR").cur, noms: Object.keys(__T("PR").list), u: __T("me")() }));
    t("classe inconnue, pas inventée", (await u()).u.nc === 1 && (await p.evaluate(() => __T("nomCl")(__T("me")()))) === "");
    await p.click("#tskip"); await p.click("#tform .go2"); await p.click("#tquit"); t("« Moi » plutôt que des initiales", /Moi/.test(await p.innerText("#tin")) && !/MOI/.test(await p.innerText("#tin")));
    await p.click("#tswitch"); t("un deuxième élève donne ses initiales", await p.locator("#tini").isVisible()); await p.click("#tstart"); t("elles sont alors nécessaires", /une à quatre lettres/.test(await p.innerText("#terr"))); await p.click('[data-prof="MOI"]');
    await p.goto(o.url + "?feuille=" + encodeURIComponent("https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec") + "#entrainement"); await p.click("#askok"); t("lien d'un professeur : d'abord les initiales", (await p.locator(".ask").count()) === 1 && (await p.evaluate(() => localStorage.getItem("fiches-feuille-ok"))) === null);
    const avant = (await u()).u.enc.n; await p.fill("#aini", "zo"); await p.click("#askok"); const z = await u(); t("la progression suit les initiales", z.cur === "ZO" && z.noms.join() === "ZO" && z.u.enc.n === avant && (await p.evaluate(() => localStorage.getItem("fiches-feuille-ok"))) !== null);
    t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  },
  /* « Bravo ! », avec le chiffre du ministère : une fois par sorte de question, jamais après une erreur ni sur un exemple commencé */
  async bravo(t) {
    const o = await ouvre("quatrieme", NIV), p = o.page, n = () => p.locator(".bravo").count();
    const pose = (q, a, c, k = "q") => p.evaluate(([q, a, c, k]) => { const T = __T; T("startLesson")(c); const l = T("TS").les; l.qs = [Object.assign([q, a, c, q], { k }), ...l.qs.slice(1)]; l.i = 0; l.fb = null; T("renderTrain")(); }, [q, a, c, k]);
    await pose("Résoudre : –2x = 3", "–3/2", "l1"); await repond(p, "3/2"); t("après une erreur : rien", !(await n()) && (await p.locator(".fb.bad").count()) === 1);
    await pose("Résoudre : –2x = 3", "–3/2", "l1", "co"); await p.evaluate(() => __T("repondre")("–3/2")); t("exemple déjà commencé : rien", !(await n()) && (await p.locator(".fb.good").count()) === 1);
    await pose("Résoudre : 2x = 3", "3/2", "l1"); await repond(p, "3/2"); t("question plus facile : rien", !(await n()));
    await pose("Résoudre : –2x = 3", "–3/2", "l1"); await repond(p, "–3/2"); const b = (await p.innerText(".bravo")).replace(/\s+/g, " ");
    t("bonne réponse : ce qu'il sait faire, puis le chiffre " + b, b === "Bravo ! Tu sais diviser par un nombre négatif. En arrivant en 2nde, plus de la moitié des élèves s'y trompent encore. Test du ministère, 2nde générale et technologique, 2025");
    t("lu par un lecteur d'écran", /Bonne réponse\. Bravo ! Tu sais diviser/.test(await p.locator("#live").textContent()));
    await p.evaluate(() => __T("renderTrain")()); t("il reste tant qu'on n'a pas continué", (await n()) === 1);
    t("rien ne dépasse", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await pose("Résoudre : –5x = 7", "–7/5", "l1"); await repond(p, "–7/5"); t("la deuxième fois : plus rien", !(await n()));
    await pose("{4/5} – {1/3} =", "{7/15}", "c4"); await repond(p, "7/15"); t("une autre sorte de question a le sien", /un élève sur trois s'y trompe encore/.test(await p.innerText(".bravo")));
    const g = await p.evaluate(() => { const T = __T, u = T("me")(); return [T("propre")(u).br, T("propre")({ ...u, br: ["neg", "<b>", "neg", 4] }).br, T("fusion")(u, { cls: "quatrieme", sk: {}, br: ["dix"] }).br.sort()]; });
    t("gardé, contrôlé, réuni entre deux appareils " + JSON.stringify(g), g[0].join() === "neg,frac" && g[1].join() === "neg" && g[2].join() === "dix,frac,neg");
    t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  }
};
L.lance(T, "séance du jour, tables, problèmes");
