// tl_launchpad.js - cex_instr_Trainlet (generated from kit/templates/launchpad.js: edit the template)
// Launchpad Mini MK3 through the Live API: the device borrows the controls of Live's Launchpad_Mini_MK3 script
// with grab_control and gives them back when "Launchpad" is off or the device is deleted.
//   row 1      the choices of CFG.top (one pad each)
//   rows 2-3   two faders, others in layout B        rows 2-4, three faders, in the audio effects
//   the rest   keys (keyboard in the scale of the set), or grid (drawn by the script of the device); or the snapshots
//   With a grid, page 1 is the grid on all the 64 pads and page 2 the choices, the faders and the snapshots.
// Right column: 1 layout, 2 CFG.side[0], 3-4 octave (keyboard) or CFG.side[1], [2], 5 CFG.side[3], 6 page, 7 Clear, 8 Save
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list> | leds <64 colours>
// Outlets: 0 controls (key v) | 1 storage for [pattr] (set <list>) | 2 layout n | 3 note p v | 4 pad x y velocity

autowatch = 1;
inlets = 1;
outlets = 5;

const CFG = {"kind":"keys","name":"cex_instr_Trainlet","keys":["Shape","Sync","Rate","Div","Duration","Jitter","Harmonics","Low","Chroma","E_Chroma","Scatter","Link","Link_Pan","Width","E_Decay","E_Rate","Attack","Decay","Sustain","Release","Voices","Coarse","Fine","Glide"],"init":{"Shape":0,"Sync":0,"Rate":14,"Div":3,"Duration":80,"Jitter":0.3,"Harmonics":16,"Low":1,"Chroma":0.85,"E_Chroma":0.1,"Scatter":0.3,"Link":0,"Link_Pan":0.5,"Width":0.6,"E_Decay":700,"E_Rate":0,"Attack":5,"Decay":900,"Sustain":0.8,"Release":700,"Voices":5,"Coarse":0,"Fine":0,"Glide":0,"Level":-6},"range":{"Shape":[0,2,1,1],"Sync":[0,1,1,1],"Rate":[0.1,200,4,0],"Div":[0,9,1,1],"Duration":[4,2000,3,0],"Jitter":[0,1,1,0],"Harmonics":[1,64,2,1],"Low":[1,16,1,1],"Chroma":[0,1.5,1,0],"E_Chroma":[-1,1,1,0],"Scatter":[0,1,1,0],"Link":[-1,1,1,0],"Link_Pan":[0,1,1,0],"Width":[0,1,1,0],"E_Decay":[10,20000,3,0],"E_Rate":[-1,1,1,0],"Attack":[1,10000,4,0],"Decay":[5,20000,3,0],"Sustain":[0,1,1,0],"Release":[5,20000,3,0],"Voices":[0,5,1,1],"Coarse":[-24,24,1,1],"Fine":[-100,100,1,1],"Glide":[0,4000,3,0],"Level":[-60,6,1,0]},"top":{"key":"Shape","n":3},"fad":[["Harmonics","Chroma"],["Rate","Scatter"]],"side":[{"toggle":"Sync"},null,null,{"press":"scatter"}]};          // kind keys/fx/grid, name, keys, init, range, top {key, n}, fad [[A], [B]], side [4 x {toggle | press, color}]
const KIND = CFG.kind, KEYS = CFG.keys, NF = CFG.fad[0].length, FROM = 1 + NF, NSLOT = (8 - FROM) * 8, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11, purple: 49, purpleDim: 51, teal: 33, tealDim: 35,
	green: 21, blue: 45, blueDim: 47, snap: 37, octave: 23 };

let page = 0, ready = 0, enabled = 0, layout = 0, octave = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let root = 0, scale = [0, 2, 4, 5, 7, 9, 11], liveSet = null, obsRoot = null, obsScale = null;
const cur = CFG.init;
let snaps = new Array(NSLOT).fill(null), curSnap = -1, holdSave = 0, holdClear = 0, leds = new Array(64).fill(0);
const held = {};              // pad "x,y" -> note (lit while held)

function init() { ready = 1; if (KIND === "keys") watchScale(); update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawAll(); break;
		case "param": cur[a[0]] = a[1]; drawTop(); drawScenes(); break;
		case "snaps": loadSnaps(a); break;
		case "leds": leds = a; if (isGrid()) drawLower(); break;
	}
}
function isGrid() { return KIND === "grid" && page === 0; }
function snapsOn() { return KIND === "fx" || page === 1; }

// ---------- grab / release ----------
function update() { if (!ready) return; if (enabled && !mat) grab(); else if (!enabled && mat) release(); }
function findSurface() {
	for (let i = 0; i < 8; i++) {
		const s = new LiveAPI("control_surfaces " + i);
		if (!s || s.id == 0) continue;
		if ([].concat(s.call("get_control_names") || []).join(" ").indexOf("Clip_Launch_Matrix") >= 0) return s;
	}
	return null;
}
function idOf(res) { const a = [].concat(res || []), k = a.indexOf("id"); return k >= 0 ? a[k + 1] : a[0]; }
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

// ---------- key and scale of the set ----------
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
function noteAt(x, y) {
	const d = x + 3 * (7 - y), n = scale.length;
	return 36 + root + 12 * octave + 12 * Math.floor(d / n) + scale[d % n];
}

// ---------- input ----------
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], x = a[2], y = a[3], k = x + "," + y;
	if (vel <= 0 && held[k] !== undefined) { delete held[k]; drawLower(); return; }
	if (isGrid()) { outlet(4, "pad", x, y, vel); return; }
	if (y === 0) { if (vel > 0 && CFG.top && x < CFG.top.n) outlet(0, CFG.top.key, x); return; }
	if (y < FROM) {
		if (vel > 0) { const f = CFG.fad[layout][y - 1], q = CFG.range[f], v = q[0] + (q[1] - q[0]) * Math.pow(x / 7, q[2]); outlet(0, f, q[3] ? Math.round(v) : v); }
		return;
	}
	if (vel <= 0) return;
	if (snapsOn()) snapPad((y - FROM) * 8 + x);
	else {
		const p = noteAt(x, y);
		if (p < 0 || p > 127) return;
		held[k] = p; outlet(3, "note", p, Math.max(1, Math.round(vel))); drawLower();
	}
}
function sideAt(i) { return i === 1 ? CFG.side[0] : i === 2 ? (KIND === "keys" ? null : CFG.side[1]) : i === 3 ? (KIND === "keys" ? null : CFG.side[2]) : i === 4 ? CFG.side[3] : null; }
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]), s = sideAt(i);
	if (i === 0) { if (vel > 0) outlet(2, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	if (s) { if (vel > 0) { if (s.toggle) outlet(0, s.toggle, cur[s.toggle] ? 0 : 1); else outlet(0, "do", s.press); } return; }
	if (KIND === "keys" && (i === 2 || i === 3)) { if (vel > 0 && !snapsOn()) { octave = Math.max(-3, Math.min(3, octave + (i === 2 ? 1 : -1))); drawLower(); } return; }
	if (i === 5 && KIND !== "fx") { if (vel > 0) { page = page ? 0 : 1; holdSave = holdClear = 0; drawAll(); } return; }
	if (snapsOn() && i === 7) holdSave = vel > 0 ? 1 : 0;
	if (snapsOn() && i === 6) holdClear = vel > 0 ? 1 : 0;
	drawScenes();
}

// ---------- snapshots ----------
function snapPad(i) {
	if (holdSave) { snaps[i] = KEYS.map(k => (cur[k] === undefined ? 0 : cur[k])); curSnap = i; store(); }
	else if (holdClear) { snaps[i] = null; if (curSnap === i) curSnap = -1; store(); }
	else if (snaps[i]) { curSnap = i; KEYS.forEach((k, j) => outlet(0, k, snaps[i][j])); }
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

// ---------- lights ----------
function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function drawTop() {
	if (!mat || isGrid()) return;
	for (let x = 0; x < 8; x++) led(x, 0, !CFG.top || x >= CFG.top.n ? C.off : x === cur[CFG.top.key] ? C.amber : C.tealDim);
	CFG.fad[layout].forEach((k, j) => {
		const q = CFG.range[k], n = Math.round(7 * Math.pow(Math.max(0, Math.min(1, (cur[k] - q[0]) / (q[1] - q[0]))), 1 / q[2]));
		for (let x = 0; x < 8; x++) led(x, 1 + j, x === n ? C.white : x < n ? (layout ? C.teal : C.purple) : (layout ? C.tealDim : C.purpleDim));
	});
}
function drawLower() {
	if (!mat) return;
	if (isGrid()) { for (let i = 0; i < 64; i++) led(i % 8, i >> 3, leds[i] || 0); return; }
	const down = {};
	for (const k in held) down[held[k]] = 1;
	for (let y = FROM; y < 8; y++) for (let x = 0; x < 8; x++) {
		let c;
		if (snapsOn()) { const i = (y - FROM) * 8 + x; c = i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim; }
		else { const p = noteAt(x, y); c = p < 0 || p > 127 ? C.off : down[p] ? C.green : ((p - root) % 12 + 12) % 12 === 0 ? C.blue : C.dim; }
		led(x, y, c);
	}
}
function drawScenes() {
	if (!scn) return;
	for (let i = 0; i < 8; i++) {
		const s = sideAt(i);
		let c = C.off;
		if (i === 0) c = layout ? C.amber : C.blue;
		else if (s) c = s.toggle ? (cur[s.toggle] ? C.white : C.dim) : C.purpleDim;
		else if (KIND === "keys" && (i === 2 || i === 3) && !snapsOn()) c = C.octave;
		else if (i === 5 && KIND !== "fx") c = page ? C.amber : C.purpleDim;
		else if (snapsOn() && i === 6) c = holdClear ? C.orange : C.darkOrange;
		else if (snapsOn() && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawTop(); drawLower(); drawScenes(); }
