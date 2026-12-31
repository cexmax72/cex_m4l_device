// cy_layout.js - cex_midi_Cycles (generated from other/templates/layout.js: edit the template)
// Shows the controls of the selected ring and of its role; the others are the same kind of dials, hidden.
// LAYOUT: name -> [ring or -1, place in layout A: rect, null or { role: rect }, place in layout B: rect or null]
// Inlet 0: layout 0/1 | sel <ring> | roles <4 roles>

autowatch = 1;
inlets = 1;
outlets = 0;

const LAYOUT = __LAYOUT__;
const PATCHER = this.patcher, now = {};
let lay = 0, ring = 0, kinds = __ROLES__;

function apply() {
	for (const name in LAYOUT) {
		const [i, a, b] = LAYOUT[name];
		let r = lay ? b : a;
		if (r && !Array.isArray(r)) r = r[kinds[i < 0 ? ring : i]] || null;
		if (i >= 0 && i !== ring) r = null;
		const k = r ? r.join() : "";
		if (now[name] === k) continue;
		const o = PATCHER.getnamed(name);
		if (!o) continue;
		now[name] = k;
		if (r) o.setboxattr("presentation_rect", r);
		o.setboxattr("hidden", r ? 0 : 1);
	}
}
function layout(v) { lay = v ? 1 : 0; apply(); }
function sel(v) { ring = v; apply(); }
function roles(...v) { kinds = v; apply(); }
function anything() { }
function loadbang() { apply(); }
