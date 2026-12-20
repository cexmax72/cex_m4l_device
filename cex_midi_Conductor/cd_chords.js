// cd_chords.js - cex_midi_Conductor: the four chords of the progression (object [v8ui])
// Amber = the chord that plays, with the time passed; a click jumps to a chord.
// Inlet 0: names <4 names> | chord <index> <progress 0-1>      Outlet 0: do chord <index>

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let list = ["", "", "", ""], cur = 0, pos = 0;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function names() { list = arrayfromargs(arguments).map(String); mgraphics.redraw(); }
function chord(i, p) { cur = i; pos = p; mgraphics.redraw(); }
function paint() {
	const g = mgraphics, [w, h] = dims(), gap = 2.4, cw = (w + gap) / 4, bw = cw - gap;
	g.select_font_face("Arial");
	for (let i = 0; i < 4; i++) {
		const x = i * cw, on = i === cur, s = list[i];
		if (on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(x, 0, bw, h); g.fill();
		if (on) { g.set_source_rgba(1, 1, 1, 1); g.rectangle(x, h - 3, bw * pos, 3); g.fill(); }
		let f = h > 35 ? 13 : 9.5;
		g.set_font_size(f);
		const tw = g.text_measure(s)[0];
		if (tw > bw - 2) { f *= (bw - 2) / tw; g.set_font_size(f); }
		if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.78, 0.78, 0.78, 1);
		g.move_to(x + (bw - g.text_measure(s)[0]) / 2, (h - 3) / 2 + f * 0.36);
		g.show_text(s);
	}
}
function onclick(x) { outlet(0, "do", "chord", Math.max(0, Math.min(3, Math.floor(x / ((dims()[0] + 2.4) / 4))))); }
