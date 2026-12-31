// mf_layout.js - cex_instr_ModFM (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,292,165],null,"",0],
	"panA1": [[296,2,98,165],null,"",0],
	"panA2": [[396,2,98,165],null,"",0],
	"panA3": [[496,2,98,165],null,"",0],
	"panA4": [[596,2,146,165],null,"",0],
	"panB0": [null,[2,2,394,165],"",0],
	"panB2": [null,[398,2,196,165],"",0],
	"panB3": [null,[596,2,146,165],"",0],
	"panBG": [[0,0,744,169],[0,0,744,169],"",0],
	"view": [[8,21,280,95],[8,21,382,141],"",0],
	"Freq 1": [[301,19,44,48],null,"",0],
	"Freq 2": [[301,68,44,48],null,"",0],
	"Freq 3": [[301,117,44,48],null,"",0],
	"Level 1": [[346,19,44,48],null,"",0],
	"Level 2": [[346,68,44,48],null,"",0],
	"Level 3": [[346,117,44,48],null,"",0],
	"Wide 1": [[187,117,44,48],null,"",0],
	"Wide 2": [[232,117,44,48],null,"",0],
	"Shift": [[7,117,44,48],null,"",0],
	"Track": [[52,117,44,48],null,"",0],
	"Sub": [[97,117,44,48],null,"",0],
	"Breath": [[142,117,44,48],null,"",0],
	"E Decay": [[401,19,44,48],null,"",0],
	"E Freq": [[446,19,44,48],null,"",0],
	"E Wide": [[401,68,44,48],null,"",0],
	"L Rate": [[446,68,44,48],null,"",0],
	"L Freq": [[401,117,44,48],null,"",0],
	"Detune": [[446,117,44,48],null,"",0],
	"Width": [[601,117,44,48],null,"",0],
	"Attack": [[501,19,44,48],null,"",0],
	"Decay": [[546,19,44,48],null,"",0],
	"Sustain": [[501,68,44,48],null,"",0],
	"Release": [[546,68,44,48],null,"",0],
	"Voices": [[602,40,65,14],null,"",0],
	"Coarse": [[501,117,44,48],null,"",0],
	"Fine": [[546,117,44,48],null,"",0],
	"Glide": [[646,117,44,48],null,"",0],
	"Level": [[691,117,44,48],[646,118,44,48],"",0],
	"Shuffle": [null,[602,41,134,30],"",0],
	"faders": [null,[404,21,185,141],"",0],
	"UI": [[700,4,38,14],[700,4,38,14],"",0],
	"Launchpad": [[602,22,134,14],[602,22,134,14],"",0],
	"lbl_0": [[6,4,66,16],null,"",0],
	"lbl_1": [[300,4,94,16],null,"",0],
	"lbl_2": [[400,4,52,16],null,"",0],
	"lbl_3": [[500,4,31,16],null,"",0],
	"lbl_4": [[600,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[402,4,80,16],"",0],
	"lbl_o": [null,[600,4,40,16],"",0]
};
const bankOf = {}, PATCHER = this.patcher;
let lay = 0;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const [a, b, k, on] = LAYOUT[name], r = lay ? b : a;
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r && (!k || (bankOf[k] || 0) === on) ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function bank(k, v) { bankOf[k] = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
