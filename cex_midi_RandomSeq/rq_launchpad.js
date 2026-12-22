// rq_launchpad.js - cex_midi_RandomSeq: Launchpad Mini MK3 through the Live API (object [v8])
// Same method as the other cex devices: the controls of Live's Launchpad_Mini_MK3 script are borrowed with
// grab_control and given back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      T model (Coin, Divide, Pattern), T range (/4, x1, x4), Deja vu T, Deja vu X
//   row 2      Deja vu length: 1, 2, 3, 4, 5, 6, 8, 16; with the model Composition (v3) the durations allowed, 1-8
//   layout A   rows 3-7: horizontal faders (Deja vu, T bias or Fill, Spread, X bias, Steps)
//              row 8: voices 1-3, Lock, Melody/Drums, Sync, octave down, octave up
//   layout B   row 3: Deja vu fader; rows 4-8: 40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 2 next pattern model (Euclid ... Composition), 3 New, 4 and 5 Rotate - and +, 6 Walk (Composition), 7 Clear (B), 8 Save (B)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list>
// Outlets: 0 controls and recall (key v, routed to the objects; layout n to the UI tab) | 1 storage for [pattr]

autowatch = 1;
inlets = 1;
outlets = 2;

const KEYS = ["T_Model", "T_Range", "Sync", "Clock", "Rate", "T_Bias", "Jitter", "Gate", "Deja_T", "Deja_X", "Lock",
	"Deja_vu", "Length", "Scale", "X_Range", "Spread", "X_Bias", "Steps", "X_Mode", "Output", "Octave", "Y_Vel",
	"V1", "V2", "V3", "Fill", "P_Length", "P_Rotate", "Seed",
	"Part_1", "Part_2", "Part_3", "Part_4", "Part_5", "Part_6", "Part_7", "Part_8", "Hits", "Walk"];   // v3
const V2_KEYS = 29, V3_INIT = [0, 1, 1, 0, 0, 0, 0, 0, 0, 1];   // the same for the snapshots saved by v2
const V1_KEYS = 25;   // snapshots saved by v1 hold only the first 25 keys: the others take these values
const V2_INIT = [0.4, 12, 0, 1];
const LENGTHS = [1, 2, 3, 4, 5, 6, 8, 16];
const FADERS_A = ["Deja_vu", "T_Bias", "Spread", "X_Bias", "Steps"];
const NSLOT = 40, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47, snap: 37 };

let ready = 0, enabled = 0, layout = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
const cur = { T_Model: 0, T_Range: 1, Deja_T: 0, Deja_X: 0, Length: 8, Deja_vu: 0, T_Bias: 0.5, Spread: 0.5,
	X_Bias: 0.5, Steps: 0.7, V1: 1, V2: 1, V3: 1, Lock: 0, Output: 0, Sync: 1, Octave: 3,
	Fill: 0.4, P_Length: 12, P_Rotate: 0, Seed: 1,
	Part_1: 0, Part_2: 1, Part_3: 1, Part_4: 0, Part_5: 0, Part_6: 0, Part_7: 0, Part_8: 0, Hits: 0, Walk: 1 };
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;

// ---------- messages ----------
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawAll(); break;
		case "param": cur[a[0]] = a[1]; drawAll(); break;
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
	if (!surface) { post("cex_midi_RandomSeq: no Launchpad found in Live's control surfaces\n"); return; }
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

// ---------- input ----------
function isPattern() { return Math.round(cur.T_Model) > 2; }
function isComp() { return Math.round(cur.T_Model) === 9; }
function faderKey(i) { return i === 1 && isPattern() ? "Fill" : FADERS_A[i]; }
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], x = a[2], y = a[3];
	if (vel <= 0) return;
	if (y === 0) {
		if (x < 3) outlet(0, "T_Model", x);
		else if (x < 6) outlet(0, "T_Range", x - 3);
		else if (x === 6) outlet(0, "Deja_T", cur.Deja_T ? 0 : 1);
		else outlet(0, "Deja_X", cur.Deja_X ? 0 : 1);
		return;
	}
	if (y === 1) {
		if (isComp()) outlet(0, "Part_" + (x + 1), cur["Part_" + (x + 1)] ? 0 : 1);
		else outlet(0, "Length", LENGTHS[x]);
		return;
	}
	if (layout === 0) {
		if (y < 7) { outlet(0, faderKey(y - 2), x / 7); return; }
		if (x < 3) outlet(0, "V" + (x + 1), cur["V" + (x + 1)] ? 0 : 1);
		else if (x === 3) outlet(0, "Lock", cur.Lock ? 0 : 1);
		else if (x === 4) outlet(0, "Output", cur.Output ? 0 : 1);
		else if (x === 5) outlet(0, "Sync", cur.Sync ? 0 : 1);
		else outlet(0, "Octave", Math.max(1, Math.min(6, Math.round(cur.Octave) + (x === 7 ? 1 : -1))));
		return;
	}
	if (y === 2) { outlet(0, "Deja_vu", x / 7); return; }
	snapPad((y - 3) * 8 + x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(0, "layout", layout ? 0 : 1); return; }   // the UI tab sends "layout" back
	if (i > 0 && i < 5) {
		if (vel <= 0) return;
		if (i === 1) outlet(0, "T_Model", isPattern() && cur.T_Model < 9 ? Math.round(cur.T_Model) + 1 : 3);
		else if (i === 2) outlet(0, "Seed", Math.floor(Math.random() * 1000));
		else outlet(0, "P_Rotate", Math.max(-16, Math.min(16, Math.round(cur.P_Rotate) + (i === 4 ? 1 : -1))));
		return;
	}
	if (i === 5) { if (vel > 0 && isComp()) outlet(0, "Walk", (Math.round(cur.Walk) + 1) % 3); return; }
	if (layout === 1 && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (layout === 1 && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes();
}

// ---------- snapshots (layout B) ----------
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
	drawGrid();
}
function store() {
	const flat = [];
	snaps.forEach(s => { for (let j = 0; j < KEYS.length; j++) flat.push(s ? s[j] : EMPTY); });
	outlet(1, ["set"].concat(flat));
}
function loadSnaps(a) {
	snaps = new Array(NSLOT).fill(null);
	const n = a.length === NSLOT * V1_KEYS ? V1_KEYS : a.length === NSLOT * V2_KEYS ? V2_KEYS : KEYS.length;
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * n, (i + 1) * n);
		if (s.length === n && s[0] !== EMPTY) snaps[i] = n === V1_KEYS ? s.concat(V2_INIT, V3_INIT) : n === V2_KEYS ? s.concat(V3_INIT) : s;
	}
	drawGrid();
}

// ---------- LEDs ----------
function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function fader(y, v, on, dim) {
	const n = Math.round(v * 7);
	for (let x = 0; x < 8; x++) led(x, y, x === n ? C.white : x < n ? on : dim);
}
function drawGrid() {
	if (!mat) return;
	const tm = Math.round(cur.T_Model), tr = Math.round(cur.T_Range);
	for (let x = 0; x < 3; x++) led(x, 0, x === tm ? C.white : C.purpleDim);
	for (let x = 0; x < 3; x++) led(x + 3, 0, x === tr ? C.white : C.blueDim);
	led(6, 0, cur.Deja_T ? C.teal : C.tealDim);
	led(7, 0, cur.Deja_X ? C.teal : C.tealDim);
	const ln = LENGTHS.indexOf(Math.round(cur.Length));
	for (let x = 0; x < 8; x++) led(x, 1, isComp() ? (cur["Part_" + (x + 1)] ? C.amber : C.darkOrange) : x === ln ? C.white : x < ln ? C.teal : C.tealDim);
	if (layout === 0) {
		FADERS_A.forEach((k, i) => fader(2 + i, cur[faderKey(i)], i === 0 ? C.teal : C.purple, i === 0 ? C.tealDim : C.purpleDim));
		for (let x = 0; x < 3; x++) led(x, 7, cur["V" + (x + 1)] ? C.green : C.greenDim);
		led(3, 7, cur.Lock ? C.amber : C.dim);
		led(4, 7, cur.Output ? C.orange : C.blue);
		led(5, 7, cur.Sync ? C.amber : C.dim);
		led(6, 7, C.greenDim); led(7, 7, C.greenDim);
	} else {
		fader(2, cur.Deja_vu, C.teal, C.tealDim);
		for (let i = 0; i < NSLOT; i++) led(i % 8, 3 + Math.floor(i / 8), i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim);
	}
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 1) c = isPattern() ? C.amber : C.darkOrange;
		if (i > 1 && i < 5 && isPattern()) c = C.purple;
		if (i === 5 && isComp()) c = [C.blueDim, C.blue, C.purple][Math.round(cur.Walk)];   // Hold, Next, Rnd
		if (layout === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (layout === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawGrid(); drawScenes(); }
