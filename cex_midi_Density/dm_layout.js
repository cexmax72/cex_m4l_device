// dm_layout.js - cex_midi_Density (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,292,165],null,"",0],
	"panA1": [[296,2,62,165],null,"",0],
	"panA2": [[360,2,104,165],null,"",0],
	"panB0": [null,[2,2,99,165],"",0],
	"panB1": [null,[103,2,88,165],"",0],
	"panB2": [null,[193,2,165,165],"",0],
	"panB3": [null,[360,2,104,165],"",0],
	"panBG": [[0,0,466,169],[0,0,466,169],"",0],
	"view": [[8,21,280,95],[8,21,87,141],"",0],
	"Sync": [[219,4,34,14],null,"",0],
	"Pitch": [[366,40,92,14],null,"",0],
	"Grid": [[256,4,34,14],null,"",0],
	"Mean": [[7,117,44,48],null,"",0],
	"Events": [[52,117,44,48],null,"",0],
	"Evolve": [[97,117,44,48],null,"",0],
	"Seed": [[142,117,44,48],null,"",0],
	"Cell": [[187,117,44,48],null,"",0],
	"Length": [[232,117,44,48],null,"",0],
	"Base": [[365,68,44,48],null,"",0],
	"Span": [[410,68,44,48],null,"",0],
	"Mix": [[365,117,44,48],null,"",0],
	"Velocity": [[301,19,44,48],[389,118,44,48],"",0],
	"Vel Rnd": [[301,68,44,48],null,"",0],
	"New": [null,[366,41,92,22],"",0],
	"Shuffle": [null,[366,66,92,22],"",0],
	"Clear": [null,[366,91,92,22],"",0],
	"faders": [null,[199,21,154,141],"",0],
	"pick": [null,[109,21,76,141],"",0],
	"UI": [[422,4,38,14],[422,4,38,14],"",0],
	"Launchpad": [[366,22,92,14],[366,22,92,14],"",0],
	"lbl_0": [[6,4,59,16],null,"",0],
	"lbl_1": [[300,4,66,16],null,"",0],
	"lbl_2": [[364,4,45,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[107,4,80,16],"",0],
	"lbl_f": [null,[197,4,80,16],"",0],
	"lbl_o": [null,[364,4,40,16],"",0]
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
