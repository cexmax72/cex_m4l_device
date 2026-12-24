// mo_voice.js - cex_instr_ModalVoice
// Note logic of one voice inside [poly~ mo_voice] (object [v8]).
// vb.mi.elmnts~ has one voice and its own envelope (Contour): the voice only sends the pitch,
// the gate and the strength. Pitch = MIDI note + Transp + Fine + pitch bend, with glide.
// The gate needs a rising edge between two blocks: when a held voice is retriggered (steal, or the same
// note again) the gate goes to 0 and back to 1 after 4 ms.
//
// Inlet 0: play p v | legato p | off | transp st | fine ct | bend st | glide ms | velo 0..1
// Outlets: 0 pitch "<target> <ms>" for [line] | 1 gate (play 0/1) | 2 strength -1..1 for [sig~]
//          3 level of the WAV strike | 4 bang = play the WAV (v2)

autowatch = 1;
inlets = 1;
outlets = 6;

let curNote = 60, transpSt = 0, fineCt = 0, bendSt = 0, glideMs = 0, veloAmt = 0.5;
let gateOn = 0;
const retrig = new Task(function () { if (gateOn) outlet(1, "play", 1); }, this);

function pitch(ms) { outlet(0, curNote + transpSt + fineCt / 100 + bendSt, ms); }

function play(p, v) {
	wake();
	const slide = gateOn && glideMs > 0;
	curNote = p;
	pitch(slide ? glideMs : 0);
	// strength 0..1 -> input -1..1 (the object maps it back: s = cv * 0.5 + 0.5)
	const s = 1 - veloAmt + veloAmt * (v / 127);
	outlet(2, 2 * s - 1);
	if (gateOn) { outlet(1, "play", 0); retrig.cancel(); retrig.schedule(4); }
	else outlet(1, "play", 1);
	gateOn = 1;
	outlet(3, s * s);
	outlet(4, "bang");
}
function legato(p) { curNote = p; pitch(glideMs); }
function off() { gateOn = 0; retrig.cancel(); outlet(1, "play", 0); }
function transp(v) { transpSt = v; pitch(0); }
function fine(v) { fineCt = v; pitch(0); }
function bend(v) { bendSt = v; pitch(0); }
function glide(v) { glideMs = Math.max(0, v); }
function velo(v) { veloAmt = v; }
function loadbang() { pitch(0); outlet(1, "play", 0); outlet(2, 0); }

// ---- rest (added by riposo.js): the engine is off while the voice is silent
// "silent" comes 4 times a second from the voice patch. Outlet 5: 0 = engine on, 1 = off, to [mute~].
let wokeAt = 0, engineOff = 0;
function wake() { wokeAt = Date.now(); engineOff = 0; outlet(5, 0); }
function silent() {
	if (gateOn || Date.now() - wokeAt < 1500) return;
	engineOff = 1;
	outlet(5, 1);
}
