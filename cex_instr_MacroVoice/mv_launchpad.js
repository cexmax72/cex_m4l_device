// mv_launchpad.js - cex_instr_MacroVoice
// Launchpad Mini MK3 through the Live API (object [v8]). A Max for Live device cannot open MIDI ports, so it
// borrows the controls of Live's own Launchpad_Mini_MK3 script with grab_control, and gives them back with
// release_control when the "Launchpad" switch is turned off or the device is deleted.
//
// Grid (rows from the top):
//   rows 1-3   the 24 engines (one row per group, current engine in white)
//   rows 4-8   keyboard in the key and scale of the Live set (rows a fourth apart)
//              or, with pad 6 of the right column, 40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (scene buttons, top to bottom):
//   1 layout A/B   3 octave up   4 octave down (keyboard)   6 keyboard/snapshots   7 Clear   8 Save (snapshots)
//
// Inlet 0: init (from live.thisdevice) | enable 0/1 | layout 0/1 | engine n | param key v | snaps <list>
// Outlets: 0 to mv_engine.js (pick b i) | 1 notes for mv_alloc.js (note p v) | 2 recall (key v)
//          3 storage for [pattr] (set <list>) | 4 layout n (to the UI tab)

autowatch = 1;
inlets = 1;
outlets = 5;

// keys of the parameters stored in a snapshot (the patch routes them back to the objects)
const KEYS = ["Engine", "Freq", "Harmonics", "Timbre", "Morph", "Glide", "Bend", "FM_Amount", "Timbre_Amount",
	"Morph_Amount", "Velocity", "Decay", "Colour", "Out_Aux", "Level", "Gate_Mode", "Voices", "Poly_Mono"];
const NSLOT = 40, EMPTY = -99999;

// Launchpad palette indices
const C = {
	off: 0, dim: 1, white: 3, green: 21, blue: 45, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	bank: [[49, 51], [5, 7], [33, 35]],   // [bright, dim] per engine group: purple, coral, teal
	snap: 37, snapDim: 1, octave: 23
};

let low = 0;                          // lower rows: 0 keyboard, 1 snapshots (in both layouts)
let ready = 0, enabled = 0, layout = 0, engine = 0, octave = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let root = 0, scale = [0, 2, 4, 5, 7, 9, 11];
let liveSet = null, obsRoot = null, obsScale = null;
const cur = {};                       // current value of every stored parameter
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;
const held = {};                      // pad "x,y" -> note held on the keyboard

// ---------- messages ----------
function init() { ready = 1; watchScale(); update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawScenes(); break;
		case "engine": engine = Math.max(0, Math.min(23, a[0] | 0)); drawEngines(); break;
		case "param": cur[a[0]] = a[1]; break;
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
	if (!surface) { post("cex_instr_MacroVoice: no Launchpad found in Live's control surfaces\n"); return; }
	matId = idOf(surface.call("get_control", "Clip_Launch_Matrix"));
	scnId = idOf(surface.call("get_control", "Scene_Launch_Buttons"));
	surface.call("grab_control", "id", matId);
	if (scnId) surface.call("grab_control", "id", scnId);
	mat = new LiveAPI(onPad, "id " + matId); mat.property = "value";
	if (scnId) { scn = new LiveAPI(onScene, "id " + scnId); scn.property = "value"; }
	drawAll();
}
function release() {
	releaseNotes();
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
	if (y < 3) { if (vel > 0) outlet(0, "pick", y, x); return; }
	if (low === 0 || (vel <= 0 && held[x + "," + y] !== undefined)) keyPad(x, y, vel);   // a key held while the snapshots open ends on its own release
	else if (vel > 0) snapPad((y - 3) * 8 + x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(4, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	if (i === 5) { if (vel > 0) { low = low ? 0 : 1; holdSave = holdClear = 0; drawLower(); drawScenes(); } return; }
	if (low === 0 && vel > 0 && (i === 2 || i === 3)) {
		releaseNotes();
		octave = Math.max(-2, Math.min(2, octave + (i === 2 ? 1 : -1)));
		drawLower(); return;
	}
	if (low === 1 && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (low === 1 && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes();
}

// ---------- keyboard ----------
function noteAt(x, y) {
	const r = 7 - y, d = x + 3 * r, n = scale.length;
	return 48 + root + 12 * octave + 12 * Math.floor(d / n) + scale[d % n];
}
function keyPad(x, y, vel) {
	const k = x + "," + y;
	if (vel > 0) {
		const p = noteAt(x, y);
		if (p < 0 || p > 127) return;
		held[k] = p; outlet(1, "note", p, 100);
	} else if (held[k] !== undefined) {
		outlet(1, "note", held[k], 0); delete held[k];
	}
	drawLower();
}
function releaseNotes() {
	for (const k in held) { outlet(1, "note", held[k], 0); delete held[k]; }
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
		KEYS.forEach((k, j) => outlet(2, k, snaps[i][j]));
	}
	drawLower();
}
function store() {
	const flat = [];
	snaps.forEach(s => { for (let j = 0; j < KEYS.length; j++) flat.push(s ? s[j] : EMPTY); });
	outlet(3, ["set"].concat(flat));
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
function drawEngines() {
	if (!mat) return;
	for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++)
		led(x, y, y * 8 + x === engine ? C.white : C.bank[y][1]);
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
			c = i === curSnap ? C.amber : snaps[i] ? C.snap : C.snapDim;
		}
		led(x, y, c);
	}
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 5) c = low ? C.amber : 51;
		if (low === 0 && (i === 2 || i === 3)) c = C.octave;
		if (low === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (low === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawEngines(); drawLower(); drawScenes(); }
