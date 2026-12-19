// ad_adpeaks.js - cex_instr_Additive (from cex_instr_TideOsc/other/templates/adpeaks.js)
// Outline of the WAV file that was analysed ([v8ui] of the Motion panel).   Inlet 0: peaks <values 0..1>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let pk = [];

function paint() {
	const g = mgraphics, s = g.size, w = s[0], h = s[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
	if (!pk.length) {
		g.set_source_rgba(0.5, 0.5, 0.5, 1); g.select_font_face("Arial"); g.set_font_size(9);
		const t = "WAV → spectrum"; g.move_to((w - g.text_measure(t)[0]) / 2, h / 2 + 3); g.show_text(t);
		return;
	}
	g.set_source_rgba(0.18, 0.7, 0.55, 1);
	const d = (w - 4) / pk.length;
	for (let i = 0; i < pk.length; i++) { const a = Math.max(0.5, pk[i] * (h - 4) / 2); g.rectangle(2 + i * d, h / 2 - a, d * 0.7, 2 * a); }
	g.fill();
}
function peaks() { pk = arrayfromargs(arguments); mgraphics.redraw(); }
