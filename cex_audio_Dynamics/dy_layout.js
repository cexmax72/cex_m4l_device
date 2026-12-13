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
	"panD": [[156,2,170,165],null,-1],
	"panM": [[330,2,200,165],null,-1],
	"panO": [[534,2,128,165],null,-1],
	"panXY": [null,[2,2,200,165],-1],
	"panP": [null,[206,2,456,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Shape": [[164,24,42,48],null,-1],
	"Mod": [[216,24,42,48],null,-1],
	"Sense": [[268,24,42,48],null,-1],
	"Ratio": [[268,96,42,48],null,-1],
	"Mix": [[542,30,42,48],null,-1],
	"Level": [[600,30,42,48],null,-1],
	"Function": [[8,22,138,40],[420,58,236,36],-1],
	"Source": [[8,108,138,18],null,-1],
	"Alt": [[8,68,138,18],[538,22,118,30],-1],
	"Trig": [[164,96,74,34],[420,22,114,30],-1],
	"mon": [[336,22,188,140],null,-1],
	"xy": [null,[8,20,188,140],-1],
	"mix": [null,[212,22,200,138],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_f": [[8,4,140,16],null,-1],
	"lbl_src": [[8,92,60,14],null,-1],
	"lbl_d": [[162,4,80,16],null,-1],
	"lbl_m": [[336,4,60,16],null,-1],
	"lbl_o": [[540,4,60,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],-1],
	"lbl_p": [null,[212,4,120,14],-1],
	"Launchpad": [[540,146,116,16],[420,146,236,16],-1],
	"snapui": [null,[420,98,236,44],-1]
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
