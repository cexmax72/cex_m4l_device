// sh_launchpad.js - cex_audio_Shatter: Launchpad Mini MK3 through the Live API (object [v8]).
// The controls of Live's Launchpad_Mini_MK3 script are borrowed with grab_control, as in the other devices.
// Rows from the top: 1-5 the grid, 5 lanes and 8 steps per page | 6 and the first two pads of 7: Punch (while held) | 8 scenes 1-8
// Page Scenes: rows 1-2 the 16 scenes
// Right column: 1 layout A/B | 2 steps 1-8 / 9-16 | 3 lanes (three pages) | 4 page Scenes | 5 Pattern | 6 Rand | 7 Mutate | 8 Clear
// Outlets: 0 engine | 1 controls (name value)

autowatch = 1;
inlets = 1;
outlets = 2;

const NL = 11, ST = 16, OFF = 0, DIM = 1, WHITE = 3, AMBER = 9, DAMBER = 11, CYAN = 37, DCYAN = 39, PUR = 49, DPUR = 51, GREEN = 21, RED = 5, DRED = 7, BLUE = 45, DBLUE = 47;
const ONC = l => l < 5 ? AMBER : l < 7 ? CYAN : l < 10 ? PUR : WHITE, DIMC = l => l < 5 ? DAMBER : l < 7 ? DCYAN : l < 10 ? DPUR : 2;
const NAMES = ["Retrig", "Shuffle", "Stretch", "Reverse", "Tape", "Gate", "Delay", "Drive", "Crush", "Ring"], FIRST = [0, 5, 6];
let ready = 0, enabled = 0, sp = 0, lp = 0, scenes = 0, sc = 0, steps = 16, pat = 1, layoutNow = 0, bs = null;
let G = new Array(NL * ST).fill(0), full = new Array(16).fill(0);
const pun = new Array(10).fill(0);
let mat = null, scn = null, matId = 0, scnId = 0, surface = null, leds = {};

function bufs(a) { bs = new Buffer(a); }
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "grid": G = a; break;
		case "full": full = a; break;
		case "scene": sc = a[0]; break;
		case "steps": steps = a[0]; if (steps <= 8) sp = 0; break;
		case "pat": pat = a[0]; break;
		case "layout": layoutNow = a[0]; break;
		case "punch": pun[a[0]] = a[1]; break;
		default: return;
	}
	draw();
}
function update() { if (ready) { if (enabled && !mat) grab(); else if (!enabled && mat) release(); } }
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
	if (!surface) { post("cex_audio_Shatter: no Launchpad found in Live's control surfaces\n"); return; }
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
	pun.forEach((v, k) => { if (v) outlet(1, "Punch", NAMES[k], 0); });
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
	if (a[0] !== "value" || a.length < 4) return;
	const on = a[1] > 0, x = a[2], y = a[3], k = (y - 5) * 8 + x;
	if ((y === 5 || y === 6) && k < 10) { outlet(1, "Punch", NAMES[k], on ? 1 : 0); return; }
	if (!on) return;
	if (y === 7) outlet(0, "pick", x);
	else if (scenes) { if (y < 2) outlet(0, "pick", y * 8 + x); }
	else if (y < 5) outlet(0, "toggle", FIRST[lp] + y, sp * 8 + x);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4 || !(a[1] > 0)) return;
	const i = Math.max(a[2], a[3]);
	if (i === 0) outlet(1, "UI", layoutNow ? 0 : 1);
	else if (i === 1) sp = sp || steps <= 8 ? 0 : 1;
	else if (i === 2) lp = (lp + 1) % 3;
	else if (i === 3) scenes = scenes ? 0 : 1;
	else if (i === 4) outlet(1, "Pattern", pat ? 0 : 1);
	else outlet(0, ["rand", "mutate", "wipe"][i - 5]);
	draw();
}
// only the pads that change are sent
function led(x, y, c) { const k = x + "," + y; if (leds[k] !== c) { leds[k] = c; mat.call("send_value", x, y, c); } }
function sled(i, c) { if (scn && leds["s" + i] !== c) { leds["s" + i] = c; scn.call("send_value", i, 0, c); } }
function draw() {
	if (!mat) return;
	const now = bs ? Number([].concat(bs.peek(1, 0, 1))[0]) : -1;
	for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
		const l = FIRST[lp] + y, i = sp * 8 + x, s = y * 8 + x;
		if (scenes) led(x, y, y > 1 ? OFF : s === sc ? WHITE : full[s] ? BLUE : DBLUE);
		else led(x, y, i >= steps ? OFF : G[l * ST + i] ? (i === now ? WHITE : ONC(l)) : i === now ? 2 : i % 4 ? OFF : DIM);
	}
	for (let k = 0; k < 16; k++) led(k % 8, 5 + (k >> 3), k > 9 ? OFF : pun[k] ? WHITE : DIMC(k));
	for (let x = 0; x < 8; x++) led(x, 7, x === sc ? WHITE : full[x] ? BLUE : DBLUE);
	sled(0, layoutNow ? AMBER : BLUE); sled(1, steps > 8 ? (sp ? AMBER : BLUE) : OFF); sled(2, [AMBER, CYAN, PUR][lp]);
	sled(3, scenes ? AMBER : BLUE); sled(4, pat ? GREEN : DRED); sled(5, GREEN); sled(6, BLUE); sled(7, RED);
}
