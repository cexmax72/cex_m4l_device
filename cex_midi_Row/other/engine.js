// Row: twelve notes and their 48 forms: as they are (P), upside down (I), backwards (R), both (RI), each from 12 places
// (J. Anthony Allen, chapter 11). The same series can rule durations, strengths and octaves.
let row = [0, 11, 3, 4, 8, 7, 9, 5, 6, 1, 2, 10], fam = 0, tr = 0, k = 0, wait = 0, form = [], taken = [], lastN = [], next = null, seen0 = 0;
function stepBeats() { return [1, 0.5, 1 / 3, 0.25, 1 / 6, 0.125][S.Unit]; }
function make(f, t) { const r = row.map(v => mod((f & 1 ? -(v - row[0]) : v - row[0]) + t, 12)); return f > 1 ? r.reverse() : r; }
function setForm(f, t) { fam = f; tr = mod(t, 12); form = make(fam, tr); }
function start() { if (!form.length) setForm(0, 0); }
function started() { k = 0; wait = 0; }
function stopped() { k = 0; wait = 0; }
function shuffle() {
	const T = S.Kind; let r;
	for (let t = 0; t < 400; t++) {
		if (T === 2) { r = [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6].map(v => mod(v * [1, 5, 7, 11][irnd(4)] + 0, 12)); const m = [1, 5, 7, 11][irnd(4)], q = irnd(12); r = [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6].map(v => mod(v * m + q, 12)); if (Math.random() < 0.5) r = r.slice(6).concat(r.slice(0, 6)); break; }   // all the intervals
		r = Array.from({ length: 12 }, (_, i) => i); for (let i = 11; i > 0; i--) { const j = irnd(i + 1);[r[i], r[j]] = [r[j], r[i]]; }
		if (T === 1) { const a = r.slice(0, 6), rest = r.slice(6), n = [1, 3, 5, 7, 9, 11].find(x => a.every(v => rest.includes(mod(x - v, 12)))); if (n === undefined) continue; r = a.concat(a.map(v => mod(n - v, 12)).reverse()); }   // the second half mirrors the first
		break;
	}
	row = r; setForm(fam, tr); keep();
}
function advance() {
	const end = form[11]; if (next) { setForm(next[0], next[1]); next = null; return; }
	switch (S.Order) {
		case 1: { const f = irnd(4); for (let t = 0; t < 12; t++) if (make(f, t)[0] === end) { setForm(f, t); return; } setForm(f, end); return; }     // Chain: starts from the last note
		case 2: setForm((fam + 1) % 4, tr); return;
		case 3: setForm(fam, tr + 5); return;
		case 4: setForm(irnd(4), irnd(12)); return;
	}
}
function step(n, delay, ms) {
	if (!form.length) start(); if (wait > 0) { wait--; return; }
	const c = Math.round(S.Chord), ps = []; for (let i = 0; i < c && k + i < 12; i++) ps.push(form[k + i]);
	const s = form[k], dur = S.Rhythm === 0 ? 1 : S.Rhythm === 1 ? 1 + Math.floor(form[mod(k * 5 + 3, 12)] / 12 * 6) : S.Rhythm === 2 ? [1, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1][s] : 1 + irnd(4);
	const vel = S.Velocity * (1 - S.Dynamics * 0.85 * form[mod(k * 7 + 5, 12)] / 11);
	if (Math.random() >= S.Rests) ps.forEach((p, i) => { const q = form[mod(k + i + 6, 12)], o = S.Octaves <= 1 ? 0 : S.Register ? Math.floor(q / 12 * S.Octaves) : irnd(S.Octaves); const nt = 12 * (S.Base + 2) - 12 + p + 12 * o; play(nt, vel, ms * dur * S.Gate, delay + i * S.Strum); if (!i) lastN = [k, c]; });
	lastN = [k, ps.length]; wait = dur - 1; k += ps.length; if (k >= 12) { k = 0; advance(); }
}
function onKey(p, v) { if (!v || !S.Learn) return; const c = p % 12; if (!taken.includes(c)) taken.push(c); if (taken.length === 12) { row = taken; taken = []; setForm(0, row[0]); k = 0; keep(); setCtl("Learn", 0); } }
function changed(m) { if (m === "Learn") taken = []; }
function onGrid(x, y, v) { if (!v) return; if (x < 6) action("form", y >> 1, x + 6 * (y & 1)); else if (x === 6 && y < 5) setCtl("Order", y); else if (x === 7 && y < 4) setCtl("Rhythm", y); }
function action(m, a, b) {
	if (m === "form") { if (lastN.length && (was || S.Sync === 0)) next = [a, b]; else { setForm(a, b); k = 0; } }
	else if (m === "shuffle") shuffle(); else if (m === "swap") { const i = clamp(a, 0, 11), j = clamp(b, 0, 11);[row[i], row[j]] = [row[j], row[i]]; setForm(fam, tr); keep(); }
}
function keep() { save(row.concat([fam, tr])); }
function onRestore(l) { if (l.length >= 12) { row = l.slice(0, 12); setForm(l[12] || 0, l[13] || 0); } }
function show() {
	put("row", ...row); put("form", fam, tr, ...form); put("at", ...(lastN.length ? lastN : [-1, 0])); put("learn", S.Learn ? taken.length : -1); const L = [];
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const f = y >> 1, t = x + 6 * (y & 1); L.push(x < 6 ? (f === fam && t === tr ? 3 : next && next[0] === f && next[1] === t ? 21 : [51, 11, 35, 47][f]) : x === 6 && y < 5 ? (S.Order === y ? 49 : 1) : x === 7 && y < 4 ? (S.Rhythm === y ? 9 : 1) : 0); } put("leds", ...L);
}
