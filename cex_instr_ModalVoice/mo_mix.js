// mo_mix.js - cex_instr_ModalVoice
// Exciter mixer of layout B (object [v8ui]): three vertical faders for Bow, Blow and Strike.
// The faders only drive the dials, which are the real parameters (like the XY pad).
// Inlet 0: show i v (display only, from the dials; i = 0 Bow, 1 Blow, 2 Strike)
// Outlet 0: Bow v | Blow v | Strike v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["Bow", "Blow", "Strike"];
const val = [0, 0, 0.8];
const TEAL = [0.36, 0.79, 0.65];
const LABEL_H = 14;
let drag = -1;

function dims() {   // presentation size (box.rect is the patching rect)
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function geom() {
	const [w, h] = dims();
	const cw = w / 3;
	return { w, h, cw, bw: Math.min(18, cw - 8), top: 2, bot: h - LABEL_H - 2 };
}

function paint() {
	const g = mgraphics, G = geom();
	g.select_font_face("Arial");
	g.set_font_size(10);
	for (let i = 0; i < 3; i++) {
		const x = i * G.cw + (G.cw - G.bw) / 2, fh = G.bot - G.top;
		g.set_source_rgba(0.11, 0.11, 0.11, 1);
		g.rectangle(x, G.top, G.bw, fh); g.fill();
		const vh = fh * val[i];
		g.set_source_rgba(TEAL[0], TEAL[1], TEAL[2], 1);
		g.rectangle(x, G.bot - vh, G.bw, vh); g.fill();
		g.set_source_rgba(0.72, 0.72, 0.72, 1);
		const tw = g.text_measure(NAMES[i])[0];
		g.move_to(i * G.cw + (G.cw - tw) / 2, G.h - 3);
		g.show_text(NAMES[i]);
	}
}

function setFrom(x, y) {
	const G = geom();
	if (drag < 0) return;
	const v = Math.max(0, Math.min(1, (G.bot - y) / (G.bot - G.top)));
	val[drag] = v;
	mgraphics.redraw();
	outlet(0, NAMES[drag], v);
}
function onclick(x, y) {
	const G = geom();
	drag = Math.max(0, Math.min(2, Math.floor(x / G.cw)));
	setFrom(x, y);
}
function ondrag(x, y, but) { if (!but) { drag = -1; return; } setFrom(x, y); }
function show(i, v) {
	i = i | 0;
	if (i < 0 || i > 2) return;
	val[i] = Math.max(0, Math.min(1, v));
	mgraphics.redraw();
}
