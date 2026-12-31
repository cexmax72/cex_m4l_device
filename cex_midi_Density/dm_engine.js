// dm_engine.js - cex_midi_Density (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Sync":1,"Pitch":0,"Grid":0,"Mean":0.6,"Events":2,"Evolve":0.1,"Seed":1,"Cell":3,"Length":0.4,"Base":2,"Span":4,"Mix":0.2,"Velocity":95,"Vel_Rnd":0.5};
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
// Density Matrix: 8 voices x 8 cells of time, every cell with a mean number of events (Xenakis, Achorripsis): the levels are
// spread over the cells by the law of Poisson, and inside a cell the events fall by chance around that mean.
let mt = new Array(64).fill(0), col = -1, round = 0, hits = new Array(8).fill(0);
const SUB = 8;
function stepBeats() { return [0.5, 1, 2, 4, 8, 16][S.Cell] / SUB; }
function poisson(l, u) { let k = 0, p = Math.exp(-l), s = p; while (u > s && k < 12) { k++; p *= l / k; s += p; } return k; }
function fill() {
	// the counts come from the law, the places from chance: as many empty, single, double... cells as Poisson wants
	const c = []; for (let i = 0; i < 64; i++) c.push(Math.min(4, poisson(S.Mean, (i + 0.5) / 64)));
	for (let i = 63; i > 0; i--) { const j = irnd(i + 1); [c[i], c[j]] = [c[j], c[i]]; } mt = c; keep();
}
function start() { if (mt.every(v => !v)) fill(); }
function stopped() { col = -1; hits.fill(0); }
function pitch(r, u) {
	if (S.Pitch === 2) return Math.round(S.Base) * 12 + 12 + r;
	const span = S.Span / 8, a = r * span + u * span * (1 + S.Mix);
	if (S.Pitch === 1) return 12 * (S.Base + 2) - 12 + Math.floor(a * 12);
	return degree(Math.floor(a * liveIv.length), S.Base - 1);
}
function step(n, delay, ms) {
	const c = mod(Math.floor(n / SUB), 8), rd = Math.floor(n / SUB / 8);
	if (mod(n, SUB * 8) === 0 && rd !== round) { round = rd; for (let i = 0; i < 8; i++) if (hash(rd, i, S.Seed) < S.Evolve) { const a = irnd(64), b = irnd(64);[mt[a], mt[b]] = [mt[b], mt[a]]; } if (S.Evolve > 0) keep(); }
	if (mod(n, SUB) === 0) hits.fill(0); col = c;
	const cell = ms * SUB;
	for (let r = 0; r < 8; r++) {
		const l = mt[(7 - r) * 8 + c]; if (!l) continue;
		const k = poisson(l * S.Events / SUB, hash(n, r, S.Seed + 11)); hits[r] += k;
		for (let i = 0; i < Math.min(k, 6); i++) {
			let t = hash(n * 7 + i, r, S.Seed + 5); if (S.Grid) t = 0; else t *= 1;
			const g = Math.max(20, -Math.log(1 - 0.97 * hash(n * 7 + i, r, S.Seed + 9)) * S.Length * cell * 0.5);
			play(pitch(r, hash(n * 7 + i, r, S.Seed + 3)), S.Velocity * (1 - S.Vel_Rnd * 0.8 * hash(n * 7 + i, r, S.Seed + 4)), Math.min(g, 12000), delay + t * ms);
		}
	}
}
function cycle(i) { mt[i] = (mt[i] + 1) % 5; keep(); }
function onGrid(x, y, v) { if (v) cycle(y * 8 + x); }
function action(m, a, b) { if (m === "cell") { if (b === undefined) cycle(a); else { mt[a] = b; keep(); } } else if (m === "fill") fill(); else if (m === "clear") { mt.fill(0); keep(); } else if (m === "shuffle") setCtl("Seed", irnd(1000)); }
function keep() { save(mt); }
function onRestore(l) { if (l.length >= 64) mt = l.slice(0, 64); }
function show() { put("mt", ...mt); put("now", col); put("hits", ...hits); put("leds", ...mt.map((v, i) => { const on = i % 8 === col; return v ? (on ? 3 : [0, 51, 49, 9, 5][v]) : on ? 1 : 0; })); }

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
