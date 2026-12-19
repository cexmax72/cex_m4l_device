// rq_pattern.js - cex_midi_RandomSeq: the pattern of the models after the three of Marbles (object [v8ui])
// One dot per step (two rows over 16 steps): amber = hit, grey = rest; the ring is the current step.
// Inlet 0: pat <0/1 list> | pos <step, -1 = none>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let bits = [], cur = -1, dirty = 1;

function pat() { bits = arrayfromargs(arguments); dirty = 1; }
function pos(s) { cur = s; dirty = 1; }

const tick = new Task(function () { if (dirty) { dirty = 0; mgraphics.redraw(); } }, this);
tick.interval = 30;
tick.repeat();

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const n = bits.length;
	if (!n) return;
	const rows = n > 16 ? 2 : 1, per = rows === 2 ? Math.ceil(n / 2) : n;
	const dx = Math.min(12, (w - 4) / per), r = Math.min(3, dx / 2 - 0.8, h / rows / 2 - 1);
	for (let i = 0; i < n; i++) {
		const x = 2 + dx * (i % per) + dx / 2, y = h * (Math.floor(i / per) + 0.5) / rows;
		if (bits[i]) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.33, 0.33, 0.34, 1);
		g.ellipse(x - r, y - r, 2 * r, 2 * r); g.fill();
		if (i === cur) {
			g.set_source_rgba(0.95, 0.95, 0.95, 1); g.set_line_width(1);
			g.ellipse(x - r - 0.7, y - r - 0.7, 2 * r + 1.4, 2 * r + 1.4); g.stroke();
		}
	}
}
function notifydeleted() { tick.cancel(); }
