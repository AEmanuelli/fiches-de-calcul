/* Les textes que le site fabrique : méthodes, corrections, énoncés, conseils, problèmes, feuilles imprimées ; puis les documents du dépôt. */
const PARCOURS = require("./textes-parcours.js");
const { scene, ajoute, lire, inventaire, ecarts, sansMarque } = require("./textes-parcours.js"), M = require("./textes.js");
const G = [];
const gen = (nom, f) => G.push([nom, { vp: { width: 1000, height: 900 } }, f]);
const lien = (c, g) => `#exemple-${c}-${g}`;

gen("méthodes", async (p) => {
  await p.va("#entrainement");
  const L = await p.T(`const R=T("RAP"),o=[];for(const c of Object.keys(T("POS")))if(R[c])o.push([c,T("thN")(c),R[c][0],R[c][1]]);const z=T("RAPPB");o.push(["pb4","Problèmes",z[0],z[1]]);return o`);
  for (const [c, n, t, e] of L) { const l = c === "pb4" ? "#exemple-pb4-4-7" : lien(c, 1), nom = n.replace(/[\u{F0000}-\u{10FFFD}]/gu, ""); ajoute({ m: t, s: "texte", partie: "methodes", lieu: "À retenir › " + nom, lien: l }); if (e) ajoute({ m: e, s: "exemple", partie: "methodes", lieu: "À retenir, exemple › " + nom, lien: l }); }
});
gen("corrections", async (p) => {
  await p.va("#entrainement");
  /* pour chaque chapitre, 20 000 tirages : même les phrases rares sortent */
  const L = await p.T(`const o=[],E=T("ET"),sg=t=>[...t].filter(c=>c.codePointAt(0)>=0xf0000&&c.codePointAt(0)<0x10fffd).join("");for(const c of Object.keys(T("POS"))){const vu=new Set();for(let g=1;g<20000;g++){const q=T("seeded")(g,()=>T("mkQ")(c)),S=q&&E.etapes(q[3],q[1],q[2]);if(!S)continue;S.forEach((e,i)=>{const k=sg(e.t||"")+"|"+sg(e.c||"");if(vu.has(k))return;vu.add(k);o.push([c,T("thN")(c),g,(e.t||"")+(e.c?"\\n**"+e.c+"**":""),T("enonce")(q),i+1,S.length,q[1]])})}}return o`);
  const V = await p.vrai(`return ${JSON.stringify(L.map((x) => [x[0], x[2], x[5]]))}.map(([c,g,i])=>{const q=T("seeded")(g,()=>T("mkQ")(c)),e=(T("ET").etapes(q[3],q[1],q[2])||[])[i-1];return e&&[(e.t||"")+(e.c?"\\n**"+e.c+"**":""),T("enonce")(q),q[1]]})`);
  for (const [j, [c, n, g, t, , i, k]] of L.entries()) { if (!V[j]) { ecarts.push(["Correction › " + c + ", tirage " + g + ", étape " + i, sansMarque(t), "(pas d'étape " + i + " dans le vrai site)"]); continue; } const [vrai, q, a] = V[j]; ajoute({ vrai, m: t, s: "étape", partie: "etapes", lieu: "Correction › " + n.replace(/[\u{F0000}-\u{10FFFD}]/gu, "") + `, étape ${i} sur ${k}`, lien: lien(c, g), q: q + "   (réponse : " + a + ")" }); }
});
gen("sources", async (p) => {
  await p.va("#sources");
  await p.lis("sources", "Page Sources", "#sources", { racine: "#hero,.shop", sauf: ".sl,button" });
  await p.lis("sources", "Page Sources, ce qui a été lu", "#sources", { racine: ".sl small" });
  for (const [g, L] of await p.T(`return T("SRC").map(x=>[x[0],x[2]])`)) {
    const titres = [];
    for (const [t, , n] of L) { titres.push(t); if (n) ajoute({ m: n, s: "note", partie: "sources", lieu: "Sources › " + sansMarque(g), lien: "#sources", q: sansMarque(t), unique: sansMarque(t) }); }
    ajoute({ m: titres.join("\n"), vrai: sansMarque(titres.join("\n")).replace(/<\/?i>/g, "").replace(/&amp;/g, "&"), s: "référence", partie: "apart", lieu: "Titres des ouvrages cités › " + sansMarque(g), lien: "#sources" });
  }
});
gen("énoncés", async (p) => {
  await p.va("#entrainement");
  const L = await p.T(`const o=[];for(const c of Object.keys(T("POS"))){const vu={};for(let g=1;g<1500;g++){const q=T("seeded")(g,()=>T("mkQ")(c));if(!q)continue;const e=T("enonce")(q);if(!/[a-zà-ÿ]{3}/.test(e.replace(/calculatrice/,"")))continue;const k=e.replace(/\\{[^{}]*\\}/g,"#").replace(/\\d+(?:[ \u202f]\\d{3})*(?:,\\d+)?/g,"#").replace(/[A-Z]{1,3}(?![a-zà-ÿ])/g,"P").replace(/[–+] /g,"±").replace(/–/g,"").replace(/P(\\([^)]*\\))/,"P()").replace(/\\d|x²|\\bx\\b/g,"x");if(!vu[k]){vu[k]=1;o.push([c,T("thN")(c),g,e,q[1],k])}}}return o`);
  /* mots qui changent d'un tirage à l'autre (objets, couleurs) : une même forme, à un ou deux mots près, ne compte qu'une fois */
  const F = {};
  for (const [c, n, g, e, a, k] of L) {
    const f = c + "|" + k.replace(/[#x±PS()\[\];:=.,?%€\s²³]+/g, " ").trim(), W = f.split(" ");
    const proche = (F[c] = F[c] || []).find((x) => { const Y = x.split(" "); return Y.length === W.length && W.filter((w, i) => w !== Y[i]).length <= Math.max(0, Math.min(2, Math.floor(W.length / 4))); });
    if (proche) continue;
    F[c].push(f);
    ajoute({ m: e, s: "énoncé", partie: "enonces", lieu: "Énoncé › " + n.replace(/[\u{F0000}-\u{10FFFD}]/gu, ""), lien: lien(c, g), q: "réponse : " + a });
  }
});
/* sur le papier, les questions sont écrites plus court qu'à l'écran */
gen("énoncés imprimés", async (p) => {
  await p.va("#entrainement");
  const L = await p.vrai(`const o=[],nu=t=>t.toLowerCase().replace(/[^a-zà-ÿ]+/g," ").trim();for(const c of Object.keys(T("ITEM")))if(/^\\w+$/.test(c)&&!/^[bt]/.test(c)){const vu={};for(let g=1;g<40;g++){let O=[];try{O=T("seeded")(g,()=>T("fiche")(c))}catch(e){}for(const q of Array.isArray(O)?O:[]){const z=Array.isArray(q)?q[0]:"",t=Array.isArray(z)?z[1]:z,a=Array.isArray(q[1])?q[1][1]:q[1];if(typeof t!=="string"||!/[a-zà-ÿ]{3}| en /.test(t.replace(/calculatrice/,"")))continue;let e="";try{e=T("enonce")([t,a,c])}catch(x){}const k=t.replace(/\\{[^{}]*\\}/g,"#").replace(/\\d+(?:[ \u202f]\\d{3})*(?:,\\d+)?/g,"#").replace(/[A-Z]{1,3}(?![a-zà-ÿ])/g,"P").replace(/[–+] /g,"±").replace(/–/g,"").replace(/x²|\\bx\\b/g,"x").replace(/s\\b/g,"");if(vu[k])continue;vu[k]=1;o.push([c,T("ITEM")[c].nom,g,t,a,nu(e)===nu(t)&&e[0]===t[0]])}}}return o`);
  const F = {};
  for (const [c, n, g, t, a, meme] of L) {
    if (meme && /[a-zà-ÿ]{3}/.test(t.replace(/calculatrice/, ""))) continue; /* écrit pareil à l'écran : déjà relevé */
    const f = t.replace(/\{[^{}]*\}|\d+(?:,\d+)?|[A-Z]{1,3}(?![a-zà-ÿ])|[=:;,.<>×÷+–()[\]≈?%€²³]/g, " ").replace(/(^| )(?!en )[a-zA-Z/]{1,4}(?= |$)/g, (x, b) => (c === "s6" ? b + "u" : x)).replace(/\s+/g, " ").trim(), W = f.split(" ");
    if ((F[c] = F[c] || []).some((x) => { const Y = x.split(" "); return Y.length === W.length && W.filter((w, i) => w !== Y[i]).length <= Math.max(0, Math.min(2, Math.floor(W.length / 4))); })) continue;
    F[c].push(f);
    ajoute({ m: t, s: "énoncé", partie: "enonces", lieu: "Sur la feuille imprimée › " + n, lien: `#feuille-${c}-${g}`, q: "réponse : " + a, unique: "papier" + c });
  }
});
/* hasard : tout ce qui peut s'écrire entre les parenthèses de P(…) */
gen("événements", async (p) => {
  await p.va("#entrainement");
  for (const c of ["a12", "c12", "r9"]) {
    const [n, L] = await p.vrai(`const s=new Set();for(let g=1;g<6000;g++){const q=T("seeded")(g,()=>T("mkQ")("${c}"));const m=q&&/P\\((.*)\\) =/.exec(T("enonce")(q));if(m)s.add(m[1].replace(/\\d+/g,"3"))}return[T("thN")("${c}"),[...s].sort()]`);
    if (L.length) ajoute({ m: L.map((x) => "P(" + x + ")").join("\n"), s: "énoncé", partie: "enonces", lieu: "Tous les événements possibles › " + n, lien: lien(c, 1), unique: "P" + c });
  }
});
gen("conseils", async (p) => {
  await p.va("#entrainement");
  /* des réponses fausses vraisemblables : signes, virgules, sommes, ordre des calculs, dénominateurs… */
  const L = await p.T(`const o=[],vu=new Set(),sg=t=>[...t].filter(c=>c.codePointAt(0)>=0xf0000&&c.codePointAt(0)<0x10fffd).join(""),fr=x=>String(Math.round(x*1e6)/1e6).replace(".",",").replace("-","–");
   for(const c of Object.keys(T("POS")))for(let g=1;g<260;g++){const q=T("seeded")(g,()=>T("mkQ")(c));if(!q)continue;const t=T("plainT")(q[0]),a=T("plainT")(q[1]),N=(t.match(/\\d+(?:,\\d+)?/g)||[]).map(x=>+x.replace(",",".")),R=new Set(),v=parseFloat(a.replace("–","-").replace(",","."));
    const m=/^(–?\\d+)\\/(\\d+)$/.exec(a),x=m?+m[1].replace("–","-")/+m[2]:v;if(isFinite(x)){for(const k of[-1,10,100,1000,.1,.01,.001,2,.5])R.add(fr(x*k));if(x<1&&x>0)R.add(m?m[1]+"/"+(m[2]-m[1]):fr(x/(1-x)))}
    if(m){R.add(2*+m[1].replace("–","-")+"/"+2*m[2]);R.add(fr(x))}
    const F=t.match(/\\d+\\/\\d+/g)||[];if(F.length>1){const[A,B]=F.map(z=>z.split("/").map(Number));R.add((A[0]+B[0])+"/"+(A[1]+B[1]))}
    R.add(fr(N.reduce((s,y)=>s+y,0)));if(N.length%2)R.add(fr(N[(N.length-1)/2]));for(let i=0;i<N.length;i++)for(let j=0;j<N.length;j++)if(i!==j){R.add(fr(N[i]+N[j]));R.add(fr(N[i]*N[j]));R.add(fr(N[i]-N[j]));R.add(fr(N[i]*N[j]/100));R.add(fr(2*(N[i]+N[j])))}
    const w=t.replace(/ =$/,"").split(" ");if(w.length>2&&/^\\d/.test(w[0])){let y=+w[0].replace(",",".");for(let i=1;i+1<w.length;i+=2){const z=+w[i+1].replace(",",".");y=w[i]==="+"?y+z:w[i]==="–"?y-z:w[i]==="×"?y*z:w[i]==="÷"?y/z:NaN}if(isFinite(y))R.add(fr(y))}
    try{const y=Function("return "+t.replace(/ =$/,"").replace(/(\\d+)²/g,"($1*2)").replace(/(\\d+)³/g,"($1*3)").replace(/×/g,"*").replace(/÷/g,"/").replace(/–/g,"-").replace(/,/g,"."))();if(isFinite(y))R.add(fr(y))}catch(e){}
    /* réponses justes mal écrites */
    for(const z of["x = "+a,a+" cm",a+" €",a.replace(/x²/g,"xx"),a.split(" × ").reverse().join(" × "),a.split(" ; ").reverse().join(" ; "),a.replace(/^–/,"-"),a.replace("(","").replace(")",""),a+",0",a.replace(/\\^/g,""),a.replace(/ ou /," et ")])R.add(z);
    if(/%$/.test(a)){R.add(a.replace(/[+–]/,""));R.add(a.replace("%","").trim())}
    for(const r of R){let k="";try{k=T("piste")(q,r)}catch(e){}if(k&&!vu.has(sg(k)||k)){vu.add(sg(k)||k);o.push([c,g,k,T("enonce")(q),r,"conseil",q[1]])}let f="";try{f=T("check")(q[1],r)?T("forme")(q[1],r,c):""}catch(e){}if(f&&!vu.has(sg(f)||f)){vu.add(sg(f)||f);o.push([c,g,f,T("enonce")(q),r,"écriture",q[1]])}}}
   return o`);
  for (const [c, g, t, q, r, s, a] of L) ajoute({ m: t, s, partie: "conseils", lieu: s === "conseil" ? "Conseil après une réponse fausse" : "Conseil d'écriture, la réponse n'est pas comptée fausse", lien: lien(c, g), q: `${q}   (l'élève répond ${r} ; attendu : ${a})` });
  /* comment écrire une réponse, sous la case */
  const A = await p.T(`return Object.keys(T("POS")).map(c=>[c,T("AIDS")[c]]).filter(x=>x[1])`);
  for (const [c, t] of A) ajoute({ m: t, s: "aide", partie: "conseils", lieu: "Sous la case de réponse", lien: lien(c, 1) });
});
gen("problèmes", async (p) => {
  await p.va("#entrainement");
  const L = await p.T(`const o=[],P=T("PB"),sg=t=>[...t].filter(c=>c.codePointAt(0)>=0xf0000&&c.codePointAt(0)<0x10fffd).join("");for(const cl of[6,5,4,3,2])for(let m=0;m<40;m++){const vu=new Set();for(let g=1;g<90;g++){let q=null;try{q=P.lire("#"+cl+"."+m+"."+g)}catch(e){}if(!q)break;const add=(s,t,x)=>{const k=s+sg(t);if(vu.has(k))return;vu.add(k);o.push([cl,m,g,s,t,q.t,q.k==="h"&&/^\\d+\\|\\d+$/.test(x||"")?x.replace(/\\d+$/,h=>Math.floor(h/60)+" h "+String(h%60).padStart(2,"0")):x||"",q.r])};add("énoncé",q.t);add("solution",q.e.map((e,i)=>(i+1)+". "+e.t+(e.c?"\\n**"+e.c+"**":"")).join("\\n")+"\\n"+q.s);q.x.forEach(([z,c],i)=>add("conseil",c,i+"|"+(typeof z==="number"?String(z).replace(".",","):z)))}}return o`);
  const net = (t) => String(t).replace(/[\u{F0000}-\u{10FFFD}]/gu, "");
  const V = await p.vrai(`return ${JSON.stringify(L.map((x) => [x[0], x[1], x[2], x[3], x[6]]))}.map(([cl,m,g,s,x])=>{const q=T("PB").lire("#"+cl+"."+m+"."+g);return[s==="énoncé"?q.t:s==="solution"?q.e.map((e,i)=>(i+1)+". "+e.t+(e.c?"\\n**"+e.c+"**":"")).join("\\n")+"\\n"+q.s:(q.x[+x.split("|")[0]]||[])[1],q.t,q.r]})`);
  for (const [j, [cl, m, g, s, t, , x]] of L.entries()) { const [vrai, q, r] = V[j]; ajoute({ vrai, m: t, s, partie: "problemes", lieu: `Problème de ${cl === 2 ? "2nde" : cl + "e"}, modèle ${m} › ` + (s === "énoncé" ? "énoncé" : s === "solution" ? "solution" : "conseil après une erreur"), lien: `#exemple-pb${cl}-${m}-${g}`, q: s === "énoncé" ? (/NaN|undefined/.test(r) ? "" : "réponse : " + net(r)) : net(q) + (s === "conseil" ? `   (l'élève répond ${x.split("|")[1]} ; attendu : ${net(r)})` : "") }); }
  /* étiquettes des schémas */
  await p.T(`const z=document.createElement("div");z.id="zone";z.style.cssText="position:absolute;left:0;top:0;width:900px;background:#fff";document.body.appendChild(z);const P=T("PB"),D=T("DS");let h="";for(const cl of[6,5,4,3,2])for(let m=0;m<40;m++)for(let g=1;g<6;g++){let q=null;try{q=P.lire("#"+cl+"."+m+"."+g)}catch(e){}if(!q)break;h+=D.schema(q.d)}z.innerHTML=h`);
  await p.lis("problemes", "Schéma d'un problème", "", { racine: "#zone" });
});
/* les dessins : leurs mots, et leur description pour les lecteurs d'écran */
gen("dessins", async (p) => {
  await p.va("#entrainement");
  for (const c of await p.T(`return Object.keys(T("POS"))`)) await p.lisDeux(`const D=T("DS");let h="";for(let g=1;g<160;g++){const q=T("seeded")(g,()=>T("mkQ")("${c}"));if(!q)continue;let d="";try{d+=D.enonce(q[3],q[2])||"";d+=D.solution(q[3],q[1],q[2])||""}catch(e){}if(d)h+='<div data-g="'+g+'">'+d+"</div>"}return h`, "dessins", "Dessin d'une question", lien(c, 1));
});
gen("modes d'emploi des fiches", async (p) => {
  await p.va("#fiches");
  const L = await p.T(`const o=[];for(const[c,[t,d]]of Object.entries(T("MODE")))o.push([c,(T("ITEM")[c]||{nom:"Encadrements"}).nom,t,d]);return o`);
  for (const [c, n, t, d] of L) { ajoute({ m: t, s: "texte", partie: "fiches", lieu: "Mode d'emploi › " + sansMarque(n), lien: "#fiche-" + c }); ajoute({ m: d, s: "durée", partie: "fiches", lieu: "Durée conseillée", lien: "#fiche-" + c }); }
});
gen("feuilles", async (p) => {
  await p.va("#fiches");
  const F = (c, corr) => `const o=T("seeded")(1,()=>T("fiche")("${c}"));return T("sheetHTML")([{code:"${c}",ops:o}],false)+T("sheetHTML")([{code:"${c}",ops:o}],true)`;
  for (const c of await p.T(`return Object.keys(T("ITEM")).filter(c=>/^\\w+$/.test(c)&&c[0]!=="b"&&c[0]!=="t")`)) await p.lisDeux(F(c), "fiches", "Feuille imprimée", "#feuille-" + c + "-1", { racine: "#zone .fh", feuilles: true });
  for (const c of ["e1000", "e100", "e10", "e1", "d1", "d2", "d3", "e1.d2"]) await p.lisDeux(`T("regMix")("E:${c}");` + F("E:" + c), "fiches", "Feuille imprimée", "#fiche-e1", { racine: "#zone .fh", feuilles: true });
  for (const c of ["m:r4.r5.r8"]) await p.lisDeux(`T("regMix")("${c}");` + F(c), "fiches", "Séance longue imprimée", "#troisieme", { feuilles: true, sauf: ".dq,.drep" });
  for (const c of ["tA6", "tB5", "tA3"]) await p.lisDeux(F(c), "fiches", "Test imprimé", "#feuille-" + c + "-1", { feuilles: true, sauf: ".dq" });
  for (const cl of ["sixieme", "cinquieme", "quatrieme", "troisieme", "seconde"]) await p.lisDeux(`T("MIX").cls="${cl}";return T("seeded")(3,()=>{let h="";for(const n of[1,8])for(const o of T("seances")("${cl}",T("mixCodes")(),n))h+=T("sheetHTML")([{code:"seance",ops:o}],false)+T("sheetHTML")([{code:"seance",ops:o}],true);return h})`, "fiches", "Séance mélangée imprimée", "#" + cl, { feuilles: true, sauf: ".dq,.drep" });
});
/* 56 sujets par niveau : un nombre n'est montré qu'une fois, dans un sujet dont l'adresse est donnée */
for (const n of [1, 2, 3]) gen("brevets " + n, async (p) => {
  await p.va("#brevet");
  for (let g = 1; g <= 56; g++) for (const corr of [false, true]) await p.lisDeux(`return T("sheetHTML")([{code:"b${n}",ops:T("seeded")(${g},()=>T("fiche")("b${n}"))}],${corr})`, "brevet", corr ? "Brevet blanc, corrigé" : "Brevet blanc, sujet", `#feuille-b${n}-${g}`, { feuilles: true });
  /* phrase rare : le prix revient bien à son point de départ */
  const g = await p.vrai(`for(let g=1;g<3000;g++)if(JSON.stringify(T("seeded")(g,()=>T("fiche")("b${n}"))).includes("il revient bien"))return g;return 0`);
  if (g) await p.lisDeux(`return T("sheetHTML")([{code:"b${n}",ops:T("seeded")(${g},()=>T("fiche")("b${n}"))}],true)`, "brevet", "Brevet blanc, corrigé", `#feuille-b${n}-${g}`, { feuilles: true });
});

/* ---- documents ---- */
function documents() {
  const net = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`([^`]+)`/g, "$1").trim();
  for (const [f, partie] of [["README.md", "readme"], ["RECHERCHE.md", "readme"]]) {
    let titre = "";
    for (const l of lire(f).split("\n")) {
      if (!/[A-Za-zÀ-ÿ]{3}/.test(l) || /^\|[\s|:-]+\|$/.test(l)) continue;
      const h = /^#+ (.*)/.exec(l);
      if (h) titre = net(h[1]);
      const t = net(l.replace(/^#+ |^\s*(?:[-*]|\d+\.) |^\||\|\s*$/g, "").replace(/ \| /g, "\n"));
      ajoute({ m: t, s: h ? "titre" : "texte", partie, lieu: f + (titre && !h ? " › " + titre : ""), lien: "https://github.com/AEmanuelli/fiches-de-calcul/blob/main/" + f });
    }
  }
  for (const [, f, t, lv] of lire("index.html").matchAll(/\{f:"([\w-]+)",t:"([^"]+)",lv:"([^"]+)"/g)) ajoute({ m: t + " (PDF, " + lv + ")", s: "cours", partie: "apart", lieu: "Votre cours", lien: "https://aemanuelli.github.io/fiches-de-calcul/cours/" + f + ".pdf" });
  const W = JSON.parse(lire("site.webmanifest"));
  for (const k of ["name", "description"]) if (W[k]) ajoute({ m: W[k], s: "texte", partie: "carte", lieu: "Icône du site sur le téléphone", lien: "" });
  const d = /<meta name="(?:description|claude:search)" content="([^"]+)"/.exec(lire("index.html"));
  if (d) ajoute({ m: d[1].replace(/&#39;|&apos;/g, "'"), s: "texte", partie: "carte", lieu: "Description pour les moteurs de recherche", lien: "" });
  const ns = /<noscript>([\s\S]*?)<\/noscript>/.exec(lire("index.html"));
  if (ns) for (const [, t] of ns[1].matchAll(/<(?:h1|h2|p)[^>]*>([\s\S]*?)<\/(?:h1|h2|p)>/g)) ajoute({ m: t.replace(/<[^>]+>/g, "").trim(), s: "texte", partie: "carte", lieu: "Quand JavaScript est désactivé", lien: "" });
  /* messages brefs, lus dans le code marqué */
  const scripts = [...PARCOURS.marquee.html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).sort((a, b) => b.length - a.length);
  for (const { t, ou } of M.messages(scripts[0])) {
    const nu = sansMarque(t);
    if (t === nu) continue; /* rien d'écrit par nous : un nombre, un nom de chapitre */
    const partie = /compte|progression|identifiant|connecté|sauvegard|feuille du prof|résultat|note-les|Bonjour|case pour continuer|Carte téléchargée|script|liaison/i.test(nu) ? "comptes" : /message|envoy/i.test(nu) ? "aide" : /Lien copié|Copie impossible\.$/.test(nu) ? "carte" : /PDF|fiche|feuille|chapitres|précision|notions|tirage|Imprim/i.test(nu) ? "fiches" : "entrainer";
    ajoute({ m: t, s: "message", partie, lieu: ou === "toast" ? "Message bref, en bas de l'écran" : ou === "syTxt" ? "État de la sauvegarde du compte" : "Message dans la page", lien: "" });
  }
  /* script Google : ce que l'enseignant lit dans sa feuille */
  const n0 = inventaire.length;
  M.marquerScript(lire("google/script.gs"), "google/script.gs", 0, new Set());
  for (let i = n0; i < inventaire.length; i++) { const x = inventaire[i]; x.gs = 1; if (/^(JSON|DO_NOT)/.test(x.t)) continue; const mots = /^abeille/.test(x.t); ajoute({ m: String.fromCodePoint(M.DEB + i) + x.t + String.fromCodePoint(M.FIN), s: "texte", partie: "comptes", lieu: mots ? "Mots possibles du code secret d'un élève" : "Feuille Google, écrite par le script", lien: "#suivi" }); }
  const c = /\/\*([\s\S]*?)\*\//.exec(lire("google/script.gs"));
  if (c) ajoute({ m: c[1].replace(/\s*\n\s*/g, "\n").trim(), s: "texte", partie: "comptes", lieu: "En haut du script Google", lien: "#suivi" });
}
module.exports = { G, documents };
