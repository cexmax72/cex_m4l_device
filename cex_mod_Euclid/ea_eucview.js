// ea_eucview.js - cex_audio_Euclid (from cex_audio_Filter/other/templates/eucview.js)
// Patterns (object [v8ui]): wide and low = one strip of 32 cells (layout A); otherwise four rings (layout B).
// Display only. Inlet 0: pat <row> <on> <bits...>    now <row> <step>  (from eucstate.js)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const COL = [[0.94, 0.66, 0.12], [0.18, 0.7, 0.55], [0.69, 0.66, 0.93], [0.37, 0.72, 0.85]];
const P = [null, null, null, null], on = [1, 1, 1, 1], at = [-1, -1, -1, -1];
let one = 0;                                  // the row of the strip

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function pat() {
	const a = arrayfromargs(arguments);
	one = a[0]; on[one] = a[1]; P[one] = a.slice(2);
	mgraphics.redraw();
}
function now(i, v) { at[i] = v; if (P[i]) mgraphics.redraw(); }
function strip(g, w, h) {
	const b = P[one], c = COL[one], u = w / 32;
	if (!b) return;
	for (let j = 0; j < b.length; j++) {
		if (b[j]) g.set_source_rgba(c[0], c[1], c[2], on[one] ? 1 : 0.35); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(j * u + 0.5, 0.5, u - 1.5, h - 1); g.fill();
		if (j === at[one]) { g.set_source_rgba(1, 1, 1, 1); g.set_line_width(1.3); g.rectangle(j * u + 0.7, 1, u - 2, h - 2); g.stroke(); }
	}
}
function rings(g, w, h) {
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
	const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 8;
	for (let i = 0; i < 4; i++) {
		const b = P[i], c = COL[i], r = R - i * 15, n = b ? b.length : 0, al = on[i] ? 1 : 0.35;
		g.set_source_rgba(0.24, 0.24, 0.25, 1); g.set_line_width(1.2);
		g.ellipse(cx - r, cy - r, 2 * r, 2 * r); g.stroke();
		if (!n) continue;
		const xy = j => { const a = 2 * Math.PI * j / n - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
		const hs = []; b.forEach((v, j) => { if (v) hs.push(xy(j)); });
		if (hs.length > 1) {
			hs.forEach((p, k) => { if (k) g.line_to(p[0], p[1]); else g.move_to(p[0], p[1]); });
			g.close_path();
			g.set_source_rgba(c[0], c[1], c[2], 0.08 * al); g.fill_preserve();
			g.set_source_rgba(c[0], c[1], c[2], 0.55 * al); g.stroke();
		}
		for (let j = 0; j < n; j++) {
			const p = xy(j), q = b[j] ? 4.2 : 2;
			if (b[j]) g.set_source_rgba(c[0], c[1], c[2], al); else g.set_source_rgba(0.42, 0.42, 0.43, 1);
			g.ellipse(p[0] - q, p[1] - q, 2 * q, 2 * q); g.fill();
		}
		if (at[i] >= 0 && at[i] < n) {
			const p = xy(at[i]);
			g.set_source_rgba(1, 1, 1, 1); g.set_line_width(1.5);
			g.ellipse(p[0] - 6, p[1] - 6, 12, 12); g.stroke();
		}
	}
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	if (h < 30) strip(g, w, h); else rings(g, w, h);
}
