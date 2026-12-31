// gs_view.js - cex_instr_Glisson (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Way":3,"Shape":0,"Density":24,"Duration":120,"Jitter":0.6,"Depth":1,"Scatter":0.3,"Bright":0.3,"Width":0.7,"Octaves":0,"E_Decay":600,"E_Density":0,"E_Depth":0,"Attack":60,"Decay":800,"Sustain":0.8,"Release":900,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6}, RANGE = {"Way":[0,4,1,1],"Shape":[0,2,1,1],"Density":[0.5,400,3,0],"Duration":[4,2000,3,0],"Jitter":[0,1,1,0],"Depth":[0,4,1.5,0],"Scatter":[0,3,2,0],"Bright":[0,1,1,0],"Width":[0,1,1,0],"Octaves":[0,1,1,1],"E_Decay":[10,20000,3,0],"E_Density":[-1,1,1,0],"E_Depth":[-1,1,1,0],"Attack":[1,10000,4,0],"Decay":[5,20000,3,0],"Sustain":[0,1,1,0],"Release":[5,20000,3,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]};
let live = [], drag = null, data = null, lastLive = "", W = 0, H = 0;
const rgb = { t: [0.18, 0.7, 0.55], p: [0.56, 0.53, 0.91], o: [0.94, 0.66, 0.12], b: [0.37, 0.69, 0.86], g: [0.6, 0.6, 0.62], w: [0.92, 0.92, 0.92], d: [0.24, 0.24, 0.25], r: [0.86, 0.3, 0.25] };
const G = mgraphics;
const col = (c, a) => G.set_source_rgba(rgb[c][0], rgb[c][1], rgb[c][2], a === undefined ? 1 : a);
const rect = (x, y, w, h) => { G.rectangle(x, y, w, h); G.fill(); };
const line = (x1, y1, x2, y2, w) => { G.set_line_width(w || 1); G.move_to(x1, y1); G.line_to(x2, y2); G.stroke(); };
const dot = (x, y, r) => { G.ellipse(x - r, y - r, 2 * r, 2 * r); G.fill(); };
const ring = (x, y, r, w) => { G.set_line_width(w || 1.4); G.ellipse(x - r, y - r, 2 * r, 2 * r); G.stroke(); };
const curve = (n, f, w) => { G.set_line_width(w || 1.4); for (let i = 0; i <= n; i++) { const p = f(i / n); if (i) G.line_to(p[0], p[1]); else G.move_to(p[0], p[1]); } G.stroke(); };
const text = (s, x, y, size, align) => { G.select_font_face("Arial"); G.set_font_size(size || 9.5); const m = align ? G.text_measure(String(s))[0] * align : 0; G.move_to(x - m, y); G.show_text(String(s)); };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
// place of a control between 0 and 1, and back
const norm = k => { const r = RANGE[k]; return Math.pow(lim((P[k] - r[0]) / (r[1] - r[0]), 0, 1), 1 / r[2]); };
const send = (k, u) => { const r = RANGE[k], v = r[0] + (r[1] - r[0]) * Math.pow(lim(u, 0, 1), r[2]); outlet(0, k, r[3] ? Math.round(v) : v); };
const hash = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	if (m === "live") { const k = keyLive(a); if (k === lastLive) return; lastLive = k; live = a; }
	else if (m === "buf") { data = new Buffer(a[0]); return; }
	else if (m in P) { if (P[m] === a[0]) return; P[m] = a[0]; }
	else if (!message(m, a)) return;
	mgraphics.redraw();
}
function paint() {
	[W, H] = dims();
	G.set_source_rgba(0.11, 0.11, 0.11, 1); G.rectangle(0, 0, W, H); G.fill();
	draw();
}
function onclick(x, y, but, cmd, shift) { [W, H] = dims(); drag = press(x, y, shift); if (drag !== null && drag !== undefined) move(x, y, drag); else drag = null; }
function ondrag(x, y, but) { if (drag === null) return; [W, H] = dims(); if (but) move(x, y, drag); else { release(drag); drag = null; } }

// ---------- of the device ----------
// the cloud: every grain is a line that slides; white line = the note. Drag: Density (across) and Depth (up)
function keyLive(a) { return Math.round(a[0]) + "," + (a[1] > 0.001 ? tickn++ : 0); }
let tickn = 0;
function draw() {
	const on = live[1] > 0.001, n = Math.round(lim(P.Density * 0.35, 3, 70)), span = 3.2, T = 0.6, mid = H / 2 - 4, oct = v => mid - v / span * (H - 24) / 2;
	G.set_source_rgba(1, 1, 1, 0.35); line(0, mid, W, mid, 1);
	const now = tickn * 0.05;
	for (let i = 0; i < n; i++) {
		const k = i + (on ? Math.floor(now * 7) : 0), r = q => hash(k * 5 + q) * 2 - 1, pc = P.Scatter * r(1), d = P.Depth * (1 + 0.5 * P.Jitter * r(2)), s = r(3) > 0 ? 1 : -1;
		let a = pc - d / 2, b = pc + d / 2;
		if (P.Way === 0) { a = pc - d; b = pc; } else if (P.Way === 1) { a = pc + d; b = pc; } else if (P.Way === 2) { if (s < 0) { const t = a; a = b; b = t; } } else if (P.Way === 3) { a = pc + d * s; b = 0; } else { a = 0; b = pc + d * s; }
		const x = ((i + 0.5 + 0.8 * P.Jitter * r(4)) / n) * W, w = lim(P.Duration / 1000 / T * W, 3, W * 0.6), v = 0.3 + 0.6 * hash(k);
		G.set_source_rgba(0.56 - 0.2 * P.Bright, 0.53 + 0.2 * P.Bright, 0.91, on ? v : v * 0.55);
		line(x - w / 2, oct(a), x + w / 2, oct(b), 1.3);
	}
	col("g"); text(Math.round(P.Density) + " grains/s", 4, H - 4); text(P.Depth.toFixed(1) + " oct", W - 4, H - 4, 9.5, 1);
}
function press() { return "xy"; }
function move(x, y) { send("Density", x / W); send("Depth", 1 - y / H); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
