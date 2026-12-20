// cd_roll.js - cex_midi_Conductor and cex_midi_Part: the last notes, one colour per part (object [v8ui])
// Inlet 0: ev <part> <pitch> <velocity> <duration ms> <delay ms> | breath <text> | clear
// With the argument 1 (cex_midi_Part) the height follows the notes received.

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const ONE = jsarguments.length > 1 && Number(jsarguments[1]) === 1;
const COL = [[0.18, 0.7, 0.55], [0.37, 0.69, 0.86], [0.56, 0.53, 0.91], [0.79, 0.79, 0.8], [0.94, 0.66, 0.12]];
const SPAN = ONE ? 8000 : 12000, NOW = ONE ? 1 : 0.75;      // ms shown, place of the "now" line
let notes = [], text = "", busy = 1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function ev(part, pitch, vel, dur, late) { notes.push([Date.now() + (late || 0), dur, part, pitch, vel]); if (notes.length > 600) notes.shift(); }
function breath() { const s = arrayfromargs(arguments).join(" "); if (s !== text) { text = s; busy = 1; } }
function clear() { const t = Date.now(); notes = notes.filter(n => n[0] < t); notes.forEach(n => { if (n[0] + n[1] > t) n[1] = t - n[0]; }); }

const tick = new Task(function () {
	const t = Date.now();
	notes = notes.filter(n => n[0] + n[1] > t - SPAN);
	if (notes.length || busy) { busy = notes.length ? 1 : 0; mgraphics.redraw(); }
}, this);
tick.interval = 60;
tick.repeat();

function paint() {
	const g = mgraphics, [w, h] = dims(), t = Date.now(), x0 = w * NOW, k = x0 / SPAN;
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
	let lo = 28, hi = 98;
	if (ONE && notes.length) { lo = Math.min.apply(null, notes.map(n => n[3])) - 3; hi = Math.max.apply(null, notes.map(n => n[3])) + 3; }
	const drum = ONE ? 0 : 10;                  // the percussion has a strip of its own at the bottom
	notes.forEach(n => {
		const a = Math.max(0, x0 + (n[0] - t) * k), b = Math.min(x0, x0 + (n[0] + n[1] - t) * k);
		if (b <= a) return;
		const c = COL[n[2]] || COL[0];
		g.set_source_rgba(c[0], c[1], c[2], 0.45 + 0.55 * n[4] / 127);
		const y = !ONE && n[2] === 4 ? h - 2 - 2.5 * (1 + [0, 2, 6, 10].indexOf((n[3] - 36) % 12)) : 2 + (h - drum - 6) * (hi - n[3]) / (hi - lo);
		g.rectangle(a, y, Math.max(2, b - a), !ONE && n[2] === 4 ? 2 : 2.6); g.fill();
	});
	if (!ONE) { g.set_source_rgba(0.9, 0.9, 0.9, 1); g.rectangle(x0, 0, 1, h); g.fill(); }
	if (text) {
		g.select_font_face("Arial"); g.set_font_size(10);
		const tw = g.text_measure(text)[0];
		g.set_source_rgba(0.11, 0.11, 0.11, 0.85); g.rectangle(w - tw - 8, 1, tw + 8, 14); g.fill();
		g.set_source_rgba(0.65, 0.65, 0.65, 1); g.move_to(w - tw - 4, 12); g.show_text(text);
	}
}
function notifydeleted() { tick.cancel(); }
