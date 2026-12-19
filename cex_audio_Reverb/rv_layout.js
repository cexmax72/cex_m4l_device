// rv_layout.js - cex_audio_Reverb (from cex_instr_Strings/other/templates/layout.js)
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
	"panM2": [[664,2,118,165],[664,2,118,165],-1],
	"panR": [[2,2,218,165],null,-1],
	"panF": [[224,2,246,165],null,-1],
	"panO": [[474,2,188,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panBG": [[0,0,784,169],[0,0,784,169],-1],
	"Time": [[8,44,42,48],null,-1],
	"Diffusion": [[50,44,42,48],null,-1],
	"Damping": [[92,44,42,48],null,-1],
	"Low Cut": [[134,44,42,48],null,-1],
	"Input": [[176,44,42,48],null,-1],
	"Shimmer": [[8,104,42,48],null,-1],
	"Width": [[50,104,42,48],null,-1],
	"Duck": [[346,104,42,48],[504,96,42,48],-1],
	"Tail Mix": [[398,104,42,48],null,-1],
	"Mix": [[480,44,42,48],null,-1],
	"Level": [[526,44,42,48],[458,96,42,48],-1],
	"Size": [[668,44,36,48],[668,44,36,48],-1],
	"Pitch": [[704,44,36,48],[704,44,36,48],-1],
	"Tone": [[740,44,38,48],[740,44,38,48],-1],
	"Pre Dly": [[665,96,38,48],[665,96,38,48],-1],
	"Mod Amt": [[703,96,41,48],[703,96,41,48],-1],
	"Pre Div": [[719,147,60,15],[719,147,60,15],-1],
	"Freeze Mode": [[346,22,118,16],[522,22,134,16],-1],
	"Model": [[669,21,110,18],[669,21,110,18],-1],
	"Freeze": [[230,24,110,134],[458,22,60,60],-1],
	"Sync": [[744,113,35,15],[744,113,35,15],-1],
	"xy": [null,[8,20,278,140],0],
	"mix": [null,[302,22,150,138],-1],
	"xy2": [null,[8,20,278,140],1],
	"UI": [[737,4,42,15],[737,4,42,15],-1],
	"lbl_r": [[8,4,60,16],null,-1],
	"lbl_f": [[230,4,60,16],null,-1],
	"lbl_o": [[480,4,60,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],0],
	"lbl_p": [null,[302,4,120,14],-1],
	"lbl_m": [[670,4,60,16],[670,4,60,16],-1],
	"lbl_xy2": [null,[8,4,120,14],1],
	"Launchpad": [[480,146,176,16],[458,146,198,16],-1],
	"snapui": [null,[552,42,104,100],-1]
};
// </LAYOUT>

// with a fourth and fifth value: the rects when the mode tab is on 1; third value 0/1: seen only in that mode
let lay = 0, face = 0;
const PATCHER = this.patcher;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const e = LAYOUT[name], k = face && e.length > 3 ? 3 : 0;
		const r = e[2] < 0 || e[2] === face ? e[k + lay] : null;
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function mode(v) { face = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
