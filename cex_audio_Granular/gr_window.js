// gr_window.js - cex_audio_Granular v3
// Picture of the grain window in the Grain panel (object [v8ui]): the shape the grains get at the current Texture,
// with Window = Clouds (box -> triangle -> smooth) or Ramps (Parasites: box -> rise -> fall -> triangle),
// an arrow when grains play backwards, and the name of the shape. Grey outside the Granular mode.
// Inlet 0: texture v | window 0/1 | reverse v (0..100 %) | mode n

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let tex = 0.5, win = 0, rev = 0, mode = 0;
const PURPLE = [0.56, 0.53, 0.91], GREY = [0.45, 0.45, 0.47];

// the same as grain.h of cex.clds~
function plateau(tb, x) {
	x *= 3;
	const i = Math.min(2, Math.floor(x)), f = x - i;
	return f < 1 / 1.1 ? tb[i] + (tb[i + 1] - tb[i]) * f * 1.1 : tb[i + 1];
}
function gainAt(ph, ws) {                      // ph 0..2 along the grain
	if (win) {
		const s = Math.pow(plateau([1.3, 1, 1, 1], ws), 27), b = plateau([1, 2 - 1 / 500, 1 / 500, 1], ws);
		return Math.min(1, ph <= b ? ph * s / b : (2 - ph) * s / (2 - b));
	}
	let g = ph >= 1 ? 2 - ph : ph;
	if (ws >= 0.5) {                          // triangle -> raised cosine (lut_window of Clouds)
		const k = (ws - 0.5) * 2, c = 0.5 - 0.5 * Math.cos(Math.PI * g);
		return g + k * (c - g);
	}
	return Math.min(1, g * 0.5 / (ws + 0.01));
}
function shapeName(ws) {
	if (win) {
		const b = plateau([1, 2 - 1 / 500, 1 / 500, 1], ws), s = plateau([1.3, 1, 1, 1], ws);
		if (s > 1.05) return "box";
		if (b > 1.5) return "rise";
		if (b < 0.5) return "fall";
		return b > 0.9 && b < 1.1 ? "triangle" : "ramp";
	}
	return ws < 0.15 ? "box" : ws < 0.6 ? "triangle" : "smooth";
}
function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	const on = mode === 0, col = on ? PURPLE : GREY, ws = tex < 0.75 ? tex * 1.333 : 1;
	const hh = h - 16;                          // picture above, name below
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, hh); g.fill();
	const x0 = 4, x1 = w - 4, y0 = hh - 4, y1 = 6;
	g.move_to(x0, y0);
	for (let k = 0; k <= 120; k++) g.line_to(x0 + (x1 - x0) * k / 120, y0 - (y0 - y1) * gainAt(k / 60, ws));
	g.line_to(x1, y0); g.close_path();
	g.set_source_rgba(col[0], col[1], col[2], 0.25); g.fill_preserve();
	g.set_source_rgba(col[0], col[1], col[2], 1); g.set_line_width(1.5); g.stroke();
	if (rev > 0 && on) {                        // the grain read backwards (dashed when only some of them)
		const y = y0 - 3, a = x1 - 14, b = x0 + 18;
		g.set_source_rgba(0.87, 0.87, 0.87, 1); g.set_line_width(1);
		if (rev < 100) { for (let x = a; x > b; x -= 6) { g.move_to(x, y); g.line_to(Math.max(b, x - 3), y); } }
		else { g.move_to(a, y); g.line_to(b, y); }
		g.stroke();
		g.move_to(b - 5, y); g.line_to(b, y - 3); g.line_to(b, y + 3); g.close_path(); g.fill();
	}
	let txt = on ? "Texture " + tex.toFixed(2) + " · " + shapeName(ws) + (tex > 0.75 ? " + diffusion" : "") : "Granular mode only";
	g.select_font_face("Arial"); g.set_font_size(10);
	const m = g.text_measure(txt);
	g.set_source_rgba(on ? 0.87 : 0.5, on ? 0.87 : 0.5, on ? 0.87 : 0.5, 1);
	g.move_to((w - m[0]) / 2, h - 4); g.show_text(txt);
}
function texture(v) { tex = v; mgraphics.redraw(); }
function window(v) { win = v ? 1 : 0; mgraphics.redraw(); }
function reverse(v) { rev = v; mgraphics.redraw(); }
function anything() {
	if (messagename === "mode") { mode = Math.round(arguments[0]); mgraphics.redraw(); }
}
function onresize() { mgraphics.redraw(); }
