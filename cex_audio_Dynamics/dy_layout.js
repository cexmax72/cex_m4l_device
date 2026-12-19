// dy_layout.js - cex_audio_Dynamics (from cex_instr_Strings/other/templates/layout.js)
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
	"panF": [[2,2,150,165],null,-1],
	"panD": [[156,2,140,165],null,-1],
	"panC": [[300,2,170,165],null,-1],
	"panM": [[474,2,200,165],null,-1],
	"panO": [[678,2,140,165],null,-1],
	"panXY": [null,[2,2,200,165],-1],
	"panP": [null,[206,2,612,165],-1],
	"panBG": [[0,0,820,169],[0,0,820,169],-1],
	"Shape": [[162,24,42,48],null,0],
	"Mod": [[206,24,42,48],null,-1,[206,96,42,48],null],
	"Sense": [[250,24,42,48],null,-1],
	"Ratio": [[250,96,42,48],null,-1],
	"Mix": [[686,30,42,48],null,-1],
	"Level": [[744,30,42,48],null,-1],
	"Shape 2": [[306,88,42,48],null,-1],
	"Mod 2": [[350,88,42,48],null,-1],
	"Attack": [[162,24,42,48],null,1],
	"Half": [[206,24,42,48],null,1],
	"Function": [[8,20,138,34],[486,48,326,32],-1],
	"Source": [[8,105,138,16],null,-1],
	"Mode": [[306,22,158,18],[486,84,326,16],-1],
	"Function 2": [[306,44,158,36],null,-1],
	"Character": [[8,75,138,15],[664,24,148,16],-1],
	"Alt": [[8,57,138,15],[590,20,70,24],-1],
	"Trig": [[162,96,80,34],[486,20,100,24],-1,[162,96,40,34],[486,20,100,24]],
	"Alt 2": [[398,104,66,18],null,-1],
	"mon": [[480,22,188,140],null,-1],
	"rtype": [[8,124,138,18],null,-1],
	"rchan": [[8,144,138,18],null,-1],
	"xy": [null,[8,20,188,140],0],
	"mix": [null,[212,22,268,138],0],
	"xy2": [null,[8,20,188,140],1],
	"mix2": [null,[212,22,268,138],1],
	"UI": [[772,4,42,15],[772,4,42,15],-1],
	"lbl_f": [[8,4,140,16],null,-1],
	"lbl_src": [[8,91,60,14],null,-1],
	"lbl_d": [[162,4,130,16],null,-1],
	"lbl_c": [[306,4,120,16],null,-1],
	"lbl_hint": [[306,146,160,16],null,-1],
	"lbl_m": [[480,4,60,16],null,-1],
	"lbl_o": [[684,4,60,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],0],
	"lbl_p": [null,[212,4,120,14],-1],
	"lbl_xy2": [null,[8,4,120,14],1],
	"Launchpad": [[684,146,128,16],[486,148,326,16],-1],
	"snapui": [null,[486,102,326,44],-1]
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
