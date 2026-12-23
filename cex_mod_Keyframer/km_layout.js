// km_layout.js - cex_midi_Keyframer (from cex_instr_Strings/other/templates/layout.js)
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
	"Frame": [[8,20,42,48],null,0],
	"Ch 1": [[56,20,42,48],null,0],
	"Ch 2": [[104,20,42,48],null,0],
	"Ch 3": [[152,20,42,48],null,0],
	"Ch 4": [[200,20,42,48],null,0],
	"Ease 1": [[56,72,44,15],null,0],
	"Ease 2": [[104,72,44,15],null,0],
	"Ease 3": [[152,72,44,15],null,0],
	"Ease 4": [[200,72,44,15],null,0],
	"Rate": [[8,114,42,48],null,-1,[8,40,42,48],null],
	"Ratio": [[262,114,42,48],null,-1],
	"Amount": [[358,114,42,48],null,-1],
	"Depth 1": [[582,24,74,15],null,-1],
	"Depth 2": [[582,48,74,15],null,-1],
	"Depth 3": [[582,72,74,15],null,-1],
	"Depth 4": [[582,96,74,15],null,-1],
	"Shape": [[56,40,42,48],null,1],
	"Sh Spr": [[104,40,42,48],null,1],
	"Ph Spr": [[152,40,42,48],null,1],
	"Couple": [[200,40,42,48],null,1],
	"Resp 1": [[56,126,44,15],null,-1,[56,142,44,15],null],
	"Resp 2": [[104,126,44,15],null,-1,[104,142,44,15],null],
	"Resp 3": [[152,126,44,15],null,-1,[152,142,44,15],null],
	"Resp 4": [[200,126,44,15],null,-1,[200,142,44,15],null],
	"Trig Len": [[306,127,48,15],null,-1],
	"Trig Note": [[306,146,48,15],null,-1],
	"Depth T": [[582,120,74,15],null,-1],
	"Drive": [[8,94,130,16],[458,82,86,16],0],
	"Mode": [[150,4,98,16],[458,122,86,16],-1],
	"Sync": [[142,94,50,16],[458,102,86,16],-1,[8,102,60,16],[458,82,86,16]],
	"Trig": [[196,94,50,16],[458,56,86,22],-1,[72,102,60,16],[458,56,86,22]],
	"Add": [[8,72,44,16],[458,22,86,30],0],
	"Delete": [[56,146,44,16],null,0],
	"Clear": [[104,146,44,16],null,0],
	"Freeze": [[136,102,60,16],[458,22,86,30],1],
	"scope": [[262,22,138,88],[8,20,278,140],1],
	"map1": [[416,22,30,20],null,-1],
	"name1": [[450,24,128,18],null,-1],
	"map2": [[416,46,30,20],null,-1],
	"name2": [[450,48,128,18],null,-1],
	"map3": [[416,70,30,20],null,-1],
	"name3": [[450,72,128,18],null,-1],
	"map4": [[416,94,30,20],null,-1],
	"name4": [[450,96,128,18],null,-1],
	"map5": [[416,118,30,20],null,-1],
	"name5": [[450,120,128,18],null,-1],
	"mix": [null,[302,22,150,138],0],
	"mix2": [null,[302,22,150,138],1],
	"view": [[262,22,138,88],[8,20,278,140],0],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_t": [[8,4,120,16],null,0],
	"lbl_k": [[262,4,80,16],null,0],
	"lbl_m": [[416,4,60,16],null,-1],
	"lbl_v": [null,[8,4,200,14],0],
	"lbl_p": [null,[302,4,160,14],-1],
	"lbl_t2": [[8,4,130,16],null,1],
	"lbl_k2": [[262,4,80,16],null,1],
	"lbl_v2": [null,[8,4,200,14],1],
	"lbl_h1": [[8,141,50,16],null,1],
	"lbl_h2": [[8,122,240,16],null,1],
	"lbl_r": [[56,111,80,16],null,0],
	"lbl_tr": [[304,111,54,16],null,-1],
	"Launchpad": [[416,146,240,16],[458,146,198,16],-1],
	"snapui": [null,[550,22,106,120],-1]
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
