// rq_engine.js - cex_midi_RandomSeq (Marbles as a MIDI sequencer), object [v8]
// Receives the controls (one message per control: <Key> <value>) and the gate events of the patch
// (trig <voice 0-2> <X volts> <Y volts>), drives vb.mi.mrbls~ and turns the events into MIDI notes.
//
// Outlets: 0 messages to vb.mi.mrbls~ | 1 notes (note p v dur, stop) | 2 clock (clk 0/1, clock 0-4)
//          3 UI (status, scalename, ev v p, dist spread bias steps)
//
// Notes about vb.mi.mrbls~ (from its source):
// - the float inlets have a bug (inlet 3 also sets deja vu): everything is sent as messages on inlet 0
// - its gates last 5% of a step: the note length is decided here (Gate, percent of the t2 period)
// - X and Y come out as volts / 10 (0.1 = 1 V = 12 semitones, see the vb.mi help patch);
//   set_scale <semitones> replaces the current x_scale slot (a repeated degree weighs more)

autowatch = 1;
inlets = 1;
outlets = 4;

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const SCALES = ["Live", "Major", "Minor", "Penta", "Gamelan", "Bhairav", "Shree"];
const CLOCKS = ["1/4", "1/8", "1/16", "1/32"];
const DRUMS = [36, 38, 42];

const S = {
	T_Model: 0, T_Range: 1, Sync: 1, Clock: 2, Rate: 120, T_Bias: 0.5, Jitter: 0, Gate: 50,
	Deja_T: 0, Deja_X: 0, Lock: 0, Deja_vu: 0, Length: 8, Scale: 0, X_Range: 0, Spread: 0.5,
	X_Bias: 0.5, Steps: 0.7, X_Mode: 0, Output: 0, Octave: 3, Y_Vel: 0.3, V1: 1, V2: 1, V3: 1
};
let playing = 1, root = 0, liveIntervals = [0, 2, 4, 5, 7, 9, 11], liveName = "Major";
let slot0Live = 0, period = 125, lastT2 = 0, hasLive = 0;
let obs = [];

function toMarbles() {
	const a = [];
	for (let i = 0; i < arguments.length; i++) a.push.apply(a, [].concat(arguments[i]));
	outlet(0, a);
}

// ---------- controls ----------
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "trig") { trig(a[0], a[1], a[2]); return; }
	if (!(messagename in S)) return;
	S[messagename] = a[0];
	apply(messagename);
}
function apply(k) {
	const v = S[k];
	switch (k) {
		case "Rate": toMarbles("bpm", v); break;
		case "T_Bias": toMarbles("t_bias", v); break;
		case "Jitter": toMarbles("jitter", v); break;
		case "Deja_vu": toMarbles("dejavu", v); break;
		case "Length": toMarbles("length", Math.round(v)); break;
		case "Spread": toMarbles("spread", v); dist(); break;
		case "X_Bias": toMarbles("xbias", v); dist(); break;
		case "Steps": toMarbles("steps", v); dist(); break;
		case "T_Model": toMarbles("t_model", Math.round(v)); break;
		case "T_Range": toMarbles("t_range", Math.round(v)); break;
		case "X_Mode": toMarbles("x_mode", Math.round(v)); break;
		case "X_Range": toMarbles("x_range", Math.round(v)); break;
		case "Scale": scale(); break;
		case "Deja_T": case "Deja_X": case "Lock": deja(); break;
		case "Sync": case "Clock": clock(); break;
	}
}
function deja() {
	const lock = S.Lock ? 2 : 1;
	toMarbles("t", S.Deja_T ? lock : 0);
	toMarbles("x", S.Deja_X ? lock : 0);
}
function clock() {
	if (S.Sync) { outlet(2, "clock", Math.round(S.Clock) + 1); outlet(2, "clk", 1); }
	else { outlet(2, "clk", 0); outlet(2, "clock", 0); }
	status();
}
function scale() {
	const i = Math.round(S.Scale);
	if (i === 0) {
		toMarbles("x_scale", 0);
		toMarbles(["set_scale"].concat(liveIntervals));
		slot0Live = 1;
	} else {
		toMarbles("x_scale", i - 1);
		if (i === 1 && slot0Live) { toMarbles("set_scale"); slot0Live = 0; }
	}
	const name = i === 0 ? "Live: " + NOTE_NAMES[root] + " " + liveName : SCALES[i] + " in " + NOTE_NAMES[root];
	outlet(3, "scalename", name);
}
function dist() { outlet(3, "dist", S.Spread, S.X_Bias, S.Steps); }
function status() {
	let s = S.Sync ? "Sync " + CLOCKS[Math.round(S.Clock)] : "Free " + Math.round(S.Rate) + " BPM";
	if (!playing) s += " · stopped";
	outlet(3, "status", s);
}

// ---------- events from the gates ----------
function trig(v, x, y) {
	const now = Date.now();
	if (v === 1) {
		if (lastT2 && now - lastT2 < 4000) period = 0.7 * period + 0.3 * (now - lastT2);
		lastT2 = now;
	}
	if (!playing || !S["V" + (v + 1)]) return;
	let p, vel;
	if (Math.round(S.Output) === 1) {
		p = DRUMS[v];
		const xmax = Math.round(S.X_Range) ? 0.5 : 0.2;
		vel = 30 + 97 * clamp(x / xmax);
	} else {
		p = 60 + (Math.round(S.Octave) - 3) * 12 + root + Math.round(x * 120);
		const yn = clamp(y + 0.5);
		vel = 100 * (1 - S.Y_Vel) + S.Y_Vel * (20 + 107 * yn);
	}
	if (p < 0 || p > 127) return;
	const dur = Math.max(10, S.Gate / 100 * period);
	outlet(1, "note", p, Math.max(1, Math.min(127, Math.round(vel))), Math.round(dur));
	outlet(3, "ev", v, p);
}
function clamp(n) { return Math.max(0, Math.min(1, n)); }

// ---------- Live set: transport, key and scale ----------
function init() {
	const ls = new LiveAPI("live_set");
	hasLive = ls && ls.id != 0;
	if (hasLive) {
		readKey(ls);
		const p = [].concat(ls.get("is_playing"));
		playing = Number(p[p.length - 1]) ? 1 : 0;
		obs = ["is_playing", "root_note", "scale_intervals", "scale_name"].map(function (prop) {
			const o = new LiveAPI(onLive, "live_set");
			o.property = prop;
			return o;
		});
	}
	for (const k in S) apply(k);
	dist(); status();
}
function onLive(args) {
	const a = [].concat(args);
	if (a[0] === "is_playing") {
		const was = playing;
		playing = Number(a[1]) ? 1 : 0;
		if (was && !playing) outlet(1, "stop");
		status();
		return;
	}
	if (a[0] === "root_note" || a[0] === "scale_intervals" || a[0] === "scale_name") {
		readKey(new LiveAPI("live_set"));
		scale();
	}
}
function readKey(ls) {
	const r = [].concat(ls.get("root_note"));
	if (r.length && !isNaN(r[r.length - 1])) root = Number(r[r.length - 1]) % 12;
	const s = [].concat(ls.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (s.length) liveIntervals = s;
	const n = [].concat(ls.get("scale_name"));
	if (n.length) liveName = String(n.slice(n[0] === "scale_name" ? 1 : 0).join(" "));
}
function loadbang() { if (!hasLive) { for (const k in S) apply(k); dist(); status(); } }
