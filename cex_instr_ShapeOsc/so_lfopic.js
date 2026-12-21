// so_lfopic.js - cex_instr_ShapeOsc (v3)
// Small picture next to Sync: the LFO shape (Sine, Tri, Saw, Sq, S&H), or with "env 1" the fall of Pitch Env.
// Inlet 0: shape 0..4 | env 0/1 | bang (redraw)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let shape = 0, env = 0;
const RND = [0.3, -0.7, 0.9, -0.2, 0.5, -0.9];
function wave(p) {
	const u = p - Math.floor(p);
	switch (shape) {
		case 0: return Math.sin(2 * Math.PI * u);
		case 1: return u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4;
		case 2: return 2 * u - 1;
		case 3: return u < 0.5 ? 1 : -1;
		default: return RND[Math.floor(p * 4) % RND.length];
	}
}
function paint() {
	const s = mgraphics.size, w = s[0], h = s[1];
	mgraphics.set_line_width(1.3);
	if (env) {
		mgraphics.set_source_rgba(0.94, 0.66, 0.12, 1);
		for (let i = 0; i <= 40; i++) {
			const t = i / 40, x = t * (w - 2) + 1, v = Math.pow(1 - Math.min(t * 1.6, 1), 3);
			const y = h - 2 - v * (h - 4);
			if (i) mgraphics.line_to(x, y); else mgraphics.move_to(x, y);
		}
	} else {
		mgraphics.set_source_rgba(0.56, 0.53, 0.91, 1);
		for (let i = 0; i <= 60; i++) {
			const p = i / 60 * 1.5, x = i / 60 * (w - 2) + 1, y = h / 2 - wave(p) * (h / 2 - 2);
			if (i) mgraphics.line_to(x, y); else mgraphics.move_to(x, y);
		}
	}
	mgraphics.stroke();
}
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "shape") shape = Math.max(0, Math.min(4, a[0] | 0));
	else if (messagename === "env") env = a[0] ? 1 : 0;
	mgraphics.redraw();
}
function bang() { mgraphics.redraw(); }
