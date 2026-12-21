// wt_pathview.js - cex_instr_Wavetable (template cex_instr_TideOsc/other/templates/pathview.js, v3)
// Picture of the path on the 8x8 map (object [v8ui], display only). Inlet 0: path 0..4 | snap 0/1

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let pth = 0, snp = 0;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h);
	g.fill();
	const px = v => 6 + v * (w - 12), py = v => h - 6 - v * (h - 12);
	g.set_line_width(1);
	g.set_source_rgba(0.2, 0.2, 0.2, 1);
	for (let i = 0; i < 8; i++) {
		g.move_to(px(i / 7), 3); g.line_to(px(i / 7), h - 3); g.stroke();
		g.move_to(3, py(i / 7)); g.line_to(w - 3, py(i / 7)); g.stroke();
	}
	drawPath(g, pth, snp, 0.5, 0.5, 0.42, px, py);
}

function path(v) { pth = Math.round(v); mgraphics.redraw(); }
function snap(v) { snp = v ? 1 : 0; mgraphics.redraw(); }


// shapes of the path on the map (cex_instr_Wavetable v3), phase p 0..1 -> [x, y] in -1..1
// the same formulas as the gen~ of the voice: 0 Circle, 1 Line, 2 Square, 3 Eight, 4 Walk (here a fixed example)
const WALK = (function () { let s = 7, x = 0, y = 0; const a = [];
	const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 * 2 - 1; };
	for (let i = 0; i <= 12; i++) { a.push([x, y]); x = Math.max(-1, Math.min(1, x + r() * 0.8)); y = Math.max(-1, Math.min(1, y + r() * 0.8)); }
	return a; })();
function pathPoint(shape, p) {
	const t = 2 * Math.PI * p;
	switch (shape) {
	case 1: return [Math.cos(t), 0.4 * Math.cos(t)];
	case 2: { const s = Math.min(3, Math.floor(p * 4)), f = p * 4 - s;
		return [[1 - 2 * f, 1], [-1, 1 - 2 * f], [-1 + 2 * f, -1], [1, -1 + 2 * f]][s]; }
	case 3: return [Math.sin(t), 0.6 * Math.sin(2 * t)];
	case 4: { const k = Math.min(11, Math.floor(p * 12)), f = p * 12 - k, e = 0.5 - 0.5 * Math.cos(Math.PI * f), a = WALK[k], b = WALK[k + 1];
		return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; }
	default: return [Math.cos(t), Math.cos(t + Math.PI / 2)];
	}
}
// draws the path around (ux, uy) (map units 0..1) with radius orb (map units); px, py: map units -> pixels.
// With snap: the cells of the 8x8 map that the path touches.
function drawPath(g, shape, snap, ux, uy, orb, px, py) {
	g.set_source_rgba(0.69, 0.66, 0.93, 1);
	g.set_line_width(1.2);
	const seen = {};
	for (let i = 0; i <= 240; i++) {
		const [x, y] = pathPoint(shape, i / 240);
		let mx = Math.max(0, Math.min(1, ux + x * orb)), my = Math.max(0, Math.min(1, uy + y * orb));
		if (snap) {
			const k = Math.round(mx * 7) + "," + Math.round(my * 7);
			if (!seen[k]) { seen[k] = 1; g.rectangle(px(Math.round(mx * 7) / 7) - 3, py(Math.round(my * 7) / 7) - 3, 6, 6); g.fill(); }
		} else if (i) g.line_to(px(mx), py(my)); else g.move_to(px(mx), py(my));
	}
	if (!snap) g.stroke();
}
