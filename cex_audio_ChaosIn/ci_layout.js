// ci_layout.js - cex_audio_ChaosIn (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,282,165],null,"",0],
	"panA1": [[286,2,53,165],null,"",0],
	"panA2": [[341,2,98,165],null,"",0],
	"panA3": [[441,2,104,165],null,"",0],
	"panB0": [null,[2,2,149,165],"",0],
	"panB1": [null,[153,2,88,165],"",0],
	"panB2": [null,[243,2,196,165],"",0],
	"panB3": [null,[441,2,104,165],"",0],
	"panBG": [[0,0,547,169],[0,0,547,169],"",0],
	"view": [[8,21,270,95],[8,21,137,141],"",0],
	"Mode": [[193,4,50,14],null,"",0],
	"Push To": [[246,4,34,14],null,"",0],
	"Speed": [[7,117,44,48],null,"",0],
	"Push": [[52,117,44,48],null,"",0],
	"Follow": [[97,117,44,48],null,"",0],
	"Rho": [[142,117,44,48],null,"",0],
	"Sigma": [[187,117,44,48],null,"",0],
	"Beta": [[232,117,44,48],null,"",0],
	"Depth": [[291,19,44,48],null,"",0],
	"Smooth": [[291,68,44,48],null,"",0],
	"Freq": [[346,19,44,48],null,"",0],
	"Reso": [[391,19,44,48],null,"",0],
	"Time": [[346,68,44,48],null,"",0],
	"Feedback": [[391,68,44,48],null,"",0],
	"Width": [[446,68,44,48],null,"",0],
	"Mix": [[491,68,44,48],null,"",0],
	"Level": [[446,117,44,48],[470,118,44,48],"",0],
	"Shuffle": [null,[447,41,92,30],"",0],
	"faders": [null,[249,21,185,141],"",0],
	"pick": [null,[159,21,76,141],"",0],
	"UI": [[503,4,38,14],[503,4,38,14],"",0],
	"Launchpad": [[447,22,92,14],[447,22,92,14],"",0],
	"lbl_0": [[6,4,73,16],null,"",0],
	"lbl_1": [[290,4,52,16],null,"",0],
	"lbl_2": [[345,4,108,16],null,"",0],
	"lbl_3": [[445,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[157,4,80,16],"",0],
	"lbl_f": [null,[247,4,80,16],"",0],
	"lbl_o": [null,[445,4,40,16],"",0]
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
