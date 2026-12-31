// ms_view.js - cex_instr_MeshDrum (generated: common part in kit/templates/view.js, drawing in other/view.js of the device)
// Inlet 0: <parameter> v | live <values from gen~> | buf <name> | <messages of the script of the device>
// Outlet 0: <parameter> v (to the controls) | do <...> (to the script of the device)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const P = {"Shape":1,"Position_X":0.35,"Position_Y":0.4,"Hard":0.5,"Random":0.1,"Decay":900,"Damp":0.3,"Tension":0.3,"Choke":0,"Skin":0.25,"Skin_Dec":60,"Skin_Tone":0.5,"Wires":0,"Width":0.6,"Drive":0,"Coarse":0,"Fine":0,"Level":-6}, RANGE = {"Shape":[0,2,1,1],"Position_X":[0,1,1,0],"Position_Y":[0,1,1,0],"Hard":[0,1,1,0],"Random":[0,1,1,0],"Decay":[30,12000,3,0],"Damp":[0,1,1,0],"Tension":[0,1,1,0],"Choke":[0,1,1,1],"Skin":[0,1,1,0],"Skin_Dec":[3,1000,3,0],"Skin_Tone":[0,1,1,0],"Wires":[0,1,1,0],"Width":[0,1,1,0],"Drive":[0,1,1,0],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Level":[-60,6,1,0]};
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
// the skin seen from above in perspective: a click moves the place of the hit; the ring grows with the sound
function keyLive(a) { return a.map(v => Math.round(v * 60)).join(); }
function at(u, v, z) { const s = 0.72 + 0.28 * v; return [W / 2 + (u - 0.5) * W * 0.9 * s, H * 0.16 + v * H * 0.7 - (z || 0)]; }
function draw() {
	const n = 14, amp = (live[0] || 0), hx = live[0] > 0.002 ? live[1] : P.Position_X, hy = live[0] > 0.002 ? live[2] : P.Position_Y, F = P.Shape;
	const inside = (u, v) => (F === 1 ? Math.hypot(u - 0.5, v - 0.5) <= 0.505 : F === 2 ? Math.abs(v - 0.5) <= 0.29 : true);
	const z = (u, v) => { if (!inside(u, v)) return 0; const e = F === 1 ? Math.max(0, 1 - 4 * ((u - 0.5) ** 2 + (v - 0.5) ** 2)) : Math.sin(Math.PI * u) * (F === 2 ? Math.cos((v - 0.5) * Math.PI / 0.6) : Math.sin(Math.PI * v));
		const yy = F === 2 ? 0.21 + 0.58 * hy : hy, r = Math.hypot(u - hx, v - yy); return e * amp * 26 * Math.cos(r * 14) * Math.exp(-r * 1.6); };
	for (let i = 0; i <= n; i++) for (const w of [0, 1]) {
		let open = false; col("b", 0.35 + 0.45 * i / n); G.set_line_width(1);
		for (let j = 0; j <= n * 2; j++) { const u = w ? i / n : j / n / 2, v = w ? j / n / 2 : i / n; if (!inside(u, v)) { open = false; continue; } const p = at(u, v, z(u, v)); if (open) G.line_to(p[0], p[1]); else G.move_to(p[0], p[1]); open = true; }
		G.stroke();
	}
	const v = F === 2 ? 0.21 + 0.58 * P.Position_Y : P.Position_Y, q = at(P.Position_X, v, 0); col("o"); dot(q[0], q[1], 4.5); col("o", 0.6); ring(q[0], q[1], 7 + 10 * (1 - P.Hard), 1.2);
	col("g"); text(["square", "round", "long"][F] + " skin", 4, H - 4); text("click = place of the hit", W - 4, H - 4, 9.5, 1);
}
function press() { return "hit"; }
function move(x, y) { const v = lim((y - H * 0.16) / (H * 0.7), 0, 1), s = 0.72 + 0.28 * v; send("Position_X", 0.5 + (x - W / 2) / (W * 0.9 * s)); send("Position_Y", P.Shape === 2 ? (v - 0.21) / 0.58 : v); }

// what the device does not define
if (typeof keyLive === "undefined") var keyLive = a => a.map(v => Math.round(v * 50) / 50).join();
if (typeof message === "undefined") var message = () => false;
if (typeof press === "undefined") var press = () => null;
if (typeof move === "undefined") var move = () => {};
if (typeof release === "undefined") var release = () => {};
