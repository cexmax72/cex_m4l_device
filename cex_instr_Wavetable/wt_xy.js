// wt_xy.js - cex_instr_Wavetable (from cex_instr_ModalVoice/mo_xy.js)
// XY pad (object [v8ui]). The pad only drives the dials, which are the real parameters.
// With CFG.grid it draws the 8x8 wave map of the wavetable; with CFG.grid or CFG.orbit, the LFO orbit (a circle).
// Inlet 0: setx v | sety v | orbit r | path 0..4 | snap 0/1 (display only, from the dials)
// Outlet 0: x v | y v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

// <CONFIG> (written by other/genera_device.js)
const CFG = {"x":0.35,"y":0.6,"lx":"X","ly":"Y","color":[0.36,0.79,0.65],"grid":true};
// </CONFIG>

let tx = CFG.x, ty = CFG.y, orb = 0, pth = 0, snp = 0;   // v3: path 0..4 and snap of the LFO

function dims() {   // presentation size (box.rect is the patching rect)
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}

function paint() {
	const g = mgraphics, [w, h] = dims(), C = CFG.color;
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h);
	g.fill();
	const px = v => 6 + v * (w - 12), py = v => h - 6 - v * (h - 12);
	g.set_line_width(1);
	if (CFG.grid) {
		g.set_source_rgba(0.2, 0.2, 0.2, 1);
		for (let i = 0; i < 8; i++) {
			g.move_to(px(i / 7), 4); g.line_to(px(i / 7), h - 4); g.stroke();
			g.move_to(4, py(i / 7)); g.line_to(w - 4, py(i / 7)); g.stroke();
		}
	}
	const x = px(tx), y = py(ty);
	g.set_source_rgba(0.26, 0.26, 0.26, 1);
	g.move_to(x, 0); g.line_to(x, h); g.stroke();
	g.move_to(0, y); g.line_to(w, y); g.stroke();
	if ((CFG.grid || CFG.orbit) && orb > 0) {
		drawPath(g, pth, snp, tx, ty, orb, px, py);
	}
	if (h > 70) {
		g.set_source_rgba(0.5, 0.5, 0.5, 1);
		g.select_font_face("Arial");
		g.set_font_size(10);
		g.move_to(4, h - 4); g.show_text(CFG.lx);
		g.move_to(4, 12); g.show_text(CFG.ly);
	}
	g.set_source_rgba(C[0], C[1], C[2], 1);
	g.ellipse(x - 5, y - 5, 10, 10);
	g.fill();
}

function drag(x, y) {
	const [w, h] = dims();
	const nx = Math.max(0, Math.min(1, (x - 6) / (w - 12)));
	const ny = Math.max(0, Math.min(1, (h - 6 - y) / (h - 12)));
	if (nx !== tx) { tx = nx; outlet(0, "x", tx); }
	if (ny !== ty) { ty = ny; outlet(0, "y", ty); }
	mgraphics.redraw();
}
function onclick(x, y) { drag(x, y); }
function ondrag(x, y) { drag(x, y); }

function setx(v) { tx = v; mgraphics.redraw(); }
function sety(v) { ty = v; mgraphics.redraw(); }
function orbit(v) { orb = Math.max(0, v) * 0.5; mgraphics.redraw(); }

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
