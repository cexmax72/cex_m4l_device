// sk_view.js - cex_midi_Screens (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Sync":1,"Chromatic":0,"Time":3,"Inertia":0.2,"Return":0,"Density":10,"Contrast":0.6,"Spread":0.4,"Seed":7,"Length":250,"Base":2,"Span":5}, RANGE = {"Sync":[0,1,1,1],"Chromatic":[0,1,1,1],"Time":[0,5,1,1],"Inertia":[0,1,1,0],"Return":[0,1,1,0],"Density":[0.2,60,2.5,0],"Contrast":[0,1,1,0],"Spread":[0,1,1,0],"Seed":[0,999,1,1],"Length":[15,8000,3,0],"Base":[0,6,1,1],"Span":[1,8,1,0]};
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
// left: the screen that plays now (register up, strength across); right: the table from (rows) -> to (columns). Click a cell to
// change how likely it is, a number on the left to go there at once
let sc = [], tb = new Array(64).fill(0), at = 0, la = 0, way = [];
function message(m, a) { if (m === "sc") sc = a; else if (m === "tb") tb = a; else if (m === "at") { at = a[0]; la = a[1]; } else if (m === "way") way = a; else return false; return true; }
const X0 = () => W * 0.42;
function draw() {
	const w = (X0() - 14) / 4, h = (H - 14) / 12;
	for (let r = 0; r < 12; r++) for (let g = 0; g < 4; g++) { const v = (sc[r * 4 + g] || 0) / 100; col("d", 0.7); rect(g * w + 1, (11 - r) * h + 1, w - 1.5, h - 1.5); if (v > 0.05) { col(["b", "t", "o", "r"][g], v); rect(g * w + 1, (11 - r) * h + 1, w - 1.5, h - 1.5); } }
	col("g"); text("soft", 2, H - 3, 8.5); text("loud", X0() - 14, H - 3, 8.5, 1);
	const x0 = X0() + 12, cw = (W - x0) / 8, ch = (H - 14) / 8;
	for (let a = 0; a < 8; a++) { col(a === at ? "o" : "g"); text(a + 1, x0 - 9, a * ch + ch / 2 + 3, 9.5); for (let b = 0; b < 8; b++) { const v = tb[a * 8 + b]; col("d", a === at ? 1.5 : 0.8); rect(x0 + b * cw + 0.5, a * ch + 0.5, cw - 1, ch - 1); if (v) { const s = [0, 0.35, 0.65, 1][v]; col(a === at ? "o" : a === b ? "g" : "p", 0.85); rect(x0 + b * cw + cw * (1 - s) / 2 + 0.5, a * ch + ch * (1 - s) / 2 + 0.5, cw * s - 1, ch * s - 1); } } }
	col("g"); text(way.slice(-13).map(v => v + 1).join(" "), W - 2, H - 3, 9, 1);
}
function press(x, y) { const x0 = X0() + 12, a = lim(Math.floor(y / (H - 14) * 8), 0, 7); if (x > x0) outlet(0, "do", "cell", a * 8 + lim(Math.floor((x - x0) / (W - x0) * 8), 0, 7)); else if (x > x0 - 14) outlet(0, "do", "go", a); return null; }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
