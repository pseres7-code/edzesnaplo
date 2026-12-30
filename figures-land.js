

(() => {
const css = getComputedStyle(document.documentElement), hex = (n, or) => { const m = /^#([0-9a-f]{6})$/i.exec(css.getPropertyValue(n).trim()); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : or; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), tint = c => `color(srgb ${c.map(v => (Math.round(v) / 255).toFixed(4)).join(' ')})`;
const add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, s) => a.map(v => v * s), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => mul(a, 1 / Math.hypot(...a)), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const flat = () => 0, FOV = Math.tan(10 * Math.PI / 180);   
 
function camera({ cam, yaw, pitch, zoom, w, h }) { const a = yaw * Math.PI / 180, p = pitch * Math.PI / 180, D = Math.max(cam.h, (cam.w || 1.72) * h / w) / 2 / FOV, back = [Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)], eye = add(cam.c, mul(back, D)), f = mul(back, -1), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), Z = zoom || [1, 0, 0], asp = w / h;
  return { eye, f, r, u, asp, Z, view: q => { const d = [q[0] - eye[0], q[1] - eye[1], q[2] - eye[2]]; return [dot(d, r), dot(d, u), dot(d, f)]; }, px: v => [(1 + v[0] / v[2] / FOV / asp * Z[0] + Z[1]) * w / 2, (1 - v[1] / v[2] / FOV * Z[0] - Z[2]) * h / 2] }; }
const COL = { tar: mix(hex('--poster-other', [98, 106, 115]), [255, 255, 255], .34), line: hex('--paper', [255, 243, 226]), verge: mix(hex('--poster-food', [11, 122, 83]), [255, 255, 255], .10) };
const ROAD = [{ x: [-.545, 2.52], c: 'tar' }, { x: [-.455, -.385], c: 'line' }, { x: [.815, .905], c: 'line', dash: [1.40, 2.40, .35] }, { x: [2.105, 2.175], c: 'line' }, { x: [-.80, -.545], c: 'verge' }, { x: [2.52, 2.78], c: 'verge' }];
function PosterScene(o = {}) {
  const base = hex(o.ground || '--poster-bike', [246, 185, 28]), paper = COL.line, seed = o.seed || 0, many = o.trees ?? .5, leaf = hex('--poster-food', [11, 122, 83]);
  const tone = { far: tint(mix(base, paper, .26)), hill: tint(mix(base, paper, .50)), field: tint(mix(mix(base, leaf, .20), paper, .34)), tree: tint(mix(mix(base, leaf, .46), paper, .16)) };
  const waves = (z, L) => L.reduce((s, [a, len, ph]) => s + a * Math.sin(z / len * 2 * Math.PI + ph + seed), 0), round = (a, L) => L.reduce((s, [h, n, ph]) => s + h * Math.sin(n * a + ph + seed), 0);
   
  const far = a => 44 + round(a, [[13, 9, .4], [9, 19, 2.1], [3.5, 41, 4]]), hillFar = a => 26 + round(a, [[8, 11, 1], [4, 26, 2.6]]), hill = (z, side) => 6.2 + waves(z + side * 77, [[2.4, 173, 1.1], [1.2, 71, 3.2], [.4, 37, .3]]);
   
  const STEP = 8, EDGE = 62, plant = (i, side) => { const n = i * 2 + (side > 0 ? 0 : 1) + seed * 13; if (rnd(n) > many) return null; const kind = rnd(n + .37), big = rnd(n + .13); return { x: side * (EDGE - 14 * rnd(n + .53)), z: (i + .5 + .7 * (rnd(n + .71) - .5)) * STEP, kind, big }; };
  return function (ctx, v) {
    const { w, h } = v, C = camera(v), dist = v.dist || 0, g = (v.slope || 0) / 100, piv = v.pivot ?? .05, ground = z => g * (z - piv), S = Math.max(2, w / 360);
    
    const yh = -C.f[1] / C.u[1], rays = []; for (let x = -S; x <= w + S; x += S) { const n = ((x / w * 2 - 1) - C.Z[1]) / C.Z[0] * FOV * C.asp, d = norm([C.f[0] + C.r[0] * n + C.u[0] * yh, 0, C.f[2] + C.r[2] * n + C.u[2] * yh]); rays.push(d); }
     
    const layer = (X, H, HA, tilt, colour) => { const top = [], R = 6 * X; for (const d of rays) { const side = d[0] < 0 ? -1 : 1, tw = Math.abs(d[0]) < 1e-5 ? 1e9 : (side * X - C.eye[0]) / d[0], t = Math.min(tw, R), m = H === flat ? 1 : ss(R * .45, R * .95, tw), z = C.eye[2] + t * d[2], a = Math.atan2(d[0], d[2]); const y = (m < 1 ? H(z + dist, side) * (1 - m) : 0) + (m > 0 ? HA(a) * m : 0); top.push([C.eye[0] + t * d[0], y + (tilt ? ground(z) : 0), z]); }
      ctx.beginPath(); top.forEach((q, i) => { const p = C.px(C.view(q)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.lineTo(w + 9, h + 9); ctx.lineTo(-9, h + 9); ctx.closePath(); ctx.fillStyle = colour; ctx.fill(); };
     
    const strip = (x0, x1, z0, z1, colour) => { let P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => C.view([x, ground(z), z])); const out = [], near = .25; P.forEach((a, i) => { const b = P[(i + 1) % 4]; if (a[2] > near) out.push(a); if (a[2] > near !== b[2] > near) { const t = (near - a[2]) / (b[2] - a[2]); out.push(add(a, mul(add(b, mul(a, -1)), t))); } }); if (out.length < 3) return; ctx.beginPath(); out.forEach((q, i) => { const p = C.px(q); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.closePath(); ctx.fillStyle = colour; ctx.fill(); };
    ctx.save(); ctx.globalCompositeOperation = 'destination-over';   
    if (v.path !== null && o.path !== null) for (const s of [...(o.path || ROAD)].reverse()) { const c = tint(Array.isArray(s.c) ? s.c : COL[s.c]), L = 340; if (!s.dash) strip(s.x[0], s.x[1], -L, L, c); else { const [len, per, st] = s.dash, i0 = Math.floor((dist - 60) / per); for (let i = i0; i * per < dist + 60; i++) strip(s.x[0], s.x[1], i * per + st - dist, i * per + st + len - dist, c); } }
     
    const blob = (x, y, z, rx, ry) => { const m = C.view([x, y, z]); if (m[2] < 3) return; const p = C.px(m), k = h / 2 / FOV / m[2] * C.Z[0]; if (p[0] < -k * rx || p[0] > w + k * rx) return; ctx.moveTo(p[0] + k * rx, p[1]); ctx.ellipse(p[0], p[1], k * rx, k * ry, 0, 0, 7); };
    ctx.beginPath(); for (const side of [-1, 1]) for (let i = Math.floor((dist - 260) / STEP); i * STEP < dist + 260; i++) { const t = plant(i, side); if (!t) continue; const z = t.z - dist, y = ground(z), { x, kind, big } = t; if (kind < .4) { blob(x, y + .35, z, 1.5 + big, .9 + .4 * big); blob(x, y + .3, z + 1.5, 1.2, .7); } else if (kind < .78) { const H = 3.3 + 1.2 * big; blob(x, y + H * .66, z, 1.25 + .3 * big, H * .36); blob(x, y + H * .56, z + .8, .95, H * .26); blob(x, y + H * .16, z, .11, H * .24); } else { const H = 5 + 2 * big; blob(x, y + H * .54, z, .55, H * .47); blob(x, y + .3, z, .1, .6); } }
    ctx.fillStyle = tone.tree; ctx.fill();
    layer(EDGE, flat, flat, true, tone.field); layer(210, hill, hillFar, false, tone.hill); layer(1500, flat, far, false, tone.far); ctx.restore(); }; }
Object.assign(PosterScene, { ROAD, COL }); window.PosterScene = PosterScene;
})();

Motion.join("land", {});
