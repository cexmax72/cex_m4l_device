// od_layout.js - cex_instr_OrbitDrum: switches between layouts A (Edit), B (Performance) and C (Modulation, effects, outputs) (object [v8]).
// The controls are the same objects: only presentation_rect and hidden change. The eight Drop areas share
// the same place: only the one of the selected track is visible.
// Inlet 0: layout 0-2 | track 0-7. LAYOUT is written by other/genera_device.js.

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {};
// </LAYOUT>

let lay = 0, trk = 0;
const PATCHER = this.patcher;

function apply(only) {
	for (const name in LAYOUT) {
		if (only && name.indexOf(only) !== 0) continue;
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const r = LAYOUT[name][lay], show = r && (name.indexOf("drop") !== 0 || name === "drop" + trk);
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", show ? 0 : 1);
	}
}
function layout(v) { lay = Math.max(0, Math.min(2, v)); apply(); }
function track(v) { trk = v; apply("drop"); }
function loadbang() { apply(); }
