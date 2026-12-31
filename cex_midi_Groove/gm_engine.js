// gm_engine.js - cex_midi_Groove (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Shape":1,"Learn":0,"Sync":1,"Lanes":1,"Listen":0,"Target":0.5,"Reach":0.5,"Seed":1,"Vary":0,"Rate":2,"Swing":0.5,"Accent":0.5,"Human":0.1,"Velocity":100,"Note_1":36,"Note_2":38,"Note_3":42,"Note_4":46};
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
// Groove Meter: how syncopated a rhythm is, and the same rhythm brought to the wanted level. The measure is the one of
// Longuet-Higgins and Lee: a silence on a strong place after a note on a weaker one counts as much as they differ.
const WT = [0, -4, -3, -4, -2, -4, -3, -4, -1, -4, -3, -4, -2, -4, -3, -4];
const FAM = [[0x1111, 0x1010, 0x5555, 0x0008], [0x0481, 0x1010, 0x5555, 0x4000], [0x0449, 0x1010, 0xffff, 0x0040], [0x0911, 0x9010, 0x5555, 0x4444], [0x0101, 0x0100, 0x4444, 0x0412], [0x1249, 0x2010, 0x5b5b, 0x0820]];
let base = FAM[1].map(bits), out = null, fam = 1, cur = -1, lvl = 0, got = 0, cyc = 0;
function bits(b) { return Array.from({ length: 16 }, (_, i) => (b >> i) & 1); }
function stepBeats() { return [0.5, 1 / 3, 0.25, 1 / 6, 0.125][S.Rate]; }
function sync(p) {
	const on = []; p.forEach((v, i) => v && on.push(i)); if (!on.length) return 0;
	let s = 0; on.forEach((n, k) => { const m = k + 1 < on.length ? on[k + 1] : on[0] + 16; let best = -9; for (let r = n + 1; r < m; r++) best = Math.max(best, WT[r % 16]); if (best > WT[n]) s += best - WT[n]; });
	return s / on.length;
}
function level(q) { let s = 0, w = 0; q.forEach(p => { const n = p.reduce((a, b) => a + b, 0); if (n) { s += sync(p) * Math.sqrt(n); w += Math.sqrt(n); } }); return w ? clamp(s / w / 2.6, 0, 1) : 0; }
function frozen(l) { return S.Lanes === 1 ? l === 0 : S.Lanes === 2 ? l > 0 : S.Lanes === 3 ? l < 2 : false; }
function reshape() {
	const q = base.map(p => p.slice()); lvl = level(q); if (!S.Shape) { out = q; return; }
	// small moves of one note to a near free place, each kept only when it brings the level nearer; Reach = how many
	const N = Math.round(S.Reach * 24); let d = Math.abs(lvl - S.Target), moved = 0;
	for (let it = 0; it < 160 && moved < N && d > 0.015; it++) {
		const l = Math.floor(hash(it, S.Seed, cyc) * 4), p = q[l], on = []; if (frozen(l)) continue; p.forEach((v, i) => v && on.push(i)); if (!on.length) continue;
		const a = on[Math.floor(hash(it, S.Seed + 77, cyc) * on.length)], b = mod(a + [-1, 1, -2, 2][Math.floor(hash(it, S.Seed + 99, cyc) * 4)], 16); if (p[b]) continue;
		p[a] = 0; p[b] = 1; const e = Math.abs(level(q) - S.Target); if (e < d) { d = e; moved++; } else { p[a] = 1; p[b] = 0; }
	}
	out = q;
}
function start() { reshape(); }
function started() { got = 0; }
function stopped() { cur = -1; }
function changed(m) { if (/Target|Reach|Seed|Lanes|Shape/.test(m)) reshape(); if (m === "scale") return; }
function step(n, delay, ms) {
	const i = mod(n, 16), bar = Math.floor(n / 16); if (!out) reshape();
	if (i === 0) { const c = S.Vary ? Math.floor(bar / S.Vary) : 0; if (c !== cyc) { cyc = c; reshape(); } }
	cur = i; if (S.Listen === 2) return;
	const sw = i % 2 ? (S.Swing - 0.5) * 2 * ms : 0, q = S.Listen === 1 ? base : out;
	for (let l = 0; l < 4; l++) if (q[l][i]) {
		const acc = 1 + S.Accent * (0.35 * (WT[i] + 4) / 4 - 0.25), v = S.Velocity * acc * (1 - 0.3 * S.Human * hash(n, l, 3));
		play(S["Note_" + (l + 1)], v, ms * 0.9, delay + sw + S.Human * 14 * hash(n, l, 5));
	}
}
function onKey(p, v) {
	if (!v || !S.Learn) return; let l = [1, 2, 3, 4].findIndex(k => Math.round(S["Note_" + k]) === p);
	if (l < 0) { const d = [1, 2, 3, 4].map(k => Math.abs(S["Note_" + k] - p)); l = d.indexOf(Math.min(...d)); }
	const i = mod(Math.round(position() / stepBeats()), 16);
	if (!got) { got = 1; base = base.map(() => new Array(16).fill(0)); }       // the first note after Learn starts from nothing
	base[l][i] = 1; keep(); reshape();
}
function toggle(l, i) { base[l][i] = base[l][i] ? 0 : 1; keep(); reshape(); }
function onGrid(x, y, v) { if (v) toggle(y >> 1, x + 8 * (y & 1)); }
function action(m, a, b) {
	if (m === "cell") toggle(a, b);
	else if (m === "next") { fam = (fam + 1) % FAM.length; base = FAM[fam].map(bits); keep(); reshape(); }
	else if (m === "shuffle") { setCtl("Seed", irnd(1000)); reshape(); }
	else if (m === "take") { base = out.map(p => p.slice()); keep(); reshape(); }
	else if (m === "clear") { base = base.map(() => new Array(16).fill(0)); keep(); reshape(); }
	else if (m === "relearn") got = 0;
}
function keep() { save(base.map(p => p.reduce((a, v, i) => a + (v << i), 0))); }
function onRestore(l) { if (l.length >= 4) { base = l.slice(0, 4).map(bits); reshape(); } }
function show() {
	if (!out) return; const f = q => q.map(p => p.reduce((a, v, i) => a + (v << i), 0));
	put("pat", ...f(base), ...f(out)); put("meter", +lvl.toFixed(3), +level(out).toFixed(3)); put("pos", cur);
	const L = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = y >> 1, i = x + 8 * (y & 1), a = base[l][i], b = out[l][i]; L.push(i === cur ? (b ? 3 : 1) : b ? (a ? [33, 49, 45, 9][l] : 21) : a ? 7 : 0); }
	put("leds", ...L);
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
