// mo_modes.js - cex_instr_ModalVoice (generated from cex_instr_ModalVoice/other/templates/modes.js: edit the template)
// Picture of the modes of the material (object [v8ui], display only): one line for each mode on a scale of
// octaves (0.5 ... 32 times the note), as high as its level. Inlet 0: modes <ratio level ratio level ...> | dim 0/1

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let m = [], grey = 0;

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
	const lx = r => 4 + Math.log2(r / 0.5) / 6 * (w - 8);
	g.set_line_width(1);
	g.set_source_rgba(0.23, 0.23, 0.24, 1);
	[1, 2, 4, 8, 16].forEach(r => { g.move_to(lx(r) + 0.5, 0); g.line_to(lx(r) + 0.5, h); g.stroke(); });
	if (grey) g.set_source_rgba(0.4, 0.4, 0.4, 1); else g.set_source_rgba(0.94, 0.66, 0.12, 1);
	g.set_line_width(1.6);
	for (let i = 0; i + 1 < m.length; i += 2) {
		const r = m[i], v = m[i + 1];
		if (!(r > 0) || r > 32) continue;
		const x = lx(r);
		g.move_to(x, h - 3); g.line_to(x, h - 3 - Math.max(0, Math.min(1, v)) * (h - 8)); g.stroke();
	}
}

function modes() { m = arrayfromargs(arguments).map(Number); mgraphics.redraw(); }
function dim(v) { grey = v ? 1 : 0; mgraphics.redraw(); }
