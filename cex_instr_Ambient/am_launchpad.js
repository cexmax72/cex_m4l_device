// am_launchpad.js - cex_instr_Ambient (generated from other/templates/launchpad.js: edit the template)
// Launchpad Mini MK3 through the Live API (object [v8]), like mv_launchpad.js of cex_instr_MacroVoice:
// the device borrows the controls of Live's Launchpad_Mini_MK3 script with grab_control and gives
// them back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      Grains, Strings, Rhythm on/off, Freeze, Pluck/Modal, Euclid/Notes, Scatter, New rhythm
//   rows 2-3   two faders: Wave and Size in layout A, Evolve and delay Mix in layout B
//   rows 4-8   keyboard in the key and scale of the Live set (rows a fourth apart)
//              or, with pad 6 of the right column, 40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 3 octave up, 4 octave down (keyboard), 6 keyboard/snapshots, 7 Clear, 8 Save (snapshots)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list>
// Outlets: 0 controls and recall (key v, routed to the objects) | 1 storage for [pattr] (set <list>)
//          2 layout n (to the UI tab) | 3 notes for the engine (note p v)

autowatch = 1;
inlets = 1;
outlets = 4;

const RANGE = {"Wave":[0,1,1],"Size":[50,8000,2.5],"Evolve":[0,1,1],"Mix":[0,1,1]};                 // [min, max, exponent] of the faders
const FAD = [["Wave", "Size"], ["Evolve", "Mix"]];
const SW = ["Grains", "Strings", "Rhythm", "Freeze", "Strings_Mode", "Rhythm_Mode"];

const KEYS = ["Grains","Grains_From","Wave_Bank","Freeze","Wave","Size","Density","Spray","Glide","Attack","Release","Pitch","Tone","G_Level","Strings","Strings_From","Strings_Mode","Decay","Bright","Position","Soft","Body","Body_Size","Spread","S_Level","Rhythm","Rhythm_From","Rhythm_Mode","Low_K","Low_N","Mid_K","Mid_N","Tick_K","Tick_N","Air_K","Air_N","Step","Drift","R_Tune","R_Decay","R_Level","Delay_L","Delay_R","Sync","Feedb","Cross","Damp","Mix","Evolve","Width","Voices","Coarse","Fine"];
const NSLOT = 40, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47,
	snap: 37, octave: 23 };

let low = 0;                          // lower rows: 0 keyboard, 1 snapshots (in both layouts)
let ready = 0, enabled = 0, layout = 0, octave = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let root = 0, scale = [0, 2, 4, 5, 7, 9, 11];
let liveSet = null, obsRoot = null, obsScale = null;
const cur = {"Grains":1,"Grains_From":9,"Wave_Bank":0,"Freeze":0,"Wave":0.35,"Size":1800,"Density":12,"Spray":0.3,"Glide":150,"Attack":600,"Release":4000,"Pitch":7,"Tone":2400,"G_Level":-6,"Strings":1,"Strings_From":5,"Strings_Mode":0,"Decay":6000,"Bright":0.45,"Position":0.22,"Soft":0.6,"Body":0.5,"Body_Size":1,"Spread":0.4,"S_Level":-8,"Rhythm":1,"Rhythm_From":0,"Rhythm_Mode":0,"Low_K":5,"Low_N":16,"Mid_K":7,"Mid_N":12,"Tick_K":9,"Tick_N":14,"Air_K":3,"Air_N":10,"Step":3,"Drift":0.25,"R_Tune":0,"R_Decay":0.4,"R_Level":-10,"Delay_L":6,"Delay_R":7,"Sync":1,"Feedb":0.55,"Cross":0.7,"Damp":0.4,"Mix":0.3,"Evolve":0.25,"Width":1,"Voices":3,"Coarse":0,"Fine":0,"Level":0,"This_Track":1,"Link":0};
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;
const held = {};                      // pad "x,y" -> note played on the keyboard (lit while held)

// ---------- messages ----------
function init() { ready = 1; watchScale(); update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawTop(); drawScenes(); break;
		case "param": cur[a[0]] = a[1]; if (RANGE[a[0]] || SW.indexOf(a[0]) >= 0) drawTop(); break;
		case "snaps": loadSnaps(a); break;
	}
}

// ---------- grab / release ----------
function update() {
	if (!ready) return;
	if (enabled && !mat) grab();
	else if (!enabled && mat) release();
}
function findSurface() {
	for (let i = 0; i < 8; i++) {
		const s = new LiveAPI("control_surfaces " + i);
		if (!s || s.id == 0) continue;
		const names = [].concat(s.call("get_control_names") || []).join(" ");
		if (names.indexOf("Clip_Launch_Matrix") >= 0) return s;
	}
	return null;
}
function idOf(res) {
	const a = [].concat(res || []);
	const k = a.indexOf("id");
	return k >= 0 ? a[k + 1] : a[0];
}
function grab() {
	surface = findSurface();
	if (!surface) { post("cex_instr_Ambient: no Launchpad found in Live's control surfaces\n"); return; }
	matId = idOf(surface.call("get_control", "Clip_Launch_Matrix"));
	scnId = idOf(surface.call("get_control", "Scene_Launch_Buttons"));
	surface.call("grab_control", "id", matId);
	if (scnId) surface.call("grab_control", "id", scnId);
	mat = new LiveAPI(onPad, "id " + matId); mat.property = "value";
	if (scnId) { scn = new LiveAPI(onScene, "id " + scnId); scn.property = "value"; }
	drawAll();
}
function release() {
	if (surface) {
		if (mat) surface.call("release_control", "id", matId);
		if (scn) surface.call("release_control", "id", scnId);
	}
	if (mat) mat.property = "";
	if (scn) scn.property = "";
	mat = scn = null;
}
function notifydeleted() { release(); }

// ---------- Live set key and scale (Live 12) ----------
function watchScale() {
	liveSet = new LiveAPI("live_set");
	readScale();
	obsRoot = new LiveAPI(function () { readScale(); drawLower(); }, "live_set"); obsRoot.property = "root_note";
	obsScale = new LiveAPI(function () { readScale(); drawLower(); }, "live_set"); obsScale.property = "scale_intervals";
}
function readScale() {
	if (!liveSet) return;
	const r = [].concat(liveSet.get("root_note"));
	if (r.length && !isNaN(r[r.length - 1])) root = Number(r[r.length - 1]);
	const s = [].concat(liveSet.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (s.length) scale = s;
}

// ---------- input ----------
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], x = a[2], y = a[3];
	if (y === 0) { if (vel > 0) topPad(x); return; }
	if (y < 3) { if (vel > 0) { const k = FAD[layout][y - 1], q = RANGE[k]; outlet(0, k, q[0] + (q[1] - q[0]) * Math.pow(x / 7, q[2])); } return; }
	if (low === 0 || (vel <= 0 && held[x + "," + y] !== undefined)) keyPad(x, y, vel);   // a key held while the snapshots open ends on its own release
	else if (vel > 0) snapPad((y - 3) * 8 + x);
}
function topPad(x) {
	if (x < 6) outlet(0, SW[x], cur[SW[x]] ? 0 : 1);
	else outlet(0, "do", x === 6 ? "scatter" : "rhythm");
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(2, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	if (i === 5) { if (vel > 0) { low = low ? 0 : 1; holdSave = holdClear = 0; drawLower(); drawScenes(); } return; }
	if (low === 0 && vel > 0 && (i === 2 || i === 3)) {
		octave = Math.max(-3, Math.min(3, octave + (i === 2 ? 1 : -1)));
		drawLower(); return;
	}
	if (low === 1 && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (low === 1 && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes();
}

// ---------- keyboard ----------
function noteAt(x, y) {
	const r = 7 - y, d = x + 3 * r, n = scale.length;
	return 36 + root + 12 * octave + 12 * Math.floor(d / n) + scale[d % n];
}
function keyPad(x, y, vel) {
	const k = x + "," + y;
	if (vel > 0) {
		const p = noteAt(x, y);
		if (p < 0 || p > 127) return;
		held[k] = p; outlet(3, "note", p, Math.max(1, Math.round(vel)));
	} else delete held[k];
	drawLower();
}

// ---------- snapshots ----------
function snapPad(i) {
	if (holdSave) {
		snaps[i] = KEYS.map(k => (cur[k] === undefined ? 0 : cur[k]));
		curSnap = i; store();
	} else if (holdClear) {
		snaps[i] = null; if (curSnap === i) curSnap = -1; store();
	} else if (snaps[i]) {
		curSnap = i;
		KEYS.forEach((k, j) => outlet(0, k, snaps[i][j]));
	}
	drawLower();
}
function store() {
	const flat = [];
	snaps.forEach(s => { for (let j = 0; j < KEYS.length; j++) flat.push(s ? s[j] : EMPTY); });
	outlet(1, ["set"].concat(flat));
}
function loadSnaps(a) {
	snaps = new Array(NSLOT).fill(null);
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * KEYS.length, (i + 1) * KEYS.length);
		if (s.length === KEYS.length && s[0] !== EMPTY) snaps[i] = s;
	}
	drawLower();
}

// ---------- LEDs ----------
function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function drawTop() {
	if (!mat) return;
	const on = [C.purple, C.blue, C.amber, C.white, C.teal, C.amber], off = [C.purpleDim, C.blueDim, C.darkOrange, C.dim, C.blueDim, C.darkOrange];
	for (let x = 0; x < 6; x++) led(x, 0, cur[SW[x]] ? on[x] : off[x]);
	led(6, 0, C.purpleDim); led(7, 0, C.darkOrange);
	FAD[layout].forEach((k, j) => {
		const q = RANGE[k], n = Math.round(7 * Math.pow(Math.max(0, (cur[k] - q[0]) / (q[1] - q[0])), 1 / q[2]));
		for (let x = 0; x < 8; x++) led(x, 1 + j, x === n ? C.white : x < n ? (layout ? C.teal : C.purple) : (layout ? C.tealDim : C.purpleDim));
	});
}
function drawLower() {
	if (!mat) return;
	const down = {};
	for (const k in held) down[held[k]] = 1;
	for (let y = 3; y < 8; y++) for (let x = 0; x < 8; x++) {
		let c;
		if (low === 0) {
			const p = noteAt(x, y);
			c = (p < 0 || p > 127) ? C.off : down[p] ? C.green : ((p - root) % 12 + 12) % 12 === 0 ? C.blue : C.dim;
		} else {
			const i = (y - 3) * 8 + x;
			c = i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim;
		}
		led(x, y, c);
	}
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 5) c = low ? C.amber : C.purpleDim;
		if (low === 0 && (i === 2 || i === 3)) c = C.octave;
		if (low === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (low === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawTop(); drawLower(); drawScenes(); }
