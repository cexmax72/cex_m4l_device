// tw_view.js - cex_midi_Windows (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Sync":1,"Notes":0,"Cycle":40,"Voices":5,"Window":0.25,"Hold":0.3,"Rests":0.1,"Change":0.5,"Seed":2,"Base":3,"Span":2.5,"Velocity":80,"Vel_Rnd":0.4}, RANGE = {"Sync":[0,1,1,1],"Notes":[0,3,1,1],"Cycle":[4,600,3,0],"Voices":[1,8,1,1],"Window":[0,1,1,0],"Hold":[0.02,0.95,1,0],"Rests":[0,1,1,0],"Change":[0,1,1,0],"Seed":[0,999,1,1],"Base":[0,6,1,1],"Span":[0.5,6,1,0],"Velocity":[1,127,1,1],"Vel_Rnd":[0,1,1,0]};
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
// a cycle in seconds, one line per voice: light = where the note may start, dark = where it may end, bar = the note of this cycle.
// Drag a line to move its window
let ws = [], now = -1, cy = 0; const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function message(m, a) { if (m === "wins") ws = a; else if (m === "now") { now = a[0]; cy = a[1]; } else return false; return true; }
function seg(a, b, y, h) { for (const k of [-1, 0, 1, 2]) { const x = Math.max(0, a - k), z = Math.min(1, b - k); if (z > x) rect(26 + x * (W - 28), y, Math.max(1.5, (z - x) * (W - 28)), h); } }
function draw() {
	const n = ws.length / 8, h = (H - 14) / Math.max(1, n);
	for (let i = 0; i < n; i++) { const q = ws.slice(i * 8, i * 8 + 8), y = i * h + 1, on = q[6] >= 0; col("d", 0.7); rect(26, y, W - 28, h - 2); col("p", on ? 0.38 : 0.15); seg(q[0], q[1], y, h - 2); col("b", on ? 0.25 : 0.1); seg(q[2], q[3], y, h - 2); if (on) { col(q[7] ? "t" : "o", 0.9); seg(q[4], q[5], y + h / 2 - 2.5, 4); } col(q[7] ? "t" : "g"); text(on ? NN[q[6] % 12] + (Math.floor(q[6] / 12) - 2) : "-", 2, y + h / 2 + 2.5, 9); }
	if (now >= 0) { col("w", 0.8); line(26 + now * (W - 28), 0, 26 + now * (W - 28), H - 13, 1.2); }
	col("g"); for (let i = 0; i <= 4; i++) text(Math.round(P.Cycle * i / 4) + "s", 26 + i / 4 * (W - 28), H - 3, 9, i === 4 ? 1 : i ? 0.5 : 0); 
}
function press(x, y) { const n = ws.length / 8, i = Math.floor(y / ((H - 14) / Math.max(1, n))); return i < n ? i : null; }
function move(x, y, i) { outlet(0, "do", "place", i, lim((x - 26) / (W - 28), 0, 0.999)); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
