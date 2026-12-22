// to_layout.js - cex_instr_TideOsc (from cex_instr_Strings/other/templates/layout.js)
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
	"panW": [[2,2,178,165],[2,2,200,165],-1],
	"panA2": [[184,2,160,165],null,-1],
	"panA3": [[348,2,128,165],null,-1],
	"panA4": [[480,2,182,165],null,-1],
	"panB2": [null,[206,2,190,165],-1],
	"panB3": [null,[400,2,262,165],-1],
	"panL": [[786,2,148,165],[786,2,148,165],-1],
	"panX": [[666,2,116,165],[666,2,116,165],-1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Shape": [[8,74,42,48],null,-1],
	"Slope": [[50,74,42,48],null,-1],
	"Smooth": [[92,74,42,48],null,-1],
	"Mod Attack": [[190,22,42,48],null,-1],
	"Mod Decay": [[240,22,42,48],null,-1],
	"Mod Amt": [[290,22,42,48],[616,22,42,48],-1],
	"Shape Mod": [[190,94,42,48],null,-1],
	"Slope Mod": [[240,94,42,48],null,-1],
	"Smooth Mod": [[290,94,42,48],null,-1],
	"Attack": [[356,64,42,48],[532,22,42,48],-1],
	"Decay": [[414,64,42,48],[406,92,42,48],-1],
	"Sustain": [[356,114,42,48],[456,92,42,48],-1],
	"Release": [[414,114,42,48],[574,22,42,48],-1],
	"Fine": [[134,74,42,48],null,-1],
	"Transp": [[486,22,42,48],[506,92,42,48],-1],
	"Glide": [[544,22,42,48],null,-1],
	"Bend": [[602,22,42,48],null,-1],
	"Velo": [[486,92,42,48],[556,92,42,48],-1],
	"Voices": [[544,92,42,48],null,-1],
	"Level": [[602,92,42,48],[606,92,42,48],-1],
	"Shift": [[703,56,42,48],[703,56,42,48],-1],
	"Detune": [[677,108,42,48],[677,108,42,48],-1],
	"Width": [[729,108,42,48],[729,108,42,48],-1],
	"LFO Rate": [[788,41,36,48],[788,41,36,48],-1],
	"LFO To Shape": [[823,41,36,48],[823,41,36,48],-1],
	"LFO To Slope": [[859,41,36,48],[859,41,36,48],-1],
	"LFO To Smooth": [[895,41,36,48],[895,41,36,48],-1],
	"LFO To Shift": [[788,105,36,48],[788,105,36,48],-1],
	"Wave": [[8,128,166,16],[8,130,188,18],-1],
	"wave": [[8,20,166,50],[8,20,188,104],-1],
	"adsr": [[354,20,116,40],[406,20,120,44],-1],
	"xy": [null,[212,20,140,140],-1],
	"mix": [null,[358,20,34,140],-1],
	"lbl_x": [[672,4,60,16],[672,4,60,16],-1],
	"Chord": [[670,19,108,15],[670,19,108,15],-1],
	"chordname": [[672,37,104,18],[672,37,104,18],-1],
	"LFO Sync": [[820,4,30,15],[820,4,30,15],-1],
	"LFO Div": [[853,4,34,15],[853,4,34,15],-1],
	"lbl_lfo": [[792,4,30,16],[792,4,30,16],-1],
	"lfohint0": [[830,116,100,16],[830,116,100,16],-1],
	"lfohint1": [[830,130,100,16],[830,130,100,16],-1],
	"LFO Wave": [[792,21,136,16],[792,21,136,16],-1],
	"lfopic": [[890,3,38,17],[890,3,38,17],-1],
	"Octave": [[549,4,52,15],[549,4,52,15],-1],
	"UI": [[616,4,42,15],[616,4,42,15],-1],
	"lbl_wave": [[8,4,60,16],[8,4,60,16],-1],
	"lbl_mod": [[190,4,80,16],null,-1],
	"lbl_amp": [[354,4,60,16],null,-1],
	"lbl_play": [[486,4,60,16],null,-1],
	"lbl_xy": [null,[212,4,120,14],-1],
	"lbl_mout": [null,[406,4,140,14],-1],
	"Launchpad": [[486,146,170,16],[406,146,250,16],-1]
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
