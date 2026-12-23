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
const DSIZE = NP * 2 * NT * NS * NF, PSIZE = 1040, VERSION = 2;
const DEF = [0, 0.8, 1, 0, 1, 0, 0, 0];               // on vel prob time ratchet pitch cut pan (on = 1 + condition)
const SEQ = ["Steps", "Rate", "Rotate", "Auto_Rot", "Swing"], SEQ0 = [16, 4, 0, 0, 0];
const SND = ["Tune", "Start", "Decay", "Cutoff", "Reso", "Drive", "Pan", "Level", "Send"];
const SNDG = ["tune", "start", "decay", "cut", "res", "drv", "pan", "lev", "snd"], SND0 = [0, 0, 2000, 20000, 0, 0, 0, 0, 0];
// modulations of a track: rate and shape of the two LFOs, then target, amount %, on for LFO 1, LFO 2, random, velocity
const MOD = ["L1_Rate", "L1_Shape", "L2_Rate", "L2_Shape", "M1_To", "M1_Amt", "M1_On", "M2_To", "M2_Amt", "M2_On", "M3_To", "M3_Amt", "M3_On", "M4_To", "M4_Amt", "M4_On"];
const MOD0 = [5, 0, 7, 0, 3, 0, 1, 6, 0, 1, 0, 0, 1, 2, 0, 1];
const LBEATS = [1 / 8, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 1, 2, 0, 0, 0, 0];   // 1/32 1/16 1/8T 1/8 1/4T 1/4 1/2, then 1 2 4 8 bars
// every track has its own parameters too, for automation: Kick Steps ... Perc Mute (no control on the device)
const TNAMES = ["Kick", "Snare", "Hat", "Open", "Clap", "Tom", "Rim", "Perc"], TPAR = SEQ.concat(SND, ["Mute"]), NTP = TPAR.length;
const PATCHER = this.patcher;
const RATES = [1 / 4, 1 / 3, 1 / 2, 2 / 3, 1, 3 / 2, 2, 3, 4];

let D = new Float64Array(DSIZE), Q = [], S = [], M = [], pair = new Array(NT).fill(0), mute = new Array(NT).fill(0);
let rec = 0, mac = { msw: 0, mrot: 0 };
let sel = 0, pat = 0, fill = 0, divide = 0, barLen = 4, ready = false, restored = false;
let bd = null, bp = null, bs = null, smp = [], mips = [], clip = null, hitN = 0;
const files = new Array(NT).fill(""), pending = new Array(NT).fill(false);

function idx(p, f, t, i) { return (((p * 2 + f) * NT + t) * NS + i) * NF; }
function blank() {
	for (let i = 0; i < DSIZE; i++) D[i] = DEF[i % NF];
	Q = []; for (let i = 0; i < NP * NT; i++) Q.push(SEQ0.slice());
	S = []; for (let t = 0; t < NT; t++) S.push(SND0.slice());
	M = []; for (let t = 0; t < NT; t++) M.push(MOD0.slice());
	pair = new Array(NT).fill(0);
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
	if (bp) bp.poke(1, 1024, mute.concat(pair));
}
const tobj = {}; let shown = [];                       // shown: what the parameters hold. Only real changes are written: writing one stops its automation in Live
function mirror(t, i) {                                // the parameter of the track shows the value, without output
	const n = TNAMES[t] + " " + TPAR[i].replace("_", " "), o = tobj[n] || (tobj[n] = PATCHER.getnamed(n)), k = t * NTP + i;
	const v = i < SEQ.length ? Q[pat * NT + t][i] : i < NTP - 1 ? S[t][i - SEQ.length] : mute[t];
	if (!o || shown[k] === v) return;
	shown[k] = v; o.message("set", v);
}
function mirrorAll(n) { for (let t = 0; t < NT; t++) for (let i = 0; i < n; i++) mirror(t, i); }
function tp(k, v) {                                    // from the parameters of the tracks
	if (!ready) return;
	const t = Math.floor(k / NTP), i = k % NTP;
	shown[k] = v;
	if (i === NTP - 1) { v = v ? 1 : 0; if (mute[t] !== v) { mute[t] = v; pokeMute(t); } return; }
	if (value(t, i, v) && t === sel) outlet(0, TPAR[i], v);
}
function value(t, i, v) {                              // one value of ring or sound; false = nothing new
	const a = i < SEQ.length ? Q[pat * NT + t] : S[t], j = i < SEQ.length ? i : i - SEQ.length;
	if (a[j] === v) return false;
	a[j] = v;
	if (i < SEQ.length) { pokeSeq(pat, t); dirty(); } else outlet(1, t, SNDG[j], v);
	store();
	return true;
}
function pokeMute(t) { if (bp) bp.poke(1, 1024 + t, mute[t]); store(); dirty(); }
function dirty() { outlet(4, "dirty"); }
function showTrack() {                                 // the dials follow the selected track
	const q = Q[pat * NT + sel];
	SEQ.forEach((n, i) => outlet(0, n, q[i]));
	SND.forEach((n, i) => outlet(0, n, S[sel][i]));
	MOD.forEach((n, i) => outlet(0, n, M[sel][i]));
	outlet(7, "track", sel);
	outlet(4, "sel", sel);
}
function sendSounds() {
	for (let t = 0; t < NT; t++) { SNDG.forEach((n, i) => outlet(1, t, n, S[t][i])); outlet(1, t, "pr", pair[t]); sendMod(t); }
}
function sendMod(t) {
	const m = M[t], rate = r => 1 / (r < 7 ? LBEATS[r] : barLen * Math.pow(2, r - 7));
	outlet(1, t, "lr1", rate(m[0])); outlet(1, t, "lw1", m[1]); outlet(1, t, "lr2", rate(m[2])); outlet(1, t, "lw2", m[3]);
	for (let s = 0; s < 4; s++) { outlet(1, t, "mt" + (s + 1), m[4 + s * 3]); outlet(1, t, "ma" + (s + 1), m[6 + s * 3] ? m[5 + s * 3] / 100 : 0); }
}

// ---------- saving with the Live set: only the steps that differ from the default ----------
// two integers per step: index, on, velocity, cut | probability, time, pan, pitch, ratchet
// a step with a condition adds two more: index with bit 29 set | condition. Version 1 (no effects and
// modulations, eight sounds per track) is still read.
const q7 = (v, a, b) => Math.max(0, Math.min(126, Math.round((v - a) / (b - a) * 126)));
const u7 = (q, a, b) => a + q / 126 * (b - a);
function pack() {
	const a = [VERSION].concat(mute, pair);
	M.forEach(m => a.push(...m));
	S.forEach(s => a.push(...s));
	Q.forEach(q => a.push(...q));
	for (let n = 0; n < DSIZE / NF; n++) {
		const b = n * NF;
		let same = true;
		for (let f = 0; f < NF; f++) if (D[b + f] !== DEF[f]) { same = false; break; }
		if (same) continue;
		a.push(n | (D[b] ? 1 << 14 : 0) | q7(D[b + 1], 0, 1) << 15 | q7(D[b + 6], -1, 1) << 22);
		a.push(q7(D[b + 2], 0, 1) | q7(D[b + 3], -0.5, 0.5) << 7 | q7(D[b + 7], -1, 1) << 14 | (D[b + 5] + 24) << 21 | (D[b + 4] - 1) << 27);
		if (D[b] > 1) a.push(n | 1 << 29, Math.round(D[b]) - 1);
	}
	return a;
}
function unpackAll(a) {
	const v = a[0], ns = v === 1 ? 8 : SND.length;
	if (v !== 1 && v !== 2) return false;
	blank();
	let o = 1;
	mute = a.slice(o, o + NT); o += NT;
	if (v > 1) {
		pair = a.slice(o, o + NT); o += NT;
		for (let t = 0; t < NT; t++) { M[t] = a.slice(o, o + MOD.length); o += MOD.length; }
	}
	for (let t = 0; t < NT; t++) { S[t] = a.slice(o, o + ns).concat(SND0.slice(ns)); o += ns; }
	for (let i = 0; i < NP * NT; i++) { Q[i] = a.slice(o, o + SEQ.length); o += SEQ.length; }
	for (; o + 1 < a.length; o += 2) {
		const x = a[o], y = a[o + 1], b = (x & 16383) * NF;
		if (x >> 29 & 1) { D[b] = y + 1; continue; }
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
	if (ready) { pokeAll(); sendSounds(); shown = []; mirrorAll(NTP); showTrack(); dirty(); }
}

// ---------- start ----------
function bufs() {
	const a = arrayfromargs(arguments);
	bd = new Buffer(a[0]); bp = new Buffer(a[1]); bs = new Buffer(a[2]);
	smp = a.slice(3, 3 + NT).map(n => new Buffer(n)); mips = a.slice(3 + NT).map(n => new Buffer(n));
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
	outlet(6, "Rec", 0);                                // never left on by a saved set
	watchLoop();
	outlet(4, "pat", pat); outlet(4, "fill", fill);
	shown = []; mirrorAll(NTP); showTrack(); dirty();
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
	darker(t);
}
// copies of the sample at 1/2, 1/4 ... of its rate, for voice.genexpr. First 8 values: where every level starts
const HB = (() => {                                    // half-band low-pass, 63 taps: only the odd ones are not zero
	const h = [];
	for (let k = 1; k < 32; k += 2) h.push(Math.sin(Math.PI * k / 2) / (Math.PI * k) * (0.42 + 0.5 * Math.cos(Math.PI * k / 32) + 0.08 * Math.cos(2 * Math.PI * k / 32)));
	const s = 0.5 + 2 * h.reduce((a, b) => a + b, 0);
	return h.map(v => v / s).concat(0.5 / s);
})();
const LEVELS = 5, LONGEST = 48000 * 30;               // longer files are read as they are
const todo = new Set(), work = new Task(() => { const l = [...todo]; todo.clear(); l.forEach(makeDarker); });
function darker(t) { outlet(1, t, "mip", 0); todo.add(t); work.cancel(); work.schedule(20); }
function halve(x) {
	const n = x.length, m = (n + 1) >> 1, y = new Float32Array(m), c = HB[16];
	for (let i = 0; i < m; i++) {
		let s = x[2 * i] * c;
		for (let j = 0, k = 1; j < 16; j++, k += 2) { const a = 2 * i - k, b = 2 * i + k; s += HB[j] * ((a >= 0 ? x[a] : 0) + (b < n ? x[b] : 0)); }
		y[i] = s;
	}
	return y;
}
function makeDarker(t) {
	const src = smp[t], n = src ? src.framecount() : 0, nc = src ? Math.min(2, src.channelcount()) : 0;
	if (!mips[t] || n < 64 || n > LONGEST || pending[t]) return;
	const at = [0], pad = 8; let size = 16;
	for (let l = 1, m = n; l <= LEVELS; l++) { m = (m + 1) >> 1; at.push(size); size += m + pad; }
	mips[t].send("sizeinsamps", size, nc);
	for (let c = 1; c <= nc; c++) {
		let x = Float32Array.from(src.peek(c, 0, n));
		const all = new Array(size).fill(0);
		for (let l = 1; l <= LEVELS; l++) { x = halve(x); for (let i = 0; i < x.length; i++) all[at[l] + i] = x[i]; }
		if (c === 1) for (let l = 1; l <= LEVELS; l++) all[l] = at[l];
		mips[t].poke(c, 0, all);
	}
	outlet(1, t, "mip", LEVELS);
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
	darker(t);
}

// ---------- controls ----------
function dial(name, v) {                               // a dial, for the selected track
	if (!ready) return;
	const a = SEQ.indexOf(name), b = SND.indexOf(name);
	if (a >= 0 || b >= 0) { const i = a >= 0 ? a : SEQ.length + b; if (value(sel, i, v)) mirror(sel, i); return; }
	const m = MOD.indexOf(name);
	if (m < 0) return;
	M[sel][m] = v; sendMod(sel);
	store();
}
function track(v) { sel = v; if (ready) showTrack(); }
function pattern(v) { pat = v; if (!ready) return; needFill(); outlet(2, "pat", v); outlet(4, "pat", v); mirrorAll(SEQ.length); showTrack(); }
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
function timesig(a, b) { if (a > 0 && b > 0) { barLen = a * 4 / b; outlet(2, "bar", barLen); mode(divide); if (ready) for (let t = 0; t < NT; t++) sendMod(t); } }
function setmute(t) { mute[t] = mute[t] ? 0 : 1; pokeMute(t); mirror(t, NTP - 1); }
function setpair(t, p) { pair[t] = p; if (bp) bp.poke(1, 1032 + t, p); outlet(1, t, "pr", p); store(); dirty(); }
function select(t) { outlet(6, "Track", t); }
function choose(p) { outlet(6, "Pattern", p); }
function toggle(t, i) { edit(t, i, 0, D[idx(pat, fill, t, i)] ? 0 : 1); }
function edit(t, i, f, v) {
	const b = idx(pat, fill, t, i);
	if (f === 4 || f === 5) v = Math.round(v);
	if (f === 8) D[b] = 1 + Math.round(v);             // condition: it also switches the step on
	else D[b + f] = v;
	if (f === 1) D[b] = v > 0.02 ? D[b] || 1 : 0;              // drawing in the Vel lane also switches steps on and off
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
	store(); mirrorAll(SEQ.length); showTrack(); dirty();
}
// MIDI notes C1-G1 (36-43) play the tracks
function note(p, v) {
	const t = p - 36;
	if (t < 0 || t >= NT || !v) return;
	hitN = hitN % 1000 + 1;
	outlet(1, t, "hit", hitN * 2 + Math.min(0.999, v / 127));
	if (rec) record(t, v / 127);
}
// Rec: the hit goes to the nearest step. A step still to come is written after it has passed, or it would sound twice
function recording(v) { rec = v ? 1 : 0; outlet(4, "rec", rec); }
function record(t, vel) {
	if (!bs || !ready) return;
	const st = bs.peek(1, 0, 64), q = Q[pat * NT + t], now = st[t], frac = st[56 + t], f = fill;
	if (!(st[9] > 0.5) || now < 0 || st[8] !== pat) return;
	const p = pat, late = frac > 0.5, i = late ? (now + 1) % q[0] : now;
	const put = () => {
		const b = idx(p, f, t, i);
		D[b] = D[b] || 1; D[b + 1] = vel;
		if (bd) bd.poke(1, b, Array.from(D.subarray(b, b + NF)));
		store(); dirty();
	};
	if (!late) { put(); return; }
	const spb = divide ? q[0] / barLen * RATES[q[1]] : 4 * RATES[q[1]];
	new Task(put).schedule((1 - frac + Math.max(0, D[idx(p, f, t, i) + 3])) / spb / Math.max(0.3, st[10]) * 1000 + 40);
}

// ---------- pattern to a MIDI clip, in the first empty slot of this track ----------
function msw(v) { mac.msw = v; }
function mrot(v) { mac.mrot = v; }
function met(c, cyc, prev) {                           // the same conditions as in sequencer.genexpr
	if (c < 1) return true;
	if (c === 1) return cyc === 0;
	if (c === 2) return cyc !== 0;
	if (c === 3) return prev;
	if (c === 4) return !prev;
	const n = c < 7 ? 2 : c < 10 ? 3 : c < 14 ? 4 : 8, a = c - (c < 7 ? 5 : c < 10 ? 7 : c < 14 ? 10 : 14);
	return cyc % n === a;
}
function clipNotes(len) {
	const notes = [];
	for (let t = 0; t < NT; t++) {
		if (mute[t]) continue;
		const q = Q[pat * NT + t], L = q[0], spb = divide ? L / barLen * RATES[q[1]] : 4 * RATES[q[1]], sw = Math.min(0.75, q[4] + mac.msw);
		let prev = true;
		for (let k = 0; k < Math.round(len * spb); k++) {
			const cyc = Math.floor(k / L), i = (((k - q[2] - mac.mrot - q[3] * cyc) % L) + L) % L, b = idx(pat, fill, t, i);
			if (!D[b]) continue;
			const c = Math.round(D[b]) - 1, ok = met(c, cyc, prev);
			if (c > 0) prev = ok;
			if (!ok || D[b + 2] < 0.005) continue;
			const n = Math.max(1, D[b + 4]), te = k + Math.max(-0.5, Math.min(0.95, D[b + 3] + (k % 2) * sw));
			for (let r = 0; r < n; r++) {
				const at = (te + r / n) / spb;
				if (at >= len) break;
				notes.push({ pitch: 36 + t, start_time: Math.max(0, at), duration: 0.9 / n / spb, velocity: Math.max(1, Math.round(D[b + 1] * Math.pow(0.88, r) * 127)), probability: D[b + 2] });
			}
		}
	}
	return notes;
}
// the shortest length, up to 16 bars, after which every ring is back at the start
function clipLength() {
	for (let n = 1; n < 16; n *= 2) {
		const ok = Q.slice(pat * NT, (pat + 1) * NT).every((q, t) => {
			let used = false, per = 1;
			for (let i = 0; i < q[0]; i++) { const o = D[idx(pat, fill, t, i)]; if (o) { used = true; if (o > 5) per = Math.max(per, o < 8 ? 2 : o < 11 ? 3 : o < 15 ? 4 : 8); } }
			if (!used || mute[t]) return true;
			const spb = divide ? q[0] / barLen * RATES[q[1]] : 4 * RATES[q[1]], cyc = n * barLen * spb / q[0];
			return Math.abs(cyc / per - Math.round(cyc / per)) < 1e-6 && Math.abs(cyc * q[3] / q[0] - Math.round(cyc * q[3] / q[0])) < 1e-6;
		});
		if (ok) return n * barLen;
	}
	return 16 * barLen;
}
function say(s) { outlet(4, "say", s); }
function toclip() {
	const len = clipLength(), notes = clipNotes(len);
	if (!notes.length) { say("empty pattern"); return; }
	let tr = new LiveAPI("this_device canonical_parent");
	for (let i = 0; i < 12 && tr.id != 0 && tr.type !== "Track"; i++) tr = new LiveAPI(tr.unquotedpath + " canonical_parent");
	if (tr.id == 0 || tr.type !== "Track") { say("no track"); return; }
	const n = tr.getcount("clip_slots");
	for (let i = 0; i < n; i++) {
		const path = tr.unquotedpath + " clip_slots " + i, slot = new LiveAPI(path);
		if (Number(slot.get("has_clip"))) continue;
		slot.call("create_clip", len);
		const clip = new LiveAPI(path + " clip");
		if (clip.id == 0) { say("no clip"); return; }
		clip.set("name", "OrbitDrum P" + (pat + 1) + (fill ? " Fill" : ""));
		clip.call("add_new_notes", { notes: notes });
		say("clip in slot " + (i + 1));
		return;
	}
	say("no empty slot");
}
