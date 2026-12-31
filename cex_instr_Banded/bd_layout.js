// bd_layout.js - cex_instr_Banded (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,252,165],null,"",0],
	"panA1": [[256,2,53,165],null,"",0],
	"panA2": [[311,2,53,165],null,"",0],
	"panA3": [[366,2,98,165],null,"",0],
	"panA4": [[466,2,104,165],null,"",0],
	"panB0": [null,[2,2,205,165],"",0],
	"panB1": [null,[209,2,88,165],"",0],
	"panB2": [null,[299,2,165,165],"",0],
	"panB3": [null,[466,2,104,165],"",0],
	"panBG": [[0,0,572,169],[0,0,572,169],"",0],
	"view": [[8,21,240,95],[8,21,193,141],"",0],
	"Material": [[7,122,58,15],null,"",0],
	"To": [[7,141,58,15],null,"",0],
	"Morph": [[69,117,44,48],null,"",0],
	"Inharm": [[114,117,44,48],null,"",0],
	"Decay T": [[159,117,44,48],null,"",0],
	"Damp": [[204,117,44,48],null,"",0],
	"Choke": [[208,4,42,14],[472,74,92,30],"",0],
	"Strike": [[261,19,44,48],null,"",0],
	"Hard": [[261,68,44,48],null,"",0],
	"Position": [[261,117,44,48],null,"",0],
	"Bow": [[316,19,44,48],null,"",0],
	"Pressure": [[316,68,44,48],null,"",0],
	"Speed": [[316,117,44,48],null,"",0],
	"Attack": [[371,19,44,48],null,"",0],
	"Release": [[416,19,44,48],null,"",0],
	"Width": [[371,117,44,48],null,"",0],
	"Voices": [[472,40,44,14],null,"",0],
	"Coarse": [[371,68,44,48],null,"",0],
	"Fine": [[416,68,44,48],null,"",0],
	"Glide": [[471,117,44,48],null,"",0],
	"Level": [[516,117,44,48],[495,118,44,48],"",0],
	"Shuffle": [null,[472,41,92,30],"",0],
	"faders": [null,[305,21,154,141],"",0],
	"pick": [null,[215,21,76,141],"",0],
	"UI": [[528,4,38,14],[528,4,38,14],"",0],
	"Launchpad": [[472,22,92,14],[472,22,92,14],"",0],
	"lbl_0": [[6,4,45,16],null,"",0],
	"lbl_1": [[260,4,52,16],null,"",0],
	"lbl_2": [[315,4,31,16],null,"",0],
	"lbl_3": [[370,4,31,16],null,"",0],
	"lbl_4": [[470,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[213,4,80,16],"",0],
	"lbl_f": [null,[303,4,80,16],"",0],
	"lbl_o": [null,[470,4,40,16],"",0]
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
