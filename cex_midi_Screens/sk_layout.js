// sk_layout.js - cex_midi_Screens (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,312,165],null,"",0],
	"panA1": [[316,2,53,165],null,"",0],
	"panA2": [[371,2,104,165],null,"",0],
	"panB0": [null,[2,2,200,165],"",0],
	"panB2": [null,[204,2,165,165],"",0],
	"panB3": [null,[371,2,104,165],"",0],
	"panBG": [[0,0,477,169],[0,0,477,169],"",0],
	"view": [[8,21,300,95],[8,21,188,141],"",0],
	"Sync": [[231,4,34,14],null,"",0],
	"Chromatic": [[268,4,42,14],[377,91,92,22],"",0],
	"Time": [[7,117,44,48],null,"",0],
	"Inertia": [[52,117,44,48],null,"",0],
	"Return": [[97,117,44,48],null,"",0],
	"Density": [[142,117,44,48],null,"",0],
	"Contrast": [[321,19,44,48],null,"",0],
	"Spread": [[321,68,44,48],null,"",0],
	"Seed": [[321,117,44,48],null,"",0],
	"Length": [[187,117,44,48],null,"",0],
	"Base": [[376,68,44,48],[377,118,44,48],"",0],
	"Span": [[376,117,44,48],[423,118,44,48],"",0],
	"Table": [null,[377,41,92,22],"",0],
	"Shuffle": [null,[377,66,92,22],"",0],
	"faders": [null,[210,21,154,141],"",0],
	"UI": [[433,4,38,14],[433,4,38,14],"",0],
	"Launchpad": [[377,22,92,14],[377,22,92,14],"",0],
	"lbl_0": [[6,4,59,16],null,"",0],
	"lbl_1": [[320,4,45,16],null,"",0],
	"lbl_2": [[375,4,45,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[208,4,80,16],"",0],
	"lbl_o": [null,[375,4,40,16],"",0]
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
