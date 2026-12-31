// md_layout.js - cex_instr_MorphDrum: switches between layouts A (Panel) and B (Performance) (object [v8]).
// The controls are the same objects: only presentation_rect and hidden change.
// Inlet 0: layout 0-1. LAYOUT is written by other/genera_device.js.

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panA1": [[3,3,522,163],null],
	"panA2": [[528,3,184,163],null],
	"panA3": [[715,3,138,163],null],
	"panB1": [null,[3,3,574,163]],
	"panB2": [null,[580,3,148,163]],
	"panB3": [null,[731,3,122,163]],
	"panCtl": [[856,3,59,163],[856,3,59,163]],
	"panBG": [[0,0,918,169],[0,0,918,169]],
	"V Pitch": [[532,20,42,48],null],
	"V Sweep": [[577,20,42,48],null],
	"V Time": [[622,20,42,48],null],
	"V Decay": [[667,20,42,48],null],
	"V FM": [[532,68,42,48],null],
	"V Ratio": [[577,68,42,48],null],
	"V Noise": [[622,68,42,48],null],
	"V Cutoff": [[667,68,42,48],null],
	"V Gate": [[532,117,42,48],null],
	"V Drive": [[577,117,42,48],null],
	"V Pan": [[622,117,42,48],null],
	"V Level": [[667,117,42,48],null],
	"Morph": [[718,20,42,48],null],
	"Bars": [[763,20,42,48],null],
	"Mutate": [[808,20,42,48],null],
	"Slack": [[718,68,42,48],null],
	"Gate": [[763,68,42,48],null],
	"Room": [[808,68,42,48],null],
	"Width": [[718,117,42,48],null],
	"Groups": [[763,117,42,48],null],
	"Out": [[808,117,42,48],[864,86,42,48]],
	"Edit": [[65,5,90,14],null],
	"Motion": [[859,23,53,45],null],
	"Motion B": [null,[6,144,132,19]],
	"Lane": [[65,110,457,13],null],
	"UI": [[859,6,53,15],[859,6,53,15]],
	"Rate": [[211,5,44,14],null],
	"Burst": [null,[735,70,70,14]],
	"Steps": [[158,5,50,14],null],
	"Seed": [[859,102,53,14],null],
	"Ping": [[859,70,53,14],[141,144,44,19]],
	"When": [null,[239,144,48,19]],
	"Accel": [null,[808,70,41,14]],
	"Save": [null,[859,57,53,15]],
	"Launchpad": [[859,150,53,14],[859,148,53,15]],
	"Copy A>B": [[261,5,52,14],null],
	"Rand": [[316,5,34,14],null],
	"Clear": [[353,5,34,14],null],
	"Rotate": [[390,5,38,14],null],
	"New seed": [[859,86,53,14],[859,23,53,15]],
	"To Clip": [[859,134,53,14],null],
	"Mute all": [null,[859,40,53,15]],
	"grid": [[6,21,516,88],null],
	"gridB": [null,[6,37,568,104]],
	"lane": [[6,124,516,40],null],
	"info": [[430,5,92,14],null],
	"morph": [null,[6,6,568,28]],
	"faders": [null,[582,5,144,159]],
	"burst1": [[859,118,53,14],null],
	"burst": [null,[734,20,116,48]],
	"snaps": [null,[734,102,116,62]],
	"bars": [null,[188,144,48,19]],
	"legend": [null,[294,144,280,19]],
	"title": [[531,4,110,16],null],
	"lbl_evo": [[718,4,80,16],null],
	"lbl_bur": [null,[734,4,100,16]],
	"lbl_sna": [null,[734,86,80,16]]
};
// </LAYOUT>

let lay = 0;
const PATCHER = this.patcher;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const r = LAYOUT[name][lay];
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
