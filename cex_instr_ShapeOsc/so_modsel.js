// so_modsel.js - cex_instr_ShapeOsc
// Model selector (object [v8ui]). The same object draws two ways (so_layout.js sends "tall 0/1"):
//   layout A (short box): the 9 families as tabs in 2 rows;
//   layout B (tall box): the families in a column on the left, the models of the current family
//   as large buttons (up to 3x3) on the right; the name and the hints are comments below the buttons.
// Current family and model in amber. It outputs only on a click (never while the device loads).
// Inlet 0: set n (current model 0-47, display only) | tall 0/1 (layout A / B)
// Outlet 0: fam f | pick n

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const FAM = [["Analog", 0, 9], ["Triple", 9, 5], ["Digital", 14, 7], ["Formant", 21, 3], ["FM", 24, 4],
	["Physical", 28, 6], ["Drum", 34, 3], ["Wave", 37, 4], ["Noise", 41, 7]];
const SHORT = ["CSAW", "Morph", "Saw/Sq", "Sine/Tri", "Buzz", "Sq Sub", "Saw Sub", "Sq Sync", "Saw Sync",
	"3 Saw", "3 Square", "3 Tri", "3 Sine", "3 Ring", "Swarm", "Comb", "Toy", "LP", "Peak", "BP", "HP",
	"VOSIM", "Vowel", "FOF", "Harmonics", "FM", "Fdbk FM", "Chaos FM", "Plucked", "Bowed", "Blown", "Fluted",
	"Bell", "Drum", "Kick", "Cymbal", "Snare", "Tables", "Map", "Line", "Paraphon", "Filt Noise", "Twin Peaks",
	"Clocked", "Granular", "Particles", "Dig Mod", "?"];
const BG = [0.27, 0.27, 0.28], ON = [0.94, 0.66, 0.12], TXT = [0.82, 0.82, 0.82], TXT_ON = [0.12, 0.09, 0.02];
const GAP = 3, FAMW = 62, GRIDH = 96;
let cur = 0, isTall = 0;

function famOf(n) { for (let f = FAM.length - 1; f >= 0; f--) if (n >= FAM[f][1]) return f; return 0; }
// size of the box as drawn (in presentation it differs from the patching rect)
function size() { const s = mgraphics.size; return s && s[0] ? [s[0], s[1]] : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }

function cell(g, x, y, w, h, label, on) {
	const c = on ? ON : BG, t = on ? TXT_ON : TXT;
	g.set_source_rgba(c[0], c[1], c[2], 1);
	g.rectangle_rounded(x, y, w, h, 3, 3);
	g.fill();
	g.set_source_rgba(t[0], t[1], t[2], 1);
	g.set_font_size(10);
	const m = g.text_measure(label);
	g.move_to(x + (w - m[0]) / 2, y + h / 2 + 3.5);
	g.show_text(label);
}
// layout A: tabs, 5 in the first row and 4 in the second
function tabRect(f, w) {
	const r = f < 5 ? 0 : 1, n = r ? 4 : 5, i = r ? f - 5 : f, tw = (w - (n - 1) * GAP) / n;
	return [i * (tw + GAP), r * (18 + GAP), tw, 18];
}
// layout B: family column and model grid
function famRect(f, h) { const fh = (h - 8 * 2) / 9; return [0, f * (fh + 2), FAMW, fh]; }
function modRect(i, w) {
	const x0 = FAMW + 8, cw = (w - x0 - 2 * GAP) / 3, ch = (GRIDH - 2 * GAP) / 3;
	return [x0 + (i % 3) * (cw + GAP), Math.floor(i / 3) * (ch + GAP), cw, ch];
}
function paint() {
	const g = mgraphics, [w, h] = size(), cf = famOf(cur);
	g.select_font_face("Arial");
	if (!isTall) {
		for (let f = 0; f < 9; f++) { const r = tabRect(f, w); cell(g, r[0], r[1], r[2], r[3], FAM[f][0], f === cf); }
		return;
	}
	for (let f = 0; f < 9; f++) { const r = famRect(f, h); cell(g, r[0], r[1], r[2], r[3], FAM[f][0], f === cf); }
	const [, first, n] = FAM[cf];
	for (let i = 0; i < n; i++) { const r = modRect(i, w); cell(g, r[0], r[1], r[2], r[3], SHORT[first + i], first + i === cur); }
}
function inside(r, x, y) { return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; }
function onclick(x, y) {
	const [w, h] = size();
	if (!isTall) {
		for (let f = 0; f < 9; f++) if (inside(tabRect(f, w), x, y)) { outlet(0, "fam", f); return; }
		return;
	}
	for (let f = 0; f < 9; f++) if (inside(famRect(f, h), x, y)) { outlet(0, "fam", f); return; }
	const [, first, n] = FAM[famOf(cur)];
	for (let i = 0; i < n; i++) if (inside(modRect(i, w), x, y)) { outlet(0, "pick", first + i); return; }
}
function onresize() { mgraphics.redraw(); }
function tall(v) { isTall = v ? 1 : 0; mgraphics.redraw(); }
function set(n) { cur = Math.max(0, Math.min(47, Math.round(n))); mgraphics.redraw(); }
