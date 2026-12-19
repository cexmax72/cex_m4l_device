// od_layout.js - cex_instr_OrbitDrum: switches between layouts A (Edit), B (Performance) and C (Modulation, effects, outputs) (object [v8]).
// The controls are the same objects: only presentation_rect and hidden change. The eight Drop areas share
// the same place: only the one of the selected track is visible.
// Inlet 0: layout 0-2 | track 0-7. LAYOUT is written by other/genera_device.js.

autowatch = 1;
inlets = 1;
outlets = 0;

// <LAYOUT>
const LAYOUT = {
	"panTrk": [[3,3,58,163],null,[3,3,58,163]],
	"panRing": [[64,3,166,163],null,null],
	"panSeq": [[233,3,226,163],null,null],
	"panSnd": [[462,3,134,163],null,null],
	"panCtl": [[599,3,62,163],null,null],
	"panB1": [null,[3,3,350,163],null],
	"panB2": [null,[356,3,130,163],null],
	"panB3": [null,[489,3,172,163],null],
	"panC1": [null,null,[64,3,310,163]],
	"panC2": [null,null,[377,3,150,163]],
	"panC3": [null,null,[530,3,131,163]],
	"panBG": [[0,0,664,169],[0,0,664,169],[0,0,664,169]],
	"drop0": [[465,4,128,14],null,null],
	"drop1": [[465,4,128,14],null,null],
	"drop2": [[465,4,128,14],null,null],
	"drop3": [[465,4,128,14],null,null],
	"drop4": [[465,4,128,14],null,null],
	"drop5": [[465,4,128,14],null,null],
	"drop6": [[465,4,128,14],null,null],
	"drop7": [[465,4,128,14],null,null],
	"L1 Rate": [null,null,[118,27,54,15]],
	"L1 Shape": [null,null,[175,27,58,15]],
	"L2 Rate": [null,null,[118,62,54,15]],
	"L2 Shape": [null,null,[175,62,58,15]],
	"M1 To": [null,null,[236,27,58,15]],
	"M1 Amt": [null,null,[297,27,44,15]],
	"M1 On": [null,null,[344,27,26,15]],
	"M2 To": [null,null,[236,62,58,15]],
	"M2 Amt": [null,null,[297,62,44,15]],
	"M2 On": [null,null,[344,62,26,15]],
	"M3 To": [null,null,[236,97,58,15]],
	"M3 Amt": [null,null,[297,97,44,15]],
	"M3 On": [null,null,[344,97,26,15]],
	"M4 To": [null,null,[236,132,58,15]],
	"M4 Amt": [null,null,[297,132,44,15]],
	"M4 On": [null,null,[344,132,26,15]],
	"Steps": [[237,116,42,48],null,null],
	"Rate": [[281,116,42,48],null,null],
	"Rotate": [[325,116,42,48],null,null],
	"Auto Rot": [[369,116,42,48],null,null],
	"Swing": [[413,116,42,48],null,null],
	"Tune": [[465,21,42,48],null,null],
	"Start": [[508,21,42,48],null,null],
	"Decay": [[551,21,42,48],null,null],
	"Cutoff": [[465,69,42,48],null,null],
	"Reso": [[508,69,42,48],null,null],
	"Drive": [[551,69,42,48],null,null],
	"Pan": [[465,117,42,48],null,null],
	"Level": [[508,117,42,48],null,null],
	"Send": [null,null,[380,22,42,48]],
	"FX Time": [null,null,[430,22,42,48]],
	"FX Feedbk": [null,null,[480,22,42,48]],
	"FX Delay": [null,null,[380,78,42,48]],
	"FX Reverb": [null,null,[430,78,42,48]],
	"FX Size": [null,null,[480,78,42,48]],
	"M Swing": [null,[496,24,42,48],null],
	"Chance": [null,[554,24,42,48],null],
	"M Rotate": [null,[612,24,42,48],null],
	"M Cutoff": [null,[496,76,42,48],null],
	"M Decay": [null,[554,76,42,48],null],
	"Out": [[551,117,42,48],[612,76,42,48],null],
	"Track": [[6,6,52,157],null,[6,6,52,157]],
	"Mode": [[602,54,56,30],null,null],
	"Lane": [[236,6,220,15],null,null],
	"UI": [[602,5,56,15],[492,128,60,15],[598,5,60,15]],
	"Fill": [[602,86,56,14],[360,122,122,18],null],
	"Duck": [null,null,[383,144,138,15]],
	"Rec": [[602,38,56,14],null,[535,131,60,15]],
	"Pads": [null,null,[598,131,60,15]],
	"Random": [[602,102,56,14],null,null],
	"Clear": [[602,118,56,14],null,null],
	"Copy": [null,[360,144,60,18],null],
	"Paste": [null,[422,144,60,18],null],
	"To Clip": [[602,134,56,14],null,null],
	"Launchpad": [[602,150,56,14],[492,147,166,15],[535,148,123,15]],
	"ring": [[67,5,160,159],null,null],
	"lanes": [[236,24,220,88],null,null],
	"eight": [null,[6,5,344,159],null],
	"pats": [null,[360,22,122,94],null],
	"outs": [null,null,[535,24,123,104]],
	"Window": [[602,22,56,14],[556,128,102,15],null],
	"lbl_pat": [null,[358,5,120,16],null],
	"lbl_mac": [null,[491,5,120,16],null],
	"lbl_mod": [null,null,[66,5,120,16]],
	"lbl_fx": [null,null,[379,5,120,16]],
	"lbl_out": [null,null,[532,5,66,16]],
	"lbl_m1": [null,null,[66,27,52,16]],
	"lbl_m2": [null,null,[66,62,52,16]],
	"lbl_m3": [null,null,[66,97,52,16]],
	"lbl_m4": [null,null,[66,132,52,16]],
	"lbl_i3": [null,null,[118,97,112,16]],
	"lbl_i4": [null,null,[118,132,112,16]]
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
function layout(v) { lay = Math.max(0, Math.min(2, v)); apply(); }
function track(v) { trk = v; apply("drop"); }
function loadbang() { apply(); }
