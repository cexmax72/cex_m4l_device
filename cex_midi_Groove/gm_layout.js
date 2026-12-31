// gm_layout.js - cex_midi_Groove (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,312,165],null,"",0],
	"panA1": [[316,2,75,165],null,"",0],
	"panA2": [[393,2,104,165],null,"",0],
	"panB0": [null,[2,2,222,165],"",0],
	"panB2": [null,[226,2,165,165],"",0],
	"panB3": [null,[393,2,104,165],"",0],
	"panBG": [[0,0,499,169],[0,0,499,169],"",0],
	"view": [[8,21,300,95],[8,21,210,141],"",0],
	"Shape": [[176,4,40,14],[399,86,92,12],"",0],
	"Learn": [[219,4,38,14],[399,101,92,12],"",0],
	"Sync": [[353,4,34,14],null,"",0],
	"Lanes": [[399,40,92,14],null,"",0],
	"Listen": [[260,4,50,14],null,"",0],
	"Target": [[7,117,44,48],null,"",0],
	"Reach": [[52,117,44,48],null,"",0],
	"Seed": [[97,117,44,48],null,"",0],
	"Vary": [[142,117,44,48],null,"",0],
	"Rate": [[321,19,44,48],null,"",0],
	"Swing": [[321,68,44,48],null,"",0],
	"Accent": [[187,117,44,48],null,"",0],
	"Human": [[232,117,44,48],null,"",0],
	"Velocity": [[321,117,44,48],[422,118,44,48],"",0],
	"Note 1": [[398,68,44,48],null,"",0],
	"Note 2": [[443,68,44,48],null,"",0],
	"Note 3": [[398,117,44,48],null,"",0],
	"Note 4": [[443,117,44,48],null,"",0],
	"Rhythm": [null,[399,41,92,12],"",0],
	"Take": [null,[399,56,92,12],"",0],
	"Shuffle": [null,[399,71,92,12],"",0],
	"faders": [null,[232,21,154,141],"",0],
	"UI": [[455,4,38,14],[455,4,38,14],"",0],
	"Launchpad": [[399,22,92,14],[399,22,92,14],"",0],
	"lbl_0": [[6,4,52,16],null,"",0],
	"lbl_1": [[320,4,38,16],null,"",0],
	"lbl_2": [[397,4,45,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[230,4,80,16],"",0],
	"lbl_o": [null,[397,4,40,16],"",0]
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
