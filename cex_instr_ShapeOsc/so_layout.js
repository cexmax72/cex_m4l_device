// so_layout.js - cex_instr_ShapeOsc (from cex_instr_Strings/other/templates/layout.js)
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
	"panL": [[786,2,148,165],[786,2,148,165],-1],
	"panX": [[666,2,116,165],[666,2,116,165],-1],
	"panA1": [[2,2,196,165],null,-1],
	"panA2": [[202,2,200,165],null,-1],
	"panA3": [[406,2,198,165],null,-1],
	"panA4": [[608,2,54,165],null,-1],
	"panB1": [null,[2,2,296,165],-1],
	"panB2": [null,[302,2,140,165],-1],
	"panB3": [null,[446,2,216,165],-1],
	"panBG": [[0,0,936,169],[0,0,936,169],-1],
	"Timbre": [[208,20,44,48],null,-1],
	"Color": [[256,20,44,48],null,-1],
	"Env T": [[304,20,44,48],[312,114,44,48],-1],
	"Env C": [[352,20,44,48],[384,114,44,48],-1],
	"Coarse": [[208,100,44,48],null,-1],
	"Fine": [[256,100,44,48],null,-1],
	"Drift": [[304,100,44,48],null,-1],
	"Glide": [[352,100,44,48],null,-1],
	"Attack": [[412,20,44,48],[452,20,44,48],-1],
	"Decay": [[460,20,44,48],[500,20,44,48],-1],
	"Sustain": [[508,20,44,48],[548,20,44,48],-1],
	"Release": [[556,20,44,48],[596,20,44,48],-1],
	"Rate": [[412,100,44,48],null,-1],
	"Bits": [[460,100,44,48],null,-1],
	"Velocity": [[508,100,44,48],null,-1],
	"Bend": [[556,100,44,48],null,-1],
	"Level": [[612,22,44,48],[452,92,44,48],-1],
	"Detune": [[676,80,44,48],[676,80,44,48],-1],
	"Width": [[728,80,44,48],[728,80,44,48],-1],
	"LFO Rate": [[788,41,40,48],[788,41,40,48],-1],
	"LFO Timbre": [[825,41,36,48],[825,41,36,48],-1],
	"LFO Color": [[860,41,36,48],[860,41,36,48],-1],
	"LFO Pitch": [[895,41,36,48],[895,41,36,48],-1],
	"PEnv Amount": [[798,113,44,48],[798,113,44,48],-1],
	"PEnv Decay": [[844,113,44,48],[844,113,44,48],-1],
	"Env Mode": [[8,112,184,16],[548,96,108,16],-1],
	"Voices": [[612,98,44,15],null,-1],
	"UI": [[612,4,46,15],[618,4,42,15],-1],
	"Scale": [[8,136,100,15],null,-1],
	"Root": [[112,136,80,15],null,-1],
	"Chord": [[736,5,40,15],[736,5,40,15],-1],
	"Chord Type": [[672,28,104,15],[672,28,104,15],-1],
	"Chord Notes": [[712,52,64,15],[712,52,64,15],-1],
	"Octave": [[246,81,52,15],[556,4,52,15],-1],
	"lbl_x": [[672,4,60,16],[672,4,60,16],-1],
	"lbl_notes": [[672,52,40,16],[672,52,40,16],-1],
	"lbl_key": [[672,140,104,16],[672,140,104,16],-1],
	"LFO Sync": [[820,4,30,15],[820,4,30,15],-1],
	"LFO Div": [[853,4,34,15],[853,4,34,15],-1],
	"LFO Shape": [[792,21,136,16],[792,21,136,16],-1],
	"lfopic": [[890,3,38,17],[890,3,38,17],-1],
	"penvpic": [[890,96,40,17],[890,96,40,17],-1],
	"lbl_lfo": [[792,4,30,16],[792,4,30,16],-1],
	"lbl_penv": [[792,97,70,16],[792,97,70,16],-1],
	"lbl_pnote": [[882,132,46,14],[882,132,46,14],-1],
	"modsel": [[8,6,184,39],[8,6,284,156],-1],
	"mod_name": [[32,50,136,18],[78,104,214,18],-1],
	"hint1": [[8,74,184,16],[78,124,214,16],-1],
	"hint2": [[8,90,184,16],[78,140,214,16],-1],
	"mod_prev": [[8,50,22,18],null,-1],
	"mod_next": [[170,50,22,18],null,-1],
	"lbl_tone": [[208,4,60,16],null,-1],
	"lbl_pitch": [[208,84,36,16],null,-1],
	"lbl_env": [[412,4,60,16],[452,4,60,16],-1],
	"lbl_lofi": [[412,84,60,16],null,-1],
	"lbl_play": [[508,84,60,16],null,-1],
	"lbl_voices": [[612,82,46,14],null,-1],
	"lbl_xy": [null,[308,4,100,14],-1],
	"xy": [null,[308,20,128,92],-1],
	"Launchpad": [[608,140,52,16],[548,120,108,16],-1]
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
	const ms = PATCHER.getnamed("modsel");   // the model selector draws differently in the two layouts
	if (ms) ms.message("tall", lay);
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
