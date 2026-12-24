// mv_voice.js - cex_instr_MacroVoice
// Note logic of one voice inside [poly~ mv_voice] (object [v8]).
// Pitch = MIDI note + Freq (semitones) + pitch bend, with glide. Two gate modes for the Plaits LPG:
//   Ping (0): the trigger fires the internal decay envelope (LEVEL unpatched), velocity scales the output;
//   Hold (1): LEVEL is patched with a gate envelope (velocity = level), so the note sustains while held.
//
// Inlet 0: play p v | legato p | off | freq st | bend st | glide ms | mode 0/1 | velo 0..1 | decay 0..1
// The trigger inlet of Plaits gets a gate (high while the note is held), not a click: the 6-op FM engines
// (DX7 style) use it as the note gate, the other engines only need its rising edge.
// Outlets: 0 pitch "<target> <ms>" for [line] | 1 gate segments for [line~] | 2 level "<target> <ms>" for [line~]
//          3 int 0/1 = level patched (to vb.mi.plts~ inlet 7) | 4 gain "<target> <ms>" for [line~]

autowatch = 1;
inlets = 1;
outlets = 6;

let curNote = 60, freqSt = 0, bendSt = 0, glideMs = 0, gateMode = 0, veloAmt = 0.8, decayV = 0.33;
let lastVel = 100, gateOn = 0;

function velGain(v) { return 1 - veloAmt + veloAmt * (v / 127); }
function pitch(ms) { outlet(0, curNote + freqSt + bendSt, ms); }
function releaseMs() { return 20 + decayV * decayV * 4000; }

function play(p, v) {
	wake();
	const slide = gateOn && glideMs > 0;
	curNote = p; lastVel = v; gateOn = 1;
	pitch(slide ? glideMs : 0);
	const g = velGain(v);
	if (gateMode) { outlet(2, g, 3); outlet(4, 1, 5); }
	else outlet(4, g, 5);
	outlet(1, 0, 0, 0, 1, 1, 0);   // 1 ms low (a new rising edge even if the gate was high), then high
}
function legato(p) {
	curNote = p;
	pitch(glideMs);
}
function off() {
	gateOn = 0;
	outlet(1, 0, 0);
	if (gateMode) outlet(2, 0, releaseMs());
}
function freq(v) { freqSt = v; pitch(0); }
function bend(v) { bendSt = v; pitch(0); }
function glide(v) { glideMs = Math.max(0, v); }
function velo(v) { veloAmt = v; }
function decay(v) { decayV = v; }
function mode(v) {
	gateMode = v ? 1 : 0;
	outlet(3, gateMode);
	if (gateMode) { outlet(2, gateOn ? velGain(lastVel) : 0, 5); outlet(4, 1, 5); }
	else outlet(4, velGain(lastVel), 5);
}
function loadbang() { outlet(3, gateMode); outlet(4, 1, 0); pitch(0); }

// ---- rest (added by riposo.js): the engine is off while the voice is silent
// "silent" comes 4 times a second from the voice patch. Outlet 5: 0 = engine on, 1 = off, to [mute~].
let wokeAt = 0, engineOff = 0;
function wake() { wokeAt = Date.now(); engineOff = 0; outlet(5, 0); }
function silent() {
	if (gateOn || Date.now() - wokeAt < 1500) return;
	engineOff = 1;
	outlet(5, 1);
}
