// rw_layout.js - cex_midi_Row (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,282,165],null,"",0],
	"panA1": [[286,2,98,165],null,"",0],
	"panA2": [[386,2,74,165],null,"",0],
	"panA3": [[462,2,104,165],null,"",0],
	"panB0": [null,[2,2,322,165],"",0],
	"panB2": [null,[326,2,134,165],"",0],
	"panB3": [null,[462,2,104,165],"",0],
	"panBG": [[0,0,568,169],[0,0,568,169],"",0],
	"view": [[8,21,270,144],[8,21,310,141],"",0],
	"Sync": [[207,4,34,14],null,"",0],
	"Learn": [[244,4,36,14],[468,66,92,22],"",0],
	"Order": [[146,4,58,14],null,"",0],
	"Kind": [[392,22,62,14],null,"",0],
	"Rhythm": [[392,39,62,14],null,"",0],
	"Unit": [[291,19,44,48],null,"",0],
	"Gate": [[336,19,44,48],null,"",0],
	"Rests": [[291,68,44,48],null,"",0],
	"Chord": [[336,68,44,48],null,"",0],
	"Strum": [[291,117,44,48],null,"",0],
	"Base": [[467,68,44,48],null,"",0],
	"Octaves": [[512,68,44,48],null,"",0],
	"Register": [[392,56,62,14],[468,91,92,22],"",0],
	"Velocity": [[467,117,44,48],[491,118,44,48],"",0],
	"Dynamics": [[391,117,44,48],null,"",0],
	"New row": [null,[468,41,92,22],"",0],
	"faders": [null,[332,21,123,141],"",0],
	"UI": [[524,4,38,14],[524,4,38,14],"",0],
	"Launchpad": [[468,22,92,14],[468,22,92,14],"",0],
	"lbl_0": [[6,4,31,16],null,"",0],
	"lbl_1": [[290,4,38,16],null,"",0],
	"lbl_2": [[390,4,52,16],null,"",0],
	"lbl_3": [[466,4,45,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[330,4,80,16],"",0],
	"lbl_o": [null,[466,4,40,16],"",0]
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
