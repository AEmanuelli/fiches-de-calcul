/* Tous les tests, quatre à la fois. Lancer : node tests/tout.js
   Il faut Node, Playwright avec Chromium, Python 3, et poppler (pdftotext, pdfinfo) pour les PDF du guide. */
const { spawn } = require("child_process"), path = require("path");
const TESTS = [
  ["versions.js"], ["memoire.js"], ["problemes.js", "60"], ["etapes.js", "120"], ["hors-connexion.js"],
  ["essai-sans-compte.js", "trajet"], ["essai-sans-compte.js", "milieu", "leçons sans"], ["essai-sans-compte.js", "Changer", "neuf"],
  ["site/script-google.js"], ["site/robustesse.js"], ["site/envoi.js"], ["site/entrainement.js", "mois"], ["site/entrainement.js", "trois_jours", "tables", "problemes", "choisir"], ["site/entrainement.js", "reprendre", "seul"],
  ["site/guide.js", "parent", "mois", "eleve", "avant"], ["site/guide.js", "prof", "retour", "ecran"], ["site/guide.js", "liens", "chantier"], ["site/guide.js", "tout", "plusdevisite", "clavier"],
  ["site/niveau.js"], ["site/comptes.js", "cycle", "ancien", "vieux"], ["site/comptes.js", "code", "prof", "hostile", "raz"], ["site/flash.js", "trajet"], ["site/flash.js", "tailles"],
  ["site/avis.js", "sans", "envoi", "brouillon"], ["site/avis.js", "role", "coupure"], ["site/avis.js", "question", "ailleurs", "vieux"], ["site/trajets.js"], ["site/brevets.js"]
];
let mal = 0; const debut = Date.now(), file = TESTS.slice();
const un = ([f, ...a]) => new Promise(fin => {
  const p = spawn("node", [path.join(__dirname, f), ...a]); let t = "";
  p.stdout.on("data", x => t += x); p.stderr.on("data", x => t += x);
  p.on("close", code => { if (code) mal++; console.log((code ? "ÉCHEC  " : "ok     ") + [f, ...a].join(" ") + (code ? "\n" + t.trim().split("\n").slice(-14).join("\n") : "")); fin(); });
});
Promise.all([0, 1, 2, 3].map(async () => { while (file.length) await un(file.shift()); })).then(() => {
  console.log((mal ? mal + " test(s) en échec" : "Tout passe") + ", en " + Math.round((Date.now() - debut) / 1000) + " s"); process.exit(mal ? 1 : 0);
});
