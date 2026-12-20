// ea_layout.js - cex_audio_Euclid (from cex_instr_Strings/other/templates/layout.js)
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
	"panE": [[2,2,462,165],null,-1],
	"panC": [[466,2,142,165],null,-1],
	"panM": [[610,2,188,165],null,-1],
	"panV": [null,[2,2,172,165],-1],
	"panP": [null,[176,2,312,165],-1],
	"panO": [null,[490,2,142,165],-1],
	"panS": [null,[634,2,164,165],-1],
	"panBG": [[0,0,800,169],[0,0,800,169],-1],
	"Rate 1": [[36,33,50,15],null,-1],
	"Rate 2": [[36,66,50,15],null,-1],
	"Rate 3": [[36,99,50,15],null,-1],
	"Rate 4": [[36,132,50,15],null,-1],
	"Steps 1": [[90,33,44,15],null,-1],
	"Steps 2": [[90,66,44,15],null,-1],
	"Steps 3": [[90,99,44,15],null,-1],
	"Steps 4": [[90,132,44,15],null,-1],
	"Fill 1": [[138,33,44,15],null,-1],
	"Fill 2": [[138,66,44,15],null,-1],
	"Fill 3": [[138,99,44,15],null,-1],
	"Fill 4": [[138,132,44,15],null,-1],
	"Rotate 1": [[186,33,44,15],null,-1],
	"Rotate 2": [[186,66,44,15],null,-1],
	"Rotate 3": [[186,99,44,15],null,-1],
	"Rotate 4": [[186,132,44,15],null,-1],
	"Chance 1": [[234,33,46,15],null,-1],
	"Chance 2": [[234,66,46,15],null,-1],
	"Chance 3": [[234,99,46,15],null,-1],
	"Chance 4": [[234,132,46,15],null,-1],
	"Shape 1": [[284,33,58,15],null,-1],
	"Shape 2": [[284,66,58,15],null,-1],
	"Shape 3": [[284,99,58,15],null,-1],
	"Shape 4": [[284,132,58,15],null,-1],
	"Attack 1": [[346,33,54,15],null,-1],
	"Attack 2": [[346,66,54,15],null,-1],
	"Attack 3": [[346,99,54,15],null,-1],
	"Attack 4": [[346,132,54,15],null,-1],
	"Length 1": [[404,33,54,15],null,-1],
	"Length 2": [[404,66,54,15],null,-1],
	"Length 3": [[404,99,54,15],null,-1],
	"Length 4": [[404,132,54,15],null,-1],
	"Swing": [[467,42,36,48],null,-1],
	"Amount": [[501,42,38,48],null,-1],
	"Smooth": [[538,42,36,48],null,-1],
	"Thresh": [[573,42,36,48],null,-1],
	"Depth 1": [[646,40,58,15],null,-1],
	"Depth 2": [[646,75,58,15],null,-1],
	"Depth 3": [[646,110,58,15],null,-1],
	"Depth 4": [[646,145,58,15],null,-1],
	"Restart": [[514,21,88,15],null,-1],
	"Link": [[498,124,104,15],null,-1],
	"On 1": [[8,33,24,15],[496,110,31,17],-1],
	"On 2": [[8,66,24,15],[529,110,31,17],-1],
	"On 3": [[8,99,24,15],[562,110,31,17],-1],
	"On 4": [[8,132,24,15],[595,110,31,17],-1],
	"Freeze": [[472,100,63,18],[496,131,64,16],-1],
	"scope": [null,[496,21,130,84],-1],
	"map1": [[616,24,24,15],null,-1],
	"name1": [[643,22,152,18],null,-1],
	"map2": [[616,59,24,15],null,-1],
	"name2": [[643,57,152,18],null,-1],
	"map3": [[616,94,24,15],null,-1],
	"name3": [[643,92,152,18],null,-1],
	"map4": [[616,129,24,15],null,-1],
	"name4": [[643,127,152,18],null,-1],
	"strip1": [[36,51,422,10],null,-1],
	"strip2": [[36,84,422,10],null,-1],
	"strip3": [[36,117,422,10],null,-1],
	"strip4": [[36,150,422,10],null,-1],
	"ring": [null,[7,5,162,159],-1],
	"fad": [null,[182,20,302,145],-1],
	"resetb": [[539,100,63,18],[562,131,64,16],-1],
	"scatb": [null,[496,150,130,14],-1],
	"UI": [[754,4,38,14],[754,4,38,14],-1],
	"lbl_e": [[8,3,120,16],null,-1],
	"lbl_c": [[472,3,60,16],null,-1],
	"lbl_m": [[616,3,60,16],null,-1],
	"lbl_rs": [[470,21,46,16],null,-1],
	"lbl_lk": [[470,124,30,16],null,-1],
	"lbl_p": [null,[182,3,160,16],-1],
	"lbl_o": [null,[496,3,80,16],-1],
	"lbl_s": [null,[640,3,80,16],-1],
	"hd_Rate": [[34,17,54,16],null,-1],
	"hd_Steps": [[88,17,48,16],null,-1],
	"hd_Fill": [[136,17,48,16],null,-1],
	"hd_Rotate": [[184,17,48,16],null,-1],
	"hd_Chance": [[232,17,50,16],null,-1],
	"hd_Shape": [[282,17,62,16],null,-1],
	"hd_Attack": [[344,17,58,16],null,-1],
	"hd_Length": [[402,17,58,16],null,-1],
	"Launchpad": [[472,146,130,16],[640,146,152,17],-1],
	"snapui": [null,[640,24,152,98],-1]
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
