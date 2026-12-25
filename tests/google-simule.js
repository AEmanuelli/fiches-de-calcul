/* Faux Google : exécute, dans Node, le script Apps Script fourni par le site (constante GAS de index.html),
   avec un classeur en mémoire. Rien ne part sur Internet. */
const vm = require("vm"), crypto = require("crypto");

function lireGAS(html) {
  const l = html.split("\n").find(x => x.startsWith('const GAS="'));
  if (!l) throw Error("constante GAS introuvable dans index.html");
  return vm.runInNewContext(l.replace("const GAS=", "(").replace(/;\s*$/, ")"));
}

function fauxOnglet() {
  const L = [];
  const cel = (l, c) => (L[l - 1] && L[l - 1][c - 1] !== undefined ? L[l - 1][c - 1] : "");
  const met = (l, c, v) => { while (L.length < l) L.push([]); L[l - 1][c - 1] = typeof v === "string" ? v.replace(/^'/, "") : v; };
  return {
    lignes: L,
    getLastRow: () => L.length,
    getMaxRows: () => 1e4,
    insertRowsAfter() {},
    clearContents() { L.length = 0; },
    setConditionalFormatRules() {},
    appendRow(r) { const l = L.length + 1; r.forEach((v, i) => met(l, i + 1, v)); },
    setFrozenRows() {},
    deleteRow(l) { L.splice(l - 1, 1); },
    getRange: (l, c, n = 1, m = 1) => ({
      getValue: () => cel(l, c),
      setValue: v => met(l, c, v),
      getValues: () => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => cel(l + i, c + j))),
      setValues: V => V.forEach((r, i) => r.forEach((v, j) => met(l + i, c + j, v)))
    })
  };
}

function googleSimule(html) {
  const onglets = {}, cache = {}, demandes = [];
  const monde = {
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: t => ({ t, setMimeType() { return this; } }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, getUuid: () => crypto.randomUUID(),
      computeDigest: (_, t) => crypto.createHash("sha256").update(t, "utf8").digest(), base64Encode: b => Buffer.from(b).toString("base64")
    },
    SpreadsheetApp: { newConditionalFormatRule: () => { const o = {}; for (const k of ["setRanges", "setBackground", "whenNumberBetween", "build"]) o[k] = () => o; return o; }, getActiveSpreadsheet: () => ({ getSheetByName: n => onglets[n] || null, insertSheet: n => (onglets[n] = fauxOnglet()) }) }
  };
  vm.createContext(monde);
  vm.runInContext(lireGAS(html), monde);
  return {
    demandes,
    lignes: n => (onglets[n] ? onglets[n].lignes.slice(1) : []),
    get: () => monde.doGet().t,
    post(corps) { demandes.push(JSON.parse(corps)); return monde.doPost({ postData: { contents: corps } }).t; }
  };
}
module.exports = { googleSimule };
