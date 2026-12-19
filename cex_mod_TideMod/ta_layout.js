// ta_layout.js - cex_audio_TideMod (from cex_instr_Strings/other/templates/layout.js)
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
	"Rate": [[8,42,42,48],null,-1],
	"Shape": [[56,42,42,48],null,-1],
	"Slope": [[104,42,42,48],null,-1],
	"Smooth": [[152,42,42,48],null,-1],
	"Shift": [[200,42,42,48],null,-1],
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
	"Ramp": [[8,22,124,16],[458,84,86,16],-1],
	"Output": [[8,112,238,16],null,-1],
	"Sync": [[138,22,50,16],[458,106,86,16],-1],
	"Trig": [[192,22,54,16],[458,22,86,56],-1],
	"Q 1": [[526,23,24,16],null,-1],
	"Q 2": [[526,45,24,16],null,-1],
	"Q 3": [[526,67,24,16],null,-1],
	"Q 4": [[526,89,24,16],null,-1],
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
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_t": [[8,4,120,16],null,-1],
	"lbl_s": [[262,4,60,16],null,-1],
	"lbl_m": [[416,4,60,16],null,-1],
	"lbl_out": [[8,94,60,16],null,-1],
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
