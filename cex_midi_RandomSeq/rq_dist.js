// rq_dist.js - cex_midi_RandomSeq: X distribution of layout B (object [v8ui])
// An approximate picture of where the X notes fall: Bias moves the curve, Spread widens it
// (0 = a single value, 0.5 = bell, 1 = almost flat), Steps above 0.5 adds the quantization steps.
// Inlet 0: dist <spread> <bias> <steps>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let spread = 0.5, bias = 0.5, steps = 0.7;

function dist(s, b, st) { spread = s; bias = b; steps = st; mgraphics.redraw(); }

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	if (steps > 0.5) {
		const n = 2 + Math.round((steps - 0.5) * 2 * 10);
		g.set_source_rgba(0.3, 0.3, 0.3, 1);
		g.set_line_width(1);
		for (let i = 1; i < n; i++) { const x = i / n * w; g.move_to(x, 0); g.line_to(x, h); g.stroke(); }
	}
	const sigma = 0.01 + 0.6 * spread * spread;
	g.set_source_rgba(0.56, 0.53, 0.91, 1);
	g.set_line_width(2);
	for (let i = 0; i <= 60; i++) {
		const u = i / 60, d = (u - bias) / sigma;
		const y = h - 4 - Math.exp(-0.5 * d * d) * (h - 10);
		if (i === 0) g.move_to(u * w, y); else g.line_to(u * w, y);
	}
	g.stroke();
}
