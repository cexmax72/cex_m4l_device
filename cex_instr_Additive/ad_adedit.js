// ad_adedit.js - cex_instr_Additive (from cex_instr_TideOsc/other/templates/adedit.js)
// cex_instr_Additive: the editor of the two spectra (object [v8ui]). Keeps 32 weights for A and B,
// writes them into the buffer~ read by the gen~ voices, draws the spectrum being edited, and is
// saved with the Live set (pattr, blob).
// Inlet 0:  buf <name>        buffer~ to write (samples 0-31 A, 32-63 B)
//           edit <0|1>        spectrum to draw (A/B)        preset <0-6>  Saw Square Tri Organ Bell Rand Clear
//           copy              A -> B                         note <midi>   last note (greys the harmonics cut by Nyquist)
//           sr <hz>           sample rate                    partials <n>  stretch <-1..1>
//           spectrum <0|1> <32 values>   a whole spectrum (from ad_adwav.js)
// Outlet 0: none (the patch reads the buffer)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 32;
const W = [[], []];
for (let k = 1; k <= N; k++) { W[0].push(1 / k); W[1].push(k % 2 ? 1 / k : 0); }
let slot = 0, bufname = null, note = 48, sr = 48000, partials = 32, stretch = 0, lastK = -1, lastV = 0;
let info = -1;                         // harmonic being drawn (0..31): its values are shown

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function freq(k) { return 440 * Math.pow(2, (note - 69) / 12) * Math.pow(k, 1 + 0.12 * stretch); }
function cut(k) {   // harmonic k (1..32) not sounding: over Partials or (for the last note) over Nyquist
	if (k > Math.ceil(partials)) return true;
	return freq(k) > 0.45 * sr;
}
function write() {
	if (bufname) {
		try {
			const b = new Buffer(bufname);
			for (let s = 0; s < 2; s++) for (let k = 0; k < N; k++) b.poke(1, s * N + k, W[s][k]);
		} catch (e) { post('adedit: buffer ' + bufname + ' ' + e + '\n'); }
	}
	mgraphics.redraw();
}
function changed() { write(); notifyclients(); }

function buf(n) { bufname = n; write(); }
function edit(v) { slot = v ? 1 : 0; mgraphics.redraw(); }
function copy() { W[1] = W[0].slice(); changed(); }
function spectrum() {
	const a = arrayfromargs(arguments);
	if (a.length < N + 1) return;
	W[a[0] ? 1 : 0] = a.slice(1, N + 1).map(v => Math.max(0, Math.min(1, v)));
	changed();
}
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case 'note': note = a[0]; mgraphics.redraw(); break;
		case 'sr': if (a[0] > 0) { sr = a[0]; mgraphics.redraw(); } break;
		case 'partials': partials = a[0]; mgraphics.redraw(); break;
		case 'stretch': stretch = a[0]; mgraphics.redraw(); break;
	}
}
function preset(i) {
	const w = W[slot];
	for (let k = 1; k <= N; k++) {
		let v = 0;
		switch (i) {
			case 0: v = 1 / k; break;                                   // Saw
			case 1: v = k % 2 ? 1 / k : 0; break;                       // Square
			case 2: v = k % 2 ? 1 / (k * k) : 0; break;                 // Tri
			case 3: v = { 1: 1, 2: 0.8, 3: 0.6, 4: 0.7, 6: 0.4, 8: 0.5, 10: 0.2, 12: 0.3, 16: 0.25 }[k] || 0; break;   // Organ (drawbars)
			case 4: v = { 1: 1, 2: 0.6, 3: 0.15, 5: 0.5, 7: 0.3, 9: 0.35, 11: 0.1, 13: 0.2, 17: 0.12, 19: 0.08 }[k] || 0; break;  // Bell
			case 5: v = Math.random() < 0.6 ? Math.random() / Math.sqrt(k) : 0; if (k === 1) v = Math.max(v, 0.5); break; // Rand
			default: v = 0;                                              // Clear
		}
		w[k - 1] = v;
	}
	changed();
}

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const bw = (w - 4) / N, top = 3, bot = h - 3, H = bot - top;
	const other = W[1 - slot], cur = W[slot];
	for (let k = 0; k < N; k++) {
		const x = 2 + k * bw;
		// the other spectrum: a thin mark
		g.set_source_rgba(0.69, 0.66, 0.93, 0.55);
		g.rectangle(x + 1, bot - other[k] * H - 1, Math.max(1, bw - 2), 2); g.fill();
		const v = cur[k];
		if (cut(k + 1)) g.set_source_rgba(0.33, 0.33, 0.33, 1);
		else g.set_source_rgba(0.25, 0.76, 0.69, 1);
		if (v > 0) { g.rectangle(x + 0.5, bot - v * H, Math.max(1, bw - 1), v * H); g.fill(); }
	}
	g.select_font_face('Arial'); g.set_font_size(9);
	g.set_source_rgba(0.85, 0.85, 0.85, 0.8);
	g.move_to(4, 11); g.show_text(slot ? 'B' : 'A');
	// harmonic numbers, over a dark edge so they can be read on the bars
	g.set_font_size(8);
	for (const n of [1, 2, 4, 8, 16, 32]) {
		const t = String(n), x = 2 + (n - 0.5) * bw - g.text_measure(t)[0] / 2, y = h - 4;
		g.set_source_rgba(0.05, 0.05, 0.05, 0.9);
		for (const [dx, dy] of [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]]) { g.move_to(x + dx, y + dy); g.show_text(t); }
		g.set_source_rgba(0.95, 0.95, 0.95, 1); g.move_to(x, y); g.show_text(t);
	}
	if (info >= 0) {
		const t = 'h ' + (info + 1) + ' · ' + cur[info].toFixed(2) + ' · ' + Math.round(freq(info + 1)) + ' Hz';
		g.set_font_size(10);
		g.set_source_rgba(0.95, 0.95, 0.95, 1); g.move_to(w - 5 - g.text_measure(t)[0], 12); g.show_text(t);
	}
}

function setAt(x, y) {
	const [w, h] = dims();
	const k = Math.max(0, Math.min(N - 1, Math.floor((x - 2) / ((w - 4) / N))));
	const v = Math.max(0, Math.min(1, (h - 3 - y) / (h - 6)));
	if (lastK >= 0 && lastK !== k) {    // fill the gap when the mouse moves fast
		const d = k > lastK ? 1 : -1;
		for (let j = lastK + d; j !== k; j += d) W[slot][j] = lastV + (v - lastV) * (j - lastK) / (k - lastK);
	}
	W[slot][k] = v < 0.02 ? 0 : v;
	lastK = k; lastV = v; info = k;
	write();
}
function onclick(x, y) { lastK = -1; setAt(x, y); }
function ondrag(x, y, but) { if (but) setAt(x, y); else { lastK = info = -1; mgraphics.redraw(); notifyclients(); } }

// ---- persistence (pattr, parameter type blob) ----
function getvalueof() { return W[0].concat(W[1]); }
function setvalueof() {
	const a = arrayfromargs(arguments);
	if (a.length >= 2 * N) { W[0] = a.slice(0, N); W[1] = a.slice(N, 2 * N); }
	write();
}
