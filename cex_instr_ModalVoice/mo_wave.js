// mo_wave.js - cex_instr_ModalVoice v2 (object [v8ui], behind the drop box of the Motion panel)
// Outline of the WAV used as a strike.   Inlet 0: peaks <values 0..1> (none = no file)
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
	if (!pk.length) return;
	g.set_source_rgba(0.12, 0.42, 0.34, 1);
	const d = (w - 4) / pk.length;
	for (let i = 0; i < pk.length; i++) { const a = Math.max(0.5, pk[i] * (h - 4) / 2); g.rectangle(2 + i * d, h / 2 - a, d * 0.75, 2 * a); }
	g.fill();
}
function peaks() { pk = arrayfromargs(arguments); mgraphics.redraw(); }
