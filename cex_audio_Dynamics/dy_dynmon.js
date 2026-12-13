// dy_dynmon.js - cex_audio_Dynamics (from cex_audio_Filter/other/templates/dynmon.js)
// Monitor of cex_audio_Dynamics (object [v8ui]): what Shape and Mod do with the current function,
// then three scrolling lanes (last ~4 s): VCA gain, filter frequency, gain reduction (Comp).
// Display only.
// Inlet 0: v <gain 0..2> <freq 0..1> <reduction dB>  (about 30 per second)
//          f <function 0..5> <alt 0/1>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 140;
const COL = [[0.94, 0.66, 0.12], [0.24, 0.78, 0.78], [0.88, 0.31, 0.31]];
const NAMES = ['Gain', 'Freq', 'Reduction'];
const HINT = [
	['attack / decay', 'filter amount', 'AR, holds while gated'],
	['response time', 'filter amount', 'plucked'],
	['speed', 'brightness tracking', 'filter only'],
	['threshold', 'ratio  |  makeup', 'soft knee, slower'],
	['cutoff', 'amount  - | +', 'no effect'],
	['speed', 'filter  <->  VCA', 'no effect']
];
const hist = [0, 1, 2].map(() => new Array(N).fill(0));
let pos = 0, fn = 0, alt = 0;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	g.select_font_face('Arial');
	g.set_font_size(9);
	const hint = HINT[fn] || HINT[0];
	g.set_source_rgba(0.85, 0.85, 0.85, 1);
	g.move_to(4, 10); g.show_text('Shape: ' + hint[0]);
	g.move_to(4, 20); g.show_text('Mod: ' + hint[1]);
	g.set_source_rgba(alt ? 0.94 : 0.55, alt ? 0.66 : 0.55, alt ? 0.12 : 0.55, 1);
	g.move_to(4, 30); g.show_text(alt ? 'Alt: ' + hint[2] : 'Alt: off');
	const top = 34, lh = (h - top) / 3;
	for (let c = 0; c < 3; c++) {
		const y0 = top + lh * c, base = y0 + lh - 2, amp = lh - 4;
		g.set_source_rgba(0.18, 0.18, 0.18, 1);
		g.rectangle(0, y0 + 1, w, lh - 2); g.fill();
		g.set_source_rgba(COL[c][0], COL[c][1], COL[c][2], 1);
		g.set_line_width(1.3);
		for (let i = 0; i < N; i++) {
			let v = hist[c][(pos + i) % N];
			v = c === 0 ? v / 1.2 : (c === 2 ? v / 24 : v);
			const x = i * (w - 1) / (N - 1), y = base - Math.max(0, Math.min(1, v)) * amp;
			if (i === 0) g.move_to(x, y); else g.line_to(x, y);
		}
		g.stroke();
		g.set_source_rgba(0.7, 0.7, 0.7, 1);
		g.move_to(w - 52, y0 + 10); g.show_text(NAMES[c]);
	}
}
function v() {
	const a = arrayfromargs(arguments);
	for (let c = 0; c < 3; c++) hist[c][pos] = a[c] || 0;
	pos = (pos + 1) % N;
	mgraphics.redraw();
}
function f(a, b) {
	fn = Math.max(0, Math.min(5, Math.round(a || 0)));
	alt = b ? 1 : 0;
	mgraphics.redraw();
}
