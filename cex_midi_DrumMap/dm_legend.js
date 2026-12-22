// dm_legend.js - cex_midi_DrumMap v3: legend of the marks that Drift leaves in the pattern (object [v8ui], layout B)
autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

function paint() {
	const g = mgraphics, O = [0.94, 0.66, 0.12], y = 3, s = 8;
	const rect = (x, w, h, c) => { g.set_source_rgba(c[0], c[1], c[2], 1); g.rectangle(x, y + s - h, w, h); g.fill(); };
	const word = (x, t) => { g.set_source_rgba(0.55, 0.55, 0.55, 1); g.move_to(x + 11, y + s); g.show_text(t); };
	g.select_font_face("Arial"); g.set_font_size(10);
	g.set_source_rgba(O[0], O[1], O[2], 1); g.set_line_width(1); g.rectangle(0.5, y + 0.5, s - 1, s - 1); g.stroke(); word(0, "drop");
	rect(38, s, 4, [0.37, 0.69, 0.86]); word(38, "ghost");
	rect(82, s, s, [0.26, 0.26, 0.27]); rect(86, 4, s, O); word(82, "late");
	for (let i = 0; i < 3; i++) rect(118 + i * 3, 2, s - i * 2, O);
	word(118, "roll");
}
function onresize() { mgraphics.redraw(); }
