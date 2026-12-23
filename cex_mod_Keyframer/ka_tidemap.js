// ka_tidemap.js - cex_audio_Keyframer (from cex_audio_Filter/other/templates/tidemap.js)
// The 4 Map slots (object [v8]). Each slot has a [live.map] (picks a parameter with the mouse) and a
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
//   3: <n> getid          to the left inlet of live.modulate~ n

autowatch = 1;
inlets = 1;
outlets = 4;

const ids = [0, 0, 0, 0, 0], listening = [0, 0, 0, 0, 0]   /* slot 5: the trigger */;

function paramName(x) {
	try {
		const p = new LiveAPI("id " + x);
		if (!p || p.id == 0) return "Map";
		let n = String(p.get("name"));
		const parent = new LiveAPI(p.get("canonical_parent"));
		let d = parent && parent.id != 0 ? String(parent.get("name")) : "";
		if (d.length > 9) d = d.slice(0, 8) + ".";
		const s = d ? d + " · " + n : n;
		return s.length > 20 ? s.slice(0, 19) + "." : s;
	} catch (e) { return "Mapped"; }
}
function show(i) {
	outlet(2, i + 1, listening[i] ? "click a parameter" : (ids[i] ? paramName(ids[i]) : "Map"));
}
function init() {
	for (let i = 0; i < 5; i++) outlet(3, i + 1, "getid");
}
function click(n, v) {
	if (v === 0) return;
	const i = (n | 0) - 1;
	if (i < 0 || i > 4) return;
	if (listening[i]) { outlet(0, n, "cancel"); listening[i] = 0; show(i); return; }
	if (ids[i]) { ids[i] = 0; outlet(1, n, "id", 0); show(i); return; }
	for (let k = 0; k < 5; k++) if (listening[k]) { outlet(0, k + 1, "cancel"); listening[k] = 0; show(k); }
	listening[i] = 1; show(i);
	outlet(0, n, 1);
}
function picked(n, word, x) {
	const i = (n | 0) - 1;
	if (i < 0 || i > 4) return;
	listening[i] = 0;
	ids[i] = x | 0;
	outlet(1, n, "id", ids[i]);
	show(i);
}
function mapping(n, v) {
	const i = (n | 0) - 1;
	if (i < 0 || i > 4) return;
	if (!v && listening[i]) { listening[i] = 0; show(i); }
}
function cur(n, word, x) {
	const i = (n | 0) - 1;
	if (i < 0 || i > 4) return;
	ids[i] = x | 0;
	show(i);
}
