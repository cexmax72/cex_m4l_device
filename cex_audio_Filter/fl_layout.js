// fl_layout.js - cex_audio_Filter (from cex_instr_Strings/other/templates/layout.js)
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
	"panF": [[2,2,134,165],null,-1],
	"panL": [[140,2,134,165],null,-1],
	"panE": [[278,2,92,165],null,-1],
	"panD": [[374,2,170,165],null,-1],
	"panO": [[548,2,114,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Cutoff": [[8,44,42,48],null,-1],
	"Res": [[50,44,42,48],null,-1],
	"Drive": [[92,44,42,48],null,-1],
	"Spread": [[8,104,42,48],null,-1],
	"LFO Amt": [[50,104,42,48],null,-1],
	"Env Amt": [[92,104,42,48],null,-1],
	"Rate": [[146,44,42,48],[458,42,42,48],-1],
	"Division": [[188,44,42,48],[502,42,42,48],-1],
	"Phase": [[230,44,42,48],null,-1],
	"Attack": [[284,44,42,48],null,-1],
	"Release": [[326,44,42,48],null,-1],
	"Res Mod": [[284,104,42,48],null,-1],
	"Mix": [[554,44,42,48],null,-1],
	"Level": [[600,44,42,48],[502,96,42,48],-1],
	"Mode": [[8,22,122,16],[302,22,150,16],-1],
	"Shape": [[146,22,88,16],[458,22,110,16],-1],
	"Sync": [[238,22,30,16],[572,22,36,16],-1],
	"resp": [[380,22,158,138],null,-1],
	"lfoview": [[146,104,122,48],null,-1],
	"xy": [null,[8,20,278,140],-1],
	"mix": [null,[302,42,150,118],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_f": [[8,4,60,16],null,-1],
	"lbl_l": [[146,4,40,16],null,-1],
	"lbl_e": [[284,4,70,16],null,-1],
	"lbl_d": [[380,4,70,16],null,-1],
	"lbl_o": [[554,4,50,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],-1],
	"lbl_p": [null,[302,4,120,14],-1],
	"Launchpad": [[554,146,102,16],[458,146,198,16],-1],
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
