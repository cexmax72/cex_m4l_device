// to_layout.js - cex_instr_TableOsc (from cex_instr_Strings/other/templates/layout.js)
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
	"panW": [[786,2,148,165],[786,2,148,165],-1],
	"panA1": [[2,2,250,165],null,-1],
	"panA2": [[256,2,56,165],null,-1],
	"panA3": [[316,2,140,165],null,-1],
	"panA4": [[460,2,92,165],null,-1],
	"panA5": [[556,2,106,165],null,-1],
	"panB1": [null,[2,2,330,165],-1],
	"panB2": [null,[336,2,92,165],-1],
	"panB3": [null,[432,2,230,165],-1],
	"panX": [[666,2,116,165],[666,2,116,165],-1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Position": [[84,116,42,48],null,-1],
	"Fade": [[128,116,42,48],null,-1],
	"Wave": [[262,20,42,48],[612,22,42,48],-1],
	"Sub": [[262,68,42,48],[568,22,42,48],-1],
	"Env Attack": [[320,22,42,48],null,-1],
	"Env Decay": [[364,22,42,48],null,-1],
	"LFO Rate": [[408,22,42,48],[524,22,42,48],-1],
	"Env Pos": [[320,94,42,48],[436,22,42,48],-1],
	"LFO Pos": [[364,94,42,48],[480,22,42,48],-1],
	"Attack": [[464,22,42,48],[436,92,42,48],-1],
	"Decay": [[508,22,42,48],null,-1],
	"Sustain": [[464,94,42,48],null,-1],
	"Release": [[508,94,42,48],[480,92,42,48],-1],
	"Fine": [[172,116,42,48],null,-1],
	"Transp": [[560,20,42,48],[524,92,42,48],-1],
	"Glide": [[604,20,42,48],null,-1],
	"Bend": [[560,68,42,48],null,-1],
	"Velo": [[604,68,42,48],[568,92,42,48],-1],
	"Voices": [[560,116,42,48],null,-1],
	"Level": [[604,116,42,48],[612,92,42,48],-1],
	"Detune": [[703,40,42,48],[703,40,42,48],-1],
	"Width": [[677,104,42,48],[677,104,42,48],-1],
	"Offset": [[729,104,42,48],[729,104,42,48],-1],
	"Warp Amount": [[788,41,40,48],[788,41,40,48],-1],
	"Warp Ratio": [[825,41,36,48],[825,41,36,48],-1],
	"Env Warp": [[860,41,36,48],[860,41,36,48],-1],
	"LFO Warp": [[895,41,36,48],[895,41,36,48],-1],
	"Stretch": [[798,113,42,48],[798,113,42,48],-1],
	"Smear": [[844,113,42,48],[844,113,42,48],-1],
	"Bank": [[8,22,70,92],[342,22,80,138],-1],
	"drop": [[8,120,70,42],null,-1],
	"view": [[84,22,162,92],[8,20,318,142],-1],
	"Warp": [[792,21,136,16],[792,21,136,16],-1],
	"specreset": [[890,129,38,17],[890,129,38,17],-1],
	"lbl_warp": [[792,4,60,16],[792,4,60,16],-1],
	"lbl_spec": [[792,97,60,16],[792,97,60,16],-1],
	"lbl_bank2": [[858,97,74,16],[858,97,74,16],-1],
	"lbl_x": [[672,4,60,16],[672,4,60,16],-1],
	"Unison": [[718,5,58,15],[718,5,58,15],-1],
	"LFO Sync": [[364,4,32,14],[524,146,32,16],-1],
	"LFO Div": [[400,4,52,14],[560,146,52,16],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_table": [[8,4,60,16],[8,4,60,14],-1],
	"lbl_mix": [[262,4,40,16],null,-1],
	"lbl_bank": [null,[342,4,60,14],-1],
	"lbl_mod": [[322,4,40,16],null,-1],
	"lbl_amp": [[466,4,40,16],null,-1],
	"lbl_play": [[560,4,54,16],null,-1],
	"lbl_mout": [null,[438,4,140,14],-1],
	"Launchpad": [[464,146,84,16],[436,146,84,16],-1]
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
