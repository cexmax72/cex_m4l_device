// rs_layout.js - cex_audio_Resonator (generated from cex_instr_Strings/other/templates/layout.js: edit the template)
// Switch between the two UI layouts (object [v8]): A = Panel, B = Performance.
// The controls are the same objects: the script only changes presentation_rect and hidden,
// so values, automation and controller mappings stay the same in both layouts.
//
// Inlet 0: layout <0|1>
// The LAYOUT table is written by the generator: varname -> [rect A | null, rect B | null, bank | -1]

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panA1": [[2,2,180,165],null,-1],
	"panA2": [[186,2,240,165],null,-1],
	"panA3": [[430,2,108,165],null,-1],
	"panA4": [[542,2,120,165],null,-1],
	"panB1": [null,[2,2,150,165],-1],
	"panB2": [null,[156,2,156,165],-1],
	"panB3": [null,[316,2,110,165],-1],
	"panB4": [null,[430,2,232,165],-1],
	"panM2": [[666,2,116,165],[666,2,116,165],-1],
	"panC": [[786,2,148,165],[786,2,148,165],-1],
	"panCh": [[792,22,136,30],[792,22,136,30],1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Structure": [[192,20,46,48],[436,20,44,48],-1],
	"Brightness": [[238,20,46,48],null,-1],
	"Damping": [[284,20,46,48],null,-1],
	"Position": [[330,20,46,48],[484,20,44,48],-1],
	"Freq": [[192,92,46,48],[532,20,44,48],-1],
	"Fine": [[238,92,46,48],[580,20,44,48],-1],
	"In": [[436,20,44,48],[320,92,44,48],-1],
	"Dry Wet": [[484,20,44,48],[372,92,44,48],-1],
	"Width": [[548,20,44,48],[532,92,44,48],-1],
	"Level": [[604,20,44,48],[580,92,44,48],-1],
	"Scatter": [[788,56,44,48],[788,56,44,48],1],
	"Harm": [[836,56,44,48],[836,56,44,48],1],
	"Drive": [[884,56,44,48],[884,56,44,48],1],
	"Stereo": [[788,110,44,48],[788,110,44,48],1],
	"Model": [[8,22,168,36],[8,28,138,36],-1],
	"Synth": [[124,4,52,15],[8,70,52,18],-1],
	"Poly": [[290,110,128,18],null,-1],
	"mode_prev": [null,[8,6,22,18],-1],
	"mode_next": [null,[124,6,22,18],-1],
	"mode_name": [[6,64,172,20],null,-1],
	"mode_sname": [null,[32,6,92,20],-1],
	"hint1": [[8,90,172,16],[8,116,142,16],-1],
	"hint2": [[8,108,172,16],[8,132,142,16],-1],
	"hint3": [[8,126,172,16],[8,148,142,16],-1],
	"voices": [null,[8,94,138,18],-1],
	"Strum": [[436,108,92,16],[436,108,90,16],-1],
	"mtype": [[672,26,104,18],[672,26,104,18],-1],
	"mchan": [[672,47,104,18],[672,47,104,18],-1],
	"lbl_midi": [[671,4,60,16],[671,4,60,16],-1],
	"MIDI": [[738,5,38,14],[738,5,38,14],-1],
	"Gate": [[672,73,104,15],[672,73,104,15],-1],
	"Transp": [[676,104,44,48],[676,104,44,48],-1],
	"lbl_note": [[730,104,44,16],[730,104,44,16],-1],
	"note": [[730,122,44,20],[730,122,44,20],-1],
	"Freeze": [[890,4,38,15],[890,4,38,15],1],
	"chord": [[792,23,136,16],[792,23,136,16],1],
	"cinfo": [[792,38,136,14],[792,38,136,14],1],
	"lbl_comb": [[792,4,40,16],[792,4,40,16],1],
	"chint1": [[838,116,96,14],[838,116,96,14],1],
	"chint2": [[838,130,96,14],[838,130,96,14],1],
	"chint3": [[838,144,96,14],[838,144,96,14],1],
	"lbl_mat": [[792,4,60,16],[792,4,60,16],0],
	"Material": [[792,23,136,15],[792,23,136,15],0],
	"Inharm": [[794,96,44,48],[794,96,44,48],0],
	"Buzz": [[842,96,44,48],[842,96,44,48],0],
	"modes": [[792,44,136,44],[792,44,136,44],0],
	"mdesc": [[792,148,138,14],[792,148,138,14],0],
	"lbl_model": [[8,4,60,16],null,-1],
	"lbl_res": [[192,4,70,16],null,-1],
	"lbl_play": [[436,4,60,16],null,-1],
	"lbl_out": [[548,4,50,16],null,-1],
	"lbl_poly": [[290,94,60,14],null,-1],
	"lbl_strum": [[436,92,90,14],[436,92,90,14],-1],
	"xy": [null,[160,6,148,156],-1],
	"scope": [null,[320,6,102,58],-1],
	"UI": [[618,4,40,15],[618,4,40,15],-1],
	"Launchpad": [[548,140,110,16],[320,70,102,16],-1]
};
// </LAYOUT>

let lay = 0, curBank = 0;
const PATCHER = this.patcher;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const [a, b, k] = LAYOUT[name];
		const r = lay ? b : a;
		const show = r && (k < 0 || k === curBank);
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", show ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function bank(k) { curBank = k ? 1 : 0; apply(); }          // right panel: 0 Material, 1 Comb
function loadbang() { apply(); }
