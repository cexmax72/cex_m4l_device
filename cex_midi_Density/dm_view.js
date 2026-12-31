// dm_view.js - cex_midi_Density (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Sync":1,"Pitch":0,"Grid":0,"Mean":0.6,"Events":2,"Evolve":0.1,"Seed":1,"Cell":3,"Length":0.4,"Base":2,"Span":4,"Mix":0.2,"Velocity":95,"Vel_Rnd":0.5}, RANGE = {"Sync":[0,1,1,1],"Pitch":[0,2,1,1],"Grid":[0,1,1,1],"Mean":[0.1,2.5,1,0],"Events":[0.25,8,2,0],"Evolve":[0,1,1,0],"Seed":[0,999,1,1],"Cell":[0,5,1,1],"Length":[0.02,4,3,0],"Base":[0,6,1,1],"Span":[1,7,1,0],"Mix":[0,1,1,0],"Velocity":[1,127,1,1],"Vel_Rnd":[0,1,1,0]};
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
// the matrix: voices (high at the top) x cells of time. Marks = events wanted in the cell. Click or draw up/down to change
let mt = new Array(64).fill(0), cl = -1, hits = [];
function message(m, a) { if (m === "mt") mt = a; else if (m === "now") cl = a[0]; else if (m === "hits") hits = a; else return false; return true; }
function draw() {
	const w = W / 8, h = (H - 12) / 8, n = [0, 0, 0, 0, 0]; mt.forEach(v => n[v]++);
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
		const v = mt[y * 8 + x], on = x === cl; col("d", on ? 1.6 : 0.9); rect(x * w + 0.5, y * h + 0.5, w - 1, h - 1);
		if (v) { col(["g", "p", "p", "o", "r"][v], on ? 1 : 0.4 + 0.12 * v); for (let k = 0; k < v; k++) rect(x * w + 4 + k * (w - 8) / 4, y * h + 3, (w - 8) / 4 - 2, h - 6); }
		if (on && hits[7 - y] > 0) { col("w"); dot(x * w + w - 5, y * h + h / 2, 1.5 + Math.min(3, hits[7 - y] * 0.5)); }
	}
	col("g"); text("empty " + n[0] + "   single " + n[1] + "   double " + n[2] + "   triple " + n[3] + "   more " + n[4], 4, H - 2, 9);
}
let i0 = 0, y0 = 0, v0 = 0;
function press(x, y) { i0 = lim(Math.floor(y / (H - 12) * 8), 0, 7) * 8 + lim(Math.floor(x / W * 8), 0, 7); y0 = y; v0 = (mt[i0] + 1) % 5; return "c"; }
function move(x, y) { const v = Math.abs(y - y0) < 4 ? v0 : lim(Math.round(v0 + (y0 - y) / 8), 0, 4); if (v !== mt[i0]) { mt[i0] = v; outlet(0, "do", "cell", i0, v); } }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
