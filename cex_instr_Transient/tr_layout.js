// tr_layout.js - cex_instr_Transient (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,272,165],null,"",0],
	"panA1": [[276,2,143,165],null,"",0],
	"panA2": [[421,2,98,165],null,"",0],
	"panA3": [[521,2,104,165],null,"",0],
	"panB0": [null,[2,2,350,165],"",0],
	"panB2": [null,[354,2,165,165],"",0],
	"panB3": [null,[521,2,104,165],"",0],
	"panBG": [[0,0,627,169],[0,0,627,169],"",0],
	"view": [[8,21,260,95],[8,21,338,141],"",0],
	"Duration": [[7,117,44,48],null,"",0],
	"Dur Track": [[52,117,44,48],null,"",0],
	"Vary": [[97,117,44,48],null,"",0],
	"Flip": [[238,4,32,14],[527,91,92,22],"",0],
	"Tone": [[344,4,34,14],[527,66,92,22],"",0],
	"Sync": [[381,4,34,14],null,"",0],
	"Rate": [[281,19,44,48],null,"Sync",0],
	"Div": [[281,19,44,48],null,"Sync",1],
	"Rise": [[326,19,44,48],null,"",0],
	"Curve": [[371,19,44,48],null,"",0],
	"Clones": [[281,68,44,48],null,"",0],
	"Jitter": [[326,68,44,48],null,"",0],
	"Step": [[371,68,44,48],null,"",0],
	"Width": [[142,117,44,48],null,"",0],
	"Attack": [[426,19,44,48],null,"",0],
	"Decay": [[471,19,44,48],null,"",0],
	"Sustain": [[426,68,44,48],null,"",0],
	"Release": [[471,68,44,48],null,"",0],
	"Voices": [[527,40,44,14],null,"",0],
	"Coarse": [[426,117,44,48],null,"",0],
	"Fine": [[471,117,44,48],null,"",0],
	"Glide": [[526,117,44,48],null,"",0],
	"Level": [[571,117,44,48],[550,118,44,48],"",0],
	"Shuffle": [null,[527,41,92,22],"",0],
	"faders": [null,[360,21,154,141],"",0],
	"UI": [[583,4,38,14],[583,4,38,14],"",0],
	"Launchpad": [[527,22,92,14],[527,22,92,14],"",0],
	"lbl_0": [[6,4,45,16],null,"",0],
	"lbl_1": [[280,4,52,16],null,"",0],
	"lbl_2": [[425,4,31,16],null,"",0],
	"lbl_3": [[525,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[358,4,80,16],"",0],
	"lbl_o": [null,[525,4,40,16],"",0]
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
