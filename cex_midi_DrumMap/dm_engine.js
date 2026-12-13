// dm_engine.js - cex_midi_DrumMap (Grids as a MIDI drum sequencer), object [v8]
// Receives the controls (one message per control: <Key> <value>) and the events of the patch
// (trig <part 0-2> <accent 0/1>, tick), drives vb.mi.grds~ and turns the triggers into MIDI notes.
//
// Outlets: 0 messages to vb.mi.grds~ (x, y, chaos, bd, sd, hh go to the float inlets; the rest to inlet 0)
//          1 notes (note p v dur, stop) | 2 clock (sel 1/2, freq hz, swing <5 thresholds of the square>, run 0/1, ph 0)
//          3 UI (status s, hit part step accent, pos step, clear)
//
// Notes about vb.mi.grds~ (from its source):
// - the patch clocks it from outside (ext_clock 1, resolution 1 = 8 PPQN): one clock pulse = one step = 1/32 (with Sync, Div makes it 1/16 or 1/8),
//   32 steps = one bar. The clock is a square wave made by the patch (comparators on a 1/8 phasor~), with the swing on the 2nd and 4th 1/32
//   of every 1/8; gate_mode 1 keeps the outputs high until the clock falls, so snapshot~ can read the accents
// - euclid <part> <length 1-32> <hits> sets length and fill of a part in Euclid mode (16th-note steps)

autowatch = 1;
inlets = 1;
outlets = 4;

const PARTS = ["BD", "SD", "HH"];
const S = {
	Mode: 0, Sync: 1, Div: 0, Rate: 120, Swing: 0, X: 0.5, Y: 0.5, Chaos: 0, BD: 0.5, SD: 0.5, HH: 0.5,
	BD_Len: 16, SD_Len: 12, HH_Len: 8, BD_On: 1, SD_On: 1, HH_On: 1, Accents: 1, Vel: 90, Acc_Vel: 127,
	BD_Note: 36, SD_Note: 38, HH_Note: 42
};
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
		case "Mode": toGrids("mode", Math.round(S.Mode)); density(); status(); break;
		case "Sync": case "Rate": clock(); break;
		case "Div": status(); break;   // the patch switches the phasor~; here only the status line
		case "Swing": { const d = S.Swing / 100 * 0.16; outlet(2, "swing", 0.375 + d / 2, 0.5 + d, 0.625 + d, 0.75 + d, 0.875 + d / 2); break; }
	}
}
function density() {
	for (let i = 0; i < 3; i++) {
		const p = PARTS[i];
		if (Math.round(S.Mode) === 1) {
			const len = Math.max(1, Math.min(32, Math.round(S[p + "_Len"])));
			toGrids("euclid", i, len, Math.round(S[p] * len));
		} else {
			toGrids(p.toLowerCase(), S[p]);
		}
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
	s += Math.round(S.Mode) ? " · Euclid: dials = fill" : " · Map: X/Y pick the rhythm";
	if (!playing) s += " · stopped";
	outlet(3, "status", s);
}
function reset() {
	toGrids("reset");
	outlet(2, "ph", 0);
	step = -1; pending = [];
	outlet(3, "clear");
}

// ---------- events ----------
function tick() {
	step = (step + 1) % 32;
	lastTick = Date.now();
	outlet(3, "pos", step);
	pending.forEach(function (h) { if (lastTick - h[2] < 8) outlet(3, "hit", h[0], step, h[1]); });
	pending = [];
}
function trig(part, acc) {
	if (!playing) return;
	const p = PARTS[part];
	if (!S[p + "_On"]) return;
	const accent = acc > 0.5 && S.Accents ? 1 : 0;
	const vel = accent ? S.Acc_Vel : S.Vel;
	outlet(1, "note", Math.round(S[p + "_Note"]), Math.max(1, Math.min(127, Math.round(vel))), 60);
	const now = Date.now();
	if (step >= 0 && now - lastTick < 8) outlet(3, "hit", part, step, accent);
	else pending.push([part, accent, now]);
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
	if (was && !playing) outlet(1, "stop");
	run();
	status();
}
function loadbang() { if (!hasLive) setup(); }
