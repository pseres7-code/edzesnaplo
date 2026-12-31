"use strict";


window.TIQ_CAL = (() => {
  const LONG = ["január", "február", "március", "április", "május", "június", "július", "augusztus", "szeptember", "október", "november", "december"], WEEK = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];
  const css = document.createElement("style"); css.textContent = `#cal{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}.cl-p{display:flex;gap:6px}.cl-p .btn{min-height:44px;padding:4px 18px;background:var(--bg);font-size:14px;border-radius:999px}.cl-p .btn[aria-pressed=true]{background:var(--fg);color:var(--surface)}
.cl-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.cl-s{display:flex;align-items:center;justify-content:space-between;text-align:center}.cl-s b{font-size:20px}
.cl-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.cl-g>*{min-height:44px;display:grid;place-items:center;text-align:center;position:relative;border-radius:12px;font-variant-numeric:tabular-nums}.cl-g .wd{min-height:24px;font-size:12.5px;color:var(--muted)}
.cl-g button{appearance:none;border:0;padding:0;background:none}.cl-g button:hover{background:var(--bg)}.cl-g .on,.cl-g .on:hover{background:var(--poster-strength);color:var(--poster-strength-ink);font-weight:700}.cl-g .now{box-shadow:inset 0 0 0 2px var(--fg)}.cl-g .fut{color:var(--faint)}
.cl-g .on small{position:absolute;right:-4px;top:-4px;min-width:16px;border-radius:8px;background:var(--poster-strength-ink);color:var(--paper);font-size:11px;line-height:16px;font-weight:600}
.cl-y{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cl-y button{appearance:none;border:0;background:var(--bg);border-radius:14px;padding:10px 8px;text-align:left;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;align-content:start}.cl-y b{font-size:13px}.cl-y button:disabled{opacity:.45;cursor:default}.cl-y span{display:block;font-size:12.5px;line-height:1.2;color:var(--muted);min-height:15px}
.cl-d{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;max-width:112px}.cl-d i{aspect-ratio:1;border-radius:3px;background:var(--line)}.cl-d .no{background:none}.cl-d .on{background:var(--poster-strength)}
#cal .past{margin:0}@media(min-width:600px){.cl-y b{font-size:inherit}.cl-y{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(min-width:900px){.cl-c{display:grid;grid-template-columns:400px minmax(0,1fr);gap:28px;align-items:start}.cl-y{grid-template-columns:repeat(6,minmax(0,1fr))}}`; document.head.append(css);

  let view = "month", at = "", chosen = false, L = [], by = {};   
  const month = t => isoDay(t).slice(0, 7), now = () => month(Date.now()), plus = (m, n) => { const k = +m.slice(0, 4) * 12 + +m.slice(5) - 1 + n; return `${Math.floor(k / 12)}-${String(k % 12 + 1).padStart(2, "0")}`; };
  const first = () => { const a = L.length ? month(L.at(-1).start) : now(), b = plus(now(), -12); return a < b ? a : b; };   
  const said = m => `${m.slice(0, 4)}. ${LONG[+m.slice(5) - 1]}`, days = m => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), lead = m => (new Date(+m.slice(0, 4), +m.slice(5) - 1, 1).getDay() + 6) % 7, day = (m, n) => `${m}-${String(n).padStart(2, "0")}`;
  const nth = n => Array.from({ length: n }, (_, i) => i + 1), many = n => `${n} edzés`;

  function monthly(m) {
    const today = isoDay(Date.now()), l = L.filter(x => month(x.start) === m);
    const cell = n => { const d = day(m, n), own = by[d], c = `${own ? "on" : ""}${d === today ? " now" : ""}`; return d > today ? `<span class="fut">${n}</span>` : `<button type="button" class="${c}" data-a="cday" data-v="${d}" data-k="c${d}" aria-label="${esc(when(d))}: ${own ? esc(own.map(x => label(x.name)).join("; ")) : "nincs rögzített edzés"}">${n}${own?.length > 1 ? `<small aria-hidden="true">${own.length}</small>` : ""}</button>`; };
    return `<div class="cl-c"><div class="cl-g" role="group" aria-label="${said(m)}">${WEEK.map(w => `<span class="wd" aria-hidden="true">${w}</span>`).join("")}${"<span></span>".repeat(lead(m))}${nth(days(m)).map(cell).join("")}</div>${l.length ? `<ul class="past">${l.map(pastRow).join("")}</ul>` : `<p class="lo">Nincs rögzített edzés.</p>`}</div>`;
  }
  function yearly(y) {
    const today = isoDay(Date.now());
    return `<div class="cl-y">${LONG.map((name, i) => { const m = `${y}-${String(i + 1).padStart(2, "0")}`, n = L.filter(x => month(x.start) === m).length; return `<button type="button" data-a="cmon" data-v="${m}" data-k="c${m}" ${m > now() ? "disabled" : ""} aria-label="${said(m)}${n ? ": " + many(n) : ""}"><b>${big(name)}</b><div class="cl-d" aria-hidden="true">${'<i class="no"></i>'.repeat(lead(m))}${nth(days(m)).map(d => `<i class="${by[day(m, d)] ? "on" : day(m, d) > today ? "no" : ""}"></i>`).join("")}</div><span>${n ? many(n) : ""}</span></button>`; }).join("")}</div>`;
  }
  function show() {
    const box = $("#cal"); if (!box) return; const h = logbook(), off = h.deleted || [], k = box.contains(document.activeElement) && document.activeElement.dataset.k;
    L = everyOne(h); by = {}; for (const x of L) (by[isoDay(x.start)] ??= []).unshift(x);
    if (!chosen) at = L.length ? month(L[0].start) : now(); if (at > now()) at = now();
    const y = at.slice(0, 4), yes = view === "year", back = yes ? y > first().slice(0, 4) : at > first(), on = yes ? y < now().slice(0, 4) : at < now(), n = L.filter(x => isoDay(x.start).startsWith(y)).length, arrow = (d, ok) => `<button type="button" class="arr" data-a="cstep" data-d="${d}" data-k="cs${d}" aria-label="${d < 0 ? "Előző" : "Következő"} ${yes ? "év" : "hónap"}" ${ok ? "" : "disabled"}>${ARR(d)}</button>`;
    box.innerHTML = `<div class="cl-h"><h3>Korábbi edzések</h3><div class="cl-p" role="group" aria-label="Nézet">${[["month", "Hónap"], ["year", "Év"]].map(([v, name]) => `<button type="button" class="btn" data-a="cview" data-v="${v}" data-k="cv${v}" aria-pressed="${view === v}">${name}</button>`).join("")}</div></div>
  ${partly() || !HIST ? `<p class="lo" role="status">${HIST ? `Az utolsó ${HIST.sessions.length} edzés alapján. ` : ""}A teljes előzmény betöltése folyamatban.</p>` : ""}
  <div class="cl-s">${arrow(-1, back)}<b class="d" aria-live="polite">${yes ? y + (n ? `: ${many(n)}` : "") : said(at)}</b>${arrow(1, on)}</div>${yes ? yearly(y) : monthly(at)}${off.length ? `<button type="button" class="btn line" data-a="cgone" data-k="cgone">Törölt edzések: ${off.length}</button>` : ""}`;
    if (k) (box.querySelector(`[data-k="${k}"]:not(:disabled)`) || box.querySelector(".cl-p [aria-pressed=true]")).focus({ preventScroll: true });
  }
  const go = m => { if (m > now()) m = now(); if (m < first()) m = first(); at = m; chosen = true; show(); }, step = d => { if (view === "month" || d > 0 ? at < now() || d < 0 : at.slice(0, 4) > first().slice(0, 4)) go(plus(at, view === "year" ? 12 * d : d)); };

   
  function onDay(d) {
    const l = by[d] || [], r = R.filter(r => r.date === d && !known().includes(r.plan)); if (l.length === 1) { pastSheet(l[0].id); return; }
    sheet(`<h2 tabindex="-1" autofocus>${when(d)}</h2>${l.length ? `<ul class="past">${l.map(pastRow).join("")}</ul>` : `<p class="lo">Nincs rögzített edzés.</p>`}<h3>Utólagos rögzítés</h3>${r.map(r => `<button type="button" class="btn green" data-a="center" data-v="${d}" data-plan="${esc(r.plan)}">Tervezett edzés: ${esc(r.name)}</button>`).join("")}<button type="button" class="btn line" data-a="center" data-v="${d}">Szabad edzés</button>`);
  }
  
  function enter(d, id) {
    if (S.ses) return; start(R.find(r => r.plan === id) || { plan: null, version: null, name: "Szabad edzés", prep: "any", blocks: [] });
    Object.assign(S.ses, { day: d, late: 1, prep: false }); S.rest = null; delete S.form; scrollTo(0, 0);
  }

   
  const find = id => { const h = logbook(); return everyOne(h).find(x => x.id === id) || h.deleted?.find(x => x.id === id); }, head = x => `${esc(label(x.name))}, ${dayOf(x.start)}`;
  

  function routine(x) {
    const blocks = [], pairs = {};
    (x.detail || []).forEach(([k, , l], i) => {
      if (!E[k]) return; const n = l.map(([, ...r]) => Math.min(...r)), [lo, hi, p] = x.aims?.[i] || [], a = { sets: l.length, lo: lo ?? Math.min(...n), hi: hi ?? Math.max(...n), own: 1, alt: { gym: [k], bw: [k] } };
      const b = p == null ? null : pairs[p]; if (b) b.s.push(a); else { blocks.push({ rest: 90, load: "", s: [a] }); if (p != null) pairs[p] = blocks.at(-1); }
    });
    return { plan: null, version: null, name: x.name, prep: "any", blocks };
  }
  function copy(id) {
    const x = find(id), r = x && routine(x); if (!r) return; const out = x.detail.filter(d => !E[d[0]]).length;
    sheet(`<h2 tabindex="-1" autofocus>Másolás új edzésnek</h2><p>${head(x)}</p>${r.blocks.length ? `<ul class="past">${r.blocks.flatMap(b => b.s.map(a => { const k = a.alt.gym[0]; return `<li><b>${esc(full(k))}</b><span>${aimText(a, E[k])}</span><span class="lo" style="grid-column:1/-1">${esc(big(lastText(k)))}</span></li>`; })).join("")}</ul>${out ? `<p>Kimarad: ${out} gyakorlat, a gyakorlattáblában már nem szerepel.</p>` : ""}<p class="lo">Szabad edzés, a tervtől függetlenül. A súly a legutóbbi értékekből és az ajánlásból jön, nem a másolt edzésből.</p>
  <h3>Helyszín</h3><div class="pills" style="margin:0">${Object.entries(PLACE).map(([k, v]) => `<button type="button" class="btn" data-a="cplace" data-id="${id}" data-v="${k}" data-k="cp${k}" aria-pressed="${S.place === k}">${v}</button>`).join("")}</div><button type="button" class="btn green big" data-a="ccopy" data-id="${id}">Kezdés</button>` : `<p class="lo">Nincs másolható gyakorlat.</p>`}`);
  }

   
  function ask(id) {
    const x = find(id); if (!x) return;
    sheet(`<h2 tabindex="-1" autofocus>Edzés törlése</h2><p>${head(x)}</p><p>Az edzés kikerül az előzményből, a csúcsokból és a statisztikából. Visszaállítható a naptár alatti Törölt edzések listából.</p>${x.plan ? "<p>A tervezett edzés sem számít teljesítettnek.</p>" : ""}<p class="say" role="status" id="ps"></p><button type="button" class="btn ink" data-a="cal" data-v="remove" data-id="${id}">Törlés</button>`);
  }
   
  function mark(id, deleted) {
    const x = find(id), is = !!logbook().deleted?.some(y => y.id === id); if (!x || S.ses) return null; if (is === deleted) return x;
    if (!x.rev) { const p = $("#ps"); if (p) p.textContent = "Az oldal újratöltése szükséges."; return null; }   
    enqueue({ schema: "strength_session_mark", schema_version: 1, session_id: id, revision: x.rev + 1, deleted, started_at_utc: x.start, ended_at_utc: iso(Date.parse(x.start) + x.min * 6e4) });
    render(); flush(); return x;
  }
  const LATER = '';
  function remove(id) { const x = mark(id, true); if (x) sheet(`<h2 tabindex="-1" autofocus>Edzés törölve</h2><p>${head(x)}</p>${LATER}<button type="button" class="btn line" data-a="cal" data-v="restore" data-id="${id}">Visszaállítás</button>`); }
  function restore(id) { const x = mark(id, false); if (x) sheet(`<h2 tabindex="-1" autofocus>Edzés visszaállítva</h2><p>${head(x)}</p>${LATER}<button type="button" class="btn line" data-a="past" data-id="${id}">Edzés megnyitása</button>`); }
  const gone = () => sheet(`<h2 tabindex="-1" autofocus>Törölt edzések</h2><p class="lo">Egyik számításban sem szerepelnek. Megnyitás után visszaállíthatók.</p><ul class="past">${(logbook().deleted || []).map(pastRow).join("")}</ul>`);

  Object.assign(A, {
    cview(b) { view = b.dataset.v; show(); return 1; }, cstep(b) { step(+b.dataset.d); return 1; }, cmon(b) { view = "month"; go(b.dataset.v); return 1; }, cday(b) { onDay(b.dataset.v); return 1; }, cgone() { gone(); return 1; }, center(b) { enter(b.dataset.v, b.dataset.plan); },
    cplace(b) { const { id, v, k } = b.dataset, y = dlg.scrollTop; S.place = v; noted = true; save(); copy(id); dlg.scrollTop = y; dlg.querySelector(`[data-k="${k}"]`).focus({ preventScroll: true }); return 1; },   
    ccopy(b) { const x = find(b.dataset.id); if (S.ses || !x) return; start(routine(x)); delete S.form; scrollTo(0, 0); },
  });
  
  document.addEventListener("keydown", ev => {
    const d = ev.target.closest?.(".cl-g button"), n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key]; if (!d || !n || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    const t = new Date(d.dataset.v + "T12:00"); t.setDate(t.getDate() + n); const to = isoDay(t); if (to > isoDay(Date.now()) || to.slice(0, 7) < first()) return; ev.preventDefault(); if (to.slice(0, 7) !== at) go(to.slice(0, 7)); $(`#cal [data-k="c${to}"]`)?.focus();
  });
  fullLog().then(show);
  return { show, step, copy, ask, remove, restore, get state() { return { view, at }; } };
})();
