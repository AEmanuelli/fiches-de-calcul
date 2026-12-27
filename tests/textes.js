/* Tous les textes du site, tels qu'on les lit, pour les relire.
   node tests/textes.js <dossier de sortie, hors du dépôt> [--avant ancien.json]
   --avant : la liste précédente ; un texte modifié garde alors sa clé, et sa relecture n'est pas perdue.
   Comment : chaque phrase écrite dans le code reçoit une marque invisible, dans une copie. Un navigateur parcourt cette copie ;
   chaque texte affiché dit alors de quelles phrases du code il vient, et à quel endroit. Un modèle à nombres variables n'est donc
   listé qu'une fois, avec un exemple rempli. Les phrases du code jamais vues à l'écran sont listées à part.
   Il faut Playwright, Chromium et acorn (npm install --no-save acorn). */
const fs = require("fs"), path = require("path"), http = require("http");
const RACINE = path.join(__dirname, "..");
const acorn = (() => { try { return require("acorn"); } catch (e) { console.log("Il manque acorn : npm install --no-save acorn"); process.exit(1); } })();

/* ---- 1. marquer les phrases du code ---- */
const DEB = 0xf0000, FIN = 0x10fffd; /* zone privée d'Unicode : un signe par phrase, un signe de fin */
const inventaire = []; /* { fichier, ligne, t, dans } ; l'indice est la marque, « dans » la table ou la fonction qui contient la phrase */
let dans = "", force = false;
const LETTRES = /[A-Za-zÀ-ÿœŒ]{2,}/;
/* js/programme.js : une phrase officielle, avec sa page, ne se corrige pas ; une liste de clés (« dec arr », « prio|6 07-02 », « 5for 5dis ») sert à la machine */
const autre = (t, f) => /programme\.js$/.test(f) && (/^~?(\w+\/)?\d+:/.test(t) || /\|/.test(t) || /^[\w-]{11}$/.test(t) || /^[a-z]\w*( \w+)*$/.test(t) || /^\d[a-z]{3}\d?( \w+)*$/.test(t));
/* un mot isolé en minuscules sans accent est presque toujours un nom de code (« quatrieme », « click ») */
const phrase = (t) => LETTRES.test(t) && (/\s/.test(t.trim()) || /[À-ÿœŒ’']/.test(t) || /^[A-ZÀ-Þ][a-zà-ÿœ]/.test(t.trim())) && !/^[\s\d.,:;(){}#%-]*$/.test(t);
const technique = (t) => /^(https?:|data:|M\d|#[\w-]+$|\.[\w-]+|[\w-]+:[\w#(]|[a-z-]+=)|^[\w./-]+\.(js|png|svg|pdf|woff|webmanifest)$|xmlns|viewBox/.test(t.trim()) || /^[\w-]+(\s+[\w-]+)*\s*\{/.test(t.trim());
const mot = (id) => String.fromCodePoint(DEB + id);
/* lit un morceau de HTML caractère par caractère : le texte entre deux balises est une phrase, la valeur d'un attribut lu par les gens aussi.
   etat passe d'un morceau de gabarit au suivant : un ${…} peut couper une balise en deux */
const LUS = /^(aria-label|placeholder|alt|title)$/;
const marque = (texte, fichier, ligne, etat = { balise: false, attr: null, q: "" }, gabarit = false) => {
  const pose = (t) => {
    if (!(force ? LETTRES.test(t) : phrase(t)) || technique(t) || autre(t, fichier)) return t;
    const [, a, c, z] = t.match(/^(\s*)([\s\S]*?)(\s*)$/);
    inventaire.push({ fichier, ligne, t: c, dans });
    return a + mot(inventaire.length - 1) + c + String.fromCodePoint(FIN) + z;
  };
  let out = "", buf = "", i = 0;
  const vide = (lu) => { out += lu ? pose(buf) : buf; buf = ""; };
  while (i < texte.length) {
    const c = texte[i];
    if (etat.attr !== null) {
      if (c === etat.q) { vide(LUS.test(etat.attr)); etat.attr = null; out += c; } else buf += c;
    } else if (etat.balise) {
      if (c === ">") { vide(false); etat.balise = false; out += c; }
      else {
        const m = /^([\w-]+)=(["'])/.exec(texte.slice(i));
        if (m && !/[\w-]/.test(texte[i - 1] || " ")) { buf += m[0]; vide(false); etat.attr = m[1]; etat.q = m[2]; i += m[0].length; continue; }
        buf += c;
      }
    } else if (c === "<" && (/[a-zA-Z/!]/.test(texte[i + 1] || "") || (gabarit && i === texte.length - 1))) { /* `<${h}>` : la balise est coupée */ vide(true); etat.balise = true; buf = c; }
    else buf += c;
    i++;
  }
  vide(etat.attr !== null ? LUS.test(etat.attr) : !etat.balise);
  return out;
};
/* endroits où une chaîne sert à la machine : clés, comparaisons, sélecteurs */
const FONCTIONS = /^(getElementById|querySelector|querySelectorAll|closest|matches|addEventListener|removeEventListener|createElement|setAttribute|getAttribute|hasAttribute|toggle|contains|includes|indexOf|startsWith|endsWith|split|join|test|match|matchAll|exec|getItem|setItem|removeItem|use|open|dispatchEvent|supports|matchMedia|setProperty|getPropertyValue|insertAdjacentHTML|charCodeAt|\$|nrm|regMix|nom|Error|RegExp)$/;
/* fonctions dont le texte est relu par le programme : énoncés des questions (relevés à part, par leur affichage) */
let EXCLUES = new Set(["trou", "clair", "avecPref", "trainQ", "mkQ", "poly", "search", "chapitres", "aFinir", "banal", "durete", "forme", "check", "norm", "parseRich"]);
const EXCLUS_VAR = new Set(["PREF", "PREFM", "FORM", "KW", "SYN", "STOP", "GAS", "CSS", "MOTS", "LET3", "CALC", "HW", "QUI"]);
function marquerScript(code, fichier, decalage, exclues) {
  /* une phrase que le programme compare (x.t !== "On rassemble.") ne reçoit pas de marque */
  const comparees = new Set([...code.matchAll(/[!=]==?\s*"([^"\\]*\s[^"\\]*)"|"([^"\\]*\s[^"\\]*)"\s*[!=]==?/g)].map((m) => m[1] || m[2]));
  const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", locations: true, allowReturnOutsideFunction: true }), C = [];
  const nomAppel = (n) => (n.callee.type === "Identifier" ? n.callee.name : n.callee.property && n.callee.property.name) || "";
  const va = (n, parent, cle, hors) => {
    if (!n || typeof n.type !== "string") return;
    /* V("tu", "vous") : deux façons de dire, toujours du texte */
    if (n.type === "CallExpression" && n.callee.name === "V" && !hors) { const f = force; force = true; n.arguments.forEach((a) => va(a, n, "arguments", hors)); force = f; return; }
    const nom = (n.type === "FunctionDeclaration" || n.type === "VariableDeclarator") && n.id && n.id.type === "Identifier" && !dans ? n.id.name : "";
    if (nom) { dans = nom; suite(n, hors); dans = ""; return; }
    suite(n, hors);
  };
  const suite = (n, hors) => {
    if (n.type === "FunctionDeclaration" && n.id && (exclues.has(n.id.name) || EXCLUES.has(n.id.name))) return;
    if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && (EXCLUS_VAR.has(n.id.name) || exclues.has(n.id.name) || EXCLUES.has(n.id.name))) return;
    if (n.type === "Literal" && typeof n.value === "string") {
      if (!hors && !comparees.has(n.value)) { const x = marque(n.value, fichier, n.loc.start.line + decalage); if (x !== n.value) C.push([n.start, n.end, JSON.stringify(x)]); }
      return;
    }
    if (n.type === "TemplateLiteral") {
      const etat = { balise: false, attr: null, q: "" };
      n.quasis.forEach((q) => { if (hors) return; const x = marque(q.value.cooked, fichier, q.loc.start.line + decalage, etat, true); if (x !== q.value.cooked) C.push([q.start, q.end, x.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")]); });
      n.expressions.forEach((e) => va(e, n, "expressions", hors));
      return;
    }
    for (const k in n) {
      if (k === "loc" || k === "start" || k === "end") continue;
      const v = n[k];
      let h = hors;
      if (n.type === "Property" && k === "key" && !n.computed) h = true;
      if (n.type === "MemberExpression" && k === "property") h = true;
      if (n.type === "BinaryExpression" && /^(===|!==|==|!=|in|instanceof)$/.test(n.operator)) h = true;
      if (n.type === "SwitchCase" && k === "test") h = true;
      if (n.type === "CallExpression" && k === "arguments") { const f = nomAppel(n);
        /* le nom d'un événement ou d'un sélecteur n'est pas un texte, mais la fonction qui réagit au clic en contient */
        if (FONCTIONS.test(f)) { v.forEach((a, i) => va(a, n, k, /^(Arrow)?Function/.test(a.type) || (f === "insertAdjacentHTML" && i === 1) || (f === "setAttribute" && i === 1 && LUS.test(v[0].value || "")) ? hors : true)); continue; } if (f === "replace") { v.forEach((a, i) => va(a, n, k, i === 0 ? true : hors)); continue; } }
      if (n.type === "NewExpression" && k === "arguments") h = true;
      if (Array.isArray(v)) v.forEach((x) => va(x, n, k, h));
      else va(v, n, k, h);
    }
  };
  va(ast, null, "", false);
  C.sort((a, b) => b[0] - a[0]);
  for (const [a, b, x] of C) code = code.slice(0, a) + x + code.slice(b);
  return code;
}
/* Les messages brefs (toast, état de la sauvegarde, texte posé dans la page) dépendent souvent d'une panne : on les lit dans le code marqué.
   Une partie calculée devient « … » ; un choix (oui ? "a" : "b") donne les deux phrases. */
function messages(code) {
  const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true }), out = [];
  const croise = (A, B) => A.flatMap((a) => B.map((b) => a + b)).slice(0, 24);
  const formes = (n) => {
    if (!n) return ["…"];
    if (n.type === "Literal") return [String(n.value)];
    if (n.type === "TemplateLiteral") return n.quasis.reduce((A, q, i) => croise(croise(A, [q.value.cooked]), i < n.expressions.length ? formes(n.expressions[i]) : [""]), [""]);
    if (n.type === "ConditionalExpression") return formes(n.consequent).concat(formes(n.alternate));
    if (n.type === "LogicalExpression") return formes(n.left).concat(formes(n.right));
    if (n.type === "BinaryExpression" && n.operator === "+") return croise(formes(n.left), formes(n.right));
    if (n.type === "ParenthesizedExpression") return formes(n.expression);
    if (n.type === "CallExpression" && n.callee.name === "V") return n.arguments.flatMap(formes);
    if (n.type === "CallExpression" && n.callee.name === "esc") return formes(n.arguments[0]);
    return ["…"];
  };
  const va = (n) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach(va);
    if (n.type === "CallExpression" && /^(toast|syTxt|say)$/.test(n.callee.name || "")) formes(n.arguments[0]).forEach((t) => out.push({ t, ou: n.callee.name }));
    if (n.type === "AssignmentExpression" && n.left.type === "MemberExpression" && n.left.property.name === "textContent") formes(n.right).forEach((t) => out.push({ t, ou: "page" }));
    for (const k in n) if (k !== "type") va(n[k]);
  };
  va(ast);
  return out;
}
module.exports = { messages, marque, marquerScript, inventaire, DEB, FIN, RACINE };
if (require.main === module) require("./textes-liste.js");
