const VERSION = "4d359ea4", OURS = "solo-page-", CACHE = OURS + VERSION;
const FILES = {
 "figures-bike.js": "787ad4f8550a6d66f5dc009444f9d63f88c884dae374d8cf4558961236b7926f",
 "figures-gym.js": "c26db983ef1716bc06eb23ceb3f7526cd872711e6f68d23bbd076d4553156c92",
 "figures-head.js": "33b3dd35509a61573c4efbd49f245eefe7d86cbcc2bff291046b133a60aaec9c",
 "figures-land.js": "693f1540d02f09a79dd1e1e2f975ae549d483781da2c34eba54977d3bc0c3b31",
 "figures-run.js": "eee2748a033edd8623fbddaf5508cab55d2e9c4075efce405c2220a19d0b1d94",
 "figures.js": "c6fbb67a007c62aeb90c410c0b7738336b721563e095e17d8ae46f4b4f5598f0",
 "fonts/anybody-latin.woff2": "93ee71bb011c5652628bb0b771b26179e3ac5db51034ac9eaca72a0ff0e0604e",
 "fonts/instrument-sans-latin.woff2": "6facdce7dedba6b20bacfa94f5d081f8c48584e2eef0a4f50819e94010208acb",
 "icon-192.png": "81603bff1ce1666fb2fc9dee9ccc98681c7a45994d0acc16310818fd5c7f59dc",
 "icon-512.png": "29a7c9a524656e949d8f9c587c62cd6de476da018194f1e613fcdbcedf2f6acb",
 "index.html": "becf628656b757a9a581b304f42e71041f02241dd82a74ec3d9074330a307f96",
 "manifest.webmanifest": "106707bc471f7a7081724fa68e5d51ef4b9d8fe7e61f29d4a245c0b1a9291622",
 "moves.html": "19f1a5e8c08a756ca173e3892b3e8286425b7d172c1f827bd8a602521e8d1504",
 "muscles.html": "9917f922820f6c1da20d2b155e757323372662cf99ea92faedc0e0234b88f471",
 "strength-calendar.js": "797842b969d56de9338c618a2792861f0146d5065d996bcbd51d3a1055204eed",
 "strength-gear.js": "8eb1e9268699d01ff43af53c19512ec95acf700d7984bca7f09d8d14e105896d",
 "strength-past.js": "ae8507af0b58f81d0ac189377170a66090c81979d3e8d434fccf9818a07226a9",
 "strength-things.js": "55c32ac687c626636d8524a13ef0f864c2768f1afdee73c133640e4e96ab55da",
 "strength_stats.html": "2b5be3cc120f0c80a8c80c75a3334cfede9acd55e0129e252d7e7fd86cef1e7c"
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
  if (!["GET", "HEAD"].includes(e.request.method) || !url.startsWith(home)) return;  
  const name = url.slice(home.length) || "index.html";
  if (Object.hasOwn(FILES, name)) e.respondWith(caches.open(CACHE).then(c => c.match(name)).then(hit => hit || fetch(e.request)));
});
