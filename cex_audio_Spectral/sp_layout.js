// sp_layout.js - cex_audio_Spectral (from cex_instr_Strings/other/templates/layout.js)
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
	"panS": [[2,2,300,165],null,-1],
	"panF": [[306,2,170,165],null,-1],
	"panO": [[480,2,182,165],null,-1],
	"panXY": [null,[2,2,290,165],-1],
	"panP": [null,[296,2,366,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Position": [[8,22,42,48],null,-1],
	"Warp": [[56,22,42,48],null,-1],
	"Pitch": [[104,22,42,48],null,-1],
	"Refresh": [[152,22,42,48],null,-1],
	"Quant": [[200,22,42,48],null,-1],
	"Input": [[248,22,42,48],null,-1],
	"Mix": [[492,40,42,48],null,-1],
	"Level": [[540,40,42,48],null,-1],
	"Freeze Mode": [[312,100,78,16],null,-1],
	"Glitch Mode": [[394,100,76,16],null,-1],
	"Freeze": [[312,24,78,70],[458,22,86,58],-1],
	"Glitch": [[394,24,76,70],[458,84,86,58],-1],
	"spectrum": [[10,76,286,84],null,-1],
	"xy": [null,[8,20,278,140],-1],
	"mix": [null,[302,22,150,138],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_s": [[8,4,70,16],null,-1],
	"lbl_f": [[312,4,110,16],null,-1],
	"lbl_o": [[486,4,50,16],null,-1],
	"lbl_xy": [null,[8,4,120,14],-1],
	"lbl_p": [null,[302,4,120,14],-1],
	"Launchpad": [[486,146,170,16],[458,146,198,16],-1],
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
