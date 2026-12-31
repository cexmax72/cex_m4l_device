// sd_view.js - cex_audio_SpecDyn (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Mode":0,"Source":0,"Threshold":-48,"Offset":0,"Tilt":-3,"Ratio":4,"Range":40,"Smooth":0.3,"Attack":10,"Release":150,"Average_T":1000,"Hold":0,"Delta":0,"Makeup":0,"Mix":1,"Level":-6}, RANGE = {"Mode":[0,3,1,1],"Source":[0,2,1,1],"Threshold":[-90,0,1,0],"Offset":[-36,36,1,0],"Tilt":[-12,12,1,0],"Ratio":[1,20,2.5,0],"Range":[0,90,1,0],"Smooth":[0,1,1,0],"Attack":[1,2000,3,0],"Release":[5,10000,3,0],"Average_T":[20,20000,3,0],"Hold":[0,1,1,1],"Delta":[0,1,1,1],"Makeup":[-12,24,1,0],"Mix":[0,1,1,0],"Level":[-60,6,1,0]};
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
// spectrum (green), threshold (amber), what is taken away (violet). Drag: Threshold or Offset (up) and Tilt (across)
let S = [], sm = new Array(64).fill(-100);
function keyLive() {
	if (!data) return "";
	S = data.peek(1, 0, 192); for (let i = 1; i < 64; i++) for (let k = 0; k < 3; k++) if (S[i + 64 * k] === 0) S[i + 64 * k] = S[i - 1 + 64 * k];
	let q = ""; for (let i = 0; i < 64; i++) { sm[i] = Math.max(S[i], sm[i] - 2.5); if (i % 3 === 0) q += Math.round(lim(sm[i], -100, 0) / 2) + "," + Math.round(S[i + 64]) + "," + Math.round(S[i + 128] / 2) + ";"; }
	return q;
}
const Y = d => 4 + lim(-d / 90, 0, 1) * (H - 18);
function draw() {
	const w = W / 64, off = i => P.Tilt * (4.8 + (i + 0.5) / 64 * 9.6 - Math.log2(1000)), T = i => (P.Source === 0 ? P.Threshold + off(i) : S[i + 128] || -90);
	for (let i = 0; i < 64; i++) { const g = S[i + 64] || 0, y = Y(sm[i]); if (sm[i] > -89) { col("t", 0.55); rect(i * w, y, w - 1, H - 14 - y); if (g < -0.5) { col("p", 0.85); const z = Y(sm[i] + g); rect(i * w, y, w - 1, Math.min(z, H - 14) - y); } else if (g > 0.5) { col("b", 0.85); const z = Y(sm[i] + g); rect(i * w, z, w - 1, y - z); } } }
	col("o"); curve(63, u => [(u * 63 + 0.5) * w, Y(T(Math.round(u * 63)))], 1.6);
	col("g"); [100, 1000, 10000].forEach(f => text(f < 1000 ? f : f / 1000 + "k", (Math.log2(f) - 4.8) / 9.6 * W, H - 3, 9, 0.5));
}
let x0, y0, a0, b0;
function press(x, y) { x0 = x; y0 = y; b0 = norm("Tilt"); const k = P.Source === 0 ? "Threshold" : "Offset"; a0 = norm(k); return k; }
function move(x, y, k) { send(k, a0 + (y0 - y) / (H * (k === "Offset" ? 0.6 : 0.95))); if (Math.abs(x - x0) > 6) send("Tilt", b0 + (x - x0) / W); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
