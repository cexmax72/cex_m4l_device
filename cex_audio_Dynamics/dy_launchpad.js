// dy_launchpad.js - cex_audio_Dynamics (from cex_audio_Filter/other/templates/launchpad.js, audio effects)
// Launchpad Mini MK3 through the Live API (object [v8]), like the other cex devices: the device
// borrows the controls of Live's Launchpad_Mini_MK3 script with grab_control and gives them back
// with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      CFG.top: 8 pads (set a value, toggle, or hold/latch for Freeze)
//   rows 2-3   16-step fader for face().fader (left to right, row 2 then row 3)
//   rows 4-8   layout A: XY pad 8x5 for face().xy (x = columns, y = rows, bottom = minimum)
//              layout B: 40 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
//   With CFG.row4 (8 pads like the top row, plus "press" = one press of a button): row 4 holds those pads,
//   the XY pad is 8x4 and the snapshots are 32 (rows 5-8).
// Right column (top to bottom): 1 layout A/B, 2-6 the toggles of CFG.scene, 7 Clear (B), 8 Save (B)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list> | ui snap i | ui save 0/1 | ui clear 0/1
// Outlets: 0 controls and recall (key v, routed to the objects) | 1 storage for [pattr] (set <list>)
//          2 layout n (to the UI tab) | 3 state for the on-screen snapshot pads (v8ui)

autowatch = 1;
inlets = 1;
outlets = 4;

// <CONFIG> (written by other/genera_device.js)
const CFG = {"name":"cex_audio_Dynamics","keys":["Function","Source","Alt","Shape","Mod","Sense","Ratio","Mix","Level","Character","Attack","Half"],"oldKeys":9,"newInit":[0,2,120],"top":[{"type":"set","key":"Function","val":0,"color":"orange"},{"type":"set","key":"Function","val":1,"color":"orange"},{"type":"set","key":"Function","val":2,"color":"teal"},{"type":"set","key":"Function","val":3,"color":"teal"},{"type":"set","key":"Function","val":4,"color":"purple"},{"type":"set","key":"Function","val":5,"color":"purple"},{"type":"toggle","key":"Alt","color":"orange"},{"type":"hold","key":"Trig","mode":"_mom","color":"red"}],"row4":[{"type":"set","key":"Mode","val":0,"color":"teal"},{"type":"set","key":"Mode","val":1,"color":"teal"},{"type":"set","key":"Mode","val":2,"color":"teal"},{"type":"set","key":"Mode","val":3,"color":"teal"},{"type":"toggle","key":"Alt_2","color":"teal"},{"type":"set","key":"Source","val":3,"color":"purple"},{"type":"set","key":"Function_2","val":0,"color":"orange"},{"type":"set","key":"Function_2","val":3,"color":"teal"}],"fader":{"key":"Shape","min":0,"max":1},"xy":{"x":{"key":"Shape","min":0,"max":1},"y":{"key":"Mod","min":0,"max":1}},"scene":{"1":{"key":"Character","color":"purple"}},"alt":{"key":"Character","when":["Function",1],"fader":{"key":"Half","min":5,"max":5000,"exp":true},"xy":{"x":{"key":"Attack","min":0.5,"max":500,"exp":true},"y":{"key":"Half","min":5,"max":5000,"exp":true}}},"cur":{"Character":0,"Attack":2,"Half":120,"Function":0,"Alt":0,"Trig":0,"_mom":1,"Source":0,"Shape":0.3,"Mod":0.5,"Mode":0,"Alt_2":0,"Function_2":3}};
// </CONFIG>
const KEYS = CFG.keys;
const Y0 = CFG.row4 ? 4 : 3;          // first row of the XY pad / snapshots
const YN = 7 - Y0;                     // XY rows - 1
const NSLOT = 40, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47,
	snap: 37, cyan: 37 };

// CFG.alt: the fader and the XY pad when the tab CFG.alt.key is on 1
function face() { return CFG.alt && cur[CFG.alt.key] && cur[CFG.alt.when[0]] === CFG.alt.when[1] ? CFG.alt : CFG; }

let ready = 0, enabled = 0, layout = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
const cur = Object.assign({}, CFG.cur);
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let holdSave = 0, holdClear = 0;

// ---------- messages ----------
function init() { ready = 1; update(); uiState(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawLower(); drawScenes(); break;
		case "param": cur[a[0]] = a[1]; drawTop(); drawFader(); drawScenes(); if (layout === 0) drawLower(); break;
		case "snaps": loadSnaps(a); break;
		case "ui":
			if (a[0] === "snap") snapPad(a[1] | 0);
			else if (a[0] === "save") { holdSave = a[1] ? 1 : 0; if (holdSave) holdClear = 0; drawScenes(); uiState(); }
			else if (a[0] === "clear") { holdClear = a[1] ? 1 : 0; if (holdClear) holdSave = 0; drawScenes(); uiState(); }
			break;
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
	if (!surface) { post(CFG.name + ": no Launchpad found in Live's control surfaces\n"); return; }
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

// ---------- value helpers ----------
function toNorm(s, v) {   // s = {key, min, max, exp}
	if (s.exp) return Math.log(Math.max(v, s.min) / s.min) / Math.log(s.max / s.min);
	return (v - s.min) / (s.max - s.min);
}
function fromNorm(s, u) {
	u = Math.max(0, Math.min(1, u));
	return s.exp ? s.min * Math.pow(s.max / s.min, u) : s.min + (s.max - s.min) * u;
}

// ---------- input ----------
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], x = a[2], y = a[3];
	if (y === 0) { topPad(x, vel); return; }
	if (y < 3) { if (vel > 0) { const i = (y - 1) * 8 + x; outlet(0, face().fader.key, fromNorm(face().fader, i / 15)); } return; }
	if (y === 3 && CFG.row4) { topPad(x, vel, CFG.row4); return; }
	if (vel <= 0) return;
	if (layout === 0) {
		outlet(0, face().xy.x.key, fromNorm(face().xy.x, x / 7));
		outlet(0, face().xy.y.key, fromNorm(face().xy.y, (7 - y) / YN));
	} else snapPad((y - Y0) * 8 + x);
}
function topPad(x, vel, row) {
	const t = (row || CFG.top)[x];
	if (!t) return;
	if (t.type === "set") { if (vel > 0) outlet(0, t.key, t.val); }
	else if (t.type === "cycle") { if (vel > 0) outlet(0, t.key, ((cur[t.key] || 0) + 1) % t.n); }
	else if (t.type === "press") { if (vel > 0) outlet(0, t.key, 1); }
	else if (t.type === "toggle") { if (vel > 0) outlet(0, t.key, cur[t.key] ? 0 : 1); }
	else if (t.type === "hold") {    // Freeze: latch or momentary, from the key named in t.mode
		const momentary = cur[t.mode] ? 1 : 0;
		if (momentary) outlet(0, t.key, vel > 0 ? 1 : 0);
		else if (vel > 0) outlet(0, t.key, cur[t.key] ? 0 : 1);
	}
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(2, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	if (CFG.scene[i]) { if (vel > 0) outlet(0, CFG.scene[i].key, cur[CFG.scene[i].key] ? 0 : 1); return; }
	if (layout === 1 && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (layout === 1 && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes(); uiState();
}

// ---------- snapshots ----------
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
	drawLower(); uiState();
}
function store() {
	const flat = [];
	snaps.forEach(s => { for (let j = 0; j < KEYS.length; j++) flat.push(s ? s[j] : EMPTY); });
	outlet(1, ["set"].concat(flat));
}
function loadSnaps(a) {
	snaps = new Array(NSLOT).fill(null);
	if (a.length === NSLOT * CFG.oldKeys) {   // saved with v1: the new values are added
		const b = [];
		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * CFG.oldKeys, (i + 1) * CFG.oldKeys).concat(CFG.newInit));
		a = b;
	}
	for (let i = 0; i < NSLOT; i++) {
		const s = a.slice(i * KEYS.length, (i + 1) * KEYS.length);
		if (s.length === KEYS.length && s[0] !== EMPTY) snaps[i] = s;
	}
	drawLower(); uiState();
}
// on-screen pads: state <cur> <save> <clear> <filled 0/1 x NSLOT>
function uiState() {
	outlet(3, ["state", curSnap, holdSave, holdClear].concat(snaps.map(s => (s ? 1 : 0))));
}

// ---------- LEDs ----------
function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function drawTop() {
	if (!mat) return;
	drawPads(CFG.top, 0);
	if (CFG.row4) drawPads(CFG.row4, 3);
}
function drawPads(row, y) {
	for (let x = 0; x < 8; x++) {
		const t = row[x];
		let c = C.off;
		if (t && t.type === "cycle") c = C[t.colors[cur[t.key] || 0]];
		else if (t) {
			const on = t.type === "set" ? Math.abs((cur[t.key] || 0) - t.val) < 1e-6 : !!cur[t.key];
			const col = t.color || "purple";
			c = on ? (col === "red" ? C.red : C.white) : (col === "red" ? C.darkRed : C[col + "Dim"] || C.purpleDim);
		}
		led(x, y, c);
	}
}
function drawFader() {
	if (!mat) return;
	const n = Math.round(toNorm(face().fader, cur[face().fader.key] || 0) * 15);
	for (let i = 0; i < 16; i++) led(i % 8, 1 + Math.floor(i / 8), i <= n ? C.teal : C.tealDim);
}
function drawLower() {
	if (!mat) return;
	const px = Math.round(toNorm(face().xy.x, cur[face().xy.x.key] ?? face().xy.x.min) * 7);
	const py = 7 - Math.round(toNorm(face().xy.y, cur[face().xy.y.key] ?? face().xy.y.min) * YN);
	for (let y = Y0; y < 8; y++) for (let x = 0; x < 8; x++) {
		let c;
		if (layout === 0) c = (x === px && y === py) ? C.amber : (x === px || y === py) ? C.purpleDim : C.dim;
		else {
			const i = (y - Y0) * 8 + x;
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
		if (CFG.scene[i]) c = cur[CFG.scene[i].key] ? C.white : C[CFG.scene[i].color + "Dim"];
		if (layout === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (layout === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawTop(); drawFader(); drawLower(); drawScenes(); }
