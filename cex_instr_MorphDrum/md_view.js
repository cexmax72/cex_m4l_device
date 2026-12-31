// md_view.js - cex_instr_MorphDrum: the drawn parts of the device ([v8ui]), one object per mode:
// grid (all the voices and steps) | lane (values of the steps of the voice) | morph (the way from A to B) | faders |
// burst (pads to hold, -1 = the selected voice only) | snaps | bars | info | legend
// The views read patterns and playhead from the buffers and only send edits to md_engine.js.
// Violet = from A, green = from B, pink = changed by Mutate.

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

// <MODEL>
// ---------- the same choices as sequencer.genexpr: what a step really plays (written from templates/model.js) ----------
const NT = 8, NS = 64, NF = 16, HALF = NT * NS * NF;
const NAMES = ["Kick", "Snare", "Tom", "Metal", "Noise", "Click", "Zap", "Bass"];
const MEV = 8;                                         // cycles before a step draws its mutation again
function hsh(a, b, c, d) { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719 + d * 4.581) * 43758.5453; return x - Math.floor(x); }
// additive meter: groups of steps, from step 1 of the song (the same numbers as in sequencer.genexpr)
const GROUPS = [[], [3, 2, 2], [2, 2, 3], [3, 2], [2, 3], [3, 3, 2], [3, 2, 3], [4, 3], [4, 4, 3], [3, 3, 3, 2]];
function accent(k, g) {
	const l = GROUPS[g] || [], sum = l.reduce((a, b) => a + b, 0);
	if (!sum) return 1;
	let p = ((k % sum) + sum) % sum;
	if (!p) return 1.25;
	for (const n of l) { if (!p) return 1.05; p -= n; if (p < 0) break; }
	return 0.55;
}
// D = the two patterns as in the buffer; q = { mu, mut, seed, len: steps of the cycle, grp: index in GROUPS }; null = silent step
// src: 0 from A, 1 from B, 2 mutated | v: vel prob ratchet pitch decay fm noise cutoff gate
function stepAt(D, t, i, cyc, q) {
	const a = (t * NS + i) * NF, b = a + HALF, oa = D[a] > 0.5, ob = D[b] > 0.5;
	const inB = q.mu > 0.001 + 0.998 * hsh(t + 1, i, 1, q.seed);
	let w = inB ? 1 : 0, on = inB ? ob : oa, src = w, bend = false, vel, prob, rat;
	if (oa && ob) w = q.mu;
	const mix = f => D[a + f] + (D[b + f] - D[a + f]) * w;
	vel = mix(1); prob = mix(2); rat = Math.floor(mix(3) + 0.5);
	const ep = Math.floor(cyc / MEV + hsh(t + 1, i, 2, q.seed)), hm = hsh(t + 1, i, 4 + 16 * ep, q.seed), hk = hsh(t + 1, i, 5 + 16 * ep, q.seed);
	if (on) {
		if (hm < q.mut * 0.6) {
			src = 2;
			if (hk < 0.3) on = false; else if (hk < 0.5) rat = 2 + Math.floor((hk - 0.3) * 14.99); else bend = true;
		}
	} else if (hm < q.mut * 0.12) { on = true; src = 2; vel = 0.35 + 0.35 * hk; prob = 1; rat = 1; bend = true; w = 0; }
	if (!on) return null;
	if (q.grp) vel *= accent(cyc * q.len + i, q.grp);
	const v = [vel, prob, Math.max(1, Math.min(8, rat))];
	for (let j = 0; j < 6; j++) v.push(mix(4 + j) + (bend ? (hsh(t + 1, i, 7 + j + 16 * ep, q.seed) * 2 - 1) * (j ? 0.25 + 0.35 * q.mut : 3 + 9 * q.mut) : 0));
	return { src: src, v: v };
}
function plays(s, t, i, cyc, q) { return s && (s.v[1] >= 0.995 || hsh(t + 1, i, 6 + 16 * cyc, q.seed) < s.v[1]); }
function late(t, i, cyc, slack, seed) { return slack > 0 ? (hsh(t + 1, i, 3 + 16 * cyc, seed) * 2 - 1) * 0.45 * slack : 0; }
// ---------- end of the model ----------
// </MODEL>

const COL = [[0.66, 0.61, 0.91], [0.18, 0.71, 0.55], [0.9, 0.54, 0.66]], AMBER = [0.94, 0.66, 0.12], LEFT = 59;
const LANES = ["Vel", "Pitch", "Decay", "FM", "Noise", "Cut", "Gate", "Rat", "Prob"], FIELD = [1, 4, 5, 6, 7, 8, 9, 3, 2];
const RANGE = [[0, 1], [-24, 24], [-1, 1], [-1, 1], [-1, 1], [-1, 1], [-1, 1], [1, 8], [0, 1]], HOME = [0.8, 0, 0, 0, 0, 0, 0, 1, 1];
const BARS = [1, 2, 4, 8, 16, 32, 64], FADERS = ["Mutate", "Slack", "Gate", "Room"];
let md = "", side = -1, layoutNow = 0, bd = null, bs = null, D = null, st = new Array(16).fill(0), sel = 0, lane = 0, last = "", hover = null, held = -1, note = "";
let mute = new Array(NT).fill(0), burst = new Array(NT).fill(0), snaps = new Array(16).fill(0), cur = -1, arm = 0;
const C = { Morph: 0, Mutate: 0, Slack: 0, Gate: 100, Room: 30, Bars: 4, Steps: 48, Seed: 1, Edit: 0, Accel: 1, Groups: 0 };
const quiet = new Task(() => { note = ""; mgraphics.redraw(); });

function bufs(a, b, c) { bd = new Buffer(a); bs = new Buffer(c); read(); }
function view(m, s) { md = m; side = s; }              // s = layout where it is visible (-1 always)
function read() { if (bd && (md === "grid" || md === "lane")) D = Float32Array.from([].concat(bd.peek(1, 0, 2 * HALF))); }
function anything() {
	const a = arrayfromargs(arguments), v = a[0];
	switch (messagename) {
		case "sel": sel = v; break;
		case "lane": lane = v; hover = null; break;
		case "layout": layoutNow = v; break;
		case "dirty": case "rebind": read(); break;
		case "ctl": if (!(v in C)) return; C[v] = a[1]; break;
		case "mutes": mute = a; break;
		case "burst": burst[v] = a[1]; break;
		case "arm": arm = v; break;
		case "snaps": cur = v; snaps = a.slice(1); break;
		case "say": if (md !== "info" && md !== "legend") return; note = a.join(" "); quiet.cancel(); quiet.schedule(2500); break;
		default: return;
	}
	if (side < 0 || side === layoutNow) mgraphics.redraw();
}
const timer = new Task(() => {
	if (!bs || (side >= 0 && side !== layoutNow) || !/grid|lane|morph|info|legend/.test(md)) return;
	st = [].concat(bs.peek(1, 0, 16));
	const k = st.slice(0, 8).join(" ");
	if (k !== last) { last = k; mgraphics.redraw(); }
});
timer.interval = 40;
timer.repeat();
function notifydeleted() { timer.cancel(); quiet.cancel(); }

// ---------- drawing ----------
function grey(g) { mgraphics.set_source_rgba(g, g, g, 1); }
function rgb(c, a) { mgraphics.set_source_rgba(c[0], c[1], c[2], a === undefined ? 1 : a); }
function block(x, y, w, h) { mgraphics.rectangle(x, y, w, h); mgraphics.fill(); }
function text(s, x, y, size, g, al) {                  // al: 0 left, 1 middle, 2 right
	mgraphics.select_font_face("Arial"); mgraphics.set_font_size(size);
	if (typeof g === "number") grey(g); else rgb(g);
	const w = al ? mgraphics.text_measure(s)[0] : 0; mgraphics.move_to(x - w * al / 2, y); mgraphics.show_text(s);
}
function pad(x, y, w, h, s, on, bright) { if (on) rgb(AMBER); else grey(0.27); block(x, y, w, h); text(s, x + w / 2, y + h / 2 + 3.5, 9, on ? 0.08 : bright ? 0.85 : 0.5, 1); }
function live() { return side === 1 || C.Edit === 2; }
function step(t, i) {                                  // what is shown: the edited pattern, or what plays
	if (live()) return stepAt(D, t, i, st[3] > 0.5 ? st[1] : 0, { mu: st[3] > 0.5 ? st[6] : C.Morph / 100, mut: C.Mutate / 100, seed: C.Seed, len: C.Steps, grp: C.Groups });
	const b = C.Edit * HALF + (t * NS + i) * NF;
	return D[b] > 0.5 ? { src: C.Edit, v: [D[b + 1], D[b + 2], D[b + 3], D[b + 4], D[b + 5], D[b + 6], D[b + 7], D[b + 8], D[b + 9]] } : null;
}
const VIDX = [0, 3, 4, 5, 6, 7, 8, 2, 1];              // lane -> place in v
function paint() {
	const [W, H] = mgraphics.size, n = C.Steps;
	if (md === "grid" || md === "lane") { if (!D) return; if (md === "grid") paintGrid(W, H, n); else paintLane(W, H, n); }
	else if (md === "morph") paintMorph(W, H);
	else if (md === "faders") paintFaders(W, H);
	else if (md === "burst") {
		if (side === 0) pad(0, 0, W, H, "Burst", burst[sel], 1);
		else NAMES.forEach((s, t) => pad((t % 4) * W / 4 + 1, (t >> 2) * H / 2 + 1, W / 4 - 2, H / 2 - 2, s, burst[t], 1));
	} else if (md === "snaps") for (let i = 0; i < 16; i++) pad((i % 4) * W / 4 + 1, (i >> 2) * H / 4 + 1, W / 4 - 2, H / 4 - 2, String(i + 1), i === cur, snaps[i] || arm);
	else if (md === "bars") pad(0, 0, W, H, BARS[C.Bars] + (C.Bars ? " bars" : " bar"), 0, 1);
	else {
		const pos = note || (st[3] > 0.5 ? "step " + (st[0] + 1) + " - cycle " + (st[1] + 1) : C.Steps + " steps");
		if (md === "legend") ["from A", "from B", "mutated"].forEach((s, i) => { rgb(COL[i]); block(i * 58, H / 2 - 4, 8, 8); text(s, i * 58 + 11, H / 2 + 3, 9, 0.55, 0); });
		text(pos, W - 1, H / 2 + 3, 9, note ? 0.95 : 0.55, 2);
	}
}
function paintGrid(W, H, n) {
	const h = H / NT, w = (W - LEFT) / n, now = st[3] > 0.5 ? st[0] : -1;
	for (let t = 0; t < NT; t++) {
		const y = t * h, on = t === sel;
		if (on) rgb(AMBER); else grey(0.23);
		block(0, y, LEFT - 3, h - 1);
		text(NAMES[t], 4, y + h / 2 + 3, 9, on ? 0.08 : mute[t] ? 0.4 : 0.8, 0);
		if (mute[t]) grey(on ? 0.45 : 0.36); else if (on) grey(0.08); else rgb(COL[1]);
		mgraphics.ellipse(LEFT - 12, y + h / 2 - 3, 5, 5); mgraphics.fill();
		for (let i = 0; i < n; i++) {
			const s = step(t, i), x = LEFT + i * w;
			grey(i >> 2 & 1 ? 0.205 : 0.25); block(x, y, w - 1, h - 1);
			if (s) { const k = (h - 1) * (0.35 + 0.65 * Math.min(1, s.v[0])); rgb(COL[s.src], (mute[t] ? 0.35 : 1) * (0.4 + 0.6 * s.v[1])); block(x, y + h - 1 - k, w - 1, k); }
		}
	}
	if (now >= 0) { mgraphics.set_source_rgba(1, 1, 1, 0.18); block(LEFT + now * w, 0, w - 0.5, H - 1); }
}
function paintLane(W, H, n) {
	const w = (W - LEFT) / n, [a, b] = RANGE[lane], zero = a < 0 ? H / 2 : H, now = st[3] > 0.5 ? st[0] : -1;
	text(NAMES[sel], 3, 11, 10, AMBER, 0);
	text(LANES[lane] + (a < 0 ? " +/-" : ""), 3, 23, 9, 0.6, 0);
	if (hover) text((hover[0] + 1) + ": " + (lane === 1 || lane === 7 ? Math.round(hover[1]) : hover[1].toFixed(2)), 3, 36, 9, 0.9, 0);
	else text(live() ? "playing" : "in " + "AB"[C.Edit], 3, 36, 9, 0.45, 0);
	grey(0.1); block(LEFT, 0, W - LEFT, H);
	for (let i = 0; i < n; i++) {
		const s = step(sel, i), x = LEFT + i * w;
		if (i % 4 === 0) { grey(0.14); block(x, 0, w, H); }
		if (i === now) { grey(0.24); block(x, 0, w, H); }
		if (!s) continue;
		const v = Math.max(a, Math.min(b, s.v[VIDX[lane]])), y = H - (v - a) / (b - a) * H;
		rgb(COL[s.src], mute[sel] ? 0.4 : 1);
		block(x + 0.5, Math.min(y, zero) - (a < 0 ? 1 : 2), Math.max(1, w - 1), Math.abs(zero - y) + 2);
	}
}
function paintMorph(W, H) {
	const x0 = 30, w = W - 60, m = st[3] > 0.5 ? st[2] : C.Morph / 100;
	["A", "B"].forEach((s, i) => { rgb(COL[i]); block(i ? W - 26 : 0, 0, 26, H); text(s, i ? W - 13 : 13, H / 2 + 5, 13, 0.08, 1); });
	grey(0.1); block(x0, 0, w, H);
	mgraphics.set_source_rgba(0.33, 0.3, 0.5, 1); block(x0, 0, w * m, H);
	grey(0.4); for (let i = 1; i < 16; i++) block(x0 + i * w / 16, H - 6, 1, 6);
	grey(1); block(x0 + w * m - 1.5, 0, 3, H);
	text("Morph " + Math.round(m * 100) + " %", W / 2, H / 2 + 4, 12, 0.92, 1);
}
function paintFaders(W, H) {
	const w = W / 4;
	FADERS.forEach((s, i) => {
		text(s, (i + 0.5) * w, 10, 9, 0.75, 1);
		grey(0.1); block(i * w + 5, 15, w - 10, H - 30);
		const h = (H - 32) * C[s] / 100;
		if (i === 0) rgb(COL[2]); else if (i === 1) rgb(COL[1]); else grey(0.6);
		block(i * w + 6, H - 16 - h, w - 12, h);
		text(Math.round(C[s]) + " %", (i + 0.5) * w, H - 3, 9, 0.75, 1);
	});
}

// ---------- mouse ----------
let grab = -1;
function laneAt(x, y) {
	const [W, H] = mgraphics.size, i = Math.max(0, Math.min(C.Steps - 1, Math.floor((x - LEFT) / (W - LEFT) * C.Steps))), [a, b] = RANGE[lane];
	let v = a + (b - a) * Math.max(0, Math.min(1, 1 - y / H));
	if (a < 0 && Math.abs(v) < (b - a) * 0.03) v = 0;      // snaps to the value of the voice
	hover = [i, v];
	outlet(0, "edit", sel, i, FIELD[lane], v);
}
function send(name, v) { outlet(0, "control", name, Math.round(Math.max(0, Math.min(1, v)) * 1000) / 10); }
function onclick(x, y) {
	const [W, H] = mgraphics.size;
	if (md === "grid") {
		const t = Math.max(0, Math.min(NT - 1, Math.floor(y / H * NT))), i = Math.floor((x - LEFT) / (W - LEFT) * C.Steps);
		if (x < LEFT) { if (x > LEFT - 16) outlet(0, "setmute", t); else outlet(0, "select", t); return; }
		if (t !== sel) outlet(0, "select", t);
		if (!live()) outlet(0, "toggle", t, Math.min(C.Steps - 1, i)); else if (side === 0) outlet(0, "say", "choose A or B to edit");
	} else if (md === "lane") { grab = x >= LEFT ? 1 : -1; if (grab > 0) laneAt(x, y); }
	else if (md === "morph") {
		grab = -1;
		if (x < 28) outlet(0, "control", "Morph", 0); else if (x > W - 28) outlet(0, "control", "Morph", 100);
		else { grab = 1; send("Morph", (x - 30) / (W - 60)); }
	} else if (md === "faders") { grab = Math.max(0, Math.min(3, Math.floor(x / W * 4))); send(FADERS[grab], 1 - (y - 16) / (H - 32)); }
	else if (md === "burst") { held = side === 0 ? sel : Math.min(3, Math.floor(x / W * 4)) + (y > H / 2 ? 4 : 0); outlet(0, "hold", held, 1); }
	else if (md === "snaps") outlet(0, "snap", Math.min(3, Math.floor(x / W * 4)) + 4 * Math.min(3, Math.floor(y / H * 4)));
	else if (md === "bars") outlet(0, "control", "Bars", (C.Bars + 1) % BARS.length);
}
function ondrag(x, y, but) {
	const [W, H] = mgraphics.size;
	if (!but) {
		if (held >= 0) outlet(0, "hold", held, 0);
		held = -1; grab = -1; hover = null; mgraphics.redraw();
	} else if (md === "lane" && grab > 0) laneAt(x, y);
	else if (md === "morph" && grab > 0) send("Morph", (x - 30) / (W - 60));
	else if (md === "faders" && grab >= 0) send(FADERS[grab], 1 - (y - 16) / (H - 32));
}
function ondblclick(x) {                               // back to the value of the voice
	if (md !== "lane" || x < LEFT || lane === 0) return;
	const W = mgraphics.size[0];
	outlet(0, "asvoice", sel, Math.min(C.Steps - 1, Math.floor((x - LEFT) / (W - LEFT) * C.Steps)), FIELD[lane]);
}
