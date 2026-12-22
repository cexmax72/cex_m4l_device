// pm_drag.js - cex_midi_Permute: the melodies to drag onto the tracks of Live (object [v8ui], from cd_drag.js)
// pm_engine.js writes the MIDI file and [cex.dragfile] gives it to the mouse.
// Inlet 0: drop 1/0 (what happened to the last drag)      Outlet 0: do drag <0 this melody, 1 next 8>

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["This melody", "Next 8"];
let over = -1, armed = -1, x0 = 0, y0 = 0, flash = -1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function at(x, y) { const [w, h] = dims(); return x < 0 || y < 0 || x >= w || y >= h ? -1 : x < w / 2 ? 0 : 1; }
function drop(v) { if (!v) flash = -1; armed = -1; mgraphics.redraw(); }
function onclick(x, y) { armed = at(x, y); flash = -1; x0 = x; y0 = y; mgraphics.redraw(); }
function ondrag(x, y, button) {
	if (!button) { armed = -1; mgraphics.redraw(); return; }
	if (armed < 0 || Math.abs(x - x0) + Math.abs(y - y0) < 3) return;
	const i = armed;
	armed = -1; flash = i;                  // only once for every press
	outlet(0, "do", "drag", i);
	mgraphics.redraw();
}
function onidle(x, y) { const i = at(x, y); if (i !== over) { over = i; mgraphics.redraw(); } }
function onidleout() { over = -1; mgraphics.redraw(); }

function paint() {
	const g = mgraphics, [w, h] = dims(), cw = (w + 4) / 2;
	g.select_font_face("Arial"); g.set_font_size(9.5);
	for (let i = 0; i < 2; i++) {
		const x = i * cw, k = i === over || i === flash ? 1 : 0.82;
		g.set_source_rgba(0.18 * k, 0.7 * k, 0.55 * k, 1); g.rectangle(x, 0, cw - 4, h); g.fill();
		g.set_source_rgba(0.09, 0.09, 0.1, 1);
		for (let d = 0; d < 3; d++) { g.rectangle(x + 4, h / 2 - 4 + d * 3, 1.5, 1.5); g.rectangle(x + 7, h / 2 - 4 + d * 3, 1.5, 1.5); }   // grip
		g.fill();
		const s = (flash === i ? "✓ " : "") + NAMES[i];
		g.move_to(x + 10 + (cw - 14 - g.text_measure(s)[0]) / 2, h / 2 + 3.5); g.show_text(s);
	}
}
