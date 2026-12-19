// cm_modesay.js - cex_audio_CrossMod (from cex_audio_Filter/other/templates/modesay.js)
// Names that follow the mode (object [v8]): the dials Algo and Timbre, the value next to them, two lines of help,
// and which controls are lit.
// Inlet 0: mode <0..4> | algo <0..1> | zone <name> (algorithm of X-Mod)
// Outlets: 0 value next to the dials | 1, 2 help lines | 3 dial Algo | 4 dial Timbre | 5 Doppler controls | 6 Noise

autowatch = 1;
inlets = 1;
outlets = 7;

const M = [
	{ d: ["Algo", "Timbre"], h: ["", ""] },
	{ d: ["Shift", "Band"], h: ["Shift · 0.5 = none", "Carrier feedback · Modulator mix"] },
	{ d: ["X", "Y"], h: ["X · left / right", "Y · behind / front"] },
	{ d: ["Order", "Drive"], h: ["Order · 1 to 16", "Drive · 0.5 = 0 dB"] },
	{ d: ["Bits", "Logic"], h: ["Bits · 16 to 1", "Logic · clean, AND, XOR"] }
];
let mode = 0, algo = 0.25, zone = "Fold", last = "";

function value() {
	const t = mode === 0 ? zone : mode === 1 ? "Shift" : mode === 2 ? "Doppler"
		: mode === 3 ? "Order " + (1 + 15 * algo).toFixed(1) : (16 - 15 * algo).toFixed(1) + " bit";
	if (t !== last) { last = t; outlet(0, "set", t); }
}
function anything() {
	const v = arrayfromargs(arguments)[0];
	if (messagename === "mode") {
		mode = Math.max(0, Math.min(4, v | 0));
		const m = M[mode];
		outlet(1, "set", m.h[0]); outlet(2, "set", m.h[1]);
		outlet(3, "_parameter_shortname", m.d[0]); outlet(4, "_parameter_shortname", m.d[1]);
		outlet(5, "active", mode === 2 ? 1 : 0); outlet(6, "active", mode === 0 ? 1 : 0);
	} else if (messagename === "algo") algo = +v;
	else if (messagename === "zone") zone = String(v);
	else return;
	value();
}
