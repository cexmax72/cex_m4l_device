// ho_layout.js - cex_instr_HarmOsc (from cex_instr_Strings/other/templates/layout.js)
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
	"panX": [[666,2,116,165],[666,2,116,165],-1],
	"panBG": [[0,0,784,169],[0,0,784,169],-1],
	"Bump1": [[8,92,42,48],null,-1],
	"Bump2": [[60,92,42,48],null,-1],
	"Shape": [[112,92,42,48],[348,22,42,48],-1],
	"Main": [[224,22,42,48],null,-1],
	"Perm": [[268,22,42,48],null,-1],
	"Bit": [[224,94,42,48],null,-1],
	"Sub": [[268,94,42,48],null,-1],
	"Env Attack": [[320,22,42,48],null,-1],
	"Env Decay": [[364,22,42,48],null,-1],
	"LFO Rate": [[408,22,42,48],[436,22,42,48],-1],
	"Env B1": [[320,94,42,48],[480,22,42,48],-1],
	"Env B2": [[364,94,42,48],[524,22,42,48],-1],
	"Orbit": [[408,94,42,48],[392,22,42,48],-1],
	"Attack": [[464,22,42,48],[348,92,42,48],-1],
	"Decay": [[508,22,42,48],null,-1],
	"Sustain": [[464,94,42,48],null,-1],
	"Release": [[508,94,42,48],[392,92,42,48],-1],
	"Fine": [[164,92,42,48],null,-1],
	"Transp": [[560,20,42,48],[436,92,42,48],-1],
	"Glide": [[604,20,42,48],null,-1],
	"Bend": [[560,68,42,48],null,-1],
	"Velo": [[604,68,42,48],[480,92,42,48],-1],
	"Voices": [[560,116,42,48],null,-1],
	"Level": [[604,116,42,48],[524,92,42,48],-1],
	"Width": [[676,21,42,48],[676,21,42,48],-1],
	"Walk": [[728,21,42,48],[728,21,42,48],-1],
	"Detune": [[728,71,42,48],[728,71,42,48],-1],
	"Harmonics": [[8,22,100,16],[80,4,112,14],-1],
	"Quality": [[112,22,98,16],[572,22,84,16],-1],
	"Shuffle": [[8,146,202,16],[572,44,84,30],-1],
	"spec": [[8,42,202,46],null,-1],
	"xy": [null,[8,22,184,140],-1],
	"mix": [null,[208,22,124,138],-1],
	"lbl_x": [[672,4,60,16],[672,4,60,16],-1],
	"lbl_auto": [[669,122,110,15],[669,122,110,15],-1],
	"widthhint": [[666,69,62,14],[666,69,62,14],-1],
	"Unison": [[672,87,50,16],[672,87,50,16],-1],
	"Auto Shuffle": [[669,138,110,15],[669,138,110,15],-1],
	"LFO Sync": [[364,4,32,14],[480,146,32,16],-1],
	"LFO Div": [[400,4,52,14],[516,146,52,16],-1],
	"Octave": [[608,2,52,15],[604,3,52,15],-1],
	"UI": [[737,4,42,15],[737,4,42,15],-1],
	"lbl_harm": [[8,4,70,16],[8,4,70,14],-1],
	"lbl_mix": [[226,4,40,16],[208,4,40,14],-1],
	"lbl_mod": [[322,4,40,16],null,-1],
	"lbl_amp": [[466,4,40,16],null,-1],
	"lbl_play": [[560,4,40,16],null,-1],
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
