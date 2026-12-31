// cy_launchpad.js - cex_midi_Cycles (generated from other/templates/launchpad.js: edit the template)
// Launchpad Mini MK3 through the Live API: the device borrows the controls of Live's Launchpad_Mini_MK3 script with
// grab_control and gives them back when "Launchpad" is off or the device is deleted. What pads and lights mean is in cy_engine.js.
// Inlet 0: init | enable 0/1 | layout 0/1 | leds <64 colours> | side <8 colours>
// Outlets: 0 pad x y velocity, side i velocity (to the engine) | 1 layout n (to the UI tab)

autowatch = 1;
inlets = 1;
outlets = 2;

let ready = 0, enabled = 0, lay = 0, mat = null, scn = null, matId = 0, scnId = 0, surface = null;
let leds = new Array(64).fill(0), right = new Array(8).fill(0);

function init() { ready = 1; update(); }
function enable(v) { enabled = v ? 1 : 0; update(); }
function layout(v) { lay = v ? 1 : 0; }
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "leds") { a.forEach((c, i) => { if (c !== leds[i]) led(i, c); }); leds = a; }
	else if (messagename === "side") { a.forEach((c, i) => { if (c !== right[i]) sceneLed(i, c); }); right = a; }
}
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
	if (!surface) { post("cex_midi_Cycles: no Launchpad found in Live's control surfaces\n"); return; }
	matId = idOf(surface.call("get_control", "Clip_Launch_Matrix"));
	scnId = idOf(surface.call("get_control", "Scene_Launch_Buttons"));
	surface.call("grab_control", "id", matId);
	if (scnId) surface.call("grab_control", "id", scnId);
	mat = new LiveAPI(onPad, "id " + matId); mat.property = "value";
	if (scnId) { scn = new LiveAPI(onScene, "id " + scnId); scn.property = "value"; }
	draw();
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
function onPad(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	outlet(0, "pad", a[2], a[3], a[1]);
}
function onScene(args) {
	const a = [].concat(args);
	if (a[0] !== "value" || a.length < 4) return;
	const i = Math.max(a[2], a[3]);
	if (i === 0) { if (a[1] > 0) outlet(1, lay ? 0 : 1); return; }        // the UI tab sends "layout" back
	outlet(0, "side", i, a[1]);
}
function led(i, c) { if (mat) mat.call("send_value", i % 8, i >> 3, c); }
function sceneLed(i, c) { if (scn) scn.call("send_value", i, 0, c); }
function draw() { leds.forEach((c, i) => led(i, c)); right.forEach((c, i) => sceneLed(i, c)); }
