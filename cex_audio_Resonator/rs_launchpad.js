// rs_launchpad.js - cex_audio_Resonator (generated from cex_instr_Strings/other/templates/launchpad.js: edit the template)
// Launchpad Mini MK3 through the Live API (object [v8]), like mv_launchpad.js of cex_instr_MacroVoice:
// the device borrows the controls of Live's Launchpad_Mini_MK3 script with grab_control and gives
// them back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      the 6 models (pad 1: Modal, again: next material; pad 6: Verb, again: Comb), Synth, Poly (cycles 1/2/4 voices)
//   rows 2-3   16 Structure steps (in the Chords model they are the chords); with a material they are Inharm (0 in the middle)
//   rows 4-8   keyboard in the key and scale of the Live set (rows a fourth apart)
//              or, with pad 6 of the right column, 40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 2 MIDI From on/off, 5 its Gate, 3 octave up, 4 octave down (keyboard), 6 keyboard/snapshots, 7 Clear, 8 Save (snapshots)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list>
// Outlets: 0 controls and recall (key v, routed to the objects) | 1 storage for [pattr] (set <list>)
//          2 layout n (to the UI tab) | 3 notes for the engine (note p v)

autowatch = 1;
inlets = 1;
outlets = 4;

const KEYS = ["Model","Synth","Structure","Brightness","Damping","Position","Freq","Fine","Poly","In","Dry_Wet","Strum","Width","Level","MIDI","Gate","Transp","Scatter","Harm","Drive","Stereo","Freeze","Material","Inharm","Buzz"];
const NEW = [["MIDI",0],["Gate",0],["Transp",0],["Scatter",0.35],["Harm",0],["Drive",0.1],["Stereo",0.75],["Freeze",0],["Material",0],["Inharm",0],["Buzz",0.5]];   // controls added by the v2: the last values of a snapshot
const NMAT = 9;                        // materials, with Off
const NSLOT = 40, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47,
	snap: 37, octave: 23 };
const POLY_LED = [C.tealDim, C.teal, C.green];

let low = 0;                          // lower rows: 0 keyboard, 1 snapshots (in both layouts)
let ready = 0, enabled = 0, layout = 0, octave = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let root = 0, scale = [0, 2, 4, 5, 7, 9, 11];
let liveSet = null, obsRoot = null, obsScale = null;
const cur = { Model: 0, Synth: 0, Poly: 0, Structure: 0.25 };
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;
const held = {};                      // pad "x,y" -> note played on the keyboard (lit while held)

// ---------- messages ----------
function init() { ready = 1; watchScale(); update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawScenes(); break;
		case "param": cur[a[0]] = a[1]; if (/^(Model|Synth|Poly|Structure|Material|Inharm)$/.test(a[0])) drawTop(); else if (a[0] === "MIDI" || a[0] === "Gate") drawScenes(); break;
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
	if (!surface) { post("cex_audio_Resonator: no Launchpad found in Live's control surfaces\n"); return; }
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
function matOn() { return Math.round(cur.Model) === 0 && !cur.Synth && cur.Material > 0; }
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], x = a[2], y = a[3];
	if (y === 0) { if (vel > 0) topPad(x); return; }
	if (y < 3 && matOn()) { const i = (y - 1) * 8 + x; if (vel > 0) outlet(0, "Inharm", i < 8 ? (i - 7) / 7 : (i - 8) / 7); return; }
	if (y < 3) { if (vel > 0) outlet(0, "Structure", ((y - 1) * 8 + x) / 15 * 0.9995); return; }
	if (low === 0 || (vel <= 0 && held[x + "," + y] !== undefined)) keyPad(x, y, vel);   // a key held while the snapshots open ends on its own release
	else if (vel > 0) snapPad((y - 3) * 8 + x);
}
function topPad(x) {
	if (x === 0 && Math.round(cur.Model) === 0) outlet(0, "Material", (Math.round(cur.Material || 0) + 1) % NMAT);   // v4
	else if (x === 5 && Math.round(cur.Model) >= 5) outlet(0, "Model", Math.round(cur.Model) === 5 ? 6 : 5);   // v3: Verb <-> Comb
	else if (x < 6) outlet(0, "Model", x);
	else if (x === 6) outlet(0, "Synth", cur.Synth ? 0 : 1);
	else outlet(0, "Poly", (Math.round(cur.Poly) + 1) % 3);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(2, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	if (i === 1 || i === 4) { const k = i === 1 ? "MIDI" : "Gate"; if (vel > 0) outlet(0, k, cur[k] ? 0 : 1); return; }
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
	} else if (held[k] !== undefined) { outlet(3, "note", held[k], 0); delete held[k]; }   // the release counts with MIDI From on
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
	const old = KEYS.length - NEW.length;
	if (a.length === NSLOT * old) {               // saved with v1: the new values are added
		const b = [], add = NEW.map(x => x[1]);
		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * old, (i + 1) * old).concat(add));
		a = b;
	} else if (a.length === NSLOT * (old + 3)) {   // saved with v2: the values of the v3 are added
		const b = [], add = NEW.slice(3).map(x => x[1]);
		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * (old + 3), (i + 1) * (old + 3)).concat(add));
		a = b;
	} else if (a.length === NSLOT * (old + 8)) {   // saved with v3: the values of the v4 are added
		const b = [], add = NEW.slice(8).map(x => x[1]);
		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * (old + 8), (i + 1) * (old + 8)).concat(add));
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
function drawTop() {
	if (!mat) return;
	const m = Math.round(cur.Model);
	for (let x = 0; x < 6; x++) led(x, 0, x === m ? (matOn() && x === 0 ? C.amber : C.white) : x === 5 && m === 6 ? C.amber : C.purpleDim);
	led(6, 0, cur.Synth ? C.amber : C.dim);
	led(7, 0, POLY_LED[Math.round(cur.Poly)] || C.tealDim);
	if (matOn()) {
		const v = Math.round((cur.Inharm || 0) * 7), k = v < 0 ? v + 7 : v + 8;
		for (let i = 0; i < 16; i++) led(i % 8, 1 + Math.floor(i / 8), i === k || (v === 0 && i === 7) ? C.white : (v < 0 ? i > k && i < 8 : i >= 8 && i < k) ? C.amber : C.dim);
		return;
	}
	const s = Math.round(cur.Structure / 0.9995 * 15);
	for (let i = 0; i < 16; i++) led(i % 8, 1 + Math.floor(i / 8), i === s ? C.white : i < s ? C.purple : C.purpleDim);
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
		if (i === 1) c = cur.MIDI ? C.white : C.purpleDim;
		if (i === 4) c = cur.Gate ? C.white : C.tealDim;
		if (i === 5) c = low ? C.amber : C.purpleDim;
		if (low === 0 && (i === 2 || i === 3)) c = C.octave;
		if (low === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (low === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawTop(); drawLower(); drawScenes(); }
