// dm_engine.js - cex_midi_DrumMap (Grids as a MIDI drum sequencer), object [v8]
// Receives the controls (one message per control: <Key> <value>) and the events of the patch
// (trig <part 0-2> <accent 0/1>, tick), drives vb.mi.grds~ and turns the triggers into MIDI notes.
//
// Outlets: 0 messages to vb.mi.grds~ (x, y, chaos, bd, sd, hh go to the float inlets; the rest to inlet 0)
//          1 notes (note p v dur, later p v dur ms (v3), stop) | 2 clock (sel 1/2, freq hz, swing <5 thresholds of the square>, run 0/1, ph 0)
//          3 UI (status s, take n (v3), hit part step accent kind, pos step, clear); kind: 0 as written, 1 drop, 2 ghost, 3 late, 4 roll
//
// Notes about vb.mi.grds~ (from its source):
// - the patch clocks it from outside (ext_clock 1, resolution 1 = 8 PPQN): one clock pulse = one step = 1/32 (with Sync, Div makes it 1/16 or 1/8),
//   32 steps = one bar. The clock is a square wave made by the patch (comparators on a 1/8 phasor~), with the swing on the 2nd and 4th 1/32
//   of every 1/8; gate_mode 1 keeps the outputs high until the clock falls, so snapshot~ can read the accents
// Euclid and Sieve are computed here, one step every two clock pulses (a 1/16 with Div 1/32); the external only gives Map.
// euclid() gives the same patterns as the table of Grids (checked on all 1024 entries), so Rotate could be added.

autowatch = 1;
inlets = 1;
outlets = 4;

const PARTS = ["BD", "SD", "HH"];
const S = {
	Mode: 0, Sync: 1, Div: 0, Rate: 120, Swing: 0, X: 0.5, Y: 0.5, Chaos: 0, BD: 0.5, SD: 0.5, HH: 0.5,
	BD_Len: 16, SD_Len: 12, HH_Len: 8, BD_On: 1, SD_On: 1, HH_On: 1, Accents: 1, Vel: 90, Acc_Vel: 127,
	BD_Note: 36, SD_Note: 38, HH_Note: 42,
	BD_Rot: 0, SD_Rot: 0, HH_Rot: 0,
	BD_M1: 3, BD_S1: 0, BD_Op: 0, BD_M2: 8, BD_S2: 6,
	SD_M1: 8, SD_S1: 4, SD_Op: 0, SD_M2: 16, SD_S2: 15,
	HH_M1: 2, HH_S1: 0, HH_Op: 1, HH_M2: 3, HH_S2: 1,
	Drift: 0, Drop: 50, Ghost: 50, Late: 50, Roll: 30, BD_Drift: 0, SD_Drift: 1, HH_Drift: 1, Repeat: 0, Take: 1   // v3
};
let cyc = [-1, -1, -1];   // position of each part in its own cycle (Euclid and Sieve)
let playing = 1, hasLive = 0, step = -1, lastTick = 0;
let pending = [];
let obs = null;

function toGrids() { outlet(0, arrayfromargs(arguments)); }

// ---------- controls ----------
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "trig") { trig(a[0], a[1]); return; }
	if (!(messagename in S)) return;
	S[messagename] = a[0];
	apply(messagename);
}
function apply(k) {
	switch (k) {
		case "X": toGrids("x", S.X); break;
		case "Y": toGrids("y", S.Y); break;
		case "Chaos": toGrids("chaos", S.Chaos); break;
		case "BD": case "SD": case "HH": case "BD_Len": case "SD_Len": case "HH_Len": density(); break;
		case "Mode": density(); status(); break;
		case "Sync": case "Rate": clock(); break;
		case "Div": status(); break;   // the patch switches the phasor~; here only the status line
		case "Swing": { const d = S.Swing / 100 * 0.16; outlet(2, "swing", 0.375 + d / 2, 0.5 + d, 0.625 + d, 0.75 + d, 0.875 + d / 2); break; }
	}
}
function density() {
	if (Math.round(S.Mode) === 0) PARTS.forEach(function (p) { toGrids(p.toLowerCase(), S[p]); });
}

// ---------- Euclid and Sieve ----------
function mod(a, n) { return ((a % n) + n) % n; }
function partLen(p) { return Math.max(1, Math.min(32, Math.round(S[p + "_Len"]))); }
let eucCache = {};
function euclid(k, n) {
	const key = k * 100 + n;
	if (eucCache[key]) return eucCache[key];
	let a = [], b = [];
	for (let i = 0; i < n; i++) (i < k ? a : b).push([i < k ? 1 : 0]);
	while (a.length && b.length) {   // fold the shorter group onto the longer one until nothing is left over
		const m = Math.min(a.length, b.length), c = [];
		for (let i = 0; i < m; i++) c.push(a[i].concat(b[i]));
		b = a.length > m ? a.slice(m) : b.slice(m);
		a = c;
	}
	return (eucCache[key] = [].concat.apply([], a.concat(b)));
}
// the fill is rounded as Grids does: to 8 bits, then to 32 levels
function euclidHits(fill, len) {
	const d = Math.floor(Math.round(fill * len) / len * 255) >> 3;
	return Math.round(d * len / 31);
}
// one step of a part: 0 silent, 1 hit, 2 accent
function euclidStep(p, c) {
	const len = partLen(p), s = mod(c - Math.round(S[p + "_Rot"]), len);
	if (!euclid(euclidHits(S[p], len), len)[s]) return 0;
	return s === 0 ? 2 : 1;
}
// sieve: each grid is "every <modulus> steps, starting at <shift>"; Op 0 = either grid, 1 = both
function inGrid(p, n, s) { return mod(s - Math.round(S[p + "_S" + n]), Math.max(1, Math.round(S[p + "_M" + n]))) === 0; }
function sieveStep(p, c) {
	const len = partLen(p), s = mod(c - Math.round(S[p + "_Rot"]), len), both = Math.round(S[p + "_Op"]) === 1;
	const g1 = inGrid(p, 1, s), g2 = inGrid(p, 2, s), hit = both ? g1 && g2 : g1 || g2;
	// density 0.5 = the sieve as written; below, hits are removed; above, the empty steps fill up (always the same ones)
	const rank = ((s + 1) * 0.6180339887 + PARTS.indexOf(p) * 0.37) % 1;
	if (rank >= (hit ? 2 * S[p] : 2 * S[p] - 1)) return 0;
	if (!hit) return 1;
	if (!both) return g1 && g2 ? 2 : 1;
	for (let i = 0; i < s; i++) if (inGrid(p, 1, i) && inGrid(p, 2, i)) return 1;
	return 2;   // both grids: the accent is on the first hit of the cycle
}
function computed() {
	const m = Math.round(S.Mode);
	for (let i = 0; i < 3; i++) {
		cyc[i] = (cyc[i] + 1) % partLen(PARTS[i]);
		if (!m) continue;
		const v = m === 1 ? euclidStep(PARTS[i], cyc[i]) : sieveStep(PARTS[i], cyc[i]);
		if (v) play(i, v === 2 ? 1 : 0);
	}
}
function clock() {
	outlet(2, "sel", S.Sync ? 1 : 2);
	outlet(2, "freq", S.Rate / 30);
	run();
	status();
}
function run() { outlet(2, "run", playing ? 1 : 0); }
function status() {
	let s = S.Sync ? "Sync " + ["1/32", "1/16", "1/8"][Math.round(S.Div)] : "Free " + Math.round(S.Rate) + " BPM";
	s += Math.round(S.Mode) ? ["", " · Euclid: dials = fill", " · Sieve: two grids per part"][Math.round(S.Mode)] : " · Map: X/Y pick the rhythm";
	if (!playing) s += " · stopped";
	outlet(3, "status", s);
}
function reset() {
	toGrids("reset");
	outlet(2, "ph", 0);
	step = -1; cyc = [-1, -1, -1]; pending = [];
	count = -1; hitAt = [-9, -9, -9]; times = []; ghostTask.cancel();
	outlet(3, "clear");
}

// ---------- events ----------
function tick() {
	step = (step + 1) % 32;
	lastTick = Date.now();
	count++; total++;
	times.push(lastTick);
	if (times.length > 4) pulse = Math.max(5, Math.min(1000, (lastTick - times.shift()) / 4));   // four pulses: the swing cancels out
	outlet(3, "pos", step);
	pending.forEach(function (h) { if (lastTick - h[2] < pulse / 2) outlet(3, "hit", h[0], step, h[1], h[3]); });
	pending = [];
	if (playing && step % 2 === 0) {
		computed();
		if (S.Drift > 0 && S.Ghost > 0) {
			if (Math.round(S.Mode)) ghosts();
			else ghostTask.schedule(10);      // Map: Grids may still send the hits of this step
		}
	}
}
function trig(part, acc) { if (playing && Math.round(S.Mode) === 0) play(part, acc); }
function play(part, acc) {
	const p = PARTS[part];
	if (!S[p + "_On"]) return;
	const accent = acc > 0.5 && S.Accents ? 1 : 0;
	const vel = accent ? S.Acc_Vel : S.Vel;
	const kind = S.Drift > 0 ? drifted(part, accent, vel) : 0;
	if (!kind) note(part, vel, 60, 0);
	const now = Date.now();
	if (onTick(now)) outlet(3, "hit", part, step, accent, kind);
	else pending.push([part, accent, now, kind]);
}
// a trigger of Grids can come a little before or after the tick of its step: it belongs to the nearest one
function onTick(now) { return step >= 0 && now - lastTick < pulse / 2; }
function note(part, vel, dur, ms) {
	const n = Math.round(S[PARTS[part] + "_Note"]), v = Math.max(1, Math.min(127, Math.round(vel)));
	if (ms > 0) outlet(1, "later", n, v, Math.round(dur), Math.round(ms));
	else outlet(1, "note", n, v, Math.round(dur));
}

// ---------- Drift (v3): dropped hits, ghost notes, late hits and rolls ----------
// Every chance is a number taken from (Take, position, part, kind), not from a generator that runs on: so with
// Repeat the same irregularities come back every 1, 2 or 4 bars, whatever the parts play, also after the set is reopened.
let count = -1, total = 0;                 // clock pulses since the last reset, and since the device was loaded
let hitAt = [-9, -9, -9];                  // pulse of the last hit of each part (also if dropped): no ghost there
let times = [], pulse = 62.5;              // measured length of a clock pulse in ms (half a step of Euclid)
const salt = Math.floor(Math.random() * 1e6);
const ghostTask = new Task(function () { if (playing) ghosts(); }, this);
function chance(at, part, kind) {          // 0..1; "at" is a value of count
	const bars = [0, 1, 2, 4][Math.round(S.Repeat)] || 0;
	const where = bars ? mod(at, bars * 32) : at - count + total + salt;
	let h = (Math.imul(Math.round(S.Take) + 1, 0x9E3779B1) ^ Math.imul(where + 1, 0x85EBCA6B) ^ Math.imul(part * 16 + kind + 1, 0xC2B2AE35)) >>> 0;
	h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); h = Math.imul(h ^ (h >>> 12), 0x297A2D39);
	return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
// a hit of the pattern: plays it changed and returns what it did (0 = nothing: the caller plays it as written)
function drifted(part, accent, vel) {
	const at = onTick(Date.now()) ? count : count + 1;
	hitAt[part] = at;
	if (!S[PARTS[part] + "_Drift"]) return 0;
	const d = S.Drift / 100;
	if (chance(at, part, 0) < d * S.Drop / 100 * (accent ? 0.5 : 1)) return 1;
	if (chance(at, part, 1) < d * S.Roll / 100 * 0.4) {                      // 2-4 notes in one sixteenth, fading
		const n = 2 + Math.floor(chance(at, part, 2) * 3), gap = 2 * pulse / n;
		for (let i = 0; i < n; i++) note(part, vel * (1 - 0.5 * i / (n - 1)), Math.min(60, gap * 0.8), i * gap);
		return 4;
	}
	if (chance(at, part, 3) < d * S.Late / 100) {                            // at most half a sixteenth
		note(part, vel, 60, Math.max(1, pulse * (0.2 + 0.8 * chance(at, part, 4))));
		return 3;
	}
	return 0;
}
function ghosts() {
	const g = S.Drift / 100 * S.Ghost / 100 * 0.4;
	for (let i = 0; i < 3; i++) {
		const p = PARTS[i];
		if (!S[p + "_On"] || !S[p + "_Drift"] || hitAt[i] === count || chance(count, i, 5) >= g) continue;
		note(i, S.Vel * (0.3 + 0.2 * chance(count, i, 6)), 60, 0);
		outlet(3, "hit", i, step, 0, 2);
	}
}
function newtake() {
	let n = Math.round(S.Take);
	while (n === Math.round(S.Take)) n = 1 + Math.floor(Math.random() * 250);   // an integer parameter of Live has at most 256 values
	outlet(3, "take", n);                    // to the hidden number box, which sends it back and is saved with the set
}

// ---------- Live transport ----------
function init() {
	const ls = new LiveAPI("live_set");
	hasLive = ls && ls.id != 0;
	if (hasLive) {
		const p = [].concat(ls.get("is_playing"));
		playing = Number(p[p.length - 1]) ? 1 : 0;
		obs = new LiveAPI(onLive, "live_set");
		obs.property = "is_playing";
	}
	setup();
}
function setup() {
	toGrids("ext_clock", 1);
	toGrids("resolution", 1);
	toGrids("gate_mode", 1);
	toGrids("config", 0);
	toGrids("mode", 0);
	toGrids(1);
	for (const k in S) apply(k);
	reset();
	status();
}
function onLive(args) {
	const a = [].concat(args);
	if (a[0] !== "is_playing") return;
	const was = playing;
	playing = Number(a[1]) ? 1 : 0;
	if (!was && playing) reset();
	if (was && !playing) { ghostTask.cancel(); outlet(1, "stop"); }
	run();
	status();
}
function loadbang() { if (!hasLive) setup(); }
