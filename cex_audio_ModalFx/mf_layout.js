// mf_layout.js - cex_audio_ModalFx (from cex_instr_Strings/other/templates/layout.js)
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
	"panR": [[2,2,262,165],null,-1],
	"panM": [[268,2,150,165],null,-1],
	"panI": [[422,2,96,165],null,-1],
	"panO": [[522,2,140,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panM2": [[666,2,116,165],[666,2,116,165],-1],
	"panMat": [[786,2,148,165],[786,2,148,165],-1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Geometry": [[8,44,42,48],null,-1],
	"Bright": [[72,44,42,48],null,-1],
	"Damping": [[136,44,42,48],null,-1],
	"Position": [[200,44,42,48],null,-1],
	"Freq": [[8,104,42,48],[458,42,42,48],-1],
	"Fine": [[72,104,42,48],null,-1],
	"Blend": [[136,104,42,48],null,-1],
	"Width": [[200,104,42,48],[502,42,42,48],-1],
	"Rate": [[274,44,42,48],null,-1],
	"Division": [[330,44,42,48],null,-1],
	"LFO Amt": [[274,104,42,48],[502,96,42,48],-1],
	"Input": [[449,44,42,48],null,-1],
	"Env Damp": [[440,104,60,48],null,-1],
	"Mix": [[528,44,42,48],null,-1],
	"Level": [[580,44,42,48],[458,96,42,48],-1],
	"Transp": [[676,104,44,48],[676,104,44,48],-1],
	"Glide": [[730,104,44,48],[730,104,44,48],-1],
	"Inharm": [[790,104,44,48],[790,104,44,48],-1],
	"Mode": [[8,22,250,16],[302,22,150,16],-1],
	"Material": [[792,22,136,32],[792,22,136,32],-1],
	"Sync": [[274,22,40,16],null,-1],
	"MIDI": [[738,5,38,14],[738,5,38,14],-1],
	"xy": [null,[8,20,278,140],-1],
	"mix": [null,[302,42,150,118],-1],
	"mtype": [[672,26,104,18],[672,26,104,18],-1],
	"mchan": [[672,47,104,18],[672,47,104,18],-1],
	"lbl_midi": [[671,4,60,16],[671,4,60,16],-1],
	"note": [[694,74,60,20],[694,74,60,20],-1],
	"lbl_mat": [[792,4,60,16],[792,4,60,16],-1],
	"drop": [[838,112,90,22],[838,112,90,22],-1],
	"matinfo": [[838,138,92,14],[838,138,92,14],-1],
	"modes": [[792,58,136,40],[792,58,136,40],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_r": [[8,4,70,16],null,-1],
	"lbl_m": [[274,4,60,16],null,-1],
	"lbl_i": [[428,4,60,16],null,-1],
	"lbl_o": [[528,4,50,16],null,-1],
	"lbl_xy": [null,[8,4,140,14],-1],
	"lbl_p": [null,[302,4,120,14],-1],
	"Launchpad": [[528,146,128,16],[458,146,198,16],-1],
	"snapui": [null,[550,42,106,100],-1]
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
