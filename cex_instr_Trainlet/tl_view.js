// tl_view.js - cex_instr_Trainlet (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Shape":0,"Sync":0,"Rate":14,"Div":3,"Duration":80,"Jitter":0.3,"Harmonics":16,"Low":1,"Chroma":0.85,"E_Chroma":0.1,"Scatter":0.3,"Link":0,"Link_Pan":0.5,"Width":0.6,"E_Decay":700,"E_Rate":0,"Attack":5,"Decay":900,"Sustain":0.8,"Release":700,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6}, RANGE = {"Shape":[0,2,1,1],"Sync":[0,1,1,1],"Rate":[0.1,200,4,0],"Div":[0,9,1,1],"Duration":[4,2000,3,0],"Jitter":[0,1,1,0],"Harmonics":[1,64,2,1],"Low":[1,16,1,1],"Chroma":[0,1.5,1,0],"E_Chroma":[-1,1,1,0],"Scatter":[0,1,1,0],"Link":[-1,1,1,0],"Link_Pan":[0,1,1,0],"Width":[0,1,1,0],"E_Decay":[10,20000,3,0],"E_Rate":[-1,1,1,0],"Attack":[1,10000,4,0],"Decay":[5,20000,3,0],"Sustain":[0,1,1,0],"Release":[5,20000,3,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]};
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
// one trainlet: the impulses inside its envelope, and its harmonics. Drag on the harmonics: Harmonics (across) and Chroma (up)
function keyLive(a) { return Math.round(a[0] * 2) + "," + Math.round(a[2] * 20); }
function draw() {
	const c0 = lim(P.Chroma + P.E_Chroma * (live[1] > 0.001 ? live[2] : 0), 0, 1.6), c = Math.abs(c0 - 1) < 0.02 ? 0.98 : c0, n = Math.round(P.Harmonics), l = Math.round(P.Low), hh = H * 0.46, cy = hh / 2 + 2, v = [];
	let top = 0.001;
	const cyc = 8, N = Math.round(W * 1.5);
	for (let i = 0; i <= N; i++) {
		const t = i / N; let y = 0, a = 1;
		for (let k = 0; k < Math.min(n, 40); k++) { y += a * Math.cos(2 * Math.PI * (l + k) * t * cyc); a *= c; }
		y *= P.Shape === 0 ? Math.exp(-4 * t) : P.Shape === 1 ? Math.pow(Math.sin(Math.PI * t), 2) : Math.exp(4 * t - 4);
		v.push(y); top = Math.max(top, Math.abs(y));
	}
	col("t"); curve(N, u => [u * W, cy - v[Math.round(u * N)] / top * (hh / 2 - 3)], 1.1);
	const m = 32, bw = W / m, y0 = H - 12;
	let mx = 0; for (let k = 0; k < n; k++) mx = Math.max(mx, Math.pow(c, k));
	for (let k = 1; k <= m; k++) {
		const on = k >= l && k < l + n, a = on ? Math.pow(c, k - l) / mx : 0, h = Math.max(1, Math.pow(a, 0.5) * (y0 - hh - 10));
		col(on ? "p" : "d"); rect((k - 1) * bw + 1, y0 - h, bw - 2, h);
	}
	col("g"); text("harmonics " + l + "-" + (l + n - 1), 4, H - 2); text("chroma " + c0.toFixed(2), W - 4, H - 2, 9.5, 1);
}
function press() { return "xy"; }
function move(x, y) { send("Harmonics", x / W); send("Chroma", 1 - y / H); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
