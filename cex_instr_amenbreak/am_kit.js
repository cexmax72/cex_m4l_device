// am_kit.js - cex_instr_amenbreak: the five sounds of the kit (object [v8ui]): click = choose and listen.
// Inlet 0: names <5 names> | sel <n>      Outlet 0: Sound <n> | hit <n> <velocity>
autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
const S = ["Kick", "Snare", "Ghost", "Ride", "Crash"];
let nm = ["", "", "", "", ""], cur = 1;
function names() { nm = arrayfromargs(arguments).map(String); mgraphics.redraw(); }
function sel(v) { cur = v; mgraphics.redraw(); }
function anything() {}
function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function paint() {
	const g = mgraphics, [w, h] = dims(), rh = h / 5;
	g.select_font_face("Arial"); g.set_font_size(9.5);
	for (let i = 0; i < 5; i++) {
		const y = i * rh, on = i === cur;
		if (on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(0, y, 38, rh - 1.5); g.fill();
		g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(40, y, w - 40, rh - 1.5); g.fill();
		if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.75, 0.75, 0.75, 1);
		g.move_to((38 - g.text_measure(S[i])[0]) / 2, y + rh / 2 + 2.5); g.show_text(S[i]);
		let t = nm[i] || "";
		while (t.length > 3 && g.text_measure(t)[0] > w - 48) t = t.slice(0, -1);
		g.set_source_rgba(0.72, 0.72, 0.72, 1); g.move_to(44, y + rh / 2 + 2.5); g.show_text(t);
	}
}
function onclick(x, y) { const i = Math.max(0, Math.min(4, Math.floor(y / (dims()[1] / 5)))); outlet(0, "Sound", i); outlet(0, "hit", i, 0.95); }
