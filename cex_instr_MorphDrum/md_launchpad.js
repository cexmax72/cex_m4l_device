// md_launchpad.js - cex_instr_MorphDrum: Launchpad Mini MK3 through the Live API (object [v8]).
// The controls of Live's Launchpad_Mini_MK3 script are borrowed with grab_control, as in the other devices.
// Layout A, from the top: rows 1-6 steps of the voice (48 per page) | 7 voices (or mutes, or bursts) | 8 Morph in 8 places
//   right: 1 layout | 2 A / B / Live | 3 Length (yellow): held = length, short press = page | 4 row 7 mutes | 5 row 7 bursts | 6 new seed | 7 Run / Hold | 8 Clear
// Layout B: rows 1-2 Morph in 16 places | 3 Mutate | 4 Slack | 5 mutes | 6 bursts (hold) | 7-8 snapshots
//   right: 1 layout | 2 Hold | 3 Back | 4 Bars | 5 Accel | 6 new seed | 7 Run | 8 Save
// Top row, both layouts: arrows left and right = Steps - and Steps + (held = goes on)
// Outlets: 0 engine | 1 controls (name value)

autowatch = 1;
inlets = 1;
outlets = 2;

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

const OFF = 0, DIM = 1, WHITE = 3, RED = 5, DRED = 7, AMBER = 9, DAMBER = 11, YELLOW = 13, GREEN = 21, BLUE = 45, DBLUE = 47, SRC = [49, 21, 57];
let ready = 0, enabled = 0, page = 0, ruler = 0, since = 0, show = 0, dir = 0, held = 0, arrows = [], sel = 0, layoutNow = 0, row = 0, arm = 0, cur = -1, D = null, stale = true;
let mute = new Array(NT).fill(0), burst = new Array(NT).fill(0), snaps = new Array(16).fill(0);
const C = { Morph: 0, Mutate: 0, Slack: 0, Bars: 4, Steps: 48, Seed: 1, Edit: 0, Motion: 0, Accel: 1, Groups: 0 };
let mat = null, scn = null, matId = 0, scnId = 0, surface = null, bd = null, bs = null, leds = {};

function bufs(a, b, c) { bd = new Buffer(a); bs = new Buffer(c); }
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments), v = a[0];
	switch (messagename) {
		case "sel": sel = v; break;
		case "layout": letgo(); layoutNow = v; ruler = 0; break;
		case "dirty": case "rebind": stale = true; break;
		case "ctl": if (v in C) C[v] = a[1]; break;
		case "mutes": mute = a; break;
		case "burst": burst[v] = a[1]; break;
		case "arm": arm = v; break;
		case "snaps": cur = v; snaps = a.slice(1); break;
	}
}
function letgo() { for (let t = 0; t < NT; t++) if (burst[t]) outlet(0, "hold", t, 0); }
function update() {
	if (!ready) return;
	if (enabled && !mat) grab(); else if (!enabled && mat) release();
}
function findSurface() {
	for (let i = 0; i < 8; i++) {
		const s = new LiveAPI("control_surfaces " + i);
		if (!s || s.id == 0) continue;
		if ([].concat(s.call("get_control_names") || []).join(" ").indexOf("Clip_Launch_Matrix") >= 0) return s;
	}
	return null;
}
function idOf(res) { const a = [].concat(res || []), k = a.indexOf("id"); return k >= 0 ? a[k + 1] : a[0]; }
function grab() {
	surface = findSurface();
	if (!surface) { post("cex_instr_MorphDrum: no Launchpad found in Live's control surfaces\n"); return; }
	matId = idOf(surface.call("get_control", "Clip_Launch_Matrix"));
	scnId = idOf(surface.call("get_control", "Scene_Launch_Buttons"));
	surface.call("grab_control", "id", matId);
	if (scnId) surface.call("grab_control", "id", scnId);
	mat = new LiveAPI(onPad, "id " + matId); mat.property = "value";
	if (scnId) { scn = new LiveAPI(onScene, "id " + scnId); scn.property = "value"; }
	[["Left_Button", -1], ["Right_Button", 1]].forEach(([n, d]) => {
		const id = idOf(surface.call("get_control", n));
		if (!(id > 0)) return;
		surface.call("grab_control", "id", id);
		const api = new LiveAPI(v => onArrow(d, v), "id " + id); api.property = "value";
		arrows.push({ id: id, api: api });
	});
	leds = {};
	draw();
	timer.repeat();
}
function release() {
	ruler = show = held = 0; again.cancel();
	timer.cancel();
	if (surface) {
		if (mat) surface.call("release_control", "id", matId);
		if (scn) surface.call("release_control", "id", scnId);
		arrows.forEach(a => surface.call("release_control", "id", a.id));
	}
	arrows.forEach(a => { a.api.property = ""; });
	arrows = [];
	if (mat) mat.property = "";
	if (scn) scn.property = "";
	mat = scn = null;
}
function notifydeleted() { release(); }
const timer = new Task(() => draw());
timer.interval = 50;

function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	press(a[2], a[3], a[1] > 0);
}
function press(x, y, on) {
	if (y === (layoutNow ? 5 : 6) && (layoutNow || row === 2) && !(ruling() && on)) { outlet(0, "hold", x, on ? 1 : 0); return; }
	if (!on) return;
	if (ruling()) { again.cancel(); if (ruler) ruler = 2; else show = Date.now() + 1000; outlet(1, "Steps", y * 8 + x + 1); return; }      // the pad is the last step
	if (!layoutNow) {
		if (y < 6) { const i = page * 48 + y * 8 + x; if (i < C.Steps) outlet(0, "toggle", sel, i); }
		else if (y === 6) outlet(0, row === 1 ? "setmute" : "select", x);
		else outlet(1, "Morph", Math.round(x / 7 * 1000) / 10);
	} else if (y < 2) outlet(1, "Morph", Math.round((y * 8 + x) / 15 * 1000) / 10);
	else if (y === 2) outlet(1, "Mutate", Math.round(x / 7 * 1000) / 10);
	else if (y === 3) outlet(1, "Slack", Math.round(x / 7 * 1000) / 10);
	else if (y === 4) outlet(0, "setmute", x);
	else if (y > 5) outlet(0, "snap", (y - 6) * 8 + x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const i = Math.max(a[2], a[3]);
	if (a[1] > 0) side(i); else if (i === 2) unrule();
}
// Steps - and Steps + on the arrows: one step at once, then on while held. For a second the grid shows the length,
// and there a pad chooses it as with Length held; with the key still held the pad stops the count
const again = new Task(() => { nudge(); again.schedule(90); });
function nudge() { show = Date.now() + 1000; C.Steps = Math.max(1, Math.min(64, C.Steps + dir)); outlet(1, "Steps", C.Steps); }
function onArrow(d, args) {
	const a = [].concat(args);
	if (a[0] !== "value") return;
	if (a[1] > 0) { held = d + 2; dir = d; again.cancel(); nudge(); again.schedule(400); }
	else if (held === d + 2) { held = 0; again.cancel(); }
}
function ruling() { return ruler > 0 || held > 0 || Date.now() < show; }
// Length released: a short press with no pad chosen changes the page
function unrule() {
	if (ruler === 1 && Date.now() - since < 350) page = !page && C.Steps > 48 ? 1 : 0;
	ruler = 0;
}
function side(i) {
	if (i === 0) outlet(1, "UI", layoutNow ? 0 : 1);
	else if (i === 5) outlet(0, "newseed");
	else if (!layoutNow) {
		if (i === 1) outlet(1, "Edit", (C.Edit + 1) % 3);
		else if (i === 2) { ruler = 1; since = Date.now(); }
		else if (i === 3 || i === 4) { letgo(); row = row === i - 2 ? 0 : i - 2; }
		else if (i === 6) outlet(1, "Motion", C.Motion ? 0 : 1);
		else outlet(0, "clearvoice");
	} else if (i === 1) outlet(1, "Motion", 0);
	else if (i === 2) outlet(1, "Motion", 2);
	else if (i === 3) outlet(1, "Bars", (C.Bars + 1) % 7);
	else if (i === 4) outlet(1, "Accel", C.Accel ? 0 : 1);
	else if (i === 6) outlet(1, "Motion", 1);
	else outlet(1, "Save", arm ? 0 : 1);
}
// only the pads that change are sent
function led(x, y, c) { const k = x + "," + y; if (leds[k] !== c) { leds[k] = c; mat.call("send_value", x, y, c); } }
function sled(i, c) { if (scn && leds["s" + i] !== c) { leds["s" + i] = c; scn.call("send_value", i, 0, c); } }
function colours() {                                   // [64 pads, 8 buttons on the right]
	const st = [].concat(bs.peek(1, 0, 8)), run = st[3] > 0.5, m = run ? st[2] : C.Morph / 100, p = [], s = [];
	if (stale || !D) { D = Float32Array.from([].concat(bd.peek(1, 0, 2 * HALF))); stale = false; }
	if (page && C.Steps <= 48) page = 0;
	const last = C.Steps - 1, len = ruling();
	const way = (i, n) => (i === Math.round(m * (n - 1)) ? WHITE : i < m * (n - 1) ? GREEN : i === n - 1 ? DIM : OFF);
	const bar = (x, v, c) => (x <= v / 100 * 7 + 0.01 && (x || v > 0) ? c : x ? OFF : DIM);
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
		let c = OFF;
		if (len) c = y * 8 + x < last ? GREEN : y * 8 + x === last ? WHITE : OFF;
		else if (!layoutNow) {
			if (y < 6) {
				const i = page * 48 + y * 8 + x;
				if (i < C.Steps) {
					if (run && i === st[0]) c = WHITE;
					else if (C.Edit < 2) c = D[C.Edit * HALF + (sel * NS + i) * NF] > 0.5 ? SRC[C.Edit] : i >> 2 & 1 ? OFF : DIM;
					else { const q = stepAt(D, sel, i, run ? st[1] : 0, { mu: run ? st[6] : m, mut: C.Mutate / 100, seed: C.Seed, len: C.Steps, grp: C.Groups }); c = q ? SRC[q.src] : i >> 2 & 1 ? OFF : DIM; }
				}
			} else if (y === 6) c = row === 1 ? (mute[x] ? DRED : GREEN) : row === 2 ? (burst[x] ? WHITE : RED) : x === sel ? AMBER : DAMBER;
			else c = way(x, 8);
		} else if (y < 2) c = way(y * 8 + x, 16);
		else if (y === 2) c = bar(x, C.Mutate, 57);
		else if (y === 3) c = bar(x, C.Slack, 37);
		else if (y === 4) c = mute[x] ? DRED : GREEN;
		else if (y === 5) c = burst[x] ? WHITE : AMBER;
		else { const i = (y - 6) * 8 + x; c = i === cur ? WHITE : snaps[i] ? BLUE : arm ? DAMBER : DIM; }
		p.push(c);
	}
	if (!layoutNow) s.push(BLUE, [49, 21, WHITE][C.Edit], ruler ? WHITE : page ? BLUE : YELLOW, row === 1 ? AMBER : BLUE, row === 2 ? AMBER : BLUE, 57, C.Motion ? GREEN : DIM, DRED);
	else s.push(AMBER, C.Motion === 0 ? WHITE : DIM, C.Motion === 2 ? 49 : DIM, DBLUE, C.Accel ? AMBER : DIM, 57, C.Motion === 1 ? GREEN : DIM, arm ? RED : DIM);
	return [p, s];
}
function draw() {
	if (!mat || !bd || !bs) return;
	const [p, s] = colours();
	p.forEach((c, i) => led(i % 8, i >> 3, c));
	s.forEach((c, i) => sled(i, c));
	arrows.forEach((a, i) => { if (leds["a" + i] !== YELLOW) { leds["a" + i] = YELLOW; a.api.call("send_value", YELLOW); } });
}
