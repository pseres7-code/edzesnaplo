

(() => {
const K = Motion.kit, { add, sub, mul, dot, cross, len, norm, orth, clamp, ss, lerp, lerp3, REST, R, mv, mm, tr, rx, ry, rz, at, ik, trunk, trunkM, hipTo, shOf, onBall, L1, L2, part, mirror, ID } = K, PI = Math.PI, TAU = 2 * PI, X = [1, 0, 0];
const q5 = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * x * (x * (6 * x - 15) + 10); }, both = f => [-1, 1].flatMap(f), mod = (a, n) => ((a % n) + n) % n;
const GRIP = 42, PADM = 8, FRAME = 9, DARK = 10, STEEL = 5, MARK = 17, GREY = 44, CHAIN = 43;   
const put = (type, p, M = ID) => ({ type, M: { R: M, t: p } });
 
const flip = p => [p[0] * -1, p[1], p[2]], other = q => { const [k, a, b, ...o] = q; return k === 'b' ? [k, flip(a), b, o[0], o[1], o[2] || 0, -(o[3] || 0), -(o[4] || 0)] : k === 'c' ? [k, flip(a), flip(b), ...o] : k === 'p' ? [k, a.map(flip), b, ...o] : [k, a.map(([x, r]) => [-x, r]).reverse(), b, flip(o[0]), ...o.slice(1)]; };
const sided = (name, list) => { part(name, list); part(name + '_r', list.map(other)); }, right = g => ({ type: g.type + '_r', M: mirror(g.M) }), pair = g => [g, right(g)];
 
const curve = (pts, r, mat, seg = 14, n = 8) => { const P = [], last = pts.length - 1, a = i => pts[clamp(i, 0, last)]; for (let i = 0; i < last; i++) for (let j = 0; j < n; j++) { const f = j / n, [p0, p1, p2, p3] = [a(i - 1), a(i), a(i + 1), a(i + 2)]; P.push(p1.map((v, x) => .5 * (2 * v + (p2[x] - p0[x]) * f + (2 * p0[x] - 5 * v + 4 * p2[x] - p3[x]) * f * f + (3 * v - p0[x] - 3 * p2[x] + p3[x]) * f ** 3))); } P.push(pts[last]); return ['p', P, r, mat, seg]; };
 
const legLen = deg => Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * Math.cos(deg * R)), HIPX = REST.hip[0];
 
const stand = (tk, x, y, z) => { const c = at(tk.pelvis, [0, REST.hip[1], REST.hip[2]]), d = [x - c[0], y - c[1], z - c[2]]; for (const k in tk) tk[k] = { R: tk[k].R, t: add(tk[k].t, d) }; return tk; };
const twist = (py, pp, cy, cp, hp) => trunkM(mm(ry(py * R), rx(pp * R)), mm(ry(cy * R), rx(cp * R)), rx(hp * R));
 
const meet = (a, ra, b, rb, way) => { const dy = b[1] - a[1], dz = b[2] - a[2], D = Math.hypot(dy, dz), u = (ra * ra - rb * rb + D * D) / (2 * D), h = Math.sqrt(Math.max(0, ra * ra - u * u)) * way; return [a[0], a[1] + (dy * u - dz * h) / D, a[2] + (dz * u + dy * h) / D]; };
 
function hipWave(ankles, z, most, waves, lap, share) { const D = legLen(most), N = 240, top = Array.from({ length: N }, (_, i) => Math.min(...ankles(i / N * lap).map(a => a[1] + Math.sqrt(D * D - (z - a[2]) ** 2 - (a[0] - HIPX) ** 2)))); let c = 0, s = 0;
  top.forEach((y, i) => { c += y * Math.cos(waves * TAU * i / N) * 2 / N; s += y * Math.sin(waves * TAU * i / N) * 2 / N; }); c *= share; s *= share; const base = Math.min(...top.map((y, i) => y - c * Math.cos(waves * TAU * i / N) - s * Math.sin(waves * TAU * i / N))); return p => base + c * Math.cos(waves * TAU * p / lap) + s * Math.sin(waves * TAU * p / lap); }
const M = {}, finish = (p, gear, more) => { const s = Motion.solve(p); s.gear = gear; const r = { ...p, ...p.right }; return Object.assign(s, { open: [s.joints.palm || 0, s.right.palm || 0], toe: [p.foot.toe || 0, r.foot.toe || 0], ...more }); }, { puff } = Motion;



{
const HIP_Y = .455, SEAT = .360, RAIL = .285, TILT = 42, BALL = [.128, .246, .245], AX = [0, .455, 1.03], CAGE = .27, HAND_Y = .762, GX = .178, OUT = [0, .744, .735], YAW = 5;
const footAt = lift => { const f = -TILT + lift; return { at: onBall(BALL, f, YAW), pitch: f, yaw: YAW, toe: -lift }; };
const zAt = (an, y, deg) => { const D = legLen(deg); return an[2] - Math.sqrt(D * D - (an[1] - y) ** 2 - (an[0] - HIPX) ** 2); };
const POLE = [.10, 1, .30], Z1 = zAt(footAt(0).at, HIP_Y, 170);   
 
const Z0 = (() => { const an = footAt(15).at; let a = -.10, b = -.70; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, kn = ik([HIPX, HIP_Y, m], an, L1, L2, POLE).mid; if (kn[2] > an[2] - .002) a = m; else b = m; } return (a + b) / 2; })();
 
const order = p => { if (p < 1) return [(q5(-.10, .80, p) - q5(-.10, .80, 0)) / (1 - q5(-.10, .80, 0)), q5(.18, .88, p), q5(.50, 1.0, p)]; const v = p - 1; return [1 - q5(.32, 1.02, v) / q5(.32, 1.02, 1), 1 - q5(.08, .48, v), 1 - q5(-.02, .32, v)]; };
const upper = (l, b, a) => { const z = lerp(Z0, Z1, l), tk = hipTo(trunk(lerp(4, -20, b) * R, lerp(29, -25, b) * R, lerp(9, -10, b) * R), HIP_Y, z), cl = [lerp(1, -3, a), lerp(15, -13, a)], s = shOf(tk, cl), far = s[2] + Math.sqrt(.629 ** 2 - (HAND_Y - s[1]) ** 2 - (GX - s[0]) ** 2), rib = at(tk.chest, [0, 1.215, .118])[2] + .034;
  return { tk, cl, z, hand: [GX, HAND_Y, lerp(far, rib, a)], rib, far }; };
const handle = p => upper(...order(p)).hand;
 
const LINK = .0127, PIECES = [64, 32, 16, 8, 4, 2], GAP = .046; for (const n of PIECES) part('rw_chain' + n, [['p', [[0, 0, 0], [0, 0, n * LINK]], [[.0036, .0046]], CHAIN, 10]]);
const chainGear = h => { const from = [0, h[1], h[2] + GAP], d = sub(OUT, from), L = len(d), u = mul(d, 1 / L), M0 = [X, cross(u, X), u], o = []; let left = Math.ceil((L + .012) / LINK / 2) * 2, w = 0; for (const n of PIECES) while (left >= n) { o.push(put('rw_chain' + n, add(from, mul(u, w * LINK)), M0)); w += n; left -= n; } return { gear: o, L, end: w * LINK, u, from }; };
 
const HUB = .085, times = rate => { const T = 60 / rate, d = lerp(.95, .70, (rate - 16) / 20); return [d, T - d]; }, fans = {};
const AIR = n => .0092 + .0017 * n  , fan = (rate, open = 4) => fans[(rate = Math.round(rate)) + '/' + open] || (fans[rate + '/' + open] = (() => { const N = 160, [d, r] = times(rate), pull = Array.from({ length: N + 1 }, (_, i) => Math.max(0, (handle(Math.max(0, (i - .5) / N))[2] - handle((i + .5) / N)[2]) / (d / N) / HUB)), w = []; let v = 12; for (let lap = 0; lap < 8; lap++) for (let i = 0; i < 2 * N; i++) { const dt = (i < N ? d : r) / N; v = Math.max(v - AIR(open) * v * v * dt, i < N ? pull[i] : 0); w[i] = v; } return p => w[Math.floor(mod(p, 2) * N)]; })());

{ const p = [], F = .046;
  
  p.push(['b', [0, RAIL - .040, -.36], [.052, .066, 1.52], FRAME, .008], ['b', [0, RAIL - .004, -.36], [.040, .008, 1.50], STEEL, .002], ['b', [0, RAIL - .036, -1.125], [.062, .082, .024], DARK, .006], ['b', [0, .135, -1.02], [.050, .235, .060], FRAME, .008], ['b', [0, .030, -1.02], [.38, .040, .060], FRAME, .008]);
  for (const s of [-1, 1]) p.push(['b', [s * .17, .010, -1.02], [.050, .020, .070], DARK, .005], ['b', [s * .27, .012, 1.22], [.055, .024, .075], DARK, .005]);
  p.push(['p', [[0, RAIL - .045, .36], [0, RAIL - .055, .50], [0, .180, .74], [0, .115, 1.00], [0, .055, 1.22]], [[.030, .036]], FRAME, 16], ['b', [0, .045, 1.22], [.60, .046, .062], FRAME, .008]);
  for (const s of [-1, 1]) p.push(['p', [[s * .026, .10, 1.06], [s * .100, .17, 1.05], [s * .112, .30, 1.035], [s * .112, AX[1] + .02, 1.03]], [[.011, .022]], FRAME, 12]);
  
  const y = BALL[1], z = BALL[2]; p.push(['c', [-.19, y - .040, z + .012], [.19, y - .040, z + .012], .011, STEEL], ['b', [0, y - .045, z + .012], [.070, .075, .055], DARK, .008], ['c', [-.19, y - .118, z - .066], [.19, y - .118, z - .066], .010, STEEL], ['b', [0, y - .095, z - .066], [.066, .100, .040], DARK, .008]);
  
  p.push(curve([[.034, .66, 1.10], [.060, .81, 1.11], [.050, .97, 1.02], [.012, 1.045, .90]], .013, FRAME), ['b', [0, 1.075, .868], [.205, .150, .034], DARK, .012, 12], ['b', [0, 1.080, .848], [.165, .105, .006], GREY, .002, 12]);
  part('rw_frame', p); }
 
{ const p = Motion.FLYWHEEL.cage(CAGE, AX, -1);
  p.push(['p', [add(AX, [0, .235, -.09]), [0, .736, .84], [0, .746, OUT[2] + .030], [0, .746, OUT[2] + .004]], [[.046, .052], [.036, .044], [.030, .036], [.026, .032]], DARK, 20], ['p', [[0, .746, OUT[2] + .006], [0, .746, OUT[2] - .002]], [[.018, .022]], 42, 16], ['c', [-.022, OUT[1] - .020, OUT[2] + .002], [.022, OUT[1] - .020, OUT[2] + .002], .011, STEEL]);
  part('rw_cage', p); }
part('rw_fan', Motion.FLYWHEEL.wheel(CAGE)); part('rw_damper', Motion.FLYWHEEL.lever(CAGE, -1));
{ 
  const y = SEAT - HIP_Y, z = -.012, W = [[-.125, .110, .014], [-.112, .138, .022], [-.05, .150, .026], [.03, .146, .025], [.085, .110, .022], [.112, .070, .014]]; const p = [['p', W.map(([d, w, h]) => [0, y - .026 + (d < -.06 ? .004 : 0), z + d]), W.map(([, w, h]) => [w, h]), PADM, 30], ['b', [0, y - .052, z], [.115, .014, .20], GREY, .004]];
  for (const s of [-1, 1]) { p.push(['b', [s * .043, y - .085, z], [.008, .075, .19], GREY, .003]); for (const d of [-.065, .065]) p.push(['c', [s * .012, RAIL - HIP_Y + .0125, z + d], [s * .038, RAIL - HIP_Y + .0125, z + d], .0125, 42]); p.push(['c', [s * .028, RAIL - HIP_Y - .050, z], [s * .040, RAIL - HIP_Y - .050, z], .012, 42]); } part('rw_seat', p); }
{ 
  const p = [['b', [0, -.012, -.050], [.120, .022, .310], DARK, .006], ['b', [0, .026, -.207], [.090, .072, .012], DARK, .005]]; for (let i = 0; i < 5; i++) p.push(['b', [0, -.001, -.15 + i * .045], [.095, .003, .010], 42, .001]);
  const arc = [[-.066, -.010], [-.062, .030], [-.046, .062], [-.020, .078], [.010, .080], [.036, .068], [.054, .040], [.064, -.010]]; arc.slice(1).forEach((b, i) => { const a = arc[i], d = Math.atan2(b[1] - a[1], b[0] - a[0]) / R; p.push(['b', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -.030], [Math.hypot(b[0] - a[0], b[1] - a[1]) + .004, .0045, .030], GREY, .001, 0, 0, d]); });
  p.push(['b', [.052, .053, -.030], [.007, .030, .038], STEEL, .002, 0, 0, 28]); sided('rw_plate', p); }
{ 
  part('rw_handle', [...both(s => [['p', [[s * .030, 0, .004], [s * .090, 0, .002], [s * .245, 0, -.008], [s * .252, 0, -.008]], [.0140, .0160, .0160, .0120], 42, 16], ['c', [s * .108, 0, .0006], [s * .243, 0, -.0078], .0162, GRIP]]), ['b', [0, 0, .006], [.074, .030, .034], DARK, .006], ['b', [0, 0, .032], [.018, .016, .032], STEEL, .003]]); }
const D = M.row = { ex: 'm_row', name: 'Evezőgép', lap: 2, start: 24, min: 16, max: 36, unit: 'csapás/perc', label: 'Csapásszám',
  step: (p, dt, rate) => { const t = times(rate); p = mod(p, 2); while (dt > 0) { const i = p < 1 ? 0 : 1, left = (i + 1 - p) * t[i]; if (dt < left) return p + dt / t[i]; dt -= left; p = i ? 0 : 1; } return p; },
  turn: (p, rate, damper) => fan(rate, damper)(p), times,
  pose(p, o = {}) { p = mod(p, 2); const [l, b, a] = order(p), U = upper(l, b, a), lift = 15 * (1 - q5(0, .55, l)), foot = footAt(lift), C = chainGear(U.hand), hand = U.hand;
    const s = finish({ trunk: U.tk, foot, kneePole: POLE, clav: U.cl, grip: hand, thumb: norm([-1, 0, .055]), elbowPole: lerp3([.62, -1, -.10], [.62, -.42, -1], ss(0, .6, a)) },
      [put('rw_frame', [0, 0, 0]), put('rw_cage', [0, 0, 0]), put('rw_fan', AX, rx(-(o.spin || 0))), put('rw_damper', AX, rx(Motion.FLYWHEEL.at(o.damper ?? 4) * R)), put('rw_seat', [0, HIP_Y, U.z]), ...pair(put('rw_plate', BALL, mm(ry(YAW * R), rx(-TILT * R)))), put('rw_handle', [0, hand[1], hand[2]]), ...C.gear], { breath: p < 1 ? 1 - ss(0, 1, p) : ss(1, 2, p) });
    const seat = at({ R: ID, t: [0, HIP_Y, U.z] }, [0, 0, 0]), hips = mul(add(s.joints.hip, [-s.right.hip[0], s.right.hip[1], s.right.hip[2]]), .5);
    s.probe = { hand: [s.joints, s.right].map(j => len(sub(j.grip, hand))), foot: [s.joints, s.right].map(j => len(sub(add(j.ankle, mv(mm(ry(YAW * R), rx(foot.pitch * R)), [0, -.09, .095])), BALL))), seat: len(sub(hips, seat)), links: { 'Fogantyú és lánc kapcsolata': len(sub(C.from, [0, hand[1], hand[2]])), 'Ülés magassága a sín fölött': at({ R: ID, t: [0, hips[1], hips[2]] }, [0, SEAT - HIP_Y, 0])[1] - RAIL }, chain: { length: C.L, covered: C.end - C.L, level: hand[1], slope: Math.asin(C.u[1]) / R }, order: [l, b, a], handZ: hand[2], seatZ: U.z, fixed: { 'Fogantyú magassága': hand[1], 'Ülés magassága': HIP_Y } }; return s; } };
D.HANDLE = handle; D.order = order; D.data = { Z0, Z1, HAND_Y, OUT, SEAT, BALL };
Motion.EX.m_row = { name: 'Evezőgép', floor: 1, load: { quad: 1, glute: 1, ham: .6, lat: .8, midback: .8, erector: .6, biceps: .5, dback: .5 }, cam: { yaw: -68, pitch: 9, c: [0, .66, .08], h: 1.72, w: 2.74 }, kg: { how: '', bar: 0, start: 0 } };
}


{
const C = [0, .365, -.80], CR = .235, ARM = 1.20, ROLL = .034, SLOPE = 8, RAIL0 = [0, .262, .42], PX = .135, PED = .765, TOP = .060, BALLZ = .055, PV = [.262, 1.00, .540], LOW = .63, LINK = .210, HOLD = [0, .400, -.242], HX = -.022;
const u = [0, Math.sin(SLOPE * R), Math.cos(SLOPE * R)], nn = [0, Math.cos(SLOPE * R), -Math.sin(SLOPE * R)], line = add(RAIL0, mul(nn, ROLL));
const link = a => { const pin = [PX, C[1] + CR * Math.cos(a), C[2] + CR * Math.sin(a)], w = [0, pin[1] - line[1], pin[2] - line[2]], b = dot(w, u), t = b + Math.sqrt(b * b - dot(w, w) + ARM * ARM), F = [PX, line[1] + u[1] * t, line[2] + u[2] * t], tilt = Math.atan2(pin[1] - F[1], F[2] - pin[2]), A = { R: rx(tilt), t: pin };
  const S = [PV[0], F[1], F[2]], Q = meet(PV, LOW, S, LINK, 1), ang = Math.atan2(PV[2] - Q[2], PV[1] - Q[1]), H = { R: rx(ang), t: PV }, ld = sub(Q, S); return { pin, F, S, Q, tilt, ang, A, H, L: { R: rx(-Math.atan2(ld[1], ld[2])), t: S }, grip: at(H, add(HOLD, [HX, 0, 0])), axis: mv(H.R, norm([0, 1, -.22])) }; };
 
const heel = a => 9 * Math.max(0, Math.cos(a + 1.75)) ** 2, footAt = a => { const k = link(a), h = heel(a), f = k.tilt / R + h; return { at: onBall(at(k.A, [0, TOP, PED + BALLZ]), f, 3), pitch: f, yaw: 3, toe: -h }; };
const HZ = -.020, hipY = hipWave(p => [footAt(p).at, footAt(p + PI).at], HZ, 164, 2, TAU, .7), fwd = a => Math.sin(a);

{ const p = [], RAILC = t => add(add(RAIL0, mul(u, t)), mul(nn, -.014));
  p.push(['b', [0, .058, -.06], [.075, .050, 1.86], FRAME, .010], ['b', [0, .040, -1.05], [.62, .046, .070], FRAME, .010], ['b', [0, .040, .88], [.56, .046, .070], FRAME, .010]); for (const s of [-1, 1]) p.push(['b', [s * .285, .012, -1.05], [.055, .024, .080], DARK, .005], ['b', [s * .255, .012, .88], [.055, .024, .080], DARK, .005]);
  
  for (const s of [-1, 1]) { const rail = d => { const c = add(RAILC(.02), mul(nn, d)); return [s * PX, c[1], c[2]]; }; p.push(['b', rail(0), [.050, .028, .70], GREY, .004, -SLOPE], ['b', rail(-.028), [.040, .034, .66], FRAME, .006, -SLOPE]); }
  for (const t of [-.24, .27]) { const c = RAILC(t); p.push(['b', [0, c[1] - .055, c[2]], [2 * PX + .060, .040, .050], FRAME, .008], ['b', [0, (c[1] - .055 + .06) / 2, c[2]], [.055, c[1] - .115, .050], FRAME, .008]); }
  
  p.push(['p', [[0, .060, .845], [0, .30, .790], [0, .70, .640], [0, 1.00, .540], [0, 1.32, .505], [0, 1.44, .500]], [[.036, .046], [.036, .044], [.033, .040], [.033, .042], [.028, .034], [.026, .030]], FRAME, 20], ['c', [-PV[0] - .030, PV[1], PV[2]], [PV[0] + .030, PV[1], PV[2]], .017, STEEL], ['c', [-.075, PV[1], PV[2]], [.075, PV[1], PV[2]], .032, DARK]);
  p.push(['b', [0, 1.500, .508], [.290, .200, .045], DARK, .016, 24], ['b', [0, 1.507, .481], [.215, .125, .006], GREY, .002, 24]); for (const s of [-1, 1]) p.push(curve([[0, 1.22, .515], [s * .070, 1.228, .490], [s * .095, 1.255, .430], [s * .095, 1.300, .395]], .0125, FRAME), ['c', [s * .095, 1.258, .427], [s * .095, 1.303, .3925], .0155, 42]);
  
  p.push(['l', [[-.056, .0005], [-.056, .245], [-.050, .262], [-.038, .270], [.038, .270], [.050, .262], [.056, .245], [.056, .0005]], DARK, C, 72]); p.push(['b', [0, .100, C[2]], [.120, .070, .42], FRAME, .010]); for (const s of [-1, 1]) p.push(['p', [[s * .056, .085, C[2]], [s * .056, .20, C[2]], [s * .056, C[1], C[2]], [s * .056, C[1] + .045, C[2]]], [[.005, .150], [.005, .095], [.005, .052], [.005, .030]], FRAME, 20]);   
  part('el_frame', p); }
sided('el_crank', [['c', [.050, 0, 0], [.088, 0, 0], .034, STEEL], ['p', [[.074, -.050, 0], [.074, -.040, 0], [.074, .02, 0], [.074, CR - .02, 0], [.074, CR + .020, 0], [.074, CR + .028, 0]], [[.008, .016], [.012, .030], [.012, .032], [.011, .023], [.011, .021], [.007, .012]], GREY, 18], ['c', [.070, CR, 0], [PX + .034, CR, 0], .013, STEEL]]);   
{ const p = [['b', [0, 0, ARM / 2], [.044, .058, ARM + .01], FRAME, .010], ['c', [-.030, 0, 0], [.030, 0, 0], .038, DARK], ['c', [-.026, 0, ARM], [.026, 0, ARM], ROLL, 42], ['c', [0, 0, ARM], [PV[0] - PX + .012, 0, ARM], .011, STEEL], ['c', [.026, 0, ARM], [.036, 0, ARM], .020, DARK]];
  
  p.push(['b', [0, .036, PED], [.040, .022, .20], DARK, .005], ['b', [.006, TOP - .008, PED - .018], [.140, .015, .390], DARK, .006], ['b', [.006, TOP + .008, PED + .172], [.140, .030, .012], DARK, .005]); for (const s of [-1, 1]) p.push(['b', [.006 + s * .066, TOP + .004, PED - .010], [.010, .026, .360], DARK, .004]); for (let i = 0; i < 7; i++) p.push(['b', [.006, TOP - .0008, PED - .16 + i * .048], [.112, .003, .012], 42, .001]); sided('el_arm', p); }
sided('el_lever', [['c', [-.030, 0, 0], [.030, 0, 0], .034, DARK], ['p', [[0, .010, 0], [0, -.15, 0], [0, -LOW + .02, 0], [0, -LOW, 0]], [[.014, .026], [.013, .024], [.012, .019], [.012, .019]], FRAME, 16], ['c', [-.022, -LOW, 0], [.022, -LOW, 0], .022, DARK], curve([[0, 0, 0], [.004, .10, -.004], [-.002, .19, -.075], [HX, .285, -.200], [HX, .325, -.2255], [HX, .48, -.2596]], [.0175, .0165, .0155, .0145, .0140, .0140], FRAME), ['p', [[HX, .312, -.2226], [HX, .322, -.2248], [HX, .488, -.2614], [HX, .495, -.2629]], [.012, .0168, .0168, .012], 42, 16], ['c', [HX, .324, -.2253], [HX, .486, -.2609], .0170, GRIP]]);
sided('el_link', [['c', [-.014, 0, 0], [.014, 0, 0], .021, DARK], ['c', [-.014, 0, LINK], [.014, 0, LINK], .021, DARK], ['b', [0, 0, LINK / 2], [.012, .026, LINK - .02], GREY, .003]]);
const side = a => { const k = link(a); return { foot: footAt(a), kneePole: [.05, .1, 1], clav: [2, 7 * fwd(a + PI)], grip: k.grip, thumb: k.axis, elbowPole: [.42, -1, -.35] }; };
const D = M.ell = { ex: 'm_ell', name: 'Elliptikus gép', lap: TAU, start: 120, min: 40, max: 180, unit: 'lépés/perc', label: 'Lépésszám', step: (p, dt, rate) => mod(p + dt * rate / 60 * PI, TAU * 4), link,
  pose(p, o = {}) { const a = p, b = p + PI, s0 = fwd(a), back = o.back || 0, A = link(a), B = link(b), lean = lerp(6, 3, back), tk = stand(twist(-5 * s0, lean * .7, 5 * s0, lean, 1), .012 * Math.cos(a + 2.4), hipY(p), HZ - .012 * back), lt = side(a), rt = side(b);
    const gear = [put('el_frame', [0, 0, 0])]; [[A, a, 0], [B, b, 1]].forEach(([k, t, r]) => { for (const g of [put('el_crank', C, rx(t)), { type: 'el_arm', M: k.A }, { type: 'el_lever', M: k.H }, { type: 'el_link', M: k.L }]) gear.push(r ? right(g) : g); });
    const s = finish({ trunk: tk, ...lt, right: rt }, gear, { breath: puff(p / TAU / 2) }), js = [[s.joints, A, a], [s.right, B, b]];
    s.probe = { hand: js.map(([j, k]) => len(sub(j.grip, k.grip))), foot: js.map(([j, k, t]) => { const f = footAt(t); return len(sub(add(j.ankle, mv(mm(ry(3 * R), rx(f.pitch * R)), [0, -.09, .095])), at(k.A, [0, TOP, PED + BALLZ]))); }),
      links: Object.fromEntries(js.flatMap(([, k], i) => { const w = i ? 'jobb' : 'bal'; return [['Hajtókar, ' + w, len(sub(k.pin, [PX, C[1], C[2]]))], ['Pedálkar, ' + w, len(sub(k.F, k.pin))], ['Görgő a sínen, ' + w, dot(sub(k.F, [PX, RAIL0[1], RAIL0[2]]), nn)], ['Kézi kar alsó ága, ' + w, len(sub(k.Q, PV))], ['Összekötő rúd, ' + w, len(sub(k.Q, k.S))]]; })), pedal: at(A.A, [0, TOP, PED]), heel: heel(a), angles: [A.ang / R, A.tilt / R] }; return s; } };
Motion.EX.m_ell = { name: 'Elliptikus gép', floor: 1, load: { quad: 1, glute: 1, ham: .6, calf: .6, lat: .4, triceps: .4 }, cam: { yaw: -58, pitch: 8, c: [0, .98, -.08], h: 2.46, w: 2.44 }, kg: { how: '', bar: 0, start: 0 } };
}


{
const TD = .275, TH = .20, PITCH = Math.hypot(TD, TH), BETA = Math.atan2(TH, TD), NS = 11, WR = .19, NOSE = TD * TH / PITCH, DS = .16, SX = .118, LAND = .885, RAILX = .335;
const uz = Math.cos(BETA), uy = Math.sin(BETA), nz = -uy, ny = uz;   
const BOT = [.285, 0], tan0 = [BOT[0] + WR * ny, BOT[1] + WR * nz];   
let RUN = 1.1, TOPW;
 
const way = s => { const T = 2 * RUN + TAU * WR; s = mod(s, T); if (s < RUN) return [tan0[0] + uy * (RUN - s), tan0[1] + uz * (RUN - s)]; s -= RUN; if (s < PI * WR) { const a = s / WR, c = Math.cos(a), q = Math.sin(a); return [BOT[0] + WR * (ny * c - uy * q), BOT[1] + WR * (nz * c - uz * q)]; } s -= PI * WR; const lo = [BOT[0] - WR * ny, BOT[1] - WR * nz]; if (s < RUN) return [lo[0] + uy * s, lo[1] + uz * s]; s -= RUN; const a = s / WR, c = Math.cos(a), q = Math.sin(a); return [BOT[0] + uy * RUN + WR * (-ny * c + uy * q), BOT[1] + uz * RUN + WR * (-nz * c + uz * q)]; };
 
const joints = s0 => { const o = [s0]; for (let i = 0; i < NS; i++) { const a = way(o[i]); let lo = PITCH, hi = PITCH * 1.75; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2, b = way(o[i] + m); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < PITCH) lo = m; else hi = m; } o.push(o[i] + (lo + hi) / 2); } return o; };
const slack = () => { let q = 0; for (let i = 0; i < 24; i++) { const s0 = i / 24 * PITCH; q += joints(s0)[NS] - s0 - (2 * RUN + TAU * WR); } return q / 24; };
{ let a = .5, b = 1.8; for (let i = 0; i < 40; i++) { RUN = (a + b) / 2; if (slack() > 0) a = RUN; else b = RUN; } TOPW = [BOT[0] + uy * RUN, BOT[1] + uz * RUN]; }
 
const J0 = [LAND, tan0[1] + (LAND - tan0[0]) / TH * TD], S_LAND = RUN - (LAND - tan0[0]) / uy, BALLZ = J0[1] - .015 - .098, HZ = J0[1] - TD * .985 - .065;
const footStep = t => { 
  const top = 48, t0 = .45, t1 = 1.20, lift = t < .3 ? 5 * (1 - ss(0, .16, t)) : t < t1 ? top * ss(t0, t1, t) : lerp(top, 5, ss(t1, 1.96, t));   
  if (t < 1 + DS) return [0, 0, lift, -lift];
  const q = (t - 1 - DS) / (1 - DS), y = 2 * TH * ss(0, .84, q) + .072 * Math.sin(PI * q) ** 2, z = 2 * TD * q5(.27, 1, q) - .049 * Math.sin(PI * clamp(q / .5, 0, 1)) ** 2; return [y, z, lift, lerp(-top * ss(t0, t1, 1 + DS), -5, ss(0, .91, q))]; };
const footAt = t => { t = mod(t, 2); const [y, z, f, toe] = footStep(t), ball = [SX, LAND + y - t * TH, BALLZ + z - t * TD]; return { at: onBall(ball, f, 6), pitch: f, yaw: 6, toe, ball }; };
const hipY = hipWave(p => [0, 1].map(k => mod(p - k, 2)).filter(t => t < 1 + DS + .22).map(t => footAt(t).at), HZ, 160, 2, 2, .45), RAILY = 1.50;
const Z0 = -.46;   

{ const p = [['b', [0, TH - .011, TD / 2 + .004], [.50, .022, TD + .012], DARK, .006], ['b', [0, TH / 2 - .008, .009], [.50, TH - .012, .014], GREY, .004], ['b', [0, TH - .010, .006], [.502, .024, .022], MARK, .006]]; for (let i = 0; i < 5; i++) p.push(['b', [0, TH + .0006, .055 + i * .043], [.46, .003, .014], 42, .001]);
  for (const s of [-1, 1]) p.push(['c', [s * .236, 0, 0], [s * .262, 0, 0], .018, STEEL], ['p', [[s * .244, .004, .004], [s * .244, TH * .55, TD * .30], [s * .244, TH - .022, .030]], [.006, .010], GREY, 8], ['p', [[s * .244, .002, .004], [s * .244, TH * .5, TD * .5], [s * .244, TH - .018, TD - .008]], [.006, .012], GREY, 8]); part('sc_step', p); }
{ const p = [], c = q => [0, q[0], q[1] + Z0], end = -.330, L0 = (LAND - .02 - tan0[0]) / uy, side = (n, a, b, x, w, m, bev) => { const L = b - a, mid = [tan0[0] + uy * (a + b) / 2 - ny * n[0] - ny * (n[1] - n[0]) / 2, tan0[1] + uz * (a + b) / 2 - nz * n[0] - nz * (n[1] - n[0]) / 2]; return ['b', [x, mid[0], mid[1] + Z0], [w, n[1] - n[0], L], m, bev, -BETA / R]; };
  for (const s of [-1, 1]) { const x = s * .295;
    p.push(side([-.022, .215], end, RUN + .02, x, .046, FRAME, .012));   
    const zA = tan0[1] + uz * end + .10; const n = 7, zB = TOPW[1] + .30; for (let i = 0; i < n; i++) { const a = lerp(zA, zB, i / n), b = lerp(zA, zB, (i + 1) / n), y = Math.min(tan0[0] + (a - tan0[1]) * TH / TD - .05, TOPW[0]); p.push(['b', [x, (y + .035) / 2, (a + b) / 2 + Z0], [.036, Math.max(.05, y - .035), b - a + .004], GREY, .001]); }
    p.push(['b', [x, .020, (zA + zB) / 2 + Z0], [.060, .040, zB - zA + .10], DARK, .008]); }
  
  p.push(['l', [[-.322, .0005], [-.322, .352], [-.312, .362], [.312, .362], [.322, .352], [.322, .0005]], FRAME, c(TOPW), 72], ['b', [0, TOPW[0] / 2 + .02, TOPW[1] + .205 + Z0], [.640, TOPW[0], .21], GREY, .014], ['b', [0, .020, TOPW[1] + .205 + Z0], [.66, .040, .24], DARK, .008]);
  for (let i = 0; i < 9; i++) { const a = (46 + i * 7.5) * R; p.push(['b', c([TOPW[0] + .3595 * Math.cos(a), TOPW[1] - .3595 * Math.sin(a)]), [.540, .009, .0482], i ? 42 : STEEL, .001, -a / R]); }   
  const zc = TOPW[1] + .12 + Z0; p.push(['p', [[0, TOPW[0] + .20, zc + .01], [0, TOPW[0] + .42, zc + .02], [0, TOPW[0] + .66, zc - .01], [0, TOPW[0] + .80, zc - .05]], [[.10, .050], [.085, .042], [.075, .036], [.070, .030]], FRAME, 22], ['b', [0, TOPW[0] + .885, zc - .085], [.40, .26, .050], DARK, .018, 20], ['b', [0, TOPW[0] + .895, zc - .1155], [.30, .165, .006], GREY, .002, 20]);
  
  p.push(['b', [0, .100, -.485 + Z0 + .02], [.62, .200, .235], FRAME, .012], ['b', [0, .206, -.485 + Z0 + .02], [.56, .012, .200], DARK, .003]);
  
  const h = RAILY, y0 = tan0[0] + .015, zf = zc - .03; for (const s of [-1, 1]) { const x = s * RAILX; p.push(curve([[s * .06, TOPW[0] + .60, zf + .03], [s * .20, TOPW[0] + .60, zf - .01], [x, h + .045, zf - .13], [x, h + .010, zf - .30], [x, h, HZ + .24 + Z0], [x, h, HZ + .02 + Z0], [x, h - .045, HZ - .12 + Z0], [x, h - .20, HZ - .20 + Z0], [x, h - .46, HZ - .19 + Z0], [x, tan0[0] + (HZ - .13 - tan0[1]) * TH / TD - .06, HZ - .13 + Z0]], .0170, FRAME, 16, 6), ['c', [s * .30, tan0[0] + (HZ - .13 - tan0[1]) * TH / TD - .03, HZ - .13 + Z0], [x + s * .014, tan0[0] + (HZ - .13 - tan0[1]) * TH / TD - .03, HZ - .13 + Z0], .030, DARK]); }
  part('sc_frame', p); }
part('sc_wheel', both(s => [['l', [[s * .262 - .006, .0005], [s * .262 - .006, WR - .02], [s * .262 + .006, WR - .02], [s * .262 + .006, .0005]], GREY, [0, 0, 0], 40]]).concat([['c', [-.27, 0, 0], [.27, 0, 0], .018, STEEL]]));
 
const RAILHOLD = [RAILX, RAILY, HZ + Z0 + .15], handAt = tk => { const cl = [-1, 4], hold = t => ({ clav: cl, ...K.onRail(shOf(t, cl), RAILHOLD, [0, 0, 1], [1, -.2, -.6]) }), T = {}; for (const k in tk) T[k] = mirror(tk[k]); return [hold(tk), hold(T)]; };
const D = M.stair = { ex: 'm_stair', name: 'Lépcsőzőgép', lap: 2, start: 60, min: 20, max: 120, unit: 'lépcsőfok/perc', label: 'Tempó', rise: TH, step: (p, dt, rate) => mod(p + dt * rate / 60, 2 * NS), joints, S_LAND, PITCH, DS, footAt,
  pose(p, o = {}) { const a = footAt(p), b = footAt(p - 1), sh = q => ({ ...q, at: add(q.at, [0, 0, Z0]) }), w = Math.sin(PI * (mod(p, 2) - .12)), tk = stand(twist(-5 * Math.cos(PI * (mod(p, 2) - .05)), 5, 2.4 * Math.cos(PI * mod(p, 2)), 8, 5), .026 * w, hipY(mod(p, 2)), HZ + Z0), [H, HR] = handAt(tk);
    const steps = [], J = joints(mod(S_LAND + (p - Math.floor(p)) * PITCH, PITCH)), pts = J.map(way); for (let i = 0; i < NS; i++) { const u = pts[i], l = pts[i + 1], g = Math.atan2(u[0] - l[0], u[1] - l[1]); steps.push(put('sc_step', [0, l[0], l[1] + Z0], rx(BETA - g))); }
    const s = finish({ trunk: tk, foot: sh(a), kneePole: [.10, .1, 1], ...H, right: { foot: sh(b), ...HR } }, [put('sc_frame', [0, 0, 0]), put('sc_wheel', [0, BOT[0], BOT[1] + Z0], rx(-p * PITCH / WR)), put('sc_wheel', [0, TOPW[0], TOPW[1] + Z0], rx(-p * PITCH / WR)), ...steps], { breath: puff(mod(p, 2 * NS) * 8 / (2 * NS)) });
     
    const under = j => { const f = add(j.ankle, [0, 0, 0]); return f; }, stands = [mod(p, 2), mod(p - 1, 2)].map(t => t <= 1 + DS);
    s.probe = { hand: [s.joints, s.right].map(j => len(sub(j.grip, H.grip))), steps, stands, ball: [a, b].map(f => [f.ball[0], f.ball[1], f.ball[2] + Z0]), sole: [[s.joints, a], [s.right, b]].map(([j, f]) => len(sub(add(j.ankle, mv(mm(ry(6 * R), rx(f.pitch * R)), [0, -.09, .095])), [f.ball[0], f.ball[1], f.ball[2] + Z0]))), links: Object.fromEntries(pts.slice(0, NS).map((q, i) => ['Lépcsőfok ' + (i + 1), Math.hypot(q[0] - pts[i + 1][0], q[1] - pts[i + 1][1])])), gap: Math.hypot(pts[NS][0] - pts[0][0], pts[NS][1] - pts[0][1]) }; return s; } };
D.data = { RUN, TOPW, tan0, J0, HZ, Z0, BALLZ };
Motion.EX.m_stair = { name: 'Lépcsőzőgép', floor: 1, load: { quad: 1, glute: 1, ham: .5, calf: .8 }, cam: { yaw: -112, pitch: 9, c: [0, 1.17, .02], h: 2.86, w: 2.40 }, kg: { how: '', bar: 0, start: 0 } };
}


{
const BB = [0, .330, 0], CR = .170, PX = .130, PV = [0, .560, .380], LOWA = .220, ECC = .052, EX_ = .046, FAN = [0, .620, .735], FR = .285, RATIO = 5.2, HX = .235, GRIPL = [HX, .640, -.130], SEATZ = -.250;
const rodLen = Math.hypot(PV[2] - .010, PV[1] - LOWA - BB[1]);   
const HEEL = [16, 12, 8, 5, 4, 6, 11, 17, 22, 24, 22, 19], heel = a => { const x = mod(a / (PI / 6), 12), i = Math.floor(x), f = x - i, P = j => HEEL[(i + j + 12) % 12]; return .5 * (2 * P(0) + (P(1) - P(-1)) * f + (2 * P(-1) - 5 * P(0) + 4 * P(1) - P(2)) * f * f + (3 * P(0) - P(-1) - 3 * P(1) + P(2)) * f ** 3); };
const spin = a => [PX, BB[1] + CR * Math.cos(a), CR * Math.sin(a)], sole = a => add(spin(a), mv(rx(heel(a) * R), [0, .017, .006])), footAt = a => { const f = heel(a); return { at: onBall(sole(a), f, 3), pitch: f, yaw: 3 }; };
const BENT = 32, HY = (() => { const a = footAt(PI * .97).at, D = legLen(180 - BENT); return a[1] + Math.sqrt(D * D - (SEATZ - a[2]) ** 2 - (a[0] - HIPX) ** 2); })(), SEAT = HY - .083;
const link = a => { const e = [EX_, BB[1] + ECC * Math.cos(a), ECC * Math.sin(a)], Q = meet([EX_, PV[1], PV[2]], LOWA, e, rodLen, -1), ang = Math.atan2(PV[2] - Q[2], PV[1] - Q[1]), H = { R: rx(ang), t: PV }, d = sub(Q, e); return { e, Q, ang, H, rod: { R: rx(-Math.atan2(d[1], d[2])), t: e }, grip: at(H, GRIPL), axis: mv(H.R, X) }; };

{ const p = [], z = SEATZ - .035; for (const [zz, w] of [[-.62, .54], [1.00, .54]]) { p.push(['b', [0, .040, zz], [w, .046, .070], FRAME, .010]); for (const s of [-1, 1]) p.push(['b', [s * (w / 2 - .030), .012, zz], [.055, .024, .085], DARK, .005]); }
  p.push(['p', [[0, .050, -.62], [0, .085, -.50], [0, .110, -.20], [0, .120, .30], [0, .100, .80], [0, .050, 1.00]], [[.030, .034]], FRAME, 16]);
  
  const st = t => [0, lerp(.115, SEAT - .035, t), lerp(-.060, z, t)]; p.push(['p', [st(0), st(.62)], [[.026, .032]], FRAME, 18], ['p', [st(.55), st(.63)], [[.032, .038]], DARK, 18], ['p', [st(.5), st(.97)], [[.018, .022]], STEEL, 16], ['c', [0, st(.59)[1], st(.59)[2] - .030], [0, st(.59)[1], st(.59)[2] - .075], .013, DARK]);
  p.push(['p', [st(.22), [0, BB[1], 0], [0, .43, .20], [0, PV[1], PV[2]], [0, .596, .480]], [[.022, .030], [.024, .036], [.022, .032], [.022, .034], [.020, .028]], FRAME, 18], ['c', [-.034, BB[1], 0], [.034, BB[1], 0], .036, FRAME], ['p', [[0, .118, .20], [0, .30, .06], [0, BB[1], 0]], [[.020, .028]], FRAME, 16], ['c', [-.036, PV[1], PV[2]], [.036, PV[1], PV[2]], .036, FRAME], ['c', [-HX - .014, PV[1], PV[2]], [HX + .014, PV[1], PV[2]], .0135, STEEL]);
  for (const s of [-1, 1]) p.push(['p', [[s * .020, .115, .76], [s * .092, .20, .75], [s * .104, .36, .742], [s * .104, FAN[1] + .03, FAN[2]]], [[.012, .024]], FRAME, 12]);
  
  p.push(['p', [[0, .575, .425], [0, .76, .500], [0, .98, .545], [0, 1.115, .535]], [[.022, .026], [.018, .020], [.016, .018], [.016, .018]], FRAME, 16], ['b', [0, 1.165, .520], [.215, .155, .036], DARK, .012, 16], ['b', [0, 1.171, .4985], [.170, .105, .006], GREY, .002, 16]);
  part('ab_frame', p); }
{ const W = [[-.135, .070, .014], [-.120, .108, .024], [-.05, .124, .030], [.02, .092, .029], [.08, .050, .026], [.125, .034, .021], [.142, .022, .012]]; part('ab_seat', [['p', W.map(([d, , h]) => [0, -h, d]), W.map(([, w, h]) => [w, h]), PADM, 30], ['b', [0, -.058, -.010], [.060, .020, .120], DARK, .005]]); }
{ const r = FR, p = [['l', [[-.080, r - .028], [-.080, r - .004], [-.072, r], [.072, r], [.080, r - .004], [.080, r - .028], [.072, r - .028], [.072, r - .010], [-.072, r - .010], [-.072, r - .028], [-.080, r - .028]], DARK, FAN, 64]]; for (const s of [-1, 1]) { for (const k of [.09, .14, .185, .225]) p.push(['p', Array.from({ length: 29 }, (_, i) => add(FAN, [s * .080, k * Math.cos(i * TAU / 28), k * Math.sin(i * TAU / 28)])), .0022, 45, 6]); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; p.push(['c', add(FAN, [s * .079, .05 * Math.cos(a), .05 * Math.sin(a)]), add(FAN, [s * .079, (r - .02) * Math.cos(a), (r - .02) * Math.sin(a)]), .0022, 45]); }
    p.push(['l', s > 0 ? [[.074, .0005], [.074, .055], [.084, .055], [.110, .034], [.110, .0005]] : [[-.110, .0005], [-.110, .034], [-.084, .055], [-.074, .055], [-.074, .0005]], FRAME, FAN, 32]); }
  
  p.push(['c', [0, .596, .474], [.150, .596, .474], .014, STEEL], ['p', [[.137, .592, .430], [.137, .593, .442], [.137, .596, .474], [.137, FAN[1], FAN[2]], [.137, FAN[1] + .002, FAN[2] + .044], [.137, FAN[1] + .002, FAN[2] + .056]], [[.008, .014], [.013, .034], [.013, .046], [.013, .052], [.013, .034], [.008, .014]], DARK, 20], ['c', [.10, FAN[1], FAN[2]], [.156, FAN[1], FAN[2]], .016, STEEL]);
  part('ab_cage', p); }
{ const p = [['c', [-.080, 0, 0], [.080, 0, 0], .012, STEEL], ['l', [[-.052, .0005], [-.052, .045], [.052, .045], [.052, .0005]], GREY, [0, 0, 0], 32]]; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; p.push(['b', [0, .150 * Math.cos(a), .150 * Math.sin(a)], [.100, .210, .006], i ? STEEL : MARK, .002, a / R, 0, 0], ['c', [-.02, 0, 0], [-.019, 0, 0], .01, STEEL]); } part('ab_fan', p); }
sided('ab_eccentric', [['l', [[EX_ - .008, .0005], [EX_ - .008, .074], [EX_ + .008, .074], [EX_ + .008, .0005]], STEEL, [0, ECC, 0], 40], ['c', [.030, 0, 0], [.074, 0, 0], .015, STEEL]]);
sided('ab_crank', [['p', [[.068, -.028, 0], [.068, -.018, 0], [.068, .02, 0], [.070, CR - .02, 0], [.070, CR + .012, 0], [.070, CR + .020, 0]], [[.006, .014], [.010, .024], [.010, .022], [.008, .015], [.008, .015], [.005, .008]], GREY, 16], ['c', [.066, CR, 0], [PX + .046, CR, 0], .0065, STEEL]]);
sided('ab_pedal', [['b', [0, 0, 0], [.092, .026, .088], DARK, .008], ['b', [0, .014, .030], [.080, .006, .010], 42, .001], ['b', [0, .014, -.030], [.080, .006, .010], 42, .001]]);
sided('ab_rod', [['l', [[-.0065, .075], [-.0065, .092], [.0065, .092], [.0065, .075], [-.0065, .075]], GREY, [0, 0, 0], 48], ['b', [0, 0, (.090 + rodLen) / 2], [.011, .024, rodLen - .100], GREY, .003], ['c', [-.012, 0, rodLen], [.012, 0, rodLen], .018, DARK]]);
sided('ab_lever', [['p', [[EX_ + .020, .020, 0], [EX_ + .020, 0, 0], [EX_ + .020, -LOWA + .02, 0], [EX_ + .020, -LOWA - .012, 0]], [[.006, .014], [.008, .024], [.007, .015], [.005, .012]], FRAME, 14], ['c', [EX_ - .004, -LOWA, 0], [EX_ + .028, -LOWA, 0], .010, STEEL], ['c', [EX_ + .010, 0, 0], [HX + .006, 0, 0], .024, FRAME],
  curve([[HX - .004, -.004, 0], [HX + .008, .16, .012], [HX + .010, .36, .012], [HX + .008, .52, -.020], [HX + .004, .605, -.066], [HX, .640, -.124], [HX, .640, -.126]], [.0180, .0170, .0160, .0155, .0150, .0150, .0150], FRAME), ['c', [HX + .012, .640, -.130], [HX - .125, .640, -.130], .0165, GRIP], ['c', [HX - .125, .640, -.130], [HX - .132, .640, -.130], .019, 42]]);
const side = a => { const k = link(a), g = add(k.grip, [-.052, 0, 0]); return { k, foot: footAt(a), kneePole: [.03, .25, 1], clav: [0, 8 * Math.sin(a + PI)], grip: g, thumb: [-1, 0, 0], elbowPole: [.55, -1, -.35] }; };
const D = M.air = { ex: 'm_air', name: 'Air bike', lap: TAU, start: 60, min: 30, max: 100, unit: 'fordulat/perc', label: 'Pedálfordulat', step: (p, dt, rate) => mod(p + dt * rate / 60 * TAU, TAU * 5), link, HY,
  pose(p, o = {}) { const A = side(p + PI), B = side(p), s0 = Math.sin(p), tk = stand(twist(0, 12, 5 * -s0, 17, 6), 0, HY, SEATZ), gear = [put('ab_frame', [0, 0, 0]), put('ab_seat', [0, SEAT, SEATZ - .028]), put('ab_cage', [0, 0, 0]), put('ab_fan', FAN, rx(p * RATIO))];
    [[A, p + PI], [B, p]].forEach(([q, a], r) => { for (const g of [put('ab_crank', BB, rx(a)), put('ab_eccentric', BB, rx(a)), put('ab_pedal', spin(a), rx(heel(a) * R)), { type: 'ab_rod', M: q.k.rod }, { type: 'ab_lever', M: q.k.H }]) gear.push(r ? right(g) : g); });
    const s = finish({ trunk: tk, ...A, right: B }, gear, { breath: puff(p / TAU / 2.5) }), js = [[s.joints, A, p + PI], [s.right, B, p]], hips = mul(add(s.joints.hip, [-s.right.hip[0], s.right.hip[1], s.right.hip[2]]), .5);
    s.probe = { hand: js.map(([j, q]) => len(sub(j.grip, q.grip))), foot: js.map(([j, , a]) => len(sub(add(j.ankle, mv(mm(ry(3 * R), rx(heel(a) * R)), [0, -.09, .095])), sole(a)))), seat: len(sub(hips, [0, SEAT + .083, SEATZ])), links: Object.fromEntries(js.flatMap(([, { k }, a], i) => { const w = i ? 'jobb' : 'bal'; return [['Hajtókar, ' + w, len(sub(spin(a), [PX, BB[1], 0]))], ['Tolórúd, ' + w, len(sub(k.Q, k.e))], ['Kézi kar alsó ága, ' + w, len(sub(k.Q, [EX_, PV[1], PV[2]]))], ['Kézi kar felső ága, ' + w, len(sub(k.grip, [HX, PV[1], PV[2]]))]]; })), angles: [A.k.ang / R, B.k.ang / R], grips: [A.grip, B.grip] }; return s; } };
Motion.EX.m_air = { name: 'Air bike', floor: 1, load: { quad: 1, glute: 1, ham: .6, calf: .5, dfront: .5, triceps: .5, lat: .5, midback: .5 }, cam: { yaw: -62, pitch: 8, c: [0, .90, .10], h: 2.26, w: 2.24 }, kg: { how: '', bar: 0, start: 0 } };
}
window.Machines = M; M.kit = { put, pair, curve, stand, twist, meet, hipWave, finish, legLen, q5, both, mod, sided, right, HIPX, PI, TAU, X };
})();



(() => {
const K = Motion.kit, { add, sub, mul, dot, cross, len, norm, orth, clamp, ss, REST, R, lerp, lerp3, mv, mm, tr, rx, ry, rz, axis, at, mirror, ik, L1, L2, LEG, trunk, trunkM, shift, hipTo, shOf, clavOf, bis, onBall, part, ID, X, rod } = K, PI = Math.PI, TAU = 2 * PI, both = f => [-1, 1].flatMap(f), frac = x => x - Math.floor(x);
const ITEMS = {};

 
 
function loop(rows) { const n = rows.length, t = rows.map(r => r[0]), m = rows[0].length - 1, h = t.map((v, i) => (i + 1 < n ? t[i + 1] : t[0] + 1) - v), A = t.map(() => new Array(n).fill(0)), B = [];
  for (let i = 0; i < n; i++) { const p = (i + n - 1) % n, q = (i + 1) % n; A[i][p] += h[p]; A[i][i] += 2 * (h[p] + h[i]); A[i][q] += h[i]; B.push(Array.from({ length: m }, (_, k) => 6 * ((rows[q][k + 1] - rows[i][k + 1]) / h[i] - (rows[i][k + 1] - rows[p][k + 1]) / h[p]))); }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; if (!f) continue; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; for (let k = 0; k < m; k++) B[j][k] -= f * B[i][k]; }
  const S = []; for (let i = n - 1; i >= 0; i--) S[i] = B[i].map((v, k) => { for (let j = i + 1; j < n; j++) v -= A[i][j] * S[j][k]; return v / A[i][i]; });
  return x => { x = frac(x - t[0]) + t[0]; let i = n - 1; while (i && t[i] > x) i--; const q = (i + 1) % n, b = (x - t[i]) / h[i], a = 1 - b; return Array.from({ length: m }, (_, k) => a * rows[i][k + 1] + b * rows[q][k + 1] + ((a ** 3 - a) * S[i][k] + (b ** 3 - b) * S[q][k]) * h[i] * h[i] / 6); }; }
const G = (type, t = [0, 0, 0], M = ID) => ({ type, M: { R: M, t } });
 
const held = (type, p, T, up = [0, 1, 0]) => { const u = orth(Math.abs(dot(T, up)) > .95 ? [0, 0, 1] : up, T); return { type, M: { R: [T, u, cross(T, u)], t: p } }; };
 
const hammer = (sh, grip, pole, dev, turn = 0) => { let fist = null, T; for (let i = 0; i < 8; i++) { const aim = fist ? sub(grip, mul(fist, REST.fore - REST.wrist)) : grip, E = ik(sh, aim, REST.upper, fist ? REST.wrist : REST.fore, pole).mid, fd = norm(sub(aim, E)), a = mv(axis(fd, turn * R), orth(X, fd)), T0 = cross(fd, a), c = Math.cos(dev * R), s = Math.sin(dev * R); fist = sub(mul(fd, c), mul(T0, s)); T = add(mul(T0, c), mul(fd, s)); } return { T, fist }; };
 
const within = (sh, p, max = .622, soft = .03) => { const v = sub(p, sh), d = len(v), e = d - (max - soft); return e <= 0 ? p : add(sh, mul(v, (max - soft * Math.exp(-e / soft)) / d)); };
 
const bend = (pts, n = 6) => { const P = [], a = i => pts[clamp(i, 0, pts.length - 1)]; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const f = j / n, [p0, p1, p2, p3] = [a(i - 1), a(i), a(i + 1), a(i + 2)]; P.push(p1.map((v, x) => .5 * (2 * v + (p2[x] - p0[x]) * f + (2 * p0[x] - 5 * v + 4 * p2[x] - p3[x]) * f * f + (3 * v - p0[x] - 3 * p2[x] + p3[x]) * f ** 3))); } return [...P, pts.at(-1)]; };
const flipX = p => [-p[0], p[1], p[2]];
 
const TWIN = new Set(), other = g => ({ ...g, type: TWIN.has(g.type) ? g.type + '_r' : g.type, M: mirror(g.M) }), pair = (name, list) => { TWIN.add(name); part(name, list); part(name + '_r', list.map(q => q[0] === 'b' ? ['b', flipX(q[1]), ...q.slice(2, 6), -(q[6] || 0), -(q[7] || 0)] : q[0] === 'c' ? ['c', flipX(q[1]), flipX(q[2]), ...q.slice(3)] : ['p', q[1].map(flipX), ...q.slice(2)])); };
 
const ball = (b, f, yaw = 0) => ({ at: onBall(b, f, yaw), yaw, pitch: f, toe: -Math.max(0, f) });
 
const done = (p, gear, o = {}) => { const s = Motion.solve(p), r = p.right || {}, foot = K.BONE.foot; return Object.assign(s, { gear, open: [s.joints.palm || 0, s.right.palm || 0], toe: [p.foot.toe || 0, (r.foot || p.foot).toe || 0], hold: o.hold || [p.palm ? null : p.grip, (r.palm ?? p.palm) ? null : r.grip || p.grip], fixed: o.fixed, stand: (o.stand || []).map((S, k) => S && { ...S, ball: at(s.M[foot + k], [REST.ankle[0] * (k ? -1 : 1), 0, REST.ankle[2] + .095]) }) }); };
const flipIf = (p, k) => k ? flipX(p) : p, level = y => ({ R: ID, t: [0, y, 0] });
 
const body = (o, hip) => { const m = q => mm(ry((q[1] || 0) * R), mm(rz((q[2] || 0) * R), rx(q[0] * R))), tk = trunkM(m(o.p), m(o.c), m(o.h)); return shift(tk, sub(hip, at(tk.pelvis, [0, REST.hip[1], REST.hip[2]]))); };

 
const LIVE = {}, liveTube = (rings, seg, mat, r) => { const type = 'c2_rope' + Object.keys(LIVE).length; LIVE[type] = { rings, seg, mat, r }; return line => ({ type, M: { R: ID, t: [0, 0, 0] }, line, rope: LIVE[type], live: type }); };
 
const even = (P, n) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + len(sub(P[i], P[i - 1]))); let j = 1; return Array.from({ length: n }, (_, k) => { const s = L.at(-1) * k / (n - 1); while (j < L.length - 1 && L[j] < s) j++; return lerp3(P[j - 1], P[j], (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1)); }); }, lengthOf = P => P.reduce((s, p, i) => i ? s + len(sub(p, P[i - 1])) : 0, 0);

part('c2_cord', [['c', [0, 0, 0], [0, 1, 0], .0052, 10]]);
pair('c2_grip', [['c', [-.062, 0, 0], [.062, 0, 0], .0165, 11], ['c', [.058, 0, 0], [.078, 0, 0], .0200, 10], ['c', [-.070, 0, 0], [-.058, 0, 0], .0195, 10]]);

 
{ const PU = [.250, 2.135, .60], FL = .030, FR = .255, FAN = [0, 1.80, .775];
  const p = [['b', [0, FL / 2, .16], [.62, FL, 1.22], 10, .008], ['b', [0, FL + .002, .02], [.54, .006, .74], 6, .002], ['b', [0, .055, .84], [.30, .06, .34], 9, .010], ['b', [0, 1.10, .92], [.105, 2.12, .075], 9, .012], ['b', [0, 2.160, .80], [.13, .07, .30], 9, .012], ['b', [0, 2.180, .640], [.62, .055, .085], 9, .012]];
  for (const s of [-1, 1]) p.push(['b', [s * PU[0], 2.140, .600], [.062, .100, .104], 10, .012], ['c', [s * .30, .012, -.40], [s * .30, .012, -.36], .012, 10]);
  
  p.push(['b', [0, 1.415, .855], [.05, .04, .09], 10, .006], ['b', [0, 1.415, .800], [.21, .17, .035], 10, .010, -8], ['b', [0, 1.422, .7805], [.165, .100, .004], 26, .002, -8]);
  part('c2_ski', p);
  
  part('c2_fanbox', Motion.FLYWHEEL.cage(FR, [0, 0, 0])); part('c2_fan', Motion.FLYWHEEL.wheel(FR)); part('c2_damper', Motion.FLYWHEEL.lever(FR));
  
  const KEY = { a: [.225, 1.980, .455, 6, 9, -14, .942, .010, 15, .60, -.40, 1, 24, 6, 34], b: [.235, 1.670, .555, 16, 28, -4, .938, -.030, 8, .9, -.6, .4, 14, 6, 26], c: [.260, 1.190, .500, 24, 38, 4, .915, -.070, 1, 1, -.5, -.3, 3, 4, 14], d: [.300, .850, .220, 34, 52, 16, .880, -.125, 0, 1, .1, -.8, -2, 0, 4], e: [.325, .750, -.175, 38, 58, 22, .865, -.150, 0, .8, .4, -1, -3, -7, -8],
    f: [.310, .815, .120, 30, 45, 14, .888, -.115, 0, .9, .2, -.9, -2, 2, 0], g: [.265, 1.130, .430, 15, 22, 2, .922, -.055, 1, 1, -.3, -.5, 4, 5, 14], h: [.235, 1.600, .450, 6, 10, -8, .940, -.010, 7, .9, -.6, .4, 14, 6, 26] };
   
  const share = rate => clamp((.50 + .0042 * (30 - Math.min(rate, 30)) * 1 + .12 * 30 / Math.max(rate, 30)) * rate / 60, .28, .52);
  const path = rate => { const d = share(rate), q = (k, t) => [t, ...KEY[k]], r = 1 - d; return loop([q('a', 0), q('b', d * .30), q('c', d * .54), q('d', d * .76), q('e', d), q('f', d + r * .28), q('g', d + r * .52), q('h', d + r * .76)]); };
  ITEMS.ski = { name: 'Síergométer', unit: 'húzás/perc', min: 20, max: 60, start: 34, cycles: r => r, step: 1, share,
    say: r => `Egy húzás ${(share(r) * 60 / r).toFixed(1).replace('.', ',')} s, a visszaút ${((1 - share(r)) * 60 / r).toFixed(1).replace('.', ',')} s.`,
    note: 'A húzás a törzzsel indul, a kar a végén nyúlik ki a csípő mögé; a térd csak kicsit hajlik.',
    load: { lat: 1, triceps: 1, abs: 1, glute: .6, quad: .4, pec: .4 }, cam: { yaw: -62, pitch: 6, c: [0, 1.09, .22], h: 2.42, w: 2.02 },
    pose(turn, rate, o = {}) { const [gx, gy, gz0, pp, cc, hh, hy, hz, f, ex, ey, ez, up, fw, dev] = path(rate)(turn), tk = hipTo(trunk(pp * R, cc * R, hh * R), hy + FL, hz), cl = [up, fw], sh = shOf(tk, cl), grip = within(sh, [gx, gy, gz0]), pole = [ex, ey, ez], { T, fist } = hammer(sh, grip, pole, dev), eye = add(grip, mul(T, .076)), top = [PU[0], PU[1] - .045, PU[2]];
      const h = held('c2_grip', grip, T), c = rod('c2_cord', eye, top), foot = ball([.125, FL, .075], f, 5), spin = turn * 60 / rate * 2.6 * TAU;
      return done({ trunk: tk, foot, kneePole: [.14, 0, 1], clav: cl, grip, thumb: T, fist, elbowPole: pole }, [G('c2_ski'), { type: 'c2_fanbox', M: { R: [[0, 0, -1], [0, 1, 0], [1, 0, 0]], t: FAN } }, { type: 'c2_fan', M: { R: mm([[0, 0, -1], [0, 1, 0], [1, 0, 0]], rx(spin)), t: FAN } }, { type: 'c2_damper', M: { R: mm([[0, 0, -1], [0, 1, 0], [1, 0, 0]], rx(Motion.FLYWHEEL.at(o.damper ?? 4) * R)), t: FAN } }, h, other(h), c, other(c)], { stand: [level(FL + .005), level(FL + .005)] }); } }; }
 
{ const PIV = [.135, .330, .640], ARM = .600, GAP = .085, RAIL = [.305, 1.225], ROCK = { z: .400, y: .170, w: .135 };
  const rail = s => ['p', bend([[s * .045, 1.300, .800], [s * .17, 1.325, .790], [s * .285, 1.300, .690], [s * RAIL[0], RAIL[1] + .012, .480], [s * RAIL[0], RAIL[1], .240], [s * RAIL[0], RAIL[1], -.020], [s * .312, 1.080, -.135], [s * .325, .700, -.170], [s * .330, .060, -.215]]), .0170, 9, 14];
  const p = [['b', [0, .040, .120], [.075, .055, 1.36], 9, .010], ['b', [0, .035, .800], [.62, .060, .085], 9, .012], ['b', [0, .035, -.520], [.50, .060, .085], 9, .012], ['b', [0, .030, -.215], [.74, .048, .060], 9, .010], ['b', [0, .72, .805], [.085, 1.36, .070], 9, .012], ['b', [0, .372, .665], [.40, .150, .055], 9, .010], ['b', [0, .372, .735], [.070, .070, .120], 9, .008], rail(-1), rail(1), ['b', [0, 1.480, .800], [.27, .17, .045], 10, .012, -22], ['b', [0, 1.489, .7785], [.205, .100, .004], 26, .002, -22], ['c', [0, ROCK.y, ROCK.z - .035], [0, ROCK.y, ROCK.z + .035], .020, 10], ['b', [0, .105, ROCK.z], [.055, .11, .040], 9, .006]];
  for (const s of [-1, 1]) for (const h of [0, GAP]) p.push(['c', [s * PIV[0] - .040, PIV[1] + h, PIV[2] - .012], [s * PIV[0] + .040, PIV[1] + h, PIV[2] - .012], .019, 10]); for (const [x, z] of [[.28, .800], [-.28, .800], [.22, -.520], [-.22, -.520]]) p.push(['b', [x, .008, z], [.06, .016, .095], 10, .004]);
  part('c2_step', p);
  part('c2_steparm', [['b', [0, 0, -ARM / 2], [.036, .034, ARM + .030], 5, .006]]);   
  pair('c2_pedal', [['b', [0, .040, -.018], [.050, GAP + .070, .032], 9, .006], ['b', [0, GAP + .053, -.060], [.060, .020, .220], 9, .005], ...[0, GAP].map(y => ['c', [-.034, y, 0], [.034, y, 0], .012, 5]), ['b', [0, GAP + .072, -.055], [.150, .020, .340], 10, .008], ['b', [0, GAP + .0845, -.055], [.130, .005, .315], 6, .002], ['b', [0, GAP + .098, .112], [.150, .040, .014], 10, .005], ['b', [.072, GAP + .092, -.020], [.010, .026, .200], 10, .004]]);
  part('c2_rock', [['b', [0, 0, 0], [2 * ROCK.w + .030, .038, .026], 5, .006]]); part('c2_link', [['c', [0, 0, 0], [0, 1, 0], .0085, 10]]);
  const TOPY = GAP + .087, MID = PIV[1] + .010, amp = rate => lerp(.100, .078, ss(90, 140, rate));
  ITEMS.stepper = { name: 'Taposógép', unit: 'lépés/perc', min: 40, max: 140, start: 84, cycles: r => r / 2, step: 1, say: r => `Egy pedál útja kb. ${Math.round(amp(r) * 200)} cm.`,
    note: 'A két pedál össze van kötve: az egyik lemegy, a másik feljön. A törzs egyenes, a kéz lazán fogja a korlátot, nem tartja a testsúlyt.',
    load: { quad: 1, glute: 1, calf: .6, ham: .4 }, cam: { yaw: -58, pitch: 7, c: [0, 1.08, .14], h: 2.58, w: 2.12 },
    pose(turn, rate) { const A = amp(rate), a = turn * TAU, dy = -A * Math.sin(a), th = [dy, -dy].map(d => Math.asin(d / ARM));   
      const ped = th.map(t => [PIV[0], PIV[1] + ARM * Math.sin(t), PIV[2] - .012 - ARM * Math.cos(t)]), foot = ped.map(p => ({ at: [p[0] - .002, p[1] + TOPY + .090, p[2] - .085], yaw: 5 }));
      
      const push = Math.cos(a), sway = .020 * Math.sin(a + .5), low = Math.sin(a), tk = body({ p: [7, 3 * low, -2.6 * low], c: [10, -2.5 * low, 1.0 * low], h: [3, 0, 0] }, [sway, MID - A + TOPY + .912 - .007 * Math.cos(2 * a), -.105]);
      const hand = tm => { const cl = [-1, 6], sh = shOf(tm, cl); return { clav: cl, ...K.onRail(sh, [RAIL[0], RAIL[1], .085], [0, 0, 1], [1, -.2, -.6]) }; }, T2 = {}; for (const k in tk) T2[k] = mirror(tk[k]);
      const gear = [G('c2_step')], ends = [], links = []; [0, 1].forEach(k => { const x = k ? -1 : 1, t = th[k], f = p => [x * p[0], p[1], p[2]]; for (const h of [0, GAP]) gear.push(G('c2_steparm', f([PIV[0], PIV[1] + h, PIV[2] - .012]), rx(t))); const m = G('c2_pedal', ped[k]); gear.push(k ? other(m) : m); const d = PIV[2] - .012 - ROCK.z; ends.push(f([PIV[0], PIV[1] + d * Math.tan(t) * 1, ROCK.z])); });
      const tilt = Math.asin(clamp((ends[0][1] - PIV[1]) / ROCK.w, -1, 1)), rk = [1, -1].map(s => [s * ROCK.w * Math.cos(tilt), ROCK.y + s * ROCK.w * Math.sin(tilt), ROCK.z]); gear.push(G('c2_rock', [0, ROCK.y, ROCK.z], K.rz(tilt)), rod('c2_link', rk[0], ends[0]), rod('c2_link', rk[1], ends[1]));
      return done({ trunk: tk, foot: foot[0], kneePole: [.10, .1, 1], ...hand(tk), right: { foot: foot[1], ...hand(T2) } }, gear, { stand: [0, 1].map(k => ({ R: ID, t: flipIf([0, ped[k][1] + TOPY, ped[k][2]], k) })), fixed: { 'bal kar': len(sub(ped[0], [PIV[0], PIV[1], PIV[2] - .012])), 'jobb kar': len(sub(ped[1], [PIV[0], PIV[1], PIV[2] - .012])), 'bal összekötő': len(sub(rk[0], ends[0])), 'jobb összekötő': len(sub(rk[1], ends[1])), 'pedálmagasságok összege': ped[0][1] + ped[1][1] } }); } }; }
 
{ const g9 = 9.81, ROPE = .0045, LAG = .06, HANDLE = .115, N = 72, line = liveTube(N, 8, 10, ROPE), RX = { free: 1.030, e: .68 };
  pair('c2_ropegrip', [['c', [-.045, 0, 0], [.070, 0, 0], .0140, 11], ['c', [.066, 0, 0], [HANDLE, 0, 0], .0095, 10], ['c', [-.055, 0, 0], [-.041, 0, 0], .0165, 10]]);
   
  const beat = rate => { const C = 60 / rate, air = clamp(C * .46, .15, .225); return { C, air, on: 1 - air / C, h: g9 * air * air / 8 }; };
   
  const shape = (c, a, r, e, ph, lag, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * PI, s = Math.max(0, Math.sin(t)), q = r * s ** e, f = ph - lag * s; return [a * Math.cos(t), c[1] - q * Math.cos(f), c[2] - q * Math.sin(f)]; });
  const LEN = (() => { const P = shape([0, .93, .1], .47, RX.free, RX.e, 0, LAG, 400); return lengthOf(P); })();
  const rope = (c, a, ph) => { const lag = LAG, mid = ph - lag, w = Math.cos(mid), lim = w > .5 ? (c[1] - ROPE - .004) / w : 9, r = lim > RX.free + .10 ? RX.free : (x => RX.free - x * ss(0, 1, 1))(Math.max(0, .5 * (RX.free - lim + Math.sqrt((RX.free - lim) ** 2 + .0001)))), e = bis(v => lengthOf(shape(c, a, r, v, ph, lag, 160)) - LEN, .18, 1.6); return shape(c, a, r, e, ph, lag, 360); };
   
  const foot = (x, B, way) => { const { on, h, C } = B, top = 40, land = 26, y0 = .0; let y = 0, z = 0, f, lift = 0; const T = way ? 2 : 1; x = ((x % T) + T) % T;
    if (x < on) { const k = x / on, d = Math.sin(PI * k); f = lerp(lerp(land, top, ss(.45, 1, k)), 6, d ** .8); } else { const L = T - on, k = (x - on) / L, ta = (x - on) * C; f = lerp(top, land, ss(.3, 1, k)) + (way ? 16 : 6) * Math.sin(PI * k); if (way) { y = .125 * Math.sin(PI * k) ** .85; z = -.075 * Math.sin(PI * k) ** 2; } else y = Math.max(0, h * 4 * k * (1 - k)) + .016 * Math.sin(PI * k) ** 2; lift = 1; }
    return { b: [0, y0 + y, z], f, air: lift }; };
  const leg = f => f.at ? f : f, AT = way => way ? .058 : .075;
  ITEMS.rope = { name: 'Ugrókötél', unit: 'ugrás/perc', min: 100, max: 170, start: 125, cycles: r => r / 2, step: 1, ways: { both: 'Páros láb', turns: 'Váltott láb' }, beat,
    say: r => `Kb. ${Math.round(beat(r).h * 100)} cm magas ugrás; a kötél minden ugrásnál egyszer fordul.`,
    note: 'Alacsony, puha ugrás a talp elején, a sarok alig ér le. A kötelet a csukló forgatja, a könyök a törzs mellett marad.',
    load: { calf: 1, quad: .6, shin: .4, fore: .6, dside: .4 }, cam: { yaw: -40, pitch: 5, c: [0, 1.03, .06], h: 2.42, w: 2.45 },
    pose(turn, rate, o = {}) { const B = beat(rate), x = turn * 2, u = frac(x), w = o.way ? o.way === 'turns' ? 1 : 0 : o.w ?? 0;   
      const side = Math.floor(((x % 2) + 2) % 2), F = [0, 1].map(k => { const a = foot(x, B, 0), b = foot(x + k, B, 1), v = lerp3(a.b, b.b, w), f = lerp(a.f, b.f, w); return { ...ball([lerp(AT(0), AT(1), w), v[1], .085 + v[2]], f, 6), on: v[1] < 1e-6 }; });
      
      const v0 = g9 * B.air / 2, Tc = B.C - B.air, k = u < B.on ? u / B.on : (u - B.on) / (1 - B.on), dy = u < B.on ? -v0 * Tc * k * (1 - k) : B.h * 4 * k * (1 - k), cyc = Math.sin(PI * x), hipY = .962 - w * lerp(.016, .008, ss(100, 125, rate)) + dy, sway = w * .024 * (Math.sin(PI * (x - (B.on - .5) / 2 + .0)));
      const tk = body({ p: [3, 0, -w * 2.4 * cyc], c: [5 + 2 * Math.cos(TAU * (u - B.on / 2)), 0, w * 1.6 * cyc], h: [2, 0, 0] }, [sway, hipY, -.022]);
      const um = B.on + (1 - B.on) / 2, ph = TAU * (u - um) + LAG;   
      const T2 = {}; for (const q in tk) T2[q] = mirror(tk[q]); const lead = ph + .75, d = [0, -Math.cos(lead), -Math.sin(lead)], cy = .60 * dy;
      const hand = tm => { const cl = [-2, 0], sh = shOf(tm, cl), grip = add([.375, .985 + cy, .135], mul(d, .026)), pole = [.20, -.15, -1], fd = norm(sub(grip, ik(sh, grip, REST.upper, REST.fore, pole).mid)), T = orth(norm(add([.78, -.10, .62], mul(d, .22))), fd); return { clav: cl, grip, elbowPole: pole, thumb: T, end: add(grip, mul(T, HANDLE)) }; };
      const l = hand(tk), r = hand(T2), el = l.end, er = flipX(r.end), c = lerp3(el, er, .5), a = (el[0] - er[0]) / 2, P = rope([0, c[1], c[2]], a, ph).map((p, i, A) => { const k = p[0] / a, e = (el[1] - er[1]) / 2, z = (el[2] - er[2]) / 2; return [p[0] + c[0], p[1] + e * k, p[2] + z * k]; }), pts = even(P, N);
      return done({ trunk: tk, foot: F[0], kneePole: [.10, 0, 1], ...l, right: { foot: F[1], ...r } }, [held('c2_ropegrip', l.grip, l.thumb), other(held('c2_ropegrip', r.grip, r.thumb)), line(pts)], { stand: F.map(f => f.on ? level(.004) : null), fixed: { 'kötél': lengthOf(P) }, }); } }; }
 
{ const TILT = 10, Z0 = .235, M0 = rx(TILT * R), up = M0[1], out = mul(M0[2], -1), on = (x, s, n = 0) => add(add([x, 0, Z0], mul(up, s)), mul(out, n)), TOP = 2.330, BAR = 2.010, PED = .360, PX = .125, PN = .135, RW = .034, slab = (x, s, n, size, mat, bev) => ['b', on(x, s, n), size, mat, bev, TILT];
  const amp = rate => lerp(.150, .120, ss(80, 140, rate));
  const p = [slab(0, 1.215, -.035, [.120, 2.40, .060], 9, .010), slab(0, 1.215, -.0035, [.014, 2.20, .004], 10, .001), slab(0, 2.425, -.020, [.130, .030, .100], 10, .008), ['b', [0, .035, .080], [.075, .060, 1.20], 9, .010], ['b', [0, .030, -.480], [.66, .055, .080], 9, .012], ['b', [0, .030, .660], [.66, .055, .080], 9, .012], ['p', [on(0, 1.250, -.050), [0, .045, .650]], [[.026, .030]], 9, 14], slab(0, 2.160, .062, [.160, .115, .030], 10, .008), slab(0, 2.160, .0782, [.125, .075, .003], 26, .001), slab(0, 2.160, .020, [.030, .040, .070], 10, .004)];
  for (const [x, z] of [[.30, -.480], [-.30, -.480], [.30, .660], [-.30, .660]]) p.push(['b', [x, .007, z], [.06, .014, .090], 10, .003]); part('c2_mast', p);
  part('c2_wheel', [['w', RW, 5], ['c', [-.026, 0, 0], [.022, 0, 0], .008, 10]]);
   
  pair('c2_carrier', [['b', [RW, (BAR + PED) / 2, -.014], [.022, BAR - PED + .18, .018], 5, .004], ...[PED + .02, 1.10, BAR].map(y => ['b', [RW, y, -.013], [.036, .085, .022], 10, .005]), ['b', [.105, BAR, -.030], [.160, .034, .022], 5, .006], ['b', [.170, BAR, -.042], [.018, .042, .046], 10, .004], ['c', [.170, BAR, -.050], [.300, BAR, -.050], .0160, 11], ['c', [.297, BAR, -.050], [.306, BAR, -.050], .0205, 10], ['b', [-.050, PED - .055, -.044], [.200, .034, .020], 5, .005], ['b', [RW, PED - .040, -.030], [.026, .064, .030], 10, .005]]);
  part('c2_tread', [['b', [0, -.008, 0], [.128, .022, .190], 10, .006], ['b', [0, .0035, 0], [.112, .004, .170], 6, .0015], ['b', [0, .018, .100], [.128, .050, .014], 10, .005], ['b', [0, -.046, .076], [.034, .080, .030], 10, .005]]); part('c2_run', [['c', [0, 0, 0], [0, 1, 0], .0058, 10]]);
  ITEMS.climber = { name: 'Mászógép', unit: 'lépés/perc', min: 40, max: 140, start: 76, cycles: r => r / 2, step: 1, say: r => `Egy lépés kb. ${Math.round(amp(r) * 200)} cm, percenként kb. ${Math.round(amp(r) * 2 * r)} m.`,
    note: 'A bal kar a jobb lábbal emelkedik, a jobb kar a ballal. A láb tol, a kar húz, a törzs közel marad a géphez.',
    load: { quad: 1, glute: 1, lat: 1, calf: .6, dfront: .6, biceps: .4 }, cam: { yaw: -118, pitch: 6, c: [0, 1.19, .16], h: 2.72, w: 2.05 },
    pose(turn, rate) { const A = amp(rate), a = turn * TAU, w = Math.sin(a) + .05 * Math.sin(3 * a), d = [A * w, -A * w];   
      const grip = [0, 1].map(k => on(.236, BAR + d[k], .050)), ped = [0, 1].map(k => on(PX, PED + d[1 - k], PN)), foot = ped.map(p => ({ at: [p[0] + .002, p[1] + .0955, p[2] - .078], yaw: 3 }));
      const tk = body({ p: [10, 3 * w, -3 * w], c: [14, -4 * w, 3 * w], h: [-8, 0, 0] }, [-.014 * w, (PED - A) * up[1] + PN * out[1] + .945 + .006 * Math.cos(2 * a), .050]);
      const T2 = {}; for (const k in tk) T2[k] = mirror(tk[k]); const hand = (tm, k) => ({ clav: [lerp(5, 25, (1 + (k ? -w : w)) / 2), 7], grip: grip[k], thumb: [-1, 0, 0], elbowPole: [.50, -1, -.10] });
      const car = { type: 'c2_carrier', M: { R: M0, t: on(0, d[0]) } }, car2 = other({ type: 'c2_carrier', M: { R: M0, t: on(0, d[1]) } }), run = [0, 1].map(k => [flipIf(on(RW, BAR + .085 + d[k], .014), k), flipIf(on(RW, TOP, .014), k)]), turnW = -d[0] / RW, W = [out, up, cross(out, up)];
      return done({ trunk: tk, foot: foot[0], kneePole: [.14, .3, 1], ...hand(tk, 0), right: { foot: foot[1], ...hand(T2, 1) } }, [G('c2_mast'), car, car2, { type: 'c2_wheel', M: { R: mm(W, rx(turnW)), t: on(0, TOP, .014) } }, ...run.map(r => rod('c2_run', ...r)), ...ped.map((p, k) => G('c2_tread', flipIf(p, k)))],
        { stand: ped.map((p, k) => level(0) && ({ R: ID, t: add(flipIf(p, k), [0, .0055, 0]) })), fixed: { 'lánc': len(sub(...run[0])) + len(sub(...run[1])) + PI * RW } }); } }; }
 
{ const RR = .019, N = 120, Z0 = -1.12, AN = [.055, .062, 1.86], LEN = 3.06, lines = [liveTube(N, 10, 10, RR), liveTube(N, 10, 10, RR)];
  part('c2_anchor', [['b', [0, .012, 0], [.34, .024, .30], 9, .006], ['p', bend([[-.125, .02, 0], [-.120, .085, 0], [-.060, .128, 0], [.060, .128, 0], [.120, .085, 0], [.125, .02, 0]]), .0125, 5, 12], ['b', [0, .055, .080], [.05, .075, .04], 9, .006], ...both(s => [['c', [s * .135, .022, .105], [s * .135, .034, .105], .014, 5], ['c', [s * .135, .022, -.105], [s * .135, .034, -.105], .014, 5]])]);
  part('c2_loop', [['p', bend([[AN[0], 0, 0], [AN[0] * .9, 0, .040], [0, 0, .062], [-AN[0] * .9, 0, .040], [-AN[0], 0, 0]]), RR, 10, 12]]);
  pair('c2_ropeend', [['c', [-.105, 0, 0], [.072, 0, 0], .0215, 44], ['c', [-.112, 0, 0], [-.100, 0, 0], .0235, 10]]); for (const e of ['', '_r']) Motion.HANDLES['c2_ropeend' + e] = [[[-.1, 0, 0], [.1, 0, 0]]];
  const amp = rate => lerp(.185, .130, ss(120, 220, rate)), wave = rate => lerp(1.75, 1.20, ss(60, 200, rate));   
  const beat = a => Math.sin(a + .22 * Math.sin(a + .5));   
  const soft = (y, m = RR + .003, k = .050) => m - .008 + (y - m + Math.sqrt((y - m) ** 2 + k * k)) / 2;   
   
  const curve = (H, T, a, A, lam, q, n) => { const D = AN[2] - H[2], y0 = AMID + A * beat(a), line = u => { const z = u * D, W = A * (1 - u) ** 1.2 * (1 + q * u * 4.2 * (1 - u) ** .6), base = (AMID - .10) * (1 - u) ** 2.7 + .10 * (1 - u) + AN[1] * u; return base + W * beat(a - TAU * z / lam); }, sl = (line(.004) - line(0)) / (.004 * D), k = T[1] / Math.max(.25, T[2]) - sl;
    return Array.from({ length: n }, (_, i) => { const u = i / (n - 1), z = u * D, x = lerp(H[0], AN[0], u ** .9), off = (H[1] - line(0)) * Math.exp(-((z / .45) ** 2)) + clamp(k, -1.5, 2.5) * z * Math.exp(-z / .11); return [x, u > .93 ? lerp(soft(line(u) + off), AN[1], ss(.93, 1, u)) : soft(line(u) + off), H[2] + z]; }); }, AMID = .885;
  const ropeOf = (H, T, a, A, lam) => { const q = bis(v => lengthOf(curve(H, T, a, A, lam, v, 150)) - LEN, -.9, 6); const P = curve(H, T, a, A, lam, q, 420); return { P, q }; };
  ITEMS.ropes = { name: 'Rázókötél', unit: 'csapás/perc', min: 60, max: 220, start: 140, cycles: r => r / 2, step: 5, say: r => `Egy kar percenként ${Math.round(r / 2)} hullámot indít.`,
    note: 'Fél guggolás, egyenes hát, a két kar felváltva csap. A hullám a kötélen végigfut a rögzítésig.',
    load: { dfront: 1, dside: .6, lat: .6, abs: 1, fore: .6, quad: .6, glute: .4 }, cam: { yaw: -58, pitch: 9, c: [0, .80, .36], h: 2.26, w: 3.50 },
    pose(turn, rate) { const a = turn * TAU, A = amp(rate), lam = wave(rate), w = beat(a), tk = body({ p: [26, -3 * w, 1.5 * w], c: [36, 5 * w, -1.5 * w], h: [10, 0, 0] }, [.008 * w, .765 + .010 * Math.cos(2 * a + .6), Z0 - .20]);
      const T2 = {}; for (const k in tk) T2[k] = mirror(tk[k]); const gear = [G('c2_anchor', [0, 0, AN[2]]), G('c2_loop', [0, AN[1], AN[2]])], lens = {};
      const hand = (tm, k) => { const ph = a + k * PI, v = beat(ph), cl = [3 + 7 * v, 8 + 3 * v], sh = shOf(tm, cl), grip = [.245, AMID - .015 + A * v, Z0 + .435 + .035 * Math.cos(ph) - .03 * v * v], pole = [.75, -.5, -.9], { T, fist } = hammer(sh, grip, pole, 38), H = add(grip, mul(T, .070)), { P } = ropeOf(H, T, ph, A, lam), end = held('c2_ropeend', grip, T);
        gear.push(k ? other(end) : end, lines[k](even(P, N).map(p => flipIf(p, k)))); lens[k ? 'jobb kötél' : 'bal kötél'] = lengthOf(P); return { clav: cl, grip, thumb: T, fist, elbowPole: pole }; };
      const l = hand(tk, 0), r = hand(T2, 1);
      return done({ trunk: tk, foot: { at: [.215, .09, Z0 - .02], yaw: 14 }, kneePole: [.40, .1, 1], ...l, right: r }, gear, { stand: [level(.005), level(.005)], fixed: lens }); } }; }
 
{ const DISCS = [[20, 1], [20, 1], [20, 1]], FL = .012, HZ = -.505, POST = [.245, .478], step = v => .43 + .11 * v, duty = v => lerp(.64, .54, ss(.5, 2.4, v)), ms = r => r / 3.6, GAP = .5, LONG = 1.58;
  part('c2_track', [['b', [0, FL / 2, 0], [1.10, FL, 2 * LONG], 10, .003]]); part('c2_mark', [['b', [0, FL, 0], [.97, .003, .034], 9, .0008]]); part('c2_mark2', both(s => [['b', [s * .43, FL, 0], [.12, .003, .022], 9, .0008]]));
  { const p = []; for (const s of [-1, 1]) { p.push(['p', bend([[s * .285, FL + .070, .250], [s * .285, FL + .026, .300], [s * .285, FL + .020, .400], [s * .285, FL + .020, 1.180], [s * .285, FL + .026, 1.270], [s * .285, FL + .075, 1.330]], 5), [[.034, .013], [.034, .018]], 5, 14], ['b', [s * .285, FL + .075, .800], [.050, .090, .820], 10, .008], ['c', [s * POST[0], FL + .11, POST[1]], [s * POST[0], 1.190, POST[1]], .0200, 5], ['c', [s * POST[0], .860, POST[1]], [s * POST[0], 1.130, POST[1]], .0222, 11], ['b', [s * .262, FL + .125, POST[1]], [.070, .100, .080], 10, .010], ['p', [[s * POST[0], .620, POST[1]], [s * .270, FL + .120, .920]], .0150, 9, 14]); }
    for (const z of [POST[1], .800, 1.160]) p.push(['b', [0, FL + .110, z], [.60, .045, .070], 9, .008]); p.push(['b', [0, FL + .135, .800], [.50, .014, .420], 10, .004], ['c', [0, FL + .13, .800], [0, .470, .800], .0245, 5], ['c', [-POST[0], .640, POST[1]], [POST[0], .640, POST[1]], .0150, 9]); part('c2_sled', p); }
   
  const foot = (x, v) => { x = frac(x); const D = duty(v), T = 2 * step(v) / v, S = v * D * T, z0 = HZ + .13, z1 = z0 - S; let z, y = 0, f, on = 1; if (x < D) { const k = x / D; z = z0 - S * k; f = 15 - 7 * Math.sin(PI * Math.min(1, k * 1.6)) + 49 * ss(.42, 1, k); }
    else { on = 0; const k = (x - D) / (1 - D), m = -v * (1 - D) * T, h00 = 2 * k ** 3 - 3 * k * k + 1, h10 = k ** 3 - 2 * k * k + k, h01 = 1 - h00, h11 = k ** 3 - k * k; z = h00 * z1 + h10 * m + h01 * z0 + h11 * m; y = .155 * Math.sin(PI * k ** .92) ** 1.6; f = lerp(64, 15, ss(.1, 1, k)) + 14 * Math.sin(PI * k); }
    return { ...ball([.115, FL + y + .008 * ss(20, 55, f), z], f, 4), on, x }; };
  ITEMS.sled = { load0: 60, load1: 140, duty: r => duty(ms(r)), name: 'Tolószán', unit: 'km/h', min: 2, max: 8, start: 4, cycles: r => ms(r) * 60 / (2 * step(ms(r))), step: .5, say: r => `Kb. ${Math.round(ms(r) * 60 / step(ms(r)))} lépés percenként, egy lépés ${Math.round(step(ms(r)) * 100)} cm.`,
    note: 'A hát egyenes, a test a szánnak dől, a kar majdnem nyújtott. A talp eleje tol, valamelyik láb mindig a talajon van.',
    load: { quad: 1, glute: 1, calf: 1, ham: .6, abs: .4, triceps: .4 }, cam: { yaw: -62, pitch: 8, c: [0, .78, .02], h: 2.05, w: 3.36 },
    pose(turn, rate, o = {}) { const heavy = ss(40, 160, (o.discs || DISCS).reduce((s, [k, a]) => s + k * a, 0)), v = ms(rate), D = duty(v), T = 2 * step(v) / v, a = turn * TAU, F = [0, 1].map(k => foot(turn + k * .5, v)), sw = Math.sin(a - PI * D + PI / 2), way = v * T * turn;
      const tk = body({ p: [50 + 5 * heavy, 5 * sw, 2.5 * sw], c: [57 + 6 * heavy, -3 * sw, -1 * sw], h: [18, 0, 0] }, [.018 * sw, FL + .785 - .022 * heavy - .034 * ss(1.1, 2.25, v) + .010 * Math.cos(2 * a - TAU * D), HZ]), T2 = {}; for (const k in tk) T2[k] = mirror(tk[k]);
      const hand = { clav: [2, 8], grip: [POST[0], 1.015, POST[1]], thumb: [0, 1, 0], elbowPole: [.8, -.7, -.1] }, gear = [G('c2_track'), G('c2_sled')], back = way % (2 * GAP);
      for (let i = -4; i <= 4; i++) for (const [t, o] of [['c2_mark', 0], ['c2_mark2', .5]]) { const z = (i + o) * 2 * GAP - back, e = clamp((LONG - .02 - Math.abs(z)) / .017 + .5, 0, 1); if (e > .02) gear.push(G(t, [0, 0, z], [[1, 0, 0], [0, 1, 0], [0, 0, e]])); }
      { let y = FL + .142; for (const [k, a] of o.discs || DISCS) if (a > .01) { const z = Math.min(1, a * 1.6), th = Motion.THICK[k] + .001; gear.push({ type: 'p' + k, M: { R: [[0, z, 0], [z, 0, 0], [0, 0, -z]], t: [0, y + .22 * (1 - a) ** 2, .800] } }); y += th * a; } }   
      return done({ trunk: tk, foot: F[0], kneePole: [.10, .15, 1], ...hand, right: { foot: F[1] } }, gear, { stand: F.map(f => f.on ? { R: ID, t: [0, FL + .004, -way] } : null) }); } }; }
 
for (const id in ITEMS) { const q = ITEMS[id]; Motion.EX['c2_' + id] = { name: q.name, floor: 1, load: q.load, cam: q.cam, kg: { how: '', bar: 0, start: 0 } }; }
const NAMES = { quad: 'Combfeszítő', glute: 'Farizom', ham: 'Combhajlító', calf: 'Vádli', shin: 'Sípcsonti izom', abs: 'Hasizom', lat: 'Széles hátizom', pec: 'Mellizom', dfront: 'Elülső vállizom', dside: 'Oldalsó vállizom', biceps: 'Karhajlító', triceps: 'Karfeszítő', fore: 'Alkar' };
window.Cardio2 = { muscles: id => Object.entries(ITEMS[id].load).sort((a, b) => b[1] - a[1]).map(([k]) => NAMES[k]), ITEMS, LIVE, lengthOf, pose: (id, turn, rate = ITEMS[id].start, o) => Object.assign(ITEMS[id].pose(turn, rate, o), { breath: id === 'ski' ? .5 + .5 * Math.cos(TAU * turn) : Motion.puff(turn / 2) }) };
})();

Motion.join("gym", {"row_erg":{"glute":0.6,"ham":0.6,"biceps":0.6,"abs":0.6,"obl":0.6,"quad":1,"lat":1,"midback":1,"erector":1},"elliptical":{"ham":0.6,"calf":0.6,"quad":1,"glute":1},"stair_climb":{"calf":0.6,"ham":0.6,"quad":1,"glute":1},"air_bike":{"glute":0.6,"dfront":0.6,"dside":0.6,"pec":0.6,"lat":0.6,"midback":0.6,"erector":0.6,"quad":1},"ski_erg":{"abs":0.6,"obl":0.6,"dfront":0.6,"dside":0.6,"glute":0.6,"lat":1,"midback":1,"erector":1,"triceps":1},"jump_rope":{"shin":0.6,"quad":0.6,"fore":0.6,"calf":1},"battle_rope":{"abs":0.6,"obl":0.6,"fore":0.6,"lat":0.6,"midback":0.6,"erector":0.6,"dfront":1,"dside":1},"sled":{"calf":0.6,"abs":0.6,"obl":0.6,"quad":1,"glute":1}});
