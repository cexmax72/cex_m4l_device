// cc_layout.js - cex_audio_CloudConv (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,282,165],null,"",0],
	"panA1": [[286,2,53,165],null,"",0],
	"panA2": [[341,2,87,165],null,"",0],
	"panA3": [[430,2,104,165],null,"",0],
	"panB0": [null,[2,2,138,165],"",0],
	"panB1": [null,[142,2,88,165],"",0],
	"panB2": [null,[232,2,196,165],"",0],
	"panB3": [null,[430,2,104,165],"",0],
	"panBG": [[0,0,536,169],[0,0,536,169],"",0],
	"view": [[8,21,270,95],[8,21,126,141],"",0],
	"Envelope": [[173,4,50,14],null,"",0],
	"Size": [[7,117,44,48],null,"",0],
	"Grains": [[52,117,44,48],null,"",0],
	"Pre Delay": [[97,117,44,48],null,"",0],
	"Evolve": [[142,117,44,48],null,"",0],
	"Grain": [[291,19,44,48],null,"",0],
	"Centre": [[291,68,44,48],null,"",0],
	"Spread": [[291,117,44,48],null,"",0],
	"Harmonic": [[226,4,54,14],[436,66,92,22],"",0],
	"Feedback": [[346,19,44,48],null,"",0],
	"Dark": [[346,68,44,48],null,"",0],
	"Freeze": [[378,4,46,14],[436,91,92,22],"",0],
	"Width": [[435,68,44,48],null,"",0],
	"Mix": [[480,68,44,48],null,"",0],
	"Level": [[435,117,44,48],[459,118,44,48],"",0],
	"Shuffle": [null,[436,41,92,22],"",0],
	"faders": [null,[238,21,185,141],"",0],
	"pick": [null,[148,21,76,141],"",0],
	"UI": [[492,4,38,14],[492,4,38,14],"",0],
	"Launchpad": [[436,22,92,14],[436,22,92,14],"",0],
	"lbl_0": [[6,4,45,16],null,"",0],
	"lbl_1": [[290,4,52,16],null,"",0],
	"lbl_2": [[345,4,38,16],null,"",0],
	"lbl_3": [[434,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[146,4,80,16],"",0],
	"lbl_f": [null,[236,4,80,16],"",0],
	"lbl_o": [null,[434,4,40,16],"",0]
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
