// du_layout.js - cex_midi_Duel (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,322,165],null,"",0],
	"panA1": [[326,2,104,165],null,"",0],
	"panB0": [null,[2,2,217,165],"",0],
	"panB2": [null,[221,2,103,165],"",0],
	"panB3": [null,[326,2,104,165],"",0],
	"panBG": [[0,0,432,169],[0,0,432,169],"",0],
	"view": [[8,21,310,95],[8,21,205,141],"",0],
	"Play": [[229,4,54,14],null,"",0],
	"Sync": [[286,4,34,14],null,"",0],
	"Turn": [[7,117,44,48],null,"",0],
	"Skill": [[52,117,44,48],null,"",0],
	"Overlap": [[97,117,44,48],null,"",0],
	"Seed": [[142,117,44,48],null,"",0],
	"Gate": [[187,117,44,48],null,"",0],
	"Contrast": [[232,117,44,48],null,"",0],
	"Oct A": [[331,68,44,48],[332,118,44,48],"",0],
	"Vel A": [[376,68,44,48],null,"",0],
	"Oct B": [[331,117,44,48],[378,118,44,48],"",0],
	"Vel B": [[376,117,44,48],null,"",0],
	"Shuffle": [null,[332,41,92,30],"",0],
	"faders": [null,[227,21,92,141],"",0],
	"UI": [[388,4,38,14],[388,4,38,14],"",0],
	"Launchpad": [[332,22,92,14],[332,22,92,14],"",0],
	"lbl_0": [[6,4,38,16],null,"",0],
	"lbl_1": [[330,4,59,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[225,4,80,16],"",0],
	"lbl_o": [null,[330,4,40,16],"",0]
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
