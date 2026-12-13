// mv_layout.js - cex_instr_MacroVoice
// Switch between the two UI layouts (object [v8]): A = Panel, B = Performance.
// The controls are the same objects: the script only changes presentation_rect and hidden,
// so values, automation and controller mappings stay the same in both layouts.
// In layout A only the engine tabs of the current bank are visible.
//
// Inlet 0: layout <0|1> | bank <0..2>
// The LAYOUT table is written by other/genera_device.js: varname -> [rect A | null, rect B | null, bank | -1]
// (null = hidden in that layout; bank >= 0 = visible only when that bank is the current one).

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panA1": [[2,2,196,165],null,-1],
	"panA2": [[202,2,216,165],null,-1],
	"panA3": [[422,2,96,165],null,-1],
	"panA4": [[522,2,52,165],null,-1],
	"panA5": [[578,2,84,165],null,-1],
	"panB1": [null,[2,2,150,165],-1],
	"panB2": [null,[156,2,140,165],-1],
	"panB3": [null,[300,2,104,165],-1],
	"panB4": [null,[408,2,254,165],-1],
	"panBG": [[0,0,664,169],[0,0,664,169],-1],
	"Freq": [[208,22,50,64],[412,20,44,48],-1],
	"Harmonics": [[260,22,50,64],[462,20,44,48],-1],
	"Timbre": [[312,22,50,64],null,-1],
	"Morph": [[364,22,50,64],null,-1],
	"Glide": [[208,104,44,48],[562,92,44,48],-1],
	"Bend": [[260,104,44,48],[612,92,44,48],-1],
	"FM Amount": [[424,22,44,48],[512,20,44,48],-1],
	"Timbre Amount": [[470,22,44,48],[562,20,44,48],-1],
	"Morph Amount": [[424,96,44,48],[612,20,44,48],-1],
	"Velocity": [[470,96,44,48],[354,68,44,48],-1],
	"Decay": [[526,22,44,48],[412,92,44,48],-1],
	"Colour": [[526,76,44,48],[462,92,44,48],-1],
	"Out Aux": [[580,22,40,48],[304,68,44,48],-1],
	"Level": [[620,22,40,48],[512,92,44,48],-1],
	"Gate Mode": [[526,132,44,30],[304,124,96,16],-1],
	"Voices": [[622,80,36,15],[304,146,36,15],-1],
	"Poly Mono": [[582,100,76,16],[344,146,56,15],-1],
	"UI": [[618,4,42,15],[618,4,42,15],-1],
	"Engine": [null,[8,28,138,18],-1],
	"engsel": [[8,6,184,62],null,-1],
	"eng_map": [null,[8,68,138,42],-1],
	"eng_name": [[6,74,190,20],null,-1],
	"eng_group": [null,[8,48,138,16],-1],
	"eng_count": [null,[34,7,88,16],-1],
	"hint1": [[8,98,188,16],[8,116,142,16],-1],
	"hint2": [[8,116,188,16],[8,132,142,16],-1],
	"hint3": [[8,134,188,16],[8,148,142,16],-1],
	"eng_prev": [null,[8,6,22,18],-1],
	"eng_next": [null,[124,6,22,18],-1],
	"lbl_voice": [[208,4,60,16],null,-1],
	"lbl_mod": [[426,4,80,16],null,-1],
	"lbl_gate": [[526,4,46,16],null,-1],
	"lbl_out": [[582,4,40,16],null,-1],
	"lbl_voices": [[582,80,40,15],null,-1],
	"xy": [null,[160,6,132,156],-1],
	"scope": [null,[304,6,96,58],-1],
	"Launchpad": [[582,124,76,16],[560,4,54,15],-1]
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
function bank(v) { curBank = Math.round(v); apply(); }
function loadbang() { apply(); }
