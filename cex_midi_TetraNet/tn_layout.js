// tn_layout.js - cex_midi_TetraNet (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,368,165],null,"",0],
	"panA1": [[372,2,104,165],null,"",0],
	"panB0": [null,[2,2,263,165],"",0],
	"panB2": [null,[267,2,103,165],"",0],
	"panB3": [null,[372,2,104,165],"",0],
	"panBG": [[0,0,478,169],[0,0,478,169],"",0],
	"view": [[8,21,356,95],[8,21,251,141],"",0],
	"Sync": [[332,4,34,14],null,"",0],
	"Lock": [[295,4,34,14],[378,91,92,22],"",0],
	"Play": [[193,4,50,14],null,"",0],
	"Way": [[246,4,46,14],null,"",0],
	"Arp": [[378,40,44,14],null,"",0],
	"Open": [[426,40,44,14],null,"",0],
	"Restart": [[378,57,44,14],null,"",0],
	"Chord": [[7,117,44,48],null,"",0],
	"Step": [[52,117,44,48],null,"",0],
	"Colour": [[97,117,44,48],null,"",0],
	"New": [[142,117,44,48],null,"",0],
	"Rate": [[187,117,44,48],null,"",0],
	"Gate": [[232,117,44,48],null,"",0],
	"Strum": [[277,117,44,48],null,"",0],
	"Base": [[377,117,44,48],null,"",0],
	"Velocity": [[422,117,44,48],[401,118,44,48],"",0],
	"Human": [[322,117,44,48],null,"",0],
	"Next": [null,[378,41,92,22],"",0],
	"Home": [null,[378,66,92,22],"",0],
	"faders": [null,[273,21,92,141],"",0],
	"UI": [[434,4,38,14],[434,4,38,14],"",0],
	"Launchpad": [[378,22,92,14],[378,22,92,14],"",0],
	"lbl_0": [[6,4,31,16],null,"",0],
	"lbl_1": [[376,4,52,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_f": [null,[271,4,80,16],"",0],
	"lbl_o": [null,[376,4,40,16],"",0]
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
