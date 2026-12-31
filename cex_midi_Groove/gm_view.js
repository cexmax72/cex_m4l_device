// gm_view.js - cex_midi_Groove (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Shape":1,"Learn":0,"Sync":1,"Lanes":1,"Listen":0,"Target":0.5,"Reach":0.5,"Seed":1,"Vary":0,"Rate":2,"Swing":0.5,"Accent":0.5,"Human":0.1,"Velocity":100,"Note_1":36,"Note_2":38,"Note_3":42,"Note_4":46}, RANGE = {"Shape":[0,1,1,1],"Learn":[0,1,1,1],"Sync":[0,1,1,1],"Lanes":[0,3,1,1],"Listen":[0,2,1,1],"Target":[0,1,1,0],"Reach":[0,1,1,0],"Seed":[0,999,1,1],"Vary":[0,4,1,1],"Rate":[0,4,1,1],"Swing":[0.5,0.75,1,0],"Accent":[0,1,1,0],"Human":[0,1,1,0],"Velocity":[1,127,1,1],"Note_1":[0,127,1,1],"Note_2":[0,127,1,1],"Note_3":[0,127,1,1],"Note_4":[0,127,1,1]};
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
// four lanes of 16 steps: full = what plays, outline = the rhythm you gave; below the level of syncopation and the target
let pat = new Array(8).fill(0), met = [0, 0], pos = -1; const LC = ["t", "p", "b", "o"];
function message(m, a) { if (m === "pat") pat = a; else if (m === "meter") met = a; else if (m === "pos") pos = a[0]; else return false; return true; }
const gy = () => H - 34;
function draw() {
	const w = W / 16, h = gy() / 4;
	for (let l = 0; l < 4; l++) for (let i = 0; i < 16; i++) {
		const a = (pat[l] >> i) & 1, b = (pat[l + 4] >> i) & 1; col("d", i % 4 ? 0.7 : 1.3); rect(i * w + 1, l * h + 1, w - 2, h - 2);
		if (b) { col(a ? LC[l] : "w", i === pos ? 1 : 0.8); rect(i * w + 2.5, l * h + 2.5, w - 5, h - 5); }
		if (a && !b) { col(LC[l], 0.8); G.set_line_width(1); G.rectangle(i * w + 3, l * h + 3, w - 6, h - 6); G.stroke(); }
	}
	if (pos >= 0) { col("w", 0.18); rect(pos * w, 0, w, gy()); }
	const y = gy() + 6, x0 = 4, bw = W - 8; col("d"); rect(x0, y, bw, 9); col("g"); rect(x0, y, bw * met[0], 3); col("t"); rect(x0, y + 3, bw * met[1], 6);
	if (P.Shape) { col("o"); rect(x0 + bw * P.Target - 1, y - 3, 3, 15); }
	col("g"); text("given " + Math.round(met[0] * 100), 4, H - 3); col("t"); text("now " + Math.round(met[1] * 100), W / 2, H - 3, 9.5, 0.5); col("o"); text("target " + Math.round(P.Target * 100), W - 4, H - 3, 9.5, 1);
}
function press(x, y) { if (y > gy()) return "t"; outlet(0, "do", "cell", lim(Math.floor(y / gy() * 4), 0, 3), lim(Math.floor(x / W * 16), 0, 15)); return null; }
function move(x) { send("Target", (x - 4) / (W - 8)); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
