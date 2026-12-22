// ra_xy.js - cex_audio_RandomMod (from cex_instr_ModalVoice/mo_xy.js)
// XY pad (object [v8ui]). The pad only drives the dials, which are the real parameters.
// With CFG.grid it draws the 8x8 wave map of the wavetable and the LFO orbit (a circle).
// Inlet 0: ghost <show 0/1> <x> <y> (where Evolve has taken them) | setx v | sety v | orbit r (display only, from the dials)
// Outlet 0: x v | y v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

// <CONFIG> (written by other/genera_device.js)
const CFG = {"x":0.5,"y":0.5,"lx":"Interp","ly":"Random","color":[0.94,0.66,0.12],"grid":true};
// </CONFIG>

let gh = 0, gx = 0, gy = 0;
let tx = CFG.x, ty = CFG.y, orb = 0;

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
	if (CFG.grid && orb > 0) {
		g.set_source_rgba(0.69, 0.66, 0.93, 1);
		const rx = orb * (w - 12), ry = orb * (h - 12);
		g.save();
		g.translate(x, y); g.scale(rx, ry);
		g.arc(0, 0, 1, 0, 2 * Math.PI);
		g.restore();
		g.stroke();
	}
	if (h > 70) {
		g.set_source_rgba(0.5, 0.5, 0.5, 1);
		g.select_font_face("Arial");
		g.set_font_size(10);
		g.move_to(4, h - 4); g.show_text(CFG.lx);
		g.move_to(4, 12); g.show_text(CFG.ly);
	}
	if (gh) {
		g.set_source_rgba(0.37, 0.72, 0.85, 1);
		g.set_line_width(1);
		g.move_to(x, y); g.line_to(px(gx), py(gy)); g.stroke();
		g.set_source_rgba(0.11, 0.11, 0.11, 1);
		g.ellipse(px(gx) - 4.5, py(gy) - 4.5, 9, 9); g.fill();
		g.set_source_rgba(0.37, 0.72, 0.85, 1);
		g.set_line_width(1.6);
		g.ellipse(px(gx) - 4.5, py(gy) - 4.5, 9, 9); g.stroke();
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

function ghost(on, x, y) { gh = on; gx = x; gy = y; mgraphics.redraw(); }
