// __P___material.js - __DEVICE__ (generated from cex_instr_ModalVoice/other/templates/material.js: edit the template)
// Material of the Modal resonator (object [v8]): sends its table of modes to the external and shows it in the panel.
// The external reads Inharm on its __GEO__ input (0.5 = the ratios of the table), so with a material the
// __GEO__ dial is grey and this script sends Inharm in its place; with Off, or with another model, the dial counts.
//
// Inlet 0: material n | inharm -1..1 | buzz v | geo v (the __GEO__ dial) | model n | synth 0/1 | padx 0..1 (XY pad) | init
// Outlets: 0 value of __GEO__ for the external | 1 modes <ratio level length ...>, buzz v (to the external)
//          2 modes <ratio level ...>, dim 0/1 (picture) | 3 panel and hints (act, buzzact, desc, geoact, ...)
//          4 inharm v, geo v (back to the dials), bank n (Resonator: 0 = Material panel, 1 = Comb)

autowatch = 1;
inlets = 1;
outlets = 5;

// [ratio to the note, level, length]
const MATERIALS = [
__TABLE__
];

let mat = 0, inh = 0, buzz = 0.5, geo = 0.4, model = 0, synth = 0, ready = 0, sent = -1, panel = -1;

function modal() { return model === 0 && !synth; }
function on() { return modal() && mat > 0; }
function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

function sendGeo() {
	const v = on() ? (inh + 1) / 2 : geo;
	outlet(0, v);
	outlet(3, "setx", v);
}
function sendBuzz() { outlet(1, "buzz", on() && MATERIALS[mat].buzz ? buzz : 0); }
function picture() {
	const m = MATERIALS[mat].modes, top = m.reduce((a, x) => Math.max(a, x[1]), 1e-9), e = 1 + 0.15 * inh, p = ["modes"];
	m.forEach(x => p.push(Math.pow(x[0], e), x[1] / top));
	outlet(2, p);
	outlet(2, "dim", modal() ? 0 : 1);
}
function show() {
	const m = MATERIALS[mat], k = on();
	outlet(3, "act", modal() ? 1 : 0);
	outlet(3, "buzzact", k && m.buzz ? 1 : 0);
	outlet(3, "geoact", k ? 0 : 1);
	outlet(3, "desc", "set", modal() ? m.hint : "with the Modal model");
	outlet(3, "matname", k ? m.name : "-");
	if (model === 0) {
		outlet(3, "h1", "set", k ? "Material:" : "Geometry:");
		outlet(3, "h2", "set", k ? m.name : "plate to bell");
	}
	outlet(3, "title", "set", (k ? "Inharm" : "Geometry") + " × Brightness");
	outlet(3, "xy", "axis", k ? "Inharm" : "Geometry", k ? m.name : "");
	picture();
}
function send() {
	if (!ready) return;
	const n = on() ? mat : 0;
	if (n !== sent) {
		sent = n;
		outlet(1, ["modes"].concat([].concat.apply([], MATERIALS[n].modes)));
	}
	sendBuzz(); sendGeo(); show();
	const b = model === 6 ? 1 : 0;
	if (b !== panel) { panel = b; outlet(4, "bank", b); }
}
function init() { ready = 1; sent = panel = -1; send(); }
function anything() {
	const v = Number(arrayfromargs(arguments)[0]);
	switch (messagename) {
		case "material": mat = clamp(Math.round(v), 0, MATERIALS.length - 1); send(); break;
		case "inharm": inh = clamp(v, -1, 1); if (on()) sendGeo(); picture(); break;
		case "buzz": buzz = v; sendBuzz(); break;
		case "geo": geo = v; if (!on()) sendGeo(); break;
		case "model": if (Math.round(v) > 6) break; model = Math.round(v); send(); break;     // 7 and 8: the empty cells of the tab
		case "synth": synth = v ? 1 : 0; send(); break;
		case "padx": if (on()) outlet(4, "inharm", v * 2 - 1); else outlet(4, "geo", v); break;
	}
}
