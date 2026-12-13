// ka_layout.js - cex_audio_Keyframer (from cex_instr_Strings/other/templates/layout.js)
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
	"panK": [[256,2,150,165],null,-1],
	"panM": [[410,2,252,165],null,-1],
	"panV": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Frame": [[8,20,42,48],null,-1],
	"Ch 1": [[56,20,42,48],null,-1],
	"Ch 2": [[104,20,42,48],null,-1],
	"Ch 3": [[152,20,42,48],null,-1],
	"Ch 4": [[200,20,42,48],null,-1],
	"Ease 1": [[56,72,44,15],null,-1],
	"Ease 2": [[104,72,44,15],null,-1],
	"Ease 3": [[152,72,44,15],null,-1],
	"Ease 4": [[200,72,44,15],null,-1],
	"Rate": [[8,114,42,48],null,-1],
	"Ratio": [[262,114,42,48],null,-1],
	"Thresh": [[310,114,42,48],null,-1],
	"Amount": [[358,114,42,48],null,-1],
	"Depth 1": [[582,24,74,15],null,-1],
	"Depth 2": [[582,48,74,15],null,-1],
	"Depth 3": [[582,72,74,15],null,-1],
	"Depth 4": [[582,96,74,15],null,-1],
	"Drive": [[8,94,130,16],[458,82,86,16],-1],
	"Sync": [[142,94,50,16],[458,102,86,16],-1],
	"Trig": [[196,94,50,16],[458,56,86,22],-1],
	"Add": [[8,72,44,16],[458,22,86,30],-1],
	"Delete": [[60,132,56,16],null,-1],
	"Clear": [[120,132,56,16],null,-1],
	"map1": [[416,22,30,20],null,-1],
	"name1": [[450,24,128,18],null,-1],
	"map2": [[416,46,30,20],null,-1],
	"name2": [[450,48,128,18],null,-1],
	"map3": [[416,70,30,20],null,-1],
	"name3": [[450,72,128,18],null,-1],
	"map4": [[416,94,30,20],null,-1],
	"name4": [[450,96,128,18],null,-1],
	"mix": [null,[302,22,150,138],-1],
	"view": [[262,22,138,88],[8,20,278,140],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_t": [[8,4,120,16],null,-1],
	"lbl_k": [[262,4,80,16],null,-1],
	"lbl_m": [[416,4,60,16],null,-1],
	"lbl_v": [null,[8,4,200,14],-1],
	"lbl_p": [null,[302,4,160,14],-1],
	"Launchpad": [[416,146,240,16],[458,146,198,16],-1],
	"snapui": [null,[550,22,106,120],-1]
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
