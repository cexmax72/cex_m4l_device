// gy_layout.js - cex_instr_Gendy (from cex_instr_Strings/other/templates/layout.js)
// Switch between the two UI layouts (object [v8]): A = Panel, B = Performance.
// The controls are the same objects: the script only changes presentation_rect and hidden,
// so values, automation and controller mappings stay the same in both layouts.
//
// Inlet 0: layout <0|1>
// The LAYOUT table is written by other/genera_device.js: varname -> [rect A | null, rect B | null, -1]

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panA1": [[2,2,214,165],null,-1],
	"panA2": [[220,2,92,165],null,-1],
	"panA3": [[316,2,140,165],null,-1],
	"panA4": [[460,2,92,165],null,-1],
	"panA5": [[556,2,106,165],null,-1],
	"panB1": [null,[2,2,196,165],-1],
	"panB2": [null,[202,2,136,165],-1],
	"panB3": [null,[342,2,320,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Points": [[3,68,34,48],[348,92,42,48],-1],
	"Amp Step": [[37,68,41,48],null,-1],
	"Dur Step": [[78,68,39,48],null,-1],
	"Spread": [[117,68,36,48],[348,22,42,48],-1],
	"Line": [[224,22,42,48],null,-1],
	"Curve": [[268,22,42,48],null,-1],
	"Step": [[224,94,42,48],null,-1],
	"Sub": [[266,146,42,16],null,-1],
	"Env Attack": [[320,22,42,48],null,-1],
	"Env Decay": [[364,22,42,48],null,-1],
	"LFO Rate": [[408,22,42,48],[436,22,42,48],-1],
	"Env Amp": [[320,94,42,48],[480,22,42,48],-1],
	"Env Dur": [[364,94,42,48],[524,22,42,48],-1],
	"Orbit": [[408,94,42,48],[392,22,42,48],-1],
	"Attack": [[464,22,42,48],[392,92,42,48],-1],
	"Decay": [[508,22,42,48],null,-1],
	"Sustain": [[464,94,42,48],null,-1],
	"Release": [[508,94,42,48],[436,92,42,48],-1],
	"Fine": [[187,68,27,48],null,-1],
	"Transp": [[560,20,42,48],[480,92,42,48],-1],
	"Glide": [[604,20,42,48],null,-1],
	"Bend": [[560,68,42,48],null,-1],
	"Velo": [[604,68,42,48],[524,92,42,48],-1],
	"Voices": [[560,116,42,48],null,-1],
	"Level": [[604,116,42,48],[568,92,42,48],-1],
	"Mirror": [[153,68,34,48],[612,92,42,48],-1],
	"Saw": [[268,94,42,48],null,-1],
	"Dist": [[58,4,76,16],[52,4,70,14],-1],
	"Order": [[8,124,130,16],[572,22,84,16],-1],
	"Reset": [[8,146,202,16],[572,44,84,30],-1],
	"Dur Law": [[136,4,76,16],[124,4,70,14],-1],
	"Low": [[142,124,68,16],[348,146,124,16],-1],
	"Saw Sync": [[226,146,36,16],[208,146,124,16],-1],
	"disp": [[8,24,202,40],null,-1],
	"xy": [null,[8,22,184,140],-1],
	"mix": [null,[208,22,124,120],-1],
	"LFO Sync": [[364,4,32,14],[480,146,32,16],-1],
	"LFO Div": [[400,4,52,14],[516,146,52,16],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_gen": [[8,4,54,16],[8,4,54,14],-1],
	"lbl_mix": [[226,4,40,16],[208,4,40,14],-1],
	"lbl_mod": [[322,4,40,16],null,-1],
	"lbl_amp": [[466,4,40,16],null,-1],
	"lbl_play": [[560,4,54,16],null,-1],
	"lbl_mout": [null,[348,4,140,14],-1],
	"Launchpad": [[464,146,84,16],[572,146,84,16],-1]
};
// </LAYOUT>

let lay = 0;
const PATCHER = this.patcher;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const [a, b] = LAYOUT[name];
		const r = lay ? b : a;
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
