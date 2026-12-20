// cd_modview.js - cex_midi_Part: the last seconds of LFO, Random and Envelope (object [v8ui])
// Inlet 0: v <lfo -1..1> <random -1..1> <envelope 0..1> (about 30 per second)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 160, COL = [[0.94, 0.66, 0.12], [0.18, 0.7, 0.55], [0.56, 0.53, 0.91]];
const hist = COL.map(() => new Array(N).fill(0));
let pos = 0;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function v() {
	const a = arrayfromargs(arguments);
	for (let c = 0; c < 3; c++) hist[c][pos] = c === 2 ? 2 * a[c] - 1 : a[c];
	pos = (pos + 1) % N;
	mgraphics.redraw();
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
	g.set_line_width(1.3);
	for (let c = 0; c < 3; c++) {
		g.set_source_rgba(COL[c][0], COL[c][1], COL[c][2], 1);
		for (let i = 0; i < N; i++) {
			const x = i * w / (N - 1), y = h / 2 - Math.max(-1, Math.min(1, hist[c][(pos + i) % N])) * (h / 2 - 3);
			if (i) g.line_to(x, y); else g.move_to(x, y);
		}
		g.stroke();
	}
}
