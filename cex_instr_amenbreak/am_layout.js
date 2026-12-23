// am_layout.js - cex_instr_amenbreak: switches between layouts A (Edit) and B (Performance) (object [v8]).
// The controls are the same objects: only presentation_rect and hidden change. LAYOUT is written by other/genera_device.js.
autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"drop0": [[48,37,98,14],null],
	"drop1": [[48,53,98,14],null],
	"drop2": [[48,69,98,14],null],
	"drop3": [[48,85,98,14],null],
	"drop4": [[48,101,98,14],null],
	"pan1": [[2,2,150,165],[2,2,506,165]],
	"pan2": [[156,2,354,165],[512,2,132,165]],
	"pan3": [[514,2,132,165],[648,2,134,165]],
	"pan4": [[650,2,132,165],null],
	"panBG": [[0,0,784,169],[0,0,784,169]],
	"Tune": [[6,118,42,48],null],
	"Decay": [[54,118,42,48],null],
	"Level": [[102,118,42,48],null],
	"Chop": [[516,22,42,48],null],
	"Ghost": [[558,22,42,48],null],
	"Roll": [[600,22,42,48],null],
	"Drop": [[516,72,42,48],null],
	"Feel": [[558,72,42,48],null],
	"Swing": [[600,72,42,48],null],
	"Drive": [[652,22,42,48],null],
	"Crush": [[694,22,42,48],null],
	"Tone": [[736,22,42,48],null],
	"Punch": [[652,72,42,48],null],
	"Room": [[694,72,42,48],null],
	"Out": [[736,72,42,48],null],
	"Kit": [[8,20,138,15],[226,4,110,15]],
	"Break": [[200,4,96,15],[110,4,110,15]],
	"Speed": [[338,146,56,15],null],
	"Repeat": [[562,126,78,15],null],
	"Notes": [[692,126,84,15],null],
	"Pattern": [[206,126,166,16],null],
	"Slice": [[558,146,83,15],null],
	"Bar": [[366,4,138,15],null],
	"UI": [[736,4,40,15],[736,4,40,15]],
	"Chop On": [[518,4,46,15],null],
	"Mute Crash": [null,[44,136,45,24]],
	"Mute Ride": [null,[92,136,45,24]],
	"Mute Snare": [null,[140,136,45,24]],
	"Mute Kick": [null,[188,136,45,24]],
	"Sync": [[398,146,40,15],null],
	"Play": [[656,146,58,15],[518,146,60,15]],
	"Fill": [[718,146,58,15],[518,90,58,24]],
	"Launchpad": [[442,146,62,15],[582,146,58,15]],
	"New": [[596,4,44,15],[580,90,58,24]],
	"Clear": [[464,126,40,16],null],
	"Copy": [[378,126,40,16],null],
	"Paste": [[421,126,40,16],null],
	"grid": [[160,24,344,96],[8,23,494,108]],
	"kit": [[8,37,138,80],null],
	"hold": [null,[518,117,120,26]],
	"pats": [null,[518,22,120,62]],
	"faders": [null,[650,24,130,136]],
	"drag": [[206,146,126,16],[374,140,128,16]],
	"lbl_kit": [[6,4,60,16],null],
	"lbl_break": [[160,4,40,16],null],
	"lbl_break4": [null,[6,4,100,16]],
	"lbl_bar": [[338,4,28,16],null],
	"lbl_pat": [[160,126,46,16],[516,4,60,16]],
	"lbl_rep": [[516,126,46,16],null],
	"lbl_sl": [[516,146,40,16],null],
	"lbl_out": [[654,4,40,16],null],
	"lbl_play": [null,[652,4,60,16]],
	"lbl_notes": [[654,126,38,16],null],
	"lbl_mute": [null,[238,140,70,16]]
};
// </LAYOUT>
let lay = 0;
const PATCHER = this.patcher;
function apply() {
	for (const name in LAYOUT) {
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const r = LAYOUT[name][lay];
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function loadbang() { apply(); }
