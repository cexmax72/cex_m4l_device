// rs_voices.js - cex_audio_Resonator (generated from cex_instr_Strings/other/templates/voices.js: edit the template)
// Voice LEDs of layout B (object [v8ui]): one box per Rings voice, the one that played last is lit.
// Inlet 0: voices n active

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let n = 1, act = 0;

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.select_font_face("Arial");
	g.set_font_size(10);
	g.set_source_rgba(0.55, 0.55, 0.55, 1);
	g.move_to(0, h - 4); g.show_text("Voices");
	const x0 = 42, s = Math.min(16, (w - x0) / 4 - 4);
	for (let i = 0; i < 4; i++) {
		const on = i < n;
		if (!on) g.set_source_rgba(0.16, 0.16, 0.16, 1);
		else if (i === act) g.set_source_rgba(0.18, 0.7, 0.55, 1);
		else g.set_source_rgba(0.3, 0.3, 0.31, 1);
		g.rectangle(x0 + i * (s + 4), (h - s) / 2, s, s);
		g.fill();
	}
}
function voices(a, b) { n = a; act = b; mgraphics.redraw(); }
