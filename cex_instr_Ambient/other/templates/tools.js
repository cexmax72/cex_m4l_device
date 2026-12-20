// am_tools.js - cex_instr_Ambient: buttons and the "Conductor found" text (object [v8])
// Inlet 0: scatter | rhythm | driftb (button) | Drift v | link 0-4 | hello (from the Conductor, every second) | tick (every second)
// Outlets: 0 <control> v | 1 text | 2 colours of the Drift button

autowatch = 1;
inlets = 1;
outlets = 3;

const rnd = (a, b) => a + (b - a) * Math.random();
let drift = 0.25, last = 0.25, link = 0, seen = 0, shown = "";

function scatter() {
	outlet(0, "Wave", rnd(0, 1));
	outlet(0, "Size", 150 * Math.pow(40, Math.random()));
	outlet(0, "Density", rnd(4, 26));
	outlet(0, "Spray", rnd(0.1, 0.9));
	outlet(0, "Pitch", Math.random() < 0.8 ? rnd(0, 20) : rnd(20, 70));
}
function rhythm() {
	[[3, 7], [3, 9], [5, 11], [1, 5]].forEach(([a, b], i) => {
		const n = Math.floor(rnd(7, 17)), k = Math.min(n - 1, Math.floor(rnd(a, b + 1)));
		outlet(0, ["Low", "Mid", "Tick", "Air"][i] + "_N", n);
		outlet(0, ["Low", "Mid", "Tick", "Air"][i] + "_K", k);
	});
}
function Drift(v) {
	drift = v;
	if (v > 0) last = v;
	["bgcolor", "activebgcolor"].forEach(k => outlet(2, [k].concat(v > 0 ? [0.94, 0.66, 0.12, 1] : [0.27, 0.27, 0.28, 1])));
	["textcolor", "activetextcolor"].forEach(k => outlet(2, [k].concat(v > 0 ? [0.12, 0.09, 0.02, 1] : [0.72, 0.72, 0.72, 1])));
}
function driftb() { outlet(0, "Drift", drift > 0 ? 0 : last); }
function say() {
	const t = link === 0 ? "Link off" : seen > 0 ? "Conductor found" : "No Conductor on " + link;
	if (t !== shown) { shown = t; outlet(1, t); }
}
function setlink(v) { link = v; seen = 0; say(); }
function hello() { seen = 3; say(); }
function tick() { if (seen > 0) seen--; say(); }
