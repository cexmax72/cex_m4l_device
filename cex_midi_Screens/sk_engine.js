// sk_engine.js - cex_midi_Screens (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Sync":1,"Chromatic":0,"Time":3,"Inertia":0.2,"Return":0,"Density":10,"Contrast":0.6,"Spread":0.4,"Seed":7,"Length":250,"Base":2,"Span":5};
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
// Screens: eight screens of register, strength and density (Xenakis, Formalized Music, chapter 3), and a table that says from
// which screen to which one the music may go (Markov chain). A screen is 12 registers x 4 strengths, each with its density.
let sc = [], tb = new Array(64).fill(0), at = 0, last = 0, left = 0, way = [0];
const SUB = 4;
function stepBeats() { return [0.25, 0.5, 1, 2, 4, 8][S.Time] / SUB; }
function makeScreens() {
	sc = []; for (let i = 0; i < 8; i++) {
		const h = k => hash(i, k, S.Seed), c = i === 0 ? 5.5 : h(1) * 11, w = 0.8 + h(2) * h(2) * 6 * (0.3 + S.Spread), g = h(3) * 3, gw = 0.5 + h(4) * 1.5, d = Math.pow(2, (h(5) - 0.5) * 4 * S.Contrast), s = [];
		for (let r = 0; r < 12; r++) for (let q = 0; q < 4; q++) s.push(d * Math.exp(-Math.pow((r - c) / w, 2) - Math.pow((q - g) / gw, 2)) * (0.4 + 0.6 * hash(r * 4 + q, i, S.Seed + 9)) / Math.sqrt(w)); sc.push(s);
	}
}
function newTable() { tb = tb.map((_, i) => { const a = i >> 3, b = i & 7; return a === b ? 1 : Math.random() < 0.38 ? 1 + irnd(3) : 0; }); keep(); }
function start() { if (!sc.length) makeScreens(); if (tb.every(v => !v)) newTable(); }
function stopped() { at = 0; way = [0]; }
function changed(m) { if (/Seed|Spread|Contrast/.test(m)) makeScreens(); }
function go() {
	last = at; if (Math.random() < S.Return) { at = 0; } else if (Math.random() >= S.Inertia) {
		const w = []; let s = 0; for (let b = 0; b < 8; b++) { const v = [0, 1, 3, 9][tb[at * 8 + b]]; w.push(v); s += v; }
		if (s) { let u = Math.random() * s; for (let b = 0; b < 8; b++) { u -= w[b]; if (u < 0) { at = b; break; } } }
	}
	way.push(at); if (way.length > 24) way.shift();
}
function step(n, delay, ms) {
	if (!sc.length) start(); if (mod(n, SUB) === 0) go();
	const s = sc[at], sec = ms / 1000; let tot = 0; s.forEach(v => tot += v);
	const mean = S.Density * tot * 0.12 * sec; let k = 0, p = Math.exp(-mean), u = Math.random(), a = p; while (u > a && k < 24) { k++; p *= mean / k; a += p; }
	for (let i = 0; i < k; i++) {
		let q = Math.random() * tot, c = 0; for (; c < 47; c++) { q -= s[c]; if (q < 0) break; }
		const r = c >> 2, g = c & 3, x = (r + Math.random()) / 12 * S.Span, d = S.Chromatic ? 12 * (S.Base + 1) + Math.floor(x * 12) : degree(Math.floor(x * liveIv.length), S.Base - 1);
		play(d, 25 + (g + Math.random()) * 25, Math.min(12000, -Math.log(1 - 0.95 * Math.random()) * S.Length), delay + Math.random() * ms);
	}
}
function cyc(i) { tb[i] = (tb[i] + 1) % 4; keep(); }
function onGrid(x, y, v) { if (v) cyc(y * 8 + x); }
function action(m, a) { if (m === "cell") cyc(a); else if (m === "go") { at = clamp(a, 0, 7); way.push(at); } else if (m === "table") newTable(); else if (m === "shuffle") { setCtl("Seed", irnd(1000)); makeScreens(); } }
function keep() { save(tb); }
function onRestore(l) { if (l.length >= 64) tb = l.slice(0, 64); }
function show() {
	if (!sc.length) return; put("tb", ...tb); put("at", at, last); put("way", ...way); const m = Math.max(...sc[at], 0.01); put("sc", ...sc[at].map(v => Math.round(Math.sqrt(v / m) * 100)));
	put("leds", ...tb.map((v, i) => { const a = i >> 3, b = i & 7; return a === at ? (v ? [0, 11, 9, 3][v] : 1) : a === last && b === at ? 21 : [a === b ? 1 : 0, 51, 49, 45][v]; }));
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
