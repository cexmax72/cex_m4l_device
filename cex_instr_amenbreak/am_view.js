// am_view.js - cex_instr_amenbreak: the grid of the break (object [v8ui]). Rows Crash Ride Snare Kick.
// Click: hit, then ghost note, then off. Dragging goes on with the same value. While it plays, the light column
// is the step of the break you are hearing: with Chop it jumps.      Outlet 0: put <row> <step> <0 off, 1 ghost, 2 hit>
autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["Crash", "Ride", "Snare", "Kick"], COL = [[0.86, 0.32, 0.26], [0.62, 0.62, 0.64], [0.37, 0.69, 0.86], [0.94, 0.66, 0.12]], X0 = 36;
let bp = null, bs = null, bar = 0, lay = 0, pos = -1, pen = -1, last = "";
const mute = [0, 0, 0, 0];

function bufs(a, b, c) { bp = new Buffer(b); bs = new Buffer(c); timer.repeat(); }
function dirty() { mgraphics.redraw(); }
function layout(v) { lay = v; mgraphics.redraw(); }
function setbar(v) { bar = v; mgraphics.redraw(); }
function set(name, v) { const i = NAMES.findIndex(n => name === "Mute_" + n); if (i >= 0) { mute[i] = v; mgraphics.redraw(); } }
function anything() {}
const timer = new Task(() => {
	if (!bs) return;
	const s = [].concat(bs.peek(1, 0, 2)), p = s[1] > 0.5 ? s[0] : -1;
	if (p !== pos) { pos = p; mgraphics.redraw(); }
});
timer.interval = 33;
function notifydeleted() { timer.cancel(); }
function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function geo() { const [w, h] = dims(), all = lay || bar > 3, y0 = all ? 13 : 0; return { w: w - X0, h: h - y0, y0: y0, n: all ? 64 : 16, first: all ? 0 : bar * 16 }; }

function paint() {
	const g = mgraphics, q = geo(), cw = q.w / q.n, rh = q.h / 4, d = bp ? [].concat(bp.peek(1, 0, 256)) : [];
	const rect = (c, a, x, y, w, h) => { g.set_source_rgba(c[0], c[1], c[2], a); g.rectangle(x, y, w, h); g.fill(); };
	g.select_font_face("Arial"); g.set_font_size(9.5);
	rect([0.11, 0.11, 0.11], 1, X0, q.y0, q.w, q.h);
	for (let b = 1; b < q.n / 4; b += 2) rect([0.145, 0.145, 0.15], 1, X0 + b * 4 * cw, q.y0, 4 * cw, q.h);
	const p = pos - q.first;
	if (pos >= 0 && p >= 0 && p < q.n) rect([1, 1, 1], 0.16, X0 + p * cw, q.y0, cw, q.h);
	for (let r = 0; r < 4; r++) {
		const y = q.y0 + r * rh, c = COL[r], k = mute[r] ? 0.35 : 1;
		if (r) rect([0.23, 0.23, 0.24], 1, X0, y, q.w, 1);
		g.set_source_rgba(c[0], c[1], c[2], k);
		g.move_to(X0 - 5 - g.text_measure(NAMES[r])[0], y + rh / 2 + 3.5); g.show_text(NAMES[r]);
		for (let i = 0; i < q.n; i++) {
			const v = d[r * 64 + q.first + i];
			if (!v) continue;
			const h = (rh - 4) * (v > 1 ? 1 : 0.45), gap = q.n > 16 ? 0.8 : 1;
			rect(c, k * (v > 1 ? 1 : 0.65), X0 + i * cw + gap, y + rh - 2 - h, cw - 2 * gap, h);
		}
	}
	if (q.n > 16) for (let b = 0; b < 4; b++) {
		if (b) rect([0.47, 0.47, 0.47], 1, X0 + b * 16 * cw, q.y0, 1, q.h);
		g.set_source_rgba(0.55, 0.55, 0.55, 1); g.move_to(X0 + b * 16 * cw + 2, 10); g.show_text(String(b + 1));
	}
}
function cell(x, y) {
	const q = geo(), r = Math.floor((y - q.y0) / (q.h / 4)), i = Math.floor((x - X0) / (q.w / q.n));
	return r < 0 || r > 3 || i < 0 || i >= q.n ? null : [r, q.first + i];
}
function onclick(x, y) {
	const c = cell(x, y);
	pen = -1;
	if (!c || !bp) return;
	pen = [2, 0, 1][Math.round(bp.peek(1, c[0] * 64 + c[1], 1))]; last = c.join();
	outlet(0, "put", c[0], c[1], pen);
}
function ondrag(x, y, but) {
	if (!but) { pen = -1; return; }
	const c = cell(x, y);
	if (pen < 0 || !c || c.join() === last) return;
	last = c.join();
	outlet(0, "put", c[0], c[1], pen);
}
