// rv_layout.js - cex_audio_Reverb (from cex_instr_Strings/other/templates/layout.js)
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
	"panR": [[2,2,218,165],null,-1],
	"panF": [[224,2,246,165],null,-1],
	"panO": [[474,2,188,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Time": [[8,44,42,48],null,-1],
	"Diffusion": [[50,44,42,48],null,-1],
	"Damping": [[92,44,42,48],null,-1],
	"Low Cut": [[134,44,42,48],null,-1],
	"Input": [[176,44,42,48],null,-1],
	"Shimmer": [[8,104,42,48],null,-1],
	"Width": [[50,104,42,48],null,-1],
	"Duck": [[346,104,42,48],[504,96,42,48],-1],
	"Tail Mix": [[398,104,42,48],null,-1],
	"Mix": [[480,44,42,48],null,-1],
	"Level": [[526,44,42,48],[458,96,42,48],-1],
	"Freeze Mode": [[346,22,118,16],[522,22,134,16],-1],
	"Freeze": [[230,24,110,134],[458,22,60,60],-1],
	"xy": [null,[8,20,278,140],-1],
	"mix": [null,[302,22,150,138],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_r": [[8,4,60,16],null,-1],
	"lbl_f": [[230,4,60,16],null,-1],
	"lbl_o": [[480,4,60,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],-1],
	"lbl_p": [null,[302,4,120,14],-1],
	"Launchpad": [[480,146,176,16],[458,146,198,16],-1],
	"snapui": [null,[552,42,104,100],-1]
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
