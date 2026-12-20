// tr_tables.js - cex_instr_Terrain: the surfaces (object [v8])
// Writes buffer~ ---trter: 8 surfaces x 6 levels x 257 x 257 heights (the last row and column repeat the first: the map has
// no edges). Level k keeps about 24 / 2^k waves across the map: the engine chooses it from the pitch, so high notes do not alias.
// One surface at a time, a little after loading, so Live does not stop.
// Inlet 0: buf <table> <user file> | init | load <path> (a dropped WAV) | userloaded
// Outlet 0: rebind | surface <0-7> (written) | picked (a file was dropped: choose User) | readuser <path>

autowatch = 1;
inlets = 1;
outlets = 1;

const N = 256, M = 257, LV = 6, NS = 8;
let tab = null, user = null, ready = false, path = "", pending = false, queue = [], opened = false;

// ---------- FFT of one line of 256 ----------
const CS = new Float64Array(N / 2), SN = new Float64Array(N / 2), RV = new Uint16Array(N);
for (let i = 0; i < N / 2; i++) { CS[i] = Math.cos(2 * Math.PI * i / N); SN[i] = -Math.sin(2 * Math.PI * i / N); }
for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 8; b++) if (i & (1 << b)) r |= 128 >> b; RV[i] = r; }
const LR = new Float64Array(N), LI = new Float64Array(N);
function line(re, im, o, s) {
	for (let i = 0; i < N; i++) { const q = o + RV[i] * s; LR[i] = re[q]; LI[i] = im[q]; }
	for (let size = 2; size <= N; size <<= 1) {
		const h = size >> 1, st = N / size;
		for (let a0 = 0; a0 < N; a0 += size) for (let k = 0; k < h; k++) {
			const c = CS[k * st], d = SN[k * st], a = a0 + k, b = a + h, x = LR[b] * c - LI[b] * d, y = LR[b] * d + LI[b] * c;
			LR[b] = LR[a] - x; LI[b] = LI[a] - y; LR[a] += x; LI[a] += y;
		}
	}
	for (let i = 0; i < N; i++) { const q = o + i * s; re[q] = LR[i]; im[q] = LI[i]; }
}
function fft2(re, im) { for (let i = 0; i < N; i++) line(re, im, i * N, 1); for (let i = 0; i < N; i++) line(re, im, i, N); }

// ---------- heights: f(u, v), u and v from 0 to 1, the same at both ends ----------
const T = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const near = a => a - Math.floor(a + 0.5);             // shortest way round the map
const dist = (a, b) => Math.hypot(near(a), near(b));
function points(seed, n) { const r = rng(seed); return Array.from({ length: n }, () => [r(), r(), r()]); }
const PH = points(17, 16), PC = points(91, 14);
function noiseSum(u, v, s) {                           // sum of waves in many directions
	let y = 0, a = 1;
	const r = rng(s);
	for (let o = 1; o <= 8; o++) { const i = Math.round((r() * 2 - 1) * o), j = Math.round((r() * 2 - 1) * o) || 1; y += a * sin(T * (i * u + j * v + r())); a *= 0.8; }
	return y;
}
const waves = (u, v) => 0.5 * sin(T * 2 * u + 1.3 * sin(T * v)) + 0.35 * cos(T * (3 * v - u)) + 0.3 * sin(T * (u + v) + sin(T * 2 * u));
const tri = x => 4 * Math.abs(near(x)) - 1;
const SURF = [
	waves,                                                                                                        // Waves
	(u, v) => { const d1 = Math.hypot(sin(Math.PI * (u - 0.35)), sin(Math.PI * (v - 0.4))), d2 = Math.hypot(sin(Math.PI * (u - 0.8)), sin(Math.PI * (v - 0.75)));   // Ripples
		return cos(22 * d1) * Math.exp(-1.6 * d1) + 0.7 * cos(17 * d2) * Math.exp(-1.6 * d2); },
	(u, v) => PH.reduce((s, p) => { const d = dist(u - p[0], v - p[1]), w = 0.05 + 0.09 * p[2]; return s + (p[2] > 0.35 ? 1 : -0.8) * Math.exp(-d * d / (w * w)); }, 0),   // Hills
	(u, v) => { let a = 9, b = 9; for (const p of PC) { const d = dist(u - p[0], v - p[1]); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.min(1, 5 * (b - a)) - 1.5 * a; },   // Cells
	(u, v) => 1 - 2 * Math.abs(noiseSum(u, v, 5)) * 0.6 + 0.3 * (1 - 2 * Math.abs(noiseSum(v, u, 23))),                // Ridges
	(u, v) => Math.max(tri(2 * u + v), tri(u - 2 * v + 0.3), tri(3 * v + 0.1) * 0.8) - 0.6 * Math.max(tri(2 * u + 0.4), tri(v - u)),   // Facets
	(u, v) => sin(3.4 * waves(u, v) + 1.2 * noiseSum(u, v, 41) * 0.5)                                                // Folds
];
// User without a file: one sine valley
let grid = null;
const empty = (u, v) => sin(T * u);

function build(s) {
	const re = new Float64Array(N * N), im = new Float64Array(N * N), f = s < 7 ? SURF[s] : empty;
	if (s === 7 && grid) re.set(grid);
	else for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) re[y * N + x] = f(x / N, y / N);
	fft2(re, im);
	re[0] = im[0] = 0;
	let pw = 0;
	const fr = i => (i < N / 2 ? i : i - N), lp = (x, y, fc) => Math.exp(-0.35 * (fr(x) * fr(x) + fr(y) * fr(y)) / (fc * fc));
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = lp(x, y, 24), i = y * N + x; pw += (re[i] * re[i] + im[i] * im[i]) * g * g; }
	const k = 0.4 / Math.sqrt(Math.max(pw, 1e-9)) * 1;       // 1 / N^2 of the inverse and the same average height for all
	for (let l = 0; l < LV; l++) {
		const a = new Float64Array(N * N), b = new Float64Array(N * N), fc = 24 / Math.pow(2, l);
		for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, g = lp(x, y, fc) * k; a[i] = re[i] * g; b[i] = -im[i] * g; }
		fft2(a, b);
		const out = new Array(M * M);
		for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) out[y * M + x] = Math.max(-1.6, Math.min(1.6, a[(y % N) * N + x % N]));
		tab.poke(1, (s * LV + l) * M * M, out);
	}
	outlet(0, "surface", s);
}
const work = new Task(() => {
	if (!queue.length) return;
	build(queue.shift());
	if (queue.length) work.schedule(30);
});
function later(list) { queue = list.concat(queue.filter(s => list.indexOf(s) < 0)); work.schedule(5); }

// ---------- messages ----------
let want = [0, 1];
function buf(a, b) { tab = new Buffer(a); user = new Buffer(b); }
function init() {
	if (!tab) return;
	tab.send("sizeinsamps", NS * LV * M * M, 1);
	ready = true;
	outlet(0, "rebind");
	later(want.concat([0, 1, 2, 3, 4, 5, 6, 7].filter(s => want.indexOf(s) < 0)));
	if (path) read();
	opened = true;
}
function use(i, s) { want[i] = s; }                    // the surfaces in use are written first
// if the buffer~ does not bang when the file is read, read it anyway after 1.5 s
const poll = new Task(() => { if (pending) userloaded(); });
function read() { pending = true; outlet(0, "readuser", path); poll.schedule(1500); }
function load() {
	path = arrayfromargs(arguments).join(" ");
	if (!ready) return;                                  // the path saved with the set arrives before init
	read();
	if (opened) outlet(0, "picked");
}
// the file becomes a map: one line of 256 heights for each piece of it, from the start (top) to the end (middle) and back
function userloaded() {
	if (!pending || !user) return;
	pending = false;
	const n = user.framecount();
	if (!(n > 0)) { post("cex_instr_Terrain: the file is empty or unreadable\n"); return; }
	const F = 2048, rows = Math.max(1, Math.min(64, Math.floor(n / F))), L = [];
	for (let r = 0; r < rows; r++) {
		const len = n < F ? n : F, x = [].concat(user.peek(1, Math.floor(r * Math.floor(n / F) / rows) * F, len)), o = new Float64Array(N);
		for (let i = 0; i < N; i++) {
			const a = Math.floor(i * len / N), b = Math.max(a + 1, Math.floor((i + 1) * len / N));
			let s = 0;
			for (let q = a; q < b; q++) s += x[q];
			o[i] = s / (b - a);
		}
		// the two ends of the line meet
		const j = o[N - 1] - o[0];
		for (let i = 0; i < N; i++) o[i] -= j * (i / (N - 1) - 0.5);
		let p = 0;
		for (let i = 0; i < N; i++) p += o[i] * o[i];
		p = 1 / Math.sqrt(p / N + 1e-6);
		for (let i = 0; i < N; i++) o[i] *= Math.min(p, 30);
		L.push(o);
	}
	grid = new Float64Array(N * N);
	for (let y = 0; y < N; y++) {
		const t = (1 - Math.abs(2 * y / N - 1)) * (rows - 1), a = Math.floor(t), b = Math.min(rows - 1, a + 1), f = t - a;
		for (let x = 0; x < N; x++) grid[y * N + x] = L[a][x] * (1 - f) + L[b][x] * f;
	}
	later([7]);
}
