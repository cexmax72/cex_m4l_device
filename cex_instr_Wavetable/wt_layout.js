// wt_layout.js - cex_instr_Wavetable (from cex_instr_Strings/other/templates/layout.js)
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
	"panL": [[786,2,148,165],[786,2,148,165],-1],
	"panA1": [[2,2,218,165],null,-1],
	"panA2": [[224,2,56,165],null,-1],
	"panA3": [[284,2,150,165],null,-1],
	"panA4": [[438,2,96,165],null,-1],
	"panA5": [[538,2,124,165],null,-1],
	"panB1": [null,[2,2,96,165],-1],
	"panB2": [null,[102,2,200,165],-1],
	"panB3": [null,[306,2,120,165],-1],
	"panB4": [null,[430,2,232,165],-1],
	"panX": [[666,2,116,165],[666,2,116,165],-1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"X": [[8,90,42,48],null,-1],
	"Y": [[60,90,42,48],null,-1],
	"Smooth": [[112,90,42,48],[436,22,42,48],-1],
	"Wave": [[230,18,42,48],null,-1],
	"Square": [[230,66,42,48],null,-1],
	"Bit": [[230,114,42,48],null,-1],
	"Env Attack": [[290,22,42,48],null,-1],
	"Env Decay": [[338,22,42,48],null,-1],
	"LFO Rate": [[386,22,42,48],[526,22,42,48],-1],
	"Env X": [[290,94,42,48],[571,22,42,48],-1],
	"Env Y": [[338,94,42,48],[616,22,42,48],-1],
	"Orbit": [[386,94,42,48],[481,22,42,48],-1],
	"Attack": [[442,22,42,48],[436,92,42,48],-1],
	"Decay": [[488,22,42,48],null,-1],
	"Sustain": [[442,94,42,48],null,-1],
	"Release": [[488,94,42,48],[481,92,42,48],-1],
	"Fine": [[164,90,42,48],null,-1],
	"Transp": [[544,20,42,48],[526,92,42,48],-1],
	"Glide": [[590,20,42,48],null,-1],
	"Bend": [[544,68,42,48],null,-1],
	"Velo": [[590,68,42,48],[571,92,42,48],-1],
	"Voices": [[544,116,42,48],null,-1],
	"Level": [[590,116,42,48],[616,92,42,48],-1],
	"Detune": [[703,40,42,48],[703,40,42,48],-1],
	"Width": [[677,104,42,48],[677,104,42,48],-1],
	"Offset": [[729,104,42,48],[729,104,42,48],-1],
	"Bank": [[8,22,70,60],[8,22,84,138],-1],
	"xy": [[84,22,130,60],[108,20,188,140],-1],
	"mix": [null,[312,20,108,140],-1],
	"lbl_x": [[672,4,60,16],[672,4,60,16],-1],
	"Unison": [[732,5,44,15],[732,5,44,15],-1],
	"lbl_path": [[792,4,40,16],[792,4,40,16],-1],
	"Path": [[792,22,136,32],[792,22,136,32],-1],
	"Snap": [[890,4,38,15],[890,4,38,15],-1],
	"pathview": [[792,60,136,62],[792,60,136,62],-1],
	"pathhint0": [[792,126,136,14],[792,126,136,14],-1],
	"pathhint1": [[792,140,136,14],[792,140,136,14],-1],
	"LFO Sync": [[334,4,32,14],[560,146,32,16],-1],
	"LFO Div": [[370,4,58,14],[596,146,60,16],-1],
	"Octave": [[161,4,52,15],[556,4,52,15],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_wave": [[8,4,60,16],null,-1],
	"lbl_bank": [null,[8,4,60,16],-1],
	"lbl_mix": [[230,4,40,16],[312,4,40,14],-1],
	"lbl_mod": [[290,4,40,16],null,-1],
	"lbl_amp": [[444,4,40,16],null,-1],
	"lbl_play": [[544,4,80,16],null,-1],
	"lbl_xy": [null,[108,4,80,14],-1],
	"lbl_mout": [null,[436,4,112,14],-1],
	"Launchpad": [[444,146,86,16],[436,146,120,16],-1]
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
