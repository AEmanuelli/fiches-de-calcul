/* La fin de tests/textes.js : met les textes relevés en une liste à relire, et l'écrit hors du dépôt. */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const P = require("./textes-parcours.js"), { S } = require("./textes-scenes.js"), { G, documents } = require("./textes-genere.js");
const { U, vues, inventaire, rates, ecarts, RACINE } = P;

/* du plus vu et du plus risqué en maths au moins vu */
const PARTIES = [["accueil", "Accueil"], ["methodes", "Méthodes « À retenir »"], ["entrainer", "S'entraîner"], ["conseils", "Conseils après une réponse"], ["etapes", "Corrections pas à pas"], ["problemes", "Problèmes"], ["enonces", "Énoncés des questions"], ["noms", "Noms des chapitres"], ["programme", "Programme de l'année et liens"], ["fiches", "Fiches à imprimer"], ["brevet", "Brevet"], ["flash", "Questions flash"], ["comptes", "Comptes et suivi"], ["carte", "Carte, recherche, plan"], ["aide", "Mode d'emploi"], ["dessins", "Mots des dessins"], ["sources", "Sources"], ["readme", "Documents du dépôt"], ["apart", "À part"]];
const nu = (t) => t.replace(/\u2060/g, "").replace(/⟦[\s\S]*?⟧/g, "⟦⟧").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const mots = (t) => (nu(t).match(/[A-Za-zÀ-ÿœ']{2,}/g) || []).length;
const ouDans = (d, f) => (/programme/.test(f) ? "programme" : /etapes/.test(f) ? "etapes" : /problemes/.test(f) ? "problemes" : /dessins/.test(f) ? "dessins" : /memoire/.test(f) ? "entrainer" : /^(CAT|MODE|regMix|mixHTML|mixOps|seance|doc30|testOps|encHTML|encSync|add|savePDF|pdfSheet|buildPDF|render(Cart|Preview|Mix)|sheetHTML|fmtHTML|modeHTML|cartePDF)/.test(d) ? "fiches" : /^(ANN|annHTML|brevet|[pq]\d|probleme|ex[A-Z0-9])/.test(d) ? "brevet" : /^(avis|AV|AIDE)/.test(d) ? "aide" : /^(fl|renderFlash|FL)/.test(d) ? "flash" : /^(compte|carteCompte|ERR|RES_OK|noSheet|garde|sheetHTML|link|teacher|envoyer|endLesson|nivTxt|recharge)/.test(d) ? "comptes" : /^(PGM|PGC|PGO|pg[A-Z]|nt[A-Z]|NT|voirHTML|liensR|renderPgm)/.test(d) ? "programme" : /^(render(Guide|Catalog)|BES|PITCH|pourquoi|reprise|moi|MUR|PLAN)/.test(d) ? "accueil" : "entrainer");

(async () => {
  const args = process.argv.slice(2), dossier = args[0] && path.resolve(args[0]), i = args.indexOf("--avant"), vieille = i > 0 ? JSON.parse(fs.readFileSync(args[i + 1], "utf8")) : {}, avant = vieille.textes || [];
  if (!dossier || !path.relative(RACINE, dossier).startsWith("..")) { console.log("Donnez un dossier hors du dépôt : la liste à relire n'a pas à être publique."); process.exit(1); }
  const fin = await P.demarre(), J = [...S, ...G], w = async () => { while (J.length) { const [n, o, f] = J.shift(); await P.scene(n, o, f); } };
  await Promise.all([w(), w(), w(), w()]);
  P.fusionneTout([...S, ...G].map((x) => x[0]));
  documents();
  await fin();

  /* une même phrase écrite à plusieurs endroits du code ne se relit qu'une fois */
  const L = [], par = new Map(), vuAilleurs = new Set();
  for (const u of U.values()) {
    if (/[\u{F0000}-\u{10FFFD}]/u.test(u.t + (u.q || ""))) throw Error("marque restée : " + u.t);
    const k = u.partie + "|" + (/^(note|solution|énoncé)$/.test(u.s) ? u.t : nu(u.t)) + "|" + (/^(lecteur|dessin|champ)$/.test(u.s) ? u.s : ""), v = par.get(k);
    if (v) { u.lieux.forEach((x) => v.lieux.includes(x) || v.lieux.push(x)); u.ids.forEach((x) => v.ids.add(x)); } else { par.set(k, u); L.push(u); }
  }
  for (const u of L) if (/^(methodes|etapes|conseils|problemes)$/.test(u.partie)) u.ids.forEach((i) => vuAilleurs.add(i));
  /* une correction, une méthode ou un conseil vus dans une leçon sont déjà dans leur partie : même phrase du code, une seule ligne */
  const PROPRES = ["methodes", "etapes", "conseils", "problemes", "enonces", "dessins"], sig = (u) => [...u.ids].sort((a, b) => a - b).join(), chez = new Map(), etiquettes = new Set();
  for (const u of L) if (PROPRES.includes(u.partie) && u.ids.size) { const k = sig(u); if (!chez.has(k)) chez.set(k, u); }
  const reste = L.filter((u) => {
    if (!/^(entrainer|flash|aide|fiches|accueil)$/.test(u.partie) || !u.ids.size) return true;
    /* « À retenir. », « Exemple », « Pour commencer. » : une étiquette devant un texte déjà rangé */
    const autres = [...u.ids].filter((i) => !vuAilleurs.has(i)), etiq = autres.every((i) => mots(inventaire[i].t) <= 5);
    const v = chez.get(sig(u)) || (/leçon|problème|exemple|chapitre|bilan|tableau|séance/i.test(u.lieu) && autres.length < u.ids.size && etiq && mots(u.t) > 3 ? { lieux: u.lieux } : null);
    if (v) autres.forEach((i) => etiquettes.add(i));
    if (v) u.lieux.forEach((x) => v.lieux.includes(x) || v.lieux.push(x));
    return !v;
  });
  L.length = 0; L.push(...reste);
  etiquettes.forEach((i) => { if (!L.some((u) => nu(u.t) === nu(inventaire[i].t))) L.push({ t: inventaire[i].t, s: "bouton", partie: "entrainer", lieu: "S'entraîner › étiquettes", lien: "#entrainement", lieux: [], ids: new Set([i]) }); });
  /* à part : les cours en PDF, les sujets officiels, les titres d'ouvrages. o dit de qui est le texte, quand on le sait */
  for (const u of L) {
    const D = [...u.ids].map((i) => inventaire[i].dans);
    if (D.length && D.every((d) => d === "COURS")) Object.assign(u, { partie: "apart", lieu: "Cours en PDF, titre et description", lien: "#cours", o: "?" });
    else if (D.length && D.every((d) => d === "ANN") && mots(u.t) <= 9 && !/[.!?]$/.test(nu(u.t))) Object.assign(u, { partie: "apart", lieu: "Sujets officiels du brevet, titres et dates", lien: "#brevet", o: "officiel" });
    else if (u.partie === "apart") u.o = /^Votre cours/.test(u.lieu) ? "vous" : /Programmes|brevet/.test(u.lieu) ? "officiel" : /Titres des/.test(u.lieu) ? "auteurs" : "?";
  }
  /* les noms de chapitres et de fiches, partout les mêmes, se relisent une fois */
  const estNom = (u) => u.ids.size > 0 && [...u.ids].every((i) => P.NOMS.test(inventaire[i].dans)), nomsVus = new Set();
  for (let j = L.length - 1; j >= 0; j--) if (estNom(L[j])) { L[j].partie = "noms"; }
  for (let j = 0; j < L.length; j++) if (L[j].partie === "noms") { const k = nu(L[j].t.replace(/[⟦⟧]/g, "")).replace(/ (6e|5e|4e|3e|2nde)$/, ""); if (nomsVus.has(k) || /·\s*$/.test(k)) { L.splice(j--, 1); continue; } nomsVus.add(k); L[j].t = L[j].t.replace(/\s*⟦(6e|5e|4e|3e|2nde)⟧$/, ""); const ex = /\d.*[=;×÷+%:<]|[=≤≥]/.test(L[j].t); L[j].s = mots(L[j].t) > 6 ? "texte" : "bouton"; L[j].lieu = ex ? "Exemple sous le nom d'une fiche" : L[j].s === "texte" ? "Phrase sous le nom d'un groupe de fiches" : "Nom de chapitre, de fiche ou de rubrique"; }
  /* phrases du code que rien n'a affichées : dites telles quelles, avec leurs trous */
  const N = inventaire.map((x, i) => ({ ...x, i })).filter((x) => !vues.has(x.i) && !x.gs && x.dans !== "avisAppareil" && !/^t\d \w+$|^(Traces|Brevets)\/|^· Fiches de calcul$|^(use strict|b gr|l'étendue|vérifié|vector \$1|vecteur \$1|fig scratch tab|Go|du site|près)$/.test(x.t));
  let g = null, codes = 0;
  for (const x of N) {
    if (g && x.i === g.i + 1 && x.ligne === g.ligne && x.dans === g.dans && x.fichier === g.fichier && !/[.!?]$/.test(g.u.t)) { g.u.t += " ⟦…⟧ " + x.t; g.u.ids.add(x.i); g.i = x.i; continue; }
    if (mots(x.t) < 1) continue;
    const p = ouDans(x.dans, x.fichier), u = { t: x.t, s: "code", partie: p, lieu: "Dans le code, pas vu à l'écran", lien: "", lieux: [], ids: new Set([x.i]) };
    if (L.some((y) => y.s !== "code" && (nu(y.t) === nu(x.t) || (mots(x.t) >= 2 && nu(y.t).includes(nu(x.t)))))) { g = null; continue; } /* déjà dans la liste, vu ailleurs */
    g = { ...x, u }; L.push(u); codes++;
  }

  /* les mots courts d'un même endroit se relisent ensemble : dix boutons, une ligne chacun */
  const court = (u) => mots(u.t) <= (u.partie === "apart" && u.o === "officiel" ? 9 : 4) && /^(bouton|choix|titre|champ|lecteur|dessin|texte)$/.test(u.s) && !u.q && !/[.!?]$/.test(nu(u.t)) && (u.partie === "apart" ? u.o === "officiel" && u.s !== "référence" : !/^(methodes|readme)$/.test(u.partie));
  const genre = (u) => (u.s === "lecteur" ? "lus par les lecteurs d'écran" : u.s === "dessin" ? "mots des dessins" : "boutons et titres");
  const T = [], tas = new Map();
  for (const u of L) {
    if (!court(u)) { T.push({ ...u, n: 1 }); continue; }
    const base = u.partie === "accueil" || u.partie === "entrainer" ? u.lieu.replace(/, (élève|parent|enseignant)\b/, "") : u.lieu.split(/ › |, | : /)[0], k = u.partie + "|" + base + "|" + genre(u);
    let z = tas.get(k);
    if (!z || z.n >= 10) { z = { t: "", s: genre(u), partie: u.partie, lieu: base, lien: u.lien, lieux: [], ids: new Set(), n: 0, groupe: 1, ...(u.o ? { o: u.o } : {}) }; tas.set(k, z); T.push(z); }
    z.t += (z.n ? "\n" : "") + u.t.replace(/\s*\n\s*/g, " · "); z.n++; u.ids.forEach((x) => z.ids.add(x));
  }

  /* ordre, auteur, clé */
  const rang = (p) => PARTIES.findIndex((x) => x[0] === p);
  T.forEach((u, i) => (u.i = i));
  T.sort((a, b) => rang(a.partie) - rang(b.partie) || (a.s === "code") - (b.s === "code") || (/lecteur|dessin/.test(a.s) ? 1 : 0) - (/lecteur|dessin/.test(b.s) ? 1 : 0) || a.i - b.i);
  const grille = (t) => { const s = nu(t).toLowerCase(), m = new Set(); for (let i = 0; i < s.length - 2; i++) m.add(s.slice(i, i + 3)); return m; };
  const proche = (a, b) => { let n = 0; a.forEach((x) => b.has(x) && n++); return (2 * n) / (a.size + b.size || 1); };
  /* même texte au même endroit, sinon même texte dans la même partie, sinon texte ressemblant (il a été modifié) */
  const pris = new Set(), rend = (u, x) => { u.k = x.k; if (x.d) u.d = x.d; pris.add(x.k); };
  for (const cle of [(p, l, s, t) => [p, l, s, nu(t)].join("|"), (p, l, s, t) => p + "|" + nu(t)]) {
    const M = new Map();
    for (const x of avant) if (!pris.has(x.k)) { const c = cle(x.p, x.l, x.s, x.t); if (!M.has(c)) M.set(c, x); }
    for (const u of T) { if (u.k) continue; const x = M.get(cle(u.partie, u.lieu, u.s, u.t)); if (x && !pris.has(x.k)) rend(u, x); }
  }
  const restes = T.filter((u) => !u.k);
  let changes = 0;
  const libres = avant.filter((x) => !pris.has(x.k)).map((x) => ({ ...x, m: grille(x.t) }));
  for (const u of restes) { const m = grille(u.t); let b = null, s = 0.5; for (const x of libres) if (x.p === u.partie && !pris.has(x.k)) { const y = proche(m, x.m) + (x.l === u.lieu ? 0.1 : 0); if (y > s) { s = y; b = x; } } if (b) { u.k = b.k; pris.add(b.k); changes++; } }
  let num = avant.reduce((n, x) => Math.max(n, +x.k.slice(1) || 0), 0);
  T.forEach((u) => { if (!u.k) u.k = "t" + ++num; });

  const textes = T.map((u) => ({ k: u.k, p: u.partie, l: u.lieu, u: u.lien || "", s: u.s, t: u.t, ...(u.q ? { q: u.q } : {}), ...(u.s === "code" ? { c: 1 } : {}), ...(u.o ? { o: u.o } : {}), ...(u.d ? { d: u.d } : {}) }));
  fs.mkdirSync(dossier, { recursive: true });
  let commit = ""; try { commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: RACINE }).toString().trim(); } catch (e) {}
  fs.writeFileSync(path.join(dossier, "textes.json"), JSON.stringify({ commit, ...(vieille.base ? { base: vieille.base } : {}), parties: PARTIES, textes }, null, 0).replace(/\},\{"k"/g, '},\n{"k"'));
  console.log(`${textes.length} textes à relire (${L.length} avant regroupement des mots courts), ${codes} jamais vus à l'écran, ${inventaire.length} phrases dans le code dont ${vues.size} affichées`);
  console.log(PARTIES.map(([p, n]) => n + " : " + textes.filter((x) => x.p === p).length).join(" · "));
  if (avant.length) console.log(`${pris.size - changes} inchangés, ${changes} modifiés, ${textes.length - pris.size} nouveaux, ${avant.length - pris.size} disparus`);
  if (ecarts.length) console.log(`${ecarts.length} textes changés par les marques, remplacés par le vrai`);
  const louches = textes.filter((x) => /undefined|NaN|\[object/.test(x.t));
  if (louches.length) console.log("À REGARDER, valeur manquante à l'écran :\n  " + louches.map((x) => x.l + " : " + x.t.replace(/\n/g, " / ").slice(0, 160)).join("\n  "));
  if (rates.length) console.log("À REGARDER : " + rates.length + " écran(s) en échec\n  " + rates.join("\n  "));
  process.exit(rates.length || louches.length ? 1 : 0);
})().catch((e) => { console.log("ÉCHEC  " + (e.stack || e)); process.exit(1); });
