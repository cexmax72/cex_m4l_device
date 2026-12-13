// to_adsr.js - cex_instr_TideOsc
// Amp envelope display (object [v8ui], layouts A and B), display only.
// Inlet 0: atk ms | dec ms | sus 0..1 | rel ms (from the dials)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let A = 2, D = 300, S = 0.7, R = 400;

function dims() {   // presentation size (box.rect is the patching rect)
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	// time axis: square root of the times (short and long times both readable); sustain = fixed width
	const t = v => Math.sqrt(Math.max(0, v));
	const hold = t(500), tot = t(A) + t(D) + hold + t(R);
	const sx = (w - 6) / tot, top = 4, bot = h - 4, lvl = v => bot - v * (bot - top);
	let x = 3;
	g.set_source_rgba(0.72, 0.72, 0.72, 1);
	g.set_line_width(1.5);
	g.move_to(x, bot);
	x += t(A) * sx; g.line_to(x, lvl(1));
	x += t(D) * sx; g.line_to(x, lvl(S));
	x += hold * sx; g.line_to(x, lvl(S));
	x += t(R) * sx; g.line_to(x, bot);
	g.stroke();
}

function atk(v) { A = v; mgraphics.redraw(); }
function dec(v) { D = v; mgraphics.redraw(); }
function sus(v) { S = v; mgraphics.redraw(); }
function rel(v) { R = v; mgraphics.redraw(); }
