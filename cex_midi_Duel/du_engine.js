// du_engine.js - cex_midi_Duel (generated: clock and notes in kit/templates/midi.js, rules in other/engine.js of the device)
// The patch polls this script every 20 ms with the position of Live (Sync) or the clock of Max; the steps that start
// soon are sent with their delay in ms and [pipe] plays them.
// Inlet 0: <Key> <value> | ticks, tempo, state, sig (transport) | cpu <ms> | poll | key <pitch> <velocity> | pad x y v | do <...> | restore <list> | init
// Outlets: 0 notes: pitch velocity duration delay (ms) | 1 display and Launchpad (leds) | 2 halt | 3 controls (<Key> value) | 4 storage (set <list>)

autowatch = 1;
inlets = 1;
outlets = 5;

const S = {"Play":0,"Sync":1,"Turn":1,"Skill":0.6,"Overlap":0.2,"Seed":3,"Gate":0.6,"Contrast":0.5,"Oct_A":4,"Vel_A":100,"Oct_B":2,"Vel_B":100};
const NOTE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
let ticks = 0, tempo = 120, tstate = 0, sigNum = 4, sigDen = 4, cpu = 0, lastCpu = -1, freeBeat = 0, was = 0, nx = 0;
let liveRoot = 0, liveIv = [0, 2, 4, 5, 7, 9, 11], obs = [];
const seen = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n;
const rnd = (a, b) => a + (b - a) * Math.random(), irnd = n => Math.floor(Math.random() * n);
// random number that depends only on its arguments: the same bar of the song plays the same thing
function hash(a, b, c) {
	let x = Math.imul((a | 0) + 0x9e37, 0x9e3779b1) ^ Math.imul((b | 0) + 0x51ed, 0x85ebca6b) ^ Math.imul((c | 0) + 0x2f1b, 0xc2b2ae35);
	x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
	return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
}
function put(k, ...v) { const s = v.join(" "); if (seen[k] === s) return; seen[k] = s; outlet(1, [k].concat(v)); }
function play(p, v, dur, delay) {
	p = Math.round(p);
	if (p < 0 || p > 127) return;
	outlet(0, p, clamp(Math.round(v), 1, 127), Math.max(5, Math.round(dur)), Math.max(0, Math.round(delay)));
}
function setCtl(k, v) { S[k] = v; outlet(3, k, v); }
function save(list) { outlet(4, ["set"].concat(list)); }
function halt() { outlet(2, "halt"); }
// degree i of the scale of the set, from the octave o
function degree(i, o) { const n = liveIv.length; return 12 * (o + 2) + liveRoot + 12 * Math.floor(i / n) + liveIv[mod(i, n)]; }
function readScale() {
	const s = new LiveAPI("live_set");
	if (!s || s.id == 0) return;
	const r = [].concat(s.get("root_note")), v = [].concat(s.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (r.length && !isNaN(r[r.length - 1])) liveRoot = Number(r[r.length - 1]);
	if (v.length) liveIv = v;
}
function init() {
	readScale();
	obs = ["root_note", "scale_intervals"].map(k => { const o = new LiveAPI(function () { readScale(); changed("scale"); }, "live_set"); if (o && o.id != 0) o.property = k; return o; });
	for (const k in seen) delete seen[k];
	start(); show();
}
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	switch (m) {
		case "poll": poll(); return;
		case "ticks": ticks = a[0]; return;
		case "tempo": tempo = a[0] || 120; return;
		case "state": tstate = a[0] ? 1 : 0; return;
		case "sig": sigNum = a[0] || 4; sigDen = a[1] || 4; return;
		case "cpu": cpu = a[0]; return;
		case "key": onKey(a[0], a[1]); return;
		case "pad": onGrid(a[0], a[1], a[2]); show(); return;
		case "do": action.apply(null, a); show(); return;
		case "restore": onRestore(a); show(); return;
	}
	if (!(m in S) || S[m] === a[0]) return;
	const sb = stepBeats();
	S[m] = a[0];
	if (m === "Sync") { halt(); was = 0; }
	else if (Math.abs(stepBeats() - sb) > 1e-9) nx = Math.ceil(nx * sb / stepBeats() - 1e-6);
	changed(m); show();
}
function position() { return S.Sync === 0 ? freeBeat : ticks / 480; }
function poll() {
	const bps = tempo / 60, sb = stepBeats(), run = S.Sync === 0 ? 1 : tstate, look = 0.1;
	const dt = lastCpu >= 0 ? clamp(cpu - lastCpu, 0, 1000) : 0;
	if (S.Sync === 0) freeBeat += dt / 1000 * bps;
	lastCpu = cpu;
	if (!run) { if (was) { was = 0; halt(); stopped(); show(); } return; }
	const now = position();
	if (!was) { was = 1; nx = Math.floor(now / sb + 1e-6); if ((now - nx * sb) / bps > 0.08) nx++; started(nx); }
	else if (nx * sb < now - 0.25 * bps - 1e-6 || nx * sb > now + look * bps + 2 * sb) { nx = Math.ceil(now / sb - 1e-6); started(nx); }   // the song jumped
	for (let i = 0; i < 64 && nx * sb < now + look * bps; i++) { step(nx, Math.max(0, (nx * sb - now) / bps * 1000), sb / bps * 1000); nx++; }
	tick(now, dt); show();
}

// ---------- of the device ----------
// Duel: two players answer each other, each with six tactics; a table says how many points A wins (or loses) for every pair
// (Xenakis, Duel and Strategie, chapter 4). The whole game comes from Seed and from the place in the song: two copies of the device
// with the same values, one on A and one on B, play the same game on two tracks.
const NT = 6; let pay = [], forced = [-1, -1], st = { a: 0, b: 0, s: 0, w: [0, 0], t: -1 }, gid = -1, hist = [], pos = -1;
function stepBeats() { return 0.25; }
function turnLen() { return [4, 8, 16, 32][S.Turn]; }
let paySeed = -1;                                            // the Seed the table was made with: a saved table is not made again
function seedTable() { paySeed = S.Seed; pay = []; for (let i = 0; i < 36; i++) pay.push(Math.round((hash(i, 1, S.Seed) - 0.5) * 6.98)); for (let i = 0; i < 6; i++) { const r = pay.slice(i * 6, i * 6 + 6); if (r.every(v => v > 0) || r.every(v => v < 0)) pay[i * 6 + i] *= -1; } }
function start() { if (!pay.length) seedTable(); }
// a tactic is as likely as it is good against what the other one did last (Skill: from chance to the best answer)
function pick(who, other, h) {
	const v = []; for (let i = 0; i < NT; i++) v.push(who ? -pay[other * 6 + i] : pay[i * 6 + other]); const k = S.Skill * S.Skill * 3, w = v.map(x => Math.exp(k * x)); let s = w.reduce((a, b) => a + b, 0) * h; for (let i = 0; i < NT; i++) { s -= w[i]; if (s <= 0) return i; } return NT - 1;
}
function game(t) {
	// from the start of the game to the turn t
	const len = 16, g = Math.floor(t / len), n = t - g * len; let a = Math.floor(hash(g, 1, S.Seed) * 6), b = Math.floor(hash(g, 2, S.Seed) * 6), s = 0; hist = [];
	for (let i = 0; i <= n; i++) { const h = hash(g * len + i, 5, S.Seed); if (i % 2 === 0) a = pick(0, b, h); else b = pick(1, a, h); if (i === n) { if (forced[0] >= 0) a = forced[0]; if (forced[1] >= 0) b = forced[1]; } s += pay[a * 6 + b]; hist.push(s); }
	st.a = a; st.b = b; st.s = s; st.t = t; gid = g;
}
function changed(m) { if (m === "Seed" && S.Seed !== paySeed) seedTable(); }
function stopped() { st.t = -1; pos = -1; }
function note(who, d) { return degree(d, (who ? S.Oct_B : S.Oct_A) - 1); }
function phrase(who, tac, i, n, L, delay, ms, strong) {
	const h = k => hash(n, k + who * 31, S.Seed), q = Math.floor(n / L), r = Math.floor(hash(q, who, S.Seed + 2) * 5), v = clamp((who ? S.Vel_B : S.Vel_A) * (strong ? 1 : 1 - S.Contrast * 0.7), 1, 127), g = ms * S.Gate;
	const P = (d, dur, vel, dl) => play(note(who, d), v * (vel || 1), dur || g, delay + (dl || 0));
	switch (tac) {
		case 0: if (h(1) < 0.35) P(r + Math.floor(h(2) * 9), g * 0.6, 0.7 + 0.4 * h(3)); break;                        // points
		case 1: P(r + i % 8, g, 0.7 + 0.3 * (i % 4 === 0)); break;                                                     // up
		case 2: P(r + 8 - i % 8, g, 0.7 + 0.3 * (i % 4 === 0)); break;                                                 // down
		case 3: if (i % 8 === 0 || (i % 8 === 3 && h(1) < 0.6)) [0, 2, 4, 6].forEach((k, j) => P(r + k, ms * 3 * S.Gate, 0.8, j * 6)); break;  // chords
		case 4: P(r + 4 + (i % 2), g * 0.8, 0.6 + 0.4 * i / L); P(r + 4 + (i % 2 ? 0 : 1), g * 0.5, 0.5, ms / 2); break;  // trill
		case 5: if (i === 0) P(r, ms * L * 0.95, 0.9); break;                                                          // held
	}
}
function step(n, delay, ms) {
	const L = turnLen(), t = Math.floor(n / L), i = mod(n, L); pos = i / L; if (!pay.length) seedTable(); if (t !== st.t) { game(t); forced = [-1, -1]; }
	const A = mod(t, 2) === 0, both = hash(t, 9, S.Seed) < S.Overlap;
	if (S.Play !== 2 && (A || both)) phrase(0, st.a, i, n, L, delay, ms, A);
	if (S.Play !== 1 && (!A || both)) phrase(1, st.b, i, n, L, delay, ms, !A);
}
function cell(i, v) { pay[i] = v === undefined ? (pay[i] >= 3 ? -3 : pay[i] + 1) : v; keep(); }
function onGrid(x, y, v) { if (!v) return; if (y < 6 && x < 6) cell(y * 6 + x); else if (y === 7 && x < 6) forced[0] = x; else if (y === 6 && x < 6) forced[1] = x; else if (x === 7) setCtl("Play", clamp(y, 0, 2)); }
function action(m, a, b) { if (m === "cell") cell(a, b); else if (m === "shuffle") { setCtl("Seed", irnd(1000)); seedTable(); keep(); } }
function keep() { save(pay.concat(paySeed)); }
function onRestore(l) { if (l.length >= 36) { pay = l.slice(0, 36); if (l.length > 36) paySeed = l[36]; } }
function show() {
	put("pay", ...pay); put("st", st.t < 0 ? -1 : st.a, st.t < 0 ? -1 : st.b, st.s, st.t < 0 ? 0 : mod(st.t, 2)); put("hist", ...(st.t < 0 ? [0] : hist)); const L = [], pc = v => (v > 2 ? 21 : v > 0 ? 23 : v < -2 ? 5 : v < 0 ? 7 : 1);
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) L.push(y < 6 && x < 6 ? (st.t >= 0 && y === st.a && x === st.b ? 3 : pc(pay[y * 6 + x])) : y === 7 && x < 6 ? (st.t >= 0 && x === st.a ? 49 : 51) : y === 6 && x < 6 ? (st.t >= 0 && x === st.b ? 9 : 11) : x === 7 && y < 3 ? (S.Play === y ? 3 : 1) : 0); put("leds", ...L);
}

// what the device does not define
if (typeof start === "undefined") var start = () => {};
if (typeof started === "undefined") var started = () => {};
if (typeof stopped === "undefined") var stopped = () => {};
if (typeof changed === "undefined") var changed = () => {};
if (typeof tick === "undefined") var tick = () => {};
if (typeof onKey === "undefined") var onKey = () => {};
if (typeof onGrid === "undefined") var onGrid = () => {};
if (typeof action === "undefined") var action = () => {};
if (typeof onRestore === "undefined") var onRestore = () => {};
