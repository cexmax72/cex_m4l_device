// tw_engine.js - cex_midi_Windows (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Sync":1,"Notes":0,"Cycle":40,"Voices":5,"Window":0.25,"Hold":0.3,"Rests":0.1,"Change":0.5,"Seed":2,"Base":3,"Span":2.5,"Velocity":80,"Vel_Rnd":0.4};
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
// Time Windows: up to eight voices; every voice plays one note in a cycle, that starts at a free moment inside a window and ends at
// a free moment inside another (J. Anthony Allen, "time brackets"). The clock is in seconds, not in beats.
let T = 0, V = [], cycle = -1;
function stepBeats() { return 1; }
function step() { }
function total() { return S.Cycle * 1000; }
function place(i) { const v = V[i]; const n = Math.round(S.Voices); return v && v.c !== null ? v.c : mod((i + 0.15 + 0.5 * hash(i, 7, S.Seed)) / n, 1); }
function plan(i, cy) {
	const c = place(i), w = S.Window / 2, L = S.Hold * (0.6 + 0.8 * hash(i, 8, S.Seed)), h = k => hash(cy, i * 9 + k, S.Seed), v = V[i] || (V[i] = { c: null });
	v.a = c - w / 2; v.b = c + w / 2; v.e = v.a + L; v.f = v.b + L; v.s = v.a + (v.b - v.a) * h(1); v.t = Math.max(v.s + 0.02, v.e + (v.f - v.e) * h(2)); v.on = h(3) >= S.Rests; v.done = 0; v.play = 0;
	const ch = v.d === undefined || h(4) < S.Change ? Math.floor(hash(cy, i, S.Seed + 50) * 1000) : v.d; v.d = ch; v.p = pitch(i, ch); v.vel = S.Velocity * (1 - S.Vel_Rnd * 0.8 * h(5));
}
function pitch(i, r) {
	const n = Math.round(S.Voices), z = (i + 0.5) / n * S.Span, b = 12 * (S.Base + 1) + liveRoot, u = (r % 100) / 100;
	if (S.Notes === 1) return b + 7 * Math.floor(z * 12 / 7 + u * 1.5);
	if (S.Notes === 2) { const k = Math.max(1, Math.round(Math.pow(2, z + u * 0.6))); return Math.round(b + 12 * Math.log2(k)); }
	if (S.Notes === 3) return b + Math.floor((z + u * 0.7) * 12);
	return degree(Math.floor((z + u * 0.7) * liveIv.length), S.Base - 1);
}
function start() { for (let i = 0; i < 8; i++) if (!V[i]) V[i] = { c: null }; }
function started() { T = 0; cycle = -1; }
function stopped() { cycle = -1; T = 0; V.forEach(v => { v.play = 0; }); }
function tick(now, dt) {
	const n = Math.round(S.Voices), C = total(); if (cycle < 0) { cycle = 0; T = 0; for (let i = 0; i < 8; i++) plan(i, 0); }
	T += dt; if (T >= C) { T -= C; cycle++; for (let i = 0; i < 8; i++) plan(i, cycle); }
	for (let i = 0; i < n; i++) { const v = V[i], s = mod(v.s, 1) * C; if (v.on && !v.done && T >= s && T < s + 1000) { v.done = 1; v.play = (v.t - v.s) * C; play(v.p, v.vel, Math.min(600000, v.play), 0); } if (v.play > 0) v.play -= dt; }
}
function changed(m) { if (/Voices|Window|Hold|Seed|Notes|Span|Base|scale/.test(m) && cycle >= 0) for (let i = 0; i < 8; i++) { const d = V[i].done, p = V[i].play; plan(i, cycle); V[i].done = d; V[i].play = p; } }
function onGrid(x, y, v) { if (v) action("place", y, (x + 0.5) / 8); }
function action(m, a, b) { if (m === "place") { start(); V[a].c = b; keep(); if (cycle >= 0) { const d = V[a].done, p = V[a].play; plan(a, cycle); V[a].done = mod(V[a].s, 1) * total() > T + 100 ? 0 : d; V[a].play = p; } } else if (m === "shuffle") { V.forEach(v => { v.c = null; v.d = undefined; }); setCtl("Seed", irnd(1000)); keep(); if (cycle >= 0) for (let i = 0; i < 8; i++) plan(i, cycle); } }
function keep() { save(V.map(v => (v.c === null ? -1 : +v.c.toFixed(3)))); }
function onRestore(l) { start(); l.slice(0, 8).forEach((c, i) => { V[i].c = c < 0 ? null : c; }); }
function show() {
	start(); const n = Math.round(S.Voices), r = []; if (cycle < 0) for (let i = 0; i < 8; i++) plan(i, 0); if (cycle < 0) V.forEach(v => { v.play = 0; });
	for (let i = 0; i < n; i++) { const v = V[i]; r.push(...[v.a, v.b, v.e, v.f, v.s, v.t].map(x => +x.toFixed(3)), v.on ? v.p : -1, v.play > 0 ? 1 : 0); } put("wins", ...r); put("now", cycle < 0 ? -1 : Math.round(T / total() * 300) / 300, Math.max(0, cycle));
	const L = [], c = cycle < 0 ? -1 : Math.floor(T / total() * 8); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = V[y]; let q = 0; if (y < n) { const has = (a, b) => { for (const k of [-1, 0, 1]) if ((x + 1) / 8 > a + k && x / 8 < b + k) return true; return false; }; q = has(v.a, v.b) ? 49 : has(v.b, v.t) ? 51 : 0; if (v.play > 0 && x === c) q = 21; else if (x === c) q = q ? 3 : 1; } L.push(q); } put("leds", ...L);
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
