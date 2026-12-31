// bd_view.js - cex_instr_Banded (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Material":0,"To":3,"Morph":0,"Inharm":0,"Decay_T":3000,"Damp":0.4,"Choke":1,"Strike":0.8,"Hard":0.5,"Position":0.3,"Bow":0,"Pressure":0.4,"Speed":0.5,"Attack":1,"Release":1500,"Width":0.6,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6}, RANGE = {"Material":[0,4,1,1],"To":[0,4,1,1],"Morph":[0,1,1,0],"Inharm":[-0.5,1,1,0],"Decay_T":[50,20000,3,0],"Damp":[0,1,1,0],"Choke":[0,1,1,1],"Strike":[0,1,1,0],"Hard":[0,1,1,0],"Position":[0,1,1,0],"Bow":[0,1,1,0],"Pressure":[0,1,1,0],"Speed":[0,1,1,0],"Attack":[1,10000,4,0],"Release":[5,20000,3,0],"Width":[0,1,1,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]};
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
// the five modes: place = frequency, height = how strong they are; every one with its ring. Drag: Morph (across) and Decay (up)
const RAT = [[1, 2.756, 5.404, 8.933, 13.34], [1, 3.984, 10.668, 17.98, 23.68], [1, 2.32, 4.25, 6.63, 9.38], [1, 2.78, 5.18, 8.16, 11.66], [1, 2, 3, 4, 5]];
function keyLive(a) { return Math.round(a[1] * 40) + "," + Math.round(a[0]); }
function draw() {
	const e = live[1] || 0, y0 = H - 16, w = W - 24;
	col("d"); line(8, y0, W - 8, y0, 1);
	for (let i = 0; i < 5; i++) {
		const r = RAT[P.Material][i] * Math.pow(RAT[P.To][i] / RAT[P.Material][i], P.Morph) * (1 + P.Inharm * 0.06 * i * i), x = 12 + Math.log2(r) / 5 * w, a = (0.25 + 0.75 * Math.abs(Math.cos(Math.PI * (i + 1) * P.Position * 0.5))) / (1 + 0.15 * i), h = a * (H - 44);
		if (x > W - 4) continue;
		col("b", 0.35 + 0.65 * e); G.set_line_width(3); G.move_to(x, y0); G.line_to(x, y0 - h); G.stroke();
		col("b", 0.9); dot(x, y0 - h, 3.5);
		const t = P.Decay_T / (1 + P.Damp * 3 * i) / 20000; col("t", 0.8); ring(x, y0 - h, 5 + 16 * Math.pow(t, 0.4), 1);
		col("g"); text(r.toFixed(2), x, H - 4, 8.5, 0.5);
	}
	if (P.Bow > 0.01) { col("o"); text("bow", W - 6, 12, 9.5, 1); }
}
function press() { return "xy"; }
function move(x, y) { send("Morph", (x - 12) / (W - 24)); send("Decay_T", 1 - y / H); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
