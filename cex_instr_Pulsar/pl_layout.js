// pl_layout.js - cex_instr_Pulsar (generated from cex_instr_Strings/other/templates/layout.js: edit the template)
// Switch between the two UI layouts (object [v8]): A = Panel, B = Performance.
// The controls are the same objects: the script only changes presentation_rect and hidden,
// so values, automation and controller mappings stay the same in both layouts.
//
// Inlet 0: layout <0|1>
// The LAYOUT table is written by the generator: varname -> [rect A | null, rect B | null, bank | -1]

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panA1": [[2,2,208,165],null,-1],
	"panA2": [[212,2,232,165],null,-1],
	"panA3": [[446,2,190,165],null,-1],
	"panA4": [[638,2,184,165],null,-1],
	"panB1": [null,[2,2,330,165],-1],
	"panB2": [null,[334,2,112,165],-1],
	"panB3": [null,[448,2,232,165],-1],
	"panB4": [null,[682,2,140,165],-1],
	"panC": [[824,2,104,165],[824,2,104,165],-1],
	"panBG": [[0,0,930,169],[0,0,930,169],-1],
	"train": [[8,40,196,60],null,-1],
	"mask": [[490,73,141,26],[454,21,220,22],-1],
	"spec": [null,[8,21,318,141],-1],
	"pick": [null,[340,22,101,92],-1],
	"Wave": [[8,21,96,15],null,-1],
	"Envelope": [[108,21,96,15],[340,133,100,15],-1],
	"Cycles": [[8,108,44,48],null,-1],
	"Skew": [[58,108,44,48],null,-1],
	"Bend": [[108,108,44,48],null,-1],
	"Overlap": [[158,108,44,48],null,-1],
	"Freq 1": [[218,19,44,48],null,-1],
	"Freq 2": [[262,19,44,48],null,-1],
	"Freq 3": [[306,19,44,48],null,-1],
	"Level 1": [[218,68,44,48],null,-1],
	"Level 2": [[262,68,44,48],null,-1],
	"Level 3": [[306,68,44,48],null,-1],
	"Pan 1": [[218,117,44,48],null,-1],
	"Pan 2": [[262,117,44,48],null,-1],
	"Pan 3": [[306,117,44,48],null,-1],
	"Shift": [[350,19,44,48],null,-1],
	"Track": [[394,19,44,48],null,-1],
	"Spread": [[350,68,44,48],null,-1],
	"Detune": [[394,68,44,48],null,-1],
	"Vowel": [[350,117,44,48],null,-1],
	"Tone": [[394,117,44,48],null,-1],
	"Train": [[496,4,86,14],[498,4,86,14],-1],
	"Sync": [[584,4,47,14],[627,4,47,14],-1],
	"Rate": [[452,22,44,48],null,0],
	"Div": [[452,22,44,48],null,1],
	"Sweep": [[496,22,44,48],[830,90,44,48],-1],
	"Time": [[540,22,44,48],null,-1],
	"Jitter": [[584,22,44,48],null,-1],
	"Burst": [[452,106,44,48],null,-1],
	"Rest": [[496,106,44,48],null,-1],
	"Random": [[540,106,44,48],null,-1],
	"Channel": [[584,106,44,48],null,-1],
	"L Sync": [[770,4,47,14],null,-1],
	"L Rate": [[642,38,44,48],null,2],
	"L Div": [[642,38,44,48],null,3],
	"LFO": [[686,38,44,48],null,-1],
	"E Decay": [[730,38,44,48],null,-1],
	"F Env": [[774,38,44,48],null,-1],
	"Attack": [[642,104,44,48],null,-1],
	"Decay": [[686,104,44,48],null,-1],
	"Sustain": [[730,104,44,48],null,-1],
	"Release": [[774,104,44,48],null,-1],
	"Voices": [[872,21,50,15],null,-1],
	"Coarse": [[830,58,44,48],null,-1],
	"Fine": [[876,58,44,48],null,-1],
	"Glide": [[830,112,44,48],null,-1],
	"Freeze": [null,[830,22,92,30],-1],
	"Level": [[876,112,44,48],[878,90,44,48],-1],
	"drop": [[144,4,60,14],[388,4,54,14],-1],
	"trns": [null,[454,47,220,117],-1],
	"plays": [null,[688,21,128,143],-1],
	"scatter": [null,[830,56,92,30],-1],
	"UI": [[884,4,38,14],[884,4,38,14],-1],
	"Launchpad": [[830,40,92,14],[830,141,92,21],-1],
	"lbl_pul": [[6,4,60,16],[338,4,50,16],-1],
	"lbl_for": [[216,4,60,16],[6,4,60,16],-1],
	"lbl_tra": [[450,4,46,16],[452,4,46,16],-1],
	"lbl_mas": [[450,76,40,16],null,-1],
	"lbl_mot": [[642,4,80,16],null,-1],
	"lbl_play": [null,[686,4,60,16],-1],
	"lbl_out": [[828,4,40,16],[828,4,40,16],-1],
	"lbl_env": [null,[338,116,60,16],-1],
	"lbl_voi": [[828,20,44,16],null,-1]
};
// </LAYOUT>

let lay = 0, curBank = 0;
const PATCHER = this.patcher;

function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const [a, b, k] = LAYOUT[name];
		const r = lay ? b : a;
		const show = r && (k < 0 || k === curBank || k === curL);
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", show ? 0 : 1);
	}
}
let curL = 2;
function bank(v) { curBank = v ? 1 : 0; apply(); }     // Sync: Rate in Hz or note values
function lbank(v) { curL = v ? 3 : 2; apply(); }       // the same for Motion
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
