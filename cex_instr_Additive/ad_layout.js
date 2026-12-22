// ad_layout.js - cex_instr_Additive (from cex_instr_Strings/other/templates/layout.js)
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
	"panB1": [null,[2,2,330,165],-1],
	"panB2": [null,[336,2,92,165],-1],
	"panB3": [null,[432,2,230,165],-1],
	"panX": [[666,2,116,165],[666,2,116,165],-1],
	"panBG": [[0,0,784,169],[0,0,784,169],-1],
	"Morph": [[224,20,42,48],null,-1],
	"Tilt": [[268,20,42,48],null,-1],
	"Odd Even": [[224,68,42,48],null,-1],
	"Stretch": [[268,68,42,48],[612,22,42,48],-1],
	"Partials": [[224,116,42,48],null,-1],
	"Env Attack": [[320,22,42,48],null,-1],
	"Env Decay": [[364,22,42,48],null,-1],
	"LFO Rate": [[408,22,42,48],[436,22,42,48],-1],
	"Env Morph": [[320,94,42,48],[524,22,42,48],-1],
	"Env Tilt": [[364,94,42,48],[568,22,42,48],-1],
	"LFO Morph": [[408,94,42,48],[480,22,42,48],-1],
	"Attack": [[464,22,42,48],[436,92,42,48],-1],
	"Decay": [[508,22,42,48],null,-1],
	"Sustain": [[464,94,42,48],null,-1],
	"Release": [[508,94,42,48],[480,92,42,48],-1],
	"Fine": [[268,116,42,48],null,-1],
	"Transp": [[560,20,42,48],[524,92,42,48],-1],
	"Glide": [[604,20,42,48],null,-1],
	"Bend": [[560,68,42,48],null,-1],
	"Velo": [[604,68,42,48],[568,92,42,48],-1],
	"Voices": [[560,116,42,48],null,-1],
	"Level": [[604,116,42,48],[612,92,42,48],-1],
	"Damp": [[677,70,42,48],[677,70,42,48],-1],
	"Width": [[729,70,42,48],[729,70,42,48],-1],
	"Drift": [[677,119,42,48],[677,119,42,48],-1],
	"edit": [[8,22,202,100],[8,22,318,118],-1],
	"Edit": [[150,4,60,14],[196,4,60,14],-1],
	"Wave": [[8,126,202,16],[8,146,318,16],-1],
	"Copy": [[110,146,100,16],[260,4,66,14],-1],
	"mix": [null,[342,22,80,138],-1],
	"lbl_x": [[672,4,60,16],[672,4,60,16],-1],
	"lbl_root": [[726,126,48,16],[726,126,48,16],-1],
	"root": [[726,140,48,18],[726,140,48,18],-1],
	"drop": [[669,51,76,16],[669,51,76,16],-1],
	"Open": [[747,51,32,16],[747,51,32,16],-1],
	"wave": [[669,21,110,28],[669,21,110,28],-1],
	"LFO Sync": [[364,4,32,14],[524,146,32,16],-1],
	"LFO Div": [[400,4,52,14],[560,146,52,16],-1],
	"Octave": [[608,2,52,15],[604,3,52,15],-1],
	"UI": [[739,4,40,15],[739,4,40,15],-1],
	"lbl_harm": [[8,4,70,16],[8,4,70,14],-1],
	"lbl_shape": [[226,4,50,16],[342,4,50,14],-1],
	"lbl_mod": [[322,4,40,16],null,-1],
	"lbl_amp": [[466,4,40,16],null,-1],
	"lbl_play": [[560,4,40,16],null,-1],
	"lbl_mout": [null,[438,4,140,14],-1],
	"Launchpad": [[464,146,84,16],[436,146,84,16],-1]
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
