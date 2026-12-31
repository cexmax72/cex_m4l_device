// cy_part.js - cex_midi_CyclePart (generated from other/templates/part.js): says whether a cex_midi_Cycles is heard on the chosen Link (object [v8])
// Inlet 0: hello (cex_midi_Cycles sends it every second) | link <0-3> | tick
// Outlet 0: text      Outlet 1: light 0/1

autowatch = 1;
inlets = 1;
outlets = 2;

let last = 0, l = 0, shown = "";

function tick() {
	const on = Date.now() - last < 2600 ? 1 : 0, s = on ? "Cycles found" : "No Cycles on Link " + (l + 1);
	if (s === shown) return;
	shown = s;
	outlet(1, on);
	outlet(0, s);
}
function hello() { last = Date.now(); tick(); }
function link(v) { l = Math.round(v); last = 0; shown = ""; tick(); }
