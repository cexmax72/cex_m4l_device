// cm_layout.js - cex_audio_CrossMod (from cex_instr_Strings/other/templates/layout.js)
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
	"panA": [[2,2,190,165],null,-1],
	"panC": [[196,2,214,165],null,-1],
	"panL": [[414,2,104,165],null,-1],
	"panO": [[522,2,140,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panBG": [[0,0,784,169],[0,0,784,169],-1],
	"Algo": [[8,62,42,48],null,-1],
	"Timbre": [[56,62,42,48],null,-1],
	"Freq": [[202,96,42,48],[458,42,42,48],-1],
	"Fine": [[250,96,42,48],[502,42,42,48],-1],
	"Carrier": [[436,44,60,48],null,-1],
	"Modulator": [[436,104,60,48],null,-1],
	"Mix": [[528,44,42,48],null,-1],
	"Level": [[580,44,42,48],null,-1],
	"Rate": [[666,82,38,48],[666,82,38,48],-1],
	"Radius": [[704,82,36,48],[704,82,36,48],-1],
	"Noise": [[741,82,38,48],[741,82,38,48],-1],
	"Mode": [[8,23,178,32],[456,94,88,45],-1],
	"Source": [[202,22,202,16],[302,22,150,16],-1],
	"Space": [[669,149,110,15],[669,149,110,15],-1],
	"Swap": [[302,112,50,16],null,-1],
	"algoname": [[104,76,84,18],null,-1],
	"dopview": [[669,21,110,58],[669,21,110,58],-1],
	"xy2": [null,[8,20,278,140],1],
	"rtype": [[202,44,202,18],null,-1],
	"rchan": [[202,66,202,18],null,-1],
	"xy": [null,[8,20,278,140],0],
	"mix": [null,[302,42,150,118],-1],
	"UI": [[737,4,42,15],[737,4,42,15],-1],
	"lbl_a": [[8,4,70,16],null,-1],
	"lbl_c": [[202,4,60,16],null,-1],
	"lbl_l": [[420,4,60,16],null,-1],
	"lbl_o": [[528,4,50,16],null,-1],
	"lbl_xy": [null,[8,4,140,14],0],
	"lbl_p": [null,[302,4,120,14],-1],
	"lbl_m": [[670,4,60,16],[670,4,60,16],-1],
	"lbl_xy2": [null,[8,4,140,14],1],
	"lbl_sp": [[667,133,60,14],[667,133,60,14],-1],
	"lbl_h1": [[8,118,180,14],null,-1],
	"lbl_h2": [[8,132,182,14],null,-1],
	"Launchpad": [[528,146,128,16],[458,146,198,16],-1],
	"snapui": [null,[550,42,106,100],-1]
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
