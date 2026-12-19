// od_launchpad.js - cex_instr_OrbitDrum: Launchpad Mini MK3 through the Live API (object [v8]).
// The controls of Live's Launchpad_Mini_MK3 script are borrowed with grab_control, as in the other devices.
// Rows from the top: 1 tracks | 2-5 steps (32 per page) | 6-7 patterns 1-16 | 8 mutes
// Row 8 plays the tracks instead when the pads are in Play (with Rec they are recorded)
// Right column: 1 layout A/B/C | 2 page 1-32 / 33-64 | 3 Fill (while held) | 4 Meter/Divide | 5 pads Mute/Play | 6 Rec | 7 Clear | 8 Random
// Outlets: 0 engine (toggle, setmute, clear, random) | 1 controls (name value)

autowatch = 1;
inlets = 1;
outlets = 2;

const NT = 8, NS = 64, NF = 8;
const TRK = [33, 9, 49, 11, 45, 21, 57, 13], OFF = 0, DIM = 1, WHITE = 3, AMBER = 9, DRED = 7, GREEN = 21, BLUE = 45, DBLUE = 47;
let ready = 0, enabled = 0, page = 0, sel = 0, pat = 0, fil = 0, layoutNow = 0, divide = 0, play = 0, rec = 0;
const flash = new Array(8).fill(0);
let mat = null, scn = null, matId = 0, scnId = 0, surface = null, bd = null, bp = null, bs = null, leds = {};

function bufs(a, b, c) { bd = new Buffer(a); bp = new Buffer(b); bs = new Buffer(c); }
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const v = arguments[0];
	switch (messagename) {
		case "sel": if (v !== sel) page = 0; sel = v; break;
		case "pat": pat = v; break;
		case "fill": fil = v; break;
		case "layout": layoutNow = v; break;
		case "mode": divide = v; break;
		case "pads": play = v; break;
		case "rec": rec = v; break;
	}
	draw();
}
function update() {
	if (!ready) return;
	if (enabled && !mat) grab(); else if (!enabled && mat) release();
}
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
	if (!surface) { post("cex_instr_OrbitDrum: no Launchpad found in Live's control surfaces\n"); return; }
	matId = idOf(surface.call("get_control", "Clip_Launch_Matrix"));
	scnId = idOf(surface.call("get_control", "Scene_Launch_Buttons"));
	surface.call("grab_control", "id", matId);
	if (scnId) surface.call("grab_control", "id", scnId);
	mat = new LiveAPI(onPad, "id " + matId); mat.property = "value";
	if (scnId) { scn = new LiveAPI(onScene, "id " + scnId); scn.property = "value"; }
	leds = {};
	draw();
	timer.repeat();
}
function release() {
	timer.cancel();
	if (surface) {
		if (mat) surface.call("release_control", "id", matId);
		if (scn) surface.call("release_control", "id", scnId);
	}
	if (mat) mat.property = "";
	if (scn) scn.property = "";
	mat = scn = null;
}
function notifydeleted() { release(); }
const timer = new Task(() => draw());
timer.interval = 50;

function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4 || !(a[1] > 0)) return;
	const x = a[2], y = a[3];
	if (y === 0) outlet(1, "Track", x);
	else if (y < 5) { const i = page * 32 + (y - 1) * 8 + x; if (i < steps()) outlet(0, "toggle", sel, i); }
	else if (y < 7) outlet(1, "Pattern", (y - 5) * 8 + x);
	else if (play) { flash[x] = 3; outlet(0, "note", 36 + x, 100); }
	else outlet(0, "setmute", x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const on = a[1] > 0, i = Math.max(a[2], a[3]);
	if (i === 2) { outlet(1, "Fill", on ? 1 : 0); return; }
	if (!on) return;
	if (i === 0) outlet(1, "UI", (layoutNow + 1) % 3);
	else if (i === 1) { page = page ? 0 : (steps() > 32 ? 1 : 0); draw(); }
	else if (i === 3) outlet(1, "Mode", divide ? 0 : 1);
	else if (i === 4) outlet(1, "Pads", play ? 0 : 1);
	else if (i === 5) outlet(1, "Rec", rec ? 0 : 1);
	else if (i === 6) outlet(0, "clear");
	else if (i === 7) outlet(0, "random");
}
function steps() { return bp ? Math.max(1, Number(bp.peek(1, (pat * NT + sel) * 8, 1)) || 1) : 16; }
// only the pads that change are sent
function led(x, y, c) { const k = x + "," + y; if (leds[k] !== c) { leds[k] = c; mat.call("send_value", x, y, c); } }
function sled(i, c) { if (scn && leds["s" + i] !== c) { leds["s" + i] = c; scn.call("send_value", i, 0, c); } }
function draw() {
	if (!mat || !bd) return;
	const n = steps(), st = [].concat(bs.peek(1, 0, 10)), mute = [].concat(bp.peek(1, 1024, NT)), now = st[9] > 0.5 && st[8] === pat ? st[sel] : -1;
	if (page && n <= 32) page = 0;
	const d = [].concat(bd.peek(1, ((pat * 2 + fil) * NT + sel) * NS * NF + page * 32 * NF, 32 * NF));
	for (let x = 0; x < 8; x++) {
		led(x, 0, x === sel ? WHITE : TRK[x]);
		led(x, 7, play ? (flash[x] > 0 ? WHITE : TRK[x]) : mute[x] ? DRED : GREEN);
		if (flash[x] > 0) flash[x]--;
	}
	for (let j = 0; j < 32; j++) {
		const i = page * 32 + j;
		led(j % 8, 1 + (j >> 3), i >= n ? OFF : i === now ? WHITE : d[j * NF] > 0.5 ? TRK[sel] : DIM);
	}
	for (let p = 0; p < 16; p++) led(p % 8, 5 + (p >> 3), p === pat ? AMBER : DBLUE);
	sled(0, layoutNow ? AMBER : BLUE); sled(1, n > 32 ? (page ? AMBER : BLUE) : OFF); sled(2, fil ? AMBER : DIM);
	sled(3, divide ? AMBER : BLUE); sled(4, play ? AMBER : BLUE); sled(5, rec ? 5 : DRED); sled(6, DRED); sled(7, GREEN);
}
