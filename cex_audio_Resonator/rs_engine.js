// rs_engine.js - cex_audio_Resonator (generated from cex_instr_Strings/other/templates/engine.js: edit the template)
// Logic of the Rings device (object [v8]): model name and hints, pitch, strum, velocity, width, mix.
//
// Inlet 0:
//   model n | synth 0/1 | prev | next | poly i (0 = 1 voice, 1 = 2, 2 = 4)
//   note p v (MIDI or Launchpad; v = 0 is ignored: Rings has no note off)
//   bend x (-1..1) | bendrange st | transp st | fine ct | bright v | velo v | noise v
//   freq n | strum i (Resonator: 0 Auto, 1 1/4, 2 1/8, 3 1/16, 4 Off) | tick (Resonator metro)
//   width v | drywet v
//   matname <name> (material of the Modal model, - = none; v4)
//   cstruct v (Structure, for the chord of Comb; v3)
//   midi 0/1 | mnote p v (notes of another track) | gate 0/1 | mtransp st (v2, MIDI From)
// Outlets:
//   0 messages for vb.mi.rngs~ (model, easter, polyphony, brightness, frequency)
//   1 UI (name/sname/hint1-3 "set ...", voices n active; sname = short name for layout B)
//   2 signal values and inlet modes: vo, fm, wa, wb, dry, wet, x0, n6, s7
//   3 strum (bang) and noise burst level (noise v)
//   5 MIDI From: gate, v1-v3 (the other Rings), show (note name)
//   6 Comb (v3): on 0/1, hz, s1 s2 s3, trig n, auto 0/1 (to its gen~), chord / cinfo set <text>
//   4 back to the controls: model n, freq n; metro: interval, active

autowatch = 1;
inlets = 1;
outlets = 7;

const KIND = "resonator";            // "strings" (instrument) | "resonator" (audio effect)
const MODELS = [
	["Modal", "Structure · material", "Brightness · excitation colour", "Position · strike point"],
	["Sympathetic strings", "Structure · string tuning", "Brightness · excitation colour", "Position · pluck point"],
	["Inharmonic string", "Structure · dispersion", "Brightness · excitation colour", "Position · pluck point"],
	["FM voice", "Structure · FM ratio", "Brightness · FM index", "Position · feedback"],
	["Chords", "Structure · chord", "Brightness · excitation colour", "Position · pluck point"],
	["String + reverb", "Structure · dispersion", "Brightness · reverb tone", "Position · stereo, chorus"],
	["Comb", "Structure · chord", "Brightness · tone", "Position · burst length"]          // v3: not a Rings model
];
const SYNTH = ["Formant", "Chorus", "Reverb", "Formant 2", "Ensemble", "Reverb 2"];
const SHORT = ["Modal", "Sympa", "Inharm", "FM", "Chords", "Verb", "Comb"];   // short names for layout B (same as the Model tabs)
const SYNTH_HINTS = ["Structure · chord", "Brightness · harmonics", "Position · FX amount"];
const POLY = [1, 2, 4];
const SYNC = [null, "4n", "8n", "16n", null];

let model = 0, synth = 0, poly = 0, active = 0;
let note = 60, bendX = 0, bendRange = 2, transp = 0, fine = 0;
let bright = 0.5, velo = 0.5, noise = 0, lastVel = 100;
let matName = "-";                              // material (v4)
let freq = 48, strumMode = 0, width = 0.7, drywet = 1;

// ---------- model and hints ----------
function showModel() {
	const m = MODELS[model], syn = synth && model < 6;      // Synth does not apply to Comb
	const name = syn ? "Synth · " + SYNTH[model] : (model + 1) + " · " + m[0];
	const mat = !syn && model === 0 && matName !== "-";
	const h = mat ? [matName, "Brightness · high modes", "Position · where it is hit"] : syn ? SYNTH_HINTS : m.slice(1).map(t => KIND === "resonator" ? t.replace("excitation colour", "input filter") : t);
	outlet(1, "name", "set", name);
	outlet(1, "sname", "set", syn ? "S · " + SYNTH[model] : (model + 1) + " · " + SHORT[model]);
	outlet(1, "hint1", "set", h[0]);
	outlet(1, "hint1", "textcolor", mat ? [0.88, 0.88, 0.88, 1] : [0.55, 0.55, 0.55, 1]);
	outlet(1, "hint2", "set", h[1]);
	outlet(1, "hint3", "set", h[2]);
}
function sendModel() { if (model < 6) outlet(0, "model", model); outlet(0, "easter", synth); showModel(); combSetup(); }
function anything() {
	const a = arrayfromargs(arguments);
	const v = a.length ? Number(a[0]) : 0;
	switch (messagename) {
		case "model": if (Math.round(v) > 6) { outlet(4, "model", model); break; }   // the two empty cells of the tab
			model = clamp(Math.round(v), 0, 6); sendModel(); break;
		case "synth": synth = v ? 1 : 0; sendModel(); break;
		case "prev": outlet(4, "model", (model + 6) % 7); break;
		case "next": outlet(4, "model", (model + 1) % 7); break;
		case "cstruct": cstruct = v; combChord(); break;
		case "matname": matName = a.join(" "); showModel(); break;
		case "poly": poly = clamp(Math.round(v), 0, 2); active = 0; if (midi) midiSetup(); else { outlet(0, "polyphony", POLY[poly]); voices(); } break;
		case "note": if (midi) key(v, Number(a[1])); else if (a.length > 1 && Number(a[1]) > 0) play(v, Number(a[1])); break;
		case "mnote": if (midi) key(v, Number(a[1])); break;
		case "midi": midi = v ? 1 : 0; midiSetup(); break;
		case "gate": mgate = v ? 1 : 0; if (midi) midiSetup(); break;
		case "mtransp": mtransp = v; if (midi) tuneAll(); break;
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
	combPitch();
	if (midi) { tuneAll(); return; }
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
		strike(v);
	} else {
		freq = p; outlet(4, "freq", p);     // the Freq dial sends "freq" back
		strike(v);
	}
}
function strike(v) {
	if (model === 6) { outlet(6, "trig", ++trigN); if (midi) return; }
	if (KIND === "strings" && noise > 0) outlet(3, "noise", noise * v / 127);
	if (midi) { vox.forEach((x, i) => { if (x.on) hit(i); }); return; }   // Strum 1/4, 1/8, 1/16: all the notes
	outlet(3, "bang");
	active = (active + 1) % POLY[poly];
	voices();
}
function strumSetup() {
	if (KIND !== "resonator") return;
	outlet(2, "s7", strumMode === 0 && !midi ? 0 : 1);      // 0 = Rings detects the onsets, 1 = strum from the device
	const s = SYNC[strumMode];
	if (s) { outlet(4, "interval", s); outlet(4, "active", 1); }
	else outlet(4, "active", 0);
	outlet(6, "auto", strumMode === 0 && !midi ? 1 : 0);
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
	sleep.schedule(500);   // the three voices of MIDI From are on when the patch opens
}

// ---------- MIDI From (v2, written only for cex_audio_Resonator) ----------
// With the MIDI switch on, the notes of another track tune the resonator and strum it. Rings feeds its input to
// one voice at a time, so a held chord would not resonate: every note has a Rings of its own (outlet 5):
//   gate g (input of the main Rings) | v1..v3 <message> (the three [poly~ rs_voice 1]) | show set <note>
// Poly = number of notes. Gate on: the input is open only while the notes are held.
// Gate off: the last notes stay; a new note replaces the ones already released.
// Before the first note the main Rings stays on Freq (Gate off) or is silent (Gate on).
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
let midi = 0, mgate = 0, mtransp = 0, clock = 0, lastNote = -1, held = [];
const vox = [0, 1, 2, 3].map(() => ({ note: -1, on: 0, stamp: 0 }));
const open = [1, 0, 0, 0];                     // voices in use (the others are muted)
const sleep = new Task(function () { for (let i = 1; i < 4; i++) if (!open[i]) outlet(5, "v" + i, "mute", 1, 1); }, this);

function toVoice(i, m, v) { outlet(5, "v" + i, m, v); }
function tune(i) {
	const n = vox[i].note < 0 ? freq : vox[i].note + mtransp;      // the note is split between pot and FM inlet, as in pitch()
	const pot = clamp((n - 12) / 60, 0, 1), fm = clamp(n - 12 - 60 * pot + fine / 100, -48, 48);
	if (i === 0) { outlet(0, "frequency", pot); outlet(2, "fm", fm); }
	else { toVoice(i, "frequency", pot); toVoice(i, "fm", fm); }
}
function gates() {
	let n = 0;
	vox.forEach(v => { n += v.on; });
	const g = 1 / Math.sqrt(Math.max(1, n));
	vox.forEach((v, i) => { if (i === 0) outlet(5, "gate", v.on ? g : 0); else if (open[i]) toVoice(i, "gate", v.on ? g : 0); });
}
function openVoices(n) {                       // n Rings in use: a voice that wakes up starts clean
	for (let i = 1; i < 4; i++) {
		if (i < n && !open[i]) {
			toVoice(i, "polyphony", 2); toVoice(i, "polyphony", 1);      // clears what was still ringing
			outlet(5, "v" + i, "mute", 1, 0); toVoice(i, "out", 1);
			open[i] = 1;
		} else if (i >= n && open[i]) { toVoice(i, "gate", 0); toVoice(i, "out", 0); open[i] = 0; }
	}
	sleep.schedule(80);                        // always: at load the three voices are on and must be muted too
}
function hit(i) { if (i === 0) outlet(3, "bang"); else toVoice(i, "strum", 1); }
function start(i, p, strike) {
	const v = vox[i];
	v.note = p; v.on = 1; v.stamp = ++clock; lastNote = p; active = i;
	tune(i);
	if (model === 6) { combPitch(); if (strike) outlet(6, "trig", ++trigN); return; }
	if (strike) hit(i);
}
function key(p, vel) {
	const n = POLY[poly];
	held = held.filter(x => x !== p);
	let i = -1;
	for (let k = 0; k < n; k++) if (vox[k].on && vox[k].note === p) i = k;
	if (vel > 0) {
		held.push(p);
		if (i < 0) {                           // a released voice (the oldest), or the oldest held one
			const age = k => (vox[k].on && held.indexOf(vox[k].note) >= 0 ? 1e9 : 0) + vox[k].stamp;
			i = 0;
			for (let k = 1; k < n; k++) if (age(k) < age(i)) i = k;
		}
		for (let k = 0; k < n; k++) if (k !== i && held.indexOf(vox[k].note) < 0) vox[k].on = 0;
		start(i, p, 1);
	} else {
		if (i < 0) return;
		const wait = held.filter(x => !vox.some(v => v.on && v.note === x));   // held, but its voice was taken
		if (wait.length) start(i, wait[wait.length - 1], 0);
		else if (mgate) vox[i].on = 0;
	}
	gates(); voices(); show();
}
function midiSetup() {                         // after MIDI, Gate or Poly: rebuilds the voices from the held notes
	outlet(0, "polyphony", midi ? 1 : POLY[poly]);
	openVoices(midi ? POLY[poly] : 1);
	vox.forEach(v => { v.on = 0; v.note = -1; });
	active = 0;
	if (!midi) { held = []; lastNote = -1; vox[0].on = 1; pitch(); }
	else {
		const list = held.slice(-POLY[poly]);
		if (list.length) list.forEach((p, i) => start(i, p, 0));
		else if (!mgate) { vox[0].note = lastNote; vox[0].on = 1; tune(0); }
	}
	gates(); strumSetup(); voices(); show();
}
function tuneAll() {
	combPitch(); for (let i = 0; i < POLY[poly]; i++) if (vox[i].on || i === 0 || vox[i].note >= 0) tune(i); show(); }
function show() {
	const p = lastNote + mtransp;
	outlet(5, "show", "set", midi && lastNote >= 0 ? NAMES[((p % 12) + 12) % 12] + (Math.floor(p / 12) - 2) : "–");
}

// ---------- Comb (v3, written only for cex_audio_Resonator) ----------
// The 7th model is not Rings: a gen~ with two voices of 4 combs (Resonestor). Rings keeps its last model and gets
// no input. The note is the one of Freq + Fine, or the last MIDI note; Structure picks one of 17 chords.
const CHORDS = [[0,0.03125,0.125,0.03125,0.03125,12,12,4,4,3,3,2,4,3,4,3,4,4],[0,0.0625,0.25,7,12,24,7,7,7,7,7,7,7,7,7,7,7,7],[0,0.09375,0.375,7.03125,12.03125,36,19,12,11,10,12,12,12,14,14,16,16,16]];
let cstruct = 0.25, trigN = 0;
function plateau(tb, c) {                      // InterpolatePlateau of the Resonestor: a quick glide, then the chord
	const x = clamp(c, 0, 1) * 16, i = Math.min(16, Math.floor(x)), f = x - i, a = tb[i], b = tb[i + 1];
	return f < 0.5 ? a + (b - a) * f * 2 : b;
}
function combNote() { return midi && lastNote >= 0 ? lastNote + mtransp : freq; }
function combPitch() {
	const n = combNote() + fine / 100;
	outlet(6, "hz", 440 * Math.pow(2, (n - 69) / 12));
	combShow();
}
function combChord() {
	CHORDS.forEach((tb, k) => outlet(6, "s" + (k + 1), plateau(tb, cstruct)));
	combShow();
}
function combShow() {
	const n = Math.round(combNote()), st = [0].concat(CHORDS.map(tb => plateau(tb, cstruct)));
	const nm = p => NAMES[((p % 12) + 12) % 12] + (Math.floor(p / 12) - 2);
	outlet(6, "chord", "set", st.map(x => nm(n + Math.round(x))).join(" · "));
	outlet(6, "cinfo", "set", "chord " + (Math.min(16, Math.round(clamp(cstruct, 0, 1) * 16)) + 1) + "/17 · " + st.map(x => "+" + Math.round(x)).join(" "));
}
function combSetup() { outlet(6, "on", model === 6 ? 1 : 0); combChord(); combPitch(); }
