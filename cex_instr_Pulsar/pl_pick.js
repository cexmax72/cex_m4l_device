// pl_pick.js - cex_instr_Pulsar: the eight waveforms as buttons, layout B (object [v8ui])
// Inlet 0: Wave n      Outlet 0: Wave n (to the menu, which is the real parameter)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["Sine","Triangle","Saw","Square","Sinc","Fold","Noise","User"];
let cur = 0;
function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function Wave(v) { cur = v; mgraphics.redraw(); }
function paint() {
	const g = mgraphics, [w, h] = dims(), cw = (w + 2) / 2, ch = (h + 2) / 4;
	g.select_font_face("Arial"); g.set_font_size(9.5);
	NAMES.forEach((n, i) => {
		const x = (i % 2) * cw, y = Math.floor(i / 2) * ch, on = i === cur;
		if (on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(x, y, cw - 2, ch - 2); g.fill();
		if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.77, 0.77, 0.77, 1);
		g.move_to(x + (cw - 2 - g.text_measure(n)[0]) / 2, y + ch / 2 + 2.5); g.show_text(n);
	});
}
function onclick(x, y) { const [w, h] = dims(); outlet(0, "Wave", Math.min(3, Math.floor(y / h * 4)) * 2 + (x > w / 2 ? 1 : 0)); }
