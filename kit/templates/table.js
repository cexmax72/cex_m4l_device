// __P___table.js - __DEV__ (generated from kit/templates/table.js)
// A curve of __N__ points drawn on the display, written in a buffer~ for gen~ and saved with the set.
// Inlet 0: buf <name> | do draw i v | do shape n | restore <list> | init | <rules of the device>
// Outlets: 0 display (table <points>) | 1 storage (set <list>) | 2 bang: buffer written | 3 controls

autowatch = 1;
inlets = 1;
outlets = 4;

const N = __N__, SIZE = __SIZE__;
let v = new Array(N).fill(0), b = null;
const rnd = (a, c) => a + (c - a) * Math.random();
// ---------- of the device: function shape(n) gives the N points, function scatter() moves the controls ----------
__BODY__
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
