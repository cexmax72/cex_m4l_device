// gs_layout.js - cex_instr_Glisson (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,242,165],null,"",0],
	"panA1": [[246,2,98,165],null,"",0],
	"panA2": [[346,2,62,165],null,"",0],
	"panA3": [[410,2,98,165],null,"",0],
	"panA4": [[510,2,104,165],null,"",0],
	"panB0": [null,[2,2,249,165],"",0],
	"panB1": [null,[253,2,88,165],"",0],
	"panB2": [null,[343,2,165,165],"",0],
	"panB3": [null,[510,2,104,165],"",0],
	"panBG": [[0,0,616,169],[0,0,616,169],"",0],
	"view": [[8,21,230,95],[8,21,237,141],"",0],
	"Way": [[7,122,80,15],null,"",0],
	"Shape": [[7,141,80,15],null,"",0],
	"Density": [[91,117,44,48],null,"",0],
	"Duration": [[136,117,44,48],null,"",0],
	"Jitter": [[181,117,44,48],null,"",0],
	"Depth": [[251,19,44,48],null,"",0],
	"Scatter": [[296,19,44,48],null,"",0],
	"Bright": [[251,68,44,48],null,"",0],
	"Width": [[296,68,44,48],null,"",0],
	"Octaves": [[188,4,52,14],[516,74,92,30],"",0],
	"E Decay": [[351,19,44,48],null,"",0],
	"E Density": [[351,68,44,48],null,"",0],
	"E Depth": [[351,117,44,48],null,"",0],
	"Attack": [[415,19,44,48],null,"",0],
	"Decay": [[460,19,44,48],null,"",0],
	"Sustain": [[415,68,44,48],null,"",0],
	"Release": [[460,68,44,48],null,"",0],
	"Voices": [[516,40,44,14],null,"",0],
	"Coarse": [[415,117,44,48],null,"",0],
	"Fine": [[460,117,44,48],null,"",0],
	"Glide": [[515,117,44,48],null,"",0],
	"Level": [[560,117,44,48],[539,118,44,48],"",0],
	"Shuffle": [null,[516,41,92,30],"",0],
	"faders": [null,[349,21,154,141],"",0],
	"pick": [null,[259,21,76,141],"",0],
	"UI": [[572,4,38,14],[572,4,38,14],"",0],
	"Launchpad": [[516,22,92,14],[516,22,92,14],"",0],
	"lbl_0": [[6,4,45,16],null,"",0],
	"lbl_1": [[250,4,45,16],null,"",0],
	"lbl_2": [[350,4,66,16],null,"",0],
	"lbl_3": [[414,4,31,16],null,"",0],
	"lbl_4": [[514,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[257,4,80,16],"",0],
	"lbl_f": [null,[347,4,80,16],"",0],
	"lbl_o": [null,[514,4,40,16],"",0]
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
