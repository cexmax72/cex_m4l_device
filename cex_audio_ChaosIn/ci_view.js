// ci_view.js - cex_audio_ChaosIn (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Mode":2,"Push_To":0,"Speed":3,"Push":0.3,"Follow":0,"Rho":28,"Sigma":10,"Beta":2.667,"Depth":0.6,"Smooth":0.1,"Freq":900,"Reso":0.4,"Time":80,"Feedback":0.2,"Width":0.7,"Mix":0.7,"Level":-6}, RANGE = {"Mode":[0,3,1,1],"Push_To":[0,2,1,1],"Speed":[0.05,2000,4,0],"Push":[0,1,1,0],"Follow":[-1,1,1,0],"Rho":[5,90,1,0],"Sigma":[1,30,1,0],"Beta":[0.3,8,1,0],"Depth":[0,1,1,0],"Smooth":[0,1,1,0],"Freq":[40,12000,4,0],"Reso":[0,1,1,0],"Time":[1,1500,3,0],"Feedback":[0,0.98,1,0],"Width":[0,1,1,0],"Mix":[0,1,1,0],"Level":[-60,6,1,0]};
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
// the attractor: grey = its shape with these values, violet = where the sound has just taken it. Drag: Speed (across), Push (up)
let tr = [], orb = null, key0 = "";
function keyLive(a) { tr.push([a[0], a[1]]); if (tr.length > 40) tr.shift(); return a[2] > 0.0005 || P.Speed < 30 ? Math.round(a[0] * 2) + "," + Math.round(a[1] * 2) : "x"; }
function draw() {
	const k = [P.Rho, P.Sigma, P.Beta].map(v => v.toFixed(1)).join(); if (k !== key0) { key0 = k; orb = []; let x = 1, y = 1.2, z = 20; for (let i = 0; i < 4000; i++) { const d = 0.004, a = P.Sigma * (y - x), b = x * (P.Rho - z) - y, c = x * y - P.Beta * z; x = lim(x + a * d, -100, 100); y = lim(y + b * d, -150, 150); z = lim(z + c * d, -50, 250); if (Math.abs(x) + Math.abs(y) < 1e-3) x = 0.1; if (i > 300) orb.push([x, z]); } }
	const s = Math.sqrt(Math.max(4, P.Rho)), X = x => W / 2 + lim(x / s / 4.2, -0.5, 0.5) * W, Y = z => H - 6 - lim(z / P.Rho / 1.9, 0, 1) * (H - 12);
	col("g", 0.28); curve(orb.length - 1, u => { const p = orb[Math.round(u * (orb.length - 1))]; return [X(p[0]), Y(p[1])]; }, 0.7);
	if (P.Speed < 25) { col("p"); if (tr.length > 1) curve(tr.length - 1, u => { const p = tr[Math.round(u * (tr.length - 1))]; return [X(p[0]), Y(p[1])]; }, 1.2); }
	else { col("p", 0.8); tr.forEach(p => dot(X(p[0]), Y(p[1]), 1.6)); }
	const e = tr[tr.length - 1]; if (e) { col("o"); dot(X(e[0]), Y(e[1]), 3.5); }
	col("g"); text(["ring", "voice", "filter", "delay"][P.Mode], 4, 11);
}
function press() { return "xy"; }
function move(x, y) { send("Speed", x / W); send("Push", 1 - y / H); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
