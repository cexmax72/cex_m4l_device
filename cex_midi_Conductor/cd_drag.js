// cd_drag.js - cex_midi_Conductor: the parts to drag onto the tracks of Live (object [v8ui])
// Drag a name onto a clip slot or a track: cd_engine.js writes the MIDI file and [cex.dragfile] gives it to the mouse.
// Inlet 0: on <5 x 0/1> (parts that are on) | drop 1/0 (what happened to the last drag)
// Outlet 0: do drag <0-4 part, 5 all>

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["Melody", "Bass", "Chords", "Ghost", "Perc", "All"];
const COL = [[0.18, 0.7, 0.55], [0.37, 0.69, 0.86], [0.56, 0.53, 0.91], [0.79, 0.79, 0.8], [0.94, 0.66, 0.12], [0.94, 0.94, 0.94]];
let lit = [1, 1, 1, 1, 1, 1], over = -1, armed = -1, x0 = 0, y0 = 0, flash = -1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function at(x, y) { const [w, h] = dims(); return x < 0 || y < 0 || x >= w || y >= h ? -1 : Math.floor(x / (w / 2)) + 2 * Math.floor(y / (h / 3)); }
function on() { const a = arrayfromargs(arguments); lit = a.concat([a.some(v => v) ? 1 : 0]); mgraphics.redraw(); }
function drop(v) { if (!v) flash = -1; armed = -1; mgraphics.redraw(); }

function onclick(x, y) { armed = at(x, y); flash = -1; x0 = x; y0 = y; mgraphics.redraw(); }
function ondrag(x, y, button) {
	if (!button) { armed = -1; mgraphics.redraw(); return; }
	if (armed < 0 || !lit[armed] || Math.abs(x - x0) + Math.abs(y - y0) < 3) return;
	const i = armed;
	armed = -1; flash = i;                  // only once for every press
	outlet(0, "do", "drag", i);
	mgraphics.redraw();
}
function onidle(x, y) { const i = at(x, y); if (i !== over) { over = i; mgraphics.redraw(); } }
function onidleout() { over = -1; mgraphics.redraw(); }

function paint() {
	const g = mgraphics, [w, h] = dims(), cw = (w + 2) / 2, ch = (h + 2) / 3;
	g.select_font_face("Arial"); g.set_font_size(9.5);
	for (let i = 0; i < 6; i++) {
		const x = (i % 2) * cw, y = Math.floor(i / 2) * ch, c = lit[i] ? COL[i] : [0.27, 0.27, 0.28], k = !lit[i] || i === over || i === flash ? 1 : 0.82;
		g.set_source_rgba(c[0] * k, c[1] * k, c[2] * k, 1); g.rectangle(x, y, cw - 2, ch - 2); g.fill();
		if (lit[i]) g.set_source_rgba(0.09, 0.09, 0.1, 1); else g.set_source_rgba(0.5, 0.5, 0.5, 1);
		for (let d = 0; d < 3; d++) { g.rectangle(x + 3, y + (ch - 2) / 2 - 4 + d * 3, 1.5, 1.5); g.rectangle(x + 6, y + (ch - 2) / 2 - 4 + d * 3, 1.5, 1.5); }   // grip
		g.fill();
		const s = flash === i ? "✓ " + NAMES[i] : NAMES[i];
		g.move_to(x + 9 + (cw - 12 - g.text_measure(s)[0]) / 2, y + (ch - 2) / 2 + 3.5); g.show_text(s);
	}
}
