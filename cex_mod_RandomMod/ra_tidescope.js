// ra_tidescope.js - cex_audio_RandomMod (from cex_audio_Filter/other/templates/tidescope.js)
// Display of the 4 modulation outputs (object [v8ui]): one lane per output, the last ~4 s scrolling
// from right to left. Display only.
// Inlet 0: v <o1> <o2> <o3> <o4>  (values -1..1, about 30 per second)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 140;
const COL = [[0.94, 0.66, 0.12], [0.36, 0.79, 0.65], [0.69, 0.66, 0.93], [0.37, 0.72, 0.85]];
const hist = [0, 1, 2, 3].map(() => new Array(N).fill(0));
let pos = 0, still = 0;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const lh = h / 4;
	for (let c = 0; c < 4; c++) {
		const mid = lh * c + lh / 2, amp = lh / 2 - 3;
		g.set_source_rgba(0.2, 0.2, 0.2, 1);
		g.set_line_width(1);
		g.move_to(0, mid); g.line_to(w, mid); g.stroke();
		g.set_source_rgba(COL[c][0], COL[c][1], COL[c][2], 1);
		g.set_line_width(1.3);
		for (let i = 0; i < N; i++) {
			const v = hist[c][(pos + i) % N];
			const x = i * (w - 1) / (N - 1), y = mid - Math.max(-1, Math.min(1, v)) * amp;
			if (i === 0) g.move_to(x, y); else g.line_to(x, y);
		}
		g.stroke();
	}
}
function v() {
	const a = arrayfromargs(arguments);
	const last = (pos + N - 1) % N;
	let same = true;
	for (let c = 0; c < 4; c++) if (Math.abs((a[c] || 0) - hist[c][last]) > 0.0001) same = false;
	still = same ? still + 1 : 0;
	if (still > N) return;                 // four flat lines from side to side: nothing to draw
	for (let c = 0; c < 4; c++) hist[c][pos] = a[c] || 0;
	pos = (pos + 1) % N;
	mgraphics.redraw();
}
