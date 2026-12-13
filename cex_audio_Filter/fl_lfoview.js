// fl_lfoview.js - cex_audio_Filter (from cex_audio_Filter/other/templates/lfoview.js)
// LFO display (object [v8ui]): one cycle of the shape for the left channel (amber) and the
// right channel shifted by Phase (blue). Display only.
// Inlet 0: shape <0 sine | 1 tri | 2 S&H> | phase <0..360> | amt <octaves, sign shown>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let shape = 0, phase = 90, amt = 1;
const SH = [0.3, -0.7, 0.8, -0.2, 0.5, -0.9, 0.1, 0.65];   // fixed steps that stand for S&H

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function val(p) {
	p = ((p % 1) + 1) % 1;
	if (shape === 0) return Math.cos(2 * Math.PI * p);
	if (shape === 1) return 1 - 4 * Math.abs(p - 0.5);
	return SH[Math.floor(p * 2) % SH.length];
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	g.set_source_rgba(0.2, 0.2, 0.2, 1);
	g.set_line_width(1);
	g.move_to(0, h / 2); g.line_to(w, h / 2); g.stroke();
	const sgn = amt < 0 ? -1 : 1;
	[[0, [0.94, 0.66, 0.12]], [phase / 360, [0.37, 0.72, 0.85]]].forEach(([off, c]) => {
		g.set_source_rgba(c[0], c[1], c[2], 1);
		g.set_line_width(1.5);
		for (let x = 0; x <= w; x++) {
			const y = h / 2 - sgn * val(x / w + off) * (h / 2 - 4);
			if (x === 0) g.move_to(x, y); else g.line_to(x, y);
		}
		g.stroke();
	});
}
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "shape") shape = a[0] | 0;
	else if (messagename === "phase") phase = a[0];
	else if (messagename === "amt") amt = a[0];
	mgraphics.redraw();
}
