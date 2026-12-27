/* Les écrans à parcourir pour tests/textes.js, du plus vu au moins vu. */
const { scene, F, EXEC, lire, ajoute } = require("./textes-parcours.js");
const deja = (cls, plus = {}) => ({ "fiches-accueil": { vu: 1, ...(cls ? { cls } : {}), ...plus }, "fiches-chantier": "1" });
const NIV = `{nb:3,fr:2,pr:2,do:2,li:1,eq:1,fo:0,ge:2}`;
const place = `T("nouveau")("MOI");Object.assign(T("me")(),{niv:${NIV},sur:{nb:0,fr:1},nivD:T("today")(),xp:240});T("saveP")();`;
const F3 = "?feuille=" + encodeURIComponent(EXEC) + "#entrainement";
const S = [];
const sc = (nom, opt, f) => S.push([nom, opt, f]);

/* ---- accueil : le pitch, la question, et chaque chemin jusqu'à la feuille ---- */
const AC = (p) => (e) => p.lis("accueil", "Accueil › " + e, "", { racine: "#guide" });
const fini = async (p, e) => { const A = AC(p); await A(e); await p.click(".gflip"); await A(e + ", au dos"); await p.T(`T("G").fait=true;T("G").url="blob:x";T("renderGuide")()`); await A(e + ", après impression"); await p.va(); };
sc("accueil", {}, async (p) => {
  const A = AC(p), aller = (k) => p.T(`T("vers")("${k}")`);
  await p.va(); await p.lis("accueil", "Accueil, première visite", "", { racine: "header,.chan,#guide" });
  await aller("jour"); await A("M'entraîner chaque jour"); await p.va();
  await aller("chap"); await A("Reprendre un chapitre"); await p.va();
  await aller("prep"); await A("Préparer un contrôle ou le brevet"); await p.click('[data-g="blanc"]'); await fini(p, "Un brevet blanc");
  await aller("feuille"); await A("Imprimer une feuille"); await p.click('[data-g="unchap"]'); await A("Quel chapitre"); await p.click('[data-g="chap"][data-v="s3"]'); await fini(p, "Fiche d'un chapitre");
  await p.T(`T("AC").nb=1`); await aller("fiche"); await p.click('[data-g="chap"][data-v="r5"]'); await A("Fiche d'un chapitre, un seul exemplaire"); await p.T(`T("AC").nb=0`); await p.va();
  await aller("test"); await A("Quelle classe"); await p.va();
  await aller("feuille"); await p.click('[data-v="troisieme"]'); await fini(p, "Ta feuille");
  await aller("mois"); await fini(p, "Un mois de feuilles");
  await aller("classe"); await p.click('[data-g="chap"][data-v="r4"]'); await fini(p, "Une fiche par élève");
  await aller("test"); await fini(p, "Test A"); await aller("test"); await p.click('[data-g="ab"]'); await fini(p, "Test B");
});
for (const [k, code] of [["séance commencée", place + `T("startJour")();const l=T("TS").les;l.i=2;l.log=[{ok:true,c:"r1",k:"q"}];T("gardeLec")()`], ["test en pause", `T("nouveau")("MOI");T("me")().enc={...T("newTest")(.9,1),n:7};T("saveP")()`], ["une question faite", `T("nouveau")("AB");T("PR").list.LM={...T("me")()};T("me")().enc={...T("newTest")(.9,1),n:1};T("saveP")()`], ["séance du jour", place + `T("PR").list.LM=T("PR").list.MOI;T("PR").cur="LM";T("saveP")()`], ["dernier chapitre", ""]])
  sc("retour, " + k, { memoire: deja("troisieme", { der: "r8" }) }, async (p) => { await p.va(); if (code) await p.T(code); await p.va(); await p.lis("accueil", "Accueil au retour : " + k, "", { racine: "header,#guide" }); });
sc("pourquoi", { memoire: deja() }, async (p) => { await p.va("#pourquoi"); await p.lis("accueil", "Comment on avance ici", "#pourquoi", { racine: "#hero,.shop" }); });
/* le programme de chaque année, toutes les notions ouvertes ; puis les liens « Voir en images » de chaque chapitre */
for (const [c, n] of [["sixieme", "6e"], ["cinquieme", "5e"], ["quatrieme", "4e"], ["troisieme", "3e"], ["seconde", "2nde"]])
  sc("programme " + n, { memoire: deja() }, async (p) => { await p.va("#programme-" + c); await p.evaluate(() => document.querySelectorAll(".pgm details").forEach((d) => (d.open = true))); await p.lis("programme", "Programme › " + n, "#programme-" + c, { racine: "#hero,.shop", sauf: ".att p,.nt input" }); }); /* sans les phrases officielles, qui ne se corrigent pas */
sc("voir en images", { memoire: deja() }, async (p) => {
  await p.va("#programme-seconde"); await p.T(`document.getElementById("catalog").innerHTML=T("CK").map(c=>T("voirHTML")(c,"Voir en images")).join("")`);
  await p.evaluate(() => document.querySelectorAll("#catalog details").forEach((d) => (d.open = true))); await p.lis("programme", "« Voir en images »", "", { racine: "#catalog" });
});
sc("feuille en cours", { memoire: deja("troisieme") }, async (p) => {
  await p.va("#troisieme"); await p.T(`T("add")("r8",2)`); await p.lis("fiches", "Barre « Ma feuille »", "#troisieme", { racine: ".fbar,#toast" });
  await p.T(`T("add")("r5",1)`); await p.lis("fiches", "Barre « Ma feuille »", "#troisieme", { racine: ".fbar,#toast" }); await p.click("#fopen"); await p.waitForTimeout(150); await p.lis("fiches", "Fenêtre « Ma feuille »", "#troisieme", { racine: "#fdlg" });
  await p.click("#fclear"); await p.waitForTimeout(80); await p.lis("fiches", "Fenêtre « Ma feuille », vide", "#troisieme", { racine: "#fdlg" });
});

/* ---- s'entraîner ---- */
const TR = (p, e, o) => p.lis("entrainer", "S'entraîner › " + e, "#entrainement", { racine: "#hero,#tin,.toast.on,#live", ...o });
sc("départ", { memoire: deja() }, async (p) => { await p.va("#entrainement"); await TR(p, "départ"); await p.fill("#tini", "12"); await p.click("#tstart"); await TR(p, "départ, initiales mal écrites"); });
sc("départ, déjà quelqu'un sur l'appareil", { memoire: { "fiches-chantier": "1" } }, async (p) => { await p.va("#entrainement"); await TR(p, "départ"); await p.T(`T("nouveau")("AB");T("PR").cur="";T("saveP")()`); await p.va("#entrainement"); await TR(p, "départ, déjà un élève"); await p.fill("#tini", "AB"); await p.click("#tstart"); await TR(p, "départ, initiales déjà prises"); });
sc("chapitre demandé", { memoire: { "fiches-chantier": "1" } }, async (p) => { await p.va("#entrainement"); await p.T(`T("nouveau")("AB");T("PR").cur="";T("saveP")();T("TS").apres="r5";T("renderTrain")()`); await TR(p, "départ, chapitre demandé"); await p.T(`T("TS").apres="x7";T("renderTrain")()`); await TR(p, "départ, tables demandées"); });
sc("test de niveau", { memoire: deja() }, async (p) => {
  await p.va("#entrainement"); await p.click("#tstart"); await TR(p, "test de niveau"); await p.click("#tform .go2"); await TR(p, "test de niveau, réponse vide"); await p.click("#tskip"); await TR(p, "test de niveau, je ne sais pas"); await p.click("#tform .go2");
  for (let i = 0; i < 13; i++) { if (!(await p.locator("#tskip").count())) break; await p.click("#tskip"); await p.click("#tform .go2"); }
  if (await p.locator("#tskip").count()) await TR(p, "test de niveau, après 12 questions");
  for (let i = 0; i < 30 && (await p.locator("#tskip").count()); i++) { await p.click("#tskip"); await p.click("#tform .go2"); }
  await TR(p, "résultat du test, bases à reprendre"); await p.click("#tpath"); await TR(p, "parcours après le test");
});
sc("test réussi", { memoire: deja() }, async (p) => {
  await p.va("#entrainement"); await p.click("#tstart");
  for (let i = 0; i < 30 && (await p.locator("#tans").count()); i++) { const a = await p.T(`const P=T("TS").pl;return T("plainT")(P.q[1])`); await p.fill("#tans", i === 3 ? "987654" : a.includes("≈") ? a.split("≈ ")[1] : a); await p.press("#tans", "Enter"); if (i < 5) await TR(p, "test de niveau, correction"); if (await p.locator("#tform .go2").count()) await p.click("#tform .go2"); }
  await TR(p, "résultat du test, points forts");
});
sc("test en pause", { memoire: deja() }, async (p) => { await p.va("#entrainement"); await p.click("#tstart"); await p.click("#tskip"); await p.click("#tform .go2"); await p.click("#tquit"); await TR(p, "parcours, test en pause"); });
sc("parcours", { memoire: deja() }, async (p) => {
  await p.va("#entrainement"); await p.T(place + `T("renderTrain")()`); await TR(p, "parcours");
  for (const k of ["nb", "fr", "pr", "do", "li", "eq", "fo", "ge", "pb"]) { await p.click(`[data-ccl="${k}"]`); await TR(p, "choisir un chapitre", { racine: "#tch" }); }
  await p.click('[data-node="pb4"]'); await TR(p, "choisir un chapitre, problèmes", { racine: "#tch" }); await p.click('[data-ccl="ge"]'); await p.click('[data-node="r5"]'); await TR(p, "choisir un chapitre, ouvert", { racine: "#tch" });
  await p.click('[data-ccl="pr"]'); await p.click('[data-node="s4"]'); await TR(p, "choisir un chapitre, ouvert", { racine: "#tch" });
  /* un élève avancé dans l'année : révisions, erreurs, états de tous les chapitres */
  await p.T(`const u=T("me")(),j=T("jour")();u.sk.r1={lvl:2,h:[true,true,true,true],p:2,pd:"2026-01-02",v:1,S:3,D:5,j:j-30};u.sk.r2={lvl:1,h:[true,false,true],p:1,pd:"2026-01-02",v:1,S:9,D:5,j:j-1};u.sk.c4={lvl:0,h:[false],p:0};u.sk.s3={lvl:1,h:[true],p:0,v:1};u.er=[{c:"c4",q:"{1/2} + {1/4} =",a:"{3/4}",g:"2/6",d:"2026-01-02"},{c:"r1",q:"3 – 5 =",a:"–2",g:"2",d:"2026-01-03"}];u.vi=[{c:"c4",q:"{1/2} + {1/4} =",a:"{3/4}",g:"2/6",d:"2026-01-02",r:"2026-01-05"}];u.vn=7;u.days={[T("today")()]:2};T("ME").PRODUITS.forEach((k,i)=>{u.tb=u.tb||{};u.tb[k]=[i<26?20:2,5,j-9]});u.df=[["2026-01-01",12]];T("saveP")();T("renderTrain")()`);
  await TR(p, "parcours, plus tard dans l'année"); for (const k of ["nb", "fr"]) { await p.click(`[data-ccl="${k}"]`); await TR(p, "choisir un chapitre", { racine: "#tch" }); }
  await p.T(`const u=T("me")();u.er=u.er.slice(0,1);T("renderTrain")()`); await TR(p, "parcours, une question ratée"); await p.T(`const u=T("me")();u.sj=T("today")();u.vn=1;T("renderTrain")()`); await TR(p, "parcours, séance faite");
  await p.T(`const u=T("me")();T("startLesson")("s3");const l=T("TS").les;l.i=2;l.log=[{ok:true}];T("gardeLec")();T("TS").view="path";T("renderTrain")()`); await TR(p, "parcours, séance en cours");
  await p.T(`const u=T("me")();T("oubliLec")();for(const d of T("DOM"))u.niv[d.k]=d.R.length;u.er=[];u.sk={};u.sj="";T("renderTrain")()`); await TR(p, "parcours, tout est acquis");
});
sc("leçon", { memoire: deja("quatrieme") }, async (p) => {
  await p.va("#entrainement"); await p.T(place + `T("startLesson")("s3")`); await TR(p, "leçon, un exemple d'abord"); await p.click("#tform .go2"); await TR(p, "leçon, exemple à finir"); await p.click("#tform .go2"); await TR(p, "leçon, réponse vide");
  const juste = async () => { const a = await p.T(`const L=T("TS").les;return T("plainT")(L.qs[L.i][1])`); await p.fill("#tans", a.includes("≈") ? a.split("≈ ")[1] : a); await p.press("#tans", "Enter"); };
  await juste(); await TR(p, "leçon, bonne réponse"); await p.click("#tform .go2"); await TR(p, "leçon, une question"); await p.click("#taide"); await TR(p, "leçon, voir la méthode"); await p.fill("#tans", "987654"); await p.press("#tans", "Enter"); await TR(p, "leçon, réponse fausse"); await p.click("#tform .go2"); await p.click("#tskip"); await TR(p, "leçon, je ne sais pas"); await p.click("#tform .go2");
  for (let i = 0; i < 12 && (await p.locator("#tans").count()); i++) { await TR(p, "leçon, question jumelle"); await juste(); if (await p.locator("#tform .go2").count()) await p.click("#tform .go2"); }
  await p.waitForSelector(".score"); await TR(p, "bilan, leçon à reprendre");
});
for (const [n, faux, code] of [["sans faute", 0, `T("startLesson")("c1")`], ["une faute", 1, `T("startLesson")("c1")`], ["ratée", 9, `const u=T("me")();u.niv.fr=0;T("startLesson")("s3")`], ["ratée deux fois", 9, `const u=T("me")();u.sk.c1={lvl:0,h:[],p:0,ko:"2026-01-01",kn:2};T("startLesson")("c1")`], ["validée", 0, `const u=T("me")();u.sk.c1={lvl:1,h:[true,true,true,true],p:1,pd:"2026-01-01",v:1};T("startLesson")("c1")`],
  ["niveau gagné", 0, `const u=T("me")();u.niv.eq=1;u.sk.l1={lvl:1,h:[true,true,true,true],p:1,pd:"2026-01-01",v:1};T("startLesson")("l1")`], ["séance du jour", 2, `const u=T("me")(),j=T("jour")();u.sk.r1={lvl:2,h:[true,true,true,true],p:2,pd:"2026-01-02",v:1,S:3,D:5,j:j-30};u.sk.r2={lvl:2,h:[true,true,true,true],p:2,pd:"2026-01-02",v:1,S:3,D:5,j:j-40};u.er=[{c:"c4",q:"{1/2} + {1/4} =",a:"{3/4}",g:"2/6",d:"2026-01-02"},{c:"c1",q:"2 + 3 × 4 =",a:"14",g:"20",d:"2026-01-02"}];T("startJour")()`], ["séance mélangée", 1, `T("startLesson")(null)`], ["problèmes", 1, `T("startLesson")("pb4")`]])
  sc("bilan " + n, { memoire: deja("quatrieme") }, async (p) => {
    await p.va("#entrainement"); await p.T(place + code); let f = faux;
    for (let i = 0; i < 40 && !(await p.locator(".score").count()); i++) {
      if (await p.locator("#tans").count()) { if (i < 9) await TR(p, "leçon, une question"); if (n === "problèmes" && (await p.locator("#taide").count())) { await p.click("#taide"); await TR(p, "problème, voir un schéma"); } const a = await p.T(`const L=T("TS").les,q=L.qs[L.i];return q.pb?q.pb.nu:T("plainT")(q[1])`); if (f-- > 0) { if (i % 2) await p.click("#tskip"); else { await p.fill("#tans", "987654"); await p.press("#tans", "Enter"); } } else { await p.fill("#tans", a.includes("≈") ? a.split("≈ ")[1] : a); await p.press("#tans", "Enter"); } if (i < 9) await TR(p, "leçon, correction"); }
      else if (i < 9) await TR(p, "leçon, un exemple d'abord");
      if (await p.locator("#tform .go2").count()) await p.click("#tform .go2"); await p.waitForTimeout(15);
    }
    await TR(p, "bilan, " + n);
  });
sc("tables", { memoire: deja("quatrieme") }, async (p) => {
  await p.va("#entrainement"); await p.T(place + `T("startTables")(false)`); await TR(p, "tables"); await p.fill("#tans", "1"); await p.press("#tans", "Enter"); await TR(p, "tables, erreur"); await p.fill("#tans", await p.T(`return T("TS").tab.q[1]`)); await p.click("#tskip"); await TR(p, "tables, je ne sais pas");
  for (let i = 0; i < 40 && (await p.locator("#tans").count()); i++) { await p.fill("#tans", await p.T(`return T("TS").tab.q[1]`)); await p.waitForTimeout(20); } await TR(p, "tables, bilan");
  await p.T(`const u=T("me")(),j=T("jour")();T("ME").PRODUITS.forEach(k=>{u.tb[k]=[20,5,j-1]});T("startTables")(false)`); for (let i = 0; i < 40 && (await p.locator("#tans").count()); i++) { await p.fill("#tans", await p.T(`return T("TS").tab.q[1]`)); await p.waitForTimeout(20); } await TR(p, "tables, bilan, tout est su");
  for (const k of [0, 3]) { await p.T(`const u=T("me")();u.df=${k ? '[["2026-01-01",2]]' : "[]"};T("startTables")(true)`); await TR(p, "défi d'une minute"); for (let i = 0; i < k; i++) { await p.fill("#tans", await p.T(`return T("TS").tab.q[1]`)); await p.waitForTimeout(20); } await p.T(`T("TS").tab.fin=0;T("tabNext")()`); await p.waitForTimeout(40); await TR(p, "défi d'une minute, bilan"); }
  /* le moyen de retrouver chaque produit */
  await p.T(`T("startTables")(false)`); for (let i = 0; i < 36; i++) { await p.T(`const X=T("TS").tab,k=T("ME").PRODUITS[${i}],f=T("ME").facteurs(k);X.k=k;X.q=[f[0]+" × "+f[1]+" =",String(f[0]*f[1])];X.fb={g:"1"};T("renderTrain")()`); await TR(p, "tables, erreur"); }
});

/* ---- pages ---- */
for (const [h, partie, nom] of [["fiches", "fiches", "Tables et bases"], ["sixieme", "fiches", "Fiches de 6e"], ["cinquieme", "fiches", "Fiches de 5e"], ["quatrieme", "fiches", "Fiches de 4e"], ["troisieme", "fiches", "Fiches de 3e"], ["seconde", "fiches", "Fiches de 2nde"], ["brevet", "brevet", "Page Brevet"], ["tout", "carte", "Tout le site"], ["cours", "apart", "Page Cours"], ["aide", "aide", "Mode d'emploi"], ["suivi", "comptes", "Suivre mes élèves"], ["exemple-r8-12", "entrainer", "Un exemple corrigé"]])
  sc("page " + nom, { memoire: deja("troisieme") }, async (p) => { await p.va("#" + h); await p.lis(partie, nom, "#" + h, { racine: "header,#hero,#mix,.shop,#train,.foot", sauf: "#qb,.qbox" }); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(80); await p.lis(partie, nom + ", au téléphone", "#" + h, { racine: "header,#hero,#mix,.shop,#train,.foot", sauf: "#qb,.qbox" }); await p.setViewportSize({ width: 1280, height: 900 }); if (h === "troisieme") { await p.click('[data-mfmt="long"]'); await p.lis(partie, nom, "#" + h, { racine: "#mix" }); await p.T(`T("HIST").r8={n:1,last:"2026-01-01"};T("renderCatalog")()`); await p.lis(partie, nom + ", à refaire", "#" + h, { racine: ".due" }); } });
/* la carte : les phrases du programme sont des textes officiels, relevées à part */
sc("carte", { memoire: deja() }, async (p) => {
  await p.va("#carte"); await p.lis("carte", "Carte des maths", "#carte", { racine: "#hero,.shop", sauf: ".kx" }); /* les noms des notions sont relevés avec le programme */
  for (const c of ["a1", "r5", "s8", "l2"]) { await p.va("#carte-" + c); await p.lis("carte", "Carte, un chapitre", "#carte-" + c, { racine: "#kd", sauf: ".att p" }); }
  for (const c of ["6med", "6mot"]) { await p.va("#carte-" + c); await p.lis("carte", "Carte, une notion à apprendre ailleurs", "#carte-" + c, { racine: "#kd", sauf: ".att p,.kl,.vl,h3" }); }
  await p.va("#carte-l2"); await p.click(".att summary"); await p.lis("carte", "Carte, ce que demande le programme", "#carte-l2", { racine: ".att summary,.att a" });
  await p.setViewportSize({ width: 390, height: 844 }); await p.va("#carte"); await p.lis("carte", "Carte, au téléphone", "#carte", { racine: "#hero,.shop", sauf: ".kx" }); await p.setViewportSize({ width: 1280, height: 900 });
  const A = JSON.parse(await p.T(`return JSON.stringify(window.Attendus)`));
  for (const c in A.ch) for (const [k, n, t] of A.ch[c]) ajoute({ m: t, s: "texte officiel", partie: "apart", lieu: "Texte officiel › " + A.textes[k][0] + ", page " + n, lien: "#carte-" + c });
  for (const c in A.notes) ajoute({ m: A.notes[c], s: "note", partie: "carte", lieu: "Carte, note sur le programme", lien: "#carte-" + c });
  await p.T(place); await p.va("#carte"); await p.lis("carte", "Carte, après le test", "#carte", { racine: ".shop", sauf: ".kx" }); await p.T(`T("PR").list.AB=T("PR").list.MOI;T("PR").cur="AB";T("renderCatalog")()`); await p.lis("carte", "Carte, après le test", "#carte", { racine: ".klg" });
});
sc("flash", { memoire: deja("troisieme") }, async (p) => {
  const L = (e) => p.lis("flash", "Questions flash" + e, "#flash", { racine: "#hero,.shop,#proj" }); await p.va("#flash"); await L(""); await p.click('[data-fall="0"]'); await L(", aucun chapitre"); await p.click('[data-fall="1"]'); await p.click("#flgo"); await L(", projetées"); await p.keyboard.press(" "); await L(", réponse"); await p.keyboard.press("s"); await L(", solution");
  for (let i = 0; i < 14; i++) await p.keyboard.press(" "); await L(", fin de la série"); await p.keyboard.press("Escape"); await p.click('[data-fm="toutes"]'); await p.click("#flgo"); await L(", toutes ensemble"); await p.keyboard.press(" "); await L(", toutes ensemble, réponses");
});
sc("recherche", { memoire: deja("troisieme") }, async (p) => { await p.va("#troisieme"); for (const q of ["fractions", "cours", "annales", "flash", "carte", "suivi", "test", "mode emploi", "sources", "séance", "brevet", "en ligne", "zzzz"]) { await p.fill("#q", q); await p.waitForTimeout(170); await p.lis("carte", "Recherche", "", { racine: "#sres", sauf: /^(cours|annales|flash|carte|suivi|mode emploi|sources|séance|en ligne)$/.test(q) ? "" : ".hit small,.hit b" }); } });
sc("avis", { memoire: deja("troisieme") }, async (p) => {
  const L = (e) => p.lis("aide", "Case « Donner mon avis »" + e, "", { racine: "#avd,.avl", sauf: ".avq" }); await p.va("#aide"); await p.T(`T("AVIS").f="X";T("AVIS").q="1";T("renderCatalog")()`); await p.lis("aide", "Mode d'emploi", "#aide", { racine: "#a-projet,#a-vie,#a-pb" }); await p.T(`T("avisOuvre")()`); await L(""); await p.click("#avgo"); await L(", vide"); await p.locator("#avd [data-avr]").first().click(); await L(", élève"); await p.click("#avgo"); await L(", élève"); await p.fill("#avm", "x"); await p.click("#avgo"); await p.waitForTimeout(250); await L(", sans réseau");
  for (const s of ["ok", "garde"]) for (const r of ["Élève", "Parent"]) { await p.T(`T("AV").s="${s}";T("AV").r="${r}";T("avisRend")()`); await L(", envoyé"); } await p.T(`T("avisFile").length=0;T("AV").s="ok";T("fermeD")(T("$")("avd"))`); await p.va("#entrainement"); await p.T(`T("AVIS").f="X";T("AVIS").q="1";` + place + `T("startLesson")("c1");const l=T("TS").les;l.i=1;T("repondre")("987654")`);
  await TR(p, "leçon, signaler une question"); await p.click('[data-avis="q"]'); await L(", question signalée"); await p.click("#avgo"); await L(", question, vide"); for (const s of ["ok", "garde"]) { await p.T(`T("AV").s="${s}";T("avisRend")()`); await L(", question, envoyé"); } await p.T(`T("TS").les.fb.av=1;T("renderTrain")()`); await TR(p, "leçon, question signalée"); await p.T(`T("AV").s="";T("AV").q.g="";T("avisRend")()`); await L(", question sans réponse");
});
/* messages qui dépendent d'une panne ou d'un hasard */
sc("messages", { memoire: deja("quatrieme") }, async (p) => {
  await p.va("#entrainement"); await p.T(place + `T("startLesson")("s3")`);
  for (const t of ["n", "h", "p", "i", "c", "x", "e", "f"]) { await p.T(`const L=T("PB");let q=null;for(const cl of[6,5,4,3,2])for(let m=0;m<40&&!q;m++)for(let g=1;g<9&&!q;g++){let z=null;try{z=T("pbQ")("#"+cl+"."+m+"."+g)}catch(e){}if(z&&T("GENPB")(z.pb)==="${t}")q=z}if(q){const l=T("TS").les;l.qs[0]=T("genre")(q,"q");l.i=0;l.fb=null;T("renderTrain")()}`); await TR(p, "problème, comment écrire la réponse", { racine: "#tin .hint,.prog" }); }
  await p.T(`const l=T("TS").les,q=T("mkQ")("c4");l.qs[0]=T("genre")(q,"er",{d:"2026-01-02",g:"2/6"});l.fb={ok:true,g:"1"};T("renderTrain")()`); await TR(p, "leçon, erreur rattrapée");
  await p.T(`const l=T("TS").les;l.qs[0]=T("genre")(T("pbQ")("#4.3.5"),"pb");l.fb=null;T("renderTrain")()`); await TR(p, "leçon, un problème");
  for (let m = 1; m < 13; m++) ajoute({ m: "Le " + (await p.T(`return T("dateFr")("2026-${String(m).padStart(2, "0")}-04")`)), s: "texte", partie: "entrainer", lieu: "S'entraîner › dates", lien: "#entrainement" });
  const E = await p.T(`return Object.values(T("ERR"))`); for (const e of E) ajoute({ m: String(e), s: "message", partie: "comptes", lieu: "Compte, message d'erreur", lien: "" });
  const X = await p.T(`const o=[];for(const cl of[6,5,4,3,2])for(let m=0;m<40;m++)for(let g=1;g<25;g++){let q=null;try{q=T("PB").lire("#"+cl+"."+m+"."+g)}catch(e){}if(!q)break;const v=String(Math.abs(q.v)).replace(".",",");for(const r of[v,v+" et 3",v+" kg",v+" cm",v+" €","le "+v,"15.30","1530",v+" litres"]){let J=null;try{J=T("PB").juste(q,r)}catch(e){}if(J&&J.mot)o.push([J.mot,q.t,r,"#exemple-pb"+cl+"-"+m+"-"+g])}}return o`);
  for (const [t, q, r, l] of X) ajoute({ m: t, s: "écriture", partie: "conseils", lieu: "Conseil d'écriture, problème", lien: l, q: q.replace(/[\u{F0000}-\u{10FFFD}]/gu, "") + "   (l'élève répond " + r + ")" });
});
/* états rares du parcours */
sc("parcours, états rares", { memoire: deja("quatrieme") }, async (p) => {
  await p.va("#entrainement");
  await p.T(place + `const u=T("me")();u.enc={...T("newTest")(.9,1),n:14};T("saveP")();T("renderTrain")()`); await TR(p, "parcours, test à reprendre");
  await p.click("#tplace"); await TR(p, "test de niveau, point de départ déjà trouvé"); await p.click("#tquit");
  await p.T(`const u=T("me")();u.enc=null;u.niv={};T("DOM").forEach(d=>u.niv[d.k]=d.R.length);u.cls="seconde";u.sur={};for(const c of Object.keys(T("POS")))u.sk[c]={lvl:4,h:[true,true],p:2,pd:T("today")(),v:1,S:300,D:3,j:T("jour")()};for(let k=2;k<7;k++)u.sk["pb"+k]={lvl:4,h:[true,true],p:2,pd:T("today")(),v:1,S:300,D:3,j:T("jour")()};u.er=[];T("saveP")();T("renderTrain")()`); await TR(p, "parcours, rien à revoir");
  await TR(p, "mon niveau, compétence par compétence", { racine: ".nv", sauf: "#qb" });
  await p.click('[data-ccl="nb"]'); await p.locator("#tch [data-node]").first().click(); await TR(p, "choisir un chapitre, déjà su", { racine: "#tch" });
  await p.T(`const u=T("me")();u.niv={nb:0,fr:0,pr:0,do:0,li:0,eq:0,fo:0,ge:0};u.sur={nb:0,eq:0};u.sk={};u.ses=[T("today")()];T("saveP")();T("renderTrain")()`); await TR(p, "parcours, tout début"); await TR(p, "mon niveau, compétence par compétence", { racine: ".nv", sauf: "#qb" });
  await p.T(`const u=T("me")();u.niv=${NIV};u.sur={nb:0,fr:1};u.xp=10;u.days={[T("today")()]:1};u.sk={c1:{lvl:4,h:[true,true],p:1,pd:"2026-01-02",v:1,S:300,D:3,j:T("jour")()}};T("saveP")();T("renderTrain")()`); await TR(p, "parcours, une seule réussite"); await TR(p, "mon niveau, compétence par compétence", { racine: ".nv", sauf: "#qb" });
  /* une seule réussite : les mêmes phrases au singulier */
  await p.T(`const u=T("me")();u.niv=${NIV};u.sk={c1:{lvl:1,h:[true],p:2,pd:"2026-01-02",v:1,S:3,D:5,j:T("jour")()-9}};u.xp=1;u.jrs=[T("today")()];T("saveP")();T("renderTrain")()`); await TR(p, "parcours, premiers progrès");
  for (const [n, vi] of [["une question", `{d:"2026-01-02",g:"2/6",c:"c4",q:"{1/2} + {1/4} =",a:"{3/4}"}`], ["un problème", `{d:"2026-01-02",g:"9",c:"pb4",q:"#4.3.5",a:"12"}`]]) { await p.T(`T("startJour")();const l=T("TS").les;l.vi=[${vi}];l.log=l.qs.map((q,i)=>({ok:i!==0,c:q.pb?"pb4":(q[2]||"c1"),k:"q",q:q[0],a:q[1],g:"9"}));l.i=l.qs.length-1;l.fb={ok:true,g:"1"};try{T("endLesson")()}catch(e){}T("renderTrain")()`); await TR(p, "bilan, erreur rattrapée : " + n); }
});
/* messages du téléchargement, dans tous les cas */
sc("téléchargement", { memoire: deja("troisieme") }, async (p) => {
  await p.va("#troisieme");
  const M = await p.T(`const out=[],say=t=>out.push(t),L=[{code:"r8",f:[T("fiche")("r8")]}],j=window.jspdf;return(async()=>{const S=T("savePDF");window.jspdf=null;await S(L,say);window.jspdf=j;await S(L,say);window.claude={};T("dl=null");await S(L,say);for(const x of["saved","sent"]){window.__d={save:async()=>({status:x})};T("dl=window.__d");await S(L,say)}for(const c of["declined","rate_limited","host_unavailable","autre"]){window.__d={save:async()=>{throw{code:c}}};T("dl=window.__d");await S(L,say)}return out})()`);
  for (const m of new Set(M)) ajoute({ m, s: "message", partie: "fiches", lieu: "Imprimer, message en bas de l'écran", lien: "#troisieme" });
  await p.T(`delete window.claude;T("add")("r8",60);T("add")("r5",60);T("add")("r4",12)`); await p.lis("fiches", "Barre « Ma feuille »", "#troisieme", { racine: ".fbar,#toast" });
  await p.va("#accueil"); await p.lis("accueil", "Accueil au retour, feuille commencée", "", { racine: "#guide" });
});
/* le problème du jour absent (js/problemes.js n'a pas chargé) : rien à revoir, et la séance imprimée propose d'inventer un problème */
sc("sans les problèmes", { memoire: deja("troisieme") }, async (p, ctx) => {
  await ctx.route("**/js/problemes.js*", (r) => r.abort()); await p.va("#entrainement");
  await p.T(place + `const u=T("me")();u.niv={};T("DOM").forEach(d=>u.niv[d.k]=d.R.length);u.sur={};u.sk={r1:{lvl:4,h:[true,true],p:2,pd:"2026-01-02",v:1,S:300,D:3,j:T("jour")()}};T("saveP")();T("renderTrain")()`); await TR(p, "parcours, rien à revoir");
  await p.T(`const z=document.createElement("div");z.id="zone";document.body.appendChild(z);z.innerHTML=T("seances")("troisieme",T("mixCodes")(),1).map(o=>T("sheetHTML")([{code:"seance",ops:o}],false)+T("sheetHTML")([{code:"seance",ops:o}],true)).join("")`); await p.lis("fiches", "Séance mélangée imprimée", "#troisieme", { racine: "#zone", feuilles: true, sauf: ".dq,.drep" });
});
sc("exemple et feuille", { memoire: deja() }, async (p) => { for (const [h, l] of [["feuille-r8-3", "Une feuille et son corrigé"], ["feuille-tA3-1", "Un test et son corrigé"], ["feuille-b1-3", "Un brevet blanc et son corrigé"], ["exemple-r8-12", "Un exemple corrigé"]]) { await p.va("#" + h); await p.lis("fiches", l, "#" + h, { racine: "#hero,.fvue,.exv .dact", sauf: ".sheet,#nav" }); } });
sc("encadrements", { memoire: deja() }, async (p) => { await p.va("#fiches"); const B = p.locator("#p-enc .nots input"); for (const i of [0, 1, 0]) { await B.nth(i).click({ force: true }); await p.lis("fiches", "Encadrements", "#fiche-e1", { racine: "#p-enc" }); } });
sc("séance longue dans ma feuille", { memoire: deja("cinquieme") }, async (p) => { await p.va("#cinquieme"); await p.T(`T("regMix")("m:c1.c2.c4.c7");T("add")("m:c1.c2.c4.c7",1);T("add")("b2",1);T("renderCart")()`); await p.click("#fopen"); await p.waitForTimeout(150); await p.click("#fprev").catch(() => {}); await p.lis("fiches", "Fenêtre « Ma feuille », séance longue et brevet", "#cinquieme", { racine: "#fdlg", sauf: ".sheet" }); });
/* une série de questions flash, jusqu'à la fin */
sc("flash, toute la série", { memoire: deja("troisieme") }, async (p) => {
  await p.va("#flash"); await p.T(`T("FE")&&0`).catch(() => {});
  for (const mode of ["une", "toutes"]) {
    await p.va("#flash"); await p.T(`T("FL").mode="${mode}";T("renderFlash")&&T("renderFlash")()`).catch(() => {});
    await p.locator("#hero .go2,.shop .go2").first().click(); await p.waitForTimeout(80);
    for (let i = 0; i < 26; i++) { await p.lis("flash", "Questions flash, au tableau", "#flash", { racine: "#proj" }); if (mode === "toutes" && i === 1) { const v = p.locator('#proj [data-pj^="v"]').first(); if (await v.count()) { await v.click(); await p.lis("flash", "Questions flash, au tableau", "#flash", { racine: "#proj" }); } } const b = p.locator('#proj [data-pj="rep"],#proj [data-pj="suiv"],#proj [data-pj="fin"]').first(); if (!(await b.count())) break; await b.click(); }
  }
});
sc("effacer", { memoire: deja() }, async (p) => { await p.va("#aide"); await p.T(`document.getElementById("a-vie").open=true`); await p.click("[data-raz]"); await p.lis("aide", "Mode d'emploi, effacer", "#aide", { racine: "#a-vie" }); });
sc("pages de secours", {}, async (p) => { await p.va(); await p.evaluate(() => { const v = document.getElementById("vieux"); v.hidden = false; }); await p.lis("carte", "Navigateur trop ancien", "", { racine: "#vieux" }); });

/* ---- comptes, lien d'un professeur ---- */
const CP = (p, e) => p.lis("comptes", e, "", { racine: "#tin,.toast.on" });
const gs = () => F(lire("google/script.gs"));
sc("lien d'un professeur", { google: gs() }, async (p) => {
  await p.va(); await p.goto(p.url().split("?")[0] + F3); await p.waitForSelector("#askok"); await CP(p, "Lien d'un professeur, demande d'accord"); await p.T(`T("nouveau")("MOI");T("renderTrain")()`); await CP(p, "Lien d'un professeur, initiales demandées"); await p.click("#askok"); await CP(p, "Lien d'un professeur, initiales demandées"); await p.T(`T("PR").list={};T("PR").cur="";T("saveP")();T("renderTrain")()`); await p.click("#askok"); await p.waitForSelector(".cpt"); await CP(p, "Créer un compte");
  await p.click("#fccre .go2"); await CP(p, "Créer un compte, initiales oubliées"); await p.click('[data-vc="entrer"]'); await CP(p, "Se connecter"); await p.click("#fcent .go2"); await p.waitForTimeout(100); await CP(p, "Se connecter, champs vides"); await p.fill("#cid", "AB123"); await p.fill("#ccode", "citron nuage lampe"); await p.click("#fcent .go2"); await p.waitForTimeout(250); await CP(p, "Se connecter, inconnu");
  p.net.off = true; await p.click("#fcent .go2"); await p.waitForTimeout(250); await CP(p, "Se connecter, sans réseau"); p.net.off = false; await p.click('[data-vc="creer"]'); await p.fill("#tini", "AB"); await p.click("#fccre .go2"); await p.waitForSelector(".cid"); await CP(p, "Compte créé"); await p.click("#cpok"); await p.click("#tquit"); await p.waitForTimeout(300); await CP(p, "Mon compte"); await p.click("#cpdel"); await CP(p, "Mon compte, suppression");
  await p.T(`T("startLesson")("c1")`); await p.T(`const l=T("TS").les;l.i=l.qs.length-1;l.log=l.qs.map(q=>({q:q[0],t:q[0],r:q[3],a:q[1],g:"1",ok:true,c:q[2],k:"q"}));l.ch={c1:[5,5]};l.fb={ok:true,g:"1"};return 1`); await p.click("#tform .go2"); await p.waitForTimeout(300); await CP(p, "Résultat envoyé"); p.net.off = true; await p.T(`T("startLesson")("c1");const l=T("TS").les;l.i=l.qs.length-1;l.ch={c1:[5,5]};l.fb={ok:true,g:"1"};T("renderTrain")()`); await p.click("#tform .go2"); await p.waitForTimeout(300); await CP(p, "Résultat pas envoyé"); await p.click("#tpath"); await p.waitForTimeout(200); await CP(p, "Mon compte, sans réseau");
  for (const k of ["compte", "reseau"]) { await p.T(`T("SY").ko="${k}";T("SY").txt=T("SY").txt||"x";T("renderTrain")()`); await CP(p, "Mon compte, souci"); }
});
/* comptes : messages de panne et de sauvegarde */
sc("comptes, messages", { google: gs(), memoire: deja("troisieme") }, async (p) => {
  await p.va("#entrainement");
  const D = async (t) => ajoute({ m: String(t), s: "message", partie: "comptes", lieu: "Compte et suivi, message", lien: "" });
  for (const t of await p.T(`const R=T("RES_OK"),o=[R({ok:1}),R({err:"reseau"}),R({err:"x"}),R({}),T("err")({err:"inconnue"})];const f=Object.getOwnPropertyDescriptor(Navigator.prototype,"onLine");Object.defineProperty(navigator,"onLine",{get:()=>false,configurable:true});o.push(R({err:"reseau"}));delete navigator.onLine;return o`)) await D(t);
  await D(await p.T(`T("ASK='x'");const t=T("noSheet")();T("ASK=''");return t`));
  /* comptes ouverts à tous : prévu, pas encore en service */
  await p.T(`T("BASE='${EXEC}'");T("nouveau")("MOI");T("saveP")();T("renderTrain")()`); await p.lis("comptes", "Parcours, comptes ouverts à tous (pas encore en service)", "", { racine: "#tin" });
  for (const b of ["[data-vc=creer]", "[data-vc=entrer]"]) if (await p.locator(b).count()) { await p.locator(b).first().click(); await p.waitForTimeout(60); await p.lis("comptes", "Compte ouvert à tous (pas encore en service)", "", { racine: "#tin" }); const R = p.locator("[data-vc='']"); if (await R.count()) await R.first().click(); }
  await p.T(`T("BASE=''");T("renderTrain")()`);
  await p.T(`T("avisOuvre")();T("AV").t="Il manque une fiche.";T("AV").r="Parent";T("AV").q={h:"3 × 4 =",e:"3 × 4 =",a:"12",g:"7",c:"a4",b:"3 × 4 ="}`); await p.T(`return T("avisTexte")()`).then((t) => ajoute({ m: t, s: "texte", partie: "aide", lieu: "Message que reçoit l'auteur du site", lien: "#aide" }));
  await p.T(place + `T("avisOuvre")()`); await p.lis("aide", "Donner mon avis, élève", "#aide", { racine: "#avd" });
  await p.T(`T("AV").q=null;T("avisOuvre")({h:"3 × 4 =",g:""})`).catch(() => {}); await p.lis("aide", "Signaler une question sans avoir répondu", "#aide", { racine: "#avd" });
});
sc("sans compte", { google: gs() }, async (p) => { await p.va(); await p.goto(p.url().split("?")[0] + F3); await p.click("#askok"); await p.click('[data-vc="sans"]'); await CP(p, "Essayer sans compte"); await p.fill("#tini", "AB"); await p.click("#tstart"); await p.click("#tquit"); await CP(p, "Parcours, compte proposé"); await p.click("#tswitch"); await CP(p, "Créer un compte, déjà commencé"); await p.fill("#tini", "AB"); await p.locator("#fccre .go2").click(); await p.waitForTimeout(150); await CP(p, "Créer un compte, initiales prises"); });
sc("autre feuille", { google: gs(), memoire: { ...deja(), "fiches-feuille": EXEC.replace("PROF01", "PROF99"), "fiches-feuille-ok": EXEC.replace("PROF01", "PROF99") } }, async (p) => { await p.va(); await p.goto(p.url().split("?")[0] + F3); await p.waitForSelector("#askok"); await CP(p, "Lien d'un autre professeur"); await p.click("#askno"); await CP(p, "Feuille reliée"); });
sc("enseignant relie", { google: gs(), memoire: deja() }, async (p) => { const L = (e) => p.lis("comptes", "Suivre mes élèves" + e, "#suivi", { racine: "#tin,.toast.on" }); await p.va("#suivi"); await p.fill("#turl", "x"); await p.click("#tsave"); await L(", adresse fausse"); await p.fill("#turl", EXEC); await p.click("#tsave"); await p.waitForTimeout(300); await L(", relié"); await p.T(`T("DBV").n=2;document.getElementById("tlink").innerHTML=T("linkHTML")()`); await L(", ancienne version"); await p.T(`T("DBV").v=0;document.getElementById("tlink").innerHTML=T("linkHTML")()`); await L(", ne répond pas"); await p.click("#cgas"); await L(", script copié"); });
module.exports = { S, deja, place };
