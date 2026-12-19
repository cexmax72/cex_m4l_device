// od_layout.js - cex_instr_OrbitDrum: switches between layouts A (Edit) and B (Performance) (object [v8]).
// The controls are the same objects: only presentation_rect and hidden change. The eight Drop areas share
// the same place: only the one of the selected track is visible.
// Inlet 0: layout 0/1 | track 0-7. LAYOUT is written by other/genera_device.js.

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panTrk": [[3,3,58,163],null],
	"panRing": [[64,3,166,163],null],
	"panSeq": [[233,3,226,163],null],
	"panSnd": [[462,3,134,163],null],
	"panCtl": [[599,3,62,163],null],
	"panB1": [null,[3,3,350,163]],
	"panB2": [null,[356,3,130,163]],
	"panB3": [null,[489,3,172,163]],
	"panBG": [[0,0,664,169],[0,0,664,169]],
	"drop0": [[465,4,128,14],null],
	"drop1": [[465,4,128,14],null],
	"drop2": [[465,4,128,14],null],
	"drop3": [[465,4,128,14],null],
	"drop4": [[465,4,128,14],null],
	"drop5": [[465,4,128,14],null],
	"drop6": [[465,4,128,14],null],
	"drop7": [[465,4,128,14],null],
	"Steps": [[237,116,42,48],null],
	"Rate": [[281,116,42,48],null],
	"Rotate": [[325,116,42,48],null],
	"Auto Rot": [[369,116,42,48],null],
	"Swing": [[413,116,42,48],null],
	"Tune": [[465,21,42,48],null],
	"Start": [[508,21,42,48],null],
	"Decay": [[551,21,42,48],null],
	"Cutoff": [[465,69,42,48],null],
	"Reso": [[508,69,42,48],null],
	"Drive": [[551,69,42,48],null],
	"Pan": [[465,117,42,48],null],
	"Level": [[508,117,42,48],null],
	"M Swing": [null,[496,24,42,48]],
	"Chance": [null,[554,24,42,48]],
	"M Rotate": [null,[612,24,42,48]],
	"M Cutoff": [null,[496,76,42,48]],
	"M Decay": [null,[554,76,42,48]],
	"Out": [[551,117,42,48],[612,76,42,48]],
	"Track": [[6,6,52,157],null],
	"Mode": [[602,43,56,32],null],
	"Lane": [[236,6,220,15],null],
	"UI": [[602,6,56,15],[492,128,60,15]],
	"Fill": [[602,79,56,15],[360,122,122,18]],
	"Random": [[602,98,56,15],null],
	"Clear": [[602,116,56,15],null],
	"Copy": [null,[360,144,60,18]],
	"Paste": [null,[422,144,60,18]],
	"Launchpad": [[602,148,56,15],[492,147,166,15]],
	"ring": [[67,5,160,159],null],
	"lanes": [[236,24,220,88],null],
	"eight": [null,[6,5,344,159]],
	"pats": [null,[360,22,122,94]],
	"Window": [[602,24,56,15],[556,128,102,15]],
	"lbl_pat": [null,[358,5,120,16]],
	"lbl_mac": [null,[491,5,120,16]]
};
// </LAYOUT>

let lay = 0, trk = 0;
const PATCHER = this.patcher;

function apply(only) {
	for (const name in LAYOUT) {
		if (only && name.indexOf(only) !== 0) continue;
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		const r = LAYOUT[name][lay], show = r && (name.indexOf("drop") !== 0 || name === "drop" + trk);
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", show ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function track(v) { trk = v; apply("drop"); }
function loadbang() { apply(); }
