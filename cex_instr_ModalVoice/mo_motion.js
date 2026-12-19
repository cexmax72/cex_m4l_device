// mo_motion.js - cex_instr_ModalVoice v2 (object [v8] in the main patch)
// Rate of the LFO, name of the chord of the Strings model, Space and Freeze.
// The LFO phasor runs over FOUR cycles (other/motion.genexpr), so its rate is a quarter of the dial, or a length
// of four note values in ticks (480 = one quarter note) locked to Live's transport with "lock 1" (with the lock on, [phasor~] stands still when it gets Hz).
// Inlet 0: rate <Hz> | div <index> | sync 0/1 | model n | geo v | lfo v (Geometry offset of the LFO, every 60 ms)
//          space v | freeze 0/1 | init (send everything again)
// Outlets: 0 to [phasor~] | 1 "active" for the LFO dial | 2 "active" for the Div menu
//          3 set <chord> (text under the models) | 4 chord <text> (to the XY pad) | 5 Space for the voices

autowatch = 1;
inlets = 1;
outlets = 6;

const TICKS = [1920, 960, 480, 240, 120, 60, 640, 320, 160, 80, 1440, 720, 360];   // same order as the Div menu
// the 11 chords of the Strings model of Elements (elements/dsp/voice.cc), from Geometry 0 to 1
const CHORDS = ["octaves", "min 7", "minor", "min add9", "min add11", "fifths", "maj add11", "maj add9", "major", "maj 7", "sus 4"];
let hz = 0.3, div = 2, sync = 0, model = 0, geo = 0.4, off = 0, space = 0.6, freeze = 0, idx = 4, shown = null;

function rateOut() {
	outlet(0, "lock", sync);
	if (sync) outlet(0, TICKS[Math.max(0, Math.min(TICKS.length - 1, div))] * 4, "ticks");
	else outlet(0, hz / 4);
	outlet(2, "active", sync);
	outlet(1, "active", sync ? 0 : 1);
}
// Space: above 1.1 (inside the object) the reverb is frozen; 1.03 x 0.98 in the voice reaches it, the dial does not
function spaceOut() { outlet(5, freeze ? 1.03 : space); }
// same rounding and hysteresis as the object
function chord() {
	const c = Math.max(0, Math.min(1, geo + off)) * 10;
	idx = Math.max(0, Math.min(10, Math.floor(c + (c > idx ? -0.1 : 0.1) + 0.5)));
	const t = model === 2 ? CHORDS[idx] : "";
	if (t === shown) return;
	shown = t;
	if (model === 2) outlet(3, "set", t);
	outlet(4, "chord", t);
}
function init() { shown = null; rateOut(); spaceOut(); chord(); }
function anything() {
	const v = arrayfromargs(arguments)[0];
	switch (messagename) {
		case "rate": hz = v; if (!sync) rateOut(); break;
		case "div": div = v | 0; if (sync) rateOut(); break;
		case "sync": sync = v ? 1 : 0; rateOut(); break;
		case "model": model = Math.round(v); shown = null; chord(); break;
		case "geo": geo = v; chord(); break;
		case "lfo": off = v; chord(); break;
		case "space": space = v; if (!freeze) spaceOut(); break;
		case "freeze": freeze = v ? 1 : 0; spaceOut(); break;
	}
}
