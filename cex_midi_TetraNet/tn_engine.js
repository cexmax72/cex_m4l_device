// tn_engine.js - cex_midi_TetraNet (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Sync":1,"Lock":0,"Play":0,"Way":0,"Arp":0,"Open":1,"Restart":0,"Chord":3,"Step":2,"Colour":0.3,"New":0.8,"Rate":1,"Gate":0.95,"Strum":15,"Base":3,"Velocity":90,"Human":0.2};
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
// Tetra Net: four-note chords joined when three notes stay and one moves by one or two semitones (R. Cubarsi, chapters 5 and 8):
// a net where every step is a small one. The device walks on it and really keeps the voices still.
const TY = [["maj7", 0, 4, 7, 11], ["7", 0, 4, 7, 10], ["m7", 0, 3, 7, 10], ["m7b5", 0, 3, 6, 10], ["dim7", 0, 3, 6, 9], ["mM7", 0, 3, 7, 11], ["7b5", 0, 4, 6, 10], ["maj7#5", 0, 4, 8, 11], ["6/9", 0, 2, 4, 9], ["sus7", 0, 5, 7, 10], ["add9", 0, 2, 4, 7]];
const ALL = {}, LIST = [];
for (let t = 0; t < TY.length; t++) for (let r = 0; r < 12; r++) { const m = TY[t].slice(1).reduce((a, v) => a | (1 << ((v + r) % 12)), 0); if (!(m in ALL)) { ALL[m] = LIST.length; LIST.push({ m, t, r }); } }
let vo = [48, 55, 59, 64], cur = 0, nb = [], hist = [], moved = -1, arp = 0, home = 0, lastBar = null;
function mask(v) { return v.reduce((a, p) => a | (1 << mod(p, 12)), 0); }
function name4(m) { const c = LIST[ALL[m]]; return c ? NOTE[c.r] + " " + TY[c.t][0] : "?"; }
function inScale(p) { return liveIv.includes(mod(p - liveRoot, 12)); }
function neighbours(v) {
	const o = [], had = {}; for (let i = 0; i < 4; i++) for (const d of [-1, 1, -2, 2]) { if (Math.abs(d) > S.Step) continue; const w = v.slice(); w[i] += d; const m = mask(w); if (!(m in ALL) || m === mask(v) || had[m]) continue; had[m] = 1; o.push({ m, i, d, w, out: w.filter(p => !inScale(p)).length }); }
	return o;
}
function build0() { const r = mod(liveRoot, 12), b = 12 * (S.Base + 2) + (r > 6 ? r - 12 : r); vo = [0, 2, 4, 6].map(k => b + 12 * Math.floor(k / liveIv.length) + liveIv[k % liveIv.length]); if (!(mask(vo) in ALL)) vo = [b, b + 7, b + 11, b + 16]; [vo[1], vo[2]] = [vo[2], vo[1]]; vo.sort((a, b2) => a - b2); if (S.Open) vo[1] += 12; vo.sort((a, b2) => a - b2); hist = [mask(vo)]; home = mask(vo); moved = -1; fresh(); }
function fresh() { nb = neighbours(vo); }
function start() { if (!hist.length) build0(); else fresh(); }
function started() { arp = 0; if (S.Restart) build0(); }
function changed(m) { if (m === "Base" || m === "Open") build0(); else if (m === "Step" || m === "scale") fresh(); }
function choose() {
	if (!nb.length) return null; const mid = 12 * (S.Base + 2) + 8, old = hist.slice(-6);
	const w = nb.map(n => { const c = n.w.reduce((a, b) => a + b, 0) / 4, wide = Math.max(...n.w) - Math.min(...n.w); let q = Math.exp(-n.out * 2.2 * (1 - S.Colour)) * Math.exp(-Math.pow((c - mid) / 7, 2)) * (wide > 26 || wide < 6 ? 0.05 : 1); const k = old.lastIndexOf(n.m); if (k >= 0) q *= 0.02 + 0.98 * (1 - S.New); if (S.Way === 1) q *= n.d < 0 ? 6 : 0.2; if (S.Way === 2) q *= n.d > 0 ? 6 : 0.2; if (n.i === moved) q *= 0.35; if (S.Way === 3) { let s = 0, x = n.m ^ home; while (x) { s += x & 1; x >>= 1; } q *= Math.exp(-s * 0.8); } return q; });
	let u = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < nb.length; i++) { u -= w[i]; if (u <= 0) return nb[i]; } return nb[nb.length - 1];
}
function go(n) { if (!n) return; moved = n.i; vo = n.w.slice(); hist.push(n.m); if (hist.length > 24) hist.shift(); fresh(); }
function stepBeats() { return 0.25; }
function step(n, delay, ms) {
	const L = [2, 4, 8, 16, 32, 64][S.Chord], i = mod(n, L); if (!hist.length) build0();
	const fir = i === 0; if (fir && n > 0 && lastBar !== null && !S.Lock) go(choose()); if (fir) lastBar = n;
	const V = (k, d, dl, a) => play(vo[k], S.Velocity * (a || 1) * (1 - 0.25 * S.Human * Math.random()), d, delay + (dl || 0) + S.Human * 18 * Math.random());
	const len = ms * L * S.Gate;
	if (S.Play === 0) { if (fir) [0, 1, 2, 3].forEach(k => V(k, len, k * S.Strum, k === moved ? 1.12 : 1)); }
	else if (S.Play === 1) { const r = [4, 2, 1][S.Rate]; if (n % r === 0) { const o = [0, 1, 2, 3].sort((a, b) => vo[a] - vo[b]), k = Math.floor(i / r); V(o[[k % 4, 3 - k % 4, [0, 1, 2, 3, 2, 1][k % 6], irnd(4)][S.Arp]], ms * r * S.Gate, 0, k % 4 === 0 ? 1.1 : 0.9); } }
	else if (S.Play === 2) { if (fir) { if (moved < 0) [0, 1, 2, 3].forEach(k => V(k, len, k * S.Strum)); else V(moved, len, 0, 1); } }
	else if (fir) { const o = [0, 1, 2, 3].sort((a, b) => vo[a] - vo[b]); V(o[0], len, 0); } else { const r = [4, 2, 1][S.Rate]; if (n % r === 0 && Math.random() < 0.7) { const o = [0, 1, 2, 3].sort((a, b) => vo[a] - vo[b]); V(o[1 + irnd(3)], ms * r * S.Gate, 0, 0.8); } }
}
function onKey(p, v) { }
function onGrid(x, y, v) { if (!v) return; const i = y * 8 + x; if (y < 4) { if (nb[i]) go(nb[i]); } else if (y === 7) { if (x < 4) setCtl("Play", x); } }
function action(m, a) { if (m === "go") { if (nb[a]) go(nb[a]); } else if (m === "home") build0(); else if (m === "next") go(choose()); }
function onRestore() { }
function show() {
	put("vo", ...vo, moved); put("nm", name4(mask(vo))); put("nb", ...nb.slice(0, 16).map(n => name4(n.m).replace(" ", "_") + "|" + n.i + "|" + n.d + "|" + n.out)); put("hist", ...hist.slice(-8).map(m => name4(m).replace(" ", "_")));
	const L = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const n = nb[y * 8 + x]; L.push(y < 4 ? (n ? [21, 45, 49, 9, 5][Math.min(4, n.out)] : 0) : y === 5 && x < 8 ? (hist.length > 7 - x ? (x === 7 ? 3 : 1) : 0) : y === 7 && x < 4 ? (S.Play === x ? 9 : 11) : 0); } put("leds", ...L);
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
