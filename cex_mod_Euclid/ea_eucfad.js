// ea_eucfad.js - cex_audio_Euclid (from cex_audio_Filter/other/templates/eucfad.js)
// Faders of layout B (object [v8ui]): Fill and Rotate of the four rhythms; the full height is the Steps of that rhythm.
// They only drive the dials, which are the real parameters.
// Inlet 0: n|k|r <row 0-3> <v> (Steps, Fill, Rotate)      Outlet 0: Fill_<n> v | Rotate_<n> v

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const COL = [[0.94, 0.66, 0.12], [0.18, 0.7, 0.55], [0.69, 0.66, 0.93], [0.37, 0.72, 0.85]];
const S = { n: [16, 12, 8, 13], k: [5, 7, 3, 4], r: [0, 2, 1, 0] };
const TOP = 15, LH = 16, CW = 36, BW = 32, GAP = 154;
let drag = -1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function span(c) { return c < 4 ? S.n[c] : Math.max(1, S.n[c - 4] - 1); }
function paint() {
	const g = mgraphics, [w, h] = dims(), fh = h - TOP - LH;
	g.select_font_face("Arial");
	g.set_font_size(9.5);
	g.set_source_rgba(0.6, 0.6, 0.62, 1);
	g.move_to(0, 10); g.show_text("Fill");
	g.move_to(GAP, 10); g.show_text("Rotate");
	for (let c = 0; c < 8; c++) {
		const i = c & 3, x = (c >> 2) * GAP + i * CW, v = c < 4 ? Math.min(S.k[i], S.n[i]) : S.r[i] % S.n[i], vh = fh * v / span(c);
		g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(x, TOP, BW, fh); g.fill();
		g.set_source_rgba(COL[i][0], COL[i][1], COL[i][2], 1); g.rectangle(x, TOP + fh - vh, BW, vh); g.fill();
		const t = v + (c < 4 ? "/" + S.n[i] : "");
		g.set_source_rgba(0.77, 0.77, 0.77, 1);
		g.move_to(x + (BW - g.text_measure(t)[0]) / 2, h - 4); g.show_text(t);
	}
}
function setFrom(y) {
	const fh = dims()[1] - TOP - LH, i = drag & 3, v = Math.round(Math.max(0, Math.min(1, 1 - (y - TOP) / fh)) * span(drag));
	const a = drag < 4 ? S.k : S.r;
	if (a[i] === v) return;
	a[i] = v;
	mgraphics.redraw();
	outlet(0, (drag < 4 ? "Fill_" : "Rotate_") + (i + 1), v);
}
function onclick(x, y) {
	const b = x >= GAP ? 1 : 0, i = Math.floor((x - b * GAP) / CW);
	drag = i >= 0 && i < 4 ? b * 4 + i : -1;
	if (drag >= 0) setFrom(y);
}
function ondrag(x, y, but) { if (drag < 0) return; setFrom(y); if (!but) drag = -1; }
function anything(i, v) { const a = S[messagename]; if (a && a[i] !== v) { a[i] = v; mgraphics.redraw(); } }
