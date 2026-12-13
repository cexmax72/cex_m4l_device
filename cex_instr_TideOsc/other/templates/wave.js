// to_wave.js - cex_instr_TideOsc
// Wave display (object [v8ui], layouts A and B): an approximate drawing of the waveform from
// Shape, Slope and Smooth (the real curves are tables inside the engine; this is a guide).
// Inlet 0: shape v | slope v | smooth v (0..1, from the dials)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let sh = 0.5, sl = 0.5, sm = 0.5;
const TEAL = [0.36, 0.79, 0.65];

function dims() {   // presentation size (box.rect is the patching rect)
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}

// one cycle, phase 0..1 -> -1..1
function curve(p) {
	const s = Math.max(0.002, Math.min(0.998, sl));
	let u = p < s ? p / s : 1 - (p - s) / (1 - s);            // slope: rise / fall
	if (sh < 0.5) u = Math.pow(u, 1 + (0.5 - sh) * 6);         // shape: exponential side
	else {
		const k = (sh - 0.5) * 2;                              // shape: towards sine, then square
		const sine = 0.5 - 0.5 * Math.cos(Math.PI * u);
		const sq = 0.5 + 0.5 * Math.tanh((u - 0.5) * 12) / Math.tanh(6);
		u = k < 0.5 ? u + (sine - u) * k * 2 : sine + (sq - sine) * (k - 0.5) * 2;
	}
	let y = 2 * u - 1;
	if (sm > 0.5) y = Math.sin(y * (1 + (sm - 0.5) * 8) * Math.PI / 2);   // wavefolder
	return y;
}

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	g.set_source_rgba(0.22, 0.22, 0.22, 1);
	g.set_line_width(1);
	g.move_to(0, h / 2); g.line_to(w, h / 2); g.stroke();
	const n = Math.max(2, Math.floor(w)), pts = [];
	for (let i = 0; i <= n; i++) pts.push(curve(((i / n) * 2) % 1));
	if (sm < 0.5) {                                            // low-pass: smooth the drawing
		const r = Math.round((0.5 - sm) * 2 * n / 12);
		const src = pts.slice();
		for (let i = 0; i <= n; i++) {
			let a = 0, c = 0;
			for (let j = -r; j <= r; j++) { a += src[(i + j + n) % n]; c++; }
			pts[i] = (a / c) * (1 + (0.5 - sm) * 0.3);
		}
	}
	g.set_source_rgba(TEAL[0], TEAL[1], TEAL[2], 1);
	g.set_line_width(1.5);
	pts.forEach((y, i) => {
		const px = (i / n) * w, py = h / 2 - Math.max(-1, Math.min(1, y)) * (h / 2 - 4);
		if (i) g.line_to(px, py); else g.move_to(px, py);
	});
	g.stroke();
}

function shape(v) { sh = v; mgraphics.redraw(); }
function slope(v) { sl = v; mgraphics.redraw(); }
function smooth(v) { sm = v; mgraphics.redraw(); }
