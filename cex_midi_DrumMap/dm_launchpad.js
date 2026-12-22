// dm_launchpad.js - cex_midi_DrumMap: Launchpad Mini MK3 through the Live API (object [v8])
// Same method as the other cex devices: the controls of Live's Launchpad_Mini_MK3 script are borrowed with
// grab_control and given back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      Map, Euclid, Sync, Reset, BD on, SD on, HH on, Accents
//   layout A   rows 2-4: faders BD, SD, HH (density, or fill in Euclid); rows 5-7: faders X, Y, Chaos (Map) or Rotate BD, SD, HH (Euclid, Sieve); row 8: Swing
//   layout B   rows 2-3: faders X and Y (Map) or Rotate BD, SD; rows 4-8: 40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 2 Sieve on/off, 3 Drift on/off, 4 new Drift (v3), 7 Clear (B), 8 Save (B)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list>
// Outlets: 0 controls and recall (key v, routed to the objects; layout n to the UI tab; Rst to Reset; New to New) | 1 storage for [pattr]

autowatch = 1;
inlets = 1;
outlets = 2;

const KEYS = ["Mode", "Sync", "Rate", "Swing", "X", "Y", "Chaos", "BD", "SD", "HH", "BD_Len", "SD_Len", "HH_Len",
	"BD_On", "SD_On", "HH_On", "Accents", "Vel", "Acc_Vel", "BD_Note", "SD_Note", "HH_Note",
	"BD_Rot", "SD_Rot", "HH_Rot", "BD_M1", "BD_S1", "BD_Op", "BD_M2", "BD_S2", "SD_M1", "SD_S1", "SD_Op", "SD_M2", "SD_S2",
	"HH_M1", "HH_S1", "HH_Op", "HH_M2", "HH_S2",
	"Drift", "Drop", "Ghost", "Late", "Roll", "BD_Drift", "SD_Drift", "HH_Drift", "Repeat", "Take"];   // v3
const V2_KEYS = 40, V3_INIT = [0, 50, 50, 50, 30, 0, 1, 1, 0, 1];   // the same for the snapshots saved by v2: Drift 0
const V1_KEYS = 22;   // snapshots saved by v1 hold only the first 22 keys: the others take these values
const V2_INIT = [0, 0, 0, 3, 0, 0, 8, 6, 8, 4, 0, 16, 15, 2, 0, 1, 3, 1];
const ROT = ["BD_Rot", "SD_Rot", "HH_Rot"];
const FADERS_A = ["BD", "SD", "HH", "X", "Y", "Chaos", "Swing"];
const FADERS_B = ["X", "Y"];
const SCALE = { Swing: 100 };
const NSLOT = 40, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47, snap: 37 };

let ready = 0, enabled = 0, layout = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
const cur = { Mode: 0, Sync: 1, Swing: 0, X: 0.5, Y: 0.5, Chaos: 0, BD: 0.5, SD: 0.5, HH: 0.5,
	BD_On: 1, SD_On: 1, HH_On: 1, Accents: 1, Drift: 0 };
let lastDrift = 40;   // what the Drift button turns on
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0, newDown = 0;

// ---------- messages ----------
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawAll(); break;
		case "param": cur[a[0]] = a[1]; if (a[0] === "Drift" && a[1] > 0) lastDrift = a[1]; drawAll(); break;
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
	if (!surface) { post("cex_midi_DrumMap: no Launchpad found in Live's control surfaces\n"); return; }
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
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], x = a[2], y = a[3];
	if (vel <= 0) return;
	if (y === 0) {
		if (x < 2) outlet(0, "Mode", x);
		else if (x === 2) outlet(0, "Sync", cur.Sync ? 0 : 1);
		else if (x === 3) outlet(0, "Rst", 1);
		else if (x < 7) { const k = ["BD_On", "SD_On", "HH_On"][x - 4]; outlet(0, k, cur[k] ? 0 : 1); }
		else outlet(0, "Accents", cur.Accents ? 0 : 1);
		return;
	}
	const r = rotRow(y);
	if (r >= 0) { outlet(0, ROT[r], x); return; }
	if (layout === 0) { const k = FADERS_A[y - 1]; outlet(0, k, x / 7 * (SCALE[k] || 1)); return; }
	if (y < 3) { const k = FADERS_B[y - 1]; outlet(0, k, x / 7); return; }
	snapPad((y - 3) * 8 + x);
}
// row of the grid -> part whose Rotate it sets (-1: none); only Euclid and Sieve have Rotate
function rotRow(y) {
	if (Math.round(cur.Mode) === 0) return -1;
	if (layout === 0) return y >= 4 && y <= 6 ? y - 4 : -1;
	return y === 1 || y === 2 ? y - 1 : -1;
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(0, "layout", layout ? 0 : 1); return; }   // the UI tab sends "layout" back
	if (i === 1 && vel > 0) { outlet(0, "Mode", Math.round(cur.Mode) === 2 ? 0 : 2); return; }
	if (i === 2 && vel > 0) { outlet(0, "Drift", cur.Drift > 0 ? 0 : lastDrift); return; }
	if (i === 3) { newDown = vel > 0 ? 1 : 0; if (newDown) outlet(0, "New", 1); }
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
function rotLeds(y) {
	const v = Math.round(cur[ROT[rotRow(y)]] || 0);
	for (let x = 0; x < 8; x++) led(x, y, x === v ? C.white : C.blueDim);
}
function drawGrid() {
	if (!mat) return;
	const m = Math.round(cur.Mode);
	led(0, 0, m === 0 ? C.amber : C.dim);
	led(1, 0, m === 1 ? C.amber : C.dim);
	led(2, 0, cur.Sync ? C.amber : C.dim);
	led(3, 0, C.red);
	["BD_On", "SD_On", "HH_On"].forEach((k, i) => led(4 + i, 0, cur[k] ? C.green : C.greenDim));
	led(7, 0, cur.Accents ? C.orange : C.darkOrange);
	if (layout === 0) {
		FADERS_A.forEach((k, i) => {
			if (rotRow(1 + i) >= 0) { rotLeds(1 + i); return; }
			const col = i < 3 ? [C.orange, C.darkOrange] : i < 6 ? [C.purple, C.purpleDim] : [C.teal, C.tealDim];
			fader(1 + i, (cur[k] || 0) / (SCALE[k] || 1), col[0], col[1]);
		});
	} else {
		FADERS_B.forEach((k, i) => rotRow(1 + i) >= 0 ? rotLeds(1 + i) : fader(1 + i, cur[k], C.purple, C.purpleDim));
		for (let i = 0; i < NSLOT; i++) led(i % 8, 3 + Math.floor(i / 8), i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim);
	}
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 1) c = Math.round(cur.Mode) === 2 ? C.amber : C.darkOrange;
		if (i === 2) c = cur.Drift > 0 ? C.snap : C.blueDim;
		if (i === 3) c = newDown ? C.white : C.blueDim;
		if (layout === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (layout === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawGrid(); drawScenes(); }
