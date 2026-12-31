// cd_launchpad.js - cex_midi_Conductor: Launchpad Mini MK3 through the Live API (object [v8])
// Same method as the other cex devices: the controls of Live's Launchpad_Mini_MK3 script are borrowed with
// grab_control and given back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      the four chords, four of the 12 Melody types
//   row 2      the five parts on/off, Auto Key, next Key Path (off = Direct), next four Melody types
//   layout A   rows 3-7: Density of the five parts; row 8: Density of everything
//   layout B   rows 3-6: Density, Evolve, Breath, Drift; rows 7-8: 16 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 2 Run, 3 Next chord, 4 New key, 5 Breathe, 7 Clear (B), 8 Save (B)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list> | state <chord> <breathing> <running>
// Outlets: 0 controls and recall (key v, routed to the objects; layout n to the UI tab; do ... to the engine) | 1 storage for [pattr]

autowatch = 1;
inlets = 1;
outlets = 2;

// <KEYS>
const KEYS = ["Scale","Root","Chord_Time","Color","Auto_Key","Melody","Bass","Chords","Ghost","Perc","Melody_Density","Bass_Density","Chords_Density","Ghost_Density","Perc_Density","Melody_Velocity","Bass_Velocity","Chords_Velocity","Ghost_Velocity","Perc_Velocity","Melody_Oct","Bass_Oct","Chords_Oct","Ghost_Oct","Perc_Oct","Density","Evolve","Drift","Breath","Length","Human","Melody_Mode","Run","Sync","Step","Tempo","Progression","Chord_Type","Key_Path","Bridge","Cadence"];
const cur = {"Scale":0,"Root":0,"Chord_Time":3,"Color":0.5,"Auto_Key":1,"Melody":1,"Bass":1,"Chords":1,"Ghost":1,"Perc":1,"Melody_Density":0.5,"Bass_Density":0.35,"Chords_Density":0.6,"Ghost_Density":0.25,"Perc_Density":0.4,"Melody_Velocity":90,"Bass_Velocity":95,"Chords_Velocity":65,"Ghost_Velocity":40,"Perc_Velocity":80,"Melody_Oct":1,"Bass_Oct":-2,"Chords_Oct":0,"Ghost_Oct":2,"Perc_Oct":0,"Density":0.7,"Evolve":0.3,"Drift":0.2,"Breath":0.4,"Length":1,"Human":12,"Melody_Mode":0,"Run":1,"Sync":1,"Step":1,"Tempo":90,"Progression":0,"Chord_Type":0,"Key_Path":0,"Bridge":1,"Cadence":0};
// </KEYS>
const FIRST = Object.assign({}, cur);                           // values of the controls that an old snapshot does not have
const PARTS = ["Melody", "Bass", "Chords", "Ghost", "Perc"];
const FADERS_B = ["Density", "Evolve", "Breath", "Drift"];
const NSLOT = 16, EMPTY = -99999;
const ON = [33, 41, 49, 3, 9], OFF = [35, 43, 51, 1, 11];      // colours of the parts
const PAGE = [35, 47, 51];                                      // dim teal, blue, purple
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47, snap: 37 };

let ready = 0, enabled = 0, layout = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let chord = 0, breathing = 0, running = 0;
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0, page = 0;              // page: which four Melody types are on row 1

// ---------- messages ----------
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawAll(); break;
		case "param":
			if (a[0] === "Melody_Mode" && cur.Melody_Mode !== a[1]) page = Math.floor(a[1] / 4);
			cur[a[0]] = a[1]; drawAll(); break;
		case "state": if (chord !== a[0] || breathing !== a[1] || running !== a[2]) { chord = a[0]; breathing = a[1]; running = a[2]; drawAll(); } break;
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
	if (!surface) { post("cex_midi_Conductor: no Launchpad found in Live's control surfaces\n"); return; }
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
	if (y === 0) { if (x < 4) outlet(0, "do", "chord", x); else outlet(0, "Melody_Mode", page * 4 + x - 4); return; }
	if (y === 1) {
		if (x < 5) outlet(0, PARTS[x], cur[PARTS[x]] ? 0 : 1);
		else if (x === 5) outlet(0, "Auto_Key", cur.Auto_Key ? 0 : 1);
		else if (x === 6) outlet(0, "Key_Path", (Math.round(cur.Key_Path) + 1) % 7);
		else if (x === 7) { page = (page + 1) % 3; drawGrid(); }
		return;
	}
	if (layout === 1 && y > 5) { snapPad((y - 6) * 8 + x); return; }
	outlet(0, rowKey(y), x / 7);
}
function rowKey(y) { return layout ? FADERS_B[y - 2] : y < 7 ? PARTS[y - 2] + "_Density" : "Density"; }
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(0, "layout", layout ? 0 : 1); return; }   // the UI tab sends "layout" back
	if (i > 0 && i < 5) {
		if (vel <= 0) return;
		if (i === 1) outlet(0, "Run", cur.Run ? 0 : 1);
		else outlet(0, "do", ["next", "newkey", "breathe"][i - 2]);
		return;
	}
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
	const n = a.length % (NSLOT * KEYS.length) ? Math.floor(a.length / NSLOT) : KEYS.length;   // a set saved with fewer controls
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * n, (i + 1) * n);
		if (n && s.length === n && s[0] !== EMPTY) snaps[i] = KEYS.map((k, j) => (j < n ? s[j] : FIRST[k]));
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
	for (let x = 0; x < 4; x++) led(x, 0, x === chord ? C.amber : C.darkOrange);
	const m = Math.round(cur.Melody_Mode);
	for (let x = 0; x < 4; x++) led(x + 4, 0, page * 4 + x === m ? C.white : PAGE[page]);
	for (let x = 0; x < 5; x++) led(x, 1, cur[PARTS[x]] ? ON[x] : OFF[x]);
	led(5, 1, cur.Auto_Key ? C.amber : C.dim); led(6, 1, [C.dim, C.teal, C.blue, C.purple, C.amber, C.red, C.white][Math.round(cur.Key_Path)]); led(7, 1, PAGE[page]);
	for (let y = 2; y < (layout ? 6 : 8); y++) {
		const p = layout || y === 7 ? 2 : y - 2;
		fader(y, cur[rowKey(y)], p === 3 ? 2 : ON[p], OFF[p]);
	}
	if (layout) for (let i = 0; i < NSLOT; i++) led(i % 8, 6 + Math.floor(i / 8), i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim);
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		if (i === 1) c = cur.Run ? (running ? C.green : C.amber) : C.greenDim;
		if (i === 2) c = C.darkOrange;
		if (i === 3) c = C.purple;
		if (i === 4) c = breathing ? C.white : C.blue;
		if (layout === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (layout === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawGrid(); drawScenes(); }
