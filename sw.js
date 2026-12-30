const VERSION = "7487a3d0", OURS = "solo-page-", CACHE = OURS + VERSION;
const FILES = {
 "figures-bike.js": "787ad4f8550a6d66f5dc009444f9d63f88c884dae374d8cf4558961236b7926f",
 "figures-gym.js": "c26db983ef1716bc06eb23ceb3f7526cd872711e6f68d23bbd076d4553156c92",
 "figures-head.js": "33b3dd35509a61573c4efbd49f245eefe7d86cbcc2bff291046b133a60aaec9c",
 "figures-land.js": "693f1540d02f09a79dd1e1e2f975ae549d483781da2c34eba54977d3bc0c3b31",
 "figures-run.js": "eee2748a033edd8623fbddaf5508cab55d2e9c4075efce405c2220a19d0b1d94",
 "figures.js": "74f80da3bd4fb7ea0fedd94adebcb02378d69b864c8ece673ac2dafaf1ce13e6",
 "fonts/anybody-latin.woff2": "93ee71bb011c5652628bb0b771b26179e3ac5db51034ac9eaca72a0ff0e0604e",
 "fonts/instrument-sans-latin.woff2": "6facdce7dedba6b20bacfa94f5d081f8c48584e2eef0a4f50819e94010208acb",
 "icon-192.png": "81603bff1ce1666fb2fc9dee9ccc98681c7a45994d0acc16310818fd5c7f59dc",
 "icon-512.png": "29a7c9a524656e949d8f9c587c62cd6de476da018194f1e613fcdbcedf2f6acb",
 "index.html": "ed70ded17adb238a6d7716ff4de4b39345d3fb33866641397764fe7578081a11",
 "manifest.webmanifest": "106707bc471f7a7081724fa68e5d51ef4b9d8fe7e61f29d4a245c0b1a9291622",
 "moves.html": "53902373baf3429e8605dce032a63ed22543f4a3ccc89e736bfa73db5f3141a4",
 "muscles.html": "079c75f5c5524b6ac8469c7e2d1489740d56503dd6544aca0a1ba43a2f338e00"
};
const sha256 = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => (x + 256).toString(16).slice(1)).join("");
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(Object.entries(FILES).map(async ([name, sum]) => {
    const r = await fetch(name, {cache: "no-cache"}), body = await r.arrayBuffer();
    if (!r.ok || await sha256(body) !== sum) throw new Error("not the file of this version: " + name);
    await c.put(name, new Response(body, {headers: {"Content-Type": r.headers.get("Content-Type")}}));
  }))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(OURS) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = e.request.url.split(/[?#]/)[0], home = self.registration.scope;
  if (e.request.method !== "GET" || !url.startsWith(home)) return;
  const name = url.slice(home.length) || "index.html";
  if (Object.hasOwn(FILES, name)) e.respondWith(caches.open(CACHE).then(c => c.match(name)).then(hit => hit || fetch(e.request)));
});
