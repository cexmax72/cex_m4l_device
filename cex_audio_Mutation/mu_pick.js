// mu_pick.js - cex_audio_Mutation (generated from kit/templates/pick.js): the choices of Mode as buttons, layout B
// Inlet 0: Mode n      Outlet 0: Mode n (to the menu, which is the real parameter)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NAMES = ["Blend","Signed","Unsign","Irreg","Irr Uns","Swap","Max","Min"];
let cur = 0;
function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function anything(v) { if (messagename !== "Mode" || v === cur) return; cur = v; mgraphics.redraw(); }
function paint() {
	const g = mgraphics, [w, h] = dims(), ch = (h + 2) / NAMES.length;
	g.select_font_face("Arial"); g.set_font_size(9.5);
	NAMES.forEach((n, i) => {
		const y = i * ch, on = i === cur;
		if (on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.27, 0.27, 0.28, 1);
		g.rectangle(0, y, w, ch - 2); g.fill();
		if (on) g.set_source_rgba(0.12, 0.09, 0.02, 1); else g.set_source_rgba(0.77, 0.77, 0.77, 1);
		g.move_to((w - g.text_measure(n)[0]) / 2, y + ch / 2 + 2.5); g.show_text(n);
	});
}
function onclick(x, y) { outlet(0, "Mode", Math.max(0, Math.min(NAMES.length - 1, Math.floor(y / dims()[1] * NAMES.length)))); }
