// am_launchpad.js - cex_instr_amenbreak: Launchpad Mini MK3 through the Live API (object [v8]).
// The controls of Live's Launchpad_Mini_MK3 script are borrowed with grab_control, as in the other devices.
// Layout A: two rows of 8 steps for each drum (Crash, Ride, Snare, Kick) of the bar on screen: hit, ghost, off
// Layout B: rows from the top: patterns | kits (1-5) | beats 1-8 and 9-16 of the break, while held | the five sounds |
//           mutes Crash Ride Snare Kick | Chop 0-100 % | Roll 0-100 %
// Right column: 1 layout | 2 bar +1 | 3 Chop on/off | 4 New | 5 Fill (while held) | 6 next pattern | 7 Clear | 8 Save (what you hear, in the first empty pattern)
// Outlets: 0 engine | 1 controls (name value)

autowatch = 1;
inlets = 1;
outlets = 2;

const COL = [5, 1, 45, 9], LOW = [7, 1, 47, 11], SND = [9, 45, 47, 3, 5], MUTES = ["Crash", "Ride", "Snare", "Kick"];
const OFF = 0, DIM = 1, WHITE = 3, AMBER = 9, DRED = 7, GREEN = 21, BLUE = 45, DBLUE = 47, PURPLE = 49, DPURPLE = 51;
const V = { UI: 0, Bar: 0, Chop_On: 1, Fill: 0, Pattern: 0, Kit: 1, Chop: 0.35, Roll: 0.15, Mute_Crash: 0, Mute_Ride: 0, Mute_Snare: 0, Mute_Kick: 0 };
let ready = 0, enabled = 0, flash = [0, 0, 0, 0, 0], down = {};
let mat = null, scn = null, matId = 0, scnId = 0, surface = null, bp = null, bs = null, leds = {};

function bufs(a, b, c) { bp = new Buffer(b); bs = new Buffer(c); }
function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function param(name, v) { if (V[name] !== undefined) { V[name] = v; draw(); } }
function dirty() { draw(); }
function anything() {}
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
	if (!surface) { post("cex_instr_amenbreak: no Launchpad found in Live's control surfaces\n"); return; }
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
	if (a[0] !== "value" || a.length < 4) return;
	const on = a[1] > 0, x = a[2], y = a[3], k = x + "," + y;
	if (down[k] !== undefined && !on) { outlet(0, "slice", down[k], 0); delete down[k]; return; }   // also when the layout has changed
	if (!on) return;
	if (!V.UI) { outlet(0, "put", y >> 1, bar() * 16 + (y & 1) * 8 + x); return; }
	if (y === 0) outlet(1, "Pattern", x);
	else if (y === 1) { if (x < 5) outlet(1, "Kit", x); }
	else if (y < 4) { down[k] = (y - 2) * 8 + x; outlet(0, "slice", down[k], 1); }
	else if (y === 4) { if (x < 5) { flash[x] = 3; outlet(0, "hit", x, 0.95); } }
	else if (y === 5) { if (x < 4) outlet(1, "Mute_" + MUTES[x], V["Mute_" + MUTES[x]] ? 0 : 1); }
	else outlet(1, y === 6 ? "Chop" : "Roll", x / 7);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const on = a[1] > 0, i = Math.max(a[2], a[3]);
	if (i === 4) { outlet(1, "Fill", on ? 1 : 0); return; }
	if (!on) return;
	if (i === 0) outlet(1, "UI", V.UI ? 0 : 1);
	else if (i === 1) outlet(1, "Bar", (bar() + 1) % 4);
	else if (i === 2) outlet(1, "Chop_On", V.Chop_On ? 0 : 1);
	else if (i === 3) outlet(0, "renew");
	else if (i === 5) outlet(1, "Pattern", (V.Pattern + 1) % 8);
	else if (i === 6) outlet(0, "clear");
	else if (i === 7) outlet(0, "save");
}
function bar() { return V.Bar > 3 ? 0 : V.Bar; }
// only the pads that change are sent
function led(x, y, c) { const k = x + "," + y; if (leds[k] !== c) { leds[k] = c; mat.call("send_value", x, y, c); } }
function sled(i, c) { if (scn && leds["s" + i] !== c) { leds["s" + i] = c; scn.call("send_value", i, 0, c); } }
function draw() {
	if (!mat || !bp) return;
	const st = [].concat(bs.peek(1, 0, 6)), now = st[1] > 0.5 ? st[0] : -1;
	if (!V.UI) {
		const d = [].concat(bp.peek(1, 0, 256));
		for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) {
			const s = bar() * 16 + i, v = d[r * 64 + s];
			led(i & 7, r * 2 + (i >> 3), s === now ? (v ? WHITE : DBLUE) : v > 1 ? (r === 1 ? 2 : COL[r]) : v ? LOW[r] : OFF);
		}
	} else for (let x = 0; x < 8; x++) {
		led(x, 0, x === V.Pattern ? AMBER : DBLUE);
		led(x, 1, x > 4 ? OFF : x === V.Kit ? GREEN : 23);
		for (let k = 0; k < 2; k++) led(x, 2 + k, now >= 0 && now >> 2 === k * 8 + x ? WHITE : (x >> 2 & 1) ? 11 : AMBER);
		led(x, 4, x > 4 ? OFF : flash[x] > 0 ? WHITE : SND[x]);
		if (x < 5 && flash[x] > 0) flash[x]--;
		led(x, 5, x > 3 ? OFF : V["Mute_" + MUTES[x]] ? DRED : GREEN);
		led(x, 6, x / 7 <= V.Chop + 0.01 ? PURPLE : DPURPLE);
		led(x, 7, x / 7 <= V.Roll + 0.01 ? PURPLE : DPURPLE);
	}
	sled(0, V.UI ? AMBER : BLUE); sled(1, [BLUE, GREEN, AMBER, 5][bar()]); sled(2, V.Chop_On ? PURPLE : DIM); sled(3, GREEN);
	sled(4, V.Fill ? AMBER : DIM); sled(5, DBLUE); sled(6, DRED); sled(7, WHITE);
}
