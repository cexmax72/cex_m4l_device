// ss_view.js - cex_audio_StableTrans (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Stable":0,"Stable_On":1,"Transient":0,"Transient_On":1,"Time":120,"Bands":12,"Sharp":2,"Balance":0,"Swell":0,"Tail":0,"Mix":1,"Level":-6}, RANGE = {"Stable":[-70,12,0.6,0],"Stable_On":[0,1,1,1],"Transient":[-70,12,0.6,0],"Transient_On":[0,1,1,1],"Time":[20,1000,3,0],"Bands":[2,80,2,1],"Sharp":[0.5,6,1.5,0],"Balance":[-1,1,1,0],"Swell":[0,3000,3,0],"Tail":[0,3000,3,0],"Mix":[0,1,1,0],"Level":[-60,6,1,0]};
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
// every band in two colours: green = stable part, amber = part that changes. Drag on the left: Stable, on the right: Transient
let S = [], sm = new Array(64).fill(-100), ks = new Array(64).fill(0.5);
function keyLive() {
	if (!data) return ""; S = data.peek(1, 0, 128); let q = "";
	for (let i = 1; i < 64; i++) for (const o of [0, 64]) if (S[i + o] === 0) S[i + o] = S[i - 1 + o];
	for (let i = 0; i < 64; i++) { sm[i] = Math.max(S[i], sm[i] - 2.5); ks[i] += (S[i + 64] - ks[i]) * 0.4; if (i % 3 === 0) q += Math.round(lim(sm[i], -100, 0) / 2) + "," + (sm[i] > -89 ? Math.round(ks[i] * 12) : 0) + ";"; }
	return q;
}
function draw() {
	const w = W / 64, base = H - 14, hs = P.Stable_On ? 1 : 0.25, ht = P.Transient_On ? 1 : 0.25;
	for (let i = 0; i < 64; i++) { const h = lim((sm[i] + 90) / 90, 0, 1) * (H - 20); if (h < 1) continue; col("t", 0.85 * hs); rect(i * w, base - h * ks[i], w - 1, h * ks[i]); col("o", 0.9 * ht); rect(i * w, base - h, w - 1, h * (1 - ks[i])); }
	col("t"); text("Stable " + P.Stable.toFixed(1) + " dB", 4, H - 3); col("o"); text("Transient " + P.Transient.toFixed(1) + " dB", W - 4, H - 3, 9.5, 1);
}
let y0, a0;
function press(x, y) { const k = x < W / 2 ? "Stable" : "Transient"; y0 = y; a0 = norm(k); return k; }
function move(x, y, k) { send(k, a0 + (y0 - y) / H); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
