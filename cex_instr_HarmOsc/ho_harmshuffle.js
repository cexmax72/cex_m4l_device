// ho_harmshuffle.js - cex_instr_HarmOsc (from cex_instr_TideOsc/other/templates/harmshuffle.js)
// Auto Shuffle menu and the hint under Width (object [v8]).
// Width puts Main on one side and Perm on the other, so it needs both of them, or Unison (the second copy is mirrored).
// Inlet 0: auto <0 off, 1 note, 2..6 = 1/1 .. 1/16> | main v | perm v | width v | unison 0/1
// Outlets: 0 length of the cycle (to [phasor~ @lock 1]) | 1 on 0/1 (to the gen~) | 2 1 = a Shuffle at every note | 3 set <hint>

autowatch = 1;
inlets = 1;
outlets = 4;

const DIV = ["1n", "2n", "4n", "8n", "16n"];
const v = { main: 0, perm: 1, width: 0, unison: 0 };
let shown = null;

function hint() {
	let t = "";
	if (v.width > 0 && !v.unison) t = v.main <= 0 ? "raise Main" : v.perm <= 0 ? "raise Perm" : "";
	if (t !== shown) { shown = t; outlet(3, "set", t); }
}
function anything() {
	const x = arrayfromargs(arguments)[0];
	if (messagename === "auto") {
		const a = Math.round(x);
		if (a > 1) outlet(0, DIV[Math.min(a - 2, 4)]);
		outlet(1, "on", a > 1 ? 1 : 0);
		outlet(2, a === 1 ? 1 : 0);
	} else if (messagename in v) { v[messagename] = x; hint(); }
}
