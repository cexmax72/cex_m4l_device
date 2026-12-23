// am_hold.js - cex_instr_amenbreak: Stutter, on while the mouse is pressed (object [v8ui]).      Outlet 0: 1 / 0
autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
let on = 0;
function msg_int(v) { on = v ? 1 : 0; mgraphics.redraw(); }
function onclick() { outlet(0, 1); }
function ondrag(x, y, but) { if (!but) outlet(0, 0); }
function paint() {
	const g = mgraphics, s = mgraphics.size, t = "Stutter (hold)";
	if (on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
	g.rectangle(0, 0, s[0], s[1]); g.fill();
	g.select_font_face("Arial"); g.set_font_size(10);
	if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.75, 0.75, 0.75, 1);
	g.move_to((s[0] - g.text_measure(t)[0]) / 2, s[1] / 2 + 3.5); g.show_text(t);
}
