// ra_flowview.js - cex_audio_RandomMod (from cex_audio_Filter/other/templates/flowview.js)
// Two small displays of the Flow panel (object [v8ui], display only); each box draws the message it gets:
//   time <0 off, 1 waiting, 2 breathing> <seconds>     bars <5 values -1..1, or 9 = off> (how far Evolve is from each dial)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let st = 0, sec = 0, val = null;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function time(a, b) { st = a; sec = b; mgraphics.redraw(); }
function bars() { val = arrayfromargs(arguments); mgraphics.redraw(); }
function middle(s, size, y) {
	const g = mgraphics;
	g.select_font_face("Arial"); g.set_font_size(size);
	g.move_to((dims()[0] - g.text_measure(s)[0]) / 2, y); g.show_text(s);
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	if (w > 100) {                            // the bars under the five buttons
		for (let i = 0; i < 5; i++) {
			const x = i * 27.6;
			g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(x, 0, 26, 3); g.fill();
			if (!val || val[i] === 9) continue;
			const a = Math.max(-1, Math.min(1, val[i])) * 13;
			g.set_source_rgba(0.37, 0.72, 0.85, 1);
			g.rectangle(x + 13 + Math.min(0, a) - 0.5, 0, Math.abs(a) + 1, 3); g.fill();
		}
		return;
	}
	if (st === 2) g.set_source_rgba(0.37, 0.72, 0.85, 1); else g.set_source_rgba(0.55, 0.55, 0.55, 1);
	middle(st === 2 ? "breathing" : st === 1 ? "breath in" : "no breath", 9.5, 10);
	if (!st) return;
	if (st === 2) g.set_source_rgba(0.62, 0.83, 0.95, 1); else g.set_source_rgba(0.87, 0.87, 0.87, 1);
	middle(Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2), 14, 27);
}
