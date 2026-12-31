// cy_map.js - cex_midi_Cycles (from cex_midi_Conductor/cd_map.js; generated from other/templates/map.js: edit the template)
// One Map slot for each ring (object [v8]). Each slot has a [live.map] (picks a parameter with the mouse) and a
// [live.modulate~] with persistent mapping (Live saves the target with the set).
// Click on a slot button: free -> start mapping; mapping -> cancel; mapped -> unmap.
// Inlet 0:
//   init                  from live.thisdevice: asks the 4 live.modulate~ for their saved target
//   click <n> <v>         slot button n (1-4); v = 0 is ignored (button release)
//   picked <n> id <x>     live.map n chose a parameter
//   mapping <n> <0/1>     live.map n started/stopped listening
//   cur <n> id <x>        live.modulate~ n reports its target (after getid)
// Outlets:
//   0: <n> <msg...>       to live.map n (1 = start, cancel)
//   1: <n> id <x>         to the right inlet of live.modulate~ n (sets the target, 0 = none)
//   2: <n> <text>         name shown in slot n
//   4: <n> <r g b a>      colour of the number: grey = free, else the colour of the ring
//   3: <n> getid          to the left inlet of live.modulate~ n

autowatch = 1;
inlets = 1;
outlets = 5;

const N = 4, ids = new Array(N).fill(0), listening = new Array(N).fill(0);
const COL = [[0.18, 0.7, 0.55, 1], [0.37, 0.69, 0.86, 1], [0.56, 0.53, 0.91, 1], [0.9, 0.54, 0.66, 1]], FREE = [0.27, 0.27, 0.28, 1];

function paramName(x) {
	try {
		const p = new LiveAPI("id " + x);
		if (!p || p.id == 0) return "Map a parameter";
		const n = String(p.get("name"));
		return n.length > 18 ? n.slice(0, 17) + "." : n;
	} catch (e) { return "Mapped"; }
}
function show(i) {
	outlet(4, [i + 1].concat(ids[i] || listening[i] ? COL[i] : FREE));
	outlet(2, i + 1, listening[i] ? "click a param" : (ids[i] ? paramName(ids[i]) : "Map a parameter"));
}
function init() {
	for (let i = 0; i < N; i++) outlet(3, i + 1, "getid");
}
function click(n, v) {
	if (v === 0) return;
	const i = (n | 0) - 1;
	if (i < 0 || i >= N) return;
	if (listening[i]) { outlet(0, n, "cancel"); listening[i] = 0; show(i); return; }
	if (ids[i]) { ids[i] = 0; outlet(1, n, "id", 0); show(i); return; }
	for (let k = 0; k < N; k++) if (listening[k]) { outlet(0, k + 1, "cancel"); listening[k] = 0; show(k); }
	listening[i] = 1; show(i);
	outlet(0, n, 1);
}
function picked(n, word, x) {
	const i = (n | 0) - 1;
	if (i < 0 || i >= N) return;
	listening[i] = 0;
	ids[i] = x | 0;
	outlet(1, n, "id", ids[i]);
	show(i);
}
function mapping(n, v) {
	const i = (n | 0) - 1;
	if (i < 0 || i >= N) return;
	if (!v && listening[i]) { listening[i] = 0; show(i); }
}
function cur(n, word, x) {
	const i = (n | 0) - 1;
	if (i < 0 || i >= N) return;
	ids[i] = x | 0;
	show(i);
}
