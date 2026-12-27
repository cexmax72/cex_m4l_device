// sh_layout.js - cex_audio_Shatter: shows the Live controls of the layout A or B and of the page Effect or Setup ([v8]).
// Inlet 0: layout 0-1 | tab 0-1. LAYOUT is written by other/genera_device.js: [rect in A, rect in B, only in Setup]

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"Steps": [[236,3,56,15],null],
	"Rate": [[295,3,48,15],null],
	"Mix num": [[372,3,46,15],null],
	"Pattern": [null,[4,3,55,15]],
	"Launchpad": [[542,3,66,15],[542,3,66,15]],
	"UI": [[611,3,50,15],[611,3,50,15]],
	"mtype": [[554,39,102,16],null,1],
	"mchan": [[554,57,102,16],null,1],
	"Trigger": [[554,75,102,15],null,1],
	"Quantize": [[554,93,102,15],null,1],
	"Loop": [[554,111,102,15],null,1],
	"Seed": [[554,129,102,15],null,1],
	"Level": [[554,146,102,15],null,1]
};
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
