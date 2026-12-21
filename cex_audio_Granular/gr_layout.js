// gr_layout.js - cex_audio_Granular
// Switch between the two UI layouts (object [v8]): A = Panel, B = Performance.
// The controls are the same objects: the script only changes presentation_rect and hidden,
// so values, automation and controller mappings stay the same in both layouts.
//
// Inlet 0: layout <0|1> | bank <0..2>
// The LAYOUT table is written by other/genera_device.js: varname -> [rect A | null, rect B | null, bank | -1]
// (null = hidden in that layout; bank >= 0 = visible only when that bank is the current one).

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
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Position": [[192,20,46,48],null,-1],
	"Size": [[238,20,46,48],null,-1],
	"Pitch": [[284,20,46,48],[436,20,44,48],-1],
	"Density": [[330,20,46,48],[484,20,44,48],-1],
	"Texture": [[376,20,46,48],[532,20,44,48],-1],
	"Dry Wet": [[436,20,44,48],[580,20,44,48],-1],
	"Spread": [[484,20,44,48],[436,92,44,48],-1],
	"Feedback": [[436,92,44,48],[484,92,44,48],-1],
	"Reverb": [[484,92,44,48],[532,92,44,48],-1],
	"In": [[548,20,44,48],[320,92,44,48],-1],
	"Out": [[604,20,44,48],[372,92,44,48],-1],
	"Mode": [[8,22,168,36],null,-1],
	"mode_prev": [null,[8,6,22,18],-1],
	"mode_next": [null,[124,6,22,18],-1],
	"mode_name": [[6,64,172,20],[32,6,92,20],-1],
	"hint1": [[8,90,172,16],[8,116,142,16],-1],
	"hint2": [[8,108,172,16],[8,132,142,16],-1],
	"hint3": [[8,126,172,16],[8,148,142,16],-1],
	"Freeze": [[192,84,60,24],[8,32,138,50],-1],
	"Trig": [[256,84,44,24],[8,88,44,20],-1],
	"Lofi": [[364,84,56,24],[106,88,40,20],-1],
	"Sync": [[304,88,56,16],[56,90,46,16],-1],
	"lbl_mode": [[8,4,60,16],null,-1],
	"lbl_grains": [[192,4,60,16],null,-1],
	"lbl_blend": [[436,4,60,16],null,-1],
	"lbl_io": [[548,4,40,16],null,-1],
	"xy": [null,[160,6,148,156],-1],
	"scope": [null,[320,6,102,58],-1],
	"UI": [[738,4,40,15],[738,4,40,15],-1],
	"Launchpad": [[548,140,110,16],[320,70,102,16],-1],
	"panV2": [[666,2,116,165],[666,2,116,165],-1],
	"lbl_buf": [[670,4,60,16],[670,4,60,16],-1],
	"wave": [[670,20,108,30],[670,20,108,30],-1],
	"drop": [[670,54,108,16],[670,54,108,16],-1],
	"Save": [[670,74,52,16],[670,74,52,16],-1],
	"Open": [[726,74,52,16],[726,74,52,16],-1],
	"Rnd Pos": [[674,94,44,48],[674,94,44,48],-1],
	"Rnd Pitch": [[730,94,44,48],[730,94,44,48],-1],
	"Peak Freeze": [[670,147,52,16],[670,147,52,16],-1],
	"Scale": [[726,147,52,16],[726,147,52,16],-1],
	"panV3": [[786,2,148,165],[786,2,148,165],-1],
	"lbl_grain": [[792,4,44,16],[792,4,44,16],-1],
	"Window": [[838,4,90,15],[838,4,90,15],-1],
	"Reverse": [[788,92,44,48],[788,92,44,48],-1],
	"gwin": [[792,22,136,62],[792,22,136,62],-1],
	"ghint1": [[838,96,94,14],[838,96,94,14],-1],
	"ghint2": [[838,110,94,14],[838,110,94,14],-1],
	"ghint3": [[838,124,94,14],[838,124,94,14],-1],
	"ghint4": [[838,144,94,14],[838,144,94,14],-1]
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
function bank(v) { curBank = Math.round(v); apply(); }
function loadbang() { apply(); }
