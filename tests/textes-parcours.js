/* Le parcours de tests/textes.js : fait afficher chaque texte dans une copie marquée du site, puis écrit textes.json. */
const M = require("./textes.js"), fs = require("fs"), path = require("path"), http = require("http"), { chromium } = require("playwright"), F = require("./site/faux-google.js");
const { DEB, FIN, RACINE, inventaire } = M;
const EXEC = "https://script.google.com/macros/s/AKfycbPROF_aaaaaaaPROF01/exec";
const TYPES = { ".js": "text/javascript; charset=utf-8", ".woff": "font/woff", ".png": "image/png", ".svg": "image/svg+xml", ".pdf": "application/pdf" };

/* ---- la copie marquée ---- */
const lire = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
function copie() {
  const src = lire("index.html"), gens = new Set([...src.matchAll(/^function ([sraceplt][A-Z]\w*)\(/gm)].map((m) => m[1]));
  const ligne = (pos) => src.slice(0, pos).split("\n").length - 1;
  /* textes écrits en HTML, hors scripts et styles */
  let html = src.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<style>[\s\S]*?<\/style>)|(<!--[\s\S]*?-->)|((?:(?!<script\b|<style>|<!--)[\s\S])+)/g, (m, o, c, f, style, com, reste, pos) =>
    o ? (/src=/.test(o) ? m : o + M.marquerScript(c, "index.html", ligne(pos), gens) + f) : style || com || M.marque(reste, "index.html", ligne(pos) + 1));
  const i = html.lastIndexOf("\n}\n</script>");
  html = html.slice(0, i) + "\nwindow.__T=c=>eval(c);" + html.slice(i);
  const js = {};
  for (const f of ["etapes", "dessins", "memoire", "problemes", "erreurs", "programme"]) js[f] = M.marquerScript(lire("js/" + f + ".js"), "js/" + f + ".js", 0, new Set());
  /* adresse des comptes ouverts à tous : vide aujourd'hui, les scènes peuvent la remplir pour lire les textes prévus */
  html = html.replace('const BASE=""', 'let BASE=""');
  return { html, js };
}

/* ---- dans la page : tout ce qui se lit, bloc par bloc ---- */
function collecteur() {
  window.__releve = ({ racine = "body", feuilles = false, sauf = "" } = {}) => {
    const out = [], NOYAU = /^(LI|P|H[1-6]|TD|TH|DT|DD|BUTTON|A|SUMMARY|LABEL|LEGEND|FIGCAPTION|OPTION|CAPTION)$/, BLOC = /^(LI|P|H[1-6]|TD|TH|DT|DD|UL|OL|DL|TABLE|DETAILS|SUMMARY|FIGURE|FORM|SECTION|ARTICLE|PRE|SELECT|svg)$/;
    const sans = (t) => t.replace(/[\u{F0000}-\u{10FFFD}]/gu, "");
    const ote = (e) => e.hidden || (e.getAttribute("aria-hidden") === "true" && !feuilles && e.tagName !== "svg") || e.matches("script,style,pre,.thumb" + (feuilles ? "x" : "") + (sauf ? "," + sauf : ""));
    /* un cadre qui contient ses propres paragraphes ou boutons se lit à part */
    const aPart = (e) => BLOC.test(e.tagName) || (/^(DIV|NAV|FORM|HEADER)$/.test(e.tagName) && !!e.querySelector("p,li,button,h1,h2,h3,h4,label,summary"));
    const vu = (e) => (e.tagName === "OPTION" ? e.closest("select").getClientRects().length : e.getClientRects().length) && getComputedStyle(e).visibility !== "hidden";
    const texte = (n, haut) => {
      if (n.nodeType === 3) return n.textContent.replace(/[ \t\r\n]+/g, " ");
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|SELECT|INPUT|TEXTAREA|IMG|svg|PRE)$/.test(n.tagName)) return "";
      if (!haut && (ote(n) || !n.getClientRects().length || aPart(n))) return "";
      if (n.matches(".f")) return "{" + texte(n.children[0], 1).trim() + "/" + texte(n.children[1], 1).trim() + "}";
      if (n.tagName === "SUP") return "^{" + n.textContent + "}";
      if (n.tagName === "BR") return "\n";
      if (n.matches(".rad") && !haut) { const x = texte(n, 1); return /^\d+$/.test(sans(x)) ? x : "{" + x + "}"; }
      if (n.matches(".vec") && !haut) return "→{" + texte(n, 1) + "}";
      let s = "";
      n.childNodes.forEach((c) => { const x = texte(c); s += (c.nodeType === 1 && /[\p{L}\d]$/u.test(sans(s)) && /^[\p{L}]/u.test(sans(x)) && !/^(SUP|SUB)$/.test(c.tagName) ? " " : "") + x; });
      if (/^(B|STRONG)$/.test(n.tagName) && !haut) return s.trim() ? "**" + s.trim() + "**" + (/\s$/.test(s) ? " " : "") : s;
      return !haut && /^(block|flex|grid|list-item)$/.test(getComputedStyle(n).display) ? "\n" + s + "\n" : s;
    };
    const genre = (e) => (/^H\d$/.test(e.tagName) ? "titre" : /^(BUTTON|A|SUMMARY)$/.test(e.tagName) ? "bouton" : e.tagName === "OPTION" ? "choix" : e.closest("[role=alert],[role=status],.fb,.terr,.ask,.gok") ? "message" : "texte");
    /* le tirage d'où vient un dessin, pour pouvoir le revoir */
    const tirage = (e) => { const d = e.closest("[data-g]"); return d ? { g: d.dataset.g } : {}; };
    const attrs = (e) => ["aria-label", "placeholder", "alt", "title"].forEach((a) => { const v = e.getAttribute(a); if (v && /[A-Za-zÀ-ÿ]{2}/.test(v)) out.push({ m: v, s: a === "placeholder" ? "champ" : "lecteur", ...tirage(e) }); });
    const va = (e) => {
      if (ote(e) || !vu(e)) return;
      attrs(e);
      if (e.tagName === "svg") return e.querySelectorAll("text").forEach((t) => /[A-Za-zÀ-ÿ]{3}/.test(t.textContent) && out.push({ m: t.textContent, s: "dessin", ...tirage(e) }));
      if (NOYAU.test(e.tagName) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
        const m = texte(e, 1).replace(/\u2060/g, "").replace(/[ \u00a0]*\n[\s\u00a0]*/g, "\n").trim();
        if (/[A-Za-zÀ-ÿ]{2}/.test(m)) out.push({ m, s: genre(e) });
        const plus = (c) => { if (aPart(c)) va(c); else if (!ote(c)) { attrs(c); [...c.children].forEach(plus); } };
        return [...e.children].forEach(plus);
      }
      [...e.children].forEach(va);
    };
    document.querySelectorAll(racine).forEach(va);
    return out;
  };
}

/* ---- relevé ---- */
const estMarque = (c) => c.codePointAt(0) >= DEB && c.codePointAt(0) < FIN;
const vues = new Set(); /* phrases du code vues à l'écran */
/* un nom de chapitre ou de fiche est un texte quand il est seul ; dans une phrase, c'est une partie variable */
const NOMS = /^(CAT\d?|TRAIN|DOM|COURT|CLS|TNOM|ENC|PAGES|NOMS|PRENOMS|ELLE|GENS)$/;
const U = new Map(); /* signature -> texte */
const nombre = (t) => t.replace(/(^|[^A-Za-zÀ-ÿ])[A-Z]{1,3}(?![A-Za-zà-ÿ])/g, "$1‹P›").replace(/ (?:km|hm|dam|dm|cm|mm|m|hL|dL|cL|mL|L|hg|dag|kg|dg|cg|mg|g|min|h|s|€|°C)[²³]?(?![A-Za-zà-ÿ])/g, " ‹u›").replace(/\{[^{}]*\}/g, "‹f›").replace(/\d+(?:[  ]\d{3})*(?:,\d+)?/g, "‹n›").replace(/‹n›(?:\^‹f›)?(?: × ‹n›(?:\^‹f›)?)+/g, "‹n›");
const ecarts = []; /* textes que la marque a changés : on garde le vrai */
const sansMarque = (t) => String(t).replace(/[\u{F0000}-\u{10FFFD}]/gu, "");
/* chaque écran range ses textes à part ; ils sont fusionnés à la fin, dans l'ordre des écrans : deux relevés à la suite donnent la même liste */
const { AsyncLocalStorage } = require("async_hooks"), ici = new AsyncLocalStorage(), tampons = new Map();
const horsMarques = (m) => { let dans = false, t = ""; for (const c of m) { if (estMarque(c)) dans = true; else if (c.codePointAt(0) === FIN) dans = false; else if (!dans) t += c; } return t; };
function ajoute(x) { const T = ici.getStore(); if (T) T.push(x); else fusionne(x); }
/* un numéro de question n'est pas un texte ; l'adresse du serveur d'essai devient celle du site */
const propre = (t) => t.replace(/http:\/\/127\.0\.0\.1:\d+\//g, "https://aemanuelli.github.io/fiches-de-calcul/").replace(/^\*\*⟦?\d+[a-z]?⟧?[.)]?\*\*[.)]?\s*/, "").replace(/⟧(\s*)⟦/g, "$1").replace(/\*\*\s*\*\*/g, "").replace(/[ \t]+/g, " ").trim();
function fusionne({ m, s, partie, lieu, lien, q, vrai, unique }) {
  const tous = [...m].filter(estMarque).map((c) => c.codePointAt(0) - DEB), ids = tous.filter((i) => !NOMS.test(inventaire[i].dans));
  tous.forEach((i) => vues.add(i));
  const seulNom = !ids.length && tous.length === 1 && !/[A-Za-zÀ-ÿ]{3}/.test(horsMarques(m).replace(/\b(6e|5e|4e|3e|2nde)\b/g, ""));
  if (seulNom) ids.push(tous[0]);
  const brut = sansMarque(m);
  /* ce qui n'est pas entre une marque et sa fin est variable : ⟦…⟧ */
  let t = "", dans = false, v = "";
  /* « Fractions · question 1 » : le nom est variable, les autres mots sont le texte */
  if (tous.length && !ids.length && !seulNom) { let d = false; for (const c of m) { if (estMarque(c)) { d = true; t += "⟦"; } else if (c.codePointAt(0) === FIN) { d = false; t += "⟧"; } else t += c; } t = t.replace(/(^|[^⟦\d,])(\d+(?:,\d+)?)(?![\d⟧e])/g, "$1⟦$2⟧"); m = ""; }
  const pose = () => {
    if (!tous.length) t += v;
    else v.split("\n").forEach((l, i) => { if (i) t += "\n"; t += /[^\s.,:;!?·*()«»]/.test(l) ? l.replace(/^([\s*.,:;!?»)·]*)([\s\S]*?)([\s*.,:;!?«(·]*)$/, (x, a, b, c) => a + "⟦" + b + "⟧" + c) : l; });
    v = "";
  };
  for (const c of m) {
    if (estMarque(c)) { const i = c.codePointAt(0) - DEB; if (seulNom || !NOMS.test(inventaire[i].dans)) { pose(); dans = true; } }
    else if (c.codePointAt(0) === FIN) dans = false; else if (dans) t += c; else v += c;
  }
  pose();
  t = propre(t);
  if (vrai !== undefined && brut !== vrai) { ecarts.push([lieu, brut, vrai]); t = propre(vrai); }
  const nu = t.replace(/⟦[\s\S]*?⟧/g, "⟦⟧");
  if (!/[A-Za-zÀ-ÿ]{2}/.test(t) || (/^Compte créé/.test(lieu) && !tous.length)) return; /* identifiant et code tirés au hasard */
  const cle = (vrai !== undefined && ids.length ? "§" + ids.join() : tous.length ? nu.replace(/\*\*/g, "").replace(/\s+/g, " ") : nombre(t)) + "|" + (/^(lecteur|champ|dessin)$/.test(s) ? s : "") + (unique || "");
  const u = U.get(cle);
  if (u) { if (!u.lieux.includes(lieu)) u.lieux.push(lieu); ids.forEach((i) => u.ids.add(i)); return; }
  U.set(cle, { t, s, partie, lieu, lien, q, lieux: [lieu], ids: new Set(ids), marque: !!ids.length });
}

/* ---- navigateur ---- */
let br, base;
const rates = [];
async function scene(nom, { memoire = {}, vp = { width: 1280, height: 900 }, google, vrai } = {}, f) {
  const ctx = await br.newContext({ viewport: vp, locale: "fr-FR", acceptDownloads: true, serviceWorkers: "block" });
  const net = { off: false }, T = []; tampons.set(nom, T);
  await ctx.route((u) => !u.href.startsWith(base), async (r) => {
    const q = r.request();
    if (!google || net.off || !q.url().startsWith("https://script.google.com/")) return r.abort();
    r.fulfill({ headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, body: JSON.stringify(q.method() === "GET" ? google.get() : google.post(q.postData().replace(/[\u{F0000}-\u{10FFFD}]/gu, ""))) });
    /* ce qui part vers la feuille du professeur se lit aussi */
    if (q.method() === "POST") try { JSON.parse(q.postData(), (k, v) => { if (typeof v === "string" && [...v].some(estMarque) && v.length < 400 && !/^[[{]/.test(sansMarque(v))) T.push({ m: v, s: "texte", partie: "comptes", lieu: "Feuille Google, résultats reçus", lien: "#suivi" }); return v; }); } catch (e) {}
  });
  await ctx.addInitScript(collecteur);
  /* un hasard qui se répète d'un relevé à l'autre */
  await ctx.addInitScript((g) => { Math.random = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, [...nom].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) | 0, 7));
  await ctx.addInitScript((m) => { if (sessionStorage.getItem("posée")) return; sessionStorage.setItem("posée", 1); for (const k in m) localStorage.setItem(k, typeof m[k] === "string" ? m[k] : JSON.stringify(m[k])); }, memoire);
  const p = await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => rates.push(nom + " : " + String(e).slice(0, 160)));
  p.net = net;
  p.va = async (h = "") => { await p.goto(base + "?s=" + Math.random().toString(36).slice(2) + h); await p.waitForTimeout(90); };
  p.vrai = async (code) => { const z = await ctx.newPage(); await z.goto(base + "vrai#entrainement"); const r = await z.evaluate(`(()=>{const T=__T;${code}})()`); await z.close(); return r; };
  /* le même dessin dans la copie marquée et dans le vrai site : si la marque a changé le texte (majuscule, élision), on garde le vrai */
  p.lisDeux = async (code, partie, lieu, lien, opt) => {
    if (!p.z) { p.z = await ctx.newPage(); await p.z.goto(base + "vrai#entrainement"); }
    const joue = (x) => x.evaluate(`(()=>{const T=__T;let z=document.getElementById("zone");if(!z){z=document.createElement("div");z.id="zone";z.style.cssText="position:absolute;left:0;top:0;width:900px;background:#fff";document.body.appendChild(z)}z.innerHTML=(()=>{${code}})()})()`).then(() => x.evaluate((o) => __releve(o), { racine: "#zone", ...opt }));
    const [A, B] = await Promise.all([joue(p), joue(p.z)]), pareil = A.length === B.length;
    if (!pareil) rates.push(nom + " : " + lieu + ", " + A.length + " textes dans la copie, " + B.length + " dans le vrai site");
    A.forEach((x, i) => ajoute({ ...x, ...(pareil ? { vrai: B[i].m } : {}), partie, lieu, lien: x.g ? lien.replace(/\d+$/, x.g) : lien }));
  };
  p.T = (code) => p.evaluate(`(()=>{const T=__T;${code}})()`);
  p.lis = async (partie, lieu, lien = "", opt = {}) => {
    await p.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    (await p.evaluate((o) => __releve(o), { sauf: "#qb,.qbox,.nvn,.avq,.viq", ...opt })).forEach((x) => ajoute({ ...x, partie, lieu, lien }));
  };
  try { await ici.run(T, () => f(p, ctx)); } catch (e) { rates.push(nom + " : " + String(e.message || e).split("\n")[0].slice(0, 200)); }
  await ctx.close();
}
module.exports = { NOMS, ecarts, fusionneTout: (noms) => noms.forEach((n) => (tampons.get(n) || []).forEach(fusionne)), sansMarque, copie, collecteur, ajoute, scene, U, vues, rates, lire, EXEC, TYPES, RACINE, F, inventaire, nombre, demarre: async () => {
  const { html, js } = (module.exports.marquee = copie()), v0 = lire("index.html"), iv = v0.lastIndexOf("\n}\n</script>"), vraie = v0.slice(0, iv) + "\nwindow.__T=c=>eval(c);" + v0.slice(iv);
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]), m = /^\/js\/(\w+)\.js$/.exec(u);
    if (u === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(html); }
    /* le site tel quel, sous /vrai ; ses fichiers js viennent alors du dépôt */
    if (u === "/vrai") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(vraie.replace(/src="js\//g, 'src="tel-quel/js/')); }
    if (u.startsWith("/tel-quel/js/")) { r.writeHead(200, { "content-type": TYPES[".js"] }); return r.end(lire(u.slice(10))); }
    if (m && js[m[1]]) { r.writeHead(200, { "content-type": TYPES[".js"] }); return r.end(js[m[1]]); }
    const f = path.join(RACINE, u);
    if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); r.end(fs.readFileSync(f));
  });
  await new Promise((f) => srv.listen(0, "127.0.0.1", f));
  base = `http://127.0.0.1:${srv.address().port}/`;
  br = await chromium.launch();
  return async () => { await br.close(); srv.close(); };
} };
