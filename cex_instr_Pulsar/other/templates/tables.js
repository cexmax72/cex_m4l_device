// pl_tables.js - cex_instr_Pulsar: waveforms, envelopes and vowels (object [v8])
// Writes buffer~ ---pltab: 8 waves x 17 levels x 1025 points (the last repeats the first; level k keeps 256 / 2^(k/2) harmonics),
// 6 envelopes x 1025, 5 vowels x 6 (log2 of three frequencies, three levels). The same numbers are in pulsar.genexpr.
// Inlet 0: buf <table> <user file> | init | load <path> (a dropped WAV) | userloaded
// Outlet 0: rebind | wave <0-7> <64 points> (for the display) | picked (a file was dropped: choose User) | readuser <path>

autowatch = 1;
inlets = 1;
outlets = 1;

const N = 1024, M = 1025, LV = 17, NW = 8, NE = 6, VOWELS = NW * LV * M + NE * M, SIZE = VOWELS + 30;
let tab = null, user = null, ready = false, path = "", pending = false, opened = false, cycle = null;

const T = 2 * Math.PI, { sin, cos, exp, abs, PI } = Math;
function noisy() { let s = 4711; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, o = new Float64Array(N);
	for (let k = 1; k <= 40; k++) { const p = r(), a = (0.4 + r()) / Math.sqrt(k); for (let i = 0; i < N; i++) o[i] += a * sin(T * (k * i / N + p)); } return o; }
const NOISE = noisy();
const WAVE = [
	t => sin(T * t),                                                              // Sine
	t => 1 - 4 * abs(((t + 0.25) % 1) - 0.5),                                     // Triangle
	t => 1 - 2 * ((t + 0.5) % 1),                                                 // Saw
	t => (t < 0.5 ? 1 : -1),                                                      // Square
	t => { const x = 8 * PI * (t - 0.5); return abs(x) < 1e-6 ? 1 : sin(x) / x; },// Sinc
	t => sin(4.2 * sin(T * t)),                                                   // Fold
	t => NOISE[Math.round(t * N) % N]                                             // Noise
];
// without a file User is an octave and a fifth over the fundamental
const empty = t => sin(T * t) + 0.5 * sin(2 * T * t) + 0.5 * sin(3 * T * t);
const ENV = [
	() => 1,                                                                      // Rect
	t => exp(-0.5 * Math.pow((t - 0.5) / 0.16, 2)) ,                              // Gauss
	t => (exp(-5 * t) - exp(-5)) / (1 - exp(-5)),                                 // Decay
	t => (exp(-5 * (1 - t)) - exp(-5)) / (1 - exp(-5)),                           // Attack
	t => 1 - abs(2 * t - 1),                                                      // Triangle
	t => (t < 0.15 ? 0.5 - 0.5 * cos(PI * t / 0.15) : 1) * exp(-3.5 * t) * (t > 0.8 ? 0.5 + 0.5 * cos(PI * (t - 0.8) / 0.2) : 1) * 1.6   // FOF
];
const VOW = [[650, 1080, 2650, 0, -6, -7], [400, 1700, 2600, 0, -12, -11], [290, 1870, 2800, 0, -13, -15], [400, 800, 2600, 0, -9, -12], [350, 600, 2700, 0, -14, -16]];

function build(w) {
	const x = new Float64Array(N), A = new Float64Array(257), B = new Float64Array(257);
	if (w === 7 && cycle) x.set(cycle); else { const f = w < 7 ? WAVE[w] : empty; for (let i = 0; i < N; i++) x[i] = f(i / N); }
	let pw = 0;
	for (let k = 1; k <= 256; k++) {
		let a = 0, b = 0;
		for (let i = 0; i < N; i++) { const q = (i * k) % N; a += x[i] * CS[q]; b += x[i] * SN[q]; }
		A[k] = a * 2 / N; B[k] = b * 2 / N; pw += (A[k] * A[k] + B[k] * B[k]) / 2;
	}
	const g = 0.707 / Math.sqrt(Math.max(pw, 1e-9));        // the same loudness as the sine
	for (let l = 0; l < LV; l++) {
		const top = 256 / Math.pow(2, l / 2), H = Math.floor(top + 0.01), out = new Array(M).fill(0);
		for (let k = 1; k <= H; k++) {
			const u = k > 1 ? k / (H + 1) : 0, s = g * (u > 0 ? sin(PI * u) / (PI * u) : 1), a = A[k] * s, b = B[k] * s;
			if (abs(a) + abs(b) < 1e-7) continue;
			for (let i = 0; i < N; i++) { const q = (i * k) % N; out[i] += a * CS[q] + b * SN[q]; }
		}
		out[N] = out[0];
		tab.poke(1, (w * LV + l) * M, out);
		if (l === 4) { const v = [w]; for (let i = 0; i < 64; i++) v.push(out[i * 16]); outlet(0, ["wave"].concat(v)); }
	}
}
const CS = new Float64Array(N), SN = new Float64Array(N);
for (let i = 0; i < N; i++) { CS[i] = cos(T * i / N); SN[i] = sin(T * i / N); }
function rest() {
	ENV.forEach((f, e) => { const o = []; for (let i = 0; i < M; i++) o.push(f(i / N)); tab.poke(1, (NW * LV + e) * M, o); });
	const v = []; VOW.forEach(r => r.forEach((x, i) => v.push(i < 3 ? Math.log2(x) : Math.pow(10, x / 20)))); tab.poke(1, VOWELS, v);
}
let queue = [];
const work = new Task(() => { if (!queue.length) return; build(queue.shift()); if (queue.length) work.schedule(15); });
function later(l) { queue = l.concat(queue.filter(w => l.indexOf(w) < 0)); work.schedule(5); }

// ---------- messages ----------
let want = 0;
function buf(a, b) { tab = new Buffer(a); user = new Buffer(b); }
function use(w) { want = w; }                                 // the wave in use is written first
function init() {
	if (!tab) return;
	tab.send("sizeinsamps", SIZE, 1);
	ready = true;
	rest();
	outlet(0, "rebind");
	later([want].concat([0, 1, 2, 3, 4, 5, 6, 7].filter(w => w !== want)));
	if (path) read();
	opened = true;
}
// if the buffer~ does not bang when the file is read, read it anyway after 1.5 s
const poll = new Task(() => { if (pending) userloaded(); });
function read() { pending = true; outlet(0, "readuser", path); poll.schedule(1500); }
function load() {
	const p = arrayfromargs(arguments).join(" ");
	if (!p || p === "none") return;                             // no file yet
	path = p;
	if (!ready) return;                                         // the path saved with the set arrives before init
	read();
	if (opened) outlet(0, "picked");
}
// one cycle of the file, where it is loudest: its length comes from the autocorrelation (512 samples if there is no pitch)
function userloaded() {
	if (!pending || !user) return;
	pending = false;
	const n = user.framecount(), F = 2048;
	if (!(n > 63)) { post("cex_instr_Pulsar: the file is empty or unreadable\n"); return; }
	let best = -1, at = 0;
	for (let i = 0, step = Math.max(F, Math.floor(n / 200)); i === 0 || i + F <= n; i += step) {
		const x = [].concat(user.peek(1, i, Math.min(F, n))), p = x.reduce((s, v) => s + v * v, 0);
		if (p > best) { best = p; at = i; }
	}
	const x = [].concat(user.peek(1, at, Math.min(F, n - at))), L = x.length, h = L >> 1;
	const ac = [];
	let top = 0, per = Math.min(512, h);
	for (let d = 24; d < h; d++) { let s = 0, a = 1e-9, b = 1e-9; for (let i = 0; i < h; i++) { s += x[i] * x[i + d]; a += x[i] * x[i]; b += x[i + d] * x[i + d]; } ac[d] = s / Math.sqrt(a * b); top = Math.max(top, ac[d]); }
	if (top > 0.5) for (let d = 25; d < h - 1; d++) if (ac[d] > 0.9 * top && ac[d] >= ac[d - 1] && ac[d] >= ac[d + 1]) { per = d; break; }
	let z = 0;                                                  // from a zero going up, so the pulse starts softly
	for (let i = 1; i + per < L; i++) if (x[i - 1] <= 0 && x[i] > 0) { z = i; break; }
	const jump = (x[Math.min(L - 1, z + per)] || 0) - x[z];
	cycle = new Float64Array(N);
	for (let i = 0; i < N; i++) { const p = z + i * per / N, k = Math.min(L - 2, Math.floor(p)), f = Math.min(1, p - k); cycle[i] = x[k] + (x[k + 1] - x[k]) * f - jump * i / N; }
	later([7]);
}
