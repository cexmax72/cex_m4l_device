// pm_grid.js - cex_midi_Permute: the melody (object [v8ui]), steps from left to right, notes from low to high
// Green = the notes that Walk leaves alone, blue on a shaded ground = the last ones, that it may change, amber = playing now.
// A click brings a note to that step: it changes place with the one that was there. Dragging goes on along the same note.
// Inlet 0: order <n> <change> <note of every step> | names <low to high> | step <i, -1 none>
// Outlet 0: do put <note> <step>

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const LM = 18;                     // room for the names
let n = 0, change = 0, ord = [], nm = [], cur = -1, row = -1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function order() { const a = arrayfromargs(arguments); n = a[0]; change = a[1]; ord = a.slice(2); mgraphics.redraw(); }
function names() { nm = arrayfromargs(arguments).map(String); mgraphics.redraw(); }
function step(i) { cur = i; mgraphics.redraw(); }

function paint() {
	const g = mgraphics, [w0, h] = dims(), w = w0 - LM;
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(LM, 0, w, h); g.fill();
	if (!n) return;
	const cw = w / n, rh = h / n;
	g.set_source_rgba(0.15, 0.165, 0.2, 1); g.rectangle(LM + (n - change) * cw, 0, change * cw, h); g.fill();
	if (cur >= 0) { g.set_source_rgba(1, 1, 1, 0.07); g.rectangle(LM + cur * cw, 0, cw, h); g.fill(); }
	g.set_source_rgba(0.2, 0.2, 0.2, 1); g.set_line_width(1);
	for (let i = 1; i < n; i++) { g.move_to(LM + i * cw, 0); g.line_to(LM + i * cw, h); g.move_to(LM, i * rh); g.line_to(w0, i * rh); }
	g.stroke();
	g.select_font_face("Arial"); g.set_font_size(9.5);
	for (let i = 0; i < n; i++) {
		g.set_source_rgba(0.55, 0.55, 0.55, 1);
		const s = nm[i] || "";
		g.move_to(LM - 3 - g.text_measure(s)[0], (n - 1 - i) * rh + rh / 2 + 3.5); g.show_text(s);
	}
	ord.forEach((v, i) => {
		if (i === cur) g.set_source_rgba(0.94, 0.66, 0.12, 1); else if (i >= n - change) g.set_source_rgba(0.37, 0.69, 0.86, 1); else g.set_source_rgba(0.18, 0.7, 0.55, 1);
		const bh = Math.min(rh - 3, 22);
		g.rectangle(LM + i * cw + 2, (n - 1 - v) * rh + (rh - bh) / 2, cw - 4, bh); g.fill();
	});
}
function put(x) { const c = Math.floor((x - LM) / ((dims()[0] - LM) / n)); if (row >= 0 && c >= 0 && c < n && ord[c] !== row) outlet(0, "do", "put", row, c); }
function onclick(x, y) { if (!n || x < LM) { row = -1; return; } row = n - 1 - Math.max(0, Math.min(n - 1, Math.floor(y / (dims()[1] / n)))); put(x); }
function ondrag(x, y, but) { if (!but) { row = -1; return; } put(x); }
