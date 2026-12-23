// am_pats.js - cex_instr_amenbreak: the eight pattern buttons of layout B (object [v8ui]).
// Inlet 0: pattern in use (0-7)      Outlet 0: the pattern clicked, to the tab Pattern
autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
let cur = 0;
function msg_int(v) { cur = v; mgraphics.redraw(); }
function onclick(x, y) { const s = mgraphics.size; outlet(0, Math.min(3, Math.floor(x / s[0] * 4)) + 4 * Math.min(1, Math.floor(y / s[1] * 2))); }
function paint() {
	const g = mgraphics, [w, h] = mgraphics.size, cw = (w + 2) / 4, ch = (h + 3) / 2;
	g.select_font_face("Arial"); g.set_font_size(11);
	for (let i = 0; i < 8; i++) {
		const x = (i & 3) * cw, y = (i >> 2) * ch, t = "ABCDEFGH"[i];
		if (i === cur) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(x, y, cw - 2, ch - 3); g.fill();
		if (i === cur) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.75, 0.75, 0.75, 1);
		g.move_to(x + (cw - 2 - g.text_measure(t)[0]) / 2, y + ch / 2 + 2.5); g.show_text(t);
	}
}
