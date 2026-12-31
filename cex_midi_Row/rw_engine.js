// rw_engine.js - cex_midi_Row (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Sync":1,"Learn":0,"Order":1,"Kind":0,"Rhythm":1,"Unit":3,"Gate":0.8,"Rests":0,"Chord":1,"Strum":0,"Base":3,"Octaves":2,"Register":1,"Velocity":100,"Dynamics":0.5};
const NOTE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
let ticks = 0, tempo = 120, tstate = 0, sigNum = 4, sigDen = 4, cpu = 0, lastCpu = -1, freeBeat = 0, was = 0, nx = 0;
let liveRoot = 0, liveIv = [0, 2, 4, 5, 7, 9, 11], obs = [];
const seen = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n;
const rnd = (a, b) => a + (b - a) * Math.random(), irnd = n => Math.floor(Math.random() * n);
// random number that depends only on its arguments: the same bar of the song plays the same thing
function hash(a, b, c) {
	let x = Math.imul((a | 0) + 0x9e37, 0x9e3779b1) ^ Math.imul((b | 0) + 0x51ed, 0x85ebca6b) ^ Math.imul((c | 0) + 0x2f1b, 0xc2b2ae35);
	x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
	return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
}
function put(k, ...v) { const s = v.join(" "); if (seen[k] === s) return; seen[k] = s; outlet(1, [k].concat(v)); }
function play(p, v, dur, delay) {
	p = Math.round(p);
	if (p < 0 || p > 127) return;
	outlet(0, p, clamp(Math.round(v), 1, 127), Math.max(5, Math.round(dur)), Math.max(0, Math.round(delay)));
}
function setCtl(k, v) { S[k] = v; outlet(3, k, v); }
function save(list) { outlet(4, ["set"].concat(list)); }
function halt() { outlet(2, "halt"); }
// degree i of the scale of the set, from the octave o
function degree(i, o) { const n = liveIv.length; return 12 * (o + 2) + liveRoot + 12 * Math.floor(i / n) + liveIv[mod(i, n)]; }
function readScale() {
	const s = new LiveAPI("live_set");
	if (!s || s.id == 0) return;
	const r = [].concat(s.get("root_note")), v = [].concat(s.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (r.length && !isNaN(r[r.length - 1])) liveRoot = Number(r[r.length - 1]);
	if (v.length) liveIv = v;
}
function init() {
	readScale();
	obs = ["root_note", "scale_intervals"].map(k => { const o = new LiveAPI(function () { readScale(); changed("scale"); }, "live_set"); if (o && o.id != 0) o.property = k; return o; });
	for (const k in seen) delete seen[k];
	start(); show();
}
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	switch (m) {
		case "poll": poll(); return;
		case "ticks": ticks = a[0]; return;
		case "tempo": tempo = a[0] || 120; return;
		case "state": tstate = a[0] ? 1 : 0; return;
		case "sig": sigNum = a[0] || 4; sigDen = a[1] || 4; return;
		case "cpu": cpu = a[0]; return;
		case "key": onKey(a[0], a[1]); return;
		case "pad": onGrid(a[0], a[1], a[2]); show(); return;
		case "do": action.apply(null, a); show(); return;
		case "restore": onRestore(a); show(); return;
	}
	if (!(m in S) || S[m] === a[0]) return;
	const sb = stepBeats();
	S[m] = a[0];
	if (m === "Sync") { halt(); was = 0; }
	else if (Math.abs(stepBeats() - sb) > 1e-9) nx = Math.ceil(nx * sb / stepBeats() - 1e-6);
	changed(m); show();
}
function position() { return S.Sync === 0 ? freeBeat : ticks / 480; }
function poll() {
	const bps = tempo / 60, sb = stepBeats(), run = S.Sync === 0 ? 1 : tstate, look = 0.1;
	const dt = lastCpu >= 0 ? clamp(cpu - lastCpu, 0, 1000) : 0;
	if (S.Sync === 0) freeBeat += dt / 1000 * bps;
	lastCpu = cpu;
	if (!run) { if (was) { was = 0; halt(); stopped(); show(); } return; }
	const now = position();
	if (!was) { was = 1; nx = Math.floor(now / sb + 1e-6); if ((now - nx * sb) / bps > 0.08) nx++; started(nx); }
	else if (nx * sb < now - 0.25 * bps - 1e-6 || nx * sb > now + look * bps + 2 * sb) { nx = Math.ceil(now / sb - 1e-6); started(nx); }   // the song jumped
	for (let i = 0; i < 64 && nx * sb < now + look * bps; i++) { step(nx, Math.max(0, (nx * sb - now) / bps * 1000), sb / bps * 1000); nx++; }
	tick(now, dt); show();
}

// ---------- of the device ----------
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

// what the device does not define
if (typeof start === "undefined") var start = () => {};
if (typeof started === "undefined") var started = () => {};
if (typeof stopped === "undefined") var stopped = () => {};
if (typeof changed === "undefined") var changed = () => {};
if (typeof tick === "undefined") var tick = () => {};
if (typeof onKey === "undefined") var onKey = () => {};
if (typeof onGrid === "undefined") var onGrid = () => {};
if (typeof action === "undefined") var action = () => {};
if (typeof onRestore === "undefined") var onRestore = () => {};
