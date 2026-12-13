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
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Rate": [[8,50,42,48],null,-1],
	"Interp": [[56,50,42,48],null,-1],
	"Random": [[104,50,42,48],null,-1],
	"Step": [[152,50,42,48],null,-1],
	"Width": [[200,50,42,48],null,-1],
	"Ratio": [[262,114,42,48],null,-1],
	"Thresh": [[310,114,42,48],null,-1],
	"Amount": [[358,114,42,48],null,-1],
	"Depth 1": [[582,24,74,15],null,-1],
	"Depth 2": [[582,48,74,15],null,-1],
	"Depth 3": [[582,72,74,15],null,-1],
	"Depth 4": [[582,96,74,15],null,-1],
	"Ramp": [[8,22,108,16],[458,88,86,16],-1],
	"Sync": [[120,22,40,16],[458,110,86,16],-1],
	"Trig": [[164,22,40,16],[458,22,86,40],-1],
	"Freeze": [[208,22,40,16],[458,66,86,16],-1],
	"scope": [[262,22,138,88],null,-1],
	"map1": [[416,22,30,20],null,-1],
	"name1": [[450,24,128,18],null,-1],
	"map2": [[416,46,30,20],null,-1],
	"name2": [[450,48,128,18],null,-1],
	"map3": [[416,70,30,20],null,-1],
	"name3": [[450,72,128,18],null,-1],
	"map4": [[416,94,30,20],null,-1],
	"name4": [[450,96,128,18],null,-1],
	"xy": [null,[8,20,278,140],-1],
	"mix": [null,[302,22,150,138],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_t": [[8,4,120,16],null,-1],
	"lbl_s": [[262,4,60,16],null,-1],
	"lbl_m": [[416,4,60,16],null,-1],
	"lbl_o1": [[8,112,238,16],null,-1],
	"lbl_o2": [[8,128,238,16],null,-1],
	"lbl_xy": [null,[8,4,140,14],-1],
	"lbl_p": [null,[302,4,160,14],-1],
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
