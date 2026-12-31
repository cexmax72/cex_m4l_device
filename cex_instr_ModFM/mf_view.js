// mf_view.js - cex_instr_ModFM (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Freq_1":500,"Freq_2":1500,"Freq_3":3000,"Level_1":1,"Level_2":0.7,"Level_3":0.3,"Wide_1":0.35,"Wide_2":0.3,"Shift":0,"Track":0.15,"Sub":0.2,"Breath":0,"E_Decay":500,"E_Freq":0.3,"E_Wide":0,"L_Rate":0.3,"L_Freq":0.1,"Detune":0.1,"Width":0.5,"Attack":5,"Decay":700,"Sustain":0.7,"Release":400,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6}, RANGE = {"Freq_1":[80,12000,4,0],"Freq_2":[80,12000,4,0],"Freq_3":[80,12000,4,0],"Level_1":[0,1,1,0],"Level_2":[0,1,1,0],"Level_3":[0,1,1,0],"Wide_1":[0.03,1.5,2,0],"Wide_2":[0.03,1.5,2,0],"Shift":[-36,36,1,0],"Track":[0,1,1,0],"Sub":[0,1,1,0],"Breath":[0,1,1,0],"E_Decay":[10,20000,3,0],"E_Freq":[-1,1,1,0],"E_Wide":[-1,1,1,0],"L_Rate":[0.02,20,4,0],"L_Freq":[-1,1,1,0],"Detune":[0,1,1,0],"Width":[0,1,1,0],"Attack":[1,10000,4,0],"Decay":[5,20000,3,0],"Sustain":[0,1,1,0],"Release":[5,20000,3,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]};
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
// the three formants over the harmonics of the note. Drag 1, 2, 3: frequency and level
const LO = Math.log2(80), HI = Math.log2(12000);
function keyLive(a) { return Math.round(a[0]) + "," + Math.round(a[2] * 25) + "," + (a[1] > 0.001); }
function fx(f) { return (Math.log2(f) - LO) / (HI - LO) * W; }
function forms(mv) { return [1, 2, 3].map(i => [P["Freq_" + i] * Math.pow(2, mv), P["Level_" + i], i === 1 ? P.Wide_1 : P.Wide_2]); }
function draw() {
	const on = live[1] > 0.001, f0 = on ? live[0] : 130.8, e = on ? live[2] : 0, mv = 3 * P.E_Freq * e + P.Shift / 12 + P.Track * Math.log2(f0 / 261.63), F = forms(mv), y0 = H - 6, h = H - 26;
	const at = f => F.reduce((s, q) => s + q[1] * Math.exp(-Math.pow((f - q[0]) / Math.max(f0 * 0.6, q[0] * q[2] * Math.pow(2, 3 * P.E_Wide * e)), 2)), 0);
	col("t", 0.8); G.set_line_width(1.5);
	for (let k = 1; k < 150 && k * f0 < 12000; k++) { const x = fx(k * f0); if (x < 0) continue; G.move_to(x, y0); G.line_to(x, y0 - Math.min(1, at(k * f0)) * h); } G.stroke();
	col("p"); curve(140, u => [u * W, y0 - Math.min(1.05, at(Math.pow(2, LO + u * (HI - LO)))) * h]);
	F.forEach((q, i) => { const x = lim(fx(q[0]), 9, W - 9), y = y0 - q[1] * h; G.set_source_rgba(0.11, 0.11, 0.11, 1); dot(x, y, 8); col("w"); ring(x, y, 8); text(i + 1, x, y + 3.5, 10, 0.5); });
}
function press(x, y) { const mv = P.Shift / 12, d = forms(mv).map(q => Math.hypot(fx(q[0]) - x, H - 6 - q[1] * (H - 26) - y)); return d.indexOf(Math.min(...d)) + 1; }
function move(x, y, i) { const r = RANGE["Freq_" + i], f = lim(Math.pow(2, LO + x / W * (HI - LO) - P.Shift / 12), r[0], r[1]); outlet(0, "Freq_" + i, f); send("Level_" + i, (H - 6 - y) / (H - 26)); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
