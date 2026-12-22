// rs_material.js - cex_audio_Resonator (generated from cex_instr_ModalVoice/other/templates/material.js: edit the template)
// Material of the Modal resonator (object [v8]): sends its table of modes to the external and shows it in the panel.
// The external reads Inharm on its Structure input (0.5 = the ratios of the table), so with a material the
// Structure dial is grey and this script sends Inharm in its place; with Off, or with another model, the dial counts.
//
// Inlet 0: material n | inharm -1..1 | buzz v | geo v (the Structure dial) | model n | synth 0/1 | padx 0..1 (XY pad) | init
// Outlets: 0 value of Structure for the external | 1 modes <ratio level length ...>, buzz v (to the external)
//          2 modes <ratio level ...>, dim 0/1 (picture) | 3 panel and hints (act, buzzact, desc, geoact, ...)
//          4 inharm v, geo v (back to the dials), bank n (Resonator: 0 = Material panel, 1 = Comb)

autowatch = 1;
inlets = 1;
outlets = 5;

// [ratio to the note, level, length]
const MATERIALS = [
	{ name: "Off", hint: "", buzz: 0, modes: [] },
	{ name: "Hand bell", hint: "long, beating pairs", buzz: 0, modes: [[1, 1.76, 3], [1.0019, 1.1, 2.996], [1.7937, 0.88, 1.9929], [1.801, 0.66, 1.9873], [2.5202, 0.99, 1.5708], [2.5224, 0.66, 1.5698], [2.9907, 1.32, 1.3934], [2.9941, 0.88, 1.3923], [3.7855, 0.66, 1.1815], [3.8062, 0.55, 1.177], [4.5689, 0.66, 1.0357], [4.5755, 0.44, 1.0347], [5.0296, 0.55, 0.9684], [5.0455, 0.44, 0.9662], [5.9095, 0.44, 0.865], [6.076, 0.33, 0.8484], [6.4124, 0.33, 0.817], [6.443, 0.264, 0.8143], [7.0826, 0.264, 0.7621], [7.0924, 0.22, 0.7613], [7.3188, 0.22, 0.7448], [7.5552, 0.176, 0.7284]] },
	{ name: "Lead bell", hint: "dull, very short", buzz: 0, modes: [[1, 2.56, 0.09], [1.0019, 1.6, 0.0898], [1.7937, 1.28, 0.0532], [1.801, 0.96, 0.053], [2.5202, 1.44, 0.0392], [2.5224, 0.96, 0.0391], [2.9907, 1.92, 0.0336], [2.9941, 1.28, 0.0335], [3.7855, 0.96, 0.0272], [3.8062, 0.8, 0.027], [4.5689, 0.96, 0.0229], [4.5755, 0.64, 0.0229], [5.0296, 0.8, 0.021], [5.0455, 0.64, 0.021], [5.9095, 0.64, 0.0182], [6.076, 0.48, 0.0177], [6.4124, 0.48, 0.0169], [6.443, 0.384, 0.0168], [7.0826, 0.384, 0.0155], [7.0924, 0.32, 0.0154], [7.3188, 0.32, 0.015], [7.5552, 0.256, 0.0146]] },
	{ name: "Church bell", hint: "long, deep hum", buzz: 0, modes: [[0.5, 1.44, 5], [1, 1.92, 2.5], [1.2, 2.16, 2], [1.5, 0.84, 1.4], [2, 2.16, 1.6], [2.5, 0.96, 0.9], [2.667, 0.72, 0.8], [3, 0.96, 0.8], [4, 0.72, 0.5], [5.333, 0.48, 0.35], [6, 0.36, 0.3], [8, 0.24, 0.2]] },
	{ name: "Singing bowl", hint: "very long, few modes", buzz: 0, modes: [[1, 2, 7], [2.7783, 1.6, 3.0908], [5.181, 0.9, 1.8774], [8.1629, 0.5, 1.305], [11.6606, 0.28, 0.9811], [15.638, 0.16, 0.7758], [19.995, 0.1, 0.6373]] },
	{ name: "Glass", hint: "clear, medium", buzz: 0, modes: [[1, 2.5, 1.2], [2.32, 1.5, 0.7878], [4.25, 1, 0.5821], [6.63, 0.625, 0.466], [9.38, 0.375, 0.3918]] },
	{ name: "Wood block", hint: "dry, very short", buzz: 0, modes: [[1, 4, 0.05], [2.572, 2.2, 0.0284], [4.644, 1.4, 0.0199], [6.984, 0.88, 0.0156], [9.723, 0.6, 0.0128], [12, 0.4, 0.0113]] },
	{ name: "Cedar plate", hint: "short, dark", buzz: 0, modes: [[1, 3.2, 0.14], [1.47, 2.24, 0.1029], [2.09, 1.92, 0.0776], [2.56, 1.44, 0.066]] },
	{ name: "Trumpet marine", hint: "string, loose bridge", buzz: 1, modes: [[1, 1.44, 0.9], [2, 1.92, 0.731], [3, 2.4, 0.6473], [4, 2.88, 0.5938], [5, 3.2, 0.5553], [6, 3.04, 0.5258], [7, 2.72, 0.502], [8, 2.56, 0.4823], [9, 2.24, 0.4656], [10, 1.92, 0.4511], [11, 1.6, 0.4384], [12, 1.44, 0.4271], [13, 1.216, 0.4169], [14, 1.024, 0.4078], [15, 0.832, 0.3994], [16, 0.64, 0.3917], [17, 0.544, 0.3847], [18, 0.448, 0.3781], [19, 0.384, 0.3721], [20, 0.32, 0.3664]] }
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
