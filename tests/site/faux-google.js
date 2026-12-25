// faux Google : exécute le vrai script Apps Script avec des feuilles en mémoire qui se comportent comme Sheets
const crypto = require("crypto"),
  vm = require("vm");
module.exports = (src) => {
  const G = { now: null, props: {}, cache: {}, formules: [] };
  const conv = (v) => {
    if (typeof v !== "string") return v;
    if (v[0] === "'") return v.slice(1);
    if (v[0] === "=" || /^[+@]/.test(v)) {
      G.formules.push(v);
      return "#FORMULE";
    }
    if (/^\d+(\.\d+)?(e\d+)?$/i.test(v)) return Number(v);
    return v;
  };
  class Sh {
    constructor(n) {
      this.n = n;
      this.r = [];
    }
    getLastRow() {
      return this.r.length;
    }
    getMaxRows() {
      return Math.max(this.max || 1000, this.r.length);
    }
    insertRowsAfter(l, n) {
      if (l !== this.getMaxRows()) throw Error("insertion");
      this.max = l + n;
    }
    clearContents() {
      this.r = [];
    }
    setConditionalFormatRules(R) {
      this.regles = R;
    }
    appendRow(a) {
      this.r.push(a.map(conv));
    }
    setFrozenRows() {}
    deleteRow(i) {
      this.r.splice(i - 1, 1);
    }
    getRange(l, c, h = 1, w = 1) {
      const s = this;
      if (l < 1 || h < 1 || w < 1 || l + h - 1 > s.getMaxRows()) throw Error("plage hors feuille " + [l, c, h, w, s.r.length]);
      return {
        getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => (s.r[l - 1 + i] || [])[c - 1 + j] ?? "")),
        getValue: () => (s.r[l - 1] || [])[c - 1] ?? "",
        setValue: (v) => {
          (s.r[l - 1] = s.r[l - 1] || [])[c - 1] = conv(v);
        },
        setValues: (V) => {
          if (V.length !== h || V.some((x) => x.length !== w)) throw Error("dimensions");
          V.forEach((x, i) => {
            while (s.r.length < l + i) s.r.push([]);
            x.forEach((v, j) => {
              s.r[l - 1 + i][c - 1 + j] = conv(v);
            });
          });
        },
      };
    }
  }
  const SS = {
    s: {},
    getSheetByName(n) {
      return this.s[n] || null;
    },
    insertSheet(n) {
      return (this.s[n] = new Sh(n));
    },
    getId() {
      return "ID1";
    },
  };
  G.SS = SS;
  G.lie = true;
  class D extends Date {
    constructor(...a) {
      a.length ? super(...a) : super(G.now ?? Date.now());
    }
  }
  const ctx = vm.createContext({
    Date: D,
    JSON,
    Object,
    String,
    Number,
    isFinite,
    parseInt,
    Math,
    Array,
    SpreadsheetApp: {
      newConditionalFormatRule: () => {
        const o = {};
        for (const k of ["setRanges", "setBackground", "whenNumberBetween"])
          o[k] = (...a) => {
            o["_" + k] = a;
            return o;
          };
        o.build = () => o;
        return o;
      },
      getActiveSpreadsheet: () => (G.lie ? SS : null),
      openById: () => SS,
      create: () => {
        G.cree = (G.cree || 0) + 1;
        return SS;
      },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => G.props[k] || null,
        setProperty: (k, v) => {
          G.props[k] = v;
        },
      }),
    },
    LockService: { getScriptLock: () => ({ tryLock: () => !G.occupe, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => G.cache[k] ?? null,
        put: (k, v) => {
          G.cache[k] = v;
        },
        remove: (k) => {
          delete G.cache[k];
        },
      }),
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (t) => ({
        t,
        setMimeType() {
          return this;
        },
      }),
    },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      DigestAlgorithm: { SHA_256: 1 },
      Charset: { UTF_8: 1 },
      computeDigest: (a, t) => [...crypto.createHash("sha256").update(t, "utf8").digest()].map((b) => (b > 127 ? b - 256 : b)),
      base64Encode: (b) => Buffer.from(b.map((x) => x & 255)).toString("base64"),
    },
  });
  vm.runInContext(src, ctx);
  G.post = (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === "string" ? o : JSON.stringify(o) } }).t);
  G.get = () => JSON.parse(ctx.doGet().t);
  G.mots = () => vm.runInContext("MOTS", ctx);
  return G;
};
