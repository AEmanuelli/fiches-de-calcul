/* Fiches de calcul : comptes des élèves, progressions et résultats. Version 3.
   Tout reste dans votre feuille Google. Aucun nom, aucun e-mail d'élève.
   Onglets : « Par chapitre » et « Par élève » (30 derniers jours, refaits par le script : n'y écrivez rien), « Comptes », « Résultats ». */
var DOM = ["Nombres et calculs", "Fractions", "Proportionnalité et pourcentages", "Données et probabilités", "Calcul littéral", "Équations", "Fonctions", "Grandeurs et géométrie"];
var COMPTES = ["Identifiant", "Groupe", "Classe", "Dernière visite"].concat(DOM, ["Points (10 par réponse juste)", "Nouveau code (à remplir si l'élève a perdu le sien)", "Sel", "Empreinte du code", "Appareils", "Progression"]);
var RESULTATS = ["Date", "Élève", "Groupe", "Classe", "Compétence", "Score", "Sur", "Niveau", "Points", "Durée (s)", "Erreurs", "Détail par chapitre"];
var CHAPITRES = ["Groupe", "Chapitre", "Réussite (%)", "Questions posées", "Élèves"], ELEVES = ["Groupe", "Élève", "Séances (7 jours)", "Séances (30 jours)", "Réussite (%)", "Dernière séance", "À reprendre"];
var C = { id: 1, groupe: 2, classe: 3, visite: 4, niv: 5, xp: 13, nouveau: 14, sel: 15, code: 16, app: 17, data: 18 };
var MOTS = "abeille agneau ananas arbre avion balai balle banane bateau bison bois bougie bouton brique cabane cactus camion canard carotte castor cerise chaise chat cheval citron cloche colline coq corail crayon cygne dauphin domino dragon drapeau encre escargot falaise farine fauteuil fourmi fraise fromage galet gant gazelle girafe glace gomme grenier guitare hamac herbe hibou horloge igloo jardin jaune koala lac lampe lapin lavande lion lune lutin marmite melon miel moulin mouton navire neige nuage olive orage orange orchestre ours panda panier papillon parasol perle phare piano pingouin pirate plage plume poire poisson pomme pont prune puzzle radis raisin rame renard requin riviere robot ruban sable sapin savon sirop soleil sorbet stylo sucre tambour tapis tigre tomate tortue train trompette tulipe tunnel valise vanille velo vent violon volcan wagon zebre".split(" ");

function doGet() { return rep({ ok: true, v: 3 }); }
function doPost(e) {
  var d, r, verrou = LockService.getScriptLock();
  try { d = JSON.parse(e.postData.contents); } catch (x) { return rep({ ok: false, err: "demande" }); }
  if (!verrou.tryLock(20000)) return rep({ ok: false, err: "occupe" });
  try {
    menage();
    var f = { creer: creer, entrer: entrer, lire: lire, sauver: sauver, sortir: sortir, effacer: effacer };
    r = d.action ? (Object.prototype.hasOwnProperty.call(f, d.action) ? f[d.action](d) : { ok: false, err: "action" }) : resultat(d);
  } catch (x) { r = { ok: false, err: "serveur" }; } finally { verrou.releaseLock(); }
  r.v = 3;
  return rep(r);
}
function rep(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* le classeur : celui où le script est collé, sinon un classeur créé dans votre Drive */
function classeur() {
  var s = SpreadsheetApp.getActiveSpreadsheet(); if (s) return s;
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("classeur");
  if (id) return SpreadsheetApp.openById(id);
  s = SpreadsheetApp.create("Fiches de calcul · progressions"); p.setProperty("classeur", s.getId()); return s;
}
function feuille(nom, titres) {
  var c = classeur(), f = c.getSheetByName(nom) || c.insertSheet(nom);
  if (f.getLastRow() === 0) { f.appendRow(titres); f.setFrozenRows(1); }
  return f;
}
/* l'apostrophe force du texte : ni formule, ni « 3E2 » changé en nombre */
function txt(v, n) { return "'" + String(v === undefined || v === null ? "" : v).slice(0, n); }
function lu(v) { return String(v).replace(/^'/, ""); }
function nb(v) { v = Number(v); return isFinite(v) ? v : 0; }

function resultat(d) {
  /* un résultat renvoyé après une coupure n'est compté qu'une fois, à sa vraie date */
  var c = CacheService.getScriptCache(), cle = "res-" + String(d.cle || "").slice(0, 40), q = nb(d.quand), n = new Date().getTime();
  if (d.cle && c.get(cle)) return { ok: true };
  if (d.cle) c.put(cle, "1", 21600);
  feuille("Résultats", RESULTATS).appendRow([q > n - 14 * 864e5 && q < n ? new Date(q) : new Date(), txt(d.initiales, 8), txt(d.groupe, 12), txt(d.classe, 20), txt(d.theme, 60), nb(d.score), nb(d.total), txt(d.niveau, 300), nb(d.xp), nb(d.duree), txt(d.erreurs, 3000), txt(detail(d.detail), 1000)]);
  synthese();
  return { ok: true };
}
/* { Fractions: [3, 5] } devient « Fractions 3/5 » */
function detail(o) {
  o = o && typeof o === "object" ? o : {};
  return Object.keys(o).slice(0, 20).map(function (k) { var v = o[k] || []; return k.replace(/[;\/]/g, " ").slice(0, 60) + " " + Math.round(nb(v[0])) + "/" + Math.round(nb(v[1])); }).join(" ; ");
}

/* ---- synthèse : quels chapitres reprendre, quels élèves aider ; 30 derniers jours, refaite toutes les 2 minutes au plus ---- */
function synthese(tout) {
  var c = CacheService.getScriptCache(); if (!tout && c.get("synthese")) return; c.put("synthese", "1", 120);
  var f = feuille("Résultats", RESULTATS), n = f.getLastRow() - 1, k = Math.min(n, 6000), L = k > 0 ? f.getRange(n - k + 2, 1, k, 12).getValues() : [], auj = new Date().getTime(), H = {}, E = {};
  L.forEach(function (r) {
    var d = new Date(r[0]).getTime(), j = (auj - d) / 864e5, g = lu(r[2]), e = lu(r[1]), z = g + "|" + e;
    if (!e || !(j <= 30)) return;
    if (!E[z]) E[z] = { g: g, e: e, s7: 0, s30: 0, ok: 0, sur: 0, der: 0, ch: {} };
    var S = E[z]; S.s30++; if (j <= 7) S.s7++; S.der = Math.max(S.der, d);
    lu(r[11]).split(" ; ").forEach(function (t) {
      var m = /^(.+) (\d+)\/(\d+)$/.exec(t); if (!m || !Number(m[3])) return;
      var y = g + "|" + m[1], ok = Number(m[2]), sur = Number(m[3]);
      if (!H[y]) H[y] = { g: g, c: m[1], ok: 0, sur: 0, e: {} };
      if (!S.ch[m[1]]) S.ch[m[1]] = [0, 0];
      H[y].ok += ok; H[y].sur += sur; H[y].e[e] = 1; S.ok += ok; S.sur += sur; S.ch[m[1]][0] += ok; S.ch[m[1]][1] += sur;
    });
  });
  var pc = function (a, b) { return b ? Math.round(100 * a / b) : ""; }, tri = function (i) { return function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[i] === "" ? 101 : a[i]) - (b[i] === "" ? 101 : b[i]); }; };
  tableau("Par chapitre", CHAPITRES, Object.keys(H).map(function (y) { var h = H[y]; return [txt(h.g, 12), txt(h.c, 60), pc(h.ok, h.sur), h.sur, Object.keys(h.e).length]; }).sort(tri(2)), 3);
  tableau("Par élève", ELEVES, Object.keys(E).map(function (z) {
    var S = E[z], F = Object.keys(S.ch).filter(function (q) { return S.ch[q][1] >= 4 && S.ch[q][0] / S.ch[q][1] < .6; }).sort(function (a, b) { return S.ch[a][0] / S.ch[a][1] - S.ch[b][0] / S.ch[b][1]; });
    return [txt(S.g, 12), txt(S.e, 8), S.s7, S.s30, pc(S.ok, S.sur), new Date(S.der), txt(F.slice(0, 3).join(", "), 200)];
  }).sort(tri(4)), 5);
}
/* un onglet entièrement refait ; les réussites sous 60 % ressortent en orange, au-dessus de 80 % en vert */
function tableau(nom, titres, L, col) {
  var c = classeur(), neuf = !c.getSheetByName(nom), f = c.getSheetByName(nom) || c.insertSheet(nom), n = L.length + 1;
  if (f.getMaxRows() < n) f.insertRowsAfter(f.getMaxRows(), n - f.getMaxRows());
  f.clearContents(); f.getRange(1, 1, n, titres.length).setValues([titres].concat(L));
  if (neuf) {
    f.setFrozenRows(1);
    var p = f.getRange(2, col, 900, 1), R = function (b) { return SpreadsheetApp.newConditionalFormatRule().setRanges([p]).setBackground(b); };
    f.setConditionalFormatRules([R("#fde2c8").whenNumberBetween(0, 59).build(), R("#d6f0dc").whenNumberBetween(80, 100).build()]);
  }
}

/* ---- comptes ---- */
function hasard() { return parseInt(Utilities.getUuid().slice(0, 8), 16); }
function empreinte(t, sel, tours) { for (var i = 0; i < tours; i++) t = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sel + t, Utilities.Charset.UTF_8)); return t; }
function simple(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
function trop(cle, max, s) { var c = CacheService.getScriptCache(), n = Number(c.get(cle) || 0) + 1; c.put(cle, String(n), s); return n > max; }
/* repère de version : deux appareils ne s'écrasent pas */
function rev(t) { return t ? empreinte(t, "", 1).slice(0, 12) : ""; }
function ligne(f, id) {
  var n = f.getLastRow() - 1, L = n > 0 ? f.getRange(2, 1, n, 1).getValues() : [];
  id = String(id || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  for (var i = 0; i < L.length; i++) if (id && lu(L[i][0]) === id) return i + 2;
  return 0;
}
function jeton(f, l) {
  var j = Utilities.getUuid() + Utilities.getUuid(), A = lu(f.getRange(l, C.app).getValue()).split(",").filter(String);
  A.push(empreinte(j, "", 1)); f.getRange(l, C.app).setValue(txt(A.slice(-5).join(","), 400)); return j;
}
function ouvert(f, d) {
  var l = ligne(f, d.id); if (!l || !d.jeton) return 0;
  return lu(f.getRange(l, C.app).getValue()).split(",").indexOf(empreinte(String(d.jeton), "", 1)) >= 0 ? l : 0;
}
function creer(d) {
  var ini = simple(d.initiales).replace(/ /g, "").toUpperCase(), f = feuille("Comptes", COMPTES), id;
  if (!/^[A-Z]{1,4}$/.test(ini)) return { ok: false, err: "initiales" };
  if (trop("creations", 300, 3600)) return { ok: false, err: "attente" };
  do { id = ini + (100 + hasard() % 900); } while (ligne(f, id));
  var code = [0, 0, 0].map(function () { return MOTS[hasard() % MOTS.length]; }).join(" "), sel = Utilities.getUuid(), L = COMPTES.map(function () { return ""; });
  L[C.id - 1] = txt(id, 8); L[C.groupe - 1] = txt(d.groupe, 12); L[C.classe - 1] = txt(d.classe, 20); L[C.visite - 1] = new Date(); L[C.sel - 1] = txt(sel, 60); L[C.code - 1] = txt(empreinte(code, sel, 100), 80);
  f.appendRow(L);
  return { ok: true, id: id, code: code, jeton: jeton(f, f.getLastRow()) };
}
function entrer(d) {
  var f = feuille("Comptes", COMPTES), l = ligne(f, d.id), code = simple(d.code), cle = "essais-" + String(d.id || "").toUpperCase().slice(0, 10);
  if (trop(cle, 8, 600)) return { ok: false, err: "attente" };
  if (!l || !code) return { ok: false, err: "code" };
  var neuf = simple(lu(f.getRange(l, C.nouveau).getValue())), sel = lu(f.getRange(l, C.sel).getValue());
  if (neuf && neuf === code) { f.getRange(l, C.code).setValue(txt(empreinte(code, sel, 100), 80)); f.getRange(l, C.nouveau).setValue(""); f.getRange(l, C.app).setValue(""); }
  else if (lu(f.getRange(l, C.code).getValue()) !== empreinte(code, sel, 100)) return { ok: false, err: "code" };
  CacheService.getScriptCache().remove(cle);
  return { ok: true, id: lu(f.getRange(l, C.id).getValue()), jeton: jeton(f, l), data: lu(f.getRange(l, C.data).getValue()), rev: rev(lu(f.getRange(l, C.data).getValue())) };
}
function lire(d) { var f = feuille("Comptes", COMPTES), l = ouvert(f, d); if (!l) return { ok: false, err: "compte" }; var t = lu(f.getRange(l, C.data).getValue()); return { ok: true, data: t, rev: rev(t) }; }
function sauver(d) {
  var f = feuille("Comptes", COMPTES), l = ouvert(f, d), t = String(d.data || ""), N = d.niveaux || [];
  if (!l) return { ok: false, err: "compte" };
  if (t.length > 45000) return { ok: false, err: "taille" };
  var a = lu(f.getRange(l, C.data).getValue()); if (rev(a) !== String(d.rev || "")) return { ok: false, err: "conflit", data: a, rev: rev(a) };
  JSON.parse(t);
  f.getRange(l, C.groupe, 1, 3).setValues([[txt(d.groupe, 12), txt(d.classe, 20), new Date()]]);
  f.getRange(l, C.niv, 1, 9).setValues([DOM.map(function (x, i) { return txt(N[i], 20); }).concat([nb(d.xp)])]);
  f.getRange(l, C.data).setValue(txt(t, 45000));
  return { ok: true, rev: rev(t) };
}
function sortir(d) {
  var f = feuille("Comptes", COMPTES), l = ouvert(f, d); if (!l) return { ok: true };
  var h = empreinte(String(d.jeton), "", 1);
  f.getRange(l, C.app).setValue(txt(lu(f.getRange(l, C.app).getValue()).split(",").filter(function (x) { return x !== h; }).join(","), 400));
  return { ok: true };
}
/* supprime le compte et tous ses résultats */
function effacer(d) { var f = feuille("Comptes", COMPTES), l = ouvert(f, d); if (!l) return { ok: false, err: "compte" }; var id = lu(f.getRange(l, C.id).getValue()); f.deleteRow(l); sansResultats(function (e) { return e === id; }); synthese(true); return { ok: true }; }
function sansResultats(si) {
  var f = feuille("Résultats", RESULTATS), n = f.getLastRow() - 1, L = n > 0 ? f.getRange(2, 1, n, 2).getValues() : [];
  for (var i = L.length - 1; i >= 0; i--) if (si(lu(L[i][1]), L[i][0])) f.deleteRow(i + 2);
}
/* une fois toutes les 6 heures au plus, à la première demande : comptes sans visite et résultats de plus de 12 mois supprimés */
function menage() {
  var c = CacheService.getScriptCache(); if (c.get("menage")) return; c.put("menage", "1", 21600);
  var f = feuille("Comptes", COMPTES), lim = new Date().getTime() - 365 * 864e5, n = f.getLastRow() - 1;
  /* titres à jour, si la feuille vient d'une version plus ancienne */
  f.getRange(1, 1, 1, COMPTES.length).setValues([COMPTES]); feuille("Résultats", RESULTATS).getRange(1, 1, 1, RESULTATS.length).setValues([RESULTATS]);
  sansResultats(function (e, j) { return j && new Date(j).getTime() < lim; });
  if (n < 1) return;
  var L = f.getRange(2, C.visite, n, 1).getValues();
  for (var i = L.length - 1; i >= 0; i--) if (L[i][0] && new Date(L[i][0]).getTime() < lim) f.deleteRow(i + 2);
}
