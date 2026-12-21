// __P___pathview.js - __DEV__ (template cex_instr_TideOsc/other/templates/pathview.js, v3)
// Picture of the path on the 8x8 map (object [v8ui], display only). Inlet 0: path 0..4 | snap 0/1

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let pth = 0, snp = 0;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h);
	g.fill();
	const px = v => 6 + v * (w - 12), py = v => h - 6 - v * (h - 12);
	g.set_line_width(1);
	g.set_source_rgba(0.2, 0.2, 0.2, 1);
	for (let i = 0; i < 8; i++) {
		g.move_to(px(i / 7), 3); g.line_to(px(i / 7), h - 3); g.stroke();
		g.move_to(3, py(i / 7)); g.line_to(w - 3, py(i / 7)); g.stroke();
	}
	drawPath(g, pth, snp, 0.5, 0.5, 0.42, px, py);
}

function path(v) { pth = Math.round(v); mgraphics.redraw(); }
function snap(v) { snp = v ? 1 : 0; mgraphics.redraw(); }

