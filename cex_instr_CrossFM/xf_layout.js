// xf_layout.js - cex_instr_CrossFM (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,248,165],null,"",0],
	"panA1": [[252,2,98,165],null,"",0],
	"panA2": [[352,2,98,165],null,"",0],
	"panA3": [[452,2,98,165],null,"",0],
	"panA4": [[552,2,104,165],null,"",0],
	"panB0": [null,[2,2,350,165],"",0],
	"panB2": [null,[354,2,196,165],"",0],
	"panB3": [null,[552,2,104,165],"",0],
	"panBG": [[0,0,658,169],[0,0,658,169],"",0],
	"view": [[8,21,236,95],[8,21,338,141],"",0],
	"Ratio A": [[7,117,44,48],null,"",0],
	"Ratio B": [[52,117,44,48],null,"",0],
	"Detune": [[97,117,44,48],null,"",0],
	"A>B": [[257,19,44,48],null,"",0],
	"B>A": [[302,19,44,48],null,"",0],
	"A>A": [[257,68,44,48],null,"",0],
	"B>B": [[302,68,44,48],null,"",0],
	"Smooth": [[257,117,44,48],null,"",0],
	"Key Track": [[302,117,44,48],null,"",0],
	"Mix": [[142,117,44,48],null,"",0],
	"Width": [[187,117,44,48],null,"",0],
	"E Decay": [[357,19,44,48],null,"",0],
	"E Index": [[402,19,44,48],null,"",0],
	"L Rate": [[357,68,44,48],null,"",0],
	"L Index": [[402,68,44,48],null,"",0],
	"Attack": [[457,19,44,48],null,"",0],
	"Decay": [[502,19,44,48],null,"",0],
	"Sustain": [[457,68,44,48],null,"",0],
	"Release": [[502,68,44,48],null,"",0],
	"Voices": [[558,40,44,14],null,"",0],
	"Coarse": [[457,117,44,48],null,"",0],
	"Fine": [[502,117,44,48],null,"",0],
	"Glide": [[557,117,44,48],null,"",0],
	"Level": [[602,117,44,48],[581,118,44,48],"",0],
	"Shuffle": [null,[558,41,92,30],"",0],
	"faders": [null,[360,21,185,141],"",0],
	"UI": [[614,4,38,14],[614,4,38,14],"",0],
	"Launchpad": [[558,22,92,14],[558,22,92,14],"",0],
	"lbl_0": [[6,4,66,16],null,"",0],
	"lbl_1": [[256,4,52,16],null,"",0],
	"lbl_2": [[356,4,52,16],null,"",0],
	"lbl_3": [[456,4,31,16],null,"",0],
	"lbl_4": [[556,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[358,4,80,16],"",0],
	"lbl_o": [null,[556,4,40,16],"",0]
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
