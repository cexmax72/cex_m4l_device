// ra_layout.js - cex_audio_RandomMod (from cex_instr_Strings/other/templates/layout.js)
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
	"panT": [[2,2,250,165],null,-1],
	"panS": [[256,2,150,165],null,-1],
	"panM": [[410,2,252,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panFlow": [[668,2,148,165],[668,2,148,165],-1],
	"panBG": [[0,0,818,169],[0,0,818,169],-1],
	"Rate": [[8,64,42,48],null,-1],
	"Interp": [[56,64,42,48],null,-1],
	"Random": [[104,64,42,48],null,-1],
	"Step": [[152,64,42,48],null,-1],
	"Width": [[200,64,42,48],null,-1],
	"Ratio": [[262,114,42,48],null,-1],
	"Thresh": [[310,114,42,48],null,-1],
	"Amount": [[358,114,42,48],null,-1],
	"Depth 1": [[554,24,102,15],null,-1],
	"Depth 2": [[554,46,102,15],null,-1],
	"Depth 3": [[554,68,102,15],null,-1],
	"Depth 4": [[554,90,102,15],null,-1],
	"Scale": [[416,121,104,15],null,-1],
	"Soft": [[526,121,64,15],null,-1],
	"Oct": [[594,121,62,15],null,-1],
	"Complex": [[58,115,42,48],null,-1],
	"Evolve": [[670,20,42,48],[670,20,42,48],-1],
	"Time": [[718,20,42,48],[718,20,42,48],-1],
	"Breath": [[670,93,42,48],[670,93,42,48],-1],
	"Length": [[718,93,42,48],[718,93,42,48],-1],
	"Fade": [[766,93,42,48],[766,93,42,48],-1],
	"Ramp": [[8,42,108,16],[458,88,86,16],-1],
	"Model": [[8,22,240,16],null,-1],
	"Breath Mode": [[674,146,72,16],[674,146,72,16],-1],
	"Sync": [[120,42,40,16],[458,110,86,16],-1],
	"Trig": [[164,42,40,16],[458,22,86,40],-1],
	"Freeze": [[208,42,40,16],[458,66,86,16],-1],
	"Macro": [[8,130,44,16],null,-1],
	"Q 1": [[526,23,24,16],null,-1],
	"Q 2": [[526,45,24,16],null,-1],
	"Q 3": [[526,67,24,16],null,-1],
	"Q 4": [[526,89,24,16],null,-1],
	"Ev Rate": [[674,71,26,14],[674,71,26,14],-1],
	"Ev Interp": [[701.6,71,26,14],[701.6,71,26,14],-1],
	"Ev Random": [[729.2,71,26,14],[729.2,71,26,14],-1],
	"Ev Step": [[756.8,71,26,14],[756.8,71,26,14],-1],
	"Ev Width": [[784.4,71,26,14],[784.4,71,26,14],-1],
	"scope": [[262,22,138,88],null,-1],
	"map1": [[416,22,30,20],null,-1],
	"name1": [[450,24,76,18],null,-1],
	"map2": [[416,44,30,20],null,-1],
	"name2": [[450,46,76,18],null,-1],
	"map3": [[416,66,30,20],null,-1],
	"name3": [[450,68,76,18],null,-1],
	"map4": [[416,88,30,20],null,-1],
	"name4": [[450,90,76,18],null,-1],
	"xy": [null,[8,20,278,140],-1],
	"mix": [null,[302,22,150,138],-1],
	"flowtime": [[764,24,50,34],[764,24,50,34],-1],
	"flowbars": [[674,87,138,3],[674,87,138,3],-1],
	"breathe": [[752,146,58,16],[752,146,58,16],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_t": [[8,4,120,16],null,-1],
	"lbl_s": [[262,4,60,16],null,-1],
	"lbl_m": [[416,4,60,16],null,-1],
	"lbl_o1": [[104,144,146,16],null,-1],
	"lbl_o2": [[104,126,146,16],null,-1],
	"lbl_xy": [null,[8,4,140,14],-1],
	"lbl_p": [null,[302,4,160,14],-1],
	"lbl_flow": [[674,4,60,16],[674,4,60,16],-1],
	"Launchpad": [[416,146,240,16],[458,146,198,16],-1],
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
