// am_drag.js - cex_instr_amenbreak: the 4 bars to drag onto a track of Live (object [v8ui], from cex_midi_Permute)
// am_engine.js writes the MIDI file and [cex.dragfile] gives it to the mouse.
// Inlet 0: drop 1/0 (what happened to the last drag)      Outlet 0: drag
autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
let over = 0, armed = 0, x0 = 0, y0 = 0, done = 0;
function drop(v) { done = v ? 1 : 0; armed = 0; mgraphics.redraw(); }
function anything() {}
function onclick(x, y) { armed = 1; done = 0; x0 = x; y0 = y; mgraphics.redraw(); }
function ondrag(x, y, but) {
	if (!but) { armed = 0; return; }
	if (!armed || Math.abs(x - x0) + Math.abs(y - y0) < 3) return;
	armed = 0;                             // only once for every press
	outlet(0, "drag");
}
function onidle() { if (!over) { over = 1; mgraphics.redraw(); } }
function onidleout() { over = 0; mgraphics.redraw(); }
function paint() {
	const g = mgraphics, [w, h] = mgraphics.size, k = over ? 1 : 0.88, s = (done ? "✓ " : "") + "Drag 4 bars to a track";
	g.set_source_rgba(0.18 * k, 0.7 * k, 0.55 * k, 1); g.rectangle(0, 0, w, h); g.fill();
	g.set_source_rgba(0.06, 0.12, 0.1, 1);
	for (let d = 0; d < 3; d++) { g.rectangle(4, h / 2 - 4 + d * 3, 1.5, 1.5); g.rectangle(7, h / 2 - 4 + d * 3, 1.5, 1.5); }
	g.fill();
	g.select_font_face("Arial"); g.set_font_size(9.5);
	g.move_to(12 + (w - 14 - g.text_measure(s)[0]) / 2, h / 2 + 3.5); g.show_text(s);
}
