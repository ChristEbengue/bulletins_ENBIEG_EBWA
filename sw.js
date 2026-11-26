// Service worker : garde les pages de l'application en mémoire pour qu'elle s'ouvre même avec une connexion lente.
// Les données (notes, comptes) passent toujours par internet (Supabase) et ne sont jamais mises en cache.
const CACHE = "bulletins-eniegb-v2";
const PAGES = ["./","./index.html","./saisie_notes.html","./changer_mot_de_passe.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(PAGES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;
  // La clé du cache ignore le "?v=..." : une seule copie par page, la plus récente
  const cle = u.origin + u.pathname;
  e.respondWith(fetch(r, { cache: "no-store" }).then(res => { const copie = res.clone(); caches.open(CACHE).then(c => c.put(cle, copie)); return res; }).catch(() => caches.match(cle)));
});
