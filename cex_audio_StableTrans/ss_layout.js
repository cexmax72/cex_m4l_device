// ss_layout.js - cex_audio_StableTrans (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,282,165],null,"",0],
	"panA1": [[286,2,53,165],null,"",0],
	"panA2": [[341,2,104,165],null,"",0],
	"panB0": [null,[2,2,139,165],"",0],
	"panB2": [null,[143,2,196,165],"",0],
	"panB3": [null,[341,2,104,165],"",0],
	"panBG": [[0,0,447,169],[0,0,447,169],"",0],
	"view": [[8,21,270,95],[8,21,127,141],"",0],
	"Stable": [[7,117,44,48],null,"",0],
	"Stable On": [[193,4,44,14],[347,41,92,30],"",0],
	"Transient": [[52,117,44,48],null,"",0],
	"Transient On": [[240,4,40,14],[347,74,92,30],"",0],
	"Time": [[97,117,44,48],null,"",0],
	"Bands": [[142,117,44,48],null,"",0],
	"Sharp": [[187,117,44,48],null,"",0],
	"Balance": [[232,117,44,48],null,"",0],
	"Swell": [[291,19,44,48],null,"",0],
	"Tail": [[291,68,44,48],null,"",0],
	"Mix": [[346,68,44,48],null,"",0],
	"Level": [[346,117,44,48],[370,118,44,48],"",0],
	"faders": [null,[149,21,185,141],"",0],
	"UI": [[403,4,38,14],[403,4,38,14],"",0],
	"Launchpad": [[347,22,92,14],[347,22,92,14],"",0],
	"lbl_0": [[6,4,45,16],null,"",0],
	"lbl_1": [[290,4,45,16],null,"",0],
	"lbl_2": [[345,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[147,4,80,16],"",0],
	"lbl_o": [null,[345,4,40,16],"",0]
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
