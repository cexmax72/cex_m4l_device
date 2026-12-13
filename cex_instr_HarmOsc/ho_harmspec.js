// ho_harmspec.js - cex_instr_HarmOsc (from cex_instr_TideOsc/other/templates/harmspec.js)
// Spectrum display of cex_instr_HarmOsc: the level of each harmonic, computed with the same integer
// formula as the engine (Two Bumps, FillBufferHarmonic in tides "parasites" generator.cc).
// Inlet 0: b1 v | b2 v (0..1) | sh v (-1..1) | mode m (0 odd, 1 all, 2 octaves)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let b1 = 0.25, b2 = 0.6, sh = -0.3, mode = 1;

function anything() {
	const v = arguments[0];
	if (messagename === "b1") b1 = v;
	else if (messagename === "b2") b2 = v;
	else if (messagename === "sh") sh = v;
	else if (messagename === "mode") mode = Math.round(v);
	mgraphics.redraw();
}

const i16 = v => Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
function peak(c, w, x) {
	if (w < 1) w = 1;
	if (x < c - w) return 0;
	if (x < c) return 32768 - Math.floor(((c - x) * 32768) / w);
	if (x < c + w) return 32768 - Math.floor(((x - c) * 32768) / w);
	return 0;
}
function levels() {
	const shape = i16(b1 * 2 - 1), slope = i16(b2 * 2 - 1), smooth = i16(sh);
	let width = (smooth * 2) & 0xffff;
	width = Math.floor((width * width) / 65536);
	const reverse = Math.max(0, Math.min(65535, -smooth * 8 + 32768));
	const c1 = (shape + 32768) & 0xffff, c2 = (slope + 32768) & 0xffff;
	const n = mode === 2 ? 12 : 16, out = [];
	for (let h = 0; h < n; h++) {
		const x = Math.floor((h * 65536) / n);
		const p1 = peak(c1, width >> 1, x), p2 = peak(c2, width, x) >> 1;
		const a = Math.max(p1, p2);
		let b = 32768 - a;
		b = Math.floor((b * b) / 65536);
		b = Math.floor((b * (16 - h)) / 16);
		out.push(b + Math.floor(((a - b) * reverse) / 65536));
	}
	return out;
}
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
	const L = levels(), n = L.length, bw = (w - 8) / 16;
	g.set_source_rgba(0.94, 0.66, 0.12, 1);
	L.forEach((v, i) => {
		const bh = Math.max(1, Math.min(1, v / 32768) * (h - 6));
		g.rectangle(4 + i * bw + 1, h - 3 - bh, bw - 2, bh);
		g.fill();
	});
	g.set_source_rgba(0.5, 0.5, 0.5, 1);
	g.select_font_face("Arial");
	g.set_font_size(9);
	const lab = mode === 0 ? "1 3 5 7 …" : mode === 2 ? "1 2 4 8 …" : "1 2 3 4 …";
	g.move_to(w - 52, 11); g.show_text(lab);
}
