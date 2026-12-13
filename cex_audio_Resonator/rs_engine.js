// rs_engine.js - cex_audio_Resonator (generated from cex_instr_Strings/other/templates/engine.js: edit the template)
// Logic of the Rings device (object [v8]): model name and hints, pitch, strum, velocity, width, mix.
//
// Inlet 0:
//   model n | synth 0/1 | prev | next | poly i (0 = 1 voice, 1 = 2, 2 = 4)
//   note p v (MIDI or Launchpad; v = 0 is ignored: Rings has no note off)
//   bend x (-1..1) | bendrange st | transp st | fine ct | bright v | velo v | noise v
//   freq n | strum i (Resonator: 0 Auto, 1 1/4, 2 1/8, 3 1/16, 4 Off) | tick (Resonator metro)
//   width v | drywet v
// Outlets:
//   0 messages for vb.mi.rngs~ (model, easter, polyphony, brightness, frequency)
//   1 UI (name/sname/hint1-3 "set ...", voices n active; sname = short name for layout B)
//   2 signal values and inlet modes: vo, fm, wa, wb, dry, wet, x0, n6, s7
//   3 strum (bang) and noise burst level (noise v)
//   4 back to the controls: model n, freq n; metro: interval, active

autowatch = 1;
inlets = 1;
outlets = 5;

const KIND = "resonator";            // "strings" (instrument) | "resonator" (audio effect)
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
function sendModel() { outlet(0, "model", model); outlet(0, "easter", synth); showModel(); }
function anything() {
	const a = arrayfromargs(arguments);
	const v = a.length ? Number(a[0]) : 0;
	switch (messagename) {
		case "model": model = clamp(Math.round(v), 0, 5); sendModel(); break;
		case "synth": synth = v ? 1 : 0; sendModel(); break;
		case "prev": outlet(4, "model", (model + 5) % 6); break;
		case "next": outlet(4, "model", (model + 1) % 6); break;
		case "poly": poly = clamp(Math.round(v), 0, 2); active = 0; outlet(0, "polyphony", POLY[poly]); voices(); break;
		case "note": if (a.length > 1 && Number(a[1]) > 0) play(v, Number(a[1])); break;
		case "bend": bendX = v; pitch(); break;
		case "bendrange": bendRange = v; pitch(); break;
		case "transp": transp = v; pitch(); break;
		case "fine": fine = v; pitch(); break;
		case "bright": bright = v; brightness(); break;
		case "velo": velo = v; brightness(); break;
		case "noise": noise = v; break;
		case "freq": freq = v; pitch(); break;
		case "strum": strumMode = clamp(Math.round(v), 0, 4); strumSetup(); break;
		case "tick": strum(100); break;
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
		strum(v);
	} else {
		freq = p; outlet(4, "freq", p);     // the Freq dial sends "freq" back
		strum(v);
	}
}
function strum(v) {
	if (KIND === "strings" && noise > 0) outlet(3, "noise", noise * v / 127);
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
