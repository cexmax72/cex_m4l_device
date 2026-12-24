// tr_layout.js - cex_instr_Terrain (generated from cex_instr_Strings/other/templates/layout.js: edit the template)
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
	"orbit": [[8,40,112,122],[8,21,318,141],-1],
	"map": [[8,40,112,122],[8,21,318,141],-1],
	"wave": [[218,21,220,36],null,-1],
	"pick": [null,[340,22,101,92],-1],
	"Surface": [[8,21,96,15],null,-1],
	"Morph To": [[108,21,96,15],[340,133,100,15],-1],
	"Morph": [[120,42,44,48],null,-1],
	"Detail": [[163,42,44,48],null,-1],
	"Warp": [[120,104,44,48],null,-1],
	"Smooth": [[163,104,44,48],null,-1],
	"Sides": [[218,60,44,48],null,-1],
	"Star": [[262,60,44,48],null,-1],
	"Radius": [[306,60,44,48],null,-1],
	"X": [[350,60,44,48],null,-1],
	"Y": [[394,60,44,48],null,-1],
	"Petals": [[218,113,44,48],null,-1],
	"Stretch": [[262,113,44,48],null,-1],
	"Rotate": [[306,113,44,48],null,-1],
	"Shear": [[350,113,44,48],null,-1],
	"Width": [[394,113,44,48],null,-1],
	"Motion": [[452,21,179,15],null,-1],
	"Sync": [[584,4,47,14],null,-1],
	"Rate": [[452,42,44,48],[830,90,44,48],0],
	"Div": [[452,42,44,48],[830,90,44,48],1],
	"M XY": [[496,42,44,48],null,-1],
	"M Radius": [[540,42,44,48],null,-1],
	"M Morph": [[584,42,44,48],null,-1],
	"E Attack": [[452,104,44,48],null,-1],
	"E Decay": [[496,104,44,48],null,-1],
	"E Radius": [[540,104,44,48],null,-1],
	"E Morph": [[584,104,44,48],null,-1],
	"Filter": [[726,4,92,14],null,-1],
	"Cutoff": [[642,42,44,48],null,-1],
	"Reso": [[686,42,44,48],null,-1],
	"F Env": [[730,42,44,48],null,-1],
	"Key": [[774,42,44,48],null,-1],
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
	"orbs": [null,[454,21,220,143],-1],
	"plays": [null,[688,21,128,143],-1],
	"scatter": [null,[830,56,92,30],-1],
	"UI": [[884,4,38,14],[884,4,38,14],-1],
	"Launchpad": [[867,40,55,14],[867,141,55,21],-1],
	"lbl_ter": [[6,4,60,16],[6,4,60,16],-1],
	"lbl_sur": [null,[338,4,50,16],-1],
	"lbl_orb": [[216,4,60,16],[452,4,60,16],-1],
	"lbl_mot": [[450,4,60,16],null,-1],
	"lbl_env": [[450,89,60,16],null,-1],
	"lbl_fil": [[642,4,80,16],null,-1],
	"lbl_play": [null,[686,4,60,16],-1],
	"lbl_out": [[828,4,40,16],[828,4,40,16],-1],
	"lbl_to": [null,[338,116,60,16],-1],
	"lbl_voi": [[828,20,44,16],null,-1],
	"Eco": [[830,40,34,14],[830,141,34,21],-1]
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
		const show = r && (k < 0 || k === curBank);
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", show ? 0 : 1);
	}
}
function bank(v) { curBank = v ? 1 : 0; apply(); }     // Sync: Rate in Hz or note values
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
