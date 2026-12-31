// tr_view.js - cex_instr_Transient (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Duration":12,"Dur_Track":0.3,"Vary":0.1,"Flip":0,"Tone":1,"Sync":0,"Rate":8,"Div":3,"Rise":600,"Curve":0.5,"Clones":0,"Jitter":0,"Step":0,"Width":0.5,"Attack":1,"Decay":900,"Sustain":0.8,"Release":300,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6}, RANGE = {"Duration":[0.3,500,3,0],"Dur_Track":[0,1,1,0],"Vary":[0,1,1,0],"Flip":[0,1,1,1],"Tone":[0,1,1,1],"Sync":[0,1,1,1],"Rate":[0.2,200,4,0],"Div":[0,9,1,1],"Rise":[1,20000,3,0],"Curve":[0,1,1,0],"Clones":[0,128,2,1],"Jitter":[0,1,1,0],"Step":[-2,2,1,0],"Width":[0,1,1,0],"Attack":[1,10000,4,0],"Decay":[5,20000,3,0],"Sustain":[0,1,1,0],"Release":[5,20000,3,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]};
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
// the drawing of the click: draw with the mouse. The line of ticks under it = when the clones start
let tab = new Array(64).fill(0), lastI = -1, lastV = 0;
const SH = ["click", "thud", "spike", "chirp", "glass", "noise", "double", "saw"];
function message(m, a) { if (m !== "table") return false; tab = a; return true; }
function keyLive(a) { return Math.round(a[0] / 2) + "," + (a[1] > 0.001); }
function draw() {
	const h = H - 34, cy = 14 + h / 2; col("d"); line(0, cy, W, cy, 1);
	SH.forEach((s, i) => { col("g"); text(s, (i + 0.5) * W / 8, 9, 8.5, 0.5); });
	col("p", 0.35); tab.forEach((v, i) => rect(i * W / 64 + 0.5, Math.min(cy, cy - v * h / 2), W / 64 - 1, Math.abs(v * h / 2)));
	col("t"); curve(63, u => [(Math.round(u * 63) + 0.5) * W / 64, cy - tab[Math.round(u * 63)] * h / 2], 1.6);
	const f = live[0] > 0 ? live[0] : 130.8, T = P.Tone ? Math.max(0.3, P.Rise / 1000 * 1.3) : 2; let t = 0; col("o"); G.set_line_width(1); G.move_to(0, H - 16); G.line_to(0, H - 2);
	for (let i = 0, x = -9; i < 1500 && t < T; i++) { const u = Math.min(1, t / Math.max(0.001, P.Rise / 1000)), q = P.Tone ? P.Rate * Math.pow(f / P.Rate, Math.pow(u, 0.4 + 2.6 * P.Curve)) : P.Rate; t += 1 / q; const X = t / T * W; if (X - x > 1.2) { G.move_to(X, H - 16); G.line_to(X, H - 2); x = X; } if (P.Clones && i + 2 > P.Clones) break; }
	G.stroke();
}
function press(x, y) { if (y < 12) { outlet(0, "do", "shape", lim(Math.floor(x / W * 8), 0, 7)); return null; } lastI = -1; return "draw"; }
function move(x, y) {
	const h = H - 34, i = lim(Math.floor(x / W * 64), 0, 63), v = lim((14 + h / 2 - y) / (h / 2), -1, 1);
	if (lastI < 0) lastI = i, lastV = v;
	const a = Math.min(i, lastI), b = Math.max(i, lastI);
	for (let k = a; k <= b; k++) { const q = b === a ? v : lastV + (v - lastV) * (k - lastI) / (i - lastI); tab[k] = q; outlet(0, "do", "draw", k, q); }
	lastI = i; lastV = v;
}
function release() { outlet(0, "do", "keep"); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
