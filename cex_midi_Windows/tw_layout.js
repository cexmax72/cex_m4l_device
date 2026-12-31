// tw_layout.js - cex_midi_Windows (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,322,165],null,"",0],
	"panA1": [[326,2,53,165],null,"",0],
	"panA2": [[381,2,104,165],null,"",0],
	"panB0": [null,[2,2,120,165],"",0],
	"panB1": [null,[124,2,88,165],"",0],
	"panB2": [null,[214,2,165,165],"",0],
	"panB3": [null,[381,2,104,165],"",0],
	"panBG": [[0,0,487,169],[0,0,487,169],"",0],
	"view": [[8,21,310,95],[8,21,108,141],"",0],
	"Sync": [[286,4,34,14],null,"",0],
	"Notes": [[227,4,56,14],null,"",0],
	"Cycle": [[7,117,44,48],null,"",0],
	"Voices": [[52,117,44,48],null,"",0],
	"Window": [[97,117,44,48],null,"",0],
	"Hold": [[142,117,44,48],null,"",0],
	"Rests": [[187,117,44,48],null,"",0],
	"Change": [[331,19,44,48],null,"",0],
	"Seed": [[331,68,44,48],null,"",0],
	"Base": [[386,68,44,48],null,"",0],
	"Span": [[431,68,44,48],null,"",0],
	"Velocity": [[386,117,44,48],[410,118,44,48],"",0],
	"Vel Rnd": [[331,117,44,48],null,"",0],
	"Shuffle": [null,[387,41,92,30],"",0],
	"faders": [null,[220,21,154,141],"",0],
	"pick": [null,[130,21,76,141],"",0],
	"UI": [[443,4,38,14],[443,4,38,14],"",0],
	"Launchpad": [[387,22,92,14],[387,22,92,14],"",0],
	"lbl_0": [[6,4,59,16],null,"",0],
	"lbl_1": [[330,4,52,16],null,"",0],
	"lbl_2": [[385,4,45,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[128,4,80,16],"",0],
	"lbl_f": [null,[218,4,80,16],"",0],
	"lbl_o": [null,[385,4,40,16],"",0]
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
