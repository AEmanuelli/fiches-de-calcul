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

    await p.clock.fastForward(JOUR); await p.reload(); t("le lendemain : les questions ratées sont annoncées", /Retenter deux questions ratées/.test(await p.innerText(".jour")));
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
    await p.click('[data-node="pb3"]'); await p.click('[data-les="pb3"]'); t("exemple avec un schéma et une phrase", (await p.locator(".ds").count()) > 0 && (await p.locator(".phr").count()) === 1); await suivant(p); await juste(p); await suivant(p);
    await p.click("#taide"); t("première aide : par où commencer", /Pour commencer/.test(await p.innerText(".rap")));
    const x = await p.evaluate(() => { const q = __T("TS").les.qs[__T("TS").les.i], z = q.pb.x[0]; return z && [typeof z[0] === "number" ? __T("numF")(z[0]) : __T("plainT")(z[0]), z[1]]; });
    if (x) { await repond(p, x[0]); t("erreur classique reconnue", (await p.innerText(".fb.bad")).replace(/\s/g, "").includes(x[1].replace(/\s/g, "").slice(0, 25))); await suivant(p); }
    await L.joue(p); t("bilan", (await p.locator(".score").count()) === 1); t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  },
  async choisir(t) {
    const o = await ouvre("quatrieme", NIV), p = o.page;
    for (const [cls, n] of [["sixieme", 13], ["cinquieme", 14], ["quatrieme", 13], ["troisieme", 12], ["seconde", 11]]) { await p.click(`[data-ccl="${cls}"]`); const k = await p.locator(".lch li").count(); t(`${cls} : ${k} lignes, problèmes compris`, k >= n && /Problèmes/.test(await p.innerText(".lch"))); }
    await p.click('[data-node="s7"]'); t("la méthode s'ouvre dans la liste", /Méthode/.test(await p.innerText(".chp"))); await p.click('[data-les="s7"]'); t("la leçon commence", (await etat(p)).k === "ex"); await p.click("#tquit");
    await p.click("#tmix"); const m = await L.joue(p); t(`séance mélangée : ${m.length} questions, chapitres variés`, m.length === 10 && new Set(m.map(q => q.c)).size >= 3); t("aucune erreur " + o.errs, !o.errs.length); await o.close();
  }
};
L.lance(T, "séance du jour, tables, problèmes");
