// rq_activity.js - cex_midi_RandomSeq: activity display of layout B (object [v8ui])
// Three lanes (T1, T2, T3) scrolling from right to left; every note is a bar, its height in the lane is the pitch.
// Inlet 0: ev <voice 0-2> <pitch>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const WIN = 3000;
const COLS = [[0.56, 0.53, 0.91], [0.18, 0.7, 0.55], [0.94, 0.66, 0.12]];
let evs = [], busy = 1;

function ev(v, p) { evs.push({ v: v, p: p, t: Date.now() }); }

const tick = new Task(function () {
	const now = Date.now();
	evs = evs.filter(e => now - e.t < WIN);
	if (evs.length || busy) { busy = evs.length ? 1 : 0; mgraphics.redraw(); }   // nothing to draw without notes
}, this);
tick.interval = 40;
tick.repeat();

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	const lh = h / 3, now = Date.now();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	g.set_source_rgba(0.2, 0.2, 0.2, 1);
	g.set_line_width(1);
	for (let i = 1; i < 3; i++) { g.move_to(0, i * lh); g.line_to(w, i * lh); g.stroke(); }
	g.set_source_rgba(0.45, 0.45, 0.45, 1);
	g.select_font_face("Arial"); g.set_font_size(9);
	for (let i = 0; i < 3; i++) { g.move_to(3, i * lh + 10); g.show_text("T" + (i + 1)); }
	for (let v = 0; v < 3; v++) {
		const lane = evs.filter(e => e.v === v);
		if (!lane.length) continue;
		let lo = 127, hi = 0;
		lane.forEach(e => { lo = Math.min(lo, e.p); hi = Math.max(hi, e.p); });
		if (hi - lo < 12) { const m = (hi + lo) / 2; lo = m - 6; hi = m + 6; }
		const c = COLS[v];
		g.set_source_rgba(c[0], c[1], c[2], 1);
		lane.forEach(e => {
			const x = w - (now - e.t) / WIN * w;
			const y = v * lh + 4 + (1 - (e.p - lo) / (hi - lo)) * (lh - 12);
			g.rectangle(x, y, 8, 4); g.fill();
		});
	}
}
function notifydeleted() { tick.cancel(); }
