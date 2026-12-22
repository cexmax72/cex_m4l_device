// dm_steps.js - cex_midi_DrumMap: pattern display of layout B (object [v8ui])
// Three rows (BD, SD, HH) of 32 steps (one bar of 1/32): the last bar played, with the current step outlined.
// The device can't read the Grids pattern ahead, so every column is rewritten when the playhead reaches it.
// Inlet 0: pos <step> | hit <part 0-2> <step> <accent 0/1> <kind> | clear
// kind (Drift, v3): 0 as written, 1 dropped (outline), 2 ghost (low, blue), 3 late (shifted), 4 roll (stripes)

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["BD", "SD", "HH"];
let cells = [new Array(32).fill(0), new Array(32).fill(0), new Array(32).fill(0)];
let cur = -1, dirty = 0;

function pos(s) { cur = s; for (let i = 0; i < 3; i++) cells[i][s] = 0; dirty = 1; }
function hit(p, s, a, k) { if (p >= 0 && p < 3 && s >= 0 && s < 32) { cells[p][s] = (a ? 2 : 1) + 10 * (k || 0); dirty = 1; } }
function clear() { cells = [new Array(32).fill(0), new Array(32).fill(0), new Array(32).fill(0)]; cur = -1; dirty = 1; }

const tick = new Task(function () { if (dirty) { dirty = 0; mgraphics.redraw(); } }, this);
tick.interval = 30;
tick.repeat();

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const lx = 22, cw = (w - lx - 2) / 32, rh = (h - 4) / 3;
	g.select_font_face("Arial"); g.set_font_size(9);
	for (let p = 0; p < 3; p++) {
		const y = 2 + p * rh;
		g.set_source_rgba(0.5, 0.5, 0.5, 1);
		g.move_to(2, y + rh / 2 + 3); g.show_text(NAMES[p]);
		for (let s = 0; s < 32; s++) {
			const x = lx + s * cw, c = cells[p][s] % 10, k = Math.floor(cells[p][s] / 10);
			const ink = a => c === 2 ? g.set_source_rgba(1.0, 0.82, 0.48, a) : g.set_source_rgba(0.94, 0.66, 0.12, a);
			if (c && !k) ink(1);
			else if (s % 8 === 0) g.set_source_rgba(0.26, 0.26, 0.27, 1);
			else g.set_source_rgba(0.2, 0.2, 0.21, 1);
			g.rectangle(x + 1, y + 2, cw - 2, rh - 4); g.fill();
			if (k === 1) { ink(1); g.set_line_width(1); g.rectangle(x + 1.5, y + 2.5, cw - 3, rh - 5); g.stroke(); }
			else if (k === 2) { g.set_source_rgba(0.37, 0.69, 0.86, 1); g.rectangle(x + 1, y + 2 + (rh - 4) * 0.6, cw - 2, (rh - 4) * 0.4); g.fill(); }
			else if (k === 3) { ink(1); g.rectangle(x + 1 + (cw - 2) * 0.45, y + 2, (cw - 2) * 0.55, rh - 4); g.fill(); }
			else if (k === 4) for (let i = 0; i < 3; i++) { ink(1 - i * 0.25); g.rectangle(x + 1 + i * (cw - 2) / 3, y + 2, (cw - 2) / 3 - 1, rh - 4); g.fill(); }
		}
	}
	if (cur >= 0) {
		g.set_source_rgba(0.92, 0.92, 0.92, 1);
		g.set_line_width(1);
		g.rectangle(lx + cur * cw + 0.5, 1.5, cw - 1, h - 3); g.stroke();
	}
}
function notifydeleted() { tick.cancel(); }
