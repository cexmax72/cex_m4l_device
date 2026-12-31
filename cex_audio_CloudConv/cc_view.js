// cc_view.js - cex_audio_CloudConv (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Envelope":1,"Size":1500,"Grains":32,"Pre_Delay":0,"Evolve":0.2,"Grain":50,"Centre":900,"Spread":3,"Harmonic":0,"Feedback":0,"Dark":0,"Freeze":0,"Width":0.9,"Mix":0.4,"Level":-6}, RANGE = {"Envelope":[0,3,1,1],"Size":[20,9000,3,0],"Grains":[2,64,1.5,1],"Pre_Delay":[0,1000,3,0],"Evolve":[0,1,1,0],"Grain":[2,1500,3,0],"Centre":[60,8000,4,0],"Spread":[0,8,1,0],"Harmonic":[0,1,1,1],"Feedback":[0,1,1,0],"Dark":[0,1,1,0],"Freeze":[0,1,1,1],"Width":[0,1,1,0],"Mix":[0,1,1,0],"Level":[-60,6,1,0]};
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
// the cloud that the sound goes through: across = delay, up = pitch, every mark a grain. Drag: Size (across) and Centre (up)
let env = 0;
function keyLive(a) { env = Math.max(lim(a[0], 0, 1), env * 0.85); return env > 0.004 ? Math.round(env * 30) + "," + (P.Evolve > 0.01 ? Math.floor(++tk * P.Evolve / 4) : 0) : "off"; }
let tk = 0;
function draw() {
	const lo = Math.log2(40), hi = Math.log2(14000), Y = f => H - 14 - (Math.log2(f) - lo) / (hi - lo) * (H - 22), T = 10, X = t => Math.pow(t / T, 0.5) * W, n = Math.round(P.Grains), pr = P.Pre_Delay / 1000, sz = P.Size / 1000, sh = P.Evolve > 0.01 ? Math.floor(tk * P.Evolve / 4) : 0;
	col("d"); [0.1, 0.5, 1, 2, 5].forEach(t => line(X(t), 0, X(t), H - 12, 1)); col("g"); [0.1, 0.5, 1, 2, 5].forEach(t => text(t + "s", X(t), H - 3, 8.5, 0.5));
	for (let i = 0; i < n; i++) {
		const k = i * 7 + (((i + sh) % n) < n / 6 ? sh : 0), u = (i + 0.2 + 0.6 * hash(k)) / n, w = [1, Math.exp(-3.5 * u), Math.exp(-3.5 * (1 - u)), Math.sin(Math.PI * u)][P.Envelope]; let f = P.Centre * Math.pow(2, P.Spread * (hash(k + 3) - 0.5));
		if (P.Harmonic) f = P.Centre * Math.max(1, Math.round(f / P.Centre)) * (hash(k + 5) > 0.65 ? 0.5 : 1);
		const x = X(pr + u * sz), l = Math.max(3, X(pr + u * sz + P.Grain / 1000) - x); col(i % 2 ? "t" : "b", (0.2 + 0.7 * w) * (0.6 + 0.4 * env)); rect(x, Y(f) - 1.5, l, 3);
	}
}
function press() { return "xy"; }
function move(x, y) { const t = 10 * Math.pow(lim(x / W, 0, 1), 2), r = RANGE.Size; outlet(0, "Size", lim(t * 1000 - P.Pre_Delay, r[0], r[1])); const lo = Math.log2(40), hi = Math.log2(14000), q = RANGE.Centre; outlet(0, "Centre", lim(Math.pow(2, lo + (H - 14 - y) / (H - 22) * (hi - lo)), q[0], q[1])); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
