// od_engine.js - cex_instr_OrbitDrum: patterns, track settings, sounds and samples (object [v8]).
// The sequencer runs in gen~ and reads what this script writes into the buffers (see
// other/sequencer.genexpr for the layout), so the timing does not depend on the interface.
//
// Outlets: 0 values for the controls, shown without output (name value) | 1 voices (track name value)
//          2 sequencer gen~ | 3 files (track path) | 4 displays | 5 storage for [pattr]
//          6 controls to change for real (name value) | 7 layout script (track n)

autowatch = 1;
inlets = 1;
outlets = 8;

const NP = 16, NT = 8, NS = 64, NF = 8;
const DSIZE = NP * 2 * NT * NS * NF, PSIZE = 1032, VERSION = 1;
const DEF = [0, 0.8, 1, 0, 1, 0, 0, 0];               // on vel prob time ratchet pitch cut pan
const SEQ = ["Steps", "Rate", "Rotate", "Auto_Rot", "Swing"], SEQ0 = [16, 4, 0, 0, 0];
const SND = ["Tune", "Start", "Decay", "Cutoff", "Reso", "Drive", "Pan", "Level"];
const SNDG = ["tune", "start", "decay", "cut", "res", "drv", "pan", "lev"], SND0 = [0, 0, 2000, 20000, 0, 0, 0, 0];
const RATES = [1 / 4, 1 / 3, 1 / 2, 2 / 3, 1, 3 / 2, 2, 3, 4];

let D = new Float64Array(DSIZE), Q = [], S = [], mute = new Array(NT).fill(0);
let sel = 0, pat = 0, fill = 0, divide = 0, barLen = 4, ready = false, restored = false;
let bd = null, bp = null, bs = null, smp = [], clip = null, hitN = 0;
const files = new Array(NT).fill(""), pending = new Array(NT).fill(false);

function idx(p, f, t, i) { return (((p * 2 + f) * NT + t) * NS + i) * NF; }
function blank() {
	for (let i = 0; i < DSIZE; i++) D[i] = DEF[i % NF];
	Q = []; for (let i = 0; i < NP * NT; i++) Q.push(SEQ0.slice());
	S = []; for (let t = 0; t < NT; t++) S.push(SND0.slice());
}
blank();
// first pattern of a new device: a short groove with rings of different lengths
function demo() {
	const put = (t, len, hits) => { Q[t][0] = len; hits.forEach(([i, v]) => { const b = idx(0, 0, t, i); D[b] = 1; D[b + 1] = v; }); };
	put(0, 16, [[0, 0.95], [6, 0.7], [10, 0.85]]);
	put(1, 16, [[4, 0.9], [12, 0.9]]);
	put(2, 12, [[0, 0.7], [2, 0.45], [4, 0.7], [6, 0.45], [8, 0.7], [10, 0.45]]);
	put(6, 7, [[0, 0.5], [3, 0.4]]);
	put(7, 11, [[5, 0.45]]);
}

// ---------- writing to the buffers ----------
function pokeTrack(p, f, t) { const b = idx(p, f, t, 0); if (bd) bd.poke(1, b, Array.from(D.subarray(b, b + NS * NF))); }
function pokeSeq(p, t) {
	if (!bp) return;
	const q = Q[p * NT + t], r = RATES[q[1]];
	bp.poke(1, (p * NT + t) * 8, [q[0], divide ? q[0] / barLen * r : 4 * r, q[2], q[3], q[4]]);
}
function pokeAll() {
	for (let p = 0; p < NP; p++) for (let t = 0; t < NT; t++) { pokeTrack(p, 0, t); pokeTrack(p, 1, t); pokeSeq(p, t); }
	if (bp) bp.poke(1, 1024, mute);
}
function dirty() { outlet(4, "dirty"); }
function showTrack() {                                 // the dials follow the selected track
	const q = Q[pat * NT + sel];
	SEQ.forEach((n, i) => outlet(0, n, q[i]));
	SND.forEach((n, i) => outlet(0, n, S[sel][i]));
	outlet(7, "track", sel);
	outlet(4, "sel", sel);
}
function sendSounds() { for (let t = 0; t < NT; t++) SNDG.forEach((n, i) => outlet(1, t, n, S[t][i])); }

// ---------- saving with the Live set: only the steps that differ from the default ----------
// two integers per step: index, on, velocity, cut | probability, time, pan, pitch, ratchet
const q7 = (v, a, b) => Math.max(0, Math.min(126, Math.round((v - a) / (b - a) * 126)));
const u7 = (q, a, b) => a + q / 126 * (b - a);
function pack() {
	const a = [VERSION].concat(mute);
	S.forEach(s => a.push(...s));
	Q.forEach(q => a.push(...q));
	for (let n = 0; n < DSIZE / NF; n++) {
		const b = n * NF;
		let same = true;
		for (let f = 0; f < NF; f++) if (D[b + f] !== DEF[f]) { same = false; break; }
		if (same) continue;
		a.push(n | (D[b] ? 1 << 14 : 0) | q7(D[b + 1], 0, 1) << 15 | q7(D[b + 6], -1, 1) << 22);
		a.push(q7(D[b + 2], 0, 1) | q7(D[b + 3], -0.5, 0.5) << 7 | q7(D[b + 7], -1, 1) << 14 | (D[b + 5] + 24) << 21 | (D[b + 4] - 1) << 27);
	}
	return a;
}
function unpackAll(a) {
	if (a[0] !== VERSION) return false;
	blank();
	let o = 1;
	mute = a.slice(o, o + NT); o += NT;
	for (let t = 0; t < NT; t++) { S[t] = a.slice(o, o + SND.length); o += SND.length; }
	for (let i = 0; i < NP * NT; i++) { Q[i] = a.slice(o, o + SEQ.length); o += SEQ.length; }
	for (; o + 1 < a.length; o += 2) {
		const x = a[o], y = a[o + 1], b = (x & 16383) * NF;
		D[b] = x >> 14 & 1; D[b + 1] = u7(x >> 15 & 127, 0, 1); D[b + 6] = u7(x >> 22 & 127, -1, 1);
		D[b + 2] = u7(y & 127, 0, 1); D[b + 3] = u7(y >> 7 & 127, -0.5, 0.5); D[b + 7] = u7(y >> 14 & 127, -1, 1);
		D[b + 5] = (y >> 21 & 63) - 24; D[b + 4] = (y >> 27 & 7) + 1;
	}
	return true;
}
const saver = new Task(() => outlet(5, ["set"].concat(pack())));
function store() { if (ready) { saver.cancel(); saver.schedule(150); } }
function restore() {
	const a = arrayfromargs(arguments);
	if (a.length < 100 || !unpackAll(a)) return;
	restored = true;
	if (ready) { pokeAll(); sendSounds(); showTrack(); dirty(); }
}

// ---------- start ----------
function bufs() {
	const a = arrayfromargs(arguments);
	bd = new Buffer(a[0]); bp = new Buffer(a[1]); bs = new Buffer(a[2]);
	smp = a.slice(3).map(n => new Buffer(n));
}
function init() {
	if (!bd) return;
	bd.send("sizeinsamps", DSIZE, 1); bp.send("sizeinsamps", PSIZE, 1); bs.send("sizeinsamps", 64, 1);
	if (!restored) demo();
	ready = true;
	pokeAll();
	outlet(4, "rebind");
	for (let t = 0; t < NT; t++) { if (files[t]) read(t); else builtin(t); }
	sendSounds();
	outlet(2, "pat", pat); outlet(2, "fill", fill); outlet(2, "bar", barLen);
	watchLoop();
	outlet(4, "pat", pat); outlet(4, "fill", fill);
	showTrack(); dirty();
}
// the loop of the arrangement: the sequencer must know where Live jumps back
let obs = [];
function watchLoop() {
	const names = { loop: "lon", loop_start: "ls", loop_length: "ll" };
	obs = Object.keys(names).map(k => {
		const o = new LiveAPI(function (a) { const v = [].concat(a); if (v[0] === k && !isNaN(v[1])) outlet(2, names[k], Number(v[1])); }, "live_set");
		if (o && o.id != 0) o.property = k;
		return o;
	});
}

// ---------- samples ----------
// In Live an empty live.drop sends the word "none" when the device loads: it is not a file
const kit = new Array(NT).fill(0);                     // frames of the built-in sound in use, 0 = a file
function load(t) {
	let f = arrayfromargs(arguments).slice(1).join(" ");
	if (f === "none") f = "";
	const had = files[t];
	files[t] = f;
	if (!ready) return;
	if (f) read(t); else if (had) builtin(t);
}
function read(t) {
	pending[t] = true;
	kit[t] = 0;
	smp[t].send("sizeinsamps", 1, 1);                   // so a file that cannot be read is recognised
	outlet(3, t, files[t]);
	poll.schedule(3000);
}
const poll = new Task(() => {
	for (let t = 0; t < NT; t++) if (pending[t]) {
		loaded(t);
		if (pending[t]) { post("cex_instr_OrbitDrum: cannot read " + files[t] + ", built-in sound used\n"); builtin(t); }
	}
});
function loaded(t) {
	if (!smp[t]) return;
	const n = smp[t].framecount(), ms = smp[t].length();
	if (!(n > 1 && ms > 0) || n === kit[t]) return;
	pending[t] = false;
	kit[t] = 0;
	outlet(1, t, "fsr", n / ms * 1000);
}
// built-in kit, computed here at 48 kHz: the device plays even without samples
function builtin(t) {
	if (!smp[t]) return;
	pending[t] = false;
	const R = 48000, TP = 2 * Math.PI, dur = [0.5, 0.3, 0.07, 0.45, 0.3, 0.5, 0.06, 0.4][t], n = Math.floor(R * dur), x = new Array(n);
	const metal = [2768, 4145, 4982, 6102, 7331, 10814];
	let ph = 0, l1 = 0, l2 = 0, l3 = 0, pk = 0;
	for (let i = 0; i < n; i++) {
		const s = i / R, w = Math.random() * 2 - 1;
		l1 += (w - l1) * 0.35;
		const hi = w - l1;                                  // bright noise
		let y = 0;
		if (t === 0) { ph += (46 + 170 * Math.exp(-s * 38)) / R; y = Math.sin(TP * ph) * Math.exp(-s * 8) + hi * 0.15 * Math.exp(-s * 400); }
		else if (t === 1) { ph += (182 + 60 * Math.exp(-s * 60)) / R; y = Math.sin(TP * ph) * 0.6 * Math.exp(-s * 24) + hi * 0.7 * Math.exp(-s * 17); }
		else if (t === 2 || t === 3) {
			let m = 0; metal.forEach(f => { m += Math.sin(TP * f * s); });
			const v = m / 6 * 0.6 + hi * 0.6;
			l3 += (v - l3) * 0.6; y = (v - l3) * Math.exp(-s * (t === 2 ? 75 : 9));
		} else if (t === 4) {
			l2 += (w - l2) * 0.22; l3 += (l2 - l3) * 0.08;      // band around 1 kHz
			y = (l2 - l3) * (s < 0.03 ? Math.exp(-(s % 0.01) * 260) : Math.exp(-(s - 0.03) * 22));
		} else if (t === 5) { ph += (98 + 70 * Math.exp(-s * 22)) / R; y = Math.sin(TP * ph) * Math.exp(-s * 8.5); }
		else if (t === 6) y = (Math.sin(TP * 1720 * s) + 0.6 * Math.sin(TP * 2560 * s)) * Math.exp(-s * 110) + hi * 0.3 * Math.exp(-s * 500);
		else y = Math.sin(TP * 640 * s + 2.4 * Math.exp(-s * 16) * Math.sin(TP * 1474 * s)) * Math.exp(-s * 13);
		x[i] = y * Math.min(1, (n - i) / 400);
		pk = Math.max(pk, Math.abs(x[i]));
	}
	for (let i = 0; i < n; i++) x[i] *= 0.85 / pk;
	kit[t] = n;
	smp[t].send("sizeinsamps", n, 1);
	smp[t].poke(1, 0, x);
	outlet(1, t, "fsr", R);
}

// ---------- controls ----------
function dial(name, v) {                               // a dial, for the selected track
	if (!ready) return;
	const a = SEQ.indexOf(name), b = SND.indexOf(name);
	if (a >= 0) {
		if (Q[pat * NT + sel][a] === v) return;
		Q[pat * NT + sel][a] = v; pokeSeq(pat, sel); dirty();
	} else if (b >= 0) { S[sel][b] = v; outlet(1, sel, SNDG[b], v); }
	store();
}
function track(v) { sel = v; if (ready) showTrack(); }
function pattern(v) { pat = v; if (!ready) return; needFill(); outlet(2, "pat", v); outlet(4, "pat", v); showTrack(); }
function filling(v) { fill = v ? 1 : 0; if (!ready) return; needFill(); outlet(2, "fill", fill); outlet(4, "fill", fill); }
// the first time, the Fill version of a pattern starts as a copy of the pattern
function needFill() {
	if (!fill) return;
	const a = idx(pat, 0, 0, 0), b = idx(pat, 1, 0, 0);
	for (let i = 0; i < NT * NS; i++) if (D[b + i * NF]) return;
	D.copyWithin(b, a, b);
	for (let t = 0; t < NT; t++) pokeTrack(pat, 1, t);
	store(); dirty();
}
function mode(v) {
	divide = v;
	for (let p = 0; p < NP; p++) for (let t = 0; t < NT; t++) pokeSeq(p, t);
}
function timesig(a, b) { if (a > 0 && b > 0) { barLen = a * 4 / b; outlet(2, "bar", barLen); mode(divide); } }
function setmute(t) { mute[t] = mute[t] ? 0 : 1; if (bp) bp.poke(1, 1024 + t, mute[t]); store(); dirty(); }
function select(t) { outlet(6, "Track", t); }
function choose(p) { outlet(6, "Pattern", p); }
function toggle(t, i) { edit(t, i, 0, D[idx(pat, fill, t, i)] ? 0 : 1); }
function edit(t, i, f, v) {
	const b = idx(pat, fill, t, i);
	if (f === 4 || f === 5) v = Math.round(v);
	D[b + f] = v;
	if (f === 1) D[b] = v > 0.02 ? 1 : 0;              // drawing in the Vel lane also switches steps on and off
	if (f === 0 && v && D[b + 1] < 0.02) D[b + 1] = DEF[1];
	if (bd) bd.poke(1, b, Array.from(D.subarray(b, b + NF)));
	store(); dirty();
}
function clear() {
	const b = idx(pat, fill, sel, 0);
	for (let i = 0; i < NS * NF; i++) D[b + i] = DEF[i % NF];
	pokeTrack(pat, fill, sel); store(); dirty();
}
function random() {
	clear();
	const L = Q[pat * NT + sel][0], dens = 0.2 + Math.random() * 0.35;
	for (let i = 0; i < L; i++) if (Math.random() < dens * (i % 4 ? 1 : 1.5)) {
		const b = idx(pat, fill, sel, i);
		D[b] = 1; D[b + 1] = 0.4 + Math.random() * 0.6; D[b + 2] = Math.random() < 0.25 ? 0.6 : 1;
		D[b + 4] = Math.random() < 0.08 ? 2 : 1;
	}
	pokeTrack(pat, fill, sel); store(); dirty();
}
function copy() {
	const a = idx(pat, 0, 0, 0);
	clip = { d: D.slice(a, a + 2 * NT * NS * NF), q: Q.slice(pat * NT, (pat + 1) * NT).map(q => q.slice()) };
}
function paste() {
	if (!clip) return;
	D.set(clip.d, idx(pat, 0, 0, 0));
	for (let t = 0; t < NT; t++) { Q[pat * NT + t] = clip.q[t].slice(); pokeTrack(pat, 0, t); pokeTrack(pat, 1, t); pokeSeq(pat, t); }
	store(); showTrack(); dirty();
}
// MIDI notes C1-G1 (36-43) play the tracks
function note(p, v) {
	const t = p - 36;
	if (t < 0 || t >= NT || !v) return;
	hitN = hitN % 1000 + 1;
	outlet(1, t, "hit", hitN * 2 + Math.min(0.999, v / 127));
}
