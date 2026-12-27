// sh_layout.js - cex_audio_Shatter: shows the Live controls of the layout A or B and of the page Effect or Setup ([v8]).
// Inlet 0: layout 0-1 | tab 0-1. LAYOUT is written by other/genera_device.js: [rect in A, rect in B, only in Setup]

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {};
// </LAYOUT>
let lay = 0, page = 0;
const PATCHER = this.patcher;
function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const r = LAYOUT[name][lay], show = r && (!LAYOUT[name][2] || page === 1);
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", show ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function tab(v) { page = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
