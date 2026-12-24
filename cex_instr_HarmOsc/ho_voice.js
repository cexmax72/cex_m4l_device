// ho_voice.js - cex_instr_HarmOsc (from cex_instr_ModalVoice/mo_voice.js)
// Note logic of one voice inside [poly~ ho_voice] (object [v8]).
// The oscillator has no envelope of its own: the voice drives two [adsr~] (amp and mod) and
// sends the pitch (MIDI note + Transp + Fine + pitch bend) to a [line~], with glide.
//
// Inlet 0: play p v | legato p | off | transp st | fine ct | bend st | glide ms | velo 0..1
//          | place <pan -1..1> <gain> <offset> | width 0..1 | autonote 0/1
// Outlets: 0 pitch "<target> <ms>" for [line~] | 1 amp trigger (velocity level, 0 = release)
//          2 mod trigger (1, 0 = release)
//          3 Main left and Perm right, 4 Main right and Perm left, 5 the centre: gains, "<target> <ms>" for [line~]
//          6 req <n>: a Shuffle at this note (Auto Shuffle = Note)

autowatch = 1;
inlets = 1;
outlets = 8;

let curNote = 60, transpSt = 0, fineCt = 0, bendSt = 0, glideMs = 0, veloAmt = 0.5;
let gateOn = 0, side = 1, gain = 1, widthAmt = 0, autoOn = 0, req = 0;

function pitch(ms) { outlet(0, curNote + transpSt + fineCt / 100 + bendSt, ms); }

function play(p, v) {
	wake();
	const slide = gateOn && glideMs > 0;
	curNote = p;
	pitch(slide ? glideMs : 0);
	outlet(2, 1);
	outlet(1, 1 - veloAmt + veloAmt * (v / 127));
	if (autoOn) outlet(6, "req", ++req);
	gateOn = 1;
}
function legato(p) { curNote = p; pitch(glideMs); }
function off() { gateOn = 0; outlet(2, 0); outlet(1, 0); }
function transp(v) { transpSt = v; pitch(0); }
function fine(v) { fineCt = v; pitch(0); }
function bend(v) { bendSt = v; pitch(0); }
function glide(v) { glideMs = Math.max(0, v); }
function velo(v) { veloAmt = v; }
// equal power: with Width 0 both gains are 1, as in v1
function gains() {
	outlet(3, gain * Math.sqrt(1 + side * widthAmt), 10);
	outlet(4, gain * Math.sqrt(1 - side * widthAmt), 10);
	outlet(5, gain, 10);
}
function place(p, g) { side = p > 0 ? -1 : 1; gain = g; gains(); }
function width(v) { widthAmt = Math.max(0, Math.min(1, v)); gains(); }
function autonote(v) { autoOn = v; }
function loadbang() { pitch(0); }

// ---- rest (added by riposo.js): the engine is off while the voice is silent
// "silent" comes 4 times a second from the voice patch. Outlet 7: 0 = engine on, 1 = off, to [mute~].
let wokeAt = 0, engineOff = 0;
function wake() { wokeAt = Date.now(); engineOff = 0; outlet(7, 0); }
function silent() {
	if (gateOn || Date.now() - wokeAt < 500) return;
	engineOff = 1;
	outlet(7, 1);
}
// a Shuffle while the engine is off: engine on for a moment (nothing sounds) and the Shuffle again
const again = new Task(function () { outlet(6, "req", ++req); }, this);
function missed() {
	if (!engineOff) return;
	wake();
	again.cancel();
	again.schedule(30);
}
