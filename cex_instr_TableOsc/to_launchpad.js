// to_launchpad.js - cex_instr_TableOsc (from cex_instr_ModalVoice/mo_launchpad.js)
// Launchpad Mini MK3 through the Live API (object [v8]), like mv_launchpad.js of cex_instr_MacroVoice:
// the device borrows the controls of Live's Launchpad_Mini_MK3 script with grab_control and gives
// them back with release_control when the "Launchpad" switch is off or the device is deleted.
//
// Grid (rows from the top):
//   row 1      pads 1-4 CFG.top (wave presets or banks; CFG.top.mom = {x, key}: a momentary pad), pads 5-8 Voices 1-4
//              (CFG.top.width = pads used by CFG.top, default 4; above 4 there are no Voices pads;
//               CFG.top.toggle = {x, key}: an on/off pad for a stored parameter)
//   rows 2-4   horizontal faders (8 steps) for CFG.faders
//   rows 5-8   keyboard in the key and scale of the Live set (rows a fourth apart)
//              or, with pad 6 of the right column, 32 snapshots (tap = recall; hold Save + tap = store; hold Clear + tap = erase)
// Right column (top to bottom): 1 layout A/B, 3 octave up, 4 octave down (keyboard), 2 and 5 the toggles of CFG.scene, 6 keyboard/snapshots, 7 Clear, 8 Save (snapshots)
//
// Inlet 0: init | enable 0/1 | layout 0/1 | param key v | snaps <list>
// Outlets: 0 controls and recall (key v, routed to the objects) | 1 storage for [pattr] (set <list>)
//          2 layout n (to the UI tab) | 3 notes for the voice allocator (note p v, v = 0 note off)

autowatch = 1;
inlets = 1;
outlets = 4;

// <CONFIG> (written by other/genera_device.js)
const CFG = {"name":"cex_instr_TableOsc","keys":["Bank","Position","Fade","Wave","Sub","Env_Attack","Env_Decay","LFO_Rate","Env_Pos","LFO_Pos","Attack","Decay","Sustain","Release","Fine","Transp","Glide","Bend","Velo","Voices","Level","Unison","Detune","Width","Offset","Warp","Warp_Amount","Warp_Ratio","Env_Warp","LFO_Warp","Stretch","Smear"],"oldKeys":21,"newInit":[0,15,0.7,0.1,0,0,1,0,0,0,0],"top":{"key":"Bank","n":5,"width":5,"stored":true},"faders":[["Position",0,1],["Env Pos",-1,1],["LFO Pos",0,1]],"cur":{"Bank":0,"Position":0,"Env Pos":0,"LFO Pos":0,"Warp":0},"scene":{"1":{"key":"Unison","color":"teal","n":3},"4":{"page":[["Detune",0,50],["Width",0,1],["Offset",0,1]],"page2":[["Warp_Amount",0,1],["Stretch",-1,1],["Smear",0,1]],"color":"teal"}},"cycle":{"x":5,"key":"Warp","n":5}};
// </CONFIG>
const KEYS = CFG.keys;
const TOPW = CFG.top.width || 4;
const NSLOT = 32, EMPTY = -99999;
const C = { off: 0, dim: 1, white: 3, amber: 9, red: 5, darkRed: 7, orange: 9, darkOrange: 11,
	purple: 49, purpleDim: 51, teal: 33, tealDim: 35, green: 21, greenDim: 23, blue: 45, blueDim: 47,
	snap: 37, octave: 23 };
let FADERS = CFG.faders;     // [key, min, max]
let page = 0;                // 1, 2 = the other pages of faders (CFG.scene[n].page, page2)

let low = 0;                          // rows 5-8: 0 keyboard, 1 snapshots (in both layouts)
let ready = 0, enabled = 0, layout = 0, octave = 0;
let mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let root = 0, scale = [0, 2, 4, 5, 7, 9, 11];
let liveSet = null, obsRoot = null, obsScale = null;
const cur = Object.assign({ Voices: 4 }, CFG.cur);
let lastTop = -1;
let snaps = new Array(NSLOT).fill(null), curSnap = -1;
let momHeld = false, holdSave = 0, holdClear = 0;
const held = {};                      // pad "x,y" -> note played on the keyboard (lit while held)

// ---------- messages ----------
function init() { ready = 1; watchScale(); update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "layout": layout = a[0] ? 1 : 0; drawScenes(); break;
		case "param": cur[a[0]] = a[1]; if (a[0] === "Voices" || a[0] === CFG.top.key || a[0] === CFG.cycle.key || (CFG.top.toggle && a[0] === CFG.top.toggle.key) || FADERS.some(f => f[0] === a[0])) drawTop();
			if (Object.values(CFG.scene).some(t => t.key === a[0])) drawScenes();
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
	releaseKeys();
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
	if (y === 0) {
		const mo = CFG.top.mom;
		if (mo && x === mo.x) { momHeld = vel > 0; outlet(0, mo.key, momHeld ? 1 : 0); drawTop(); return; }
		if (vel > 0) topPad(x); return;
	}
	if (y < 4) { if (vel > 0) { const f = FADERS[y - 1]; outlet(0, f[0], f[1] + (f[2] - f[1]) * x / 7); } return; }
	if (low === 0 || (vel <= 0 && held[x + "," + y] !== undefined)) keyPad(x, y, vel);   // a key held while the snapshots open ends on its own release
	else if (vel > 0) snapPad((y - 4) * 8 + x);
}
function topPad(x) {
	const tg = CFG.top.toggle;
	if (tg && x === tg.x) { outlet(0, tg.key, cur[tg.key] ? 0 : 1); return; }
	if (x === CFG.cycle.x) { outlet(0, CFG.cycle.key, ((cur[CFG.cycle.key] || 0) + 1) % CFG.cycle.n); return; }
	const al = CFG.top.alt;
	if (al && x === al.x && Math.round(cur[CFG.top.key]) === x) { outlet(0, CFG.top.key, al.v); return; }
	if (x < TOPW) { if (x < CFG.top.n) { lastTop = x; outlet(0, CFG.top.key, x); drawTop(); } }
	else if (TOPW <= 4) outlet(0, "Voices", x - 3);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const vel = a[1], i = Math.max(a[2], a[3]);
	if (i === 0 && vel > 0) { outlet(2, layout ? 0 : 1); return; }     // the UI tab sends "layout" back
	const sc = CFG.scene[i];
	if (sc) {
		if (vel <= 0) return;
		if (sc.page) { page = (page + 1) % 3; FADERS = [CFG.faders, sc.page, sc.page2][page]; drawTop(); drawScenes(); }
		else outlet(0, sc.key, (Math.round(cur[sc.key] || 0) + 1) % (sc.n || 2));
		return;
	}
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
	return 48 + root + 12 * octave + 12 * Math.floor(d / n) + scale[d % n];
}
function keyPad(x, y, vel) {
	const k = x + "," + y;
	if (vel > 0) {
		const p = noteAt(x, y);
		if (p < 0 || p > 127) return;
		if (held[k] !== undefined) outlet(3, "note", held[k], 0);
		held[k] = p; outlet(3, "note", p, Math.max(1, Math.round(vel)));
	} else if (held[k] !== undefined) { outlet(3, "note", held[k], 0); delete held[k]; }
	drawLower();
}
function releaseKeys() {
	for (const k in held) { outlet(3, "note", held[k], 0); delete held[k]; }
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
	const n0 = a.length / NSLOT;
	if (n0 >= CFG.oldKeys && n0 < KEYS.length) {   // saved with v1 or v2: the new values are added
		const b = [];
		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * n0, (i + 1) * n0).concat(CFG.newInit.slice(n0 - CFG.oldKeys)));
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
	const m = CFG.top.stored ? Math.round(cur[CFG.top.key]) : lastTop, v = Math.round(cur.Voices);
	for (let x = 0; x < TOPW; x++) led(x, 0, x >= CFG.top.n ? C.off : x === m ? C.white : C.purpleDim);
	led(CFG.cycle.x, 0, [C.dim, C.teal, C.blue, C.purple, C.amber][Math.round(cur[CFG.cycle.key] || 0)]);
	if (CFG.top.alt && m === CFG.top.alt.v) led(CFG.top.alt.x, 0, C.amber);
	if (CFG.top.toggle) led(CFG.top.toggle.x, 0, cur[CFG.top.toggle.key] ? C.amber : C.dim);
	if (CFG.top.mom) led(CFG.top.mom.x, 0, momHeld ? C.red : C.darkRed);
	if (TOPW <= 4) for (let x = 4; x < 8; x++) led(x, 0, x - 3 === v ? C.teal : x - 3 < v ? C.tealDim : C.dim);
	FADERS.forEach((f, i) => {
		const u = ((cur[f[0]] || 0) - f[1]) / (f[2] - f[1]), n = Math.round(u * 7);
		for (let x = 0; x < 8; x++) led(x, i + 1, x <= n ? C.teal : C.tealDim);
	});
}
function drawLower() {
	if (!mat) return;
	const down = {};
	for (const k in held) down[held[k]] = 1;
	for (let y = 4; y < 8; y++) for (let x = 0; x < 8; x++) {
		let c;
		if (low === 0) {
			const p = noteAt(x, y);
			c = (p < 0 || p > 127) ? C.off : down[p] ? C.green : ((p - root) % 12 + 12) % 12 === 0 ? C.blue : C.dim;
		} else {
			const i = (y - 4) * 8 + x;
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
		if (CFG.scene[i]) c = CFG.scene[i].page && page === 2 ? C.amber : (CFG.scene[i].page ? page : cur[CFG.scene[i].key]) ? C.white : C[CFG.scene[i].color + "Dim"];
		if (i === 5) c = low ? C.amber : C.purpleDim;
		if (low === 0 && (i === 2 || i === 3)) c = C.octave;
		if (low === 1 && i === 6) c = holdClear ? C.orange : C.darkOrange;
		if (low === 1 && i === 7) c = holdSave ? C.red : C.darkRed;
		sceneLed(i, c);
	}
}
function drawAll() { drawTop(); drawLower(); drawScenes(); }
