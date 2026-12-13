// mv_engsel.js - cex_instr_MacroVoice
// Engine selector of layout A (object [v8ui]): a row with the 3 groups, then the 8 engines of the current
// group in 2 rows of 4. Current group and engine in amber. Drawn by hand (not live.tab) so that it never
// sends values while the device loads: it outputs only on a click.
// Inlet 0: set n (current engine 0-23, display only)
// Outlet 0: bank b | pick b i

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const BANKS = ["Pitched", "Noise·Drum", "Bank 2"];
const NAMES = [
	["VA", "Shape", "FM", "Formant", "Harmonic", "Wavetable", "Chord", "Speech"],
	["Swarm", "Noise", "Particle", "String", "Modal", "Kick", "Snare", "Hi-hat"],
	["VA+VCF", "PhaseDist", "6-op 1", "6-op 2", "6-op 3", "Terrain", "StrMach", "Chiptune"]
];
const BG = [0.27, 0.27, 0.28], ON = [0.94, 0.66, 0.12], TXT = [0.82, 0.82, 0.82], TXT_ON = [0.12, 0.09, 0.02];
const ROW = 18, GAP = 3, SEP = 6;
let cur = 0;

function geom() {
	const w = box.rect[2] - box.rect[0];
	return { w, bw: (w - 2 * GAP) / 3, ew: (w - 3 * GAP) / 4 };
}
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
function paint() {
	const g = mgraphics, { bw, ew } = geom();
	const b = Math.floor(cur / 8), e = cur % 8;
	g.select_font_face("Arial");
	for (let k = 0; k < 3; k++) cell(g, k * (bw + GAP), 0, bw, ROW, BANKS[k], k === b);
	for (let i = 0; i < 8; i++) {
		const r = Math.floor(i / 4), c = i % 4;
		cell(g, c * (ew + GAP), ROW + SEP + r * (ROW + GAP), ew, ROW, NAMES[b][i], i === e);
	}
}
function onclick(x, y) {
	const { bw, ew } = geom(), b = Math.floor(cur / 8);
	if (y < ROW) { outlet(0, "bank", Math.min(2, Math.floor(x / (bw + GAP)))); return; }
	const yy = y - ROW - SEP;
	if (yy < 0) return;
	const r = Math.min(1, Math.floor(yy / (ROW + GAP))), c = Math.min(3, Math.floor(x / (ew + GAP)));
	outlet(0, "pick", b, r * 4 + c);
}
function set(n) { cur = Math.max(0, Math.min(23, Math.round(n))); mgraphics.redraw(); }
