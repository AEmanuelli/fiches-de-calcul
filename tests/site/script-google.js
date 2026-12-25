/* Le script google/script.gs seul : comptes, codes, conflits, synthèses, ménage, injections. */
const fs = require("fs"),
  path = require("path"),
  F = require("./faux-google.js"),
  src = fs.readFileSync(path.join(__dirname, "..", "..", "google", "script.gs"), "utf8");
let ko = 0;
const t = (n, c) => {
  if (!c) ko++;
  if (!c || process.env.DETAIL) console.log((c ? "  ok     " : "  ÉCHEC  ") + n);
};
const g = F(src),
  M = g.mots();
t("mots : " + M.length + ", uniques, sans accent", new Set(M).size === M.length && M.every((m) => /^[a-z]+$/.test(m)));
t("doGet", g.get().v === 3);
let a = g.post({ action: "creer", initiales: "éb", groupe: "3E2", classe: "Troisième" });
t("création : " + a.id + " / " + a.code, a.ok && /^EB\d{3}$/.test(a.id) && a.code.split(" ").length === 3);
const C = g.SS.s.Comptes;
t("groupe « 3E2 » gardé en texte", C.r[1][1] === "3E2");
t("ni code ni jeton en clair dans la feuille", !JSON.stringify(C.r).includes(a.code) && !JSON.stringify(C.r).includes(a.jeton));
let RV = "";
const N = ["4e", "5e", "4e", "", "", "", "", ""],
  s = { action: "sauver", id: a.id, jeton: a.jeton, groupe: "3E2", classe: "Troisième", xp: 55, niveaux: N, data: '{"xp":55}' };
t("sauver", (RV = g.post(s)).ok && C.r[1][4] === "4e" && C.r[1][12] === 55 && C.r[1][17] === '{"xp":55}');
t("lire", g.post({ action: "lire", id: a.id, jeton: a.jeton }).data === '{"xp":55}');
t(
  "jeton faux refusé",
  g.post({ ...s, jeton: "x" }).err === "compte" && g.post({ action: "lire", id: a.id }).err === "compte" && g.post({ action: "effacer", id: a.id, jeton: "" }).err === "compte",
);
t(
  "connexion, casse et tirets libres",
  (() => {
    const r = g.post({ action: "entrer", id: a.id.toLowerCase(), code: " " + a.code.toUpperCase().replace(/ /g, "-") + " " });
    return r.ok && r.data === '{"xp":55}' && g.post({ action: "lire", id: a.id, jeton: r.jeton }).ok;
  })(),
);
t("mauvais code refusé", g.post({ action: "entrer", id: a.id, code: "a b c" }).err === "code");
t("compte inconnu : même message", g.post({ action: "entrer", id: "ZZ999", code: "a b c" }).err === "code");
let k = 0;
for (let i = 0; i < 12; i++) if (g.post({ action: "entrer", id: a.id, code: "x y z" }).err === "attente") k++;
t("blocage après 8 essais", k >= 4 && g.post({ action: "entrer", id: a.id, code: a.code }).err === "attente");
g.cache = {};
for (const x in g.cache) delete g.cache[x];
const g2 = F(src),
  b = g2.post({ action: "creer", initiales: "AB" }),
  c2 = g2.SS.s.Comptes;
c2.r[1][13] = "Bateau Rouge 7";
let r = g2.post({ action: "entrer", id: b.id, code: "bateau rouge 7" });
t(
  "code remplacé par le professeur",
  r.ok && c2.r[1][13] === "" && g2.post({ action: "entrer", id: b.id, code: "bateau rouge 7" }).ok && g2.post({ action: "entrer", id: b.id, code: b.code }).err === "code",
);
t("anciens appareils déconnectés", g2.post({ action: "lire", id: b.id, jeton: b.jeton }).err === "compte");
r = g2.post({ action: "entrer", id: b.id, code: "bateau rouge 7" });
t("se déconnecter", g2.post({ action: "sortir", id: b.id, jeton: r.jeton }).ok && g2.post({ action: "lire", id: b.id, jeton: r.jeton }).err === "compte");
r = g2.post({ action: "entrer", id: b.id, code: "bateau rouge 7" });
g2.post({ initiales: b.id, score: 3, total: 5 });
g2.post({ initiales: "AUTRE", score: 3, total: 5 });
t("supprimer le compte et ses résultats", g2.post({ action: "effacer", id: b.id, jeton: r.jeton }).ok && c2.r.length === 1 && g2.SS.s["Résultats"].r.length === 2);
t(
  "injection de formule neutralisée",
  g2.post({ initiales: "=1+1", groupe: "@x", classe: '=IMPORTXML("http://x")', theme: "+a", score: "=2", total: 5, niveau: "x", xp: 1, duree: 2, erreurs: '=HYPERLINK("x")' }).ok &&
    !g2.formules.length &&
    !g.formules.length,
);
t("demande illisible", g2.post("pas du json").err === "demande" && g2.post({ action: "constructor" }).err === "action" && g2.post({ action: "toString" }).err === "action");
t("occupé", ((g2.occupe = 1), g2.post({ action: "lire" }).err === "occupe"));
g2.occupe = 0;
const g3 = F(src);
g3.lie = false;
const d = g3.post({ action: "creer", initiales: "AB" });
g3.post({ action: "creer", initiales: "CD" });
t("script seul : crée un seul classeur", d.ok && g3.cree === 1);
g3.post({ initiales: d.id, score: 1, total: 5 });
g3.now = Date.now() + 400 * 864e5;
g3.cache = {};
g3.post({ action: "creer", initiales: "EF" });
t("ménage après 12 mois : comptes et résultats", g3.SS.s.Comptes.r.length === 2 && g3.SS.s["Résultats"].r.length === 1);
const S = new Set();
const g4 = F(src);
for (let i = 0; i < 250; i++) {
  const x = g4.post({ action: "creer", initiales: "A" });
  S.add(x.id);
}
t("250 comptes « A » : identifiants uniques", S.size === 250);
t(
  "conflit entre deux appareils",
  (() => {
    const x = g.post({ ...s, data: '{"xp":60}' });
    return x.err === "conflit" && x.data === '{"xp":55}' && g.post({ ...s, data: '{"xp":60}', rev: x.rev }).ok;
  })(),
);
t("taille", g.post({ ...s, data: '"' + "x".repeat(46000) + '"' }).err === "taille");
// synthèse par chapitre et par élève
{
  const G = F(src),
    env = (e, g, det, n) =>
      G.post({ initiales: e, groupe: g, classe: "Quatrième", theme: "Séance du jour", score: 1, total: 5, niveau: "", xp: 10, duree: 60, erreurs: "", detail: det }),
    T0 = Date.parse("2027-01-10T10:00:00");
  G.now = T0 - 40 * 864e5;
  env("VIEUX", "4B", { Fractions: [0, 5] });
  G.now = T0 - 10 * 864e5;
  G.cache = {};
  for (const x in G.cache) delete G.cache[x];
  env("AB417", "4B", { Fractions: [2, 5], "Puissances de 10": [5, 5] });
  G.now = T0;
  const vide = () => {
    for (const x of Object.keys(G.cache)) delete G.cache[x];
  };
  vide();
  env("AB417", "4B", { Fractions: [1, 5] });
  env("CD200", "4B", { Fractions: [4, 5], Équations: [1, 1] });
  env("EF300", "4A", { Équations: [0, 5] });
  vide();
  env("CD200", "4B", { "=1+1": [1, "x"], "a;b/c": [3, 4] });
  const H = G.SS.s["Par chapitre"].r,
    E = G.SS.s["Par élève"].r,
    li = (L, ...k) => L.find((r) => k.every((x) => r.includes(x)));
  t("par chapitre : Fractions 4B, 7 sur 15, 2 élèves", ((r) => r && r[2] === 47 && r[3] === 15 && r[4] === 2)(li(H, "4B", "Fractions")));
  t("« Puissances de 10 » bien lu", ((r) => r && r[2] === 100 && r[3] === 5)(li(H, "4B", "Puissances de 10")));
  t("plus de 30 jours : absent", !E.some((r) => r[1] === "VIEUX"));
  t("le moins réussi d'abord, groupe par groupe", H[1][0] === "4A" && H.slice(2).every((r, i, A) => !i || r[2] >= A[i - 1][2]));
  t("par élève : 2 séances en 30 jours, 1 en 7 jours, Fractions à reprendre", ((r) => r && r[2] === 1 && r[3] === 2 && /^Fractions$/.test(r[6]))(li(E, "AB417")));
  t("titres en place, aucune formule", H[0][2] === "Réussite (%)" && E[0].length === 7 && !G.formules.length);
  t("couleurs posées une fois", G.SS.s["Par chapitre"].regles.length === 2);
  const a = G.post({ action: "creer", initiales: "ZZ", groupe: "4B", classe: "Quatrième" });
  vide();
  env(a.id, "4B", { Fractions: [0, 5] });
  t("le compte apparaît", !!li(G.SS.s["Par élève"].r, a.id));
  G.post({ action: "effacer", id: a.id, jeton: a.jeton });
  t("compte supprimé : disparaît aussi des synthèses", !li(G.SS.s["Par élève"].r, a.id) && li(G.SS.s["Par chapitre"].r, "4B", "Fractions")[3] === 15);
  vide();
  for (let i = 0; i < 1300; i++) {
    if (i % 400 === 0) vide();
    env("X" + i, "3A", { Fractions: [1, 2] });
  }
  vide();
  env("Y", "3A", { Fractions: [1, 2] });
  t("plus de 1 000 élèves : la feuille s'agrandit", G.SS.s["Par élève"].r.length > 1300);
  // feuille venue de la version 2 : titres complétés
  const g5 = F(src);
  g5.SS.insertSheet("Comptes").appendRow(["Identifiant", "Groupe", "Classe", "Dernière visite", "a", "b", "c", "d", "e", "f", "g", "h", "XP", "n", "s", "e", "a", "p"]);
  g5.SS.insertSheet("Résultats").appendRow(["Date", "Élève", "Groupe", "Classe", "Compétence", "Score", "Sur", "Niveau", "XP total", "Durée (s)", "Erreurs"]);
  g5.post({ initiales: "AB", score: 1, total: 5, detail: { Fractions: [1, 5] } });
  t(
    "ancienne feuille : titres mis à jour",
    /^Points/.test(g5.SS.s.Comptes.r[0][12]) && g5.SS.s["Résultats"].r[0][11] === "Détail par chapitre" && g5.SS.s["Résultats"].r[1][11] === "Fractions 1/5",
  );
}
console.log((ko ? "ÉCHEC  " : "OK     ") + "script Google" + (ko ? " : " + ko + " défaut(s)" : ""));
process.exit(ko ? 1 : 0);
