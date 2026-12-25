/* L'adresse de chaque fichier js/ contient une empreinte de son contenu (js/etapes.js?v=1a2b3c4d) : après une modification,
   aucun navigateur ne garde l'ancienne version. Contrôle aussi que le script Google de la page est bien google/script.gs.
   Contrôler : node tests/versions.js            Mettre à jour index.html : node tests/versions.js --maj */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const R = path.join(__dirname, ".."), page = path.join(R, "index.html"), maj = process.argv.includes("--maj");
let html = fs.readFileSync(page, "utf8"), mal = [];
for (const f of fs.readdirSync(path.join(R, "js"))) {
  const h = crypto.createHash("sha256").update(fs.readFileSync(path.join(R, "js", f))).digest("hex").slice(0, 8), re = new RegExp("(src=\"js/" + f.replace(".", "\\.") + ")(?:\\?v=[0-9a-f]*)?\"");
  if (!re.test(html)) { mal.push(f + " : pas chargé par index.html"); continue; }
  const bon = html.replace(re, "$1?v=" + h + "\"");
  if (bon !== html) { if (!maj) mal.push(f + " : empreinte à mettre à jour"); html = bon; }
}
const gas = "const GAS=" + JSON.stringify(fs.readFileSync(path.join(R, "google", "script.gs"), "utf8")).replace(/<\//g, "<\\/") + ";", l = html.split("\n"), i = l.findIndex(x => x.startsWith("const GAS=\""));
if (l[i] !== gas) { if (!maj) mal.push("google/script.gs : différent du script contenu dans index.html"); l[i] = gas; html = l.join("\n"); }
if (maj) { fs.writeFileSync(page, html); console.log("index.html à jour"); }
else console.log(mal.length ? mal.join("\n") : "empreintes et script Google à jour");
process.exit(mal.length && !maj ? 1 : 0);
