// mo_xy.js - cex_instr_ModalVoice (from cex_instr_Strings/other/templates/xy.js)
// XY pad of layout B (object [v8ui]): X = Geometry (Inharm with a material, v3), Y = Brightness (bottom = 0).
// Inlet 0: setx v | sety v (display only, from the dials) | chord <name> (Strings model, from mo_motion.js)
//          axis <name of X> <material> (v3, from mo_material.js)
// Outlet 0: x v | y v (to the dials, which are the real parameters)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let tx = 0.4, ty = 0.6, name = "", axisX = "Geometry", mat = "";
const PURPLE = [0.69, 0.66, 0.93];

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h);
	g.fill();
	const x = 6 + tx * (w - 12), y = h - 6 - ty * (h - 12);
	g.set_line_width(1);
	g.set_source_rgba(0.24, 0.24, 0.24, 1);
	g.move_to(x, 0); g.line_to(x, h); g.stroke();
	g.move_to(0, y); g.line_to(w, y); g.stroke();
	g.set_source_rgba(0.5, 0.5, 0.5, 1);
	g.select_font_face("Arial");
	g.set_font_size(10);
	g.move_to(4, h - 4); g.show_text(axisX);
	g.move_to(4, 12); g.show_text("Brightness");
	const label = mat || name;
	if (label) {
		g.set_source_rgba(0.92, 0.92, 0.92, 1);
		g.move_to(w - 6 - g.text_measure(label)[0], 13); g.show_text(label);
	}
	g.set_source_rgba(PURPLE[0], PURPLE[1], PURPLE[2], 1);
	g.ellipse(x - 5, y - 5, 10, 10);
	g.fill();
}

function drag(x, y) {
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	const nx = Math.max(0, Math.min(1, (x - 6) / (w - 12)));
	const ny = Math.max(0, Math.min(1, (h - 6 - y) / (h - 12)));
	if (nx !== tx) { tx = nx; outlet(0, "x", tx); }
	if (ny !== ty) { ty = ny; outlet(0, "y", ty); }
	mgraphics.redraw();
}
function onclick(x, y) { drag(x, y); }
function ondrag(x, y) { drag(x, y); }

function chord() { name = arrayfromargs(arguments).join(" "); mgraphics.redraw(); }
function axis() { const a = arrayfromargs(arguments); axisX = a[0]; mat = a[1] || ""; mgraphics.redraw(); }
function setx(v) { tx = v; mgraphics.redraw(); }
function sety(v) { ty = v; mgraphics.redraw(); }
