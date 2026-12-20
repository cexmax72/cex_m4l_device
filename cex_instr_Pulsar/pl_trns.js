// pl_trns.js - cex_instr_Pulsar (generated from other/templates/faders.js)
// Vertical faders of layout B (object [v8ui]): they only drive the dials, which are the real parameters.
// With Sync the fader of Rate moves Div (alt).
// Inlet 0: show i v (from the dials) | alt v (from Div) | lock 0/1      Outlet 0: <name> v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const CFG = {"names":["Rate","Burst","Rest","Random","Channel"],"labels":["Rate","Burst","Rest","Random","Channel"],"colors":[[0.94,0.66,0.12,1],[0.94,0.66,0.12,1],[0.94,0.66,0.12,1],[0.94,0.66,0.12,1],[0.94,0.66,0.12,1]],"range":[[0.1,60,3,0],[1,16,1,1],[0,16,1,1],[0,1,1,0],[0,1,1,0]],"init":[8,4,0,0,0],"alt":"Div","steps":9};                         // names, labels, colors, range [min, max, exponent], init
const N = CFG.names.length, LH = 16, GAP = 3.5;
const norm = (i, v) => { const r = CFG.range[i]; return Math.pow(Math.max(0, Math.min(1, (v - r[0]) / (r[1] - r[0]))), 1 / r[2]); };
const val = CFG.init.map((v, i) => norm(i, v));
let drag = -1, sync = 0, keep = CFG.alt ? [val[0], 0.5] : null;        // the two values of the first fader

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function paint() {
	const g = mgraphics, [w, h] = dims(), cw = (w + GAP) / N, bw = cw - GAP, fh = h - LH;
	g.select_font_face("Arial");
	g.set_font_size(9.5);
	for (let i = 0; i < N; i++) {
		const x = i * cw, vh = fh * val[i], c = CFG.colors[i];
		g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(x, 0, bw, fh); g.fill();
		g.set_source_rgba(c[0], c[1], c[2], 1); g.rectangle(x, fh - vh, bw, vh); g.fill();
		g.set_source_rgba(0.77, 0.77, 0.77, 1);
		g.move_to(x + (bw - g.text_measure(CFG.labels[i])[0]) / 2, h - 4);
		g.show_text(CFG.labels[i]);
	}
}
function setFrom(y) {
	const v = Math.max(0, Math.min(1, 1 - y / (dims()[1] - LH))), r = CFG.range[drag];
	val[drag] = v;
	mgraphics.redraw();
	if (keep && drag === 0) keep[sync] = v;
	if (sync && drag === 0) { outlet(0, CFG.alt, Math.round(v * CFG.steps)); return; }
	const q = r[0] + (r[1] - r[0]) * Math.pow(v, r[2]);
	outlet(0, CFG.names[drag], r[3] ? Math.round(q) : q);
}
function onclick(x, y) { drag = Math.max(0, Math.min(N - 1, Math.floor(x / ((dims()[0] + GAP) / N)))); setFrom(y); }
function ondrag(x, y, but) { if (drag < 0) return; setFrom(y); if (!but) drag = -1; }
function alt(v) { keep[1] = v / CFG.steps; if (sync && drag !== 0) { val[0] = keep[1]; mgraphics.redraw(); } }
function lock(v) { sync = v ? 1 : 0; val[0] = keep[sync]; mgraphics.redraw(); }
function show(i, v) { const q = norm(i, v); if (keep && i === 0) { keep[0] = q; if (sync) return; } if (i === drag || val[i] === q) return; val[i] = q; mgraphics.redraw(); }
