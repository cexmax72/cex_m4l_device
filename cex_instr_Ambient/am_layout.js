// am_layout.js - cex_instr_Ambient (generated from cex_instr_Strings/other/templates/layout.js: edit the template)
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
	"panA1": [[2,2,112,165],null,-1],
	"panA2": [[116,2,240,165],null,-1],
	"panA3": [[358,2,190,165],null,-1],
	"panA4": [[550,2,200,165],null,-1],
	"panB1": [null,[2,2,256,165],-1],
	"panB2": [null,[260,2,188,165],-1],
	"panB3": [null,[450,2,166,165],-1],
	"panB4": [null,[618,2,132,165],-1],
	"panC": [[752,2,176,165],[752,2,176,165],-1],
	"panBG": [[0,0,930,169],[0,0,930,169],-1],
	"Grains": [[326,4,24,14],[228,4,24,14],-1],
	"Grains From": [[122,21,74,15],null,-1],
	"Wave Bank": [[199,21,70,15],null,-1],
	"Freeze": [[272,21,78,15],[8,138,118,23],-1],
	"Wave": [[196,42,44,48],null,-1],
	"Size": [[235,42,44,48],null,-1],
	"Density": [[274,42,44,48],null,-1],
	"Spray": [[312,42,44,48],null,-1],
	"Glide": [[117,104,44,48],null,-1],
	"Attack": [[156,104,44,48],null,-1],
	"Release": [[195,104,44,48],null,-1],
	"Pitch": [[234,104,44,48],null,-1],
	"Tone": [[273,104,44,48],null,-1],
	"G Level": [[312,104,44,48],null,-1],
	"Strings": [[518,4,24,14],[418,4,24,14],-1],
	"Strings From": [[364,21,84,15],null,-1],
	"Strings Mode": [[452,21,92,15],null,-1],
	"Decay": [[359,42,44,48],null,-1],
	"Bright": [[406,42,44,48],null,-1],
	"Position": [[453,42,44,48],null,-1],
	"Soft": [[500,42,44,48],null,-1],
	"Body": [[359,104,44,48],null,-1],
	"Body Size": [[406,104,44,48],null,-1],
	"Spread": [[453,104,44,48],null,-1],
	"S Level": [[500,104,44,48],null,-1],
	"Rhythm": [[720,4,24,14],[586,4,24,14],-1],
	"Rhythm From": [[556,21,84,15],null,-1],
	"Rhythm Mode": [[644,21,100,15],null,-1],
	"Low K": [[580,41,21,14],null,-1],
	"Low N": [[603,41,21,14],null,-1],
	"Mid K": [[580,56,21,14],null,-1],
	"Mid N": [[603,56,21,14],null,-1],
	"Tick K": [[580,71,21,14],null,-1],
	"Tick N": [[603,71,21,14],null,-1],
	"Air K": [[580,86,21,14],null,-1],
	"Air N": [[603,86,21,14],null,-1],
	"Step": [[551,104,44,48],null,-1],
	"Drift": [[590,104,44,48],null,-1],
	"R Tune": [[629,104,44,48],null,-1],
	"R Decay": [[668,104,44,48],null,-1],
	"R Level": [[705,104,44,48],null,-1],
	"Delay L": [[767,21,50,15],null,-1],
	"Delay R": [[831,21,50,15],null,-1],
	"Sync": [[885,21,37,15],null,-1],
	"Feedb": [[751,42,44,48],[754,78,44,48],-1],
	"Cross": [[794,42,44,48],null,-1],
	"Damp": [[837,42,44,48],null,-1],
	"Mix": [[880,42,44,48],[796,78,44,48],-1],
	"Evolve": [[751,104,44,48],[838,78,44,48],-1],
	"Width": [[794,104,44,48],null,-1],
	"Voices": [[58,76,50,15],null,-1],
	"Coarse": [[8,112,44,48],null,-1],
	"Fine": [[58,112,44,48],null,-1],
	"Level": [[837,104,44,48],[880,78,44,48],-1],
	"This Track": [[8,22,100,15],[758,22,66,32],-1],
	"Link": [[8,40,100,16],[828,22,95,32],-1],
	"cloud": [[122,40,74,54],[8,21,244,112],-1],
	"rings": [[628,41,118,60],[456,20,154,116],-1],
	"strs": [null,[266,22,176,142],-1],
	"levs": [null,[623,22,122,142],-1],
	"scatter": [null,[130,138,122,23],-1],
	"newrhythm": [null,[456,138,75,23],-1],
	"driftb": [null,[535,138,75,23],-1],
	"found": [[6,57,106,16],[756,57,120,16],-1],
	"UI": [[884,4,38,14],[884,4,38,14],-1],
	"Launchpad": [[8,94,100,14],[758,138,164,23],-1],
	"lbl_play": [[6,4,80,16],[756,4,80,16],-1],
	"lbl_gr": [[120,4,80,16],[6,4,80,16],-1],
	"lbl_st": [[362,4,80,16],[264,4,80,16],-1],
	"lbl_rh": [[554,4,80,16],[454,4,80,16],-1],
	"lbl_lev": [null,[622,4,80,16],-1],
	"lbl_out": [[756,4,90,16],null,-1],
	"lbl_voi": [[6,75,50,16],null,-1],
	"lbl_body": [[362,89,60,16],null,-1],
	"lbl_l": [[756,20,14,16],null,-1],
	"lbl_r": [[819,20,14,16],null,-1],
	"lbl_Low": [[554,40,30,16],null,-1],
	"lbl_Mid": [[554,55,30,16],null,-1],
	"lbl_Tick": [[554,70,30,16],null,-1],
	"lbl_Air": [[554,85,30,16],null,-1]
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
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
