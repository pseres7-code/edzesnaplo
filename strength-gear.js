window.TIQ_OWN={"kinds":{"barbell":{"eq":"barbell","mode":"total","n":1,"load":"two","step":2.5,"bar":20,"warm":2,"needs":""},"dumbbells":{"eq":"dumbbell","mode":"hand","n":2,"load":"dumbbell","step":1,"bar":0,"warm":1,"needs":""},"dumbbell":{"eq":"dumbbell","mode":"hand","n":1,"load":"dumbbell","step":1,"bar":0,"warm":1,"needs":""},"smith":{"eq":"smith","mode":"total","n":1,"load":"two","step":2.5,"bar":20,"warm":2,"needs":""},"plates":{"eq":"machine","mode":"total","n":1,"load":"two","step":2.5,"bar":0,"warm":2,"needs":""},"stack":{"eq":"machine","mode":"total","n":1,"load":"stack","step":2.5,"bar":0,"warm":1,"needs":""},"cable":{"eq":"cable","mode":"total","n":1,"load":"stack","step":2.5,"bar":0,"warm":1,"needs":""},"body":{"eq":"bodyweight","mode":"added","n":1,"load":"","step":1.25,"bar":0,"warm":0,"needs":""},"assist":{"eq":"machine","mode":"assist","n":1,"load":"stack","step":5,"bar":0,"warm":1,"needs":""},"band":{"eq":"bodyweight","mode":"added","n":1,"load":"band","step":5,"bar":0,"warm":1,"needs":"gumiszalag"}},"groups":{"push":["chest","shoulder","triceps"],"pull":["back","trap","rear","cuff","biceps","forearm"],"legs":["quad","ham","glute","adduct","calf","shin"],"core":["core","neck"]},"fine":{"chest":["pec"],"back":["lat","midback"],"trap":["trap"],"shoulder":["dfront","dside"],"rear":["dback"],"cuff":["cuff"],"biceps":["biceps"],"triceps":["triceps"],"forearm":["fore"],"quad":["quad"],"ham":["ham"],"glute":["glute"],"adduct":["add"],"calf":["calf"],"shin":["shin"],"core":["abs","obl","erector"],"neck":["neck"]},"helps":0.6};
"use strict";


window.TIQ_GEAR = (() => {
  let at = "gym", tab = 3;
  const TABS = { 3: ["Nagy", "Guggolás, felhúzás, fekvenyomás, lábtolás", "squat_barbell", 100], 2: ["Közepes", "Kitörés, román felhúzás, evezés, nyomás és húzás géppel vagy kézisúlyzóval", "barbell_row", 60], 1: ["Kis", "Egy ízületet mozgató és kisebb gyakorlatok", "lying_leg_curl", 40] };
  const MOST = 6, pill = (a, v, name, on, more = "") => `<button type="button" class="btn" data-a="${a}" data-v="${v}" data-k="${a}${v}" aria-pressed="${on}"${more}>${name}</button>`;
  
  const again = (draw, k) => { const top = dlg.scrollTop; draw(); dlg.scrollTop = top; dlg.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); };
  const first = (e, n) => { const out = [e.bar]; while (out.length < n) { const w = fit(e, out.at(-1) + .01, 1, at); if (w === null) break; out.push(w); } return out; };

  function plates(place) {
    if (place !== undefined) at = S.ses?.place ?? S.place;
    const l = ownPlates(at), rod = first(E.squat_barbell, 6);
    sheet(`<h2 tabindex="-1" autofocus>Tárcsakészlet</h2><p class="lo">Az ajánlott, a bemelegítő és a léptetett súlyok ezekből a tárcsákból rakhatók ki. Méretenként korlátlan darabszám.</p>
  <h3>Helyszín</h3><div class="pills" style="margin:0">${Object.entries(PLACE).map(([k, v]) => pill("gplace", k, k === "bw" ? v + "<br>(pluszsúlyhoz)" : v, at === k)).join("")}</div>
  <h3>Elérhető tárcsák, kg</h3><div class="pills p4" style="margin:0">${SIZES.map(p => pill("gplate", p, dec(p), l.includes(p), l.length === 1 && l[0] === p ? " disabled" : "")).join("")}</div>
  <p class="lo">A legkisebb súlyok 20 kg-os rúddal: ${rod.map(dec).join("; ")} kg.</p>
  <button type="button" class="btn line" data-a="gusual" data-k="gusual" ${G.plates?.[at] ? "" : "disabled"}>Alapérték: 20–1,25 kg</button>`);
  }

  function warm(n) {
    if (n) tab = +n; const l = scheme(tab), [, what, ex, kg] = TABS[tab];
    const field = (i, j, v, unit, lo, hi) => { const b = (d, t, off) => `<button type="button" data-a="wstep" data-i="${i}" data-j="${j}" data-d="${d}" data-k="w${i}${j}${d}" aria-label="${i + 1}. sorozat, ${j ? "ismétlés" : "a munkasúly százaléka"}: ${d < 0 ? "kevesebb" : "több"}" ${off ? "disabled" : ""}>${t}</button>`; return `<div class="f">${b(-1, "−", v <= lo)}<span><b class="d">${v}${j ? "" : " %"}</b>${unit}</span>${b(1, "+", v >= hi)}</div>`; };
    sheet(`<h2 tabindex="-1" autofocus>Bemelegítő sorozatok</h2><p class="lo">Súly a munkasúly százalékában, kirakható értékre kerekítve. Saját testsúlyos, szalagos és segítő gépes gyakorlatra nem vonatkozik.</p>
  <div class="pills p3" style="margin:0">${[3, 2, 1].map(k => pill("wtab", k, TABS[k][0], tab === k)).join("")}</div><p>${what}</p>
  <div>${l.map(([q, r], i) => `<div class="wr"><b>${i + 1}.</b>${field(i, 0, q, "munkasúly", 10, 95)}${field(i, 1, r, "ismétlés", 1, 30)}</div>`).join("")}</div>
  <div class="two"><button type="button" class="btn" data-a="wmore" data-k="wmore" ${l.length < MOST ? "" : "disabled"}>További sorozat</button><button type="button" class="btn" data-a="wless" data-k="wless" ${l.length > 1 ? "" : "disabled"}>Sorozat elhagyása</button></div>
  <p class="lo">Példa: ${esc(low1(E[ex].hu))}, ${kg} kg munkasúly: ${warmups(ex, kg).map(x => fmt(x)).join("; ")}.</p>
  <button type="button" class="btn line" data-a="wusual" data-k="wusual" ${G.warm?.[tab] ? "" : "disabled"}>Alapérték: ${WARMS[tab].map(x => `${x[0]} % × ${x[1]}`).join(", ")}</button>`);
  }

   
  const ahead = () => { const t = isoDay(Date.now()), m = new Map(), p = S.place; for (const r of R) if (r.date >= t && !known().includes(r.plan)) for (const k of new Set(r.blocks.flatMap(b => b.s).map(a => [a.orig?.[p] || a.alt[p][0], a.alt[p][0]].join(" ")))) m.set(k, (m.get(k) || 0) + 1); return [...m].map(([k, n]) => [...k.split(" "), n]); };
  function swaps() {
    const l = ahead(), on = swapList().filter(x => x.place === S.place && E[x.to] && E[x.from]);
    sheet(`<h2 tabindex="-1" autofocus>Gyakorlatcsere a tervben</h2><p class="lo">Érvényes a terv minden hátralévő edzésére, amelyben a gyakorlat szerepel. A sorozat- és ismétlésszám marad, a rögzített edzések nem változnak. Helyszín: ${PLACE[S.place]}.</p>${unsentSwaps() ? '<p class="lo" role="status" id="sws">Mentésre vár.</p>' : ""}
  ${on.length ? `<h3>Érvényes cserék</h3>${on.map(x => `<div class="swp"><p><b>${esc(full(x.to))}</b><br><span class="lo">Eredeti: ${esc(full(x.from))}</span></p><button type="button" class="btn" data-a="swback" data-v="${x.from}">Visszaállítás</button></div>`).join("")}` : ""}
  <h3>Gyakorlatok a hátralévő edzésekben</h3><div>${l.map(([from, now, n]) => `<button type="button" class="btn opt" data-a="swgo" data-v="${from}" data-now="${now}" data-n="${n}" data-k="sw${from}"><b>${esc(full(now))}</b><span>${n} edzés</span></button>`).join("") || '<p class="lo">Nincs hátralévő edzés.</p>'}</div>`);
  }
  const change = (from, to) => { setSwap(S.place, from, to).then(() => { if (!unsentSwaps()) $("#sws")?.remove(); }); F = null; save(); render(); swaps(); return 1; }, swapped = v => change(F.from, v);

  

  const PAIR = 3, effort = l => +(/(\d+) ismétlés/.exec(l)?.[1] ?? -1), careful = l => l.reduce((a, b) => effort(b) > effort(a) ? b : a);
  const parts = () => plan().blocks.map((b, i) => [b, slotsOf(i).map(j => S.ses.slots[j])]);
  function lay(label, change, k) {
    const s = S.ses, on = s.slots[slotsOf(s.block)[0]], ask = s.ask === null ? null : s.slots[s.ask]; snap(label, ["r"]); const l = change(parts());
    s.r.blocks = l.map(x => x[0]); s.slots = l.flatMap(([, os], b) => os.map((o, n) => Object.assign(o, { b, k: n })));
    s.block = on?.b ?? 0; s.sel = null; s.ask = ask ? s.slots.indexOf(ask) : null; S.hold = null; save(); render(); again(order, k);
  }
  function order() {
    const l = parts(), many = l.length, b_ = (a, i, t, say, off) => `<button type="button" class="btn" data-a="${a}" data-i="${i}" data-k="${a}${i}" aria-label="${say}" ${off ? "disabled" : ""}>${t}</button>`;
    sheet(`<h2 tabindex="-1" autofocus>Sorrend és párosítás</h2><p class="lo">Párban a sorozatok váltva követik egymást. Csak ez az edzés változik.</p>
  <div>${l.map(([, os], i) => { const names = os.map(o => full(o.ex)), all = os.flatMap(o => work(o)), done = all.filter(x => x.done).length; return `<div class="odr"><div class="nm${os.length > 1 ? " pr" : ""}">${names.map(n => `<b>${esc(n)}</b>`).join("")}<span class="lo">${done} / ${all.length} sorozat</span></div>${b_("oup", i, "↑", `${esc(names.join(" és "))}: előbbre`, !i)}${b_("odown", i, "↓", `${esc(names.join(" és "))}: hátrébb`, i === many - 1)}
  ${os.length > 1 ? b_("oapart", i, "Szétválasztás", `${esc(names.join(" és "))}: szétválasztás`) : ""}${i < many - 1 && os.length + l[i + 1][1].length <= PAIR ? b_("ojoin", i, "Párosítás a következővel", `${esc(names.join(" és "))}: párosítás a következővel`) : ""}</div>`; }).join("")}</div>`);
  }
  const swapTwo = (i, j) => l => { [l[i], l[j]] = [l[j], l[i]]; return l; };
  const join = i => l => { const two = [l[i], l[i + 1]], alone = b => b.s.map(a => ({ ...a, alone: a.alone || [b.rest, b.load] })); l.splice(i, 2, [{ ...two[0][0], rest: Math.max(...two.map(x => x[0].rest)), load: careful(two.map(x => x[0].load || "")), s: two.flatMap(x => alone(x[0])) }, two.flatMap(x => x[1])]); return l; };
  const apart = i => l => { const [b, os] = l[i]; l.splice(i, 1, ...os.map((o, n) => { const { alone, ...a } = b.s[n]; return [{ ...b, rest: alone?.[0] ?? b.rest, load: alone?.[1] ?? b.load, s: [a] }, [o]]; })); return l; };

   
  const O = window.TIQ_OWN, KIND = { barbell: "Rúd", dumbbells: "Két kézisúlyzó", dumbbell: "Egy kézisúlyzó", smith: "Smith-gép", plates: "Tárcsás gép", stack: "Lapsúlyos gép", cable: "Csiga", body: "Saját testsúly", assist: "Segítő gép", band: "Gumiszalag" };
  let N = null;   
  const rowOf = d => { const k = O.kinds[d.kind], e = { hu: d.hu, ...k, warm: d.time ? 0 : k.warm, uni: +d.uni, time: +d.time, m: d.m, h: d.h, own: 1, off: +d.off }; return { ...Object.fromEntries(Object.entries(e).filter(([, v]) => v && v.length !== 0)), g: Object.keys(O.groups).find(g => O.groups[g].includes(d.m[0])), t: [] }; };
  const marksOf = d => Object.fromEntries([[d.h, O.helps], [d.m, 1]].flatMap(([l, v]) => l.flatMap(m => O.fine[m].map(f => [f, v]))));
  function own(id) {
    if (id) { const old = ownEx()[id]?.[3]; N = old ? { ...structuredClone(old), old: 1 } : { id: "own_" + [...crypto.getRandomValues(new Uint8Array(4))].map(x => x.toString(16).padStart(2, "0")).join(""), hu: $("[data-f=q]")?.value.trim() || "", kind: "stack", time: false, uni: false, m: [], h: [], off: false, to: dlg.open && F ? F.i : null }; }
    const two = (k, a, b) => `<div class="pills" style="margin:0">${[[0, a], [1, b]].map(([v, t]) => pill("nset", k + v, t, +N[k] === v)).join("")}</div>`, fixed = [KIND[N.kind], N.time ? "idő" : "ismétlés", N.uni ? "oldalanként" : "két oldal együtt"].join(", ");
    sheet(`<h2 tabindex="-1" autofocus>Saját gyakorlat</h2><h3>Név</h3><input class="find" id="nn" value="${esc(N.hu)}" maxlength="60" aria-label="A gyakorlat neve" autocomplete="off">
  ${N.old ? `<p class="lo">${fixed}. A rögzítés módja később nem változtatható.</p>` : `<h3>Eszköz</h3><div class="pills" style="margin:0">${Object.entries(KIND).map(([k, t]) => pill("nkind", k, t, N.kind === k)).join("")}</div>
  <h3>Mérték</h3>${two("time", "Ismétlés", "Idő")}<h3>Végrehajtás</h3>${two("uni", "Két oldal együtt", "Oldalanként")}`}
  <h3>Izmok</h3><p class="lo">Koppintás: fő izom, segítő izom, egyik sem. Legfeljebb 3 fő és 4 segítő izom.</p><div class="pills p3" style="margin:0">${Object.entries(MUS).map(([k, t]) => { const s = N.m.includes(k) ? "fő" : N.h.includes(k) ? "segítő" : ""; return `<button type="button" class="btn" data-a="nmus" data-v="${k}" data-k="nmus${k}" aria-pressed="${s === "fő" ? "true" : s ? "mixed" : "false"}">${big(t)}${s ? `<br><small>${s}</small>` : ""}</button>`; }).join("")}</div>
  ${N.old ? `<h3>Gyakorlatlista</h3><div class="pills" style="margin:0">${pill("nset", "off0", "Megjelenik", !N.off)}${pill("nset", "off1", "Rejtett", N.off)}</div>` : ""}
  <p class="lo" role="alert" id="nw"></p><button type="button" class="btn green" style="width:100%" data-a="nsave">Mentés</button>`);
  }
  const typed = () => { N.hu = $("#nn").value.trim().replace(/\s+/g, " "); };
  function mine() {
    const l = Object.entries(ownEx()).sort((a, b) => a[1][0].hu.localeCompare(b[1][0].hu, "hu")); F = null;
    sheet(`<h2 tabindex="-1" autofocus>Saját gyakorlatok</h2>${kept_(OWNS) ? '<p class="lo" role="status">Mentésre vár.</p>' : ""}<div>${l.map(([k, [e]]) => `<button type="button" class="btn opt" data-a="gear" data-v="own" data-n="${k}"><b>${esc(e.hu)}</b><span>${e.off ? "Rejtett" : ""}</span><small>${esc(about(k))}</small></button>`).join("") || '<p class="lo">Nincs saját gyakorlat.</p>'}</div>${gearBtn("own", "Új saját gyakorlat", "new")}`);
  }

   
  let D_ = null;
  function changes() {
    const s = S.ses, r = s?.r, o = ownNow(), w = logbook0().own?.wishes; if (!r?.own || !w || !o || s.place !== "gym" || s.rev !== 1 || s.late || s.test) return null;
    let of = null, from = null; const has = x => x.blocks.flatMap(b => b.s.map(a => a.ex)).join(), was = has({ blocks: (logbook0().own.routines.find(x => x.plan === r.plan)?.blocks || []).map(b => ({ s: b.s.map(a => ({ ex: a.alt.gym[0] })) })) });
    for (const f of [...logbook0().own.spans.map(x => x[0]).reverse(), null]) { const x = weekOf(mondayOf(r.date), w, f).sessions.find(x => x.date === r.date && x.name === r.name && has(x) === was); if (x) { of = x.of; from = f; break; } }
    if (!of) return null; const swap = [], out = [], add = [], sets = [], want = {}, global = swapList().filter(x => x.place === "gym");
    s.slots.forEach((o, i) => {
      const a = aim(i), did = o.sets.some(x => x.done), p = a.more ? null : a.orig?.gym || a.alt.gym[0], n = work(o).length;
      if (a.more) { if (did) { add.push(o.ex); want[o.ex] = n; if (n !== 3) sets.push([o.ex, n - 3, 3, n]); } return; }
      if (!did) { if (!o.sets.length) out.push(p); return; }
      if (E[o.ex].base !== E[a.alt.gym[0]].base && !global.some(x => x.from === p && x.to === o.ex)) swap.push([p, o.ex]);
      const x = E[o.ex].base === E[a.alt.gym[0]].base || global.some(x => x.from === p && x.to === o.ex) ? p : o.ex; want[x] = Math.max(1, a.sets + (o.by || 0)); if (o.by) sets.push([x, o.by, a.sets, want[x]]);
    });
    return swap.length + out.length + add.length + sets.length ? { of, from, until: o[1], w, date: r.date, want, swap, out, add, sets } : null;
  }
  function edited(w, c) {
    const x = structuredClone(w), e = (x.edits ??= {})[c.of] ??= {};
    for (const [p, v] of c.swap) { if (e.add?.includes(p)) e.add = [...new Set(e.add.map(y => y === p ? v : y))]; else { const o = originOf(e, p); (e.swap ??= {})[o] = v; if (o === v) delete e.swap[o]; } if (e.sets?.[p]) { e.sets[v] = e.sets[p]; delete e.sets[p]; } }
    for (const p of c.out) { if (e.add?.includes(p)) e.add = e.add.filter(y => y !== p); else { const o = originOf(e, p); delete e.swap?.[o]; e.out = [...new Set([...(e.out || []), o])]; } }
    for (const v of c.add) e.add = [...new Set([...(e.add || []), v])];
    for (const [v, n] of c.sets) { (e.sets ??= {})[v] = (c.add.includes(v) ? 0 : e.sets[v] || 0) + n; if (!e.sets[v]) delete e.sets[v]; }
    
    for (const b of weekOf(mondayOf(c.date), x, c.from).sessions.find(y => y.date === c.date)?.blocks || []) for (const { ex, sets } of b.s) {
      const n = c.want[ex]; if (!n) { if (!e.swap || !Object.values(e.swap).includes(ex)) e.out = [...new Set([...(e.out || []), ex])]; } else if (n !== sets) { (e.sets ??= {})[ex] = (e.sets[ex] || 0) + n - sets; if (!e.sets[ex]) delete e.sets[ex]; }
    }
    return x;
  }
  function deviation() {
    const box = $("#dev"); if (!box) return; if (S.ses.took) { box.innerHTML = `<section class="sheet"><h2>Eltérés a saját tervtől</h2><p role="status">${esc(S.ses.took)}</p></section>`; return; }
    const c = D_ = changes(); if (!c) { box.innerHTML = ""; return; } const n = x => esc(full(x));
    box.innerHTML = `<section class="sheet"><h2>Eltérés a saját tervtől</h2><ul class="list">${[...c.swap.map(([a, b]) => ["Csere", `${n(a)} → ${esc(low1(full(b)))}`]), ...c.add.map(x => ["Hozzáadva", n(x)]), ...c.out.map(x => ["Kihagyva", n(x)]), ...c.sets.filter(x => !c.add.includes(x[0])).map(([x, , a, b]) => ["Sorozatszám", `${n(x)}: ${a} → ${b}`])].map(([k, v]) => `<li><span class="lo">${k}</span><br><b>${v}</b></li>`).join("")}</ul>
  <button type="button" class="btn line" style="width:100%;margin-top:10px" data-a="adopt">Átvétel a tervbe</button><p class="lo" style="margin-top:8px" role="status" id="tk">Érvényes minden hátralévő „${esc(c.of)}” edzésre.</p></section>`;
  }
  async function adopt() {
    const c = D_, start = soonest(), wishes = edited(c.w, c), workouts = [], ses = S.ses; for (let m = mondayOf(start); m < c.until; m = addDays(m, 7)) workouts.push(...weekOf(m, wishes, c.from).sessions.filter(s => s.date >= start && s.date < c.until).map(s => ({ date: s.date, name: s.name, min: Math.max(5, s.min), keep: s.keep, blocks: s.blocks })));
    const say = t => { const p = $("#tk"); if (p) p.textContent = t; }; if (!workouts.length) { say("A saját tervben nincs hátralévő edzés."); return; } say("Mentés…");
    try {
      const r = await call("/api/strength/plan", 15000, { method: "POST", headers: { "Content-Type": "application/json", "X-TIQ-Action": "1" }, body: JSON.stringify({ start, until: c.until, wishes, workouts }) }); if (!r.ok) throw r.message || "";
      HIST = { ...logbook0(), own: r.own }; const draft = kept_(PK); try { localStorage.setItem(HK, JSON.stringify(HIST)); if (draft) localStorage.setItem(PK, JSON.stringify({ ...draft, edits: { ...draft.edits, [c.of]: wishes.edits[c.of] } })); } catch { } W = null; R = merged();
      if (S.ses === ses) { ses.took = "A terv módosítva."; save(); deviation(); }
    } catch (e) { say(typeof e === "string" && e ? `A mentés nem sikerült: ${e}.` : "Mentés sikertelen, a terv nem változott."); }
  }

   
  function follow() {
    noted = true; if (!S.ses || S.ses.end) return;
    S.ses.slots.forEach((o, i) => {
      const old = o.sets.filter(x => x.t === "warmup"), w = o.sets.find(x => x.t === "work")?.w; if (!old.length || o.sets.some(x => x.done) || old.some(x => x.typed || x.easy)) return;
      if (old[0].probe) { if (num(old[0].w)) old[0].w = dec(rounded(E[o.ex], num(old[0].w))); return; }
      const next = warmups(o.ex, num(w ?? "") || 0, aim(i).lo).map(x => w === "" ? { ...x, w: "" } : x); o.sets = [...next, ...o.sets.filter(x => x.t !== "warmup")]; if (S.ses.sel?.i === i) S.ses.sel = null;
    });
    save();
  }
  const setWarm = l => { setGear("warm", tab, l); follow(); }, copy = () => scheme(tab).map(x => [...x]);
  Object.assign(A, {
    oup(b) { const i = +b.dataset.i; lay("sorrend", swapTwo(i, i - 1), "oup" + (i - 1)); return 1; },
    odown(b) { const i = +b.dataset.i; lay("sorrend", swapTwo(i, i + 1), "odown" + (i + 1)); return 1; },
    ojoin(b) { const i = +b.dataset.i; lay("párosítás", join(i), "oapart" + i); return 1; },
    oapart(b) { const i = +b.dataset.i; lay("szétválasztás", apart(i), "ojoin" + i); return 1; },
    nkind(b) { typed(); N.kind = b.dataset.v; again(own, b.dataset.k); return 1; },
    nset(b) { typed(); const v = b.dataset.v; N[v.slice(0, -1)] = v.endsWith("1"); again(own, b.dataset.k); return 1; },
    nmus(b) { typed(); const m = b.dataset.v, h = N.h.length < 4; if (N.m.includes(m)) { N.m = N.m.filter(x => x !== m); if (h) N.h.push(m); } else if (N.h.includes(m)) N.h = N.h.filter(x => x !== m); else if (N.m.length < 3) N.m.push(m); else if (h) N.h.push(m); again(own, b.dataset.k); return 1; },
    nsave(b) {
      typed(); const { to, old, ...d } = N, w = !/^[\p{L}\p{N}_ .,:()+°\/–-]{3,60}$/u.test(d.hu) ? "Név: 3–60 karakter, betűk, számok és írásjelek." : Object.keys(T).some(k => k !== d.id && plain(T[k].hu) === plain(d.hu)) ? "Ilyen nevű gyakorlat már szerepel a listán." : !d.m.length ? "Legalább egy fő izom szükséges." : ""; if (w) { $("#nw").textContent = w; return 1; }
      try { localStorage.setItem(OWNS, JSON.stringify({ ...kept_(OWNS), [d.id]: [rowOf(d), marksOf(d), "", d] })); } catch { $("#nw").textContent = "A mentés nem sikerült, valószínűleg betelt a telefon tárhelye."; return 1; }
      learn(); R = merged(); sendSwaps(); if (old || to === null || to === undefined) { save(); render(); mine(); return 1; }
      return A.doswap({ dataset: { i: to, v: d.id } }); },
    adopt(b) { b.disabled = true; adopt().finally(() => { b.disabled = false; }); return 1; },
    swgo(b) {
      const { v: from, now, n } = b.dataset, p = S.place, a = R.flatMap(r => r.blocks.flatMap(q => q.s)).find(a => (a.orig?.[p] || a.alt[p][0]) === from);
      F = { i: -3, title: "Gyakorlatcsere a tervben", text: `Jelenlegi: ${full(now)}. Hátralévő edzések: ${n}.`, now, from, q: "", g: E[from].g, m: chief(from), eq: p === "bw" ? ["bodyweight", "band"] : [], show: false, picks: [...new Set([from, ...a.alt[p]])].filter(x => E[x].base !== E[now].base) }; picker(); return 1; },
    swback(b) { return change(b.dataset.v, ""); },
    gplace(b) { at = b.dataset.v; again(plates, b.dataset.k); return 1; },
    gplate(b) { const p = +b.dataset.v, l = ownPlates(at); setGear("plates", at, l.includes(p) ? l.filter(x => x !== p) : SIZES.filter(x => x === p || l.includes(x))); follow(); again(plates, b.dataset.k); return 1; },
    gusual(b) { setGear("plates", at, null); follow(); again(plates, b.dataset.k); return 1; },
    wtab(b) { tab = +b.dataset.v; again(warm, b.dataset.k); return 1; },
    wstep(b) { const l = copy(), { i, j, d } = b.dataset, x = l[i]; x[j] = +j ? Math.max(1, Math.min(30, x[1] + +d)) : Math.max(10, Math.min(95, x[0] + 5 * d)); setWarm(l); again(warm, b.dataset.k); return 1; },
    wmore(b) { const l = copy(), x = l.at(-1); setWarm([...l, [Math.min(95, x[0] + 10), Math.max(1, x[1] - 2)]]); again(warm, b.dataset.k); return 1; },
    wless(b) { setWarm(copy().slice(0, -1)); again(warm, b.dataset.k); return 1; },
    wusual(b) { setWarm(null); again(warm, b.dataset.k); return 1; },
  });
  return { plates, warm, swaps, swapped, order, own, mine, deviation, made: d => [rowOf(d), marksOf(d)] };
})();
