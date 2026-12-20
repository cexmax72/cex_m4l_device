// am_cloud.js - cex_instr_Ambient: the grains that are sounding (object [v8ui])
// Across: place in the wave; up: pitch; width: size of the grain; light: loudness. In layout B it is also a pad: Wave across, Size up.
// Inlet 0: buf <buffer~ written by grains.genexpr> | layout 0/1 | Wave v | Size v | Freeze 0/1 | bang (redraw)
// Outlet 0: Wave v, Size v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const SIZE = [50,8000,2.5];                       // [min, max, exponent] of the dial
let name = "", big = 0, wave = 0.35, size = 1800, frozen = 0, v = [], busy = 0, drag = 0;
const norm = s => Math.pow(Math.max(0, (s - SIZE[0]) / (SIZE[1] - SIZE[0])), 1 / SIZE[2]);

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function anything() {
	const a = arguments[0];
	if (messagename === "buf") name = String(a);
	else if (messagename === "layout") big = a ? 1 : 0;
	else if (messagename === "Wave") wave = a;
	else if (messagename === "Size") size = a;
	else if (messagename === "Freeze") frozen = a;
	mgraphics.redraw();
}
function bang() {
	if (!name) return;
	const b = new Buffer(name);
	if (!b || b.framecount() < 256) return;
	v = b.peek(1, 0, 256);
	let n = 0;
	for (let i = 0; i < 64; i++) if (v[i * 4] > 0.001) n++;
	if (n || busy) mgraphics.redraw();       // nothing to draw when it is silent
	busy = n;
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
	const sw = w * (0.1 + 0.3 * norm(size));
	for (let i = 0; i < 64; i++) {
		const a = v[i * 4];
		if (!(a > 0.001)) continue;
		const x = v[i * 4 + 1] * (w - sw), y = h * (1 - Math.max(0.04, Math.min(0.96, (v[i * 4 + 2] - 24) / 78))), t = (1.5 + h * 0.07) * (0.4 + a);
		if (frozen) g.set_source_rgba(0.75, 0.85, 0.98, 0.15 + 0.6 * a); else g.set_source_rgba(0.56, 0.53, 0.91, 0.15 + 0.7 * a);
		g.move_to(x, y); g.curve_to(x + sw * 0.35, y - t, x + sw * 0.65, y - t, x + sw, y); g.curve_to(x + sw * 0.65, y + t, x + sw * 0.35, y + t, x, y); g.fill();
	}
	if (!big) return;
	const px = wave * w, py = (1 - norm(size)) * h;
	g.set_source_rgba(0.5, 0.5, 0.5, 0.7); g.set_line_width(1);
	g.move_to(px, 0); g.line_to(px, h); g.move_to(0, py); g.line_to(w, py); g.stroke();
	g.set_source_rgba(1, 1, 1, 1); g.set_line_width(2); g.ellipse(px - 6, py - 6, 12, 12); g.stroke();
	g.select_font_face("Arial"); g.set_font_size(9.5); g.set_source_rgba(0.65, 0.65, 0.65, 1);
	g.move_to(5, 12); g.show_text("Size ↑"); g.move_to(5, h - 5); g.show_text("Wave →");
}
function set(x, y) {
	const [w, h] = dims(), c = q => Math.max(0, Math.min(1, q));
	wave = c(x / w); size = SIZE[0] + (SIZE[1] - SIZE[0]) * Math.pow(c(1 - y / h), SIZE[2]);
	outlet(0, "Wave", wave); outlet(0, "Size", size);
	mgraphics.redraw();
}
function onclick(x, y) { if (big) { drag = 1; set(x, y); } }
function ondrag(x, y, b) { if (big && drag) set(x, y); if (!b) drag = 0; }
