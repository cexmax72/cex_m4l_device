// cd_keys.js - cex_midi_Conductor: where the key can go, on one octave of keys (object [v8ui])
// Amber = the root now, green = the roots of the chosen Key Path, white = the next one; a click on a green key goes there.
// Inlet 0: keys <root> <next root | -1> <in the bridge 0/1> <12 x reachable 0/1>      Outlet 0: do key <0-11>

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAME = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"], WH = [0, 2, 4, 5, 7, 9, 11], BL = [[1, 1], [3, 2], [6, 4], [8, 5], [10, 6]];
let root = 0, next = -1, playing = 0, can = new Array(12).fill(0);

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function keys() { const a = arrayfromargs(arguments); root = a[0]; next = a[1]; playing = a[2]; can = a.slice(3, 15); mgraphics.redraw(); }
function places() {                                    // [root, x, y, width, height, black]; the black ones last, on top
	const [w, h] = dims(), k = w / 7;
	return WH.map((p, i) => [p, i * k, 0, k, h, 0]).concat(BL.map(([p, i]) => [p, i * k - k * 0.42, 0, k * 0.84, h * 0.56, 1]));
}
function paint() {
	const g = mgraphics;
	g.select_font_face("Arial"); g.set_font_size(8);
	places().forEach(([p, x, y, w, h, black]) => {
		g.set_source_rgba(0.17, 0.17, 0.17, 1); g.rectangle(x, y, w, h); g.fill();
		const lit = p === root || p === next || can[p];
		if (p === root) g.set_source_rgba(0.94, 0.66, 0.12, 1); else if (p === next) g.set_source_rgba(1, 1, 1, 1);
		else if (can[p]) g.set_source_rgba(0.18, 0.7, 0.55, 1); else if (black) g.set_source_rgba(0.12, 0.12, 0.12, 1); else g.set_source_rgba(0.34, 0.34, 0.35, 1);
		g.rectangle(x + 0.6, y, w - 1.2, h - 0.6); g.fill();
		if (playing && p === next) { g.set_source_rgba(0.94, 0.66, 0.12, 1); g.rectangle(x + 0.6, h - 4, w - 1.2, 3.4); g.fill(); }
		if (lit) g.set_source_rgba(0.06, 0.1, 0.08, 1); else g.set_source_rgba(0.68, 0.68, 0.68, 1);
		g.move_to(x + (w - g.text_measure(NAME[p])[0]) / 2, h - 5.5); g.show_text(NAME[p]);
	});
}
function onclick(x, y) {
	const l = places();
	for (let i = l.length - 1; i >= 0; i--) {
		const q = l[i];
		if (x >= q[1] && x < q[1] + q[3] && y >= q[2] && y < q[2] + q[4]) { if (can[q[0]]) outlet(0, "do", "key", q[0]); return; }
	}
}
