/* « Donner mon avis » et « La signaler » : la case, l'envoi, la coupure de réseau, la vie privée.
   Un faux formulaire Google répond sur l'appareil : aucun message ne part vraiment. */
const L = require("./outils.js");
const GOOGLE = "https://docs.google.com/forms/d/e/FORMULAIRE/formResponse";

const go = async ({ reseau = true, ...opt } = {}) => {
  const o = await L.ouvrir({ vu: true, avis: true, viewport: { width: 390, height: 844 }, ...opt });
  o.recu = [];
  o.reseau = reseau;
  o.lent = 0;
  await o.ctx.route("https://docs.google.com/**", async (r) => {
    const q = r.request();
    if (!o.reseau) return r.abort();
    if (o.lent) await new Promise((f) => setTimeout(f, o.lent));
    o.recu.push({ url: q.url(), methode: q.method(), entetes: await q.allHeaders(), champs: Object.fromEntries(new URLSearchParams(q.postData() || "")) });
    await r.fulfill({ status: 200, contentType: "text/html", body: "ok" });
  });
  o.page.setDefaultTimeout(5000);
  o.texte = () => (o.recu.length ? o.recu[o.recu.length - 1].champs["entry.123456"] || "" : "");
  o.focus = () => o.page.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim());
  o.ouverte = () => o.page.locator("#avd").isVisible();
  return o;
};
/* ouvre une leçon, répond faux à la première vraie question */
const rate = async (o, code = "r1", prete = true) => {
  const p = o.page;
  await p.goto(o.url + "#entrainement");
  await p.evaluate(
    ([c, prete]) => {
      const T = __T;
      T("PR").list.AB = T("propre")({ cls: "quatrieme" });
      T("PR").cur = "AB";
      if (prete) Object.assign(T("skill")(c), { v: 1, h: [true, true, true, true] });
      T("startLesson")(c);
    },
    [code, prete],
  );
  await p.fill("#tans", "987654");
  await p.press("#tans", "Enter");
  await p.waitForSelector(".cf");
};

const T = {
  async sans(t) {
    const o = await go({ avis: false }),
      p = o.page;
    await p.goto(o.url);
    t("sans formulaire relié : ni bouton mort, ni renvoi vers GitHub", (await p.locator("[data-avis], [data-avl], a[href*='issues']").count()) === 0 && !/Donner mon avis/.test(await p.innerText("body")) && (await p.locator("#chan").isVisible()));
    await p.goto(o.url + "?z=1#aide");
    t("« Le projet » ne propose rien qu'il ne puisse tenir", !/retours sont les bienvenus|GitHub/.test(await p.innerText("#a-projet").catch(() => "")) && (await p.locator("#a-projet a, #a-projet button").count()) === 0);
    await rate(o);
    t("et la leçon ne propose pas de signaler", (await p.locator("[data-avis]").count()) === 0);
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async envoi(t) {
    const o = await go(),
      p = o.page;
    await p.goto(o.url);
    t("aucun lien vers GitHub dans le bandeau ni pour donner son avis", (await p.locator('a[href*="issues/new"]').count()) === 0);
    await p.click("#chan [data-avis]");
    t("la case s'ouvre dans la page", (await o.ouverte()) && (await p.locator("#avm").isVisible()) && (await p.locator("#avgo").isVisible()));
    await p.click("#avgo");
    t("vide : on le dit, rien ne part", /d'abord ton message/.test(await p.innerText("#ave")) && !o.recu.length);
    await p.click('[data-avr="Parent"]');
    const m = "Bonjour & merci !\nLa fiche <b>« aires »</b> : 5 cm² + 100 % = ? entry.1=x ; é €";
    await p.evaluate(() => __T("avisPart")()); /* ce que fait la page cinq secondes après l'ouverture, pendant qu'on écrit */
    await p.fill("#avm", m);
    t("le reproche disparaît quand on écrit", !(await p.locator("#ave").isVisible()));
    o.lent = 400;
    await p.dblclick("#avgo", { force: true });
    await p.waitForSelector("#avf .good");
    t("deux clics : un seul message", o.recu.length === 1);
    const r = o.recu[0],
      x = o.texte();
    t("au bon formulaire, dans la bonne question, et rien d'autre", r.url === GOOGLE && r.methode === "POST" && Object.keys(r.champs).join() === "entry.123456");
    t("le message arrive tel quel", x.startsWith(m + "\n"));
    t("avec qui, quelle page, quel appareil", /De : Parent\nPage : Accueil, première question\nAppareil : \S+, Chrome \d+$/.test(x));
    t("ni cookie, ni adresse de la page", !r.entetes.cookie && !r.entetes.referer);
    t("on remercie", /Ton message est parti/.test(await p.innerText("#avf")) && (await o.focus()) === "Fermer");
    t("rien ne reste sur l'appareil", (await p.evaluate(() => localStorage.getItem("fiches-avis"))) === null);
    await p.keyboard.press("Enter");
    t("la case se ferme, le bouton est repris", !(await o.ouverte()) && (await o.focus()) === "Donner mon avis");
    await p.keyboard.press("Enter");
    t("rouverte, elle est vide", (await p.inputValue("#avm")) === "");
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async brouillon(t) {
    const o = await go({ viewport: { width: 1280, height: 800 } }),
      p = o.page;
    await p.goto(o.url + "#aide");
    await p.locator("#a-projet [data-avis]").click();
    t("sur ordinateur, on peut écrire tout de suite", (await o.focus()) === "avm");
    await p.keyboard.type("Un début / avec une barre");
    await p.keyboard.press("Escape");
    t("Échap ferme", !(await o.ouverte()));
    await p.locator(".foot [data-avis]").click();
    t("le début du message est gardé", (await p.inputValue("#avm")) === "Un début / avec une barre");
    await p.mouse.click(5, 400);
    t("un clic à côté ferme aussi", !(await o.ouverte()));
    await p.locator('[data-go="a-vie"]').click();
    t("« Vie privée » dit où part le message", /formulaire Google lu par l'auteur du site/.test(await p.innerText("#a-vie")));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async role(t) {
    const o = await go(),
      p = o.page;
    await p.goto(o.url);
    /* un appareil d'avant gardait un rôle : il ne coche plus rien */
    for (const role of ["eleve", "prof"]) {
      await p.evaluate((r) => localStorage.setItem("fiches-accueil", JSON.stringify({ vu: 1, role: r })), role);
      await p.reload();
      await p.click("#chan [data-avis]");
      t(`ancien rôle ${role} : rien n'est coché d'avance`, (await p.locator('[data-avr][aria-pressed="true"]').count()) === 0 && (await p.innerText("#avno")).includes("N'écris pas ton nom"));
      t("à un élève, on ne demande jamais son e-mail", !/e-mail/.test(await p.innerText("#avf")) && /Ton message/.test(await p.innerText("#avlb")));
      await p.click('[data-avr="Élève"]');
      t("Élève : toujours pas d'e-mail", !/e-mail/.test(await p.innerText("#avf")) && /demande à un adulte/.test(await p.innerText("#avno")));
      for (const adulte of ["Parent", "Enseignant"]) {
        await p.click(`[data-avr="${adulte}"]`);
        t(`${adulte} : la consigne change avec la puce`, /laisse ton e-mail/.test(await p.innerText("#avno")) && /aucun nom d'élève/.test(await p.innerText("#avno")) && (await p.locator('[data-avr][aria-pressed="true"]').count()) === 1);
      }
      await p.click('[data-avr="Enseignant"]');
      t("une puce se décoche, et la consigne revient", (await p.locator('[data-avr][aria-pressed="true"]').count()) === 0 && !/e-mail/.test(await p.innerText("#avno")));
      t("aucun « vous » dans la case", !/\b(vous|votre|vos)\b/i.test(await p.innerText("#avf")));
    }
    t("0 erreur", !o.errs.length);
    await o.close();
    /* pendant la première visite */
    const g = await go({ vu: false });
    await g.page.goto(g.url);
    await g.page.click("#chan [data-avis]");
    await g.page.fill("#avm", "Vu au premier écran");
    await g.page.click("#avgo");
    await g.page.waitForSelector("#avf .good");
    t("l'étape de l'accueil se reconnaît", /De : non précisé\nPage : Accueil, première question/.test(g.texte()) && !g.errs.length);
    await g.close();
  },
  async coupure(t) {
    const o = await go({ reseau: false }),
      p = o.page;
    await p.goto(o.url);
    await p.click("#chan [data-avis]");
    await p.fill("#avm", "Écrit dans le train");
    await p.click("#avgo");
    await p.waitForSelector("#avf .fact .go2:not(#avgo)");
    t("réseau coupé : on ne dit pas que c'est parti", /gardé sur cet appareil et partira tout seul/.test(await p.innerText("#avf")) && !/est parti\b/.test(await p.innerText("#avf")));
    t("le message est gardé", /Écrit dans le train/.test(await p.evaluate(() => localStorage.getItem("fiches-avis"))));
    o.reseau = true;
    await p.reload();
    await p.waitForFunction(() => localStorage.getItem("fiches-avis") === null, null, { timeout: 9000 });
    t("à la visite suivante, il part seul, une fois", o.recu.length === 1 && /Écrit dans le train/.test(o.texte()));
    /* Google bloqué par un filtre : cinq essais, pas un de plus ; sans réseau, on n'essaie même pas */
    o.reseau = false;
    const reste = () => p.evaluate(() => JSON.parse(localStorage.getItem("fiches-avis") || "[]").length);
    await p.click("#chan [data-avis]");
    await p.fill("#avm", "Derrière un filtre");
    await p.click("#avgo");
    await p.waitForSelector("#avf .form:not(#ave)");
    await p.keyboard.press("Escape");
    await o.ctx.setOffline(true);
    for (let i = 0; i < 9; i++) await p.evaluate(() => __T("avisPart")());
    const sans = await reste();
    await o.ctx.setOffline(false);
    for (let i = 0; i < 3; i++) await p.evaluate(() => __T("avisPart")());
    const quatre = await reste();
    await p.evaluate(() => __T("avisPart")());
    t("cinq échecs avec du réseau, puis on abandonne", sans === 1 && quatre === 1 && (await reste()) === 0 && o.recu.length === 1);
    /* mémoire de l'appareil bloquée et réseau coupé : le texte reste dans la case */
    o.reseau = false;
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw Error("bloqué");
      };
    });
    await p.click("#chan [data-avis]");
    await p.fill("#avm", "Rien ne marche");
    await p.click("#avgo");
    await p.waitForSelector("#ave:not([hidden])");
    t("impossible à garder : on le dit, le texte reste", /Pas envoyé/.test(await p.innerText("#ave")) && (await p.inputValue("#avm")) === "Rien ne marche");
    o.reseau = true;
    await p.click("#avgo");
    await p.waitForSelector("#avf .good");
    t("un second essai suffit", o.recu.length === 2 && /Rien ne marche/.test(o.texte()));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async question(t) {
    const o = await go(),
      p = o.page;
    await rate(o);
    const q = await p.evaluate(() => {
      const L = __T("TS").les,
        q = L.qs[L.i];
      return { e: __T("plainT")(__T("enonce")(q)), a: __T("plainT")(q[1]) };
    });
    await p.click('[data-avis="q"]');
    t("la question et la réponse sont déjà jointes", (await p.innerText(".avq")).includes("Ta réponse : 987654"));
    await p.click("#avgo");
    t("ni raison ni message : on le dit", /Choisis une raison/.test(await p.innerText("#ave")) && !o.recu.length);
    await p.click('[data-avr="Ma réponse est juste"]');
    await p.click("#avgo");
    await p.waitForSelector("#avf .good");
    const x = o.texte();
    t("une raison suffit, et tout est dit", x.startsWith("Ma réponse est juste.\n\nQuestion : " + q.e) && x.includes("Réponse attendue : " + q.a + "\nRéponse donnée : 987654\nChapitre : Nombres relatifs (r1)\nAppareil : "));
    t("pas d'initiales dans le message", !/\bAB\b/.test(x));
    await p.click("#avf .go2");
    await p.waitForTimeout(80);
    t("retour à la leçon, prêt à continuer", /Question signalée, merci/.test(await p.innerText("#tin")) && /Suivant/.test(await o.focus()));
    await p.keyboard.press("Enter");
    await p.waitForSelector("#tans");
    t("la leçon continue", !(await p.locator(".avl").count()));
    const juste = await p.evaluate(() => {
      const L = __T("TS").les;
      return L.qs[L.i][1];
    });
    await p.fill("#tans", juste);
    await p.press("#tans", "Enter");
    await p.waitForSelector(".fb.good");
    t("bonne réponse : rien à signaler", !(await p.locator('[data-avis="q"]').count()));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async ailleurs(t) {
    const o = await go(),
      p = o.page;
    /* un problème : son adresse permet de le retrouver */
    await rate(o, "pb4");
    await p.click('[data-avis="q"]');
    await p.fill("#avm", "Je ne comprends pas la phrase");
    await p.click("#avgo");
    await p.waitForSelector("#avf .good");
    t("problème : l'énoncé et son adresse", /Question : .{30,}/.test(o.texte()) && /\(pb4, #4\.\d+\.\d+\)/.test(o.texte()));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(80);
    t("Échap après l'envoi : la leçon le sait", /Question signalée/.test(await p.innerText("#tin")));
    /* le test de niveau, et « Je ne sais pas » */
    await p.evaluate(() => localStorage.clear());
    await p.goto(o.url + "#entrainement");
    await p.reload();
    await L.commence(p, "CD");
    await p.click("#tskip");
    await p.click('[data-avis="q"]');
    t("sans réponse, « Ma réponse est juste » n'est pas proposé", (await p.locator("[data-avr]").count()) === 2 && /pas répondu/.test(await p.innerText(".avq")));
    await p.click('[data-avr="Il y a une erreur"]');
    await p.click("#avgo");
    await p.waitForSelector("#avf .good");
    t("test de niveau : réponse donnée, aucune", /Réponse donnée : aucune/.test(o.texte()));
    await p.click("#avf .go2");
    await p.waitForTimeout(80);
    await p.keyboard.press("Enter");
    t("et le test continue", await p.locator("#tans").isEnabled());
    t("0 erreur", !o.errs.length);
    await o.close();
  },
  async vieux(t) {
    /* iOS 15.0 à 15.3 : pas de <dialog> ; petit écran */
    const o = await go({ viewport: { width: 320, height: 568 } }),
      p = o.page;
    await o.ctx.addInitScript(() => {
      delete HTMLDialogElement.prototype.showModal;
      delete HTMLDialogElement.prototype.close;
      if (!localStorage.getItem("fiches-avis")) localStorage.setItem("fiches-avis", '{"abîmé":');
    });
    await p.goto(o.url);
    t("fermée, elle ne se voit pas", !(await o.ouverte()) && !(await p.locator("#fdlg").isVisible()));
    await p.click("#chan [data-avis]");
    const b = await p.locator("#avd").boundingBox();
    t("ouverte, elle tient dans un petit écran", b.x >= 0 && b.x + b.width <= 320 && b.y >= 0 && b.y + b.height <= 568);
    t("rien ne déborde", await p.evaluate(() => document.getElementById("avd").scrollWidth <= document.getElementById("avd").clientWidth && document.documentElement.scrollWidth <= innerWidth));
    await p.fill("#avm", "Depuis un vieil iPhone");
    await p.locator("#avgo").scrollIntoViewIfNeeded();
    await p.click("#avgo");
    await p.waitForSelector("#avf .good");
    t("l'envoi marche", /vieil iPhone/.test(o.texte()));
    await p.click("#avf .go2");
    t("elle se ferme", !(await o.ouverte()));
    t("0 erreur", !o.errs.length);
    await o.close();
  },
};

L.lance(T, "case « Donner mon avis »");
