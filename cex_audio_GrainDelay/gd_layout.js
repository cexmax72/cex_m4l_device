// gd_layout.js - cex_audio_GrainDelay (from cex_instr_Strings/other/templates/layout.js)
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
	"panF": [[806,2,54,165],[806,2,54,165],-1],
	"panG": [[2,2,266,165],null,-1],
	"panS": [[272,2,134,165],null,-1],
	"panM": [[410,2,92,165],null,-1],
	"panB": [[506,2,84,165],null,-1],
	"panO": [[594,2,208,165],null,-1],
	"panXY": [null,[2,2,200,165],-1],
	"panP": [null,[206,2,596,165],-1],
	"panBG": [[0,0,862,169],[0,0,862,169],-1],
	"Time": [[8,24,42,48],null,-1],
	"Size": [[60,24,42,48],null,-1],
	"Shape": [[112,24,42,48],null,-1],
	"Pitch": [[164,24,42,48],null,-1],
	"Gliss": [[216,24,42,48],null,-1],
	"T Rnd": [[8,96,42,48],null,-1],
	"S Rnd": [[60,96,42,48],null,-1],
	"Sh Rnd": [[112,96,42,48],null,-1],
	"P Rnd": [[164,96,42,48],null,-1],
	"Density": [[280,24,42,48],null,-1],
	"Ratio": [[342,24,42,48],null,-1],
	"Feedback": [[602,30,42,48],null,-1],
	"Mix": [[652,30,42,48],null,-1],
	"Reverb": [[702,30,42,48],null,-1],
	"Level": [[752,30,42,48],null,-1],
	"Filter": [[809,20,42,48],[809,20,42,48],-1],
	"F Freq": [[809,68,42,48],[809,68,42,48],-1],
	"F Rnd": [[809,116,42,48],[809,116,42,48],-1],
	"Media": [[416,24,80,132],null,-1],
	"Mode": [[164,4,98,15],[690,22,106,34],-1],
	"Freeze": [[342,82,58,34],[580,22,104,34],-1],
	"Latch": [[278,124,60,18],null,-1],
	"Sync": [[342,124,58,18],null,-1],
	"Seed": [null,null,-1],
	"Reverse": [[512,24,72,22],null,-1],
	"Normalize": [[512,50,72,22],null,-1],
	"Fade": [[512,76,72,22],null,-1],
	"Shuffle": [[512,102,72,22],null,-1],
	"Undo": [[512,128,72,22],null,-1],
	"SeedBtn": [[278,82,60,34],[470,22,104,34],-1],
	"xy": [null,[8,20,188,140],-1],
	"mix": [null,[212,22,250,138],-1],
	"UI": [[756,4,42,15],[756,4,42,15],-1],
	"lbl_g": [[8,4,120,16],null,0],
	"lbl_s": [[278,4,60,16],null,-1],
	"lbl_m": [[416,4,60,16],null,-1],
	"lbl_b": [[512,4,60,16],null,-1],
	"lbl_o": [[600,4,60,16],null,-1],
	"lbl_hint": [[600,100,198,16],null,-1],
	"lbl_hint2": [[600,116,198,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],-1],
	"lbl_p": [null,[212,4,120,14],-1],
	"lbl_f": [[808,4,52,16],[808,4,52,16],-1],
	"lbl_gd": [[8,4,120,16],null,1],
	"Launchpad": [[602,146,194,16],[470,146,326,16],-1],
	"snapui": [null,[470,62,326,78],-1]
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
