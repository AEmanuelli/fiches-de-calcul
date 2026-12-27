/* Tous les tests, six à la fois. Lancer : node tests/tout.js
   Il faut Node, Playwright avec Chromium, Python 3, et poppler (pdftotext, pdfinfo) pour les PDF du guide. */
const { spawn } = require("child_process"), path = require("path");
const TESTS = [ /* les plus longs d'abord : l'ensemble finit plus tôt */
  ["site/niveau.js"], ["site/guide.js", "choix", "brevet"], ["site/guide.js", "ancien"], ["site/guide.js", "tout", "avant"], ["site/envoi.js"], ["site/guide.js", "liens", "place"],
  ["essai-sans-compte.js", "trajet"], ["site/trajets.js", "premiere_téléphone", "clavier"], ["site/trajets.js", "premiere_ordinateur", "sansreseau"], ["site/trajets.js", "retour_téléphone", "retour_ordinateur"], ["site/comptes.js", "cycle", "ancien", "vieux"], ["site/entrainement.js", "mois"], ["site/flash.js", "tailles"], ["site/guide.js", "premier", "feuille", "mois"], ["site/guide.js", "ecran", "retour", "chantier"], ["site/guide.js", "classe", "pourquoi"], ["site/guide.js", "largeurs", "clavier"], ["site/guide.js", "carte", "plusdevisite"],
  ["etapes.js", "120"], ["essai-sans-compte.js", "milieu", "leçons sans"], ["site/avis.js", "role", "coupure"], ["essai-sans-compte.js", "Changer", "neuf"], ["site/entrainement.js", "reprendre", "seul", "bravo"], ["hors-connexion.js"],
  ["site/entrainement.js", "trois_jours", "tables", "problemes", "choisir"], ["site/robustesse.js"], ["site/comptes.js", "code", "prof", "hostile", "raz"], ["site/avis.js", "question", "ailleurs", "vieux"], ["site/brevets.js"], ["site/flash.js", "trajet"], ["site/flash.js", "coupures"], ["site/details.js", "ajout", "inconnue", "papier"], ["site/details.js", "deuxieme", "apart"], ["site/details.js", "rechargee", "apres", "carte"],
  ["site/avis.js", "sans", "envoi", "brouillon"], ["problemes.js", "60"], ["site/script-google.js"], ["versions.js"], ["memoire.js"], ["attendus.js"], ["erreurs.js"], ["programme.js"], ["site/programme.js", "classes"], ["site/programme.js", "cocher", "suivi"], ["site/programme.js", "entrees", "images", "clavier"], ["site/programme.js", "carte"]
];
let mal = 0; const debut = Date.now(), file = TESTS.slice();
const un = ([f, ...a]) => new Promise(fin => {
  const t0 = Date.now();
  const p = spawn("node", [path.join(__dirname, f), ...a]); let t = "";
  p.stdout.on("data", x => t += x); p.stderr.on("data", x => t += x);
  p.on("close", code => { if (code) mal++; console.log((code ? "ÉCHEC  " : "ok     ") + [f, ...a].join(" ") + "  (" + Math.round((Date.now() - t0) / 1000) + " s)" + (code ? "\n" + t.trim().split("\n").slice(-14).join("\n") : "")); fin(); });
});
Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (file.length) await un(file.shift()); })).then(() => {
  console.log((mal ? mal + " test(s) en échec" : "Tout passe") + ", en " + Math.round((Date.now() - debut) / 1000) + " s"); process.exit(mal ? 1 : 0);
});
