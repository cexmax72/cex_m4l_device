// tr_table.js - cex_instr_Transient (generated from kit/templates/table.js)
// A curve of 64 points drawn on the display, written in a buffer~ for gen~ and saved with the set.
// Inlet 0: buf <name> | do draw i v | do shape n | restore <list> | init | <rules of the device>
// Outlets: 0 display (table <points>) | 1 storage (set <list>) | 2 bang: buffer written | 3 controls

autowatch = 1;
inlets = 1;
outlets = 4;

const N = 64, SIZE = 2048;
let v = new Array(N).fill(0), b = null;
const rnd = (a, c) => a + (c - a) * Math.random();
// ---------- of the device: function shape(n) gives the N points, function scatter() moves the controls ----------
// ready drawings: click, thud, spike, chirp, glass, noise, double, saw
function shape(n) {
	const f = [t => Math.exp(-9 * t) * Math.sin(12 * t) * 1.3, t => Math.exp(-4 * t) * Math.sin(Math.PI * 2 * 1.2 * Math.sqrt(t)), t => (t < 0.06 ? t / 0.06 : t < 0.12 ? 1 - (t - 0.06) / 0.03 : -Math.exp(-14 * (t - 0.12))),
		t => Math.exp(-3 * t) * Math.sin(2 * Math.PI * (9 * t - 5 * t * t)), t => Math.exp(-4 * t) * Math.sin(2 * Math.PI * 11 * t) * Math.cos(2 * Math.PI * 4 * t), t => Math.exp(-5 * t) * rnd(-1, 1),
		t => Math.exp(-14 * t) - 0.9 * (t > 0.45 ? Math.exp(-14 * (t - 0.45)) : 0), t => 1 - 2 * t][n % 8];
	const o = []; for (let i = 0; i < N; i++) o.push(Math.max(-1, Math.min(1, f(i / (N - 1))))); return o;
}
function scatter() { v = shape(Math.floor(rnd(0, 8))).map((x, i) => Math.max(-1, Math.min(1, x + rnd(-0.3, 0.3) * Math.exp(-3 * i / N)))); write(); save(); }

function buf(n) { b = new Buffer(n); }
function write() {
	if (b) {
		const o = new Array(SIZE + 1);
		for (let i = 0; i <= SIZE; i++) {              // the points joined by smooth curves
			const x = i / SIZE * (N - 1), k = Math.min(N - 2, Math.floor(x)), f = x - k, q = j => v[Math.max(0, Math.min(N - 1, j))];
			o[i] = q(k) + 0.5 * f * (q(k + 1) - q(k - 1) + f * (2 * q(k - 1) - 5 * q(k) + 4 * q(k + 1) - q(k + 2) + f * (3 * (q(k) - q(k + 1)) + q(k + 2) - q(k - 1))));
		}
		b.poke(1, 0, o);
		outlet(2, "bang");
	}
	outlet(0, ["table"].concat(v));
}
function init() { if (v.every(x => x === 0)) v = shape(0); write(); }
function save() { outlet(1, ["set"].concat(v)); }
function restore() { const a = arrayfromargs(arguments); if (a.length === N) { v = a; write(); } }
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename !== "do") return;
	if (a[0] === "draw") { v[Math.max(0, Math.min(N - 1, a[1] | 0))] = Math.max(-1, Math.min(1, a[2])); write(); }
	else if (a[0] === "keep") save();
	else if (a[0] === "shape") { v = shape(a[1]); write(); save(); }
	else if (a[0] === "scatter") scatter();
}
