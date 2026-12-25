/* « Donner mon avis » : relier la case à un formulaire Google, ou vérifier que le formulaire relié est toujours ouvert.
   Relier :    node tests/avis.js --relier "https://forms.gle/…"
   Essayer un lien sans rien changer :  node tests/avis.js "https://forms.gle/…"
   Vérifier :  node tests/avis.js
   Le formulaire est seulement lu : aucun message n'est envoyé. Il faut Internet et curl. */
const { execFileSync } = require("child_process"),
  fs = require("fs"),
  path = require("path");
const INDEX = process.env.INDEX || path.join(__dirname, "..", "index.html"),
  RE = /const AVIS=\{f:"([^"]*)",q:"([^"]*)"\};/;

const args = process.argv.slice(2),
  relier = args[0] === "--relier",
  page = fs.readFileSync(INDEX, "utf8"),
  actuel = page.match(RE);
let lien = relier ? args[1] : args[0];
const stop = (t) => {
  console.log("ÉCHEC  " + t);
  process.exit(1);
};
if (!actuel) stop("la ligne « const AVIS={f:…,q:…}; » est introuvable dans index.html.");
if (relier && !lien) stop("il manque le lien du formulaire.");
if (!lien && !actuel[1]) {
  console.log("Aucun formulaire relié : « Donner mon avis » mène à GitHub.");
  process.exit(0);
}
if (!lien) lien = `https://docs.google.com/forms/d/e/${actuel[1]}/viewform`;
if (!/^https:\/\/(forms\.gle|docs\.google\.com\/forms)\//.test(lien)) stop("ce lien n'est pas celui d'un formulaire Google.");
lien = lien.replace(/(\/forms\/d\/(?!e\/)[\w-]+)\/.*$/, "$1/viewform"); /* lien de modification : on prend la page publique */

/* lit la page publique, comme un visiteur sans compte */
let brut;
try {
  brut = execFileSync("curl", ["-sSL", "-m", "25", "-A", "Mozilla/5.0", "-w", "\n%{http_code} %{url_effective}", lien], { maxBuffer: 3e7 }).toString();
} catch (e) {
  stop("Google ne répond pas : " + String(e.message).split("\n")[0]);
}
const [, code, url] = brut.match(/\n(\d+) (\S+)$/) || [],
  html = brut.slice(0, brut.lastIndexOf("\n"));
if (/accounts\.google\.com/.test(url)) stop("le formulaire demande un compte Google. Dans « Publié », choisissez l'accès « Tous les utilisateurs disposant du lien » ; dans les paramètres, ne limitez pas à une réponse.");
if (/closedform/.test(url)) stop("le formulaire est fermé. Ouvrez-le et cliquez sur « Publier ».");
const f = (url || "").match(/\/forms\/(?:u\/\d+\/)?d\/e\/([\w-]+)\/viewform/),
  m = html.match(/FB_PUBLIC_LOAD_DATA_ = (.*?);<\/script>/s);
if (code !== "200" || !f || !m) stop(`ce formulaire n'est pas ouvert au public (réponse ${code}). Est-il publié ?`);

/* questions : [numéro, titre, aide, type, [[numéro de la réponse, choix, obligatoire]]] ; type 1 = Paragraphe, 0 = Réponse courte */
const Q = (JSON.parse(m[1])[1][1] || []).filter((x) => x[4]).flatMap((x) => x[4].map((y) => ({ titre: x[1] || "sans titre", type: x[3], n: String(y[0]), ob: !!y[2] })));
const choix = Q.find((x) => x.type === 1 && x.n === actuel[2]) || Q.find((x) => x.type === 1),
  soucis = [];
if (!choix) soucis.push("il faut une question de type « Paragraphe »" + (Q.length ? " (trouvé : " + Q.map((x) => `« ${x.titre} »`).join(", ") + ")" : ""));
for (const x of choix ? Q : []) if (x !== choix && x.ob) soucis.push(`la question « ${x.titre} » est obligatoire : le site n'y répond pas, Google refuserait tout`);
if (/name="emailAddress"/.test(html)) soucis.push("le formulaire réclame une adresse e-mail : désactivez-la dans les paramètres, rubrique « Réponses »");
if (soucis.length) stop(soucis.join(" ;\n       ") + ".");
if (!args.length && choix.n !== actuel[2]) stop("la question reliée n'existe plus. Relancez avec --relier.");

console.log(`ok     formulaire ouvert à tous, question « ${choix.titre} » (${choix.n})`);
if (relier) {
  fs.writeFileSync(INDEX, page.replace(RE, () => `const AVIS={f:"${f[1]}",q:"${choix.n}"};`));
  console.log("ok     relié dans index.html. Reste à lancer node tests/tout.js, publier, puis envoyer un vrai message d'essai.");
}
