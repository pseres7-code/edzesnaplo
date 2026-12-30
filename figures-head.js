

(() => {
const { add, sub, mul, dot, norm, cross, orth } = Body.V, { clamp, ss } = Motion.kit, PI = Math.PI;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const cap = (a, b, r0, r1 = r0) => { const ab = sub(b, a), l2 = dot(ab, ab) || 1e-9; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * ab[0] + py * ab[1] + pz * ab[2]) / l2, 0, 1); return Math.hypot(px - ab[0] * t, py - ab[1] * t, pz - ab[2] * t) - (r0 + (r1 - r0) * t); }; };
const ell = (c, r) => { const m = Math.min(...r); return (x, y, z) => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * m; };
const grad = (f, x, y, z, e) => norm([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]);
 
function net(field, lo, hi, h, e = h * .5) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n, val = new Float32Array(nx * ny * nz).fill(1), B = 6, at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { const s = field(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), far = Math.abs(s) > B * h * 1.05 + .010;
    for (let kk = k; kk < Math.min(k + B, nz); kk++) for (let jj = j; jj < Math.min(j + B, ny); jj++) for (let ii = i; ii < Math.min(i + B, nx); ii++) val[at(ii, jj, kk)] = far ? s : field(lo[0] + ii * h, lo[1] + jj * h, lo[2] + kk * h); }
  const idx = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [], st = [1, nx, nx * ny];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o = at(i, j, k), c8 = c => val[o + (c & 1) + nx * ((c >> 1 & 1) + ny * (c >> 2))]; let neg = 0; for (let c = 0; c < 8; c++) if (c8(c) < 0) neg++; if (!neg || neg === 8) continue; let x = 0, y = 0, z = 0, m = 0;
    for (let ax = 0; ax < 3; ax++) for (let c = 0; c < 8; c++) { if (c >> ax & 1) continue; const a = c8(c), b = c8(c | 1 << ax); if (a < 0 === b < 0) continue; const t = a / (a - b); x += (c & 1) + (ax === 0 ? t : 0); y += (c >> 1 & 1) + (ax === 1 ? t : 0); z += (c >> 2) + (ax === 2 ? t : 0); m++; }
    idx[o] = pos.length / 3; pos.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h); }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = at(i, j, k), s = val[o] < 0; for (let ax = 0; ax < 3; ax++) { if (val[o + st[ax]] < 0 === s) continue; const u = st[(ax + 1) % 3], v = st[(ax + 2) % 3], a = idx[o], b = idx[o - u], c = idx[o - u - v], d = idx[o - v]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; s ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); } }
  const nor = []; for (let i = 0; i < pos.length; i += 3) { for (let r = 0; r < 2; r++) { const g = grad(field, pos[i], pos[i + 1], pos[i + 2], e), d = clamp(field(pos[i], pos[i + 1], pos[i + 2]), -h, h); for (let c = 0; c < 3; c++) pos[i + c] -= g[c] * d; } nor.push(...grad(field, pos[i], pos[i + 1], pos[i + 2], e)); }
  return { pos, nor, tri }; }
 
function tube(pts, r, seg = 10, up = null) { const o = { pos: [], nor: [], tri: [] }, n = pts.length, rr = i => { const v = Array.isArray(r) ? r[Math.min(i, r.length - 1)] : r; return Array.isArray(v) ? v : [v, v]; };
  let prev = null; for (let i = 0; i < n; i++) { const d = norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), w = up ? norm(cross(d, up(pts[i]))) : prev ? orth(prev, d) : orth(Math.abs(d[0]) > .9 ? [0, 0, 1] : [1, 0, 0], d), u = cross(w, d); prev = w; const [a, c] = rr(i); for (let k = 0; k <= seg; k++) { const t = k / seg * 2 * PI, x = Math.cos(t), y = Math.sin(t); o.pos.push(...add(pts[i], add(mul(w, a * x), mul(u, c * y)))); o.nor.push(...norm(add(mul(w, x / a), mul(u, y / c)))); } }
  const q = seg + 1; for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const s = i * q + k; o.tri.push(s, s + q, s + 1, s + 1, s + q, s + q + 1); }
  for (const [i, e] of [[0, -1], [n - 1, 1]]) { const c = o.pos.length / 3, d = mul(norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), e); for (let k = 0; k < seg; k++) { o.pos.push(...o.pos.slice(3 * (i * q + k), 3 * (i * q + k) + 3)); o.nor.push(...d); } for (let k = 1; k < seg - 1; k++) o.tri.push(...(e > 0 ? [c, c + k + 1, c + k] : [c, c + k, c + k + 1])); }
  const t0 = o.tri.slice(0, 3).map(i => o.pos.slice(3 * i, 3 * i + 3)), f = cross(sub(t0[1], t0[0]), sub(t0[2], t0[0])); if (dot(f, o.nor.slice(3 * o.tri[0], 3 * o.tri[0] + 3)) < 0) for (let i = 0; i < o.tri.length; i += 3) [o.tri[i + 1], o.tri[i + 2]] = [o.tri[i + 2], o.tri[i + 1]]; return o; }



const helmet = (() => {
  const P = 2.2, C = [0, 1.748, -.012], pow = v => Math.abs(v) ** P, egg = (w, up, down, front, back) => (x, y, z) => { const n = (pow(x / w) + pow((y - C[1]) / (y > C[1] ? up : down)) + pow((z - C[2]) / (z > C[2] ? front : back))) ** (1 / P); return (n - 1) * (y > C[1] ? Math.min(w, up) : Math.min(w, down)); };
  const W = .0985, UP = .0835, FRONT_ = .1180, BACK_ = .1150, outer = egg(W, UP, .0900, FRONT_, BACK_), inner = egg(.0835, .0660, .1050, .1010, .1020);
  const top = (x, z) => C[1] + UP * Math.max(0, 1 - pow(x / W) - pow((z - C[2]) / (z > C[2] ? FRONT_ : BACK_))) ** (1 / P), slot = (p, r) => { const c = p.slice(1).map((q, i) => cap(p[i], q, r * (i ? 1 : .8), r * (i === p.length - 2 ? .8 : 1))); return (x, y, z) => Math.min(...c.map(g => g(x, y, z))); }, vent = (L, r) => slot(L.map(([x, z]) => [x, top(x, z) + .0015, z]), r),
    rest = (a, b) => Math.max(0, 1 - pow(a) - pow(b)) ** (1 / P), flank = (L, r) => slot(L.map(([z, y]) => [W * rest((y - C[1]) / UP, (z - C[2]) / (z > C[2] ? FRONT_ : BACK_)) + .001, y, z]), r), tail = (L, r) => slot(L.map(([x, y]) => [x, y, C[2] - BACK_ * rest(x / W, (y - C[1]) / UP) - .001]), r);
  const cuts = [vent([[0, .076], [0, .045], [0, .014]], .0100), vent([[0, -.034], [0, -.062]], .0092), vent([[.027, .084], [.031, .050], [.031, .010]], .0110), vent([[.030, -.026], [.030, -.062]], .0102), vent([[.054, .066], [.061, .034], [.061, .000]], .0104), vent([[.060, -.030], [.056, -.058]], .0092),
    flank([[.066, 1.768], [.040, 1.780], [.014, 1.786]], .0094), flank([[-.010, 1.786], [-.034, 1.782], [-.056, 1.773]], .0094), tail([[0, 1.800], [0, 1.762]], .0098), tail([[.0265, 1.796], [.0255, 1.754]], .0106), tail([[.0530, 1.784], [.0500, 1.750]], .0096)];
  const brim = z => 1.7365 - .0130 * ss(.085, .030, z) + .0030 * Math.exp(-(((z + .004) / .022) ** 2)) - .0165 * ss(-.030, -.092, z), deep = (x, y, z) => -outer(x, y, z) - .0038;
  const f = (x0, y, z) => { const x = Math.abs(x0), shell = outer(x, y, z); let o = shell; for (const c of cuts) o = smax(o, -c(x, y, z), .004); return smax(smax(Math.min(o, shell + .0120), -inner(x, y, z), .003), brim(z) - y, .007); };
  const shell = () => { const g = net(f, [-.108, 1.69, -.140], [.108, 1.842, .120], .0040, .0016), y = []; for (let i = 0; i < g.pos.length; i += 3) y.push(deep(g.pos[i], g.pos[i + 1], g.pos[i + 2])); return { ...g, y }; };
   
  const J = [.0615, 1.618, .0051], FRONT = [[.0690, 1.736, .0366], [.0697, 1.722, .0347], [.0737, 1.7071, .0327], [.0784, 1.6923, .0307], [.0805, 1.6774, .0272], [.0798, 1.6626, .0225], [.0767, 1.6477, .0170], [.0706, 1.6329, .0111], J], BACK = [[.0715, 1.7260, -.0600], [.0735, 1.7125, -.0555], [.0756, 1.700, -.0485], [.0782, 1.6883, -.0402], [.0823, 1.6766, -.0324], [.0854, 1.6649, -.0241], [.0851, 1.6531, -.0152], [.0791, 1.6414, -.0068], [.0694, 1.6297, -.0002], J];
  const way = [J, [.0610, 1.600, .032], [.0370, 1.581, .050], [0, 1.575, .057]], CHIN = Array.from({ length: 9 }, (_, i) => { const h = Math.min(2.999, i / 8 * 3), a = Math.floor(h); return Body.V.mix(way[a], way[a + 1], h - a); });
  const straps = () => [-1, 1].flatMap(s => { const m = L => L.map(([x, y, z]) => [s * x, y, z]); return [tube(m(FRONT), [[.0062, .0010]], 8, p => sub(p, [0, 1.70, -.012])), tube(m(BACK), [[.0062, .0010]], 8, p => sub(p, [0, 1.70, -.012])), tube(m(CHIN), [[.0062, .0011]], 8, p => sub(p, [0, 1.63, .01]))].map(g => ({ ...g, y: .02 })); });
  return { f, deep, shell, straps }; })();
 
function glasses(LENS, FRAME) {
  const at = (a, y, o = 0) => { const k = 1 + .05 * (1.712 - y) / .04; return [(.0735 + o) * Math.sin(a) * k, y, .004 + (.0985 + o) * Math.cos(a) ** .92 - .10 * (1.712 - y)]; }, A = 1.16, N = 40, M = 8, pos = [], nor = [], tri = [], top = a => 1.7135 - .003 * Math.cos(a * 2.2), bot = a => { const x = Math.abs(Math.sin(a) * .0735); return 1.6640 + .0235 * Math.exp(-((x / .0100) ** 2)) + .020 * ss(.045, .068, x); };
  for (const side of [1, -1]) { const s0 = pos.length / 3; for (let i = 0; i <= N; i++) { const a = -A + 2 * A * i / N; for (let j = 0; j <= M; j++) { pos.push(...at(a, bot(a) + (top(a) - bot(a)) * j / M, side > 0 ? .0011 : -.0011)); const n = norm([Math.sin(a) / .0735, .7, Math.cos(a) / .0985]); nor.push(...mul(norm([n[0], .12, n[2]]), side)); } } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = s0 + i * (M + 1) + j; tri.push(...(side > 0 ? [q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2] : [q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1])); } }
  const edge = []; for (let i = 0; i <= 28; i++) { const a = -A + 2 * A * i / 28; edge.push(at(a, top(a) + .001, .0005)); } const parts = [{ pos, nor, tri, mat: LENS }, { ...tube(edge, [[.0030, .0032]], 8), mat: FRAME }];
  for (const s of [-1, 1]) { const e = at(s * A, 1.7085); parts.push({ ...tube([add(e, [0, 0, .004]), add(e, [s * .0045, 0, -.012]), [s * .0790, 1.7050, .008], [s * .0800, 1.7000, -.016], [s * .0785, 1.6860, -.034]], [[.0022, .0050], [.0022, .0052], [.0020, .0038], [.0020, .0036], [.0022, .0034]], 8), mat: FRAME }, { ...tube([[s * .0070, 1.6890, .0960], [s * .0112, 1.6790, .0900]], .0024, 8), mat: FRAME }); }
  return parts; }
 
const swimcap = (() => { const crown = ell([0, 1.716, -.013], [.0790, .0975, .1020]), bun = ell([0, 1.742, -.080], [.052, .048, .048]), ears = [1, -1].map(s => ell([s * .0730, 1.683, -.008], [.0125, .030, .022])), edge = (x, z) => z > .030 ? 1.690 + .050 * ss(.030, .072, z) + .010 * ss(.05, .0, Math.abs(x)) * ss(.05, .08, z) : 1.660 + .030 * ss(-.03, .03, z) - .016 * ss(-.05, -.09, z);
  const head = (x, y, z) => { let d = smin(crown(x, y, z), bun(x, y, z), .05); for (const e of ears) d = smin(d, e(x, y, z), .014); return d; }, f = (x, y, z) => smax(head(x, y, z), edge(x, z) - y, .004);
  return { f, head, edge, mesh: () => net(f, [-.10, 1.625, -.145], [.10, 1.83, .11], .0046) }; })();
const HELMET_BUN = window.HER ? HER.LOW : [0, -.066, .014];   
window.Headgear = { HELMET_BUN, net, tube, cap, ell, smin, smax, helmet, glasses, swimcap };
Motion.kit.part('bk_helmet', [['m', () => [helmet.shell(), ...helmet.straps()].map(g => ({ ...g, mat: 49 }))]]);
Motion.kit.part('bk_glasses', [['m', () => glasses(48, 44)]]);
})();

Motion.join("head", {});
