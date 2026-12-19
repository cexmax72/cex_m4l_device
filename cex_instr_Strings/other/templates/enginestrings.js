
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
