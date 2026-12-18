// sa_layout.js - cex_audio_Segments (from cex_instr_Strings/other/templates/layout.js)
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
	"panT": [[2,2,296,165],null,-1],
	"panC": [[302,2,160,165],null,-1],
	"panM": [[466,2,252,165],null,-1],
	"panV": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,422,165],-1],
	"panBG": [[0,0,720,169],[0,0,720,169],-1],
	"Type 1": [[8,22,44,15],null,-1],
	"Type 2": [[56,22,44,15],null,-1],
	"Type 3": [[104,22,44,15],null,-1],
	"Type 4": [[152,22,44,15],null,-1],
	"Type 5": [[200,22,44,15],null,-1],
	"Type 6": [[248,22,44,15],null,-1],
	"Main 1": [[8,58,42,48],null,-1],
	"Main 2": [[56,58,42,48],null,-1],
	"Main 3": [[104,58,42,48],null,-1],
	"Main 4": [[152,58,42,48],null,-1],
	"Main 5": [[200,58,42,48],null,-1],
	"Main 6": [[248,58,42,48],null,-1],
	"Aux 1": [[8,108,42,48],null,-1],
	"Aux 2": [[56,108,42,48],null,-1],
	"Aux 3": [[104,108,42,48],null,-1],
	"Aux 4": [[152,108,42,48],null,-1],
	"Aux 5": [[200,108,42,48],null,-1],
	"Aux 6": [[248,108,42,48],null,-1],
	"Length": [[308,22,42,48],null,-1],
	"Ratio": [[308,72,42,48],null,-1],
	"Thresh": [[356,72,42,48],null,-1],
	"Amount": [[356,22,42,48],null,-1],
	"Depth 1": [[638,24,74,15],null,-1],
	"Depth 2": [[638,48,74,15],null,-1],
	"Depth 3": [[638,72,74,15],null,-1],
	"Depth 4": [[638,96,74,15],null,-1],
	"Source": [[404,42,52,54],[550,42,60,54],-1],
	"Loop 1": [[8,40,44,14],null,-1],
	"Loop 2": [[56,40,44,14],null,-1],
	"Loop 3": [[104,40,44,14],null,-1],
	"Loop 4": [[152,40,44,14],null,-1],
	"Loop 5": [[200,40,44,14],null,-1],
	"Loop 6": [[248,40,44,14],null,-1],
	"Sync": [[308,144,72,16],[458,66,86,16],-1],
	"Trig": [[384,144,72,16],[458,22,86,40],-1],
	"Free": [[404,22,52,16],[550,22,60,16],-1],
	"scope": [null,[458,86,86,56],-1],
	"map1": [[472,22,30,20],null,-1],
	"name1": [[506,24,128,18],null,-1],
	"map2": [[472,46,30,20],null,-1],
	"name2": [[506,48,128,18],null,-1],
	"map3": [[472,70,30,20],null,-1],
	"name3": [[506,72,128,18],null,-1],
	"map4": [[472,94,30,20],null,-1],
	"name4": [[506,96,128,18],null,-1],
	"mix": [null,[302,22,150,138],-1],
	"view": [null,[8,8,278,152],-1],
	"UI": [[672,4,42,15],[672,4,42,15],-1],
	"lbl_t": [[8,4,160,16],null,-1],
	"lbl_c": [[308,4,60,16],null,-1],
	"lbl_m": [[472,4,60,16],null,-1],
	"lbl_p": [null,[302,4,160,14],-1],
	"lbl_fn": [[308,124,150,16],null,-1],
	"Launchpad": [[472,146,240,16],[458,146,254,16],-1],
	"snapui": [null,[616,22,96,120],-1]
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
