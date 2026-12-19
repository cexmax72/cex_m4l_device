// gr_xy.js - cex_audio_Granular
// XY pad of layout B (object [v8ui]): X = Position, Y = Size (bottom = 0).
// Inlet 0: setpos v | setsize v (display only, from the dials; "size" is a built-in v8ui message)
//          peaks <104 values> | add v | state 0/1/2: the sound behind the pad, as in gr_wave.js (left = newest)
// Outlet 0: position v | size v (to the dials, which are the real parameters)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 104;
let tx = 0.3, my = 0.5, pk = new Array(N).fill(0), state = 0;
const PURPLE = [0.56, 0.53, 0.91];

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h);
	g.fill();
	if (state === 1) g.set_source_rgba(0.2, 0.33, 0.43, 1); else g.set_source_rgba(0.17, 0.17, 0.175, 1);
	const s = (w - 12) / N;
	for (let i = 0; i < N; i++) {
		const a = Math.max(0.5, Math.min(1, Math.sqrt(pk[i])) * (h - 40) / 2);
		g.rectangle(6 + i * s, h / 2 - a, s * 0.7, 2 * a);
	}
	g.fill();
	const x = 6 + tx * (w - 12), y = h - 6 - my * (h - 12);
	g.set_line_width(1);
	g.set_source_rgba(0.24, 0.24, 0.24, 1);
	g.move_to(x, 0); g.line_to(x, h); g.stroke();
	g.move_to(0, y); g.line_to(w, y); g.stroke();
	g.set_source_rgba(0.5, 0.5, 0.5, 1);
	g.select_font_face("Arial");
	g.set_font_size(10);
	g.move_to(4, h - 4); g.show_text("Position");
	g.move_to(4, 12); g.show_text("Size");
	g.set_source_rgba(PURPLE[0], PURPLE[1], PURPLE[2], 1);
	g.ellipse(x - 5, y - 5, 10, 10);
	g.fill();
}

function drag(x, y) {
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	const nt = Math.max(0, Math.min(1, (x - 6) / (w - 12)));
	const nm = Math.max(0, Math.min(1, (h - 6 - y) / (h - 12)));
	if (nt !== tx) { tx = nt; outlet(0, "position", tx); }
	if (nm !== my) { my = nm; outlet(0, "size", my); }
	mgraphics.redraw();
}
function onclick(x, y) { drag(x, y); }
function ondrag(x, y) { drag(x, y); }

function peaks() { pk = arrayfromargs(arguments); mgraphics.redraw(); }
function add(v) { if (state === 1) return; pk.unshift(v); pk.length = N; mgraphics.redraw(); }
function anything() { if (messagename === "state") { state = arguments[0]; mgraphics.redraw(); } }
function setpos(v) { tx = v; mgraphics.redraw(); }
function setsize(v) { my = v; mgraphics.redraw(); }
