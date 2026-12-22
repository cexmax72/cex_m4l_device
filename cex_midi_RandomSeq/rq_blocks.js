// rq_blocks.js - cex_midi_RandomSeq v3: the order of durations played by the model Composition (object [v8ui])
// One block per duration, as wide as it lasts; the one that is playing is lit.
// Inlet 0: comp <rotate> <durations> (no durations = empty) | pos <step, -1 = none>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let parts = [], rot = 0, cur = -1, dirty = 1;

function comp() { const a = arrayfromargs(arguments); rot = a[0] || 0; parts = a.slice(1); dirty = 1; }
function pos(s) { cur = s; dirty = 1; }
function pat() {}      // for the dots of the T section

const tick = new Task(function () { if (dirty) { dirty = 0; mgraphics.redraw(); } }, this);
tick.interval = 30;
tick.repeat();

function paint() {
	const g = mgraphics, w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const n = parts.reduce(function (a, b) { return a + b; }, 0);
	if (!n) return;
	const u = (w - 3) / n, s = cur < 0 ? -1 : (((cur - rot) % n) + n) % n;
	g.select_font_face("Arial"); g.set_font_size(11);
	let at = 0;
	parts.forEach(function (p) {
		const on = s >= at && s < at + p, x = 2 + at * u, bw = p * u - 1;
		if (on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.42, 0.33, 0.13, 1);
		g.rectangle(x, 2, bw, h - 4); g.fill();
		const t = String(p), tw = g.text_measure(t)[0];
		if (tw <= bw) {
			if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.94, 0.85, 0.66, 1);
			g.move_to(x + (bw - tw) / 2, h / 2 + 4); g.show_text(t);
		}
		at += p;
	});
}
function notifydeleted() { tick.cancel(); }
