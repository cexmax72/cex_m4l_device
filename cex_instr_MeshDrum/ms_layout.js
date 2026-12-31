// ms_layout.js - cex_instr_MeshDrum (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,302,165],null,"",0],
	"panA1": [[306,2,98,165],null,"",0],
	"panA2": [[406,2,98,165],null,"",0],
	"panA3": [[506,2,104,165],null,"",0],
	"panB0": [null,[2,2,214,165],"",0],
	"panB1": [null,[218,2,88,165],"",0],
	"panB2": [null,[308,2,196,165],"",0],
	"panB3": [null,[506,2,104,165],"",0],
	"panBG": [[0,0,612,169],[0,0,612,169],"",0],
	"view": [[8,21,290,95],[8,21,202,141],"",0],
	"Shape": [[195,4,60,14],null,"",0],
	"Position X": [[311,19,44,48],null,"",0],
	"Position Y": [[356,19,44,48],null,"",0],
	"Hard": [[311,68,44,48],null,"",0],
	"Random": [[356,68,44,48],null,"",0],
	"Decay": [[7,117,44,48],null,"",0],
	"Damp": [[52,117,44,48],null,"",0],
	"Tension": [[97,117,44,48],null,"",0],
	"Choke": [[258,4,42,14],[512,74,92,30],"",0],
	"Skin": [[411,19,44,48],null,"",0],
	"Skin Dec": [[456,19,44,48],null,"",0],
	"Skin Tone": [[411,68,44,48],null,"",0],
	"Wires": [[456,68,44,48],null,"",0],
	"Width": [[511,68,44,48],null,"",0],
	"Drive": [[556,68,44,48],null,"",0],
	"Coarse": [[142,117,44,48],null,"",0],
	"Fine": [[187,117,44,48],null,"",0],
	"Level": [[511,117,44,48],[535,118,44,48],"",0],
	"Shuffle": [null,[512,41,92,30],"",0],
	"faders": [null,[314,21,185,141],"",0],
	"pick": [null,[224,21,76,141],"",0],
	"UI": [[568,4,38,14],[568,4,38,14],"",0],
	"Launchpad": [[512,22,92,14],[512,22,92,14],"",0],
	"lbl_0": [[6,4,38,16],null,"",0],
	"lbl_1": [[310,4,31,16],null,"",0],
	"lbl_2": [[410,4,45,16],null,"",0],
	"lbl_3": [[510,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[222,4,80,16],"",0],
	"lbl_f": [null,[312,4,80,16],"",0],
	"lbl_o": [null,[510,4,40,16],"",0]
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
