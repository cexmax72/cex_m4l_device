// am_tables.js - cex_instr_Ambient: the wavetables of Grains (object [v8])
// Five banks of 8 waves, made here by adding harmonics; every wave in 9 versions with 256, 128 ... 1 harmonics (no aliasing).
// Inlet 0: buf <name of the buffer~> | bank <0-4>

autowatch = 1;
inlets = 1;
outlets = 0;

const N = 1024, FR = 8, MIP = 9;
let name = "", bank = 0;
const SIN = new Float64Array(N);
for (let i = 0; i < N; i++) SIN[i] = Math.sin(2 * Math.PI * i / N);
const g = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (w * w));
// loudness of harmonic h in the bank b at the place t (0-1)
const AMP = [
	(h, t) => g(h, 1, 0.8) + t * 0.5 * (h === 2 ? 1 : 0) + 0.6 * g(h, 3 + 9 * t, 0.8 + 1.5 * t) * (0.3 + 0.7 * t) + 0.25 * t * g(h, 11 + 12 * t, 3),      // Glass
	(h, t) => { const f = h * 160, a = [600, 420, 300, 500, 750], b = [1040, 1900, 870, 2300, 1300], p = t * 4, i = Math.min(3, Math.floor(p)), k = p - i;   // Choir
		return (0.15 + g(f, a[i] + (a[i + 1] - a[i]) * k, 190) + 0.6 * g(f, b[i] + (b[i + 1] - b[i]) * k, 260) + 0.25 * g(f, 2800, 350)) / Math.pow(h, 0.7); },
	(h, t) => { const d = [1, 2, 3, 4, 6, 8, 10, 12, 16], i = d.indexOf(h); return i < 0 ? 0 : i === 0 ? 1 : 0.75 * Math.max(0, Math.min(1, t * 9 - i + 1.6)); },   // Organ
	(h, t) => (h % 2 ? 1 : 0.12 + 0.6 * t) / Math.pow(h, 2.6 - 1.2 * t),                                                                                     // Soft
	(h, t) => (h < 48 ? 1 : 0) * Math.pow(Math.abs(Math.sin(h * (1.7 + t * 2.3))), 2) / Math.pow(h, 1.15) * (h === 1 ? 2 : 1)                               // Air
];
function anything() {
	const v = arguments[0];
	if (messagename === "buf") name = String(v);
	else if (messagename === "bank") bank = Math.max(0, Math.min(AMP.length - 1, Math.round(v)));
	else return;
	make();
}
function make() {
	if (!name) return;
	const b = new Buffer(name);
	if (!b || b.framecount() < MIP * FR * (N + 1)) return;
	for (let f = 0; f < FR; f++) {
		const amp = [];
		for (let h = 1; h <= 256; h++) amp[h] = AMP[bank](h, f / (FR - 1));
		let s = 0;
		for (let h = 1; h <= 256; h++) s += amp[h] * amp[h];
		const k = 0.5 / Math.sqrt(s / 2) * 0.7, y = new Float64Array(N);
		// from the darkest version to the brightest: each one adds harmonics to the one before
		let done = 0;
		for (let m = MIP - 1; m >= 0; m--) {
			const top = 256 >> m;
			for (let h = done + 1; h <= top; h++) {
				if (amp[h] < 1e-5) continue;
				const a = amp[h] * k, p = h === 1 ? 0 : (h * h * 37) % N;
				for (let i = 0; i < N; i++) y[i] += a * SIN[(h * i + p) % N];
			}
			done = top;
			const out = Array.from(y);
			out.push(y[0]);
			b.poke(1, (m * FR + f) * (N + 1), out);
		}
	}
}
