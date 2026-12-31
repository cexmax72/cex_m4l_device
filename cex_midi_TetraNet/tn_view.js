// tn_view.js - cex_midi_TetraNet (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Sync":1,"Lock":0,"Play":0,"Way":0,"Arp":0,"Open":1,"Restart":0,"Chord":3,"Step":2,"Colour":0.3,"New":0.8,"Rate":1,"Gate":0.95,"Strum":15,"Base":3,"Velocity":90,"Human":0.2}, RANGE = {"Sync":[0,1,1,1],"Lock":[0,1,1,1],"Play":[0,3,1,1],"Way":[0,3,1,1],"Arp":[0,3,1,1],"Open":[0,1,1,1],"Restart":[0,1,1,1],"Chord":[0,5,1,1],"Step":[1,2,1,1],"Colour":[0,1,1,0],"New":[0,1,1,0],"Rate":[0,2,1,1],"Gate":[0.05,1.2,1,0],"Strum":[0,200,2,0],"Base":[0,6,1,1],"Velocity":[1,127,1,1],"Human":[0,1,1,0]};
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
// the chord on the circle of the twelve notes (amber = the voice that has just moved), and every chord one step away: click one to go
const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]; let vo = [48, 55, 59, 64], mv = -1, nm = "", nb = [], hs = [];
function message(m, a) { if (m === "vo") { vo = a.slice(0, 4); mv = a[4]; } else if (m === "nm") nm = a.join(" "); else if (m === "nb") nb = a.map(s => String(s).split("|")); else if (m === "hist") hs = a; else return false; return true; }
function geo() { const n = lim(Math.floor((W - H * 0.98) / 62), 1, 4); return [H * 0.98, n, Math.ceil(Math.min(16, Math.max(8, nb.length)) / n)]; }
function draw() {
	const cx = H * 0.48, cy = H / 2 - 4, r = H / 2 - 18, A = p => (p % 12) / 12 * 2 * Math.PI - Math.PI / 2, X = (p, q) => cx + Math.cos(A(p)) * r * q, Y = (p, q) => cy + Math.sin(A(p)) * r * q;
	col("d"); ring(cx, cy, r, 1.5); const o = vo.map((p, i) => [p % 12, i]).sort((a, b) => a[0] - b[0]);
	col("p", 0.25); o.forEach((q, i) => (i ? G.line_to(X(q[0], 1), Y(q[0], 1)) : G.move_to(X(q[0], 1), Y(q[0], 1)))); G.close_path(); G.fill(); col("p"); G.set_line_width(1.5); o.forEach((q, i) => (i ? G.line_to(X(q[0], 1), Y(q[0], 1)) : G.move_to(X(q[0], 1), Y(q[0], 1)))); G.close_path(); G.stroke();
	for (let p = 0; p < 12; p++) { const q = o.find(z => z[0] === p); col(q ? (q[1] === mv ? "o" : "p") : "d", 1); dot(X(p, 1), Y(p, 1), q ? 5 : 2.5); col(q ? "w" : "g", q ? 1 : 0.7); text(NN[p], X(p, 1.2), Y(p, 1.2) + 3, 9, 0.5); }
	col("w"); text(nm, cx, cy + 4, 12, 0.5);
	const [x0, nc, nr] = geo(), w = (W - x0 - 2) / nc, h = (H - 16) / nr; nb.forEach((n, i) => { const x = x0 + (i % nc) * w, y = Math.floor(i / nc) * h; col("d"); rect(x + 1, y + 1, w - 2, h - 2); col(["t", "b", "p", "o", "r"][Math.min(4, +n[3])]); rect(x + 1, y + 1, 3, h - 2); col("w"); text(n[0].replace("_", " "), x + 8, y + h / 2 + (h > 24 ? 1 : 3), 9.5); if (h > 24) col("g"), text("voice " + (+n[1] + 1) + (n[2] > 0 ? " +" : " ") + n[2], x + 8, y + h / 2 + 11, 8); });
	col("g"); text(hs.map(s => String(s).replace("_", " ")).join("  >  "), W - 2, H - 3, 8.5, 1);
}
function press(x, y) { const [x0, nc, nr] = geo(); if (x < x0) return null; const i = Math.floor((x - x0) / ((W - x0 - 2) / nc)) + nc * Math.floor(y / ((H - 16) / nr)); if (i < nb.length) outlet(0, "do", "go", i); return null; }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
