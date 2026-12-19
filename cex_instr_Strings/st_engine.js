// st_engine.js - cex_instr_Strings (generated from cex_instr_Strings/other/templates/engine.js: edit the template)
// Logic of the Rings device (object [v8]): model name and hints, pitch, strum, velocity, width, mix.
//
// Inlet 0:
//   model n | synth 0/1 | prev | next | poly i (0 = 1 voice, 1 = 2, 2 = 4)
//   note p v (MIDI or Launchpad; v = 0 ends Bow and Blow: Rings has no note off)
//   bend x (-1..1) | bendrange st | transp st | fine ct | bright v | velo v | noise v
//   freq n | strum i (Resonator: 0 Auto, 1 1/4, 2 1/8, 3 1/16, 4 Off) | tick (Resonator metro)
//   width v | drywet v
//   exciter 0..3 | etime v (length of the noise burst) | strumms ms (chords: > 0 up, < 0 down) (v2)
// Outlets:
//   0 messages for vb.mi.rngs~ (model, easter, polyphony, brightness, frequency)
//   1 UI (name/sname/hint1-3 "set ...", voices n active; sname = short name for layout B)
//   2 signal values and inlet modes: vo, fm, wa, wb, dry, wet, x0, n6, s7
//   3 strum (bang) and noise burst level (noise v)
//   5 x | b <param> <value> = parameters of the gen~ of the exciter and of the body (v2)
//   4 back to the controls: model n, freq n; metro: interval, active

autowatch = 1;
inlets = 1;
outlets = 6;

const KIND = "strings";            // "strings" (instrument) | "resonator" (audio effect)
const MODELS = [
	["Modal", "Structure · material", "Brightness · excitation colour", "Position · strike point"],
	["Sympathetic strings", "Structure · string tuning", "Brightness · excitation colour", "Position · pluck point"],
	["Inharmonic string", "Structure · dispersion", "Brightness · excitation colour", "Position · pluck point"],
	["FM voice", "Structure · FM ratio", "Brightness · FM index", "Position · feedback"],
	["Chords", "Structure · chord", "Brightness · excitation colour", "Position · pluck point"],
	["String + reverb", "Structure · dispersion", "Brightness · reverb tone", "Position · stereo, chorus"]
];
const SYNTH = ["Formant", "Chorus", "Reverb", "Formant 2", "Ensemble", "Reverb 2"];
const SHORT = ["Modal", "Sympa", "Inharm", "FM", "Chords", "Verb"];   // short names for layout B (same as the Model tabs)
const SYNTH_HINTS = ["Structure · chord", "Brightness · harmonics", "Position · FX amount"];
const POLY = [1, 2, 4];
const SYNC = [null, "4n", "8n", "16n", null];

let model = 0, synth = 0, poly = 0, active = 0;
let note = 60, bendX = 0, bendRange = 2, transp = 0, fine = 0;
let bright = 0.5, velo = 0.5, noise = 0, lastVel = 100;
let burst = 40;                                 // ms, noise burst
let freq = 48, strumMode = 0, width = 0.7, drywet = 1;

// ---------- model and hints ----------
function showModel() {
	const m = MODELS[model];
	const name = synth ? "Synth · " + SYNTH[model] : (model + 1) + " · " + m[0];
	const h = synth ? SYNTH_HINTS : m.slice(1).map(t => KIND === "resonator" ? t.replace("excitation colour", "input filter") : t);
	outlet(1, "name", "set", name);
	outlet(1, "sname", "set", synth ? "S · " + SYNTH[model] : (model + 1) + " · " + SHORT[model]);
	outlet(1, "hint1", "set", h[0]);
	outlet(1, "hint2", "set", h[1]);
	outlet(1, "hint3", "set", h[2]);
}
function sendModel() { outlet(0, "model", model); outlet(0, "easter", synth); showModel(); excSetup(); }
function anything() {
	const a = arrayfromargs(arguments);
	const v = a.length ? Number(a[0]) : 0;
	switch (messagename) {
		case "model": model = clamp(Math.round(v), 0, 5); sendModel(); break;
		case "synth": synth = v ? 1 : 0; sendModel(); break;
		case "prev": outlet(4, "model", (model + 5) % 6); break;
		case "next": outlet(4, "model", (model + 1) % 6); break;
		case "poly": poly = clamp(Math.round(v), 0, 2); active = 0; outlet(0, "polyphony", POLY[poly]); voices(); break;
		case "note": if (a.length > 1) noteIn(v, Number(a[1])); break;
		case "exciter": setExciter(clamp(Math.round(v), 0, 3)); break;
		case "etime": burst = 40 * Math.pow(2, (v - 0.5) * 6); break;
		case "strumms": strumMs = Math.round(v); break;
		case "bend": bendX = v; pitch(); break;
		case "bendrange": bendRange = v; pitch(); break;
		case "transp": transp = v; pitch(); break;
		case "fine": fine = v; pitch(); break;
		case "bright": bright = v; brightness(); break;
		case "velo": velo = v; brightness(); break;
		case "noise": noise = v; break;
		case "freq": freq = v; pitch(); break;
		case "strum": strumMode = clamp(Math.round(v), 0, 4); strumSetup(); break;
		case "tick": strike(100); break;
		case "width": width = v; mix(); break;
		case "drywet": drywet = v; mix(); break;
	}
}
function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

// ---------- pitch ----------
// strings: frequency pot 0 (tonic = 12), note on the V/Oct inlet (vo = p - 12), offsets on the FM inlet.
// resonator: the note stays "internal" (needed by the onset strum): frequency pot = (n - 12) / 60,
// clamped to 0..1, and the rest on the FM inlet (±48 st).
function pitch() {
	if (KIND === "strings") {
		outlet(2, "vo", note - 12);
		outlet(2, "fm", clamp(transp + fine / 100 + bendX * bendRange, -48, 48));
		exc("freq", 440 * Math.pow(2, (note - 69 + clamp(transp + fine / 100 + bendX * bendRange, -48, 48)) / 12));
	} else {
		const pot = clamp((freq - 12) / 60, 0, 1);
		outlet(0, "frequency", pot);
		outlet(2, "fm", clamp(freq - 12 - 60 * pot + fine / 100, -48, 48));
	}
}
function brightness() {
	const b = KIND === "strings" ? bright * (1 - velo + velo * lastVel / 127) : bright;
	outlet(0, "brightness", clamp(b, 0, 1));
}

// ---------- strum ----------
function play(p, v) {
	if (KIND === "strings") {
		note = p; lastVel = v;
		pitch(); brightness();
		strike(v);
	} else {
		freq = p; outlet(4, "freq", p);     // the Freq dial sends "freq" back
		strike(v);
	}
}
function strike(v) {
	if (KIND === "strings" && noise > 0) outlet(3, "noise", noise * v / 127, burst);
	outlet(3, "bang");
	active = (active + 1) % POLY[poly];
	voices();
}
function strumSetup() {
	if (KIND !== "resonator") return;
	outlet(2, "s7", strumMode === 0 ? 0 : 1);      // 0 = Rings detects the onsets, 1 = strum from the device
	const s = SYNC[strumMode];
	if (s) { outlet(4, "interval", s); outlet(4, "active", 1); }
	else outlet(4, "active", 0);
}
function voices() { outlet(1, "voices", POLY[poly], active); }

// ---------- stereo (Out/Aux) and mix ----------
function mix() {
	outlet(2, "wa", (1 + width) / 2);
	outlet(2, "wb", (1 - width) / 2);
	if (KIND === "resonator") { outlet(2, "dry", 1 - drywet); outlet(2, "wet", drywet); }
}

function loadbang() {
	if (KIND === "strings") { outlet(2, "x0", 0); outlet(2, "n6", 1); outlet(2, "s7", 1); outlet(0, "frequency", 0); }
	else { outlet(2, "x0", 1); outlet(2, "n6", 0); }
	sendModel(); outlet(0, "polyphony", POLY[poly]);
	pitch(); brightness(); strumSetup(); mix(); voices();
}

// ---------- exciter and strum (v2, written only for cex_instr_Strings) ----------
// Exciter 0 Pluck = the pluck inside Rings, as in v1. Mallet, Bow and Blow come from the gen~ in front of Rings
// (exciter.genexpr), which then works with its "external exciter" filter. With Synth on, Rings would let the
// exciter through as it is: only its own envelope plays.
// Levels measured on Rings outside Max, nine notes for each model, so that every exciter is about as loud as Pluck.
const GAIN = [[0.99, 0.365, 0.338, 9.01, 0.107, 0.437],
	[0.03, 0.03, 0.03, 2.2, 0.05, 0.04],
	[0.196, 0.265, 0.225, 4.71, 0.106, 0.16]];              // Mallet, Bow, Blow
const SLOPE = [-0.3, -4.1, -2.7, -3.1, -2.4, -1.7];           // Mallet, dB per octave from C4
const TRIM = [0.581, 0.703, 0.473, 1, 0.328, 0.274];         // Bow: level after the limiter of Rings
let exciter = 0, strumMs = 0;
const held = [];                                // keys down, the last one at the end
let waiting = [], lastStart = 0;                // notes of a chord, not played yet
const gatherTask = new Task(spread, this), stepTask = new Task(step, this);

function exc(k, v) { outlet(5, "x", k, v); }
function excSetup() {
	const on = exciter > 0 && !synth;
	outlet(2, "x0", on ? 1 : 0);
	exc("type", on ? exciter : 0);
	outlet(5, "b", "trim", on && exciter === 2 ? TRIM[model] : 1);
	if (on) excGain();
	else exc("key", 0);
}
function excGain() {
	if (!exciter) return;
	exc("gain", GAIN[exciter - 1][model] * (exciter === 1 ? Math.pow(10, SLOPE[model] * (note - 60) / 240) : 1));
}
function setExciter(n) { exciter = n; excSetup(); }
function excKey() { exc("key", held.indexOf(note) >= 0 ? 1 : 0); }
function noteIn(p, v) {
	const i = held.indexOf(p);
	if (i >= 0) held.splice(i, 1);
	if (v > 0) {
		held.push(p);
		if (!strumMs) { start(p, v); return; }
		waiting.push([p, v]);
		if (waiting.length === 1 && !stepTask.running) { gatherTask.cancel(); gatherTask.schedule(8); }   // the rest of the chord
		return;
	}
	if (i < 0 || waiting.some(w => w[0] === note)) return;
	if (p === note && POLY[poly] === 1 && held.length && exciter > 1) {   // Bow and Blow, one voice: back to the key still down
		note = held[held.length - 1]; pitch();
	}
	excKey();
}
function spread() { waiting.sort((a, b) => strumMs > 0 ? a[0] - b[0] : b[0] - a[0]); step(); }
function step() {
	const w = waiting.shift();
	if (!w) return;
	start(w[0], w[1]);
	if (waiting.length) stepTask.schedule(Math.max(12, Math.abs(strumMs)));   // Rings ignores two strums closer than 10 ms
}
function start(p, v) { note = p; lastVel = v; exc("vel", v / 127); excGain(); pitch(); brightness(); strike(v); excKey(); }
function notifydeleted() { gatherTask.cancel(); stepTask.cancel(); }
