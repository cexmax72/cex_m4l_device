// mu_layout.js - cex_audio_Mutation (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,292,165],null,"",0],
	"panA1": [[296,2,100,165],null,"",0],
	"panA2": [[398,2,104,165],null,"",0],
	"panB0": [null,[2,2,106,165],"",0],
	"panB1": [null,[110,2,88,165],"",0],
	"panB2": [null,[200,2,196,165],"",0],
	"panB3": [null,[398,2,104,165],"",0],
	"panBG": [[0,0,504,169],[0,0,504,169],"",0],
	"view": [[8,21,280,95],[8,21,94,141],"",0],
	"rtype": [[302,22,88,14],null,"",0],
	"rchan": [[302,39,88,14],null,"",0],
	"Mode": [[232,4,58,14],null,"",0],
	"Mutate": [[7,117,44,48],null,"",0],
	"Tilt": [[52,117,44,48],null,"",0],
	"Phase": [[97,117,44,48],null,"",0],
	"Clump": [[142,117,44,48],null,"",0],
	"Change": [[187,117,44,48],null,"",0],
	"Hold": [[232,117,44,48],null,"",0],
	"Side Gain": [[301,117,44,48],null,"",0],
	"Match": [[302,56,88,14],[404,74,92,30],"",0],
	"Mix": [[403,68,44,48],null,"",0],
	"Level": [[403,117,44,48],[427,118,44,48],"",0],
	"Shuffle": [null,[404,41,92,30],"",0],
	"faders": [null,[206,21,185,141],"",0],
	"pick": [null,[116,21,76,141],"",0],
	"UI": [[460,4,38,14],[460,4,38,14],"",0],
	"Launchpad": [[404,22,92,14],[404,22,92,14],"",0],
	"lbl_0": [[6,4,66,16],null,"",0],
	"lbl_1": [[300,4,87,16],null,"",0],
	"lbl_2": [[402,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[114,4,80,16],"",0],
	"lbl_f": [null,[204,4,80,16],"",0],
	"lbl_o": [null,[402,4,40,16],"",0]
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
