// tl_layout.js - cex_instr_Trainlet (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,242,165],null,"",0],
	"panA1": [[246,2,98,165],null,"",0],
	"panA2": [[346,2,98,165],null,"",0],
	"panA3": [[446,2,98,165],null,"",0],
	"panA4": [[546,2,104,165],null,"",0],
	"panB0": [null,[2,2,285,165],"",0],
	"panB1": [null,[289,2,88,165],"",0],
	"panB2": [null,[379,2,165,165],"",0],
	"panB3": [null,[546,2,104,165],"",0],
	"panBG": [[0,0,652,169],[0,0,652,169],"",0],
	"view": [[8,21,230,95],[8,21,273,141],"",0],
	"Shape": [[184,4,56,14],null,"",0],
	"Sync": [[306,4,34,14],[552,74,92,30],"",0],
	"Rate": [[251,19,44,48],null,"Sync",0],
	"Div": [[251,19,44,48],null,"Sync",1],
	"Duration": [[296,19,44,48],null,"",0],
	"Jitter": [[251,68,44,48],null,"",0],
	"Harmonics": [[7,117,44,48],null,"",0],
	"Low": [[52,117,44,48],null,"",0],
	"Chroma": [[97,117,44,48],null,"",0],
	"E Chroma": [[142,117,44,48],null,"",0],
	"Scatter": [[351,19,44,48],null,"",0],
	"Link": [[396,19,44,48],null,"",0],
	"Link Pan": [[351,68,44,48],null,"",0],
	"Width": [[396,68,44,48],null,"",0],
	"E Decay": [[251,117,44,48],null,"",0],
	"E Rate": [[296,68,44,48],null,"",0],
	"Attack": [[451,19,44,48],null,"",0],
	"Decay": [[496,19,44,48],null,"",0],
	"Sustain": [[451,68,44,48],null,"",0],
	"Release": [[496,68,44,48],null,"",0],
	"Voices": [[552,40,44,14],null,"",0],
	"Coarse": [[451,117,44,48],null,"",0],
	"Fine": [[496,117,44,48],null,"",0],
	"Glide": [[551,117,44,48],null,"",0],
	"Level": [[596,117,44,48],[575,118,44,48],"",0],
	"Shuffle": [null,[552,41,92,30],"",0],
	"faders": [null,[385,21,154,141],"",0],
	"pick": [null,[295,21,76,141],"",0],
	"UI": [[608,4,38,14],[608,4,38,14],"",0],
	"Launchpad": [[552,22,92,14],[552,22,92,14],"",0],
	"lbl_0": [[6,4,66,16],null,"",0],
	"lbl_1": [[250,4,45,16],null,"",0],
	"lbl_2": [[350,4,38,16],null,"",0],
	"lbl_3": [[450,4,31,16],null,"",0],
	"lbl_4": [[550,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[293,4,80,16],"",0],
	"lbl_f": [null,[383,4,80,16],"",0],
	"lbl_o": [null,[550,4,40,16],"",0]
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
