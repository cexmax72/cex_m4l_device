// so_launchpad.js - cex_instr_ShapeOsc
// Launchpad Mini MK3 through the Live API (object [v8]). A Max for Live device cannot open MIDI ports, so it
// borrows the controls of Live's own Launchpad_Mini_MK3 script with grab_control, and gives them back with
// release_control when the "Launchpad" switch is turned off or the device is deleted.
//
// Grid (rows from the top):
//   rows 1-6   the 48 models, one pad each, coloured by family (current model in white)
//   rows 7-8   horizontal faders for Timbre (row 7) and Color (row 8); pad 5 of the right column goes to the next page:
//              Chord Type and Width, then (v3) LFO Rate and Pitch Env Amount
//              or, with pad 6 of the right column, 16 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (scene buttons, top to bottom):   1 layout A/B   2 Chord on/off   5 next page of faders (three)   6 faders/snapshots   7 Clear   8 Save (snapshots)
//
// Inlet 0: init (from live.thisdevice) | enable 0/1 | layout 0/1 | model n | param key v | snaps <list>
// Outlets: 0 to so_engine.js (pick n) | 1 unused | 2 recall / faders (key v)
//          3 storage for [pattr] (set <list>) | 4 layout n (to the UI tab)

autowatch = 1;
inlets = 1;
outlets = 5;

// keys of the parameters stored in a snapshot (the patch routes them back to the objects)
const KEYS = ["Model", "Timbre", "Color", "Env_T", "Env_C", "Attack", "Decay", "Sustain", "Release", "Env_Mode",
	"Coarse", "Fine", "Drift", "Glide", "Scale", "Root", "Rate", "Bits", "Level", "Velocity", "Voices", "Bend",
	"Chord", "Chord_Type", "Chord_Notes", "Detune", "Width",
	"LFO_Rate", "LFO_Shape", "LFO_Timbre", "LFO_Color", "LFO_Pitch", "PEnv_Amount", "PEnv_Decay", "Octave"];
// values of the keys added after v1, for the snapshots saved with v1 (22 keys), v2 (27 keys) or v3 (34 keys)
const OLDKEYS = 22;
const NEWINIT = [0, 8, 2, 0, 0.6, 1, 0, 0, 0, 0, 0, 80, 0];
// [key, max, min, exponent]: value = min + (max - min) * (x / 7)^exponent; a max other than 1 with min 0 is an integer
const PAGES = [[["Timbre", 1], ["Color", 1]], [["Chord_Type", 13], ["Width", 1]], [["LFO_Rate", 40, 0.01, 3], ["PEnv_Amount", 48, -48, 1]]];
function faderValue(f, x) {
	if (f.length < 3) return f[1] === 1 ? x / 7 : Math.round(x / 7 * f[1]);
	return f[2] + (f[1] - f[2]) * Math.pow(x / 7, f[3]);
}
function faderPos(f) {
	const v = cur[f[0]] || 0;
	if (f.length < 3) return v / f[1];
	return Math.pow(Math.max(0, Math.min(1, (v - f[2]) / (f[1] - f[2]))), 1 / f[3]);
}
const NSLOT = 16, EMPTY = -99999;
// first model of each family and its [bright, dim] Launchpad colours
const FAMFIRST = [0, 9, 14, 21, 24, 28, 34, 37, 41];
const FAMCOL = [[9, 11], [13, 15], [21, 23], [33, 35], [45, 47], [49, 51], [5, 7], [53, 55], [57, 59]];
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11, snap: 37, blue: 45,
	fader: 9, faderDim: 1 };

let page = 0;                         // faders: 0 Timbre and Color, 1 Chord Type and Width, 2 LFO Rate and Pitch Env Amount
let low = 0;                          // lower rows: 0 faders, 1 snapshots (in both layouts)
let ready = 0, enabled = 0, layout = 0, model = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
const cur = {};                       // current value of every stored parameter
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;

// ---------- messages ----------
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawScenes(); break;
		case "model": model = Math.max(0, Math.min(47, a[0] | 0)); drawModels(); break;
		case "param": cur[a[0]] = a[1];
			if (PAGES[page].some(f => f[0] === a[0])) drawLower();
			if (a[0] === "Chord") drawScenes();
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
	if (!surface) { post("cex_instr_ShapeOsc: no Launchpad found in Live's control surfaces\n"); return; }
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
	if (y < 6) { outlet(0, "pick", y * 8 + x); return; }
	if (low === 0) { const f = PAGES[page][y - 6]; outlet(2, f[0], faderValue(f, x)); }
	else snapPad((y - 6) * 8 + x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(4, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	if (i === 1) { if (vel > 0) outlet(2, "Chord", cur.Chord ? 0 : 1); return; }
	if (i === 4) { if (vel > 0) { page = (page + 1) % PAGES.length; drawLower(); drawScenes(); } return; }
	if (i === 5) { if (vel > 0) { low = low ? 0 : 1; holdSave = holdClear = 0; drawLower(); drawScenes(); } return; }
	if (low === 1 && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (low === 1 && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes();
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
	const n0 = a.length / NSLOT;
	if (n0 >= OLDKEYS && n0 < KEYS.length && n0 === Math.floor(n0)) {   // saved with v1 or v2: the new values are added
		const b = [];
		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * n0, (i + 1) * n0).concat(NEWINIT.slice(n0 - OLDKEYS)));
		a = b;
	}
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * KEYS.length, (i + 1) * KEYS.length);
		if (s.length === KEYS.length && s[0] !== EMPTY) snaps[i] = s;
	}
	drawLower();
}

// ---------- LEDs ----------
function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function famOf(n) { for (let f = FAMFIRST.length - 1; f >= 0; f--) if (n >= FAMFIRST[f]) return f; return 0; }
function drawModels() {
	if (!mat) return;
	for (let n = 0; n < 48; n++) led(n % 8, Math.floor(n / 8), n === model ? C.white : FAMCOL[famOf(n)][1]);
}
function drawLower() {
	if (!mat) return;
	for (let y = 6; y < 8; y++) for (let x = 0; x < 8; x++) {
		let c;
		if (low === 0) {
			const f = PAGES[page][y - 6], v = faderPos(f);
			c = x <= Math.round(v * 7) ? C.fader : C.faderDim;
		} else {
			const i = (y - 6) * 8 + x;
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
		if (i === 1) c = cur.Chord ? C.white : 35;
		if (i === 4) c = page === 2 ? C.amber : page ? C.white : 35;
		if (i === 5) c = low ? C.amber : 51;
		if (low === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (low === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawModels(); drawLower(); drawScenes(); }
