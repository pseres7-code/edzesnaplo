

(() => {
const K = Motion.kit, { add, sub, mul, norm, orth, len, clamp, ss, lerp, lerp3, REST, BONE, R, mv, mm, rx, ry, rz, at, shift, trunkM, clavOf, mirror, L1, L2, part, rod } = K, PI = Math.PI, TAU = 2 * PI, GR = 9.81;
const SKEW = .32, KMH = 3.6, frac = x => x - Math.floor(x), sq = x => x * x, up = g => Math.max(g, 0), down = g => Math.max(-g, 0);
 
const tab = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };

 
 
const MEASURED = { v: [4.15, 5.07, 7.32], hz: [1.44, 1.52, 1.80], tc: [.218, .192, .142] };
const parabola = (X, Y) => { const a = (Y[1] - Y[0]) / (X[1] - X[0]), b = ((Y[2] - Y[1]) / (X[2] - X[1]) - a) / (X[2] - X[0]); return x => Y[0] + a * (x - X[0]) + b * (x - X[0]) * (x - X[1]); };
const hzRun = parabola(MEASURED.v, MEASURED.hz), tcLog = parabola(MEASURED.v.map(Math.log), MEASURED.tc.map(Math.log)), tcRun = v => Math.exp(tcLog(Math.log(Math.max(v, 1.8))));
const runRate = (v, g) => 120 * hzRun(Math.max(v, 1.2)) * (1 + .009 * up(g) + .009 * down(g)), runContact = (v, g) => tcRun(v) * (1 - .06 * clamp((4.15 - v) / .8, 0, 1)) * (1 - .016 * Math.min(up(g), 12) - .006 * down(g));   
const walkRate = (v, g) => 117 * Math.pow(Math.max(v, .02) / 1.39, .42) * (1 + .008 * up(g) + .008 * down(g)), walkDuty = v => clamp(.69 - .056 * v, .56, .69);
 
const changeAt = g => 2.05 * (1 - .012 * up(g) - .004 * down(g));



function walker(v, g) { const a = ss(0, 1.5, v), U = up(g), D = down(g), spm = walkRate(v, g), S = v * 60 / spm;
  return { spm, beta: walkDuty(v), front: .462 + .0021 * U + .002 * D, f0: -lerp(5, 21, a) * clamp(1 - U / 17, 0, 1) * (1 - D / 30), f1: .35 * up(g - 11), f2: lerp(20, 65, a), u1: .15, u2: lerp(.70, .54, a),
    kA: 12 + .8 * D, kB: lerp(14, 24, a) * (1 - .6 * ss(4, 15, U)), kM: lerp(36, 62, a) + .7 * U, wK: .32, kL: .41, tM: lerp(15, 26, a) + .95 * U, wT: .70, pf: -8, lean: 1.5 + 1.1 * v + .76 * U - .12 * D, tilt: 2 + .4 * U, yp: lerp(1.5, 6, a), yc: lerp(1.5, 5, a), drop: lerp(1.2, 3.6, a), sway: lerp(.024, .013, a), px: lerp(.062, .048, a), wide: .030,
    bob: .32 * (.93 - Math.sqrt(sq(.93) - sq(Math.min(S, 1.1) / 2))), aM: -5 + .3 * U, aA: lerp(4, 25, ss(0, 1.9, v)), eM: lerp(15, 27, ss(.6, 2.1, v)) + 3.8 * U - .05 * U * U, eA: lerp(2, 10, a) + .3 * U, eO: 0, ab: .27, inn: -.10 - .05 * ss(1.5, 1.9, v), curl: 22, fall: 1, gait: 0 }; }
function runner(v, g) { const U = up(g), D = down(g), q = ss(2, 6.6, v), w = clamp((v - 1.9) / 5, 0, 1), spm = runRate(v, g);
  const P = { spm, beta: runContact(v, g) * spm / 120, front: tab([[2.2, .330], [3.33, .350], [4.17, .361], [5.56, .374], [6.94, .387]], v) - .006 + .0045 * U, f0: lerp(-7, 14, q) + .6 * U - .7 * D, f1: 1.5 * ss(2.8, 4.2, v) + (.5 + .3 * U) * ss(4.2, 6.6, v) + (1.65 + .60 * q) * up(g - 3), f2: tab([[2, 47], [3.33, 52], [4.8, 56], [6.94, 62]], v) + .2 * Math.min(U, 10) - 2 * D, u1: lerp(.22, .32, q), u2: lerp(.46, .34, q) - .006 * U,
    kA: tab([[3, 20], [4.17, 22], [5.56, 28], [6.94, 32]], v) + .5 * D, kB: tab([[2.8, 10], [4.8, 15], [6.9, 15]], v) + .45 * U + .8 * Math.min(U, 6), sink: 0, kM: tab([[1.9, 74], [2.78, 90], [3.33, 99], [4.17, 109], [5.56, 126], [6.94, 134]], v) - .5 * D, wK: .45, kL: .80, tM: tab([[1.9, 27], [2.78, 34], [3.33, 38], [4.17, 45], [5.56, 58], [6.94, 72]], v) + .62 * U, wT: .74, pf: 5,
    lean: 5.8 + 1 * w + .85 * U * (1 - .4 * q) - .30 * D, tilt: 5 + 4 * w + .30 * U - .2 * D, yp: lerp(5, 9, w), yc: lerp(5, 8.5, w), drop: 4, sway: .008, px: lerp(.046, .024, w), wide: lerp(.046, .062, w),
    bob: 0, aM: lerp(-12, -10, w), aA: tab([[1.9, 24], [3.33, 34], [4.8, 43], [6.94, 50]], v) + .4 * U, eM: tab([[1.9, 104], [3.33, 110], [4.8, 112], [6.94, 96]], v), eA: tab([[1.9, 7], [4.8, 3], [6.94, 13]], v), eO: lerp(0, 3, w), ab: .19 + .13 * ss(4.6, 6.4, v) + .012 * D, inn: .17, curl: 60, fall: .8, gait: 1 };
   
  const f = ss(3, 5.6, v), dn = Math.min(D / 4, 1), hi = Math.min(U / 5, 1); P.kA = lerp(lerp(P.kA, 21, f), 20 + .3 * D, dn) + 5.5 * ss(4.8, 6.6, v); P.kB = lerp(P.kB, 14, f) * (1 - .15 * Math.max(dn, hi)) + (.8 + .02 * U) * Math.min(U, 10) * ss(4.4, 6.9, v); P.kMin = lerp(13, 9, Math.max(f, dn, hi)); P.fall = lerp(.8, .6, f); P.sink = lerp(.25, 0, Math.max(f, dn)); P.front += .008 * f; P.beta *= 1 - .07 * f - .004 * D; return P; }


const ORDER = { arms: [0, .60], body: [.05, .75], feet: [.15, .95], bounce: [.35, 1] }, WHO = { aM: 'arms', aA: 'arms', eM: 'arms', eA: 'arms', eO: 'arms', ab: 'arms', inn: 'arms', curl: 'arms', lean: 'body', tilt: 'body', yp: 'body', yc: 'body', gait: 'bounce', bob: 'bounce', sway: 'bounce' };
function manner(v, g, p, own = {}) {   
  let P; if (p <= 0) P = walker(v, g); else if (p >= 1) P = runner(v, g); else { const A = walker(v, g), B = runner(v, g), w = {}; for (const k in ORDER) w[k] = ss(...ORDER[k], p); P = {}; for (const k in A) P[k] = lerp(A[k], B[k], w[WHO[k] || 'feet']); P.soft = .012 * Math.sin(PI * p); P.lean += 1.5 * Math.sin(PI * p); }
  if (!own.k || own.k === 1) { P.front += (.005 + .0008 * up(g)) * P.gait; P.kB += 3 * P.gait * ss(2.8, 4.2, v); P.u2 -= .05 * P.gait; P.f2 += 2 * P.gait; }   
  Object.assign(P, own.set); P.spm *= own.rate || 1; P.beta *= (own.rate || 1) * (own.contact || 1);
  P.beta = p <= 0 ? clamp(P.beta, .52, .80) : p >= 1 ? clamp(P.beta, .16, .47) : clamp(P.beta, .16, .80); P.v = v; P.g = g; P.T = 120 / P.spm; P.tc = P.beta * P.T; P.k = own.k || 1; P.path = v * P.tc / P.k; P.soft ||= 0; return P; }

 
const H = .09, [HEEL, TOE] = window.HER ? HER.edges : [[[-.095, -.09], [-.0994, -.0891], [-.1007, -.0849]], [[.0939, -.012], [.0973, -.0105], [.0984, -.007]]], HG = [.095, -.078];   
const edge = E => { const g = [E[0][0]], a = []; for (let i = 1; i < E.length; i++) { const d = sub([...E[i], 0], [...E[i - 1], 0]); g.push(g[i - 1] + Math.sign(E[1][0] - E[0][0]) * Math.hypot(d[0], d[1])); a.push(Math.atan2(d[1], Math.abs(d[0])) / R); } return { g, a }; }, eH = edge(HEEL), eT = edge(TOE);
const turn = ([z, y], f) => { const c = Math.cos(f * R), s = Math.sin(f * R); return [z * c + y * s, y * c - z * s]; };
 
const toeOf = f => f <= 18 ? Math.max(f, 0) : f < 60 ? f - sq(f - 18) / 84 : 39;
function onGround(f) {   
  if (f <= 0) { let i = 0; while (i < 2 && -f > eH.a[i]) i++; const p = turn(HEEL[i], f); return [eH.g[i] - p[0], -p[1]]; }
  const e = toeOf(f), q = f - e; let i = 0; while (i < 2 && q > eT.a[i]) i++; const t = turn(TOE[i], q), h = turn(HG, f); return [HG[0] + eT.g[i] - t[0] - h[0], -t[1] - h[1]]; }
 
const pitchAt = (P, u) => lerp(P.f0, P.f1, ss(0, P.u1, u)) + (P.f2 - P.f1) * Math.pow(clamp((u - P.u2) / (1 - P.u2), 0, 1), 1.75);

 
const flatGround = (g, y0 = 0) => { const c = Math.cos(g * R), q = Math.sin(g * R); return { g, y0, at: s => ({ p: [0, y0 + s * q, s * c], a: g }), off: p => [(p[1] - y0) * c - p[2] * q, p[2] * c + (p[1] - y0) * q], move: (F, d) => ({ ...F, at: add(F.at, [0, d * q, d * c]) }) }; };
const curvedGround = (rad, y0 = 0) => ({ g: 0, y0, rad, at: s => { const t = s / rad; return { p: [0, y0 + rad * (1 - Math.cos(t)), rad * Math.sin(t)], a: t / R }; }, off: p => { const y = y0 + rad - p[1]; return [rad - Math.hypot(y, p[2]), Math.atan2(p[2], y) * rad]; }, move: (F, d) => { const M = rx(-d / rad), o = [0, y0 + rad, 0]; return { ...F, at: add(o, mv(M, sub(F.at, o))), R: mm(M, F.R) }; } });
 
const seat = (G, F) => { if (!G.rad) return F; const e = Math.max(F.e, 4 * clamp(1 - Math.abs(F.f) / 14, 0, 1)), hg = turn(HG, F.f), tip = TOE.map(t => { const q = turn(t, F.f - e); return [hg[0] + q[0], hg[1] + q[1]]; }), a = -G.at(F.s).a * R, c = Math.cos(a), q = Math.sin(a); let m = 9; for (const [z, y] of [...HEEL.map(h => turn(h, F.f)), hg, ...tip]) { const p = [0, F.at[1] + y * c - z * q, F.at[2] + y * q + z * c], o = G.off(p)[0]; m = Math.min(m, o); } return { ...F, e, at: add(F.at, mul([0, c, q], -m)) }; };
const lay = (G, s, x, [ds, n], f, yaw) => { const { p, a } = G.at(s), c = Math.cos(yaw * R), w = Math.sin(yaw * R), M = rx(-a * R); return { at: add([x, 0, 0], add(p, mv(M, [ds * w, n, ds * c]))), R: mm(M, mm(ry(yaw * R), rx(f * R))) }; };

 


function bounce(P, ph) { if (P.rise) return P.rise(ph); const T = P.T / 2, x = frac(ph * 2) * T, c = Math.min(P.tc, T), f = Math.max(T - c, 0), g = (P.fall || 1) * GR / (P.k || 1); let y = 0;
  if (P.gait > 0) { const F = g * PI / 2 * (f / c + 1), B = F * SKEW / 2, q = c / TAU; y = x < c ? lerp(-g * f / 2 * c / PI * Math.sin(PI * x / c), -F * sq(c / PI) * Math.sin(PI * x / c) + g * x * (c - x) / 2, P.sink ?? .25) + B * (q * x * (1 - c / T) - q * q * Math.sin(x / q)) : g * (x - c) * (f - (x - c)) / 2 + B * q * c * (1 - x / T); }
  return P.gait * y + P.bob * Math.cos(2 * TAU * (ph - P.beta / 2)); }
 
const push = (P, u) => Math.sin(PI * u) + P.gait * SKEW / 2 * Math.sin(TAU * u), press = (P, u, f = 0) => { const p = lerp(lerp(-.06, .14, u), lerp(.02, .12, ss(0, .5, u)), P.gait); return f > 0 ? lerp(p, Math.max(p, .11), ss(0, 4, f)) : lerp(p, -.08, ss(0, 6, -f)); };
 
function trunkAt(P, ph, h) {
  const mid = P.mid ?? P.beta / 2, c1 = Math.cos(TAU * (ph + (P.beat ?? .04))), m1 = Math.cos(TAU * (ph - mid)), s2 = Math.sin(2 * TAU * (ph - mid));
  const Rp = mm(mm(ry(-P.yp * c1 * R), rx(P.tilt * R)), rz(P.drop * m1 * R)), Rc = mm(mm(ry((P.yc * c1 + (P.chest || 0)) * R), rx((P.lean + .6 * s2 * P.gait) * R)), rz(-.45 * P.drop * m1 * R)), tk = trunkM(Rp, Rc, mm(ry((P.turnHead || 0) * R), rx((P.look ?? P.lean * .18 - .35 * P.g) * R))), m = at(tk.pelvis, [0, REST.hip[1], 0]);
  return shift(tk, sub([P.sway * m1, h + bounce(P, ph), (P.z0 || 0) - .007 * s2], m)); }
const flip = t => { const o = {}; for (const k in t) o[k] = mirror(t[k]); return o; }, hipOf = t => at(t.pelvis, REST.hip);
const reach = k => Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(k * R));
 
function angles(hip, an) { const dz = an[2] - hip[2], dy = an[1] - hip[1], dx = an[0] - hip[0], d = Math.min(Math.hypot(dz, dy, dx), (L1 + L2) * .9999), k = Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)); return [(Math.atan2(dz, -dy) + Math.asin(clamp(L2 * Math.sin(k) / d, -1, 1))) / R, k / R]; }
const legOf = (th, k, dx) => { const a = th * R, b = (th - k) * R, z = L1 * Math.sin(a) + L2 * Math.sin(b), y = -L1 * Math.cos(a) - L2 * Math.cos(b), d = Math.hypot(z, y), c = Math.sqrt(Math.max(d * d - dx * dx, 0)) / d; return [y * c, z * c]; };
 
function spline(X, Y, m0, m1) { const n = X.length, a = [], b = [], c = [], d = []; for (let i = 0; i < n; i++) { const h0 = X[i] - X[i - 1], h1 = X[i + 1] - X[i]; if (!i || i === n - 1) { a[i] = c[i] = 0; b[i] = 1; d[i] = i ? m1 : m0; } else { a[i] = 1 / h0; c[i] = 1 / h1; b[i] = 2 * (a[i] + c[i]); d[i] = 3 * ((Y[i] - Y[i - 1]) / h0 / h0 + (Y[i + 1] - Y[i]) / h1 / h1); } }
  for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; } const m = []; for (let i = n - 1; i >= 0; i--) m[i] = (d[i] - c[i] * (m[i + 1] || 0)) / b[i];
  return x => { x = clamp(x, X[0], X[n - 1]); let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = (x - X[i]) / h, u = 1 - t; return Y[i] * (1 + 2 * t) * u * u + Y[i + 1] * (3 - 2 * t) * t * t + h * (m[i] * t * u * u - m[i + 1] * t * t * u); }; }



function plan(P, G) {
  const L = { P, G }, z0 = P.z0 || 0, yaw = P.yaw ?? 4, E = .003, C = (P.contacts || [{}]).map(c => { const Q = { ...P, start: 0, ...c }; Q.path = P.v * Q.beta * P.T / (P.k || 1);
    Q.at = u => z0 + Q.path * (Q.front - u); Q.stance = u => { const f = pitchAt(Q, u); return seat(G, { ...lay(G, Q.at(u), P.px, onGround(f), f, yaw), f, e: toeOf(f), s: Q.at(u) }); }; return Q; });
  L.contacts = C; L.stance = C[0].stance;
  
  let sum = 0; const N = 16, k = 450; for (const Q of C) for (let i = 0; i <= N; i++) { const u = i / N, an = Q.stance(u).at, hp = hipOf(trunkAt(P, Q.start + Q.beta * u, 0)), bend = lerp(Q.kA + 5 * ss(0, .25, u), Q.kB, P.gait > .5 ? u : ss(.72, 1, u)), D = reach(bend), dy = Math.sqrt(Math.max(D * D - sq(an[2] - hp[2]) - sq(an[0] - hp[0]), .04)); sum += Math.exp(-k * (an[1] + dy - hp[1])); }
  L.h = -Math.log(sum) / k + .002 - P.soft - (P.sit || 0);
  L.trunk = ph => trunkAt(P, ph, L.h); const hip = ph => hipOf(L.trunk(ph));
  L.lift = []; C.forEach((Q, i) => { const next = C[(i + 1) % C.length], end = Q.start + Q.beta, to = next.start + (i + 1 === C.length ? 1 : 0); Q.end = end; Q.to = to; Q.swing = leap(Q, next, hip, end, to, L); });
  L.swing = C[0].swing;
  
  L.foot = x => { for (const Q of C) { const y = x < Q.start - 1e-9 ? x + 1 : x; if (y >= Q.start && y < Q.end) return { ...Q.stance((y - Q.start) / Q.beta), on: true, Q }; if (y >= Q.end && y < Q.to) return { ...Q.swing((y - Q.end) / (Q.to - Q.end)), Q }; } return { ...C[0].stance(0), on: true, Q: C[0] }; };
  return L;
}
 
function leap(P, N, hip, p0, p1, { G }) {
  const E = .003, Tw = p1 - p0, yaw = P.yaw ?? 4, foot = (Q, u, ph) => { const F = Q.stance(u), [t, q] = angles(hip(ph), F.at), a = G.at(F.s).a; return { ...F, t, q, F: F.f - a, p: F.f - a + t - q }; }, A0 = foot(P, 1, p0), A1 = foot(P, 1 - E / P.beta, p0 - E), B0 = foot(N, 0, p1), B1 = foot(N, E / N.beta, p1 + E), rate = (a, c, n) => (c[n] - a[n]) / E * Tw, big = Math.max(P.kM, A0.q + 6);
  const tK = P.tK || [[P.wT, Math.max(P.tM, B0.t + 2)]], kK = P.kK || [[P.wK, big], [.72, lerp(B0.q, big, P.kL)]], col = (K, i) => K.map(k => k[i]);
  const th = spline([0, ...col(tK, 0), 1], [A0.t, ...col(tK, 1), B0.t], clamp(rate(A1, A0, 't'), -90, 60), clamp(rate(B0, B1, 't') * .9, -220, 0)), kn = spline([0, ...col(kK, 0), 1], [A0.q, ...col(kK, 1), B0.q], clamp(rate(A1, A0, 'q'), -40, 420), clamp(rate(B0, B1, 'q') * .9, -60, 560)), pt = spline([0, P.gait > .5 ? .42 : .30, .8, 1], [A0.p, P.pf, P.pf * .4 + B0.p * .6, B0.p], clamp(rate(A1, A0, 'p') * .4, -40, 60), 0);
  const raw = w => { const hp = hip(p0 + w * Tw), x = lerp(A0.at[0], B0.at[0], ss(0, 1, w)) + P.wide * sq(Math.sin(PI * w)), [y, z] = legOf(th(w), kn(w), x - hp[0]); return { hip: hp, at: [x, hp[1] + y, hp[2] + z], F: lerp(pt(w) - th(w) + kn(w), B0.F, ss(.78, 1, w)) }; };
  
  const hop = Tw * P.T * (P.hop ?? lerp(.35, .60 + .3 * ss(5.2, 7, P.v), P.gait)) / (P.k || 1), v0 = add(mul(sub(A0.at, A1.at), Tw / E), [0, hop * .8, 0]), v1 = add(mul(sub(B1.at, B0.at), Tw / E), [0, -hop, 0]), r0 = mul(sub(raw(E).at, raw(0).at), 1 / E), r1 = mul(sub(raw(1).at, raw(1 - E).at), 1 / E), d0 = sub(v0, r0), d1 = sub(v1, r1), W0 = .14, W1 = .18;
  const far = reach(P.kMin ?? lerp(6, 13, P.gait)), soft = P.soften ?? lerp(.005, .007 + .003 * ss(4.6, 6.4, P.v), P.gait), near = p => { const h = p.hip, v = sub(p.at, h), l = len(v), m = far - soft; return l <= m ? p.at : add(h, mul(v, (far - soft * Math.exp(-(l - m) / soft)) / l)); };   
  const bump = x => x <= 0 || x >= 1 ? 0 : 10.9 * Math.pow(x, 1.5) * sq(1 - x), shape = [w => bump(w / .5), w => bump((1 - w) / .5), w => Math.pow(Math.sin(PI * clamp(w, 0, 1)), 2)];   
  const free = (w, lift) => { const q = raw(w), a = w < W0 ? w * sq(1 - w / W0) : 0, c = w > 1 - W1 ? -(1 - w) * sq(1 - (1 - w) / W1) : 0; return { at: near({ hip: q.hip, at: add(add(q.at, add(mul(d0, a), mul(d1, c))), [0, lift.reduce((s, l, i) => s + (l && l * shape[i](w)), 0), 0]) }), F: q.F, e: A0.e * (1 - ss(0, .30, w)) + B0.e * ss(.85, 1, w) }; };
  const over = q => { let m = 9; const hg = turn(HG, q.F), tip = turn(TOE[1], q.F - q.e); for (const [dz, dy] of [turn(HEEL[0], q.F), turn([.06, -.09], q.F), [hg[0] + tip[0], hg[1] + tip[1]]]) m = Math.min(m, G.off([0, q.at[1] + dy, q.at[2] + dz])[0]); return m; };
  const lift = [0, 0, 0]; for (const [i, a, b] of [[0, .05, .24], [1, .77, .96], [2, .15, .85]]) { let m = 0; for (let w = a; w < b; w += .03) { const want = (P.clear ?? .020) * Math.min(1, w / .12, (1 - w) / .12), miss = want - over(free(w, lift)); if (miss > 0) m = Math.max(m, miss / shape[i](w)); } lift[i] = m; }
  return Object.assign(w => { const q = free(w, lift); return { at: q.at, R: mm(ry(yaw * R), rx(q.F * R)), e: q.e, f: q.F }; }, { lift });
}
 
function armAt(P, tk, ph) {
  const c = -Math.cos(TAU * (ph + (P.beat ?? .04))), cl = [P.gait * 1.5, 3 * c], sh = at(clavOf(tk.chest, cl[0] * R, cl[1] * R), REST.shoulder), a = (P.aM + P.aA * c) * R, e = P.eM + P.eA * c - P.eO * (1 - c * c), b = a + e * R, tw = ry(P.yc * -c * .5 * R);
  const ud = mv(tw, norm([P.ab * (1 - .30 * P.gait * c), -Math.cos(a), Math.sin(a)])), fw = clamp(Math.sin(b), 0, 1), fd = mv(tw, norm([-P.inn * (.12 + .88 * fw) * lerp(1 + .5 * c, .60 + .75 * c, P.gait), -Math.cos(b), Math.sin(b)])), el = add(sh, mul(ud, REST.upper)), wr = add(el, mul(fd, REST.wrist));
  const f = norm(add(fd, [-.03, -.08 * fw, 0])), n = orth([-1, -.35 * fw, -.15], f); return { clav: cl, grip: wr, elbowPole: sub(el, lerp3(sh, wr, .5)), palm: { f, n, curl: P.curl } }; }
const kneeWay = (hip, an) => { const z = an[2] - hip[2], y = an[1] - hip[1], l = Math.hypot(z, y); return [.05, z / l, -y / l]; };

 
const pose = (L, ph, off = [0, 0], own = {}) => sized(L.P.k, () => posed(L, ph, off, own));
 
function sized(k, make) { if (!k || k === 1) return make(); const s = Look.fitted(Look.BODIES.B1.fit, make); s.k = k; for (const j of [s.joints, s.right]) for (const n in j) if (Array.isArray(j[n]) && j[n].length === 3) j[n] = mul(j[n], k); return s; }
function posed(L, ph, off, own) {
  const { P, G } = L, side = (tk, x, d) => { x = frac(x); let F = L.foot(x); if (d) F = G.move(F, d);
    return { foot: { at: F.at, R: F.R, toe: -F.e }, kneePole: kneeWay(hipOf(tk), F.at), ...armAt(P, tk, x), F }; };
  let tk = L.trunk(ph); if (off[0] || off[1]) { let low = 0; for (const [t, x, d] of [[tk, ph, off[0]], [flip(tk), ph + .5, off[1]]]) if (d) { const y = frac(x), k = y < P.beta ? 1 : 1 - ss(0, .22, (y - P.beta) / (1 - P.beta)); if (!k) continue; const hp = hipOf(t), an = G.move(L.foot(y), d).at, D = reach(12); low = Math.max(low, k * (hp[1] - an[1] - Math.sqrt(Math.max(D * D - sq(an[2] - hp[2]) - sq(an[0] - hp[0]), .04)))); } if (low > 0) tk = shift(tk, [0, -low, 0]); }   
  const a = side(tk, ph, off[0]), b = side(flip(tk), ph + .5, off[1]), p = { trunk: tk, ...a, right: b, bun: [0, -.12 * bounce(P, ph - .03) - .004, 0] }, s = Motion.solve(p);
  return Object.assign(s, { open: [s.joints.palm || 0, s.right.palm || 0], toe: [-a.F.e, -b.F.e], on: [!!a.F.on, !!b.F.on], F: [a.F, b.F], kit: .25, gear: [], P, plan: L, breath: Motion.puff(ph / 2), ...own }); }

 
class Gait {
  constructor(o = {}) { Object.assign(this, { ph: 0, v: (o.kmh ?? 5) / KMH, g: o.g ?? 0, want: { v: (o.kmh ?? 5) / KMH, g: o.g ?? 0 }, own: {}, p: null, way: 0, off: [0, 0], put: [null, null], from: [0, 0], ground: g => flatGround(g), acc: 1.1, jerk: 2, a: 0, push: 0, tilt: 3.5 }, o); this.p ??= +(this.v > changeAt(this.g)); this.goal = this.p; this.fit(); }
  get running() { return this.p >= .5; }
  fit() { const key = [this.v, this.g, this.p, this.a, this.own.rate, this.own.contact, this.own.id, this.own.k].join(); if (key !== this.key) { this.key = key; const P = manner(this.v, this.g, this.p, this.own); P.kB += 1.5 * Math.abs(this.a) * P.gait; if (this.push) { P.lean += this.push * 5.5 * this.a; P.front -= this.push * .022 * this.a; P.kB += this.push * 2 * up(this.a) * P.gait; } this.extra?.(P, this); P.z0 = (P.z0 || 0) / P.k; this.L = plan(P, this.ground(this.g, P.k)); } return this.L; }
  step(dt) { while (dt > 1e-9) { const h = Math.min(dt, 1 / 180); this.tick(h); dt -= h; } return this; }
  tick(h) {
    const { want } = this, near = (a, b, d) => a + clamp(b - a, -d, d), v0 = this.v; this.g = near(this.g, want.g, this.tilt * h);
    { const d = want.v - v0, A = clamp(Math.sign(d) * Math.min(this.acc, .3 + .35 * v0, lerp(.7, 9, ss(.4, 1, this.p)), Math.sqrt(2 * this.jerk * Math.abs(d))), -this.acc, this.acc); this.a = near(this.a, A, this.jerk * h); this.v = Math.max(v0 + this.a * h, .02); if (Math.abs(want.v - this.v) < .002 && Math.abs(this.a) < .05) { this.v = want.v; this.a = 0; } }   
    const lim = changeAt(this.g), T = this.L.P.T, was = this.ph; if (this.back) { this.ph -= h / T; this.way -= this.v * h; this.fit(); return; }   
    if (this.p === this.goal && !this.lock) { const soon = this.v + this.a * T / 2;   
      if (this.goal === 0 && Math.min(want.v, soon) > lim * 1.02) this.next = 1; else if (this.goal === 1 && Math.max(want.v, soon) < lim * .95) this.next = 0; }
    this.ph += h / T; this.way += (v0 + this.v) / 2 * h;
    if (this.next !== undefined && Math.floor(was * 2) !== Math.floor(this.ph * 2)) { this.goal = this.next; this.next = undefined; }   
    if (this.p !== this.goal) this.p = near(this.p, this.goal, h / T * 2 / 3);
    const L = this.fit(), P = L.P;
    for (const i of [0, 1]) { const x = this.ph + i * .5, now = frac(x), s = L.P.path * (P.front - now / P.beta) + (P.z0 || 0);
      if (now < P.beta) { if (this.put[i] === null || Math.floor(x) !== Math.floor(was + i * .5)) this.put[i] = this.way / P.k + s; this.from[i] = this.off[i] = this.put[i] - this.way / P.k - s; }
      else { this.put[i] = null; this.off[i] = this.from[i] * (1 - ss(0, .7, (now - P.beta) / (1 - P.beta))); } } }
  pose() { return pose(this.fit(), this.ph, this.off, { way: this.way }); }
}

window.Run = { armAt, kneeWay, flip, leap, reach, lay, legOf, spline, trunkAt, KMH, MEASURED, hzRun, tcRun, runRate, runContact, walkRate, walkDuty, changeAt, walker, runner, manner, plan, pose, sized, Gait, flatGround, curvedGround, bounce, push, press, onGround, toeOf, pitchAt, angles, hipOf, frac, tab };
})();



(() => {
const K = Motion.kit, { add, sub, mul, R, rx, ry, mm, mv, at, clamp, ss, lerp, part, rod, BONE } = K, PI = Math.PI, FAR = 7;

 
const TM = { y: .20, back: -.88, front: .80, post: .98 }, CV = { y: .26, rad: 2.15, half: .80, step: .06, every: 10 };
{ const two = f => [-1, 1].flatMap(f);
  part('run_deck', [['b', [0, -.006, -.04], [.54, .012, 1.68], 70, .002], ['c', [-.27, -.040, TM.back], [.27, -.040, TM.back], .039, 10], ['b', [0, -.058, -.02], [.50, .076, 1.68], 10, .008],
    ...two(s => [['b', [s * .325, -.018, -.03], [.110, .052, 1.80], 44, .012], ['b', [s * .325, .0095, -.03], [.066, .005, 1.60], 10, .002], ['b', [s * .325, -.040, -.915], [.118, .100, .10], 10, .016], ['b', [s * .30, -.085, .70], [.05, .05, .10], 10, .006], ['b', [s * .30, -.085, -.80], [.05, .05, .10], 10, .006]]),
    ['b', [0, -.012, .93], [.77, .125, .30], 44, .034], ['b', [0, .054, .93], [.56, .010, .20], 10, .004]]);
  part('run_base', [...two(s => [['b', [s * .30, .035, .13], [.055, .050, 1.86], 10, .008], ['b', [s * .44, .40, TM.post], [.075, .74, .115], 44, .014], ['b', [s * .44, .028, TM.post - .03], [.10, .050, .36], 10, .012], ['b', [s * .30, .010, -.76], [.09, .020, .10], 10, .005]]), ['b', [0, .035, TM.post], [.90, .055, .09], 10, .008], ['b', [0, .035, -.76], [.66, .045, .07], 10, .008]]);
  const pipe = (P, r, m, n) => ['p', P, r, m, n];
  part('run_mast', [...two(s => [['b', [s * .44, .765, TM.post], [.055, .93, .088], 10, .010], pipe([[s * .44, 1.05, .97], [s * .44, 1.052, .85], [s * .44, 1.050, .66], [s * .44, 1.040, .59], [s * .44, 1.005, .565]], [.019, .0195, .0195, .019, .013], 10, 16), ['c', [s * .44, 1.051, .68], [s * .44, 1.052, .82], .0215, 77]]),
    ['b', [0, 1.235, TM.post], [.94, .075, .090], 44, .020], pipe([[-.44, 1.05, .90], [-.36, 1.055, .83], [-.20, 1.06, .80], [.20, 1.06, .80], [.36, 1.055, .83], [.44, 1.05, .90]], .017, 10, 16),
    ['b', [0, 1.385, .985], [.66, .36, .050], 44, .020, 24], ['b', [0, 1.392, .962], [.42, .215, .018], 76, .004, 24], ...two(s => [['c', [s * .27, 1.365, .935], [s * .27, 1.392, .995], .030, 10], ['b', [s * .26, 1.255, .900], [.10, .040, .10], 10, .010]]), ['c', [0, 1.262, .912], [0, 1.282, .905], .020, 46],
    
    ...[.05, .08, .11, .075, .10, .06, .045].map((h, i) => ['b', [-.135 + i * .045, 1.340 + h / 2 * .92, .952 - (1.340 + h / 2 - 1.392) * .02 + (h / 2 - .052) * .42 - .004], [.026, h, .010], i === 2 ? 46 : 9, .001, 24])]);
  part('run_ram', [['c', [0, 0, 0], [0, 1, 0], .0145, 5]]);
  
  { const r = CV.rad, C = (s, d) => { const t = s / r; return [CV.y + r - (r + d) * Math.cos(t), (r + d) * Math.sin(t)]; }, E = CV.half, S = Array.from({ length: 13 }, (_, i) => -E + i * E / 6);
    part('run_slat', [['b', [0, -.013, 0], [.480, .024, .0535], 70, .004]]); part('run_slat_mark', [['b', [0, -.013, 0], [.480, .024, .0535], 70, .004], ['b', [0, -.0055, 0], [.470, .012, .018], 9, .002]]);
    const side = (x, d, w, h, m) => S.slice(1).map((s, i) => { const a = C(S[i], d), b = C(s, d), t = (s + S[i]) / 2 / r / R; return ['b', [x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [w, h, Math.hypot(b[0] - a[0], b[1] - a[1]) + .012], m, .006, -t]; }), lo = C(-E, 0), hi = C(E, 0);
    part('run_curve', [...two(k => [...side(k * .292, .050, .085, .135, 44), ...side(k * .292, -.022, .060, .012, 10), ['c', [k * .245, lo[0] - .055, lo[1] - .012], [k * .335, lo[0] - .055, lo[1] - .012], .072, 10], ['c', [k * .245, hi[0] - .055, hi[1] + .012], [k * .335, hi[0] - .055, hi[1] + .012], .072, 10],
        ['b', [k * .30, .030, 0], [.060, .050, 1.66], 10, .010], ['b', [k * .30, .150, -.60], [.055, .24, .075], 10, .008], ['b', [k * .30, .175, .62], [.055, .28, .085], 10, .008],
        ['p', [[k * .345, .10, .70], [k * .37, .55, .83], [k * .39, 1.00, .88], [k * .37, 1.17, .86]], [.030, .027, .024, .021], 44, 16], ['p', [[k * .385, .99, .885], [k * .405, 1.02, .80], [k * .405, 1.03, .66], [k * .40, 1.00, .57], [k * .39, .94, .55]], [.019, .019, .019, .018, .013], 10, 16]]),
      ['b', [0, .030, .80], [.72, .050, .08], 10, .010], ['b', [0, .030, -.80], [.72, .050, .08], 10, .010], ['c', [-.245, lo[0] - .050, lo[1] - .008], [.245, lo[0] - .050, lo[1] - .008], .046, 70], ['c', [-.245, hi[0] - .050, hi[1] + .008], [.245, hi[0] - .050, hi[1] + .008], .046, 70],
      ['p', [[-.375, 1.16, .862], [-.20, 1.195, .85], [0, 1.205, .845], [.20, 1.195, .85], [.375, 1.16, .862]], .021, 10, 16], ['b', [0, 1.285, .862], [.26, .17, .035], 44, .014, 22], ['b', [0, 1.290, .845], [.20, .115, .014], 76, .003, 22], ...[.035, .06, .05, .075].map((h, i) => ['b', [-.055 + i * .037, 1.250 + h * .46, .8405 - (1.250 + h / 2 - 1.290) * .02 + (h / 2 - .042) * .40], [.022, h, .010], i === 1 ? 46 : 9, .001, 22])]); }
  
  const Z = 1.08; part('run_land', [['b', [0, -.012, 0], [1.10, .024, 2 * Z], 71, .004], ...two(s => [['b', [s * .775, -.008, 0], [.45, .034, 2 * Z], 72, .010]]), ['b', [0, -.085, 0], [1.98, .125, 2 * Z - .02], 73, .020]]);
  
  part('run_way', [['b', [0, -.012, 0], [1.10, .024, 2 * FAR], 71, .004], ...two(s => [['b', [s * .775, -.008, 0], [.45, .034, 2 * FAR], 72, .010]])]);
  const blade = (x, z, h, dx, dz, r = .0065) => ['p', [[x, -.01, z], [x + dx * .3, h * .5, z + dz * .3], [x + dx, h, z + dz]], [r, r * .8, .0008], 72, 6];
  part('run_tuft', [blade(0, 0, .13, .02, .01), blade(.02, .01, .10, .05, .02), blade(-.02, .01, .11, -.05, .01), blade(.01, -.02, .09, .02, -.05), blade(-.01, -.02, .08, -.03, -.04), blade(.03, -.01, .07, .07, -.02)]);
  part('run_post', [['b', [0, .20, 0], [.085, .42, .055], 9, .010], ['b', [0, .335, 0], [.088, .050, .058], 10, .010], ['b', [0, .235, 0], [.087, .018, .057], 46, .008]]);
  part('run_stone', [['p', [[-.035, .004, 0], [-.026, .010, 0], [0, .014, .004], [.024, .010, 0], [.034, .004, 0]], [[.004, .004], [.018, .014], [.026, .020], [.018, .013], [.004, .004]], 44, 10]]);
  
  
  const shape = [[0, .0100, 1.6895], [.008, .0122, 1.6885], [.018, .0160, 1.6868], [.028, .0176, 1.6862], [.038, .0174, 1.6866], [.048, .0155, 1.6880], [.056, .0122, 1.6902], [.0615, .0085, 1.6925], [.0650, .0045, 1.6945]], face = x => .0950 - 7 * x * x - 600 * x ** 4, half = s => shape.map(([x, h, y]) => ({ p: [s * x, y, face(x)], h })), g = [];
  const runs = [[...half(-1).slice(1, 4).reverse(), ...half(1).slice(0, 4)], half(1).slice(3), half(-1).slice(3)]; for (const r of runs) g.push(['p', r.map(q => q.p), r.map(q => [.0017, q.h]), 75, 20], ['p', r.map(q => add(q.p, [0, q.h - .0006, 0])), .0023, 74, 10]);
  for (const s of [-1, 1]) g.push(['p', [[s * .0640, 1.6975, face(.064)], [s * .0700, 1.6985, .040], [s * .0745, 1.6975, .014], [s * .0765, 1.6950, -.010], [s * .0768, 1.6880, -.028], [s * .0755, 1.6780, -.038]], [[.0020, .0042], [.0020, .0040], [.0020, .0034], [.0020, .0030], .0026, .0022].map(v => Array.isArray(v) ? v : [v, v]), 74, 10], ['p', [[s * .0075, 1.6800, .0925], [s * .0105, 1.6750, .0895], [s * .0128, 1.6700, .0850]], .0021, 74, 8]);
  part('run_glasses', g); }

const put = (type, t, M = K.ID, k = 1) => ({ type, M: { R: k === 1 ? M : mm(M, [[k, 0, 0], [0, k, 0], [0, 0, k]]), t } });
 
const deckHeight = g => TM.y + (g >= 0 ? -TM.back : TM.front) * Math.sin(Math.abs(g) * R);
const WIDE = !!window.PosterScene, LAND = WIDE ? 5.8 : 1.08, SPAN = 12, tufts = Array.from({ length: 34 }, (_, i) => { const h = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; return { s: (i + h(1) * .8) * SPAN / 34, x: (i % 2 ? 1 : -1) * (.60 + .34 * h(2)), k: .55 + .6 * h(3), a: h(4) * 360, type: h(5) > .80 ? 'run_stone' : 'run_tuft' }; }), posts = [2, 8].map(s => ({ s, x: .90, k: 1, a: 90, type: 'run_post' }));
 
const PLACES = {
  treadmill: { ex: 'run_mill', ground: (g, k = 1) => Run.flatGround(g, deckHeight(g) / k), extra(P) { P.z0 = -.27 * ss(3, 14, P.g) * (1 - P.gait); },   
    gear(s) { const g = s.P.g, y = deckHeight(g), M = rx(-g * R), D = p => add([0, y, 0], mv(M, p)), rise = D([0, 0, TM.front])[1] - TM.y, m = .72 * rise + (g < 0 ? 0 : 0);
      return [put('run_deck', [0, y, 0], M), put('run_base', [0, 0, 0]), put('run_mast', [0, m, 0]), ...[-1, 1].flatMap(k => [rod('run_ram', [k * .30, .045, .82], D([k * .30, -.090, .70])), rod('run_ram', [k * .30, .045, -.76], D([k * .30, -.090, -.80]))])]; },
    cam(s) { const y = deckHeight(s.P.g), top = y + (s.k ? 1.92 : 1.80); return { c: [0, top / 2 - .04, .03], h: top * 1.10 + .12, w: 2.65 }; } },
  curved: { ex: 'run_curve', slats: true, ground: (g, k = 1) => Run.curvedGround(CV.rad / k, CV.y / k), extra(P, G) { P.z0 = .03 + .016 * P.v + .14 * (G?.a || 0); P.lean += .5; P.f2 += 6 * P.gait; P.kB += 5 * P.gait; P.front += .008 * P.gait; },
    gear(s) { const o = [put('run_curve', [0, 0, 0])], n = Math.round(SPAN / CV.step), w = s.way / CV.step, i0 = Math.ceil(w - CV.half / CV.step), G = Run.curvedGround(CV.rad, CV.y); for (let i = i0; i * CV.step - s.way < CV.half; i++) { const { p, a } = G.at(i * CV.step - s.way); o.push(put(((i % n) + n) % CV.every ? 'run_slat' : 'run_slat_mark', p, rx(-a * R))); } return o; },
    cam(s) { return s.k ? { c: [0, 1.08, .02], h: 2.52, w: 2.52 } : { c: [0, 1.02, .02], h: 2.40, w: 2.40 }; } },
  outdoors: { ex: 'run_land', acc: .9, push: 1, ground: g => Run.flatGround(g),
    gear(s) { const g = s.P.g, M = rx(-g * R), o = [put(WIDE ? 'run_way' : 'run_land', [0, 0, 0], s.side ? ry(90 * R) : M)]; if (s.side) { for (const t of [...tufts, ...posts]) { const z = ((t.s - s.way) % SPAN + SPAN) % SPAN, q = z > SPAN / 2 ? z - SPAN : z, k = t.k * ss(LAND - .02, LAND * .8, Math.abs(q)); if (k > .02) o.push(put(t.type, [q, .008, -t.x], ry((t.a + 90) * R), k)); } return o; }   
      for (const t of [...tufts, ...posts]) { const z = ((t.s - s.way) % SPAN + SPAN) % SPAN; const q = z > SPAN / 2 ? z - SPAN : z, k = t.k * ss(LAND - .02, LAND * .8, Math.abs(q)); if (k > .02) { o.push(put(t.type, mv(M, [t.x, .008, q]), t.type === 'run_post' ? ry(t.a * R) : mm(M, ry(t.a * R)), k)); if (t.type === 'run_post') o.at(-1).rise = .4; } } return o; },
    cam(s) { const d = 1.08 * Math.sin(Math.abs(s.P.g) * R), lo = -.44 - d * .95, hi = s.k ? 2.02 : 1.88; return { c: [0, (lo + hi) / 2, 0], h: (hi - lo) * 1.04 + .04, w: 2.95 }; } } };
const base = { shader: 'SPORT', wear: 'run', kg: { how: '', bar: 0, start: 0 } }, view = { yaw: -68, pitch: 9 }, MARKS = { quad: 1, calf: 1, glute: .6, ham: .6 };
Motion.EX.run_mill = { ...base, name: 'Futás futópadon', floor: 1, load: MARKS, cam: { ...view, c: [0, 1, 0], h: 2.2, w: 2.45 } }; Motion.EX.run_curve = { ...base, name: 'Futás ívelt futópadon', floor: 1, load: MARKS, cam: { ...view, c: [0, 1, 0], h: 2.4, w: 2.4 } }; Motion.EX.run_land = { ...base, name: 'Futás kint', floor: 0, load: MARKS, cam: { ...view, c: [0, .9, 0], h: 2.2, w: 2.6 } };
 
function scene(place, s, o = {}) { const S = PLACES[place]; s.gear = S.gear(s); s.kit = o.cap === false ? .15 : .25; s.slide = S.slats ? 0 : ((s.way || 0) % SPAN + SPAN) % SPAN; if (o.glasses) s.gear.push({ type: 'run_glasses', M: s.M[BONE.head] }); const E = Motion.EX[S.ex], up = s.P.g > 4; return { ex: S.ex, pitch: WIDE && place === 'outdoors' ? 4 : 9, variant: { b: s.k ? 'B1' : 'B0' }, pose: s, cam: { ...E.cam, ...S.cam(s) }, marks: o.marks || { quad: 1, calf: 1, glute: up ? 1 : .6, ham: .6 } }; }
 
let paint = null; function land(ctx, S, d) { if (!WIDE || S.ex !== 'run_land') return; paint ||= PosterScene({ ground: '--poster-food', seed: 3, trees: .55, path: [{ x: [-.552, .552], c: [237, 219, 189] }, { x: [-1, -.552], c: [47, 115, 74] }, { x: [.552, 1], c: [47, 115, 74] }] });
  const s = S.pose, c = S.cam.c; paint(ctx, { ...d, cam: s.side ? { ...S.cam, c: [-c[2], c[1], c[0]] } : S.cam, yaw: d.yaw - (s.side ? 90 : 0), dist: s.way || 0, slope: 100 * Math.tan(s.P.g * R), pivot: 0 }); }
 
const runnerAt = (place, kmh, g = 0, o) => { const S = PLACES[place], D = {}; for (const k of ['extra', 'acc', 'push']) if (S[k] !== undefined) D[k] = S[k]; return new Run.Gait({ kmh, g, ground: S.ground, ...D, ...o }); };
Object.assign(Run, { runnerAt, scene, land, PLACES, TM, CV, LAND, SPAN, deckHeight });
})();



(() => {
const K = Motion.kit, { add, sub, mul, clamp, ss, lerp, R, REST, mm, rx, ry, rz, at, trunkM, shift } = K, PI = Math.PI, TAU = 2 * PI, sq = x => x * x, { frac, manner, plan, pose, flatGround, armAt, kneeWay, flip, reach, onGround, toeOf, lay, hipOf, trunkAt } = Run;

 
class Steady { constructor(D, own = {}) { const P = manner(D.v, 0, D.p ?? 1, { k: own.k, set: { ...D.set, id: 0 } }); D.more?.(P); if (D.vault) vault(P, D.vault); Object.assign(this, { v: D.back ? -D.v : D.v, back: D.back, ph: 0, way: 0, g: 0, running: true, L: plan(P, flatGround(0)) }); }
  step(dt) { this.ph += (this.back ? -dt : dt) / this.L.P.T; this.way += this.v * dt; return this; }
  pose() { return pose(this.L, this.ph, [0, 0], { way: this.way }); } }

 
function vault(P, [k0, k1]) { P.rise = () => 0; const g = 9.81 / P.k; const L = plan(P, flatGround(0)), N = 24, Y = []; for (let i = 0; i <= N; i++) { const u = i / N, an = L.stance(u).at, hp = hipOf(trunkAt(P, P.beta * u, 0)), B = reach(lerp(k0, k1, Math.sin(PI * u))); Y.push(an[1] - hp[1] + Math.sqrt(B * B - sq(an[2] - hp[2]) - sq(an[0] - hp[0]))); }
  const T = P.T / 2, c = P.tc, f = T - c, a = Y[0], b = Y[N], v = (a - b) / f + g * f / 2, y = x => { if (x > c) { x -= c; return b + v * x - g * x * x / 2; } const i = Math.min(Math.floor(x / c * N), N - 1), t = x / c * N - i; return lerp(Y[i], Y[i + 1], t); };
  const M = 60, S = Array.from({ length: M }, (_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += y(((i + j) / M * T + T) % T) * [20, 15, 6, 1][Math.abs(j)] / 64; return s - a; }); P.rise = ph => { const q = frac(ph * 2) * M, i = Math.floor(q), t = q - i, s = k => S[(k + M) % M], p0 = s(i - 1), p1 = s(i), p2 = s(i + 1), p3 = s(i + 2); return p1 + .5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); }; }

 
const SK = { push: .22, air: .41, land: .19, both: .04 }; SK.half = SK.push + SK.air + SK.land - SK.both;
const herm = (a, b, ma, mb, t) => { const u = 1 - t; return a * (1 + 2 * t) * u * u + b * (3 - 2 * t) * t * t + ma * t * u * u - mb * t * t * u; };
function skipRise(ph) { const { push, air, half } = SK, c = half - air, v = 9.81 * air / 2, down = .15, s = .085; let t = frac(ph * 2) * half; t = t >= push + air ? t - push - air : t + half - push - air;   
  if (t < down) return herm(0, -s, -v * down, 0, t / down); if (t < c) return herm(-s, 0, 0, v * (c - down), (t - down) / (c - down)); t -= c; return v * t - 9.81 * t * t / 2; }



class Sideways {
  constructor(D, own = {}) { const size = own.k || 1; Object.assign(this, { D, size, u: D.v / size, v: D.v, ph: 0, way: 0, g: 0, running: true }); const P = { ...manner(D.v, 0, 1, { k: size }), ...D.set, T: D.T, spm: 60 * (D.feet[0].length + D.feet[1].length) / D.T, g: 0, v: D.v, path: this.u * D.T }; this.L = { P, contacts: D.feet };
    let sum = 0; const k = 300, N = 12; for (const i of [0, 1]) for (const c of D.feet[i]) for (let n = 0; n <= N; n++) { const F = this.stance(i, c, n / N), hp = hipOf(i ? flip(this.trunk(c.t + c.d * n / N, 0)) : this.trunk(c.t + c.d * n / N, 0)), B = reach(lerp(D.bend, D.bendOut ?? D.bend, n / N)); sum += Math.exp(-k * (F.at[1] - hp[1] + Math.sqrt(Math.max(B * B - sq(F.at[0] - hp[0]) - sq(F.at[2] - hp[2]), .02)))); } this.h = -Math.log(sum) / k + .003; }
  trunk(ph, h = this.h) { const { D } = this, y = D.yaw?.(ph) || 0, r = D.roll?.(ph) || 0, tk = trunkM(mm(mm(ry(y * R), rx((D.tilt ?? 12) * R)), rz(r * R)), mm(ry((D.turn?.(ph) || 0) * R), mm(rx((D.lean ?? 14) * R), rz(-r * .4 * R))), mm(ry((D.eyes || 0) * R), rx((D.look ?? 2) * R)));
    return shift(tk, sub([D.sway?.(ph) || 0, h + (D.rise?.(ph) || 0) / this.size, -.03], at(tk.pelvis, [0, REST.hip[1], 0]))); }
  pitch(u) { const { D } = this; return lerp(D.f0 ?? 12, D.f1 ?? 6, ss(0, .3, u)) + ((D.f2 ?? 38) - (D.f1 ?? 6)) * Math.pow(clamp((u - .5) / .5, 0, 1), 1.75); }
   
  stance(i, c, u) { const { D } = this, m = i ? -1 : 1, f = this.pitch(u), F = lay(flatGround(0), c.z || 0, m * (c.x - this.u * c.d * D.T * u), onGround(f), f, m * (c.yaw || 0)); return { ...F, f, e: toeOf(f), s: 0, on: true, yaw: m * (c.yaw || 0) }; }
  foot(i, x) { const { D } = this, C = D.feet[i]; for (let n = 0; n < C.length; n++) { const c = C[n], next = C[(n + 1) % C.length], t1 = c.t + c.d, t2 = next.t + (n + 1 === C.length ? 1 : 0), y = x < c.t - 1e-9 ? x + 1 : x; if (y < t1 && y >= c.t) return this.stance(i, c, (y - c.t) / c.d); if (y >= t1 && y < t2) return this.swing(i, c, next, (y - t1) / (t2 - t1), (t2 - t1) * D.T); } return this.stance(i, C[0], 0); }
  swing(i, a, b, w, secs) { const { D } = this, E = .002, m = i ? -1 : 1, A = this.stance(i, a, 1), B = this.stance(i, b, 0), v0 = add(mul(sub(A.at, this.stance(i, a, 1 - E).at), 1 / E / a.d / D.T), [0, .4, 0]), v1 = add(mul(sub(this.stance(i, b, E).at, B.at), 1 / E / b.d / D.T), [0, -.4, 0]), up = a.up ?? D.up ?? .10, s = sq(Math.sin(PI * w));
    const P = [0, 1, 2].map(k => herm(A.at[k], B.at[k], v0[k] * secs, v1[k] * secs, w)); P[1] += up * s; P[2] = herm(A.at[2], B.at[2], v0[2] * secs * .5, 0, Math.min(1, w / .62)) - (a.behind || 0) * s; const f = lerp(A.f, B.f, ss(0, .75, w)) + (D.point ?? 6) * s, y = lerp(A.yaw, B.yaw, ss(.1, .9, w)); return { at: P, R: mm(ry(y * R), rx(f * R)), e: A.e * (1 - ss(0, .3, w)) + B.e * ss(.85, 1, w), f, yaw: y, out: (a.out || 0) * s }; }
  step(dt) { this.ph += dt / this.D.T; this.way += this.v * dt; return this; }
  pose() { return Run.sized(this.size, () => this.make()); }
  make() { const { D, L } = this, x = frac(this.ph), tk = this.trunk(x), side = (i, t) => { const F = this.foot(i, x), hp = hipOf(t), k = kneeWay(hp, F.at), y = F.yaw * R; return { foot: { at: F.at, R: F.R, toe: -F.e }, kneePole: add(k, [.10 + .8 * Math.sin(y) + (F.out || 0), 0, 0]), ...armAt({ ...L.P, ...D.arms?.(i, x) }, t, D.beat ? x + (i ? .5 : 0) + D.beat : .25), F }; };
    const a = side(0, tk), b = side(1, flip(tk)), s = Motion.solve({ trunk: tk, ...a, right: b, bun: [0, -.12 * (D.rise?.(x - .03) || 0) - .004, 0] });
    return Object.assign(s, { open: [s.joints.palm || 0, s.right.palm || 0], toe: [-a.F.e, -b.F.e], on: [!!a.F.on, !!b.F.on], F: [a.F, b.F], kit: .25, gear: [], breath: Motion.puff(this.ph / 2), P: L.P, plan: L, way: this.way, side: true }); } }

const hopOf = (T, f, n) => ph => { const x = frac(ph * n) * T / n, c = T / n - f, v = 9.81 * f / 2; return x < c ? -v * c / PI * Math.sin(PI * x / c) : v * (x - c) - 9.81 * sq(x - c) / 2; };   
const DRILLS = {
  ankling: { name: 'Dzsoggolás', v: 1.45, set: { spm: 184, beta: .335, hop: .3, front: .37, f0: 15, f1: 2, f2: 50, u1: .42, u2: .52, kA: 19, kB: 10, kMin: 8, kM: 50, wK: .42, kL: .62, tM: 24, wT: .70, pf: 6, lean: 5, tilt: 3, yp: 3, yc: 5, drop: 3, px: .05, wide: .03, clear: .012, aM: -12, aA: 15, eM: 98, eA: 5, eO: 3, ab: .20 }, marks: { calf: 1, shin: .6 },
    how: 'Rövid, szapora lépések: talppárnára érkezel, a sarok épp leér, aztán bokából lököd el magad.', watch: 'A térd alacsonyan marad, a boka rugózik.' },
  straight_leg_run: { name: 'Nyújtott lábú futás', v: 2.95, vault: [7, 9], set: { spm: 178, beta: .245, hop: .40, front: .27, f0: 17, f1: 10, f2: 48, u1: .3, u2: .42, kA: 9, kB: 9, kM: 17, wK: .36, kL: .45, tM: 50, wT: .64, kMin: 5, pf: -10, lean: 8, tilt: 2, look: 2, yp: 6, yc: 8, drop: 3, px: .045, wide: .03, clear: .012, aM: -8, aA: 28, eM: 104, eA: 8, eO: 4, ab: .24 }, marks: { ham: 1, glute: 1, calf: .6 },
    how: 'A láb majdnem nyújtva lendül előre, és a tested alatt, talppárnára ér le.', watch: 'Ne dőlj hátra, a csípőből húzd vissza a lábad.' },
  backward_run: { name: 'Hátrafelé futás', v: 1.8, back: true, set: { spm: 176, beta: .36, gait: .8, front: .52, f0: 2, f1: 6, f2: 42, u1: .3, u2: .42, kA: 21, kB: 20, kM: 82, wK: .50, kL: .62, tM: 30, wT: .74, pf: 6, lean: 12, tilt: 8, look: 0, turnHead: -92, chest: -30, yp: 3, yc: 5, px: .055, wide: .03, aM: -12, aA: 17, eM: 100, eA: 6, eO: 4, ab: .24 }, marks: { quad: 1, calf: 1, glute: .6 },
    how: 'Kis lépések lábujjhegyről, a törzs kicsit előredől.', watch: 'Nézz hátra a vállad fölött, merre haladsz.' },
  power_skip: { name: 'Indiánszökdelés', v: 2.1, set: { spm: 60 / SK.half, beta: SK.push / SK.half / 2, gait: 1, lean: 4, tilt: 3, look: -3, yp: 5, yc: 9, drop: 2, sway: .012, px: .05, wide: .02, beat: .32, mid: .26, hop: .40, aM: 2, aA: 48, eM: 98, eA: 10, eO: 4, ab: .36, inn: .06, clear: .016 },
    more(P) { const h = 2 * SK.half, k = { push: SK.push / h, land: SK.land / h }; P.rise = ph => skipRise(ph) / P.k; P.contacts = [
      { start: 0, beta: k.push, front: .36, f0: 2, f1: 3, f2: 68, u1: .25, u2: .40, kA: 24, kB: 15, kM: 30, tK: [[.55, 6]], kK: [[.45, 32], [.80, 32]], pf: 30 },
      { start: (SK.push + SK.air) / h, beta: k.land, front: .46, f0: 20, f1: 5, f2: 44, u1: .45, u2: .55, kA: 28, kB: 36, tK: [[.27, 86], [.52, 90], [.80, 50]], kK: [[.24, 106], [.52, 96], [.81, 54]], pf: -4 }]; }, marks: { calf: 1, glute: 1, quad: .6 },
    how: 'Lépés és szökkenés ugyanarról a lábról, minél magasabbra. A térd és az ellentétes kar egyszerre lendül fel.', watch: 'Talppárnára érkezz, és a boka rugózzon.' },
  side_shuffle: { name: 'Oldalazó futás', make: Sideways, v: 1.5, T: .52, bend: 48, bendOut: 28, f0: 12, f1: 6, f2: 34, up: .05, tilt: 13, lean: 17, look: -2, point: 3, eyes: 0, feet: [[{ t: .46, d: .44, x: .415, yaw: 4 }], [{ t: 0, d: .44, x: -.185, yaw: 6 }]], rise: ph => .016 * Math.cos(TAU * (ph - .97)), roll: ph => 1.5 * Math.sin(TAU * ph), beat: .1, set: { aM: 6, aA: 13, eM: 84, eA: 5, eO: 0, ab: .34, inn: .12, yc: 0, gait: 1 }, marks: { glute: 1, adduct: 1, quad: .6 },
    how: 'Oldalra haladsz, a hátsó láb ellök, az elülső kilép. A láb nem keresztez.', watch: 'A térd kicsit hajlítva, a csípő végig egy magasságban marad.' },
  carioca: { name: 'Keresztlépés', make: Sideways, v: 1.55, T: 1.12, bend: 18, bendOut: 14, f0: 14, f1: 8, f2: 41, up: .05, tilt: 5, lean: 5, look: 2, point: 4, feet: [[{ t: .0, d: .215, x: .27, z: -.12, yaw: 2, behind: .10, out: 1.6 }, { t: .5, d: .215, x: .27, z: .06, yaw: 2, behind: -.10 }], [{ t: .25, d: .215, x: .17, z: .45, yaw: 14, up: .05 }, { t: .75, d: .215, x: .20, z: -.36, yaw: -6, up: .15 }]], arms: (i, ph) => { const s = (i ? -1 : 1) * Math.sin(TAU * (ph - .10)); return { aM: -2 + 24 * s, ab: .50 - .10 * s, eM: 82 + 8 * s, inn: .22 + .22 * s }; }, yaw: ph => 36 * Math.sin(TAU * (ph - .10)), turn: ph => -12 * Math.sin(TAU * (ph - .10)), rise: hopOf(1.12, .05, 4), set: { ab: 1.15, inn: -.10, aM: 2, aA: 0, eM: 62, eA: 0, eO: 0, yc: 0, gait: 1 }, marks: { glute: 1, adduct: 1, core: .6 },
    how: 'Oldalra haladsz, a hátsó láb egyszer elöl, egyszer hátul keresztez.', watch: 'A csípő fordul, a kar és a váll ellentétesen, lazán kíséri.' }
};
const drill = (id, own) => new (DRILLS[id].make || Steady)(DRILLS[id], own);
Object.assign(Run, { DRILLS, drill, Steady, Sideways });
})();

Motion.join("run", {"run":{"glute":0.6,"ham":0.6,"shin":0.6,"abs":0.6,"obl":0.6,"quad":1,"calf":1},"run/treadmill":{"glute":0.6,"ham":0.6,"shin":0.6,"abs":0.6,"obl":0.6,"quad":1,"calf":1},"walk":{"quad":0.6,"ham":0.6,"calf":1,"glute":1},"walk/treadmill":{"quad":0.6,"ham":0.6,"calf":1,"glute":1},"hike":{"ham":0.6,"abs":0.6,"obl":0.6,"quad":1,"glute":1,"calf":1},"strides":{"glute":0.6,"ham":0.6,"quad":1,"calf":1},"hill_repeat":{"ham":0.6,"quad":1,"glute":1,"calf":1},"ankling":{"shin":0.6,"calf":1},"straight_leg_run":{"calf":0.6,"ham":1,"glute":1},"backward_run":{"glute":0.6,"quad":1,"calf":1},"power_skip":{"quad":0.6,"calf":1,"glute":1},"side_shuffle":{"calf":0.6,"quad":0.6,"glute":1,"add":1},"carioca":{"abs":0.6,"obl":0.6,"calf":0.6,"glute":1,"add":1}});
