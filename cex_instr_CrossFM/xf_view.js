// xf_view.js - cex_instr_CrossFM (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Ratio_A":1,"Ratio_B":2,"Detune":0,"A_B":0.45,"B_A":0.15,"A_A":0,"B_B":0,"Smooth":0.3,"Key_Track":0.4,"Mix":0.6,"Width":0.4,"E_Decay":700,"E_Index":0.4,"L_Rate":0.2,"L_Index":0,"Attack":4,"Decay":900,"Sustain":0.7,"Release":500,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6}, RANGE = {"Ratio_A":[0.25,16,3,0],"Ratio_B":[0.25,16,3,0],"Detune":[-100,100,1,1],"A_B":[0,1,1,0],"B_A":[0,1,1,0],"A_A":[0,1,1,0],"B_B":[0,1,1,0],"Smooth":[0,1,1,0],"Key_Track":[0,1,1,0],"Mix":[0,1,1,0],"Width":[0,1,1,0],"E_Decay":[10,20000,3,0],"E_Index":[-1,1,1,0],"L_Rate":[0.02,20,4,0],"L_Index":[0,1,1,0],"Attack":[1,10000,4,0],"Decay":[5,20000,3,0],"Sustain":[0,1,1,0],"Release":[5,20000,3,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]};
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
// the two sines and their four arrows; behind, the figure they draw together. Drag an arrow up or down to change it
function keyLive(a) { return Math.round(a[2] * 30) + "," + (a[1] > 0.001); }
function draw() {
	const e = live[1] > 0.001 ? live[2] : 1, q = Math.max(0, 1 + P.E_Index * 2 * (e - (P.E_Index < 0 ? 1 : 0))), ab = 1.2 * P.A_B * P.A_B * q, ba = 1.2 * P.B_A * P.B_A * q, aa = 0.35 * P.A_A ** 2 * q, bb = 0.35 * P.B_B ** 2 * q;
	const cy = H / 2, r = Math.min(H / 2 - 8, W * 0.17), ax = W * 0.2, bx = W * 0.8;
	let ya = 0, yb = 0, sa = 0, sb = 0; col("t", 0.8); G.set_line_width(1);
	for (let i = 0; i < 900; i++) { const t = i / 700; ya = Math.sin(2 * Math.PI * (t * P.Ratio_A * 2 + ba * sb + aa * sa)); yb = Math.sin(2 * Math.PI * (t * P.Ratio_B * 2 + ab * sa + bb * sb)); sa += (ya - sa) * 0.6; sb += (yb - sb) * 0.6;
		const x = W / 2 + ya * W * 0.17, y = cy + yb * (H / 2 - 10); if (i < 100) { if (i === 99) G.move_to(x, y); } else G.line_to(x, y); }
	G.stroke();
	[[ax, "A", P.Ratio_A, P.A_A], [bx, "B", P.Ratio_B, P.B_B]].forEach(([x, n, ra, s]) => { col("p", 0.25 + 0.7 * s); ring(x, cy - 26, 9 + 6 * s, 1 + 4 * s); G.set_source_rgba(0.11, 0.11, 0.11, 1); dot(x, cy, 21); col("p"); ring(x, cy, 21, 1.8); col("w"); text(n, x, cy + 1, 13, 0.5); col("g"); text(ra.toFixed(2), x, cy + 13, 9, 0.5); });
	const arrow = (y, v, dir, l) => { col("o", 0.2 + 0.8 * v); const x1 = ax + 24, x2 = bx - 24; line(x1, y, x2, y, 1 + 4 * v); const t = dir > 0 ? x2 : x1; line(t, y, t - dir * 6, y - 5, 1.5); line(t, y, t - dir * 6, y + 5, 1.5); col("g"); text(l + " " + v.toFixed(2), W / 2, dir > 0 ? y - 5 : y + 12, 9.5, 0.5); };
	arrow(15, P.A_B, 1, "A>B"); arrow(H - 17, P.B_A, -1, "B>A");
}
let y0 = 0, v0 = 0;
function press(x, y) { const k = x < W * 0.3 ? "A_A" : x > W * 0.7 ? "B_B" : y < H / 2 ? "A_B" : "B_A"; y0 = y; v0 = P[k]; return k; }
function move(x, y, k) { send(k, v0 + (y0 - y) / 90); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
