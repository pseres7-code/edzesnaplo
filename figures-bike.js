

(() => {
const K = Motion.kit, { add, sub, mul, dot, norm, orth, len, clamp, ss, lerp, lerp3, REST, R, mv, mm, rx, at, ik, trunk, hipTo, shOf, onBall, L1, L2, part, mirror } = K, PI = Math.PI;
 
const RIDER = { height: 1.88 }, k = 1.80 / RIDER.height, B = p => mul(p, k), both = f => [-1, 1].flatMap(f);
const GEO = { bb: [0, .282, 0], stack: .613, reach: .394, head: 71, headTube: .183, seat: 72.5, stay: .439, drop: .072, wheel: .354, offset: .048, crank: .1725, front: 46, back: 17, q: .128 };
const y0 = GEO.bb[1], ax = [0, y0 + GEO.drop, -Math.sqrt(GEO.stay ** 2 - GEO.drop ** 2)], hd = [0, -Math.sin(GEO.head * R), Math.cos(GEO.head * R)], sd = [0, Math.sin(GEO.seat * R), -Math.cos(GEO.seat * R)];
const HT = [0, y0 + GEO.stack, GEO.reach], HB = add(HT, mul(hd, GEO.headTube)), hn = [0, Math.cos(GEO.head * R), Math.sin(GEO.head * R)];   
const tF = (HT[1] + hn[1] * GEO.offset - GEO.wheel) / -hd[1], FA = add(add(HT, mul(hd, tF)), mul(hn, GEO.offset)), seatAt = s => add(GEO.bb, mul(sd, s));
const FR = 40, BZ = 41, RB = 42, IRON = 44, CH = 43, GY = 44, SP = 45, RD = 46;
 
const curve = ([kind, pts, r, ...rest], n = 5) => { const pair = i => { const v = Array.isArray(r) ? r[Math.min(i, r.length - 1)] : r; return Array.isArray(v) ? v : [v, v]; }, P = [], Q = [], last = pts.length - 1, a = i => pts[clamp(i, 0, last)];
  for (let i = 0; i < last; i++) for (let j = 0; j < n; j++) { const f = j / n, [p0, p1, p2, p3] = [a(i - 1), a(i), a(i + 1), a(i + 2)]; P.push(p1.map((v, x) => .5 * (2 * v + (p2[x] - p0[x]) * f + (2 * p0[x] - 5 * v + 4 * p2[x] - p3[x]) * f * f + (3 * v - p0[x] - 3 * p2[x] + p3[x]) * f ** 3))); Q.push(pair(i).map((v, x) => lerp(v, pair(i + 1)[x], f))); }
  return [kind, [...P, pts[last]], [...Q, pair(last)], ...rest]; };
 
{ const p = [], tube = (a, b, r, m = FR, n = 5) => p.push(['p', Array.from({ length: n }, (_, i) => V3(a, b, i / (n - 1))), r, m]), V3 = (a, b, t) => lerp3(a, b, t);
  tube(GEO.bb, add(HB, mul(hd, -.030)), [[.026, .026], [.026, .028], [.026, .029], [.027, .028], [.025, .028]]);
  tube(seatAt(.475), add(HT, mul(hd, .030)), [[.016, .013], [.018, .014], [.020, .015], [.021, .016], [.022, .018]]);
  tube(GEO.bb, seatAt(.545), .0168); tube(add(HT, mul(hd, -.004)), add(HB, mul(hd, .004)), [.0245, .024, .024, .026, .029]);
  p.push(['p', [seatAt(.115), seatAt(.215)], .0175, BZ]);
  p.push(['c', [-.036, y0, 0], [.036, y0, 0], .023, FR]);
  for (const s of [-1, 1]) { p.push(curve(['p', [seatAt(.405), add(seatAt(.375), [s * .022, 0, -.025]), add(lerp3(seatAt(.38), ax, .5), [s * .052, 0, 0]), add(ax, [s * .066, .012, 0])], [[.011, .008], [.009, .0075], .007, .007], FR]));
    p.push(['p', [add(GEO.bb, [s * .030, -.004, -.010]), add(lerp3(GEO.bb, ax, .30), [s * .034, -.004, 0]), add(lerp3(GEO.bb, ax, .7), [s * .062, -.004, 0]), add(ax, [s * .066, 0, 0])], [[.010, .013], [.010, .012], [.008, .010], [.007, .009]], FR]);
    
    const c = add(HB, [s * .040, -.030, .008]), e = add(FA, [s * .058, .010, 0]), q = t => add(lerp3(c, e, t), mul(hn, -.014 * Math.sin(PI * t))); p.push(['p', [add(HB, [s * .012, -.004, .002]), c, q(.25), q(.50), q(.75), q(1)], [[.022, .022], [.015, .023], [.012, .021], [.011, .018], [.010, .015], [.009, .011]], FR], ['p', [q(.52), q(.60), q(.68)], [[.0118, .0187], [.0115, .0181], [.0112, .0172]], BZ]); }
  part('bk_frame', p); }
 
const cageOn = (b, h, t0, n0) => { const u = norm(sub(b, GEO.bb)), n = orth(n0, u); return { u, n, at: add(add(GEO.bb, mul(u, t0)), mul(n, h)) }; }, CAGE_LOW = cageOn(HB, .067, .185, [0, .77, -.64]), CAGE_HIGH = cageOn(seatAt(.5), .058, .150, [0, .77, .64]);
{ const Y = L => L.map(y => [0, y, 0]); part('bk_bottle', [['p', Y([0, .006, .085, .100, .125, .140, .185, .198]), [.032, .0365, .0365, .0335, .0335, .0365, .0365, .031], 10, 22], ['p', Y([.198, .202, .224, .230]), [.030, .032, .031, .022], GY, 22], ['p', Y([.230, .236, .250, .254]), [.014, .016, .015, .009], 10, 18], ['p', Y([.104, .121]), .0372, GY, 22]]); }
 
let LOOSE; const SADDLE = { h: .770, tail: -.362, nose: -.105 }; SADDLE.top = y0 + Math.sqrt(SADDLE.h ** 2 - .240 ** 2);
{ const Y = SADDLE.top, p = [['p', [seatAt(.50), seatAt(SADDLE.h - .055)], .0136, 10], ['c', [0, Y - .048, -.262], [0, Y - .048, -.205], .013, 10]];
  const z = t => lerp(SADDLE.tail, SADDLE.nose, t), W = [[0, .040, .006, .010], [.04, .066, .010, .006], [.16, .073, .013, .000], [.34, .064, .014, .000], [.52, .041, .014, .001], [.70, .027, .014, .001], [.88, .021, .013, .000], [.97, .017, .011, -.003], [1, .009, .006, -.006]];
  p.push(['p', W.map(([t, , h, d]) => [0, Y - h + d, z(t)]), W.map(([, w, h]) => [w, h]), 8, 28]); for (const s of [-1, 1]) p.push(['p', [[s * .022, Y - .030, z(.10)], [s * .022, Y - .043, z(.30)], [s * .022, Y - .043, z(.62)], [s * .010, Y - .026, z(.90)]], .0035, 5, 8]);
   
  
  const bag = [['p', [[0, Y - .070, -.366], [0, Y - .076, -.356], [0, Y - .084, -.300], [0, Y - .088, -.238], [0, Y - .088, -.228]], [[.018, .016], [.031, .030], [.036, .034], [.029, .031], [.016, .018]], 10, 20], ['b', [0, Y - .082, -.300], [.076, .072, .012], GY, .004]], light = [['p', [[0, Y - .024, -.345], [0, Y - .026, -.384]], [[.011, .004], [.009, .004]], 10, 10], ['b', [0, Y - .030, -.396], [.040, .098, .018], 10, .007, 8], ['b', [0, Y - .036, -.4055], [.028, .060, .005], RD, .002, 8]]; p.push(...bag, ...light);
  
  const TT = t => lerp3(seatAt(.475), add(HT, mul(hd, .030)), t), T = (t, h) => add(TT(t), [0, h, 0]); const top = []; top.push(['p', [T(.46, .030), T(.49, .036), T(.66, .046), T(.86, .056), T(.91, .056)], [[.012, .010], [.022, .020], [.026, .030], [.027, .040], [.020, .034]], 10, 20]); for (const s of [-1, 1]) top.push(['p', [T(.52, .046), T(.66, .058), T(.86, .072)].map(([, y, z]) => [s * .0235, y, z]), .0022, GY, 8]); for (const t of [.55, .80]) top.push(['p', [T(t - .012, 0), T(t + .012, 0)], [[.0228, .0190]], 10, 16]); p.push(...top); LOOSE = { bag, light, top, slope: Math.atan2(T(.91, .056)[1] - .040 - T(.49, .036)[1] + .020, T(.91, .056)[2] - T(.49, .036)[2]), at: { bag: [0, Y - .125, -.300], light: [0, Y - .085, -.385], top: T(.68, -.004) } };
  
  for (const c of [CAGE_LOW, CAGE_HIGH]) { const D = (l, h) => add(add(c.at, mul(c.u, l)), mul(c.n, h)); p.push(['p', [D(.012, -.041), D(.150, -.041)], [[.008, .003]], RB, 8], ['p', [D(-.004, -.034), D(-.004, .010)], [[.010, .0022]], RB, 8]); }
  part('bk_top', p); }
 
const CL = [0, 1.000, .495], bar = (x, dy, dz) => [x, CL[1] + dy, CL[2] + dz];
const DROP = [[.205, .002, .012], [.214, .004, .035], [.217, .004, .085], [.222, -.012, .113], [.227, -.048, .125], [.233, -.092, .118], [.239, -.132, .092], [.244, -.166, .048]];
const HOOD = [[.216, .005, .068], [.216, .009, .095], [.215, .014, .130], [.214, .024, .162], [.213, .044, .183], [.213, .062, .191], [.213, .072, .192]];
const EXT = [[.056, .014, -.135], [.056, .026, -.02], [.056, .040, .100], [.055, .062, .160], [.052, .098, .205], [.050, .146, .242]], PAD = [.108, .040, -.095];
{ const p = [['p', [add(HT, mul(hd, .002)), add(HT, mul(hd, -.090))], .0172, 10], ['p', [add(HT, mul(hd, -.070)), lerp3(add(HT, mul(hd, -.070)), CL, .5), CL], [[.019, .022], [.015, .016], [.019, .019]], 10], ['p', [bar(-.19, 0, 0), bar(-.05, 0, 0), bar(-.04, 0, 0), bar(.04, 0, 0), bar(.05, 0, 0), bar(.19, 0, 0)], [.0145, .0145, .0159, .0159, .0145, .0145], RB, 18]];
  for (const s of [-1, 1]) { const q = L => L.map(([x, y, z]) => bar(s * x, y, z)); p.push(curve(['p', q([[.185, 0, 0], ...DROP]), .0155, RB, 18]), curve(['p', q(HOOD), [[.016, .018], [.0175, .021], [.017, .021], [.0165, .019], [.0155, .016], [.013, .013], [.006, .006]], 8, 18]));
    p.push(curve(['p', q([[.215, .008, .166], [.217, -.026, .182], [.221, -.066, .188], [.226, -.100, .202]]), [[.006, .011], [.005, .010], [.0045, .009], [.004, .007]], GY, 12]));
    p.push(curve(['p', q(EXT), .0111, 10, 14]), ['p', q([EXT[4], EXT[5], [.050, .160, .250]]), [.0145, .0145, .009], RB, 14], ['p', q([[.050, .154, .246], [.049, .196, .264]]), [.0035, .0025], GY, 8]);
    p.push(['b', bar(s * .070, .016, 0), [.060, .046, .042], 10, .008], ['b', bar(s * PAD[0], PAD[1] - .022, PAD[2]), [.050, .026, .040], 10, .006], ['p', [bar(s * PAD[0], PAD[1] - .012, PAD[2] - .052), bar(s * PAD[0], PAD[1] - .008, PAD[2] - .046), bar(s * PAD[0], PAD[1], PAD[2] + .046), bar(s * PAD[0], PAD[1], PAD[2] + .052)], [[.028, .006], [.046, .012], [.046, .012], [.030, .006]], 8, 22]); }
  part('bk_bar', p); }
 
{ const W = GEO.wheel, r = .0225, c = W - r, pr = Array.from({ length: 19 }, (_, i) => { const a = PI * (1.16 - 1.32 * i / 18) ; return [-Math.cos(a) * r, c + Math.sin(a) * r]; });
  const p = [['l', pr, RB, [0, 0, 0], 72], ['l', [[-.012, c - .006], [-.0145, c - .016], [-.010, c - .034], [0, c - .038], [.010, c - .034], [.0145, c - .016], [.012, c - .006]], 10, [0, 0, 0], 72], ['c', [-.050, 0, 0], [.050, 0, 0], .011, 10], ['l', [[-.034, .0005], [-.034, .021], [-.027, .021], [-.027, .013], [.027, .013], [.027, .021], [.034, .021], [.034, .0005]], 10, [0, 0, 0], 28]];
  const sp = []; for (let i = 0; i < 24; i++) { const a = i * PI / 12, s = i % 2 ? 1 : -1, d = a + (i % 4 < 2 ? .42 : -.42); sp.push(['c', [s * .030, .020 * Math.cos(d), .020 * Math.sin(d)], [s * .003, (c - .034) * Math.cos(a), (c - .034) * Math.sin(a)], 0.0019, SP]); }
  p.push(['l', [[.040, .063], [.040, .080], [.042, .080], [.042, .063], [.040, .063]], 5, [0, 0, 0], 48]); for (let i = 0; i < 6; i++) { const a = i * PI / 3; p.push(['p', [[.041, .016 * Math.cos(a), .016 * Math.sin(a)], [.041, .066 * Math.cos(a + .35), .066 * Math.sin(a + .35)]], [.003, .0045], 5, 8]); }
  part('bk_wheel', p); part('bk_spokes', sp); part('bk_spin', [['l', [[0, .030], [.0004, c - .034]], 47, [0, 0, 0], 64], ['l', [[-.0004, c - .034], [0, .030]], 47, [0, 0, 0], 64]]); }


const [, ya, za] = ax, FLY = [0, ya - .167, za - .139], FLY_SEEN = .25;   
{ const { cap, smax, net } = Headgear, slab = (a, b, ra, rb, x0, x1, e = .004, h = .0052) => ['m', () => { const c = cap([0, ...a], [0, ...b], ra, rb), xm = (x0 + x1) / 2, w = (x1 - x0) / 2, r = Math.max(ra, rb) + .012; return [{ ...net((x, y, z) => smax(c(0, y, z), Math.abs(x - xm) - w, e), [x0 - .010, Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r], [x1 + .010, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r], h, .0012), mat: GY }]; }];
  const leg = ([y0, z0], [y1, z1], x, w, h) => ['b', [x, (y0 + y1) / 2, (z0 + z1) / 2], [w, Math.hypot(y1 - y0, z1 - z0), h], 10, .007, Math.atan2(z1 - z0, y1 - y0) / R];
  const REAR = [.046, za - .275], FRONT = [.046, za + .205], [, yf, zf] = FLY, p = [];
  p.push(['l', [[-.0190, .0005], [-.0190, .108], [-.0170, .1135], [-.0130, .1150], [-.0060, .1150], [-.0045, .1130], [-.0045, .0005]], 10, [0, ya, za], 72], slab([ya, za], [ya - .185, za - .150], .1080, .0310, -.0050, .0190), ['p', [[-.0062, ya - .118, za - .092], [-.0062, ya - .150, za - .110]], [[.0035, .0125]], 10, 12]);
  p.push(leg([ya - .120, za - .082], REAR, .005, .026, .066), leg([ya - .062, za + .030], FRONT, .006, .026, .054));
  
  p.push(['l', [[.0225, .0005], [.0225, .0860], [.0245, .0910], [.0295, .0930], [.0295, .0005]], 10, [0, yf, zf], 64]); for (const [n, r, d] of [[14, .040, .0040], [18, .052, .0046], [22, .064, .0052], [26, .0755, .0046]]) for (let i = 0; i < n; i++) { const a = (i + (n % 4 ? .5 : 0)) / n * 2 * PI; p.push(['c', [.0215, yf + r * Math.cos(a), zf + r * Math.sin(a)], [.0232, yf + r * Math.cos(a), zf + r * Math.sin(a)], d, 16]); }
  
  p.push(['c', [-.073, ya, za], [.080, ya, za], .010, 10], ['l', [[-.078, .0005], [-.078, .016], [-.074, .019], [-.071, .019]], 17, [0, ya, za], 24], ['c', [.016, ya, za], [.064, ya, za], .022, 10], ['c', [.018, yf, zf], [.0990, yf, zf], .0125, 5]);
  for (const [[y, z], w] of [[REAR, .250], [FRONT, .292]]) { p.push(['b', [0, .030, z], [2 * w - .06, .030, .060], 10, .010]); for (const s of [-1, 1]) p.push(['b', [s * (w - .040), .029, z], [.092, .042, .070], RB, .014], ['c', [s * .020 + .006, .044, z], [s * .020 + .006, .0485, z], .0065, 5]); }
  part('bk_trainer', p);
  
  const r = .0965, q = [['l', [[.0310, .0005], [.0310, r - .004], [.0330, r]], IRON, [0, 0, 0], 72], ['l', [[.0330, r], [.0900, r]], 51, [0, 0, 0], 72], ['l', [[.0900, r], [.0935, r - .004], [.0935, .080]], 5, [0, 0, 0], 72], ['l', [[.0935, .080], [.0905, .077], [.0905, .030], [.0935, .027], [.0935, .0005]], IRON, [0, 0, 0], 72]];
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; q.push(['c', [.0900, .054 * Math.cos(a), .054 * Math.sin(a)], [.0922, .054 * Math.cos(a), .054 * Math.sin(a)], .0125, i ? 10 : 5]); }
  part('bk_fly', q); }
 
const ring = n => n * .0127 / 2 / PI, XC = -.0475, CR = GEO.crank;
{ const q = [];
  q.push(['l', [[XC - .0030, ring(46) - .021], [XC - .0030, ring(46) - .0085], [XC - .0014, ring(46) - .0085], [XC - .0014, ring(46) - .021], [XC - .0030, ring(46) - .021]], 10, [0, 0, 0], 64]);
  for (const d of [38, 128, 218, 308]) q.push(['p', [[-.056, 0, 0], [-.053, .045 * Math.cos(d * R), .045 * Math.sin(d * R)], [XC - .0025, .076 * Math.cos(d * R), .076 * Math.sin(d * R)]], [[.007, .012], [.006, .010], [.004, .013]], 10, 12]);
  q.push(['p', [[-.058, -.020, 0], [-.058, -.012, 0], [-.060, .04, 0], [-.0655, CR - .03, 0], [-.066, CR + .006, 0], [-.066, CR + .014, 0]], [[.006, .012], [.009, .021], [.008, .017], [.0065, .013], [.0065, .013], [.004, .007]], 10, 16], ['p', [[.058, .020, 0], [.058, .012, 0], [.060, -.04, 0], [.0655, -CR + .03, 0], [.066, -CR - .006, 0], [.066, -CR - .014, 0]], [[.006, .012], [.009, .021], [.008, .017], [.0065, .013], [.0065, .013], [.004, .007]], 10, 16]);
  q.push(['c', [-.062, 0, 0], [.062, 0, 0], .0125, 10], ['l', [[-.0695, .0005], [-.0695, .010], [-.066, .012]], 5, [0, 0, 0], 24]); part('bk_crank', q); }
part('bk_pedal', [['c', [-.062, 0, 0], [.026, 0, 0], .0062, 5], ['p', [[0, .001, -.040], [0, .002, -.030], [0, .002, .020], [0, .001, .036]], [[.024, .005], [.032, .009], [.030, .009], [.016, .005]], 10, 18], ['b', [0, .014, -.001], [.040, .012, .058], 26, .003]]);   
const rot = (type, a, t) => ({ type, M: { R: mm(rx(a), [[k, 0, 0], [0, k, 0], [0, 0, k]]), t: B(t) } }), fix = type => rot(type, 0, [0, 0, 0]);
window.Bike = { LOOSE, FLY, FLY_SEEN, GEO, RIDER, SADDLE, k, B, y0, ax, FA, HT, HB, hd, hn, CL, PAD, bar, seatAt, CRANK: CR, curve, rot, fix, CAGE_LOW, CAGE_HIGH };
})();



(() => {
const { B, k, GEO, y0, ax, CRANK } = Bike, { part, ss, lerp, clamp, R, rx, mm, rod, norm, orth, cross, sub, add, len, mul } = Motion.kit, PI = Math.PI, P = .0127;
const FRONT = [46, 30], BACK = [11, 12, 13, 14, 15, 17, 19, 21, 24, 28, 32, 36], XF = [-.0475, -.0395], XB = [...BACK.map((_, i) => -.0632 + i * .0037), -.0450], COG = BACK.length, TEETH = [...BACK, 14], RP = n => P / 2 / Math.sin(PI / n), WHEEL_T = 13, RJ = RP(WHEEL_T), CAGE = .090;
 
const disc = (n, x, w, m, from) => { const r = RP(n), root = r - .0040, o = [['l', [[x - w, from], [x - w, root], [x + w, root], [x + w, from]], m, [0, 0, 0], Math.max(40, n * 2)]]; for (let i = 0; i < n; i++) { const a = (i + .5) * 2 * PI / n, q = d => [x, d * Math.cos(a), d * Math.sin(a)]; o.push(['p', [q(root - .001), q(r), q(r + .0030)], [[w * 1.2, .0040], [w, .0022], [w * .7, .0009]], m, 4]); } return o; };
part('bk_rings', [...disc(46, XF[0], .0011, 5, RP(46) - .017), ...disc(30, XF[1], .0011, 10, RP(30) - .017)]);
part('bk_cogs', [['l', [[-.0665, .0005], [-.0665, .016], [-.0645, .018]], 10, [0, 0, 0], 28], ['c', [-.0645, 0, 0], [-.021, 0, 0], .017, 10], ...BACK.flatMap((n, i) => disc(n, XB[i], .0008, i % 2 ? 44 : 5, .016))]);
 
part('bk_cog1', [['c', [-.0600, 0, 0], [-.0180, 0, 0], .0170, 10], ...disc(14, XB[COG], .0012, 5, .016), ...[[-.0066, .0370, 17], [.0052, .0385, 10]].map(([x, r, m]) => ['l', [[XB[COG] + x, .0165], [XB[COG] + x, r - .0012], [XB[COG] + x + .0014, r], [XB[COG] + x + .0014, .0165]], m, [0, 0, 0], 48]), ['l', [[-.0625, .0005], [-.0625, .0125], [-.0600, .0150]], 5, [0, 0, 0], 24]]);
const LINK = { in: 0, out: 1 }, plate = (z0, x, m) => [-1, 1].map(s => ['p', [-.0037, 0, .5 * P, P, P + .0037].map(z => [s * x, 0, z0 + z]), [[.0005, .0016], [.0006, .0043], [.0006, .0034], [.0006, .0043], [.0005, .0016]], m, 6]), roll = z => ['c', [-.0018, 0, z], [.0018, 0, z], .0038, 5];
const chainOf = n => Array.from({ length: n }, (_, i) => [...plate(i * P, i % 2 ? .0032 : .0021, i % 2 ? 5 : 44), roll(i * P)]).flat();
part('bk_link0', chainOf(1)); part('bk_link1', [...plate(0, .0032, 5), roll(0)]); part('bk_link8', chainOf(8));
part('bk_jockey', [['l', [[-.0032, .0005], [-.0032, .008], [-.0011, .010], [-.0011, RJ - .0040], [.0011, RJ - .0040], [.0011, .010], [.0032, .008], [.0032, .0005]], 10, [0, 0, 0], 26], ...disc(WHEEL_T, 0, .0011, 10, .010).slice(1)]);
const bend = (x, y, w, m) => ['p', [[x, .012, 0], [x, .004, 0], [x, -.5 * CAGE, -.004 * y], [x, -CAGE - .004, 0], [x, -CAGE - .012, 0]], [[.0010, .006], [.0012, w], [.0012, w * .72], [.0012, w * .9], [.0010, .005]], m, 12];
part('bk_cage', [bend(-.0075, 1, .0135, 10), bend(.0065, -1, .0115, 10), ['c', [-.0085, 0, 0], [.0075, 0, 0], .0032, 5], ['c', [-.0085, -CAGE, 0], [.0075, -CAGE, 0], .0032, 5], ['c', [-.021, .004, .001], [-.007, .004, .001], .0135, 44]]);
part('bk_para', [['p', [[0, 0, 0], [0, 1, 0]], [[.0065, .0085]], 10, 10]]); part('bk_hang', [['p', [[-.066, ax[1], ax[2]], [-.069, ax[1] - .014, ax[2] - .004], [-.071, ax[1] - .032, ax[2] - .008]], [[.004, .010], [.005, .010], [.006, .011]], GY(), 12], ['c', [-.062, ax[1] - .032, ax[2] - .008], [-.082, ax[1] - .032, ax[2] - .008], .0115, 44]]);
function GY() { return 44; }
 
{ const r = RP(46) + .0085, a = d => [r * Math.cos(d * R), r * Math.sin(d * R)], plateF = (x, h) => ['p', [-46, -36, -24, -12, -4].map(d => { const [y, z] = a(d); return [x, y - h * .3, z]; }), [[.0008, .005], [.0010, h], [.0010, h], [.0010, h * .8], [.0008, .004]], 5, 8]; part('bk_fd', [plateF(-.0062, .0095), plateF(.0062, .0125), ['c', [-.0062, a(-24)[0] + .006, a(-24)[1]], [.0062, a(-24)[0] + .006, a(-24)[1]], .0028, 10]]);
  part('bk_fdarm', [['p', [Bike.seatAt(.150), add(Bike.seatAt(.152), [-.022, 0, .004])], [[.012, .013], [.009, .012]], 10, 12]]); }

 
const C1 = [0, y0], C2 = [ax[2], ax[1]];
const tangent = (a, ra, wa, b, rb, wb) => { const D = [b[0] - a[0], b[1] - a[1]], d = Math.hypot(...D), t = Math.atan2(D[1], D[0]) + Math.asin(clamp(-(rb * wb - ra * wa) / d, -1, 1)), n = [Math.sin(t), -Math.cos(t)]; return { A: [a[0] + n[0] * ra * wa, a[1] + n[1] * ra * wa], B: [b[0] + n[0] * rb * wb, b[1] + n[1] * rb * wb] }; };
const ang = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]), cw = (c, p) => PI / 2 - ang(c, p);   
 
const SOFT = .35, share = (w, f) => 1 - ss(0, 1, (f - (w * (1 + SOFT) - SOFT)) / SOFT);   
function path(s, want) {
  const mixOf = (S, N, X) => { const [a, b, w] = S; return f => { const m = share(w, f); return { r: lerp(RP(N[a]), RP(N[b]), m), n: lerp(N[a], N[b], m), x: lerp(X[a], X[b], m) }; }; }, ring = mixOf(s.f, FRONT, XF), cog = mixOf(s.b, TEETH, XB);
  const g = ss(0, .45, s.b[2]), rc = lerp(RP(TEETH[s.b[0]]), RP(TEETH[s.b[1]]), g), xj = lerp(XB[s.b[0]], XB[s.b[1]], g), J1 = [C2[0] + (rc + .041) * Math.sin(12 * R), C2[1] - (rc + .041) * Math.cos(12 * R)];
  const c0 = cog(0), c1 = cog(1), r0 = ring(0), r1 = ring(1), t1 = tangent(C2, c1.r, -1, C1, r0.r, -1), t4 = tangent(J1, RJ, 1, C2, c0.r, -1);
  const turnOf = (c, a, b, w) => { let d = (ang(c, b) - ang(c, a)) * w; while (d < 0) d += 2 * PI; return d; }, wrapB = turnOf(C2, t4.B, t1.A, -1);
  const rest = psi => { const J2 = [J1[0] - CAGE * Math.sin(psi), J1[1] - CAGE * Math.cos(psi)], t2 = tangent(C1, r1.r, -1, J2, RJ, -1), t3 = tangent(J2, RJ, -1, J1, RJ, 1), wR = turnOf(C1, t1.B, t2.A, -1), w2 = turnOf(J2, t2.B, t3.A, -1), w1 = turnOf(J1, t3.B, t4.A, 1); return { J2, t2, t3, wR, w2, w1 }; };
  const free = (A, B, xa, xb) => Math.hypot(A[0] - B[0], A[1] - B[1], xa - xb), arcs = (mix, w) => { let q = 0; const n = 24; for (let i = 0; i < n; i++) q += mix((i + .5) / n).n * P / 2 / PI * w / n; return q; };
  const fixed = arcs(cog, wrapB) + free(t1.A, t1.B, c1.x, r0.x) + free(t4.A, t4.B, xj, c0.x), length = q => fixed + arcs(ring, q.wR) + free(q.t2.A, q.t2.B, r1.x, xj) + free(q.t3.A, q.t3.B, xj, xj) + (q.w2 + q.w1) * WHEEL_T * P / 2 / PI;
  let lo = -75 * R, hi = 110 * R; if (want) for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (length(rest(m)) < want) lo = m; else hi = m; } const psi = want ? (lo + hi) / 2 : -48 * R, q = rest(psi);
  
  const L = [], runs = []; let way = 0; const push = (p, x, d) => { way += d; L.push([p[0], p[1], x, way]); }, arc = (c, from, turn, w, f, n) => { const m = Math.max(3, Math.ceil(turn * f(0).n / 2 / PI * 2.2)); for (let i = n ? 1 : 0; i <= m; i++) { const t = i / m, o = f(t), a = from + w * turn * t, h = f(clamp((i - .5) / m, 0, 1)).n * P / 2 / PI * turn / m; push([c[0] + o.r * Math.cos(a), c[1] + o.r * Math.sin(a)], o.x, i ? h : 0); } };
  const line = (p, xa, xb) => { const a = way; push(p, xb, Math.hypot(p[0] - L.at(-1)[0], p[1] - L.at(-1)[1], xa - xb)); runs.push([a, way]); }, jock = () => ({ r: RJ, n: WHEEL_T, x: xj }), at = {};
  arc(C2, ang(C2, t4.B), wrapB, -1, cog); at.cog = way; at.cogA = cw(C2, t1.A); line(t1.B, c1.x, r0.x); at.ring = way; at.ringA = cw(C1, t1.B); at.ringN = r0.n; at.cogN = c1.n; arc(C1, ang(C1, t1.B), q.wR, -1, ring, 1); line(q.t2.B, r1.x, xj); at.j2 = way; at.j2A = cw(q.J2, q.t2.B); arc(q.J2, ang(q.J2, q.t2.B), q.w2, -1, jock, 1); line(q.t3.B, xj, xj); at.j1 = way; at.j1A = cw(J1, q.t3.B); arc(J1, ang(J1, q.t3.B), q.w1, 1, jock, 1); line(t4.B, xj, c0.x);
  return { L, runs, at, J1, J2: q.J2, xj, psi, way }; }
const LINKS = 2 * Math.round(path({ f: [0, 0, 1], b: [11, 11, 1] }).way / P / 2), LEN = LINKS * P;
const memo = new Map(), pathOf = s => { const key = [...s.f, ...s.b].join(); let q = memo.get(key); if (!q) { if (memo.size > 60) memo.clear(); memo.set(key, q = path(s, LEN)); } return q; };
const near = x => x - Math.round(x);
 
const first = (q, run) => q.at.ring - q.at.ringA * q.at.ringN * P / 2 / PI + run;
 
const ringOff = (s, turn, run) => { const n = FRONT[s.f[1]]; return near(turn * n / 2 / PI - run / P); };
const cogOff = (s, angle, run) => { const q = pathOf(s), n = TEETH[s.b[1]], x = q.at.cogA - (q.at.cog - first(q, run)) * 2 * PI / (n * P); return near((x - angle) * n / 2 / PI) * 2 * PI / n; };
const M = (R0, t) => ({ R: R0.map(c => mul(c, k)), t: B(t) }), put = (type, R0, t) => ({ type, M: M(R0, t) }), ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
 
function drive(s, run, angle) {
  const q = pathOf(s), out = [], f = q.way / LEN, L = q.L; let i = 0;
  const point = d => { while (i < L.length - 2 && L[i + 1][3] < d) i++; while (i > 0 && L[i][3] > d) i--; const a = L[i], b = L[i + 1], t = clamp((d - a[3]) / Math.max(1e-9, b[3] - a[3]), 0, 1); return [lerp(a[2], b[2], t), lerp(a[1], b[1], t), lerp(a[0], b[0], t)]; };
  const s0 = first(q, run) / f, j0 = Math.ceil(-s0 / P), d = j => (s0 + (j0 + j) * P) * f;
  const lay = (type, a, b, n) => { const z = norm(sub(b, a)), x = orth([1, 0, 0], z), y = cross(z, x), l = len(sub(b, a)) / (n * P); out.push(put(type, [x, y, mul(z, l)], a)); };
  for (let j = 0; j < LINKS; j++) { const a = d(j), run8 = q.runs.find(([u, v]) => a >= u && a < v); if (run8 && !((j + j0) & 1) && j + 8 <= LINKS && d(j + 8) <= run8[1]) { lay('bk_link8', point(a), point(d(j + 8)), 8); j += 7; continue; }
    const e = d(j + 1), A = point(a), Z = point(e > q.way ? e - q.way : e); lay((j + j0) & 1 ? 'bk_link1' : 'bk_link0', A, Z, 1); }
  const toothed = (at0, a0, w) => a0 + w * (first(q, run) - at0) * 2 * PI / (WHEEL_T * P), J = [q.J1, q.J2].map(([z, y]) => [q.xj, y, z]);
  out.push(put('bk_jockey', rx(toothed(q.at.j1, q.at.j1A, -1)), J[0]), put('bk_jockey', rx(toothed(q.at.j2, q.at.j2A, 1)), J[1]), put('bk_cage', rx(q.psi), J[0]), put(s.b[1] === COG ? 'bk_cog1' : 'bk_cogs', rx(angle), ax), put('bk_hang', ID, [0, 0, 0]));
  const H = [-.074, ax[1] - .032, ax[2] - .008], K = [q.xj - .015, J[0][1] + .004, J[0][2] + .001]; for (const o of [-.006, .006]) { const r = rod('bk_para', add(H, [0, 0, o]), add(K, [0, 0, o])); out.push(put(r.type, r.M.R, r.M.t)); }
  const xf = lerp(XF[s.f[0]], XF[s.f[1]], ss(0, .35, s.f[2])), arm = rod('bk_para', add(Bike.seatAt(.152), [-.022, 0, .004]), [xf + .004, y0 + RP(46) * Math.cos(24 * R) + .014, -RP(46) * Math.sin(24 * R)]); out.push(put('bk_fd', ID, [xf, y0, 0]), put('bk_fdarm', ID, [0, 0, 0]), put('bk_para', arm.M.R, arm.M.t));
  return out; }
Bike.gears = { FRONT, BACK, TEETH, COG, LINKS, P, RP, path: pathOf, drive, ringOff, cogOff, still: (f = 0, b = 5) => ({ f: [f, f, 1], b: [b, b, 1] }) };
})();



(() => {
const { B, k, GEO, y0, SADDLE, CRANK, PAD, bar, rot, fix, ax, FA } = Bike;
const { add, sub, mul, dot, cross, norm, orth, len, clamp, ss, lerp, lerp3, REST, R, mv, mm, tr, rx, ry, rz, axis, at, bone, clavOf, ik, onBall, L1, L2, mirror } = Motion.kit, PI = Math.PI, sin = Math.sin, cos = Math.cos;
 
const HEEL = [25, 19, 13, 8, 6, 8, 14, 23, 30, 34, 33, 30];
const heel = a => { const x = ((a / (PI / 6)) % 12 + 12) % 12, i = Math.floor(x), f = x - i, P = j => HEEL[(i + j + 12) % 12]; return .5 * (2 * P(0) + (P(1) - P(-1)) * f + (2 * P(-1) - 5 * P(0) + 4 * P(1) - P(2)) * f * f + (3 * P(0) - P(-1) - 3 * P(1) + P(2)) * f ** 3); };
 
const BIKE = { bb: [0, y0, 0], crank: CRANK, q: GEO.q, tilt: 0 }, RIG = { m: BIKE };   
const spindle = (m, a, x = m.q) => [x, m.bb[1] + m.crank * cos(a), m.bb[2] + m.crank * sin(a)];
 
const footAt = (m, a, slope) => { const s = B(spindle(m, a)), n = rx(-m.tilt), o = mv(n, [0, .019, .008]); return { at: onBall(add(s, o), slope), pitch: slope }; };
const reach = bent => Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * cos(bent * R));   
 
const BENT = 34, HZ = -.247 * k, HY = (() => { const a = footAt(BIKE, PI, heel(PI)).at; return a[1] + Math.sqrt(reach(BENT) ** 2 - (HZ - a[2]) ** 2 - (a[0] - REST.hip[0]) ** 2); })();

 
const MID = [0, REST.hip[1], REST.hip[2]], { SKIN } = Body;
function trunkAt(o) { const T = (p, r, y) => mm(rz(r * R), mm(ry(y * R), rx(p * R))), t = {}, n = (o.c + o.h) / 2; t.pelvis = bone(T(o.p, o.roll, o.yaw), MID, [o.x, o.y, o.z]); t.spine = bone(T((o.p + o.c) / 2, (o.roll + o.cr) / 2, (o.yaw + o.cy) / 2), SKIN.spine, at(t.pelvis, REST.spine)); t.chest = bone(T(o.c, o.cr, o.cy), SKIN.chest, at(t.spine, REST.chest)); t.neck = bone(T(n, (o.cr + o.hr) / 2, (o.cy + o.hy) / 2), SKIN.neck, at(t.chest, REST.neck)); t.head = bone(T(o.h, o.hr, o.hy), SKIN.head, at(t.neck, REST.head)); return t; }
const flipT = t => Object.fromEntries(Object.entries(t).map(([n, m]) => [n, mirror(m)])), shoulderOf = (t, cl) => at(clavOf(t.chest, cl[0] * R, cl[1] * R), REST.shoulder);
const NONE = { roll: 0, yaw: 0, cr: 0, cy: 0, hr: 0, hy: 0, x: 0, toe: 0, lean: 0, wide: .03, cl: [0, 12], pole: [.4, -1, -.1] };
const blend = (a, b, e) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? lerp3(a[n], b[n], e) : lerp(a[n], b[n], e); return o; };

 
const HANDS = {
  tops: { palm: { at: [.142, .058, -.054], f: [.10, -.24, 1], n: [0, -1, -.24], curl: 82 } },
  hoods: { palm: { at: [.262, .036, .070], f: [-.14, -.34, 1], n: [-.90, -.42, 0], curl: 78 } },
  drops: { fist: { at: [.2375, -.124, .099], thumb: [-.12, .80, .59] } },
  aero: { fist: { at: [.0505, .126, .227], thumb: [-.03, .79, .61] } } };
 
const SEAT = { tops: { p: 36, c: 50, h: 16, cl: [0, 9], pole: [.45, -1, -.15] }, hoods: { p: 44, c: 60, h: 17, cl: [0, 13], pole: [.40, -1, -.1] }, drops: { p: 53, c: 70, h: 24, cl: [0, 12], pole: [.55, -.8, -.5] }, aero: { p: 50, c: 82, h: 30, cl: [1, 12], pole: [.2, -1, -.3] } };
 
const near = {}; { const P = SEAT.aero, g = B(bar(...HANDS.aero.fist.at)), pad = B(bar(PAD[0], PAD[1] + .012, PAD[2] - .035)), f = c => { const t = trunkAt({ ...NONE, ...P, c, p: c - 16, y: HY, z: HZ }), E = ik(shoulderOf(t, P.cl), g, REST.upper, REST.fore, P.pole).mid; return E[1] - pad[1] - .038; }; let best = [9, 0]; for (let c = 60; c <= 96; c += .5) { const e = Math.abs(f(c)); if (e < best[0]) best = [e, c]; } P.c = best[1]; P.p = best[1] - 16; near.aero = best; }

 
const UP = { 
  stand: { p: 36, c: 43, h: 9, z: -.014, bent: 21, bob: .012, sway: .026, list: 3.2, wide: .10, toe: 7, lean: 5.5, cl: [3, 9], pole: [.55, -1, -.25] },
  sprint: { p: 55, c: 67, h: 25, z: .004, bent: 29, bob: .010, sway: .034, list: 4.2, wide: .16, toe: 9, lean: 9, cl: [2, 11], pole: [.80, -.8, -.35] } };
const slopeOf = (m, a, o) => lerp(lerp(heel(a + m.tilt), 17, m.quiet || 0) + (o.toe || 0) * (.6 - .4 * cos(a)), 7, o.level || 0) - m.tilt / R;   
const hipOf = (o, s) => mv(mm(rz(o.roll * R), ry(o.yaw * R)), [s ? -REST.hip[0] : REST.hip[0], 0, 0]);
 
const leanOf = o => ({ R: rz(-(o.lean || 0) * R), t: [0, 0, 0] });
 
const heightFor = (m, a, o, bent, s) => { const T = leanOf(o), f = footAt(m, a + (s ? 0 : PI), slopeOf(m, a + (s ? 0 : PI), o)).at, q = at(T, s ? [-f[0], f[1], f[2]] : f), h = hipOf(o, s), d = reach(bent) ** 2 - (o.x + h[0] - q[0]) ** 2 - (o.z + h[2] - q[2]) ** 2; return q[1] + Math.sqrt(Math.max(d, .01)) - h[1]; };
const swing = (U, a, road) => ({ x: -U.sway * sin(a - .25) * (1 - .75 * road), roll: -U.list * cos(a - .15), cr: U.list * .45 * cos(a - .35), cy: 1.6 * sin(a), hr: 0, lean: U.lean * sin(a - .30) * road });
const upBase = {}; function up(kind, a, road, m = BIKE, own) { const U = own ? { ...UP[kind], ...own } : UP[kind], o = { ...NONE, p: U.p, c: U.c, h: U.h, cl: U.cl, pole: U.pole, toe: U.toe, wide: U.wide, ...swing(U, a, road), z: U.z + .006 * sin(2 * a + .4) }, bob = x => -U.bob * cos(2 * (x - 1.85)), key = kind + road.toFixed(2) + m.bb[1].toFixed(4) + m.crank + U.z;
  if (!(key in upBase)) { let y = 9; for (let i = 0; i < 48; i++) { const x = i * PI / 24, q = { ...o, ...swing(U, x, road), z: U.z + .006 * sin(2 * x + .4) }; for (const s of [0, 1]) y = Math.min(y, heightFor(m, x, q, U.bent, s) - bob(x)); } upBase[key] = y; }
  o.y = upBase[key] + bob(a); return o; }
function posture(q, a, w) { const { road = 0, push = .5, climb = 0, rig = RIG } = w;
  if (UP[q.kind]) return { ...up(q.kind, a, road, rig.m, rig.up), level: 0 }; if (rig.seat) return { ...NONE, level: 0, ...rig.seat(q, a, w) };
  const P = SEAT[q.hands], roll = q.kind === 'roll', s = roll ? 0 : .4 + push, o = { ...NONE, ...P, y: HY, z: HZ - .012 * climb, x: -.004 * s * sin(a - .2), roll: -.7 * s * cos(a), cr: .5 * s * cos(a - .3), cy: .6 * s * sin(a), lean: (.35 + .9 * climb) * s * sin(a - .3) * road, level: 0 };
  o.c -= 4 * climb; o.p -= 2 * climb; o.h -= 4 * climb;
  if (roll) { o.level = 1; if (q.hands === 'drops') { o.p += 1; o.c += 3; o.h += 2; o.z -= .020; o.y += .012; } }   
  return o; }

 
const barHand = n => { const P = HANDS[n]; if (P.palm) { const f = norm(P.palm.f), q = orth(P.palm.n, f); return { grip: B(bar(...P.palm.at)), palm: { f, n: q, curl: P.palm.curl } }; } return { grip: B(bar(...P.fist.at)), thumb: norm(P.fist.thumb) }; };
let handOf = barHand;   
 
const OPEN = { back: 36, curl: 55, off: 0, up: 0 }, openHand = (n, sh, pole) => { const h = handOf(n); if (h.palm) return h; const E = ik(sh, h.grip, REST.upper, REST.fore, pole).mid, d = norm(sub(h.grip, E)), n0 = norm(cross(d, orth(h.thumb, d))), f = norm(add(mul(d, cos(OPEN.back * R)), mul(n0, -sin(OPEN.back * R)))); return { grip: add(add(E, mul(d, REST.wrist + OPEN.up)), mul(n0, -OPEN.off)), palm: { f, n: orth(n0, f), curl: OPEN.curl } }; };


const OVER = { 'drops-hoods': [.045, .000, -.010], 'drops-tops': [.150, .050, -.020], 'aero-drops': [.150, .090, .010], 'hoods-tops': [.010, .040, 0], 'aero-hoods': [0, .085, -.020], 'aero-tops': [.030, .070, -.050], 'horn-mid': [.050, .025, -.070] };
const quin = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); };
function handBetween(a, b, e, sh, pole) { if (a === b || e <= 0) return handOf(a); if (e >= 1) return handOf(b);
  const p = openHand(a, sh, pole), q = openHand(b, sh, pole), O = OVER[[a, b].sort().join('-')] || [0, .05, 0], u = quin(e, .14, .86), arch = sin(PI * u) ** 1, f = norm(lerp3(p.palm.f, q.palm.f, u)), n = orth(lerp3(p.palm.n, q.palm.n, u), f);
  const offA = quin(e, 0, .32), offB = 1 - quin(e, .68, 1), free = quin(e, 0, .24) * (1 - quin(e, .76, 1)), g = lerp3(add(p.grip, mul(p.palm.n, -.045 * offA)), add(q.grip, mul(q.palm.n, -.045 * offB)), u);
  return { grip: add(g, mul(O, arch)), palm: { f, n, curl: lerp(lerp(p.palm.curl, q.palm.curl, u), 12, free) } }; }

 
const slerp = (A, Z, e) => { const D = mm(Z, tr(A)), c = clamp((D[0][0] + D[1][1] + D[2][2] - 1) / 2, -1, 1), t = Math.acos(c); if (t < 1e-4) return Z; const v = [D[1][2] - D[2][1], D[2][0] - D[0][2], D[0][1] - D[1][0]]; return mm(axis(norm(v), t * e), A); };
const basis = (u, n) => { const N = orth(n, u); return [N, u, cross(N, u)]; };   
const quint = x => { x = clamp(x, 0, 1); return x * x * x * (10 - 15 * x + 6 * x * x); }, span = (t, a, b) => quint((t - a) / (b - a));
const SIP = { reach: [0, .85], lift: [.85, 1.35], up: [1.25, 2.25], drink: [2.25, 4.35], down: [4.35, 5.35], put: [5.25, 5.80], back: [5.80, 6.65], end: 6.65 };
const CAGE = Bike.CAGE_LOW, GRIP = .138, RIM = .0365;   
function sip(t, head) { 
  const S = SIP, out = span(t, ...S.lift) - span(t, ...S.put), high = span(t, ...S.up) - span(t, ...S.down), hold = span(t, ...S.reach) - span(t, ...S.back), tip = span(t, S.up[1] - .5, S.drink[0] + .3) - span(t, S.drink[1] - .1, S.down[0] + .5);
  const u0 = CAGE.u, b0 = B(CAGE.at), n0 = [-1, .0, 0], mouth = at(head, [0, 1.6235, .1015]), um = norm(mv(head.R, [-.10, lerp(-.04, -.36, tip), -.90])), len0 = .252 * k, bm = sub(mouth, mul(um, len0 + .004));
  const e = high, u = slerp(basis(u0, n0), basis(um, [-1, -.25, .12]), e), away = span(t, S.lift[0], S.lift[0] + .2) - span(t, S.put[1] - .2, S.put[1]), side = [0, u0[2], -u0[1]], pull = add(add(b0, mul(u0, .235 * out)), mul(side, (side[1] > 0 ? .030 : -.030) * away)), way = add(lerp3(pull, bm, e), [.10 * sin(PI * e) + .022 * out * (1 - e), 0, .055 * sin(PI * e)]);
  const go = clamp(t / S.reach[1], 0, 1) - clamp((t - S.back[0]) / (S.back[1] - S.back[0]), 0, 1);   
  return { at: way, F: u, hold, go, tip, high, squeeze: t > S.drink[0] && t < S.drink[1] ? Math.max(0, sin((t - S.drink[0]) / .7 * 2 * PI - 1)) : 0 }; }
 
const holdHand = q => { const [N, u] = q.F, f = cross(u, N), c = add(q.at, mul(u, GRIP * k)), w = add(sub(c, mul(N, RIM * k + .024)), mul(f, -.066)); return { grip: w, palm: { f, n: N, curl: 55 + 5 * q.squeeze } }; };
 
const mixHand = (a, b, e) => { if (e >= 1) return b; if (e <= 0) return a; const A = quin(e, .02, .30), Z = 1 - quin(e, .72, .98), free = quin(e, 0, .22) * (1 - quin(e, .78, 1)), p = add(a.grip, mul(a.palm.n, -.055 * A)), q = add(b.grip, mul(b.palm.n, -.060 * Z)), T = [quin(e, .30, .92), quin(e, .26, .92), quin(e, .06, .66)], u = quin(e, .15, .85), f = norm(lerp3(a.palm.f, b.palm.f, u));
  return { grip: add(T.map((t, i) => lerp(p[i], q[i], t)), [0, .035 * sin(PI * T[2]) ** 2, 0]), palm: { f, n: orth(lerp3(a.palm.n, b.palm.n, u), f), curl: lerp(lerp(a.palm.curl, b.palm.curl, u), 10, free) } }; };

 
const soft = (a, b, w = .005) => { const d = (a - b) / w; return d > 30 ? b : d < -30 ? a : b - w * Math.log(1 + Math.exp(-d)); };
 
const NEAR = { tops: 1, mid: 1 };   
function body(w) {
  const rig = w.rig || RIG, m0 = rig.m; handOf = rig.hands || barHand; const a = w.turn, W = w.w ?? 1, F = w.from || w.to, Z = w.to || w.from, reachy = F.hands !== Z.hands && !UP[F.kind] && !UP[Z.kind], e = quint(reachy && NEAR[F.hands] ? W / .62 : reachy && NEAR[Z.hands] ? (W - .38) / .62 : W), up2 = !!UP[F.kind] !== !!UP[Z.kind];   
  let o = e >= 1 ? posture(Z, a, w) : e <= 0 ? posture(F, a, w) : blend(posture(F, a, w), posture(Z, a, w), e); if (up2) o.y += .016 * sin(PI * e) ** 2;
  if (w.level !== undefined) o.level = w.level;
  let clR = o.cl, low = 0; const T = leanOf(o), dr = w.sip != null && w.sip > 0 && w.sip < SIP.end; let q = null;
  if (dr) { low = span(w.sip, 0, .75) * (1 - span(w.sip, 1.15, 1.95)) + span(w.sip, 4.6, 5.25) * (1 - span(w.sip, 5.85, 6.65)), hi = span(w.sip, 1.3, 2.3) * (1 - span(w.sip, 4.3, 5.2)); o.c += 33 * low - 4 * hi; o.p += 11 * low - 1 * hi; o.cr += 11 * low; clR = lerp3(o.cl.concat(0), [-7, 21, 0], low).slice(0, 2); o.cy += 5 * low; o.h += 12 * low - 24 * hi; }
  if (w.guard !== false) for (const s of [0, 1]) o.y = soft(o.y, heightFor(m0, a, o, 13, s));
  const t = trunkAt(o), m = flipT(t), pole = o.pole, kp = (l, more = 0) => mv(rx(-m0.tilt), [o.wide + more + .016 * (l + Math.sqrt(l * l + 1) - 1), .25, 1]), P = { trunk: t, kneePole: kp(o.lean),     clav: o.cl, elbowPole: lerp3(pole, [1, -.10, -.20], low), right: { kneePole: kp(-o.lean, .30 * low),     clav: clR, elbowPole: pole } };
  for (const s of [0, 1]) { const Q = s ? P.right : P, G = s ? mirror(T) : T, x = a + (s ? 0 : PI), slope = slopeOf(m0, x, o), f = footAt(m0, x, slope); Q.foot = { at: at(G, f.at), pitch: slope, R: mm(G.R, rx(slope * R)) }; Q.slope = slope; if (w.off && !s) {   const u = w.out ?? 1, e = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, a1 = e(u / .5), a2 = e((u - .4) / .6), p = slope + (12 - slope) * a2, y = f.at; Q.slope = slope + (-12 - slope) * a2; Q.foot = { at: at(G, [y[0] + (w.off[0] - y[0]) * a1, y[1] + (w.off[1] - y[1]) * a2, y[2] + (w.off[2] - y[2]) * a2]), pitch: p, R: mm(G.R, rx(p * R)) }; Q.kneePole = lerp3(P.kneePole, [.75, .3, 1], a2); }
    const eh = clamp(s ? (W - .50) / .48 : (W - .02) / .48, 0, 1), sh = mv(tr(G.R), shoulderOf(s ? m : t, s ? clR : o.cl)), lp = mv(tr(G.R), pole); let h = handBetween(F.hands, Z.hands, eh, sh, lp);
    if (s && dr) { q = sip(w.sip, m.head); const base = openHand(Z.hands, sh, pole); if (q.go > 0) { h = mixHand(base, holdHand(q), q.go); Q.elbowPole = lerp3(pole, lerp3([1, -.4, -.4], [.42, -1, .05], q.high), q.hold); } }
    Object.assign(Q, { palm: undefined, thumb: undefined }, h, { grip: at(G, h.grip) }); if (h.palm) Q.palm = { ...h.palm, f: mv(G.R, h.palm.f), n: mv(G.R, h.palm.n) }; else Q.thumb = mv(G.R, h.thumb); }
  const s = Motion.solve(P); s.lean = T; s.o = o; s.slope = [P.slope, P.right.slope]; s.bottle = q ? { M: mirror({ R: [q.F[0], q.F[1], q.F[2]], t: q.at }) } : null; return s; }
Bike.rider = { OPEN, OVER, HEEL, heel, BIKE, HY, HZ, SEAT, HANDS, UP, SIP, body, spindle, footAt, slopeOf, trunkAt, flipT, shoulderOf, NONE, blend, handOf: barHand, near, reach, quint, span, BENT, leanOf, heightFor, sip, MID, soft };
})();



(() => {
const { B, k, GEO, ax, FA, rot, fix, y0 } = Bike, { part, add, mul, sub, R, rx, mm, mv, at, mirror, ss, BONE, lerp, norm } = Motion.kit, PARTS = Motion.PARTS, PI = Math.PI, ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], G = Bike.gears, D = Bike.rider;
 
{ const [tyre, rim] = PARTS.bk_wheel, W = GEO.wheel, c = W - .0225, sp = [], p = [tyre, rim, ['c', [-.066, 0, 0], [.066, 0, 0], .0085, 10], ['l', [[-.022, .0005], [-.022, .024], [-.016, .026], [-.014, .015], [.030, .014], [.032, .022], [.038, .022], [.038, .0005]], 10, [0, 0, 0], 28], ['l', [[.043, .063], [.043, .080], [.045, .080], [.045, .063], [.043, .063]], 5, [0, 0, 0], 48]];
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; p.push(['p', [[.044, .016 * Math.cos(a), .016 * Math.sin(a)], [.044, .066 * Math.cos(a + .35), .066 * Math.sin(a + .35)]], [.003, .0045], 5, 8]); }
  for (let i = 0; i < 24; i++) { const a = i * PI / 12, s = i % 2 ? .034 : -.018, d = a + (i % 4 < 2 ? .42 : -.42); sp.push(['c', [s, .022 * Math.cos(d), .022 * Math.sin(d)], [Math.sign(s) * .003, (c - .034) * Math.cos(a), (c - .034) * Math.sin(a)], .0019, 45]); }
  part('bk_rear', p); part('bk_rearspokes', sp); }
part('bk_axle', [['c', [-.074, ax[1], ax[2]], [-.060, ax[1], ax[2]], .0085, 44], ['c', [.060, ax[1], ax[2]], [.074, ax[1], ax[2]], .0085, 44]]);
part('bk_pedal_r', PARTS.bk_pedal.map(([t, a, b, ...r]) => t === 'c' ? [t, [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], ...r] : [t, a, b, ...r]));
 
const ROAD = { half: 1.90, right: -.80, left: 1.90 }; part('bk_road', [['b', [(ROAD.left + ROAD.right) / 2, -.004, 0], [ROAD.left - ROAD.right, .008, 2 * ROAD.half], 50, .001]]);
 
part('bk_stone', [['b', [0, .20, 0], [.13, .40, .30], 9, .012], ['c', [-.065, .40, 0], [.065, .40, 0], .150, 9], ['b', [0, .36, 0], [.136, .050, .306], 46, .010], ['b', [0, .02, 0], [.19, .05, .38], 10, .010]]);
const STONE = { x: 2.72, every: 36, seen: 9 }, stone = (d, T) => { const z = STONE.every / 2 - (((d % STONE.every) + STONE.every) % STONE.every); return Math.abs(z) < STONE.seen ? [{ type: 'bk_stone', rise: .55, M: { R: T.R, t: add(mv(T.R, [STONE.x, 0, z]), T.t) } }] : []; };
const under = (T, g) => ({ type: g.type, M: { R: mm(T.R, g.M.R), t: add(mv(T.R, g.M.t), T.t) } });
 
const PIVOT = [0, 0, .05], slopeT = pct => { const A = rx(-Math.atan(pct / 100)); return { R: A, t: sub(PIVOT, mv(A, PIVOT)) }; };
const bottleM = c => { const u = c.u, n = c.n, x = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; return { R: [x.map(v => -v * k), mul(u, k), mul(n, k)], t: B(c.at) }; };
 
function pose(q) { if (q.gym) return Bike.gymPose(q);
  const s = D.body(q), g = q.gears || (q.road ? G.still() : G.still(0, G.COG)), run = q.run ?? q.turn / 2 / PI * G.FRONT[g.f[1]] * G.P, off = q.angle ?? G.cogOff(g, 0, run), ring = q.ring ?? q.turn, wheel = q.wheel ?? run / (G.TEETH[g.b[1]] * G.P) * 2 * PI, eye = q.eye ?? wheel, L = q.turn + PI, blur = q.blur || 0, gear = [];
  gear.push(...['bk_frame', 'bk_top', 'bk_bar'].map(fix), rot('bk_crank', q.turn, GEO.bb), rot('bk_rings', ring, GEO.bb), rot('bk_pedal', s.slope[0] * R, D.spindle(D.BIKE, L)), rot('bk_pedal_r', s.slope[1] * R, D.spindle(D.BIKE, q.turn, -D.BIKE.q)), ...G.drive(g, run, off));
  gear.push({ type: 'bk_bottle', M: bottleM(Bike.CAGE_HIGH) }); if (!s.bottle) gear.push({ type: 'bk_bottle', M: bottleM(Bike.CAGE_LOW) });
  const spin = (hub, sp, a, t) => { gear.push(rot(hub, a, t), rot(sp, a, t)); if (blur > .15) gear.push(rot('bk_spin', a, t)); };   
  if (q.road) { spin('bk_wheel', 'bk_spokes', eye + .2, FA); spin('bk_rear', 'bk_rearspokes', eye, ax); gear.push(fix('bk_axle')); } else { gear.push(fix('bk_trainer'), rot('bk_wheel', .2, FA), rot('bk_spokes', .2, FA), rot('bk_fly', wheel * Bike.FLY_SEEN, Bike.FLY)); }
  s.gear = gear.map(x => under(s.lean, x)); if (s.bottle) s.gear.push({ type: 'bk_bottle', M: { R: s.bottle.M.R.map(c => mul(c, k)), t: s.bottle.M.t } });
  if (q.kit) { const H = s.M[BONE.head]; for (const n of ['bk_helmet', 'bk_glasses']) s.gear.push({ type: n, M: H }); s.M[BONE.bun] = { R: H.R, t: Motion.kit.at(H, Headgear.HELMET_BUN) }; }
  if (q.road) { s.gear.push({ type: 'bk_road', M: { R: ID, t: [0, 0, 0] } }); const T = slopeT(q.slope || 0); s.M = s.M.map(m => ({ R: mm(T.R, m.R), t: add(mv(T.R, m.t), T.t) })); s.gear = [...s.gear.map(x => under(T, x)), ...stone(q.dist || 0, T)]; s.ground = T; }
  return Object.assign(s, { open: [s.joints.palm || 0, s.right.palm || 0], toe: [0, 0], kit: 1, breath: Motion.puff(q.turn / 6 / Math.PI), nopeak: q.kit ? 1 : 0, slide: ((q.dist || 0) % 48 + 48) % 48 }); }
const LOAD = { quad: 1, glute: 1, ham: .6, calf: .6 };
Motion.EX.bike_trainer = { name: 'Kerékpár a görgőn', floor: 1, shader: 'SPORT', wear: 'trainer', load: LOAD, cam: { yaw: -72, pitch: 7, c: [0, .885, .050], h: 1.94, w: 2.10 }, kg: { how: '', bar: 0, start: 0 } };
Motion.EX.bike_road = { name: 'Kerékpár kint', floor: 0, shader: 'SPORT', wear: 'road', load: LOAD, cam: { yaw: -86, pitch: 5, c: [0, .885, .050], h: 1.96, w: 2.22 }, kg: { how: '', bar: 0, start: 0 } };
Object.assign(Bike, { pose, ROAD, slopeT, RADIUS: GEO.wheel * k });
})();



(() => {
const { GEO, RADIUS } = Bike, G = Bike.gears, D = Bike.rider, { clamp, ss, lerp } = Motion.kit, PI = Math.PI, TAU = 2 * PI, WHEEL = GEO.wheel, ROUND = TAU * WHEEL, UP = D.UP, CRR = .006, AIR = .0023;
 
const seen = w => w < 4 ? w : 4 + 2.6 * (1 - Math.exp(-(w - 4) / 8)), VIRTUAL = 24;
 
const links = n => n < 9 ? n : 9 + 5 * (1 - Math.exp(-(n - 9) / 14));
const toward = (x, to, dt, t) => x + (to - x) * (1 - Math.exp(-dt / t)), HOLD = { stand: 'hoods', sprint: 'drops' };
function sim(o = {}) {
  const S = { road: 0, turn: .9, run: 0, wheel: 0, slip: 0, dist: 0, v: 0, omega: 0, pace: 1, paceTo: 1, rpm: 85, f: [0, 0, 1], b: [5, 5, 1], wantF: 0, wantB: 5, slope: 0, wantSlope: 0, from: { kind: 'seat', hands: 'hoods' }, to: { kind: 'seat', hands: 'hoods' }, w: 1, goal: { kind: 'seat', hands: 'hoods' }, wait: null, coast: false, rest: false, stop: null, level: 0, push: .4, climb: 0, sip: null, thirsty: false, kit: 0, blur: 0, eye: 0, virtual: 12, gym: null, set: null, wantSet: null, ...o };
  if (!S.road && !S.gym) { S.f = [0, 0, 1]; S.b = [G.COG, G.COG, 1]; S.wantF = 0; S.wantB = G.COG; }   
  S.ring = S.turn; S.run = S.turn / TAU * G.FRONT[S.f[1]] * G.P; S.slip = G.cogOff(gears(), 0, S.run);
  function gears() { return { f: S.f, b: S.b }; }
  const ratio = () => lerp(G.FRONT[S.f[0]], G.FRONT[S.f[1]], ss(0, 1, S.f[2])) / lerp(G.TEETH[S.b[0]], G.TEETH[S.b[1]], ss(0, 1, S.b[2]));
  const still = () => S.omega === 0 && S.stop !== null && Math.abs(Math.sin(S.turn) + 1) < .01;   
  const HOLDS = () => S.gym ? { stand: 'horn' } : HOLD;
  const upNow = k => !!UP[k], same = (a, b) => a.kind === b.kind && a.hands === b.hands;
   
  function next() { const c = S.to, g = S.goal; if (same(c, g)) return null; if (upNow(c.kind) && upNow(g.kind) && c.hands !== g.hands) return { kind: 'seat', hands: c.hands }; if (!upNow(c.kind) && upNow(g.kind) && c.hands !== g.hands) return { kind: 'seat', hands: g.hands }; if (upNow(c.kind) && !upNow(g.kind) && c.hands !== g.hands) return { kind: 'seat', hands: c.hands }; return { ...g }; }
  function ask(g) { S.goal = { kind: g.kind || S.goal.kind, hands: HOLDS()[g.kind || S.goal.kind] || g.hands || S.goal.hands }; }
  function drink() { if (S.sip === null) S.thirsty = true; }
  function step(real) { for (let left = Math.min(real, .25); left > 1e-6;) { const d = Math.min(left, 1 / 120); one(d); left -= d; } return S; }
  function one(real) {
    S.pace = Math.abs(S.paceTo - S.pace) < .004 ? S.paceTo : toward(S.pace, S.paceTo, real, .16); const dt = real * S.pace; if (dt <= 0) { S.blur = 0; return; }
    S.slope = Math.abs(S.wantSlope - S.slope) < .01 ? S.wantSlope : toward(S.slope, S.wantSlope, dt, .55); const r = ratio(), c = r * WHEEL, grade = S.road ? S.slope / 100 : 0, last = S.turn;
    
    if (S.gym) { const want = S.rpm / 60 * TAU, set = S.set, to = S.wantSet || set; S.omega = toward(S.omega, want, dt, .35 + .02 * set.load); if (Math.abs(S.omega - want) < 1e-3) S.omega = want; S.turn += S.omega * dt; S.v = S.omega * Bike.MACH[S.gym].gear * WHEEL; const mid = S.midSet ??= { ...set }; for (const n in to) { mid[n] = toward(mid[n], to[n], dt, .14); set[n] = Math.abs(to[n] - set[n]) + Math.abs(to[n] - mid[n]) < 1e-4 ? to[n] : toward(set[n], mid[n], dt, .14); } }
    else if (S.coast || S.rest) { if (S.stop === null) { const least = S.turn + S.omega * .22; const turn = S.rest ? TAU : PI, from = S.halt ? 0 : S.rest ? 1.5 * PI : PI / 2;     S.stop = { at: from + Math.ceil((least - from) / turn) * turn }; S.stop.a = S.omega ** 2 / 2 / Math.max(S.stop.at - S.turn, .01); if (S.omega < .6) S.omega = .6; } const left = Math.max(0, S.stop.at - S.turn), w = Math.max(Math.min(S.omega, Math.sqrt(2 * S.stop.a * left)), left > 1e-4 ? .5 : 0); if (w * dt >= left) { S.turn = S.stop.at; S.omega = 0; } else { S.omega = w; S.turn += w * dt; } drag(dt, grade); }
    else { S.stop = null; const want = S.rpm / 60 * TAU; S.omega = toward(S.omega, want, dt, .32); if (Math.abs(S.omega - want) < 1e-3) S.omega = want; if (S.omega * c >= S.v - 1e-9) { S.v = Math.min(S.omega * c, Math.abs(want * c - S.v) < .002 ? want * c : S.v + (want * c - S.v) * (1 - Math.exp(-dt / (S.road ? 1.1 : .7)))); S.omega = S.v / c; } else { drag(dt, grade); S.v = Math.max(S.v, Math.min(S.omega * c, S.v + 1)); } S.turn += S.omega * dt; }
    if (S.v < .02 && S.omega === 0) S.v = 0;
    const da = S.v / WHEEL * dt, dturn = S.turn - last, pull = dturn / TAU * 46 / real, dring = pull > 0 ? dturn * links(pull) / pull : dturn; S.wheel += da; S.dist += da * RADIUS; S.ring += dring; if (!S.gym) S.run += dring / TAU * lerp(G.FRONT[S.f[0]], G.FRONT[S.f[1]], ss(0, 1, S.f[2])) * G.P; S.engaged = !S.coast && !S.rest && Math.abs(S.omega * c - S.v) < .01;
    
    if (!S.gym) {
    const dlink = dturn / TAU * 46; S.run += G.ringOff(gears(), S.ring, S.run) * G.P * (1 - Math.exp(-dlink / 5)); const spun = S.run / G.P * TAU / lerp(G.TEETH[S.b[0]], G.TEETH[S.b[1]], ss(0, 1, S.b[2]));
    S.cog = (S.cog ?? spun) + (dring * r); S.slip += G.cogOff(gears(), S.cog + S.slip, S.run) * (1 - Math.exp(-dlink / 5));
    
    for (const [g, want, n, t] of [[S.f, S.wantF, 27, .32], [S.b, S.wantB, 15, .20]]) { if (g[2] < 1) g[2] = Math.min(1, g[2] + Math.min(dlink / n, dt / t)); else { g[0] = g[1]; if (want !== g[1] && S.omega > 1.2 && !S.coast && !S.rest) { g[1] += Math.sign(want - g[1]); g[2] = 0; } } } }
    
    if (S.w >= 1) { S.from = S.to; if (S.thirsty && S.sip === null) { if (S.to.kind === 'seat' && S.to.hands === 'hoods') { if (still()) { S.sip = .001; S.thirsty = false; } else S.rest = true; } else if (S.goal.kind !== 'seat' || S.goal.hands !== 'hoods') ask({ kind: 'seat', hands: 'hoods' }); }
      const n = S.sip === null ? next() : null; if (n) { const rise = upNow(n.kind) !== upNow(S.to.kind); 
        if (!rise || S.omega < 1 || Math.floor((S.turn - PI / 6) / PI) !== Math.floor((last - PI / 6) / PI)) { S.to = n; S.w = 0; S.rise = rise; } } }
    if (S.w < 1) S.w = Math.min(1, S.w + (S.rise ? clamp(dturn / (1.5 * PI), dt / 1.7, dt / .55) : dt / (S.from.hands === S.to.hands ? .8 : 1.35)));
    
    if (S.sip !== null) { const t = S.sip, wait = t > 4.30 && t < 4.40 && !still(); if (!wait) S.sip += dt; S.rest = t < 1.45 || (t > 3.75 && t < 6.25); if (S.sip >= D.SIP.end) { S.sip = null; S.rest = false; } }
    S.level = toward(S.level, S.coast || S.rest ? 1 : 0, dt, .16); S.climb = toward(S.climb, S.road && S.to.kind === 'seat' ? ss(2, 8, S.slope) : 0, dt, .5); S.push = toward(S.push, S.coast || S.rest || S.rpm < 5 ? 0 : clamp(.40 + (S.gym ? .05 * (S.set.load - 8) : S.road ? .06 * S.slope : .025 * (S.virtual - 12)) + (upNow(S.to.kind) ? .3 : 0), .1, 1), dt, .4);
    if (S.coast && S.v < 2.6 && S.road && S.wantSlope > -1.5) { S.coast = false; S.ended = true; }
    const see = S.v / WHEEL * S.pace; S.eye += seen(see) * real; S.blur = ss(4.5, 10, see); }
  function drag(dt, grade) { if (S.halt) { S.v = Math.max(Math.min(S.v, S.halt), S.v - 2.2 * dt); return; } const k = Math.sin(Math.atan(grade)); S.v = Math.max(0, S.v - (S.road ? 9.81 * (k + CRR) + AIR * S.v * S.v : .55 + .02 * S.v) * dt); }
  const q = () => ({ turn: S.turn, ring: S.ring, run: S.run, angle: S.cog + S.slip, wheel: S.wheel, eye: S.eye, dist: S.dist, gears: gears(), from: S.from, to: S.to, w: S.w, road: S.road, push: S.push, climb: S.climb, level: S.level, sip: S.sip, slope: S.slope, blur: S.blur, kit: S.kit, gym: S.gym, set: S.set });
  return Object.assign(S, { step, q, ask, drink, ratio, busy: () => (S.pace > 0 || S.paceTo > 0) && (S.v > 0 || S.omega > 0 || S.w < 1 || S.sip !== null || S.rpm > 0 || S.slope !== S.wantSlope || S.pace !== S.paceTo || !!next()), kmh: () => S.v * 3.6, cadence: () => S.omega / TAU * 60 }); }
Object.assign(Bike, { sim, seen, links, ROUND, VIRTUAL });
})();



(() => {
const { B, k, SADDLE, curve } = Bike, D = Bike.rider, { part, add, sub, mul, R, rx, mm, mv, at, tr, REST, lerp, clamp, ss, len, norm, orth, mirror } = Motion.kit, PI = Math.PI, sin = Math.sin, cos = Math.cos, ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const put = (type, t = [0, 0, 0], a = 0) => ({ type, M: { R: mm(rx(a), [[k, 0, 0], [0, k, 0], [0, 0, k]]), t: B(t) } }), both = f => [-1, 1].flatMap(f), ORANGE = 17, IRON = 5, DARK = 10, PAD = 8, FRAME = 9, GREY = 44, BLACK = 42;
 
const postZ = (y, b, a) => -(y - b) * Math.tan(a) - .030, OVER = D.HY - k * SADDLE.top;   
const crankPart = (name, len0, x) => { const arm = s => ['p', [[s * (x - .002), s * .022, 0], [s * (x - .002), s * .014, 0], [s * (x - .001), -s * .05, 0], [s * x, -s * (len0 - .03), 0], [s * x, -s * (len0 + .008), 0], [s * x, -s * (len0 + .018), 0]], [[.004, .014], [.007, .023], [.007, .018], [.007, .015], [.007, .015], [.004, .008]], DARK, 16]; part(name, [arm(1), arm(-1), ['c', [-x, 0, 0], [x, 0, 0], .014, DARK], ...both(s => [['c', [s * (x + .001), 0, 0], [s * (x + .0065), 0, 0], .012, IRON]])]); };
 
const pedalPart = (name, strap) => { const p = [['c', [-.062, 0, 0], [.045, 0, 0], .0065, IRON], ['b', [0, .004, .002], [.092, .018, .092], DARK, .006]]; if (strap) p.push(curve(['p', [[-.058, .006, .006], [-.068, .042, .004], [-.060, .090, .002], [0, .122, 0], [.060, .090, .002], [.068, .042, .004], [.058, .006, .006]], [[.0026, .0130]], BLACK, 10])); part(name, p); part(name + '_r', p.map(([t, a, b, ...r]) => t === 'c' ? [t, [-a[0], a[1], a[2]], [-b[0], b[1], b[2]], ...r] : t === 'p' ? [t, a.map(v => [-v[0], v[1], v[2]]), b, ...r] : [t, a, b, ...r])); };
pedalPart('gy_pedal', true);
 
const saddle = (name, w, tail, thick) => { const Z = t => lerp(.115, tail, 1 - t), W = [[0, .050, .008, .012], [.05, .088, .016, .006], [.20, .100, .024, 0], [.40, .088, .026, 0], [.58, .052, .024, .001], [.78, .031, .020, .001], [.94, .022, .016, 0], [1, .010, .008, -.006]]; part(name, [['p', W.map(([t, , h, d]) => [0, -h * thick + d, Z(t)]), W.map(([, a, h]) => [a * w, h * thick]), PAD, 28], ['p', [[0, -.050 * thick, tail + .045], [0, -.053 * thick, -.03], [0, -.048 * thick, .05]], [[.030 * w, .010]], DARK, 14], ['b', [0, -.052 * thick - .018, -.045], [.050, .030, .070], DARK, .006]]); };
saddle('gy_saddle', 1.30, -.195, 1.5); saddle('sp_saddle', .80, -.165, 1.15);
const foot = (z, w, m = FRAME) => [['p', [[-w, .040, z], [-w + .03, .042, z], [0, .046, z], [w - .03, .042, z], [w, .040, z]], [[.022, .020], [.028, .026], [.030, .028], [.028, .026], [.022, .020]], m, 18], ...both(s => [['b', [s * (w - .045), .010, z], [.075, .020, .070], BLACK, .005]])];

 
const UPR = { name: 'upright', m: { bb: [0, .300, 0], crank: .170, q: .142, tilt: 0 }, slope: 17.6 * R, saddle: [.62, .78], bar: [1.02, 1.24], lean: 156, start: { saddle: .738, bar: 1.13, load: 8 }, gear: 6 };
{ crankPart('gy_crank', UPR.m.crank, .071); const y = .300, big = [0, y + .035, .40], disc = (c, r, w, m) => ['l', [[-w, .0005], [-w, r - .035], [-w + .014, r - .006], [-w + .030, r], [w - .030, r], [w - .014, r - .006], [w, r - .035], [w, .0005]], m, c, 64];
  const p = [...foot(-.44, .27), ...foot(.62, .27), ['b', [0, .062, .09], [.075, .050, 1.06], FRAME, .012], ['b', [0, .150, .35], [.070, .15, .12], FRAME, .012], ['b', [0, .150, -.05], [.070, .15, .12], FRAME, .012]];
  p.push(disc(big, .235, .060, DARK), disc([0, y, 0], .125, .056, DARK), ['p', [[0, y + .008, -.02], [0, y + .010, .06], [0, y + .020, .20], [0, y + .030, .34]], [[.053, .118], [.054, .135], [.056, .185], [.056, .222]], DARK, 40]);
  p.push(['l', [[-.0625, .150], [-.0625, .172], [-.060, .174]], ORANGE, big, 64], ['l', [[.060, .174], [.0625, .172], [.0625, .150]], ORANGE, big, 64]);
  p.push(['p', [[0, .34, postZ(.34, y, UPR.slope)], [0, .60, postZ(.60, y, UPR.slope)]], [[.030, .038], [.028, .034]], FRAME, 20], ['c', [-.050, .565, postZ(.565, y, UPR.slope)], [-.026, .565, postZ(.565, y, UPR.slope)], .017, ORANGE], ['p', [[0, .50, .335], [0, .80, .400], [0, .86, .412]], [[.034, .044], [.030, .038], [.030, .038]], FRAME, 20], ['c', [-.055, .815, .403], [-.028, .815, .403], .017, ORANGE]);
  for (const s of [-1, 1]) p.push(['c', [s * .27, .038, .655], [s * .235, .038, .655], .034, BLACK]); part('gy_base', p);
  part('gy_post', [['p', [[0, -.060, 0], [0, -.52, 0]], [[.0195, .0240]], IRON, 18]]);
  
  const H = s => curve(['p', [[0, -.020, .105], [s * .10, -.012, .090], [s * .165, 0, .030], [s * .215, .004, .004], [s * .290, .010, -.004], [s * .325, .024, .034], [s * .322, .062, .118], [s * .300, .086, .165]], [.0135, .0135, .0150, .0165, .0165, .0165, .0165, .0150], BLACK, 16]);
  part('gy_bar', [H(1), H(-1), ['p', [[0, -.42, .062], [0, -.16, .098], [0, -.02, .108], [0, .10, .128]], [[.022, .030], [.022, .030], [.026, .030], [.026, .022]], FRAME, 18], ['b', [0, .165, .150], [.27, .19, .045], DARK, .012, -24], ['b', [0, .170, .127], [.225, .145, .006], BLACK, .002, -24]]);
  const G = (x, y) => add([0, .170, .1235], mv(rx(-24 * R), [x, y, 0])); for (let i = 0; i < 10; i++) part('gy_led' + i, [['b', G(-.090 + i * .020, -.040 + .0042 * i), [.013, .022 + .0085 * i, .004], ORANGE, .001, -24]]); }
 
const SP = { name: 'spin', m: { ...D.BIKE, tilt: 0 }, slope: 17.4 * R, saddle: [.62, .78], bar: [1.00, 1.10], start: { saddle: SADDLE.top - D.BIKE.bb[1], bar: 1.02, load: 8 }, gear: 3.6, places: ['mid', 'horn'] }, FW = [0, .300, .505], FR = .228, AHEAD = .115, barZ = y => .235 + (y - .90) * .38;   
{ crankPart('sp_crank', SP.m.crank, .061); const y = SP.m.bb[1], p = [...foot(-.50, .27, DARK), ...foot(.70, .27, DARK), ['b', [0, .066, .10], [.070, .045, 1.20], FRAME, .010]];
  p.push(['p', [[0, .075, -.36], [0, .36, -.13], [0, .56, .02], [0, .80, .200]], [[.026, .040], [.028, .046], [.028, .044], [.030, .044]], FRAME, 20], ['p', [[0, .22, postZ(.22, y, SP.slope)], [0, .60, postZ(.60, y, SP.slope)]], [[.027, .034]], FRAME, 18], ['p', [[0, y, -.02], [0, .45, .10], [0, .60, .07]], [[.022, .032], [.022, .028], [.022, .026]], FRAME, 16]);
  for (const s of [-1, 1]) p.push(['p', [[s * .024, .80, .215], [s * .048, .66, .330], [s * .058, .44, .430], [s * .058, .30, .505], [s * .054, .16, .600], [s * .030, .062, .690]], [[.010, .030], [.010, .028], [.010, .026], [.012, .030], [.010, .026], [.010, .022]], FRAME, 14], ['c', [s * .036, FW[1], FW[2]], [s * .074, FW[1], FW[2]], .021, DARK], ['c', [s * .27, .038, .735], [s * .235, .038, .735], .034, BLACK]);
  p.push(['p', [[0, .72, barZ(.72)], [0, .90, barZ(.90)]], [[.030, .036]], FRAME, 18], ['c', [-.050, .565, postZ(.565, y, SP.slope)], [-.024, .565, postZ(.565, y, SP.slope)], .017, ORANGE], ['c', [-.055, .845, barZ(.845)], [-.028, .845, barZ(.845)], .017, ORANGE]);
  
  p.push(['l', [[-.052, .0005], [-.052, .095], [-.046, .104], [-.034, .104], [-.034, .0005]], DARK, [0, y, 0], 44], ['l', [[-.052, .0005], [-.052, .058], [-.046, .066], [-.034, .066], [-.034, .0005]], DARK, FW, 36], ['p', [[-.043, y + .004, .02], [-.043, y + .010, .25], [-.043, FW[1] + .002, .48]], [[.0088, .1000], [.0088, .0830], [.0088, .0640]], DARK, 12]); part('sp_base', p);
  part('sp_post', [['p', [[0, -.060, 0], [0, -.52, 0]], [[.0185, .0230]], IRON, 18]]);
  const wheel = [['l', [[-.011, .034], [-.011, FR - .055], [-.018, FR - .045], [-.018, FR - .004], [-.014, FR], [.014, FR], [.018, FR - .004], [.018, FR - .045], [.011, FR - .055], [.011, .034]], IRON, [0, 0, 0], 72], ['c', [-.036, 0, 0], [.036, 0, 0], .036, DARK]]; part('sp_fly0', wheel); part('sp_fly', [...wheel, ...both(s => Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3; return ['c', [s * .0095, .105 * cos(a), .105 * sin(a)], [s * .0125, .105 * cos(a), .105 * sin(a)], .034, DARK]; }))]);
  
  part('sp_brake', [...both(s => [['p', [-24, -12, 0, 12, 24].map(d => [s * .0275, (FR - .016) * cos(d * R) - FR, (FR - .016) * sin(d * R)]), [[.0045, .022]], ORANGE, 10]]), ['b', [0, .020, 0], [.064, .018, .070], DARK, .004], ['c', [0, .020, 0], [0, .16, -.10], .0065, IRON]]); part('sp_knob', [['c', [0, 0, 0], [0, .050, 0], .010, IRON], ['l', [[0, .0005], [0, .0005]], ORANGE, [0, 0, 0], 8], ['b', [0, .062, 0], [.046, .026, .046], ORANGE, .008]]);
  const h = s => [curve(['p', [[s * .02, 0, 0], [s * .11, 0, 0], [s * .180, .001, .008], [s * .208, .008, .034], [s * .216, .030, .068], [s * .215, .072, .118], [s * .211, .116, .168]], .0160, BLACK, 16])]; part('sp_bar', [...h(1), ...h(-1), ['b', [0, -.014, -.050], [.056, .034, .185], DARK, .008], ['p', [[0, -.02, -AHEAD - .0076], [0, -.30, -AHEAD - .114]], [[.019, .024]], IRON, 18]]); }
 
const REC = { name: 'recumbent', m: { bb: [0, .400, .46], crank: .170, q: .142, tilt: 62 * R, quiet: .55 }, saddle: [.66, .83], bar: [18, 38], start: { saddle: .800, bar: 27, load: 8 }, gear: 6 }, PAN = .470;
{ crankPart('rc_crank', REC.m.crank, .071); const [, y, z] = REC.m.bb, c = [0, y + .01, z + .185], disc = (q, r, w, m) => ['l', [[-w, .0005], [-w, r - .035], [-w + .014, r - .006], [-w + .030, r], [w - .030, r], [w - .014, r - .006], [w, r - .035], [w, .0005]], m, q, 64];
  const p = [...foot(-.74, .29), ...foot(.76, .27), ['b', [0, .070, .01], [.090, .055, 1.48], FRAME, .012], ['b', [0, .185, -.36], [.070, .040, .62], IRON, .006, 0], ['b', [0, .125, -.60], [.070, .10, .07], FRAME, .008], ['b', [0, .125, -.10], [.070, .10, .07], FRAME, .008], ['b', [0, .165, z + .10], [.080, .18, .18], FRAME, .012]];
  p.push(disc(c, .205, .060, DARK), disc([0, y, z], .125, .056, DARK), ['p', [[0, y, z - .02], [0, y + .002, z + .06], [0, y + .008, z + .15]], [[.053, .118], [.054, .150], [.056, .194]], DARK, 40], ['l', [[-.0625, .125], [-.0625, .145], [-.060, .147]], ORANGE, c, 64], ['l', [[.060, .147], [.0625, .145], [.0625, .125]], ORANGE, c, 64]);
  p.push(['p', [[0, y + .16, z + .13], [0, .90, z + .055], [0, 1.03, z + .035]], [[.028, .038], [.026, .034], [.026, .030]], FRAME, 18], ['b', [0, 1.095, z + .035], [.27, .19, .045], DARK, .012, -14], ['b', [0, 1.099, z + .0115], [.225, .145, .006], BLACK, .002, -14]); for (const s of [-1, 1]) p.push(['c', [s * .27, .038, .795], [s * .235, .038, .795], .034, BLACK], ['p', [[s * .02, .985, z + .03], [s * .16, .985, z - .01], [s * .22, .995, z - .06]], .0130, BLACK, 14]); part('rc_base', p);
  const G = (x, y0) => add([0, 1.099, z + .0080], mv(rx(-14 * R), [x, y0, 0])); for (let i = 0; i < 10; i++) part('rc_led' + i, [['b', G(-.090 + i * .020, -.040 + .0042 * i), [.013, .022 + .0085 * i, .004], ORANGE, .001, -14]]);
  
  part('rc_seat', [['b', [0, -.030, .10], [.40, .075, .42], PAD, .028, -6], ['b', [0, -.078, .08], [.32, .030, .34], FRAME, .006, -6], ['b', [0, -.170, .05], [.11, .16, .16], FRAME, .010], ['b', [0, -.250, .05], [.12, .050, .20], DARK, .008], ['c', [-.10, -.205, .16], [-.16, -.205, .20], .011, ORANGE], ...both(s => [curve(['p', [[s * .15, -.082, .08], [s * .225, -.080, .09], [s * .262, -.045, .10], [s * .268, .020, .125], [s * .268, .085, .150], [s * .268, .115, .162]], [.013, .013, .013, .0165, .0165, .0150], BLACK, 16])]), ['b', [0, -.052, -.13], [.30, .040, .10], FRAME, .008]]);
  part('rc_back', [['b', [0, .335, -.036], [.37, .50, .070], PAD, .030], ['b', [0, .30, -.080], [.27, .40, .020], FRAME, .006], ['p', [[0, -.02, -.080], [0, .30, -.092]], [[.030, .016]], FRAME, 14]]); }

 
 
const leanFor = (o, grip, cl, want, lo, hi, fore = REST.fore) => { const L = Math.sqrt(REST.upper ** 2 + fore ** 2 - 2 * REST.upper * fore * cos(want * R)), f = c => len(sub(grip, D.shoulderOf(D.trunkAt({ ...D.NONE, ...o, ...o.of(c) }), cl))) - L; let a = lo, b = hi; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return (a + b) / 2; };
const gripAt = (P, set) => add(P, [0, set.bar, 0]);
const UPRIGHT = { p: 28, c: 35, h: 8, z: -.068 };   
function rigOf(name, set) {
  if (name === 'upright') { const g = [.250, set.bar + .006, .335], z = -set.saddle * Math.tan(UPR.slope), y = B([0, UPR.m.bb[1] + set.saddle, 0])[1] + OVER, hand = { grip: B(g), thumb: norm([-1, -.10, .10]) }, cl = [0, 8], of = c => ({ p: c * .62, c, h: 4 + c * .12 }), c = leanFor({ y, z: z * k, of }, hand.grip, cl, 148, -4, 55);
    return { m: UPR.m, hands: () => hand, hip: [y, z * k], seat: (q, a, w) => ({ ...of(c), cl, pole: [.45, -1, -.35], y, z: z * k, ...sway(a, w) }), kit: 0 }; }
  if (name === 'spin') { const y = B([0, SP.m.bb[1] + set.saddle, 0])[1] + OVER, z = -(set.saddle * Math.tan(SP.slope)) * k, up = set.bar, bz = barZ(up) + AHEAD, S = { mid: { grip: B([.140, up, bz + .003]), thumb: [-1, 0, 0] }, horn: { grip: B([.215, up + .072, bz + .118]), thumb: norm([-.05, .66, .75]) } }    , cl = [0, 11], of = c => ({ p: c * .74, c, h: 9 + c * .1 }), c = { mid: leanFor({ y, z, of }, S.mid.grip, cl, 150, 10, 75), horn: leanFor({ y, z, of }, S.horn.grip, cl, 150, 10, 75) };
    return { m: SP.m, hands: n => S[n], seat: (q, a, w) => ({ ...of(c[q.hands]), cl, pole: [.42, -1, -.15], y, z, ...sway(a, w) }), up: UPRIGHT, kit: 1 }; }
  const z = REC.m.bb[2] - set.saddle, back = set.bar, y = PAN * k + .092, cl = [-3, -2], grip = B([.268, PAN + .058, z + .140]);
  return { m: REC.m, hands: () => ({ grip, thumb: norm([0, .93, .36]) }), seat: (q, a, w) => ({ p: -back + 2, c: -back, h: -4 - back * .12, cl, pole: [.55, -.35, -1], y, z: z * k, wide: .05, ...sway(a, w, .5) }), guard: false, kit: 0 }; }
const sway = (a, w, f = 1) => { const s = (.25 + 1.0 * (w.push ?? .4)) * f; return { x: -.004 * s * sin(a - .2), roll: -.8 * s * cos(a), cr: .5 * s * cos(a - .3), cy: .8 * s * sin(a) }; };
const MACH = { upright: UPR, spin: SP, recumbent: REC }, memo = {}, rig = (n, s) => { const key = [n, s.saddle.toFixed(4), s.bar.toFixed(4)].join(); if (memo.key !== key) { memo.key = key; memo.rig = rigOf(n, s); } return memo.rig; };
 
function bendOf(name, set) { const r = rig(name, set); let most = 0; for (let i = 0; i < 24; i++) { const s = D.body({ turn: i * PI / 12, rig: r, to: { kind: 'seat', hands: 'horn' }, push: 0, guard: false }); most = Math.max(most, s.right.kneeAngle); } return 180 - most; }
function gymPose(q) {
  const M = MACH[q.gym], S = q.set, r = rig(q.gym, S), s = D.body({ ...q, rig: r, road: 0, guard: r.guard }), L = q.turn + PI, blur = q.blur || 0, g = [], ped = ['gy_pedal', 'gy_pedal_r'], m = M.m, level = clamp(S.load, 1, 20);
  const feet = names => [L, q.turn].forEach((a, i) => g.push(put(names[i], D.spindle(m, a, i ? -m.q : m.q), s.slope[i] * R)));
  if (q.gym === 'upright') { const z = -S.saddle * Math.tan(UPR.slope), y = m.bb[1] + S.saddle; g.push(put('gy_base'), put('gy_crank', m.bb, q.turn), put('gy_saddle', [0, y, z + .012]), put('gy_post', [0, y, z - .030], -UPR.slope), put('gy_bar', [0, S.bar, .340])); for (let i = 0; i < Math.round(level / 2); i++) g.push(put('gy_led' + i, [0, S.bar, .340])); feet(ped); }
  else if (q.gym === 'spin') { const z = -S.saddle * Math.tan(SP.slope), y = m.bb[1] + S.saddle, top = [0, S.bar, barZ(S.bar) + AHEAD]; g.push(put('sp_base'), put('sp_crank', m.bb, q.turn), put('sp_saddle', [0, y, z + .012]), put('sp_post', [0, y, z - .030], -SP.slope), put('sp_bar', top), put(blur > .45 ? 'sp_fly0' : 'sp_fly', FW, q.wheel), put('sp_brake', add(FW, mv(rx(-18 * R), [0, FR + lerp(.036, .008, level / 20), 0])), -18 * R)); const K = { type: 'sp_knob', M: { R: mm(rx(30 * R), mm(Motion.kit.ry(level * .7), [[k, 0, 0], [0, k, 0], [0, 0, k]])), t: B([0, .735, .245]) } }; g.push(K); feet(['bk_pedal', 'bk_pedal_r']); }
  else { const z = m.bb[2] - S.saddle; g.push(put('rc_base'), put('rc_crank', m.bb, q.turn), put('rc_seat', [0, PAN, z]), put('rc_back', [0, PAN + .012, z - .118], -S.bar * R)); for (let i = 0; i < Math.round(level / 2); i++) g.push(put('rc_led' + i)); feet(ped); }
  s.gear = g; return Object.assign(s, { open: [s.joints.palm || 0, s.right.palm || 0], toe: [0, 0], kit: r.kit, breath: Motion.puff(q.turn / 6 / Math.PI), nopeak: 0, slide: 0 }); }
const LOAD = { quad: 1, glute: 1, ham: .6, calf: .6 }, EX = (name, cam) => ({ name, floor: 1, shader: 'SPORT', wear: 'trainer', load: LOAD, cam, kg: { how: '', bar: 0, start: 0 } });
Motion.EX.bike_upright = EX('Szobabicikli', { yaw: -72, pitch: 7, c: [0, .950, .06], h: 2.12, w: 1.90 }); Motion.EX.bike_spin = EX('Spinning kerékpár', { yaw: -72, pitch: 7, c: [0, .945, .10], h: 2.08, w: 1.95 }); Motion.EX.bike_recumbent = EX('Fekvőkerékpár', { yaw: -72, pitch: 9, c: [0, .66, .02], h: 1.60, w: 2.05 });
Object.assign(Bike, { gymPose, MACH, bendOf });
})();

Motion.join("bike", {"bike":{"glute":0.6,"ham":0.6,"calf":0.6,"quad":1},"bike/trainer":{"glute":0.6,"ham":0.6,"calf":0.6,"quad":1},"bike/gym":{"glute":0.6,"ham":0.6,"calf":0.6,"quad":1},"single_leg_pedal":{"shin":0.6,"calf":0.6,"quad":1,"ham":1},"spin_up":{"ham":0.6,"calf":0.6,"quad":1},"low_cadence":{"ham":0.6,"quad":1,"glute":1}});
