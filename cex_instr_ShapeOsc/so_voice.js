// so_voice.js - cex_instr_ShapeOsc
// Note logic of one voice inside [poly~ so_voice] (object [v8]).
// Pitch = MIDI note + Coarse + Fine + pitch bend, with glide. vb.mi.brds~ has no envelope and no VCA,
// so the voice adds them. Two line~: "env" (0..1, also modulates Timbre and Color) and "vca" (output gain).
//   ADSR (0):   vca = env x velocity (classic envelope on the gate);
//   Strike (1): the model shapes the sound (plucks, drums); vca opens at once, Release closes it on note off;
//   Drone (2):  vca always open, notes change only the pitch (and strike, and the env modulation).
// Every note sends a strike (bang) to Braids: the percussive models need it, the others ignore it.
//
// v3: Pitch Env. Every note (not legato) starts outlet 6 at 1 and brings it to 0 in Decay ms; the patch
// makes it x^3 (a fast fall, then slower) and multiplies it by Amount in semitones.
// Inlet 0: pdec ms (v3) | play p v | legato p | off | coarse st | fine ct | bend st | glide ms | velo 0..1
//          | place <pan -1..1> <gain> <offset> (v2, from so_alloc.js)
//          | att ms | dec ms | sus 0..1 | rel ms | mode 0/1/2
// Outlets: 0 pitch "<target> <ms>" for [line] | 1 bang (strike) | 2 env segments for [line~]
//          3 vca segments for [line~] | 4, 5 left and right gain of the voice in a chord, for [line~]
//          6 Pitch Env segments for [line~] (v3)

autowatch = 1;
inlets = 1;
outlets = 8;

let curNote = 60, coarseSt = 0, fineCt = 0, bendSt = 0, glideMs = 0, veloAmt = 0.5;
let attMs = 2, decMs = 300, susV = 0.7, relMs = 200, envMode = 0;
let lastVel = 100, gateOn = 0, pdecMs = 80;

function velGain(v) { return 1 - veloAmt + veloAmt * (v / 127); }
function pitch(ms) { outlet(0, curNote + coarseSt + fineCt / 100 + bendSt, ms); }

function play(p, v) {
	wake();
	const slide = gateOn && glideMs > 0;
	curNote = p; lastVel = v; gateOn = 1;
	pitch(slide ? glideMs : 0);
	const g = velGain(v);
	outlet(6, 1, 0, 0, pdecMs);
	outlet(1, "bang");
	if (envMode === 0) {
		outlet(2, 1, attMs, susV, decMs);
		outlet(3, g, attMs, g * susV, decMs);
	} else {
		outlet(2, 1, attMs, 0, decMs);          // AD, for the modulation only
		outlet(3, envMode === 2 ? 1 : g, 2);
	}
}
function legato(p) { curNote = p; pitch(glideMs); }
function off() {
	gateOn = 0;
	if (envMode === 0) { outlet(2, 0, relMs); outlet(3, 0, relMs); }
	else if (envMode === 1) outlet(3, 0, relMs);
}
function place(p, g) {
	outlet(4, g * Math.sqrt(1 - p), 10);
	outlet(5, g * Math.sqrt(1 + p), 10);
}
function coarse(v) { coarseSt = v; pitch(0); }
function fine(v) { fineCt = v; pitch(0); }
function bend(v) { bendSt = v; pitch(0); }
function glide(v) { glideMs = Math.max(0, v); }
function velo(v) { veloAmt = v; }
function att(v) { attMs = Math.max(0.5, v); }
function dec(v) { decMs = Math.max(1, v); }
function sus(v) { susV = Math.max(0, Math.min(1, v)); }
function rel(v) { relMs = Math.max(1, v); }
function pdec(v) { pdecMs = Math.max(1, v); }
function mode(v) {
	envMode = Math.max(0, Math.min(2, Math.round(v)));
	if (envMode === 2) { wake(); outlet(3, 1, 20); }
	else if (!gateOn) { outlet(3, 0, 20); outlet(2, 0, 20); }
}
function loadbang() { pitch(0); outlet(6, 0, 0); outlet(2, 0, 0); outlet(3, envMode === 2 ? 1 : 0, 0); }

// ---- rest (added by riposo.js): the engine is off while the voice is silent
// "silent" comes 4 times a second from the voice patch. Outlet 7: 0 = engine on, 1 = off, to [mute~].
let wokeAt = 0, engineOff = 0;
function wake() { wokeAt = Date.now(); engineOff = 0; outlet(7, 0); }
function silent() {
	if (gateOn || Date.now() - wokeAt < 500) return;
	engineOff = 1;
	outlet(7, 1);
}
