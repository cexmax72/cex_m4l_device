// rw_view.js - cex_midi_Row (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Sync":1,"Learn":0,"Order":1,"Kind":0,"Rhythm":1,"Unit":3,"Gate":0.8,"Rests":0,"Chord":1,"Strum":0,"Base":3,"Octaves":2,"Register":1,"Velocity":100,"Dynamics":0.5}, RANGE = {"Sync":[0,1,1,1],"Learn":[0,1,1,1],"Order":[0,4,1,1],"Kind":[0,2,1,1],"Rhythm":[0,3,1,1],"Unit":[0,5,1,1],"Gate":[0.05,2,1,0],"Rests":[0,1,1,0],"Chord":[1,6,1,1],"Strum":[0,200,3,0],"Base":[0,6,1,1],"Octaves":[1,5,1,1],"Register":[0,1,1,1],"Velocity":[1,127,1,1],"Dynamics":[0,1,1,0]};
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
// the 12 x 12 square of the row: rows left to right = P, right to left = R, columns down = I, up = RI. Click a border to choose the
// next form, click inside for the P of that line. The form that plays is lit
const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]; let row = [0, 11, 3, 4, 8, 7, 9, 5, 6, 1, 2, 10], fm = [0, 0], at = [-1, 0], ln = -1;
function message(m, a) { if (m === "row") row = a; else if (m === "form") fm = a; else if (m === "at") at = a; else if (m === "learn") ln = a[0]; else return false; return true; }
const md = (a, n) => ((a % n) + n) % n;
function geo() { return [16, 11, (W - 34) / 12, (H - 22) / 12]; }
function draw() {
	const [x0, y0, w, h] = geo(), f = fm[0], t = fm[1], iv = row.map(v => md(v - row[0], 12));
	// line j is the P that starts from the inversion of the j-th note
	const line0 = iv.map(v => md(-v, 12)), li = line0.indexOf(md(t, 12)), co = iv.indexOf(md(t, 12));
	for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
		const p = md(iv[i] + line0[j], 12), inP = f % 2 === 0 && j === li, inI = f % 2 === 1 && i === co, k = f === 0 ? i : f === 2 ? 11 - i : f === 1 ? j : 11 - j, now = (inP || inI) && at[0] >= 0 && k >= at[0] && k < at[0] + at[1];
		col(now ? "o" : inP || inI ? "p" : "d", now ? 1 : inP || inI ? 0.75 : 0.35 + p * 0.05); rect(x0 + i * w + 0.5, y0 + j * h + 0.5, w - 1, h - 1); col("w", inP || inI ? 1 : 0.55); text(NN[p], x0 + (i + 0.5) * w, y0 + j * h + h / 2 + 3, Math.min(9, h), 0.5);
	}
	const m = (s, x, y, on) => { col(on ? "o" : "g"); text(s, x, y, 9, 0.5); }; m("P", 7, H / 2, f === 0); m("R", W - 8, H / 2, f === 2); m("I", W / 2, 8, f === 1); m("RI", W / 2, H - 2, f === 3);
	if (ln >= 0) { col("o"); text("play 12 notes: " + ln, W - 20, H - 2, 9, 1); }
}
function press(x, y) {
	const [x0, y0, w, h] = geo(), iv = row.map(v => md(v - row[0], 12)), i = lim(Math.floor((x - x0) / w), 0, 11), j = lim(Math.floor((y - y0) / h), 0, 11);
	const f = y < y0 ? 1 : y > y0 + 12 * h ? 3 : x > x0 + 12 * w ? 2 : 0; outlet(0, "do", "form", f, f % 2 ? iv[i] : md(-iv[j], 12)); return null;
}

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
