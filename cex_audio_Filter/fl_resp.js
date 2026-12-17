// fl_resp.js - cex_audio_Filter (from cex_audio_Filter/other/templates/resp.js)
// Approximate frequency response of the filter (object [v8ui]), display only:
// analog prototypes of the three outputs at the Cutoff and Res of the dials (modulation not shown).
//   LP2, BP2: 2-pole with Q from Res; LP4: 4-pole ladder with feedback k = 4 * Res.
// Inlet 0: cutoff <Hz> | res <0..1> | mode <0 BP2 | 1 LP2 | 2 LP4 | 3 Moog>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let fc = 1000, res = 0.3, mode = 2;
const FMIN = 20, FMAX = 20000, DBMIN = -42, DBMAX = 24;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function mag(f) {
	const w = f / fc;
	if (mode >= 2) {                        // (1 + jw)^4 + k (LP4 of Ripples, or the Moog ladder)
		const k = mode === 3 ? 4.2 * Math.min(res, 0.94) : 4 * res * 0.95;
		let re = 1, im = 0;
		for (let i = 0; i < 4; i++) { const r = re - im * w, m = re * w + im; re = r; im = m; }
		re += k;
		if (mode === 3) return 0.8 * (1 + 0.35 * k) / Math.sqrt(re * re + im * im);
		return (1 + k) / Math.sqrt(re * re + im * im);
	}
	const q = 0.6 + res * res * 14;
	const d = Math.sqrt((1 - w * w) * (1 - w * w) + (w / q) * (w / q));
	return mode === 1 ? 1 / d : (w / q) / d;
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const fx = f => Math.log(f / FMIN) / Math.log(FMAX / FMIN) * w;
	const dy = db => h - (Math.max(DBMIN, Math.min(DBMAX, db)) - DBMIN) / (DBMAX - DBMIN) * h;
	g.set_line_width(1);
	g.set_source_rgba(0.2, 0.2, 0.2, 1);
	[100, 1000, 10000].forEach(f => { g.move_to(fx(f), 0); g.line_to(fx(f), h); g.stroke(); });
	g.move_to(0, dy(0)); g.line_to(w, dy(0)); g.stroke();
	g.set_source_rgba(0.94, 0.66, 0.12, 1);
	g.set_line_width(1.5);
	for (let x = 0; x <= w; x += 1) {
		const f = FMIN * Math.pow(FMAX / FMIN, x / w);
		const y = dy(20 * Math.log(Math.max(1e-6, mag(f))) / Math.LN10);
		if (x === 0) g.move_to(x, y); else g.line_to(x, y);
	}
	g.stroke();
	g.set_source_rgba(0.5, 0.5, 0.5, 1);
	g.select_font_face("Arial");
	g.set_font_size(10);
	g.move_to(4, 12); g.show_text(["BP2", "LP2", "LP4", "Moog"][mode]);
}
function cutoff(v) { fc = Math.max(FMIN, v); mgraphics.redraw(); }
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "res") res = Math.max(0, Math.min(1, a[0]));
	else if (messagename === "mode") mode = Math.max(0, Math.min(3, a[0] | 0));
	mgraphics.redraw();
}
