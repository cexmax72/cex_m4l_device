// sd_layout.js - cex_audio_SpecDyn (generated from kit/templates/layout.js: edit the template)
// Two layouts: A = all the controls, B = to play. The controls are the same objects: only their place changes.
// LAYOUT: name -> [rect A | null, rect B | null, switch | "", state of the switch that shows it]
// Inlet 0: layout 0/1 | bank <switch> 0/1

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {
	"panA0": [[2,2,292,165],null,"",0],
	"panA1": [[296,2,75,165],null,"",0],
	"panA2": [[373,2,96,165],null,"",0],
	"panA3": [[471,2,104,165],null,"",0],
	"panB0": [null,[2,2,179,165],"",0],
	"panB1": [null,[183,2,88,165],"",0],
	"panB2": [null,[273,2,196,165],"",0],
	"panB3": [null,[471,2,104,165],"",0],
	"panBG": [[0,0,577,169],[0,0,577,169],"",0],
	"view": [[8,21,280,95],[8,21,167,141],"",0],
	"rtype": [[379,22,84,14],null,"",0],
	"rchan": [[379,39,84,14],null,"",0],
	"Mode": [[171,4,54,14],null,"",0],
	"Source": [[228,4,62,14],null,"",0],
	"Threshold": [[7,117,44,48],null,"",0],
	"Offset": [[52,117,44,48],null,"",0],
	"Tilt": [[97,117,44,48],null,"",0],
	"Ratio": [[142,117,44,48],null,"",0],
	"Range": [[187,117,44,48],null,"",0],
	"Smooth": [[232,117,44,48],null,"",0],
	"Attack": [[301,19,44,48],null,"",0],
	"Release": [[301,68,44,48],null,"",0],
	"Average T": [[301,117,44,48],null,"",0],
	"Hold": [[333,4,34,14],[477,41,92,30],"",0],
	"Delta": [[379,56,84,14],[477,74,92,30],"",0],
	"Makeup": [[476,68,44,48],null,"",0],
	"Mix": [[521,68,44,48],null,"",0],
	"Level": [[476,117,44,48],[500,118,44,48],"",0],
	"faders": [null,[279,21,185,141],"",0],
	"pick": [null,[189,21,76,141],"",0],
	"UI": [[533,4,38,14],[533,4,38,14],"",0],
	"Launchpad": [[477,22,92,14],[477,22,92,14],"",0],
	"lbl_0": [[6,4,66,16],null,"",0],
	"lbl_1": [[300,4,38,16],null,"",0],
	"lbl_2": [[377,4,59,16],null,"",0],
	"lbl_3": [[475,4,31,16],null,"",0],
	"lbl_v": [null,[6,4,200,16],"",0],
	"lbl_p": [null,[187,4,80,16],"",0],
	"lbl_f": [null,[277,4,80,16],"",0],
	"lbl_o": [null,[475,4,40,16],"",0]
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
