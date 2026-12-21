// gr_launchpad.js - cex_audio_Granular
// Launchpad Mini MK3 through the Live API (object [v8]), like mv_launchpad.js of cex_instr_MacroVoice:
// the device borrows the controls of Live's Launchpad_Mini_MK3 script with grab_control and gives
// them back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      Granular, Stretch, Looping, Spectral, Freeze, Trig, Lo-fi, Sync (cycles Off/1/4/1/8/1/16/1/32)
//   rows 2-3   16 Position pads (jump to 0, 1/15, ... 1)
//   rows 4-8   40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 2 Peak Freeze, 3 Window Clouds/Ramps (v3), 7 Clear, 8 Save
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list>
// Outlets: 0 controls and recall (key v, routed to the objects) | 1 storage for [pattr] (set <list>) | 2 layout n

autowatch = 1;
inlets = 1;
outlets = 3;

const KEYS = ["Mode", "Position", "Size", "Pitch", "Density", "Texture", "Dry_Wet", "Spread", "Feedback",
	"Reverb", "In", "Out", "Freeze", "Lofi", "Sync",
	"Rnd_Pos", "Rnd_Pitch", "Peak", "Scale",   // v2
	"Window", "Reverse"];                      // v3
const KEYS1 = 15, KEYS2 = 19;   // keys of the snapshots saved by v1 and v2: the new ones are then 0
const NSLOT = 40, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, darkAmber: 11, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, sky: 37, green: 21, greenDim: 23, blue: 45, blueDim: 47, snap: 37 };

let ready = 0, enabled = 0, layout = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
const cur = { Mode: 0, Position: 0.3, Freeze: 0, Lofi: 0, Sync: 0, Peak: 0, Window: 0 };
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;

// ---------- messages ----------
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawScenes(); break;
		case "param": cur[a[0]] = a[1]; if (/^(Mode|Position|Freeze|Lofi|Sync)$/.test(a[0])) drawTop(); if (a[0] === "Peak" || a[0] === "Window") drawScenes(); break;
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
	if (!surface) { post("cex_audio_Granular: no Launchpad found in Live's control surfaces\n"); return; }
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
	if (y === 0) topPad(x);
	else if (y < 3) outlet(0, "Position", ((y - 1) * 8 + x) / 15);
	else snapPad((y - 3) * 8 + x);
}
function topPad(x) {
	if (x < 4) outlet(0, "Mode", x);
	else if (x === 4) outlet(0, "Freeze", cur.Freeze ? 0 : 1);
	else if (x === 5) outlet(0, "Trig", 1);
	else if (x === 6) outlet(0, "Lofi", cur.Lofi ? 0 : 1);
	else outlet(0, "Sync", (Math.round(cur.Sync) + 1) % 5);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(2, layout ? 0 : 1); return; }
	if (i === 1 && vel > 0) { outlet(0, "Peak", cur.Peak ? 0 : 1); return; }
	if (i === 2 && vel > 0) { outlet(0, "Window", cur.Window ? 0 : 1); return; }
	if (i === 7) holdSave = vel > 0 ? 1 : 0;
	if (i === 6) holdClear = vel > 0 ? 1 : 0;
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
		KEYS.forEach((k, j) => outlet(0, k, snaps[i][j]));
	}
	drawSnaps();
}
function store() {
	const flat = [];
	snaps.forEach(s => { for (let j = 0; j < KEYS.length; j++) flat.push(s ? s[j] : EMPTY); });
	outlet(1, ["set"].concat(flat));
}
function loadSnaps(a) {
	snaps = new Array(NSLOT).fill(null);
	const n = a.length === NSLOT * KEYS1 ? KEYS1 : a.length === NSLOT * KEYS2 ? KEYS2 : KEYS.length;
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * n, (i + 1) * n);
		if (s.length === n && s[0] !== EMPTY) snaps[i] = s.concat(new Array(KEYS.length - n).fill(0));
	}
	drawSnaps();
}

// ---------- LEDs ----------
function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function drawTop() {
	if (!mat) return;
	const m = Math.round(cur.Mode);
	for (let x = 0; x < 4; x++) led(x, 0, x === m ? C.amber : C.purpleDim);
	led(4, 0, cur.Freeze ? C.sky : C.dim);
	led(5, 0, C.greenDim);
	led(6, 0, cur.Lofi ? C.amber : C.darkAmber);
	led(7, 0, Math.round(cur.Sync) ? C.blue : C.blueDim);
	const p = Math.round(cur.Position * 15);
	for (let i = 0; i < 16; i++) led(i % 8, 1 + Math.floor(i / 8), i === p ? C.white : i < p ? C.purple : C.purpleDim);
}
function drawSnaps() {
	if (!mat) return;
	for (let i = 0; i < NSLOT; i++) led(i % 8, 3 + Math.floor(i / 8), i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim);
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 1) c = cur.Peak ? C.sky : C.blueDim;
		if (i === 2) c = cur.Window ? C.purple : C.purpleDim;
		if (i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawTop(); drawSnaps(); drawScenes(); }
