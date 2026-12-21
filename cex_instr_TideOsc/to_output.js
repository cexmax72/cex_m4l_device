// to_output.js - cex_instr_TideOsc (template cex_instr_TideOsc/other/templates/tideoutput.js, v3)
// Output Off / Chord / Phase, and Shift: the chord (with the LFO > Shift, sampled) or the phase shift.
// Inlet:  mode 0..2 | shift -10..10 | lfo -1..1 (the LFO, sampled) | depth -1..1 (LFO > Shift)
// Outlets: 0 chord 0/1 (allocator) | 1 chord set -10..10 (to [+ 10]: allocator and chord name)
//          2 "set <text>" (name in Phase mode) | 3 phase 0/1 (voices) | 4 shift of cex.tide4~ (0.5 = none,
//          6 degrees between the copies for each step of Shift: 60 at 10; at 90 the four copies would cancel out) | 5 "active 0/1" for the Detune dial

autowatch = 1;
inlets = 1;
outlets = 6;

let mode = 0, shift = 4, lfo = 0, depth = 0, lastSet = null, lastMode = null;

function anything() {
	const v = Number(arguments[0]) || 0;
	switch (messagename) {
	case "mode": mode = Math.round(v); update(true); break;
	case "shift": shift = v; update(true); break;
	case "lfo": lfo = v; update(false); break;
	case "depth": depth = v; update(false); break;
	}
}

function update(force) {
	const ph = mode === 2 ? 1 : 0;
	if (mode !== lastMode) {
		lastMode = mode; lastSet = null; force = true;
		outlet(3, ph); outlet(0, mode === 1 ? 1 : 0); outlet(5, "active", ph ? 0 : 1);
	}
	if (ph) {
		if (force) { outlet(4, 0.5 + shift * 0.025); outlet(2, "set", "Phase " + Math.round(Math.abs(shift) * 6) + "\u00b0"); }
		return;
	}
	const s = Math.max(-10, Math.min(10, Math.round(shift + lfo * depth * 10)));
	if (s !== lastSet || force) { lastSet = s; outlet(1, s); }
}
