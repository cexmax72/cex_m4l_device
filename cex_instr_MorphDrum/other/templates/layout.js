// md_layout.js - cex_instr_MorphDrum: switches between layouts A (Panel) and B (Performance) (object [v8]).
// The controls are the same objects: only presentation_rect and hidden change.
// Inlet 0: layout 0-1. LAYOUT is written by other/genera_device.js.

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {};
// </LAYOUT>

let lay = 0;
const PATCHER = this.patcher;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const r = LAYOUT[name][lay];
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
