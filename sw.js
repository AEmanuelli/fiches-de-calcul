/* Fiches de calcul : une fois ouvert, le site marche aussi sans connexion.
   La page vient d'abord du réseau : en ligne, on a toujours la dernière version ; hors ligne, ou si le réseau ne répond pas
   en 4 secondes, la dernière copie. Les autres fichiers ont leur empreinte dans l'adresse : leur copie est toujours la bonne.
   Ne sont gardés que les fichiers du site : ni réponse d'élève, ni échange avec la feuille Google.
   Pour tout arrêter un jour : remplacer ce fichier par
     self.addEventListener("activate", () => { caches.keys().then(L => L.forEach(k => caches.delete(k))); self.registration.unregister(); }); */
const CACHE = "fiches-site-1", ATTENTE = 4000;
const SOCLE = ["lib/jspdf.umd.min.js", "lib/fs-Regular.woff", "lib/fs-Bold.woff", "icones/icone.svg"];

self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), page = await fetch("./", { cache: "no-cache" });
  if (!page.ok) throw Error("page indisponible");
  const js = [...(await page.clone().text()).matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]);
  await c.put("./", page);
  await c.addAll(SOCLE.concat(js));
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("fiches-site-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url), ici = new URL("./", self.location);
  if (r.method !== "GET" || u.origin !== ici.origin || !u.pathname.startsWith(ici.pathname)) return;
  const page = u.pathname === ici.pathname || u.pathname === ici.pathname + "index.html";
  if (r.mode === "navigate" && !page) return; /* un PDF ouvert dans un onglet : le navigateur s'en charge */
  e.respondWith(reponse(e, r, page));
});

async function reponse(e, r, page) {
  const c = await caches.open(CACHE), cle = page ? "./" : r;
  const reseau = () => fetch(r).then(x => {
    if (x.ok && x.type === "basic") { const copie = x.clone(); e.waitUntil((async () => { if (!page) await oublie(c, r.url); await c.put(cle, copie); })().catch(() => {})); }
    return x;
  });
  if (!page) {
    /* fichiers : la copie d'abord ; ceux sans empreinte dans l'adresse sont rafraîchis en arrière-plan */
    const x = await c.match(r);
    if (x) { if (!new URL(r.url).search) e.waitUntil(reseau().catch(() => {})); return x; }
    try { return await reseau(); } catch (err) { const y = await c.match(r, { ignoreSearch: true }); if (y) return y; throw err; }
  }
  /* la page : le réseau d'abord ; la copie s'il est coupé ou trop lent */
  const net = reseau(), copie = () => c.match("./");
  try {
    const x = await Promise.race([net, new Promise(f => setTimeout(f, ATTENTE))]);
    if (x) return x;
    net.catch(() => {});
    return (await copie()) || await net;
  } catch (err) { const x = await copie(); if (x) return x; throw err; }
}
/* une nouvelle version d'un fichier (js/etapes.js?v=…) remplace l'ancienne */
async function oublie(c, url) {
  const u = new URL(url); if (!u.search) return;
  for (const k of await c.keys()) { const v = new URL(k.url); if (v.pathname === u.pathname && v.search !== u.search) await c.delete(k); }
}
