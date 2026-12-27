/* Le programme de chaque année et les ressources visuelles (js/programme.js).
   Sans Internet :                         node tests/programme.js
   Phrases et objectifs officiels :        node tests/programme.js --textes   (curl et pdftotext)
   Chaque lien vers un autre site :        node tests/programme.js --liens
   --textes cherche chaque phrase, mot pour mot, à la page indiquée ; puis, dans l'autre sens, liste les objectifs officiels qu'aucune notion ne cite.
   --liens ouvre chaque adresse et vérifie que c'est la bonne page. Un lien meurt sans prévenir : à relancer de temps en temps. */
const fs = require("fs"), os = require("os"), path = require("path"), { execFileSync, execFile } = require("child_process");
const R = path.join(__dirname, ".."), w = {};
for (const f of ["attendus", "programme"]) new Function("window", fs.readFileSync(path.join(R, "js", f + ".js"), "utf8"))(w);
const { an, voir, voirK, cles, res } = w.Programme, { textes, notes } = w.Attendus, page = fs.readFileSync(path.join(R, "index.html"), "utf8");
let mal = 0;
const t = (nom, c, d) => { if (!c) { mal++; console.log("ÉCHEC  " + nom + (d ? " : " + d : "")); } else if (process.env.DETAIL) console.log("ok     " + nom); };

const CL = ["sixieme", "cinquieme", "quatrieme", "troisieme", "seconde"], TX = { sixieme: "c6", cinquieme: "c5", quatrieme: "c4", troisieme: "c3", seconde: "c2" };
const i = page.indexOf("const DOM=["), dom = new Function("return " + page.slice(i + 10, page.indexOf("\n];", i) + 2))();
const C = [...new Set(dom.flatMap((d) => Object.values(d.r).flat()))], classe = (n) => dom.flatMap((d) => d.r[n] || []);
const L = CL.flatMap((k) => an[k].flatMap((d) => d.l.map((x) => ({ k, d: d.nom, ...x }))));
/* sans ressource extérieure : rien d'assez bon n'a été trouvé, la page le dit */
const SANS = ["6mot", "2log"];
/* une correspondance signalée comme partielle (js/attendus.js, notes) peut être rangée dans la classe où le texte la demande */
const manque = (n, k) => classe(n).filter((c) => !L.some((x) => (x.k === k || notes[c]) && x.c.includes(c)));
t("cinq classes", Object.keys(an).join() === CL.join());
CL.forEach((k, n) => t(`${k} : chaque chapitre du site est rangé dans le programme`, !manque(n, k).length, manque(n, k).join()));
t("aucun chapitre inconnu", L.every((x) => x.c.every((c) => C.includes(c))));
const ids = L.filter((x) => x.id).map((x) => x.id);
t("un identifiant par notion, jamais deux fois", new Set(ids).size === ids.length && ids.every((x, j) => /^[65432][a-z]{3}\d?$/.test(x)), ids.filter((x, j) => ids.indexOf(x) !== j || !/^[65432][a-z]{3}\d?$/.test(x)).join());
t("la notion et la classe vont ensemble", L.filter((x) => x.id).every((x) => x.id[0] === { sixieme: "6", cinquieme: "5", quatrieme: "4", troisieme: "3", seconde: "2" }[x.k]));
t("jamais deux notions du même nom dans une classe", CL.every((k) => { const N = L.filter((x) => x.k === k).map((x) => x.n); return new Set(N).size === N.length; }));
for (const x of L) {
  t(`${x.k}, ${x.n} : un nom court`, x.n.length <= 44, x.n.length + " signes");
  t(`${x.k}, ${x.n} : au moins une phrase officielle`, x.o.length > 0 && x.o.every((o) => textes[o[0]] && o[1] > 0 && o[2].length > 10 && (o[0] === TX[x.k] || o[0] === "c0" && /^(quatrieme|troisieme)$/.test(x.k))));
  t(`${x.k}, ${x.n} : au moins une phrase entraînée ici quand il y a un chapitre`, !x.c.length || x.o.some((o) => o[3]));
  t(`${x.k}, ${x.n} : des ressources qui existent`, x.r.every(Boolean), x.rk.filter((_, j) => !x.r[j]).join());
  if (x.id) t(`${x.k}, ${x.n} : où l'apprendre`, SANS.includes(x.id) ? !x.r.length : x.r.length > 0);
  if (x.f) t(`${x.k}, ${x.n} : la feuille existe`, page.includes(`["${x.f}",`));
}
t("chaque chapitre du site a au moins une vidéo ou une simulation", C.every((c) => voir[c] && voir[c].length && voir[c].every(Boolean)), C.filter((c) => !voir[c] || !voir[c].every(Boolean)).join());
t("aucun chapitre inconnu dans les ressources", Object.keys(voir).every((c) => C.includes(c)));
/* la carte : chaque notion placée une fois, des liens qui existent, jamais vers une classe plus haute, jamais en rond */
const { notions, aide } = w.Programme, j = page.indexOf("const PRE={"), PRE = new Function("return " + page.slice(j + 10, page.indexOf("};", j) + 1))(), IDS = L.filter((x) => x.id).map((x) => x.id);
const rangCh = (c) => { for (const d of dom) for (const n of Object.keys(d.r).map(Number).sort()) if (d.r[n].includes(c)) return n; return -1; }, rang = (c) => (notions[c] ? notions[c].ci : rangCh(c));
const avantK = (c) => (notions[c] ? notions[c].av : [...(PRE[c] || []), ...(aide[c] || [])]), TOUTES = [...C, ...IDS];
t("carte : les notions du programme, toutes, une fois", IDS.length === Object.keys(notions).length && IDS.every((x) => notions[x]), IDS.filter((x) => !notions[x]).join());
t("carte : des bandes connues", IDS.every((x) => /^(es|tr|fi|me|do|pr|fr|nb|li|eq|fo|al)$/.test(notions[x].b)));
for (const c of TOUTES) for (const p of avantK(c)) t(`carte : ${p} avant ${c}`, TOUTES.includes(p) && p !== c && rang(p) <= rang(c), "rang " + rang(p) + " puis " + rang(c));
t("carte : jamais deux fois le même lien", TOUTES.every((c) => new Set(avantK(c)).size === avantK(c).length));
t("carte : les aides vont d'une notion à un chapitre du site", Object.keys(aide).every((c) => C.includes(c) && aide[c].every((x) => notions[x])));
const fini = new Set(), enRond = []; const suivre = (c, ch) => { if (ch.includes(c)) { enRond.push([...ch, c].join(" → ")); return; } if (fini.has(c)) return; avantK(c).forEach((p) => suivre(p, [...ch, c])); fini.add(c); };
TOUTES.forEach((c) => suivre(c, [])); t("carte : aucune boucle", !enRond.length, enRond[0]);
const SEULES = IDS.filter((x) => !avantK(x).length && !TOUTES.some((c) => avantK(c).includes(x))); t("carte : chaque notion est reliée à une autre", !SEULES.length, SEULES.join());
/* tous les liens, une seule fois */
const TOUS = new Map();
for (const r of [...Object.values(voir).flat(), ...L.flatMap((x) => x.r)]) if (r) TOUS.set(r.u, r);
/* les nombres écrits dans les documents sont ceux de la page : les lignes « petits problèmes » n'y sont pas comptées */
const IDSN = L.filter((x) => x.id).length, NOTIONS = L.filter((x) => !x.pb), ICI = NOTIONS.filter((x) => !x.id).length, doc = (f) => fs.readFileSync(path.join(R, f), "utf8");
t("README.md donne les bons nombres", doc("README.md").includes(`les ${NOTIONS.length} notions des programmes officiels, de la 6e à la 2nde. Le site en entraîne ${ICI}`));
t("RECHERCHE.md aussi", doc("RECHERCHE.md").includes(`Le site entraîne ${ICI} des ${NOTIONS.length} notions du programme`) && doc("RECHERCHE.md").includes(`les ${TOUS.size} adresses`) && doc("RECHERCHE.md").includes(`les ${IDSN} autres notions`) && doc("README.md").includes(`les ${IDSN} notions qui s'apprennent ailleurs`));
const HOTES = /^https:\/\/(www\.lumni\.fr\/video\/[a-z0-9-]+|www\.youtube\.com\/watch\?v=[\w-]{11}|phet\.colorado\.edu\/sims\/html\/[a-z-]+\/latest\/[a-z-]+_fr\.html|scaleofuniverse\.com\/fr|educmat\.fr\/categories\/exercices_maths\/(6eme|5eme|4eme|3eme|2de)\/[\w%-]+\.pdf)$/;
t("que des sites choisis, en https", [...TOUS.keys()].every((u) => HOTES.test(u)), [...TOUS.keys()].filter((u) => !HOTES.test(u)).join(" "));
t("un titre court pour chaque lien", [...TOUS.values()].every((r) => r.t.length <= 40 && r.t.length > 3), [...TOUS.values()].filter((r) => r.t.length > 40).map((r) => r.t).join(" ; "));
const vues = new Set([...Object.values(voirK).join(" ").split(" "), ...L.flatMap((x) => x.rk)]);
t("aucune ressource oubliée", cles.every((k) => vues.has(k)), cles.filter((k) => !vues.has(k)).join());
const IND = /['’"«»]?\b(échec|retard|lacunes?|faibles?|nul)\b/i;
t("des mots qui ne jugent pas", !L.some((x) => IND.test(x.n)) && ![...TOUS.values()].some((r) => IND.test(r.t)));

const net = (x) => x.normalize("NFKC").replace(/’/g, "'").replace(/[–−]/g, "-").replace(/•/g, " ").replace(/⩽/g, "≤").replace(/\s+/g, "").toLowerCase();
/* les objectifs, tels que chaque texte les présente */
function objectifs(k, P) {
  const out = []; let on = false, dans = k !== "c6" && k !== "c5", cur = null;
  const fin = () => { if (cur && cur[1].length > 12) out.push(cur); cur = null; };
  P.forEach((p, n) => {
    if (k === "c2" && (n < 336 || n > 344)) return;
    for (const brut of p.split("\n")) {
      const l = brut.replace(/\s+/g, " ").trim(); if (!l) continue;
      if (k === "c6" || k === "c5") {
        if (/^(Sixième|Cinquième)$/.test(l)) { fin(); dans = n > (k === "c6" ? 11 : 5) && l === (k === "c6" ? "Sixième" : "Cinquième"); on = false; continue; }
        if (/^(Cours moyen .*|Quatrième|Troisième)$/.test(l)) { fin(); dans = false; on = false; continue; }
        if (!dans) continue;
        if (/^Objectifs d’apprentissage$/.test(l)) { fin(); on = true; continue; }
        if (/^(Automatismes|Connaissances et capacités attendues|Prolongements possibles.*|Mises en perspective.*|Nombres relatifs|Nombres rationnels|Puissances|Calcul littéral et algébrique|Représentation de l’espace|Transformations|Angles|Triangles|Parallélogrammes|Statistiques|Probabilités|Proportionnalité|Fonctions|Cercles et disques|Distances|Médiatrice d’un segment|Bissectrice d’un angle saillant|Symétrie axiale|La vision dans l’espace|Les (fractions|aires|volumes|longueurs|probabilités)|Le repérage .*|Pourcentages|Algèbre|Grandeurs et mesures|Espace et géométrie|Organisation et gestion de données.*|La proportionnalité|Initiation à la pensée informatique|La fraction comme .*|Le sens quotient .*|Effectuer des opérations sur les fractions|Résoudre des problèmes mettant en jeu des nombres inconnus|Fonctions|La pensée informatique)$/.test(l)) { fin(); on = false; continue; }
        if (!on || /^\d+$/.test(l)) continue;
        if (/^[A-ZÉÀ-]/.test(l) || !cur) { fin(); cur = [n + 1, l.replace(/^- /, "")]; } else cur[1] += " " + l;
      } else if (k === "c2") {
        if (/^(Capacités attendues)$/.test(l)) { fin(); on = true; continue; }
        if (/^(Contenus|Démonstrations?|Exemples? d’algorithme|Approfondissements? possibles?.*|Objectifs|Histoire des mathématiques|Automatismes)$/.test(l) || /^[A-ZÉ][^.;:]{3,60}$/.test(l) && !/^[−-] /.test(l) && !cur) { fin(); on = false; continue; }
        if (!on) continue;
        if (/^[−-] /.test(l)) { fin(); cur = [n + 1, l.slice(2)]; } else if (cur) cur[1] += " " + l;
      } else {
        if (/^Ce que sait faire l’élève$/.test(l)) { fin(); on = true; continue; }
        if (/^(Exemples? de réussite|Attendus de fin d’année.*|Niveau \d|e)$/.test(l) || /Type d’exercice/.test(l)) { fin(); if (/Exemple/.test(l) && !/Type/.test(l)) on = false; continue; }
        if (!on) continue;
        if (/^[\uE000-\uF8FF•-]/.test(l)) { fin(); cur = [n + 1, l.replace(/^[\uE000-\uF8FF•-]\s*/, "")]; } else if (cur) cur[1] += " " + l;
      }
    }
  });
  fin(); return out;
}
/* objectifs qu'on ne range pas : ce sont des consignes générales, ou un morceau d'une phrase déjà citée */
const HORS = [ /* consignes générales, ou phrases citées autrement */
  /^(Comparer des fractions|Sur une droite graduée :|Dans le plan muni d’un repère orthogonal :|À partir des connaissances suivantes :.*|Il utilise les nombres premiers inférieurs à 100 pour :)$/,
  /^(Il décompose un problème en sous-problèmes|Il construit une figure en créant un motif|Il utilise simultanément les boucles|Il écrit plusieurs scripts)/, /* « niveau 3 », attendu en fin de 3e seulement : en 3e, ces phrases sont citées */
  /^(équation du premier degré|équations de la forme x|Il factorise une expression du type a - b)/]; /* sans leurs carrés dans le PDF : citées d'après le programme de 2020 */
const curl = (u, extra = []) => new Promise((fin) => execFile("curl", ["-sSL", "-m", "40", "-A", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36", ...extra, u], { maxBuffer: 1e9, encoding: "buffer" }, (e, o) => fin(e ? Buffer.alloc(0) : o)));
(async () => {
  if (process.argv.includes("--textes")) {
    const D = process.env.TEXTES || fs.mkdtempSync(path.join(os.tmpdir(), "programmes-")); let n = 0;
    for (const k in textes) {
      const f = path.join(D, k + ".pdf"); if (!fs.existsSync(f)) fs.writeFileSync(f, await curl(textes[k][1]));
      let brut = []; try { brut = execFileSync("pdftotext", ["-layout", f, "-"], { maxBuffer: 1e9, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\f"); } catch (e) {}
      const P = brut.map(net); t(`${textes[k][0]} : le texte se télécharge`, P.length > 5); if (P.length <= 5) continue;
      const cite = [];
      for (const x of L) for (const o of x.o) if (o[0] === k) { n++; cite.push(net(o[2])); t(`${x.k}, ${x.n}, page ${o[1]} : « ${o[2].slice(0, 90)} »`, P[o[1] - 1] && P[o[1] - 1].includes(net(o[2])), "introuvable à cette page" + (P.findIndex((p) => p.includes(net(o[2]))) >= 0 ? ", mais page " + (P.findIndex((p) => p.includes(net(o[2]))) + 1) : "")); }
      if (k === "c0") continue;
      const O = objectifs(k, brut), oublies = O.filter(([, s]) => { const m = net(s); return !cite.some((c) => m.includes(c) || c.includes(m)) && !HORS.some((h) => h.test(s)); });
      console.log(`${textes[k][0]} : ${O.length} objectifs, ${oublies.length} cités par aucune notion`);
      for (const [p, s] of oublies) { mal++; console.log(`   page ${p} : ${s.slice(0, 170)}`); }
    }
    console.log(`${n} phrases cherchées`);
    if (!process.env.TEXTES) fs.rmSync(D, { recursive: true });
  }
  if (process.argv.includes("--liens")) {
    const U = [...TOUS.values()]; let bons = 0;
    const un = async (r) => {
      let ok = false, dit = "";
      if (/youtube/.test(r.u)) { const o = (await curl("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(r.u))).toString(); try { const j = JSON.parse(o); dit = j.title + " | " + j.author_name; ok = r.s.startsWith(j.author_name) || (j.author_name === "jaicompris Maths" && /^Jaicompris/.test(r.s)); } catch (e) { dit = o.slice(0, 60); } }
      else if (/educmat/.test(r.u)) { const o = await curl(r.u); ok = o.slice(0, 5).toString() === "%PDF-"; dit = o.length + " octets"; }
      else { const o = (await curl(r.u)).toString(), m = /<title>([^<]*)</.exec(o); dit = m ? m[1].trim() : "sans titre"; ok = o.length > 2000 && !/404|introuvable/i.test(dit) && (!/phet/.test(r.u) || !!m); }
      if (ok) bons++; t(`lien : ${r.t} (${r.s})`, ok, r.u + " → " + dit); if (process.argv.includes("--titres")) console.log([r.t, r.s, dit, r.u].join("  |  "));
    };
    const Q = [...U]; await Promise.all(Array.from({ length: 8 }, async () => { while (Q.length) await un(Q.shift()); }));
    console.log(`${bons} liens bons sur ${U.length}`);
  }
  console.log((mal ? "ÉCHEC  " : "OK     ") + `programme : ${NOTIONS.length} notions, dont ${ICI} entraînées ici, ${TOUS.size} liens` + (mal ? " : " + mal + " défaut(s)" : ""));
  process.exit(mal ? 1 : 0);
})();
