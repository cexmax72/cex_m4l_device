// am_rings.js - cex_instr_Ambient: the four euclidean rhythms (object [v8ui]): rows in layout A, rings in layout B
// Inlet 0: layout 0/1 | k1..k4 v | n1..n4 v | steps <4 steps playing, -1 = stopped> | notes 0/1 (Notes mode)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const K = [5,7,9,3], N = [16,12,14,10];
let big = 0, cur = [-1, -1, -1, -1], notes = 0;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function anything() {
	const a = arrayfromargs(arguments), m = messagename, i = Number(m[1]) - 1;
	if (m === "steps") { if (a.every((q, j) => q === cur[j])) return; cur = a; }
	else if (m === "layout") big = a[0] ? 1 : 0;
	else if (m === "notes") notes = a[0];
	else if (m[0] === "k" && i >= 0) K[i] = a[0];
	else if (m[0] === "n" && i >= 0) N[i] = a[0];
	mgraphics.redraw();
}
const hit = (j, i) => (i * K[j]) % N[j] < K[j];
function paint() {
	const g = mgraphics, [w, h] = dims(), al = notes ? 0.35 : 1;
	for (let j = 0; j < 4; j++) for (let i = 0; i < N[j]; i++) {
		const on = hit(j, i), now = i === cur[j] && !notes;
		if (now) g.set_source_rgba(1, 1, 1, 1); else if (on) g.set_source_rgba(0.94, 0.66, 0.12, al); else g.set_source_rgba(big ? 0.4 : 0.11, big ? 0.4 : 0.11, big ? 0.4 : 0.11, al);
		if (big) {
			const R = Math.min(w, h) / 2 - 4, r = R * (0.34 + 0.22 * j), a = i / N[j] * 2 * Math.PI - Math.PI / 2, q = on ? 3.4 : 1.7;
			g.ellipse(w / 2 + r * Math.cos(a) - q, h / 2 + r * Math.sin(a) - q, 2 * q, 2 * q);
		} else {
			const c = w / 16, e = h / 4;
			g.rectangle(i * c, j * e + e / 2 - 4.5, c - 1.5, 9);
		}
		g.fill();
	}
}
