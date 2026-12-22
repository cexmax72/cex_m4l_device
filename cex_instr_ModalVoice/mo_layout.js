// mo_layout.js - cex_instr_ModalVoice (from cex_instr_Strings/other/templates/layout.js)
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
	"panA1": [[2,2,96,165],[2,2,96,165],-1],
	"panA2": [[102,2,190,165],null,-1],
	"panA3": [[296,2,186,165],null,-1],
	"panA4": [[486,2,176,165],null,-1],
	"panB2": [null,[102,2,170,165],-1],
	"panB3": [null,[276,2,200,165],-1],
	"panB4": [null,[480,2,182,165],-1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Bow": [[108,17,44,48],null,-1],
	"Blow": [[166,17,44,48],null,-1],
	"Strike": [[224,17,44,48],null,-1],
	"Contour": [[108,67,44,48],[220,22,44,48],-1],
	"Flow": [[166,67,44,48],null,-1],
	"Mallet": [[224,67,44,48],null,-1],
	"Bow T": [[108,117,44,48],null,-1],
	"Blow T": [[166,117,44,48],null,-1],
	"Strike T": [[224,117,44,48],null,-1],
	"Timbre": [null,[220,92,44,48],-1],
	"Geometry": [[304,22,44,48],null,-1],
	"Brightness": [[362,22,44,48],null,-1],
	"Damping": [[420,22,44,48],[486,20,44,48],-1],
	"Position": [[304,94,44,48],[542,20,44,48],-1],
	"Space": [[362,94,44,48],[598,20,44,48],-1],
	"Fine": [[420,94,44,48],null,-1],
	"Transp": [[492,22,44,48],[486,84,44,48],-1],
	"Glide": [[552,22,44,48],null,-1],
	"Bend": [[612,22,44,48],null,-1],
	"Velo": [[492,92,44,48],[542,84,44,48],-1],
	"Level": [[612,92,44,48],[598,84,44,48],-1],
	"Model": [[8,22,84,76],[8,22,84,138],-1],
	"hint1": [[8,104,86,16],null,-1],
	"hint2": [[8,118,86,16],null,-1],
	"Voices": [[552,108,44,15],null,-1],
	"UI": [[737,4,42,15],[737,4,42,15],-1],
	"lbl_model": [[8,4,60,16],[8,4,60,16],-1],
	"lbl_exc": [[108,2,60,16],null,-1],
	"lbl_res": [[302,4,80,16],null,-1],
	"lbl_play": [[492,4,80,16],null,-1],
	"lbl_voices": [[552,92,46,14],null,-1],
	"lbl_mix": [null,[108,4,90,14],-1],
	"lbl_xy": [null,[282,4,150,14],-1],
	"lbl_resout": [null,[486,4,110,14],-1],
	"mix": [null,[108,20,104,140],-1],
	"xy": [null,[282,20,188,140],-1],
	"panV2": [[666,2,116,165],[666,2,116,165],-1],
	"lbl_motion": [[670,4,60,16],[670,4,60,16],-1],
	"WAV": [[667,45,38,48],[667,45,38,48],-1],
	"LFO Rate": [[705,45,38,48],[705,45,38,48],-1],
	"LFO Geo": [[667,96,38,48],[667,96,38,48],-1],
	"LFO Pos": [[705,96,38,48],[705,96,38,48],-1],
	"LFO Bright": [[743,96,38,48],[743,96,38,48],-1],
	"LFO Shape": [[744,46,36,14],[744,46,36,14],-1],
	"LFO Sync": [[744,62,36,14],[744,62,36,14],-1],
	"LFO Div": [[744,78,36,14],[744,78,36,14],-1],
	"Freeze": [[670,148,109,15],[670,148,109,15],-1],
	"drop": [[670,22,76,20],[670,22,76,20],-1],
	"wave": [[670,22,76,20],[670,22,76,20],-1],
	"Open": [[749,22,30,20],[749,22,30,20],-1],
	"panV3": [[786,2,148,165],[786,2,148,165],-1],
	"lbl_mat": [[792,4,60,16],[792,4,60,16],-1],
	"Material": [[792,23,136,15],[792,23,136,15],-1],
	"Inharm": [[794,96,44,48],[794,96,44,48],-1],
	"Buzz": [[842,96,44,48],[842,96,44,48],-1],
	"modes": [[792,44,136,44],[792,44,136,44],-1],
	"mdesc": [[792,148,138,14],[792,148,138,14],-1],
	"Launchpad": [[492,146,166,16],[486,146,170,16],-1]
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
