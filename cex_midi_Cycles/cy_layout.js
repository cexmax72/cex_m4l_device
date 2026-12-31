// cy_layout.js - cex_midi_Cycles (generated from other/templates/layout.js: edit the template)
// Shows the controls of the selected ring and of its role; the others are the same kind of dials, hidden.
// LAYOUT: name -> [ring or -1, place in layout A: rect, null or { role: rect }, place in layout B: rect or null]
// Inlet 0: layout 0/1 | sel <ring> | roles <4 roles>

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = {"panA0":[-1,[2,2,138,165],null],"panA1":[-1,[143,2,334,165],null],"panA2":[-1,[480,2,180,165],null],"panA3":[-1,[663,2,95,165],null],"panB0":[-1,null,[2,2,558,165]],"panB1":[-1,null,[563,2,195,165]],"panBG":[-1,[0,0,760,169],[0,0,760,169]],"lbl_rings":[-1,[6,4,60,16],null],"lbl_cycle":[-1,[147,4,60,16],null],"lbl_scale":[-1,[665,24,60,16],null],"lbl_root":[-1,[665,58,60,16],null],"lbl_link":[-1,[665,94,95,16],null],"lbl_snaps":[-1,null,[567,4,80,16]],"lbl_or":[-1,{"0":[567,147,94,16],"1":[567,147,94,16],"3":[567,147,94,16]},null],"Link":[-1,[667,111,87,15],null],"view_rings":[-1,[5,20,132,116],null],"view_grid":[-1,[148,20,146,146],null],"view_strip":[-1,[300,68,174,97],null],"view_drums":[-1,{"1":[486,76,170,64]},null],"view_mod":[-1,{"2":[486,100,170,38]},null],"view_rows":[-1,null,[5,5,552,159]],"view_snaps":[-1,null,[567,21,188,98]],"view_save":[-1,null,[567,124,58,18]],"map1":[0,{"2":[486,78,40,16]},null],"name1":[0,{"2":[528,78,132,16]},null],"map2":[1,{"2":[486,78,40,16]},null],"name2":[1,{"2":[528,78,132,16]},null],"map3":[2,{"2":[486,78,40,16]},null],"name3":[2,{"2":[528,78,132,16]},null],"map4":[3,{"2":[486,78,40,16]},null],"name4":[3,{"2":[528,78,132,16]},null],"R1 Role":[0,[484,4,172,15],null],"R1 Size":[0,[299,17,44,48],null],"R1 A":[0,[343,17,44,48],null],"R1 B":[0,[387,17,44,48],null],"R1 Rate":[0,[431,17,44,48],null],"R1 Octave":[0,{"0":[488,21,44,48]},null],"R1 Gate":[0,{"0":[546,21,44,48],"1":[613,21,44,48],"3":[613,21,44,48]},null],"R1 Velocity":[0,{"0":[604,21,44,48],"1":[484,21,44,48]},null],"R1 Accent":[0,{"0":[488,72,44,48],"1":[527,21,44,48]},null],"R1 Rests":[0,{"0":[546,72,44,48]},null],"R1 Chance":[0,{"0":[604,72,44,48]},null],"R1 Repeats":[0,{"1":[570,21,44,48]},null],"R1 Min":[0,{"2":[488,21,44,48]},null],"R1 Max":[0,{"2":[546,21,44,48]},null],"R1 Smooth":[0,{"2":[604,21,44,48]},null],"R1 Echoes":[0,{"3":[484,21,44,48]},null],"R1 Fade":[0,{"3":[527,21,44,48]},null],"R1 Shift":[0,{"3":[570,21,44,48]},null],"R1 Here":[0,{"0":[486,147,80,15],"1":[486,147,80,15],"3":[486,147,80,15]},null],"R2 Role":[1,[484,4,172,15],null],"R2 Size":[1,[299,17,44,48],null],"R2 A":[1,[343,17,44,48],null],"R2 B":[1,[387,17,44,48],null],"R2 Rate":[1,[431,17,44,48],null],"R2 Octave":[1,{"0":[488,21,44,48]},null],"R2 Gate":[1,{"0":[546,21,44,48],"1":[613,21,44,48],"3":[613,21,44,48]},null],"R2 Velocity":[1,{"0":[604,21,44,48],"1":[484,21,44,48]},null],"R2 Accent":[1,{"0":[488,72,44,48],"1":[527,21,44,48]},null],"R2 Rests":[1,{"0":[546,72,44,48]},null],"R2 Chance":[1,{"0":[604,72,44,48]},null],"R2 Repeats":[1,{"1":[570,21,44,48]},null],"R2 Min":[1,{"2":[488,21,44,48]},null],"R2 Max":[1,{"2":[546,21,44,48]},null],"R2 Smooth":[1,{"2":[604,21,44,48]},null],"R2 Echoes":[1,{"3":[484,21,44,48]},null],"R2 Fade":[1,{"3":[527,21,44,48]},null],"R2 Shift":[1,{"3":[570,21,44,48]},null],"R2 Here":[1,{"0":[486,147,80,15],"1":[486,147,80,15],"3":[486,147,80,15]},null],"R3 Role":[2,[484,4,172,15],null],"R3 Size":[2,[299,17,44,48],null],"R3 A":[2,[343,17,44,48],null],"R3 B":[2,[387,17,44,48],null],"R3 Rate":[2,[431,17,44,48],null],"R3 Octave":[2,{"0":[488,21,44,48]},null],"R3 Gate":[2,{"0":[546,21,44,48],"1":[613,21,44,48],"3":[613,21,44,48]},null],"R3 Velocity":[2,{"0":[604,21,44,48],"1":[484,21,44,48]},null],"R3 Accent":[2,{"0":[488,72,44,48],"1":[527,21,44,48]},null],"R3 Rests":[2,{"0":[546,72,44,48]},null],"R3 Chance":[2,{"0":[604,72,44,48]},null],"R3 Repeats":[2,{"1":[570,21,44,48]},null],"R3 Min":[2,{"2":[488,21,44,48]},null],"R3 Max":[2,{"2":[546,21,44,48]},null],"R3 Smooth":[2,{"2":[604,21,44,48]},null],"R3 Echoes":[2,{"3":[484,21,44,48]},null],"R3 Fade":[2,{"3":[527,21,44,48]},null],"R3 Shift":[2,{"3":[570,21,44,48]},null],"R3 Here":[2,{"0":[486,147,80,15],"1":[486,147,80,15],"3":[486,147,80,15]},null],"R4 Role":[3,[484,4,172,15],null],"R4 Size":[3,[299,17,44,48],null],"R4 A":[3,[343,17,44,48],null],"R4 B":[3,[387,17,44,48],null],"R4 Rate":[3,[431,17,44,48],null],"R4 Octave":[3,{"0":[488,21,44,48]},null],"R4 Gate":[3,{"0":[546,21,44,48],"1":[613,21,44,48],"3":[613,21,44,48]},null],"R4 Velocity":[3,{"0":[604,21,44,48],"1":[484,21,44,48]},null],"R4 Accent":[3,{"0":[488,72,44,48],"1":[527,21,44,48]},null],"R4 Rests":[3,{"0":[546,72,44,48]},null],"R4 Chance":[3,{"0":[604,72,44,48]},null],"R4 Repeats":[3,{"1":[570,21,44,48]},null],"R4 Min":[3,{"2":[488,21,44,48]},null],"R4 Max":[3,{"2":[546,21,44,48]},null],"R4 Smooth":[3,{"2":[604,21,44,48]},null],"R4 Echoes":[3,{"3":[484,21,44,48]},null],"R4 Fade":[3,{"3":[527,21,44,48]},null],"R4 Shift":[3,{"3":[570,21,44,48]},null],"R4 Here":[3,{"0":[486,147,80,15],"1":[486,147,80,15],"3":[486,147,80,15]},null],"Scale":[-1,[667,40,87,15],null],"Root":[-1,[667,74,87,15],null],"Run":[-1,[5,140,43,22],[696,124,58,18]],"Sync":[-1,[95,140,42,22],null],"Align":[-1,[50,140,43,22],[631,124,59,18]],"UI":[-1,[716,5,38,14],[716,5,38,14]],"Launchpad":[-1,[667,147,87,15],[567,147,187,15]]};
const PATCHER = this.patcher, now = {};
let lay = 0, ring = 0, kinds = [0,1,2,3];

function apply() {
	for (const name in LAYOUT) {
		const [i, a, b] = LAYOUT[name];
		let r = lay ? b : a;
		if (r && !Array.isArray(r)) r = r[kinds[i < 0 ? ring : i]] || null;
		if (i >= 0 && i !== ring) r = null;
		const k = r ? r.join() : "";
		if (now[name] === k) continue;
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		now[name] = k;
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function sel(v) { ring = v; apply(); }
function roles(...v) { kinds = v; apply(); }
function anything() { }
function loadbang() { apply(); }
