// gd_snaps.js - cex_audio_GrainDelay (from cex_audio_Filter/other/templates/snaps.js)
// On-screen snapshot pads of layout B (object [v8ui]): the first CFG.n of the 40 snapshots that
// the Launchpad script keeps (and stores in the Live set), plus Save and Clear.
// Click a pad = recall; with Save lit = store; with Clear lit = erase.
// Inlet 0: state <cur> <save> <clear> <filled 0/1 ...> (from the Launchpad script)
// Outlet 0: ui snap i | ui save 0/1 | ui clear 0/1 (to the Launchpad script)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

// <CONFIG> (written by other/genera_device.js)
const CFG = {"n":8,"cols":4};
// </CONFIG>

let cur = -1, save = 0, clear = 0, filled = [];
const BTN_H = 16;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function geom() {
	const [w, h] = dims(), rows = Math.ceil(CFG.n / CFG.cols);
	const cell = Math.min((w - 2) / CFG.cols, (h - BTN_H - 6) / rows);
	return { w, h, rows, cell };
}
function paint() {
	const g = mgraphics, G = geom();
	g.select_font_face("Arial");
	g.set_font_size(10);
	for (let i = 0; i < CFG.n; i++) {
		const x = (i % CFG.cols) * G.cell + 1, y = Math.floor(i / CFG.cols) * G.cell + 1;
		if (i === cur) g.set_source_rgba(0.94, 0.66, 0.12, 1);
		else if (filled[i]) g.set_source_rgba(0.42, 0.42, 0.44, 1);
		else g.set_source_rgba(0.24, 0.24, 0.25, 1);
		g.rectangle(x, y, G.cell - 4, G.cell - 4); g.fill();
	}
	const by = G.h - BTN_H, bw = (G.w - 4) / 2;
	[["Clear", clear, [0.94, 0.5, 0.12]], ["Save", save, [0.86, 0.25, 0.2]]].forEach(([t, on, c], i) => {
		const x = i * (bw + 4);
		if (on) g.set_source_rgba(c[0], c[1], c[2], 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(x, by, bw, BTN_H); g.fill();
		if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.72, 0.72, 0.72, 1);
		const tw = g.text_measure(t)[0];
		g.move_to(x + (bw - tw) / 2, by + 12); g.show_text(t);
	});
}
function onclick(x, y) {
	const G = geom();
	if (y >= G.h - BTN_H) {
		const right = x > G.w / 2;
		if (right) outlet(0, "ui", "save", save ? 0 : 1); else outlet(0, "ui", "clear", clear ? 0 : 1);
		return;
	}
	const c = Math.floor(x / G.cell), r = Math.floor(y / G.cell);
	if (c < 0 || c >= CFG.cols || r < 0 || r >= G.rows) return;
	const i = r * CFG.cols + c;
	if (i < CFG.n) outlet(0, "ui", "snap", i);
}
function state() {
	const a = arrayfromargs(arguments);
	cur = a[0]; save = a[1]; clear = a[2]; filled = a.slice(3);
	mgraphics.redraw();
}
