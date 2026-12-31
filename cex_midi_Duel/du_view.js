// du_view.js - cex_midi_Duel (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Play":0,"Sync":1,"Turn":1,"Skill":0.6,"Overlap":0.2,"Seed":3,"Gate":0.6,"Contrast":0.5,"Oct_A":4,"Vel_A":100,"Oct_B":2,"Vel_B":100}, RANGE = {"Play":[0,2,1,1],"Sync":[0,1,1,1],"Turn":[0,3,1,1],"Skill":[0,1,1,0],"Overlap":[0,1,1,0],"Seed":[0,999,1,1],"Gate":[0.05,1.5,1,0],"Contrast":[0,1,1,0],"Oct_A":[0,6,1,1],"Vel_A":[1,127,1,1],"Oct_B":[0,6,1,1],"Vel_B":[1,127,1,1]};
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
// the table of points: rows = tactic of A (violet), columns = tactic of B (amber); green wins for A, red for B. Below: the game
const TN = ["points", "up", "down", "chords", "trill", "held"]; let pay = new Array(36).fill(0), st = [-1, -1, 0, 0], hist = [0];
function message(m, a) { if (m === "pay") pay = a; else if (m === "st") st = a; else if (m === "hist") hist = a; else return false; return true; }
const X0 = 36, Y0 = 12;
function dimsT() { return [(W * 0.64 - X0) / 6, (H - Y0 - 2) / 6]; }
function draw() {
	const [w, h] = dimsT(); TN.forEach((t, i) => { col(st[0] === i ? "p" : "g"); text(t, X0 - 3, Y0 + i * h + h / 2 + 3, 8.5, 1); col(st[1] === i ? "o" : "g"); text(w > 32 ? t : t.slice(0, 2), X0 + (i + 0.5) * w, 9, 8.5, 0.5); });
	for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const v = pay[a * 6 + b], on = a === st[0] && b === st[1]; col("d"); rect(X0 + b * w + 0.5, Y0 + a * h + 0.5, w - 1, h - 1); if (v) { col(v > 0 ? "t" : "r", 0.2 + 0.23 * Math.abs(v)); rect(X0 + b * w + 0.5, Y0 + a * h + 0.5, w - 1, h - 1); } if (on) { col("w"); G.set_line_width(1.5); G.rectangle(X0 + b * w + 1, Y0 + a * h + 1, w - 2, h - 2); G.stroke(); } col("w", 0.8); text(v > 0 ? "+" + v : v, X0 + (b + 0.5) * w, Y0 + a * h + h / 2 + 3, 9, 0.5); }
	const x = W * 0.64 + 10, ww = W - x - 4, my = H * 0.5, m = Math.max(6, ...hist.map(Math.abs)); col("p"); text("A wins", x, 11); col("o"); text("B wins", x, H - 4); col("d"); line(x, my, x + ww, my, 1);
	const bw = ww / 16; hist.forEach((v, i) => { col(v >= 0 ? "p" : "o", 0.85); const hh = Math.abs(v) / m * (H / 2 - 20); rect(x + i * bw, v >= 0 ? my - hh : my, bw - 1, Math.max(1, hh)); }); col("w"); text(st[0] < 0 ? "-" : (st[2] > 0 ? "+" : "") + st[2], W - 4, 11, 11, 1);
}
let i0, y0, v0;
function press(x, y) { const [w, h] = dimsT(), b = Math.floor((x - X0) / w), a = Math.floor((y - Y0) / h); if (a < 0 || a > 5 || b < 0 || b > 5) return null; i0 = a * 6 + b; y0 = y; v0 = pay[i0]; return "c"; }
function move(x, y) { const v = lim(Math.round(v0 + (y0 - y) / 9), -3, 3); if (v !== pay[i0]) { pay[i0] = v; outlet(0, "do", "cell", i0, v); } }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
