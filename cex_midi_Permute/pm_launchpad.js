// pm_launchpad.js - cex_midi_Permute: Launchpad Mini MK3 through the Live API (object [v8])
// (generated from other/templates/launchpad.js; same method as the other cex devices: the controls of Live's
// Launchpad_Mini_MK3 script are borrowed with grab_control and given back with release_control)
//
// Layout A   the melody: columns = steps, rows = notes (low at the bottom). A pad brings its note to that step.
// Layout B   row 1: the eight notes on/off; rows 2-3: Index in 16 parts; row 4: Walk (4), Every (4);
//            rows 5-8: 32 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 2 number + 1, 3 number - 1, 4 Walk, 5 New, 6 Latch, 7 Clear (B), 8 Save (B)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list> | order, step (from pm_engine.js) | ui snap i, save 0/1, clear 0/1
// Outlets: 0 controls and recall (key v, routed to the objects; layout n to the UI tab; do ... to the engine) | 1 storage for [pattr]
//          2 state for the on-screen snapshot pads

autowatch = 1;
inlets = 1;
outlets = 3;

// <KEYS>
const KEYS = ["Source","Scale","Note_1","Note_2","Note_3","Note_4","Note_5","Note_6","Note_7","Note_8","Octave","Latch","Index","Change","Walk","Every","Rate","Sync","Gate","Rests","Velocity","Accent"];
const cur = {"Source":0,"Scale":0,"Note_1":1,"Note_2":1,"Note_3":1,"Note_4":1,"Note_5":1,"Note_6":1,"Note_7":1,"Note_8":1,"Octave":3,"Latch":0,"Index":30.6,"Change":1,"Walk":1,"Every":0,"Rate":3,"Sync":1,"Gate":60,"Rests":0,"Velocity":90,"Accent":20};
// </KEYS>
const NSLOT = 32, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47, snap: 37 };

let ready = 0, enabled = 0, layout = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let n = 0, change = 0, ord = [], step = -1;   // the melody, from the engine
let lit = {};                                  // only the LEDs that change are sent
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;

// ---------- messages ----------
function init() { ready = 1; update(); uiState(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawAll(); break;
		case "param": cur[a[0]] = a[1]; drawAll(); break;
		case "order": n = a[0]; change = a[1]; ord = a.slice(2); drawGrid(); break;
		case "step": step = a[0]; if (!layout) drawGrid(); break;
		case "ui":
			if (a[0] === "snap") snapPad(a[1] | 0);
			else if (a[0] === "save") { holdSave = a[1] ? 1 : 0; if (holdSave) holdClear = 0; }
			else if (a[0] === "clear") { holdClear = a[1] ? 1 : 0; if (holdClear) holdSave = 0; }
			drawScenes(); uiState();
			break;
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
	if (!surface) { post("cex_midi_Permute: no Launchpad found in Live's control surfaces\n"); return; }
	matId = idOf(surface.call("get_control", "Clip_Launch_Matrix"));
	scnId = idOf(surface.call("get_control", "Scene_Launch_Buttons"));
	surface.call("grab_control", "id", matId);
	if (scnId) surface.call("grab_control", "id", scnId);
	mat = new LiveAPI(onPad, "id " + matId); mat.property = "value";
	if (scnId) { scn = new LiveAPI(onScene, "id " + scnId); scn.property = "value"; }
	lit = {};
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
	if (!layout) { if (x < n && 7 - y < n) outlet(0, "do", "put", 7 - y, x); return; }
	if (y === 0) { const k = "Note_" + (x + 1); outlet(0, k, cur[k] ? 0 : 1); }
	else if (y < 3) outlet(0, "Index", ((y - 1) * 8 + x) / 15 * 100);
	else if (y === 3) outlet(0, x < 4 ? "Walk" : "Every", x % 4);
	else snapPad((y - 4) * 8 + x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(0, "layout", layout ? 0 : 1); return; }   // the UI tab sends "layout" back
	if (i > 0 && i < 6) {
		if (vel <= 0) return;
		if (i === 3) outlet(0, "Walk", (cur.Walk + 1) % 4);
		else if (i === 5) outlet(0, "Latch", cur.Latch ? 0 : 1);
		else outlet(0, "do", ["plus", "minus", "", "new"][i - 1]);
		return;
	}
	if (layout === 1 && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (layout === 1 && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes(); uiState();
}

// ---------- snapshots (layout B) ----------
function snapPad(i) {
	if (i < 0 || i >= NSLOT) return;
	if (holdSave) {
		snaps[i] = KEYS.map(k => (cur[k] === undefined ? 0 : cur[k]));
		curSnap = i; store();
	} else if (holdClear) {
		snaps[i] = null; if (curSnap === i) curSnap = -1; store();
	} else if (snaps[i]) {
		curSnap = i;
		KEYS.forEach((k, j) => outlet(0, k, snaps[i][j]));
	}
	drawGrid(); uiState();
}
function store() {
	const flat = [];
	snaps.forEach(s => { for (let j = 0; j < KEYS.length; j++) flat.push(s ? s[j] : EMPTY); });
	outlet(1, ["set"].concat(flat));
}
function loadSnaps(a) {
	snaps = new Array(NSLOT).fill(null);
	const n = a.length % (NSLOT * KEYS.length) ? Math.floor(a.length / NSLOT) : KEYS.length;   // a set saved with fewer controls
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * n, (i + 1) * n);
		if (n && s.length === n && s[0] !== EMPTY) snaps[i] = KEYS.map((k, j) => (j < n ? s[j] : 0));
	}
	drawGrid(); uiState();
}
// on-screen pads: state <cur> <save> <clear> <filled 0/1 x NSLOT>
function uiState() { outlet(2, ["state", curSnap, holdSave, holdClear].concat(snaps.map(s => (s ? 1 : 0)))); }

// ---------- LEDs ----------
function led(x, y, c) {
	if (!mat || lit[x + y * 8] === c) return;
	lit[x + y * 8] = c;
	mat.call("send_value", x, y, c);
}
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function drawGrid() {
	if (!mat) return;
	if (!layout) {
		for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
			const v = 7 - y;
			led(x, y, x >= n || v >= n ? C.off : ord[x] === v ? (x === step ? C.amber : x >= n - change ? C.blue : C.teal) : x === step ? C.darkOrange : C.dim);
		}
		return;
	}
	const p = Math.round(cur.Index / 100 * 15);
	for (let x = 0; x < 8; x++) {
		led(x, 0, cur["Note_" + (x + 1)] ? C.teal : C.tealDim);
		led(x, 1, x === p ? C.white : x < p ? C.blue : C.blueDim);
		led(x, 2, x + 8 === p ? C.white : x + 8 < p ? C.blue : C.blueDim);
		led(x, 3, x < 4 ? (x === cur.Walk ? C.white : C.purpleDim) : x - 4 === cur.Every ? C.white : C.darkOrange);
	}
	for (let i = 0; i < NSLOT; i++) led(i % 8, 4 + Math.floor(i / 8), i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim);
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 1 || i === 2) c = C.blue;
		if (i === 3) c = [C.purpleDim, C.purple, C.teal, C.amber][cur.Walk] || C.purpleDim;
		if (i === 4) c = C.darkOrange;
		if (i === 5) c = cur.Latch ? C.white : C.tealDim;
		if (layout === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (layout === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawGrid(); drawScenes(); }
