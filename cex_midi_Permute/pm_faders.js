// pm_faders.js - cex_midi_Permute (generated from cex_midi_Conductor/other/templates/faders.js)
// Vertical faders of layout B (object [v8ui]): they only drive the dials, which are the real parameters.
// Inlet 0: show i v (from the dials)      Outlet 0: <name> v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const CFG = { names: ["Index","Change","Gate","Velocity"], labels: ["Index", "Chng", "Gate", "Vel"], colors: [[0.37,0.69,0.86,1],[0.37,0.69,0.86,1],[0.94,0.66,0.12,1],[0.94,0.66,0.12,1]], init: [0.306,0.1667,0.3793,0.7063], gap: 18 };
const N = CFG.names.length, val = CFG.init.slice(), LH = CFG.labels ? 16 : 0;
let drag = -1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function paint() {
	const g = mgraphics, [w, h] = dims(), cw = (w + CFG.gap) / N, bw = cw - CFG.gap, fh = h - LH;
	g.select_font_face("Arial");
	g.set_font_size(8.5);
	for (let i = 0; i < N; i++) {
		const x = i * cw, vh = fh * val[i], c = CFG.colors[i % CFG.colors.length];
		g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(x, 0, bw, fh); g.fill();
		g.set_source_rgba(c[0], c[1], c[2], 1); g.rectangle(x, fh - vh, bw, vh); g.fill();
		if (LH) {
			g.set_source_rgba(0.77, 0.77, 0.77, 1);
			g.move_to(x + (bw - g.text_measure(CFG.labels[i])[0]) / 2, h - 4);
			g.show_text(CFG.labels[i]);
		}
	}
}
function setFrom(y) {
	const v = Math.max(0, Math.min(1, 1 - y / (dims()[1] - LH)));
	val[drag] = v;
	mgraphics.redraw();
	outlet(0, CFG.names[drag], v);
}
function onclick(x, y) { drag = Math.max(0, Math.min(N - 1, Math.floor(x / ((dims()[0] + CFG.gap) / N)))); setFrom(y); }
function ondrag(x, y, but) { if (!but || drag < 0) { drag = -1; return; } setFrom(y); }
function show(i, v) { if (i === drag || val[i] === v) return; val[i] = Math.max(0, Math.min(1, v)); mgraphics.redraw(); }
