"use strict";


const TREND = (() => {
  const css = document.createElement("style"); css.textContent = `.hy-g{height:210px;touch-action:pan-y;cursor:crosshair;border-radius:8px}.hy-g:focus-visible{outline:3px solid var(--c-blue)}.hy-g svg{display:block;width:100%;height:100%;overflow:visible}
.hy-g text{font:500 12px var(--sans);fill:var(--muted)}.hy-g .gr{stroke:var(--line)}.hy-g .ln{fill:none;stroke:var(--poster-strength);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.hy-g .pt{fill:var(--poster-strength);stroke:var(--surface);stroke-width:2}.hy-g .on{fill:var(--fg);stroke:var(--surface);stroke-width:2}.hy-g .cr{stroke:var(--fg)}`; document.head.append(css);
  return (W, P, { least, whole, gap, low = 0, num, months: names, day }) => {
    const H = 210, lo = Math.min(...P.map(p => p.v)), hi = Math.max(...P.map(p => p.v)), raw = Math.max(hi - lo, least) / 3, ten = 10 ** Math.floor(Math.log10(raw)), by = Math.max(whole ? 1 : 0, [1, 2, 2.5, 5, 10].map(q => q * ten).find(q => q >= raw - 1e-9));
    let a = Math.floor(lo / by + 1e-9) * by, b = Math.ceil(hi / by - 1e-9) * by; if (a === b) { a = Math.max(0, a - by); b += by; }
    const ticks = []; for (let v = a; v <= b + 1e-9; v += by) ticks.push(v); const left = 12 + 7 * Math.max(...ticks.map(v => num(v).length)), t0 = low || P[0].t, t1 = low ? Date.now() : P.at(-1).t, x = t => left + 6 + (t - t0) / (t1 - t0 || 1) * (W - left - 14), y = v => H - 26 - (v - a) / (b - a) * (H - 36);
    const months = [], n = new Date(t0), span = (t1 - t0) / 864e5 / 30.4, step = [1, 2, 3, 6, 12, 24].find(q => span / q * 46 <= W - left) || 60; for (let d = new Date(n.getFullYear(), n.getMonth() + 1, 1); d <= t1; d.setMonth(d.getMonth() + 1)) if ((d.getFullYear() * 12 + d.getMonth()) % step === 0) months.push([d.getTime(), d.getMonth() ? names[d.getMonth()] : d.getFullYear()]);
    const marks = months.length > 1 ? months : [[t0, day(t0)], [t1, day(t1)]];
    let line = ""; P.forEach((p, i) => { line += `${i && p.t - P[i - 1].t <= gap ? "L" : "M"}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`; });
    const lone = i => (!i || P[i].t - P[i - 1].t > gap) && (i === P.length - 1 || P[i + 1].t - P[i].t > gap), every = P.length * 12 < W - left, X = P.map(p => [x(p.t), y(p.v)]);
    return { X, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">${ticks.map(v => `<line class="gr" x1="${left}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${left - 6}" y="${y(v) + 4}" text-anchor="end">${num(v)}</text>`).join("")}
  ${marks.map(([t, s], i) => { const p = x(t); return `<text x="${Math.min(p, W)}" y="${H - 6}" text-anchor="${p > W - 24 ? "end" : months.length > 1 && i || p > left + 24 ? "middle" : "start"}">${s}</text>`; }).join("")}<path class="ln" d="${line}"/>${X.map(([p, q], i) => every || lone(i) ? `<circle class="pt" cx="${p}" cy="${q}" r="5"/>` : "").join("")}<line class="cr" id="pc" y1="${H - 26}"/><circle class="on" id="pd" r="6"/></svg>` };
  };
})();

"use strict";


window.TIQ_PAST = (() => {
  const DAY = 864e5, GAP = STALE * DAY, FIRST = 10, MORE = 20;   
  let at = null, L = [], P = [];   
  const css = document.createElement("style"); css.textContent = `.hy-p{display:flex;gap:6px;flex-wrap:wrap}.hy-p .btn{min-height:44px;padding:4px 14px;background:var(--bg);font-size:14px;border-radius:999px}.hy-p .btn[aria-pressed=true]{background:var(--fg);color:var(--surface)}
.hy-v{display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap;line-height:1.25}.hy-v b{font-size:40px}
#pq,#ph{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}#pq:empty{display:none}
.hy-r{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px}.hy-r button{appearance:none;border:0;width:100%;min-height:58px;background:var(--bg);border-radius:14px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;line-height:1.3}.hy-r button>span:last-child{text-align:right}.hy-r .d{font-size:22px}
.past.hy-l{margin:0}.past.hy-l .row{grid-template-columns:minmax(0,1fr) auto}.hy-s{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:2px 14px;font-variant-numeric:tabular-nums}.hy-s span{white-space:nowrap}.hy-s em{font-style:normal;font-size:12px;font-weight:600;background:var(--poster-strength);color:var(--poster-strength-ink);border-radius:999px;padding:1px 8px;margin-left:6px}`; document.head.append(css);
  const pill = (a, v, name, on) => `<button type="button" class="btn" data-a="${a}" data-v="${v}" data-k="${a}${v}" aria-pressed="${on}">${name}</button>`, nb = s => s.replace(/ /g, "\u00a0");

   
  function times(k) {
    const e = E[k], best = {}, out = [];
    for (const x of everyOne(logbook()).reverse()) {
      const sets = [], nth = [], day = {}, notes = [];
      (x.detail || []).forEach((d, i) => {
        if (d[0] !== k) return; nth.push(i + 1); if (d[4]) notes.push(d[4]); const said = setsText(e, d[2], d[3]), own = d[2].map((s, j) => ({ s, t: said[j], w: s[0], r: Math.min(...s.slice(1)) }));
        (day[extra(e) && !own.some(y => y.w) ? "bw" : "kg"] ??= []).push(...own); sets.push(...own);
      });
      if (!sets.length) continue;
      for (const [q, l] of Object.entries(day)) { const was = best[q]; let top = was || l[0]; for (const y of l) if (beats([y.w, y.r], [top.w, top.r], e)) top = y; if (was && top !== was) top.best = 1; best[q] = top; }
      out.push({ id: x.id, t: Date.parse(x.start), start: x.start, name: x.name, nth, of: x.detail.length, sets, notes });
    }
    return out;
  }
  

   
  function measures(k) {
    const e = E[k], kg = v => `${dec(v)} kg`, most = (l, f) => l.length ? Math.max(...l.map(f)) : null, least = x => Math.min(...x.sets.map(y => y.w)), heavy = L.some(x => x.sets.some(y => y.w)), reps = ["reps", "Ismétlés", "Legtöbb ismétlés", x => most(x.sets, y => y.r), v => `${v} ismétlés`];
    if (e.time) return [["time", "Idő", "Leghosszabb tartás", x => most(x.sets, y => y.r), v => `${v} mp`]];
    if (e.mode === "assist") return [["help", "Segítség", isBand(e) ? "Leggyengébb segítő szalag" : "Legkisebb segítség", least, kg]];
    if (!heavy) return [reps];
    const top = ["top", "Legnagyobb súly", isBand(e) ? "Legerősebb szalag" : extra(e) ? "Legnagyobb pluszsúly" : "Legnagyobb súly", x => most(x.sets, y => y.w), v => (extra(e) ? "+" : "") + kg(v)];
    if (extra(e)) return [["top", "Pluszsúly", ...top.slice(2)], ["reps", "Ismétlés", "Legtöbb ismétlés testsúllyal", x => most(x.sets.filter(y => !y.w), y => y.r), reps[4]]].filter(m => L.some(x => m[3](x) !== null));
    const est = ["est", "Becsült maximum", "Becsült maximum (1RM)", x => half(Math.max(0, ...x.sets.map(y => estimate(e, y.w, y.r) ?? 0))) || null, kg];
    return L.some(x => est[3](x)) ? [est, top] : [top];
  }
  const SPANS = { q: ["3 hónap", 3], y: ["1 év", 12], all: ["Összes", 0] };
  const from = () => { const m = SPANS[at.span][1]; if (!m) return 0; const d = new Date(), day = d.getDate(); d.setHours(0, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() - m); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d.getTime(); };
  const measure = () => { const l = measures(at.k); return l.find(m => m[0] === at.what) || l[0]; };
  const date = t => big(dayOf(t));

   
  let X = [], on = -1;
  function chart() {   
    const box = $("#pg"), M = measure(); if (!box) return; const low = from(); P = L.filter(x => x.t >= low).map(x => ({ t: x.t, v: M[3](x) })).filter(p => p.v !== null); on = P.length - 1; box.hidden = P.length < 2; say(); if (P.length < 2) return;
    const kg = ["est", "top", "help"].includes(M[0]), got = TREND(box.clientWidth, P, { least: kg ? 5 : 2, whole: !kg, gap: GAP, low, num: dec, months: MON, day: dayOf }); X = got.X; box.innerHTML = got.svg; say();
  }
  function say() {   
    const M = measure(), p = P[on], v = $("#pv"); v.innerHTML = p ? `<b class="d">${nb(M[4](p.v))}</b><span>${M[2]}<br><span class="lo">${date(p.t)}</span></span>` : `<span class="lo">${L.length ? "Az időszakban nincs ilyen adat." : ""}</span>`;
    const box = $("#pg"); if (!p || box.hidden) return; box.setAttribute("aria-valuemax", P.length - 1); box.setAttribute("aria-valuenow", on); box.setAttribute("aria-valuetext", `${date(p.t)} ${M[4](p.v)}`);
    const c = $("#pc"), d = $("#pd"); if (!c) return; const [x, y] = X[on]; c.setAttribute("x1", x); c.setAttribute("x2", x); c.setAttribute("y2", y); d.setAttribute("cx", x); d.setAttribute("cy", y);
  }
  const mark = i => { i = Math.max(0, Math.min(P.length - 1, i)); if (i !== on) { on = i; say(); } };
  const near = ev => { const box = ev.target.closest?.("#pg"); if (!box || box.hidden || !X.length) return; const x = ev.clientX - box.getBoundingClientRect().left; mark(X.reduce((b, p, i) => Math.abs(p[0] - x) < Math.abs(X[b][0] - x) ? i : b, 0)); };
  dlg.addEventListener("pointermove", near); dlg.addEventListener("pointerdown", near);
  dlg.addEventListener("pointerout", ev => { if (ev.pointerType === "mouse" && ev.target.closest?.("#pg") && !ev.relatedTarget?.closest?.("#pg")) mark(P.length - 1); });
  dlg.addEventListener("keydown", ev => { const to = { ArrowLeft: on - 1, ArrowRight: on + 1, Home: 0, End: P.length - 1 }[ev.key]; if (ev.target.id === "pg" && to !== undefined) { mark(to); ev.preventDefault(); } });
  let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; if (dlg.open && $("#pg")) chart(); } });

   
  function byReps(k) {
    const e = E[k], got = {}; if (e.time) return ""; const help = e.mode === "assist";
    for (const x of L) for (const y of x.sets) if (y.w && y.r && (!got[y.r] || (help ? y.w < got[y.r].w : y.w > got[y.r].w))) got[y.r] = { w: y.w, x };
    const l = Object.entries(got); if (!l.length) return ""; const shown = at.reps ? l : l.slice(0, FIRST);   
    return `<h3>${help ? isBand(e) ? "Leggyengébb segítő szalag" : "Legkisebb segítség" : isBand(e) ? "Legerősebb szalag" : extra(e) ? "Legnagyobb pluszsúly" : "Legnagyobb súly"} ismétlésszámonként</h3><ul class="hy-r">${shown.map(([r, { w, x }]) => `<li><button type="button" data-a="past" data-id="${x.id}" data-ex="${k}"><span><b class="d">${r}</b> ism.</span><span>${extra(e) ? "+" : ""}${dec(w)} kg<br><span class="lo">${dayOf(x.start)}</span></span></button></li>`).join("")}</ul>${l.length > FIRST ? `<button type="button" class="btn line" data-a="preps" data-k="preps" aria-expanded="${!!at.reps}">${at.reps ? "Kevesebb" : `Összes ismétlésszám: ${l.length}`}</button>` : ""}`;
  }
  function rows(k) {
    const l = [...L].reverse(), sure = !partly();
    return `<h3>Alkalmak: ${l.length}</h3><ul class="past hy-l">${l.slice(0, at.n).map(x => `<li><button type="button" class="row" data-a="past" data-id="${x.id}" data-ex="${k}"><b>${date(x.start)} ${esc(label(x.name))}</b><span class="lo">${x.nth.map(n => n + ".").join(", ")} gyakorlat</span><span class="hy-s">${x.sets.map(y => `<span>${esc(nb(y.t))}${y.best && sure ? "<em>Csúcs</em>" : ""}</span>`).join("")}</span>${x.notes.map(n => `<span class="lo">${esc(n)}</span>`).join("")}</button></li>`).join("")}</ul>${l.length > at.n ? `<button type="button" class="btn line" data-a="pmore" data-k="pmore">További alkalmak: ${l.length - at.n}</button>` : ""}`;
  }

  
  const source = () => [logs?.stamp, HIST?.stamp, phone.raw(QUEUE)?.length].join(); let drawn = "", waits = false;
  function renew() { if (dlg.open && $("#pz") && (waits || source() !== drawn)) again(draw); }
  function draw(wait) {
    drawn = source(); waits = !!wait && partly();
    const { k, i } = at, e = E[k], back = S.ses && !S.ses.end && S.ses.slots[i]?.ex === k, M = (L = times(k), measures(k)), now = L.length ? measure()[0] : "", mates = vars(k).filter(x => x === k || everyOne(logbook()).some(y => (y.detail || []).some(d => d[0] === x)));
    const sides = L.some(x => x.sets.some(y => y.s.length > 2)), why = [now === "est" && "Becsült maximum: a legfeljebb 10 ismétléses sorozatokból, a tartalék ismétlések nélkül; a tényleges érték magasabb lehet.", e.mode === "assist" && "A kisebb segítség a nehezebb.", sides && "Külön rögzített oldalak: bal/jobb. Az érték a gyengébb oldal ismétlésszáma."].filter(Boolean);
    sheet(`<h2 tabindex="-1" autofocus id="pz">${esc(full(k))}</h2>${partly() ? `<p class="lo" role="status">${wait ? "Betöltés…" : `${HIST ? `Az utolsó ${HIST.sessions.length} edzés alapján. ` : ""}A teljes előzmény betöltése folyamatban.`}</p>` : ""}
  ${mates.length > 1 ? `<div class="fr" role="group" aria-label="Beállítás">${mates.map(x => pill("pvar", x, esc(E[x].vn || "Alapbeállítás"), x === k)).join("")}</div>` : ""}
  ${L.length ? `<div class="hy-p" role="group" aria-label="Időszak">${Object.entries(SPANS).map(([v, [n]]) => pill("pspan", v, n, v === at.span)).join("")}</div>${M.length > 1 ? `<div class="hy-p" role="group" aria-label="Mérőszám">${M.map(m => pill("pwhat", m[0], m[1], m[0] === now)).join("")}</div>` : ""}
  <div class="hy-v" id="pv"></div><div class="hy-g" id="pg" role="slider" tabindex="0" aria-label="Grafikon, alkalmanként" aria-valuemin="0"></div>${why.map(t => `<p class="lo">${t}</p>`).join("")}<div id="pq">${byReps(k)}</div><div id="ph">${rows(k)}</div>` : partly() ? "" : `<p class="lo">Nincs rögzített munkasorozat.</p>`}
  ${back ? `<button type="button" class="btn line" data-a="more" data-i="${i}">Vissza a részletekhez</button>` : ""}`);
    if (L.length) chart();
  }
  const again = (f, k) => { const y = dlg.scrollTop; f(); dlg.scrollTop = y; if (k) dlg.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true }); };
   
  let top = 0;
  function open(k, i) {
    const same = at?.k === k && dlg.open && dlg.querySelector("#ps"), base = at && E[at.k].base === E[k].base && dlg.open; at = same ? at : { k, i: i ?? (base ? at.i : undefined), span: "all", what: "", n: FIRST }; draw(1); if (same) dlg.scrollTop = top;
    fullLog().then(renew);
  }
  const press = f => b => { f(b.dataset.v); again(draw, b.dataset.k); return 1; };
  Object.assign(A, { pvar: press(v => { at = { ...at, k: v, what: "", n: FIRST, reps: 0 }; }), pspan: press(v => { at.span = v; }), pwhat: press(v => { at.what = v; }), preps: press(() => { at.reps = !at.reps; }), pmore(b) { const n = at.n; at.n += MORE; again(draw, b.dataset.k); dlg.querySelectorAll(".hy-l .row")[n]?.focus({ preventScroll: true }); return 1; } });
  dlg.addEventListener("click", ev => { if (ev.target.closest("[data-a=past]")) top = dlg.scrollTop; }, true);
  return { open, renew, get state() { return { ...at, L, P, on }; } };
})();
