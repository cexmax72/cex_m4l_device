// genera_device.js - cex_midi_DrumMap (Grids, MIDI effect)
// Generates ../cex_midi_DrumMap.amxd and the layout script ../dm_layout.js (with the layout table filled in).
// The other scripts (dm_engine.js, dm_launchpad.js, dm_steps.js, dm_xy.js) are written by hand.
// Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand, bring the change into this generator.
// The patcher builder comes from cex_midi_RandomSeq/other/genera_device.js.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEVICE_W = 818;   // v3: Drift panel on the right (664 before)

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1], 't': [1, nargs], 'sel': [2, 2],
		'vb.mi.grds~': [8, 8, [S, S, S, S, S, S, S, S]], '*~': [2, 1, [S]], '+~': [2, 1, [S]], '>=~': [2, 1, [S]], 'edge~': [1, 2, ['bang', 'bang']], 'append': [1, 1], 'f': [2, 1], 'snapshot~': [2, 1], 'delay~': [2, 1, [S]],
		'phasor~': [2, 1, [S]], 'selector~': [Number(w[1]) + 1, 1, [S]], 'delta~': [1, 1, [S]], '<~': [2, 1, [S]],
		'makenote': [3, 2], 'unpack': [1, nargs], 'pack': [nargs, 1], 'pipe': [nargs, nargs - 1], 'midiformat': [7, 1], 'midiout': [1, 0],
		'+': [2, 1], '==': [2, 1],
		'midiin': [1, 1], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { _engine: [1, 4], _layout: [1, 0], _launchpad: [1, 2] };
		for (const k in n) if (text.includes(k)) return [n[k][0], n[k][1], new Array(n[k][1]).fill('')];
		throw new Error('unknown v8: ' + text);
	}
	const r = tab[c];
	if (!r) throw new Error('unknown object in the generator: ' + c);
	return [r[0], r[1], r[2] || new Array(r[1]).fill('')];
}

// ---------- patcher builder ----------
class Patcher {
	constructor(rect, opts = {}) { this.rect = rect; this.opts = opts; this.boxes = []; this.lines = []; this.n = 0; }
	add(box, pres) {
		box.id = 'obj-' + (this.hi ? this.hi++ : ++this.n);   // hi: objects added by v3, from 2001 (the older ones keep their ids)
		if (pres) { box.presentation = 1; box.presentation_rect = pres; }
		this.boxes.push({ box });
		return box.id;
	}
	get(id) { return this.boxes.find(b => b.box.id === id).box; }
	obj(text, x, y) {
		const [ni, no, types] = io(text);
		return this.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no, outlettype: types,
			patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] });
	}
	msg(text, x, y) {
		return this.add({ maxclass: 'message', text, numinlets: 2, numoutlets: 1, outlettype: [''],
			patching_rect: [x, y, Math.max(30, text.length * 7 + 14), 22] });
	}
	comment(text, x, y, w = 120, extra = {}) {
		return this.add(Object.assign({ maxclass: 'comment', text, numinlets: 1, numoutlets: 0,
			patching_rect: [x, y, w, 20] }, extra));
	}
	panel(x, y) {
		return this.add({ maxclass: 'panel', numinlets: 1, numoutlets: 0, background: 1, border: 0, rounded: 4,
			bgcolor: THEME.panel, patching_rect: [x, y, 60, 40] });
	}
	v8ui(file, outs, x, y, w, h) {
		return this.add({ maxclass: 'v8ui', filename: file, numinlets: 1, numoutlets: outs,
			outlettype: new Array(outs).fill(''), parameter_enable: 0, border: 0, patching_rect: [x, y, w, h],
			textfile: { filename: file, flags: 0, embed: 0, autowatch: 1 } });
	}
	scope(x, y) {
		return this.add({ maxclass: 'scope~', numinlets: 2, numoutlets: 0, patching_rect: [x, y, 96, 58],
			bgcolor: [0.11, 0.11, 0.11, 1], fgcolor: [0.56, 0.53, 0.91, 1], gridcolor: [0.2, 0.2, 0.2, 1],
			calccount: 32, range: [-0.6, 0.6] });
	}
	// Live parameter attributes; vis: 0 automated and stored, 1 stored only, 2 hidden
	valueof(name, short, type, min, max, init, unit, extra = {}) {
		const v = { parameter_longname: name, parameter_shortname: short, parameter_type: type,
			parameter_mmin: min, parameter_mmax: max, parameter_unitstyle: unit, parameter_modmode: 0 };
		if (init !== undefined) { v.parameter_initial_enable = 1; v.parameter_initial = [init]; }
		return Object.assign(v, extra);
	}
	dial(name, short, min, max, init, x, y, opts = {}) {
		const extra = {};
		if (opts.exp) extra.parameter_exponent = opts.exp;
		const b = { maxclass: 'live.dial', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 44, 48], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, opts.int ? 1 : 0, min, max, init,
				opts.unit !== undefined ? opts.unit : 1, extra) } };
		if (opts.color) { b.activedialcolor = opts.color; b.activeneedlecolor = opts.color; }
		return this.add(b);
	}
	menu(name, short, items, init, x, y) {
		return this.add({ maxclass: 'live.menu', numinlets: 1, numoutlets: 3, outlettype: ['', '', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 120, 15], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, items.length - 1, init, 9,
				{ parameter_enum: items }) } });
	}
	tab(name, short, items, init, x, y, w, h, vis = 0, lines = 1) {
		return this.add({ maxclass: 'live.tab', numinlets: 1, numoutlets: 3, outlettype: ['', '', 'float'],
			parameter_enable: 1, num_lines_patching: lines, num_lines_presentation: lines,
			patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, items.length - 1, init, 9,
				{ parameter_enum: items, parameter_invisible: vis }) } });
	}
	numbox(name, short, min, max, init, x, y) {
		return this.add({ maxclass: 'live.numbox', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 44, 15], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 1, min, max, init, 0) } });
	}
	lbutton(name, label, x, y) {
		return this.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''],
			parameter_enable: 0, mode: 0, text: label, texton: label, patching_rect: [x, y, 22, 18], varname: name });
	}
	inlet(x, y) { return this.add({ maxclass: 'inlet', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [x, y, 30, 30] }); }
	name(id, v) { this.get(id).varname = v; return id; }
	link(a, ao, b, bi) { this.lines.push({ patchline: { source: [a, ao], destination: [b, bi] } }); }
	toJSON() {
		const p = {
			fileversion: 1,
			appversion: { major: 9, minor: 0, revision: 0, architecture: 'x64', modernui: 1 },
			classnamespace: 'box', rect: this.rect, default_fontsize: 10.0, default_fontname: 'Arial',
			gridsize: [15.0, 15.0], boxes: this.boxes, lines: this.lines
		};
		Object.assign(p, this.opts);
		return { patcher: p };
	}
}

// ---------- colours (dark style of Cex_GenPerf_001, independent of the Live theme) ----------
const THEME = {
	bg: [0.13, 0.13, 0.135, 1], panel: [0.19, 0.19, 0.2, 1], text: [0.72, 0.72, 0.72, 1], value: [0.92, 0.92, 0.92, 1],
	ctrl: [0.27, 0.27, 0.28, 1], track: [0.33, 0.33, 0.34, 1], amber: [0.94, 0.66, 0.12, 1], onText: [0.12, 0.09, 0.02, 1],
	field: [0.1, 0.1, 0.1, 1]
};
function applyTheme(P) {
	const T = THEME;
	for (const { box: b } of P.boxes) {
		const both = (k, v) => { b[k] = v; b['active' + k] = v; };
		if (b.maxclass === 'live.dial') {
			b.textcolor = T.text; b.dialcolor = T.track; b.needlecolor = T.value; b.panelcolor = T.panel;
			if (!b.activedialcolor) { b.activedialcolor = [0.6, 0.6, 0.62, 1]; b.activeneedlecolor = [0.6, 0.6, 0.62, 1]; }
		} else if (b.maxclass === 'live.tab' || b.maxclass === 'live.text') {
			both('bgcolor', T.ctrl); both('bgoncolor', T.amber); both('textcolor', T.text); both('textoncolor', T.onText);
			b.bordercolor = T.ctrl; b.focusbordercolor = T.amber;
		} else if (b.maxclass === 'live.numbox') {
			b.activebgcolor = T.field; b.bgcolor = T.field; b.textcolor = T.value; b.activeslidercolor = T.amber; b.tricolor = T.text;
			b.bordercolor = T.ctrl;
		} else if (b.maxclass === 'live.menu') {
			b.activebgcolor = T.ctrl; b.bgcolor = T.ctrl; b.textcolor = T.value; b.tricolor = T.text; b.bordercolor = T.ctrl;
		}
	}
}



// ---------- definitions ----------
const AMBER = [0.94, 0.66, 0.12, 1], PURPLE = [0.56, 0.53, 0.91, 1], TEAL = [0.18, 0.7, 0.55, 1], BLUE = [0.37, 0.69, 0.86, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1];

// dials: [name, short, min, max, initial, options]; the key sent to the engine is the name with _ for spaces
const DIALS = [
	['X', 'X', 0, 1, 0.5, { color: PURPLE }],
	['Y', 'Y', 0, 1, 0.5, { color: PURPLE }],
	['Chaos', 'Chaos', 0, 1, 0, { color: PURPLE }],
	['BD', 'BD', 0, 1, 0.5, { color: AMBER }],
	['SD', 'SD', 0, 1, 0.5, { color: AMBER }],
	['HH', 'HH', 0, 1, 0.5, { color: AMBER }],
	['Rate', 'Rate', 20, 300, 120, { int: 1, unit: 0, color: TEAL }],
	['Swing', 'Swing', 0, 100, 0, { int: 1, unit: 5, color: TEAL }],
	['Vel', 'Vel', 1, 127, 90, { int: 1, unit: 0 }],
	['Acc Vel', 'Acc Vel', 1, 127, 127, { int: 1, unit: 0 }]
];
// number boxes: [name, short, min, max, initial, unit style (0 int, 8 MIDI note)]
const NUMS = [
	['BD Len', 'BD Len', 1, 32, 16, 0], ['SD Len', 'SD Len', 1, 32, 12, 0], ['HH Len', 'HH Len', 1, 32, 8, 0],
	['BD Note', 'BD Note', 0, 127, 36, 8], ['SD Note', 'SD Note', 0, 127, 38, 8], ['HH Note', 'HH Note', 0, 127, 42, 8],
	['BD Rot', 'BD Rot', -16, 16, 0, 0], ['SD Rot', 'SD Rot', -16, 16, 0, 0], ['HH Rot', 'HH Rot', -16, 16, 0, 0]
];
// sieve: two grids per part, "modulus · shift", joined by Op (0 = either grid, 1 = both)
const SIEVE = { BD: [3, 0, 0, 8, 6], SD: [8, 4, 0, 16, 15], HH: [2, 0, 1, 3, 1] };
for (const p in SIEVE) {
	const v = SIEVE[p];
	NUMS.push([p + ' M1', p + ' M1', 1, 32, v[0], 0], [p + ' S1', p + ' S1', 0, 31, v[1], 0],
		[p + ' M2', p + ' M2', 1, 32, v[3], 0], [p + ' S2', p + ' S2', 0, 31, v[4], 0]);
}
// toggles: [name, short, label, initial]
const TOGGLES = [
	['Sync', 'Sync', 'Sync', 1], ['BD On', 'BD On', 'BD', 1], ['SD On', 'SD On', 'SD', 1], ['HH On', 'HH On', 'HH', 1],
	['Accents', 'Accents', 'Acc', 1]
];
const KEYS = ['Mode', 'Sync', 'Rate', 'Swing', 'X', 'Y', 'Chaos', 'BD', 'SD', 'HH', 'BD_Len', 'SD_Len', 'HH_Len',
	'BD_On', 'SD_On', 'HH_On', 'Accents', 'Vel', 'Acc_Vel', 'BD_Note', 'SD_Note', 'HH_Note',
	'BD_Rot', 'SD_Rot', 'HH_Rot', 'BD_M1', 'BD_S1', 'BD_Op', 'BD_M2', 'BD_S2', 'SD_M1', 'SD_S1', 'SD_Op', 'SD_M2', 'SD_S2',
	'HH_M1', 'HH_S1', 'HH_Op', 'HH_M2', 'HH_S2'];
// v3: Drift. Take is the hidden number of the variation, changed by New
const DRIFT_DIALS = [['Drift', 0], ['Drop', 50], ['Ghost', 50], ['Late', 50], ['Roll', 30]];
const KEYS3 = ['Drift', 'Drop', 'Ghost', 'Late', 'Roll', 'BD_Drift', 'SD_Drift', 'HH_Drift', 'Repeat', 'Take'];
const BANKS = [
	['Map', ['X', 'Y', 'Chaos', 'BD', 'SD', 'HH', 'Swing', 'Mode']],
	['Out', ['BD Len', 'SD Len', 'HH Len', 'Vel', 'Acc Vel', 'Rate', 'Sync', 'Accents']],
	['Notes', ['BD Note', 'SD Note', 'HH Note', 'BD On', 'SD On', 'HH On', 'Div']],
	['Cycle', ['BD Len', 'SD Len', 'HH Len', 'BD Rot', 'SD Rot', 'HH Rot', 'Swing', 'Mode']],
	['Sieve 1', ['BD M1', 'BD S1', 'BD M2', 'BD S2', 'SD M1', 'SD S1', 'SD M2', 'SD S2']],
	['Sieve 2', ['HH M1', 'HH S1', 'HH M2', 'HH S2', 'BD Op', 'SD Op', 'HH Op', 'Mode']],
	['Drift', ['Drift', 'Drop', 'Ghost', 'Late', 'Roll', 'BD Drift', 'SD Drift', 'HH Drift']]   // v3
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const R = {
	panBG: [[0, 0, 818, 169], [0, 0, 818, 169]],
	panA1: [[2, 2, 170, 165], null], panA2: [[176, 2, 170, 165], null], panA3: [[350, 2, 150, 165], null],
	panA4: [[504, 2, 158, 165], null],
	panB1: [null, [2, 2, 130, 165]], panB2: [null, [136, 2, 394, 165]], panB3: [null, [534, 2, 128, 165]],
	lbl_map: [[8, 4, 60, 16], null], lbl_den: [[182, 4, 120, 16], null], lbl_clk: [[356, 4, 60, 16], null],
	lbl_out: [[510, 4, 60, 16], null], lbl_len: [[182, 73, 120, 16], null], lbl_rot: [[182, 108, 120, 16], null], lbl_note: [[510, 64, 60, 16], null],
	lbl_xy: [null, [8, 4, 80, 16]], lbl_pat: [null, [142, 4, 120, 16]], lbl_macro: [null, [540, 4, 60, 16]],
	Mode: [[8, 22, 158, 16], [8, 146, 118, 16]],
	X: [[8, 44, 50, 48], null], Y: [[62, 44, 50, 48], null], Chaos: [[116, 44, 50, 48], [540, 22, 50, 48]],
	BD: [[182, 22, 50, 48], [536, 94, 40, 48]], SD: [[236, 22, 50, 48], [578, 94, 40, 48]],
	HH: [[290, 22, 50, 48], [620, 94, 40, 48]],
	'BD Len': [[186, 89, 44, 15], null], 'SD Len': [[240, 89, 44, 15], null], 'HH Len': [[294, 89, 44, 15], null],
	'BD Rot': [[186, 125, 44, 15], null], 'SD Rot': [[240, 125, 44, 15], null], 'HH Rot': [[294, 125, 44, 15], null],
	Sync: [[356, 22, 64, 16], [142, 124, 56, 16]], Reset: [[424, 22, 70, 16], [202, 124, 56, 16]],
	Div: [[356, 100, 138, 16], [262, 124, 90, 16]],
	Rate: [[356, 44, 64, 48], null], Swing: [[424, 44, 70, 48], [592, 22, 50, 48]],
	status: [[8, 146, 486, 16], [142, 146, 300, 16]],
	'BD On': [[510, 22, 34, 16], null], 'SD On': [[548, 22, 34, 16], null], 'HH On': [[586, 22, 34, 16], null],
	Accents: [[624, 22, 34, 16], null],
	'BD Note': [[510, 82, 44, 15], null], 'SD Note': [[558, 82, 44, 15], null], 'HH Note': [[606, 82, 44, 15], null],
	Vel: [[510, 100, 46, 40], null], 'Acc Vel': [[566, 100, 46, 40], null],
	Launchpad: [[510, 146, 100, 16], [444, 146, 80, 16]],
	UI: [[618, 4, 40, 15], [618, 4, 40, 15]],
	xy: [null, [8, 22, 118, 118]], steps: [null, [142, 22, 382, 96]],
	lbl_sv: [null, [8, 4, 80, 16]], lbl_hint: [[8, 122, 160, 16], [8, 122, 120, 16]]
};
// v3: Drift panel, the same in both layouts
Object.entries({
	panV3: [668, 2, 148, 165], lbl_drift: [674, 4, 60, 16], New: [768, 4, 42, 15],
	Drift: [670, 20, 44, 48], Drop: [718, 20, 44, 48], Ghost: [766, 20, 44, 48], Late: [670, 71, 44, 48], Roll: [718, 71, 44, 48],
	'BD Drift': [770, 74, 40, 14], 'SD Drift': [770, 90, 40, 14], 'HH Drift': [770, 106, 40, 14],
	lbl_rep: [674, 125, 44, 16], Repeat: [714, 125, 96, 15], lbl_rephint: [674, 146, 140, 16]
}).forEach(([k, r]) => { R[k] = [r, r]; });
R.legend = [null, [358, 125, 168, 14]];
['BD', 'SD', 'HH'].forEach((p, i) => {
	const ya = 46 + i * 25, yb = 30 + i * 30;
	R['lbl_s' + p] = [[8, ya, 26, 16], [5, yb, 24, 16]];
	[['M1', 34, 26, 26, 22], ['S1', 61, 26, 49, 22], ['Op', 89, 22, 72, 14], ['M2', 113, 26, 87, 22], ['S2', 140, 26, 110, 20]]
		.forEach(([k, xa, wa, xb, wb]) => { R[p + ' ' + k] = [[xa, ya, wa, 15], [xb, yb, wb, 15]]; });
});
// objects that share a place: 0 = shown in Map and Euclid, 1 = shown in Sieve
const BANK = k => ['X', 'Y', 'Chaos', 'xy', 'lbl_xy'].includes(k) ? 0 : /^(lbl_s(v|BD|SD|HH)|lbl_hint|(BD|SD|HH) (M1|S1|Op|M2|S2))$/.test(k) ? 1 : -1;
// Chaos has its own place in layout B, so it stays visible there (see the layout script)

// ---------- device ----------
function device() {
	const LAYOUT = {};
	const place = (P, id, key) => {
		const [a, b] = R[key];
		const box = P.get(id);
		box.varname = box.varname || key;
		box.presentation = 1;
		box.presentation_rect = a || b;
		if (!a || BANK(key) === 1) box.hidden = 1;
		LAYOUT[box.varname] = [a, b, BANK(key)];
		return id;
	};
	const ltext = (P, name, short, label, init, x, y, vis = 0) => P.add({ maxclass: 'live.text', numinlets: 1,
		numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, mode: 1, text: label, texton: label,
		patching_rect: [x, y, 60, 20], varname: name,
		saved_attribute_attributes: { valueof: P.valueof(name, short, 2, 0, 1, init, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: vis }) } });
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: DEVICE_W });
	Object.keys(R).filter(k => k.startsWith('pan') && k !== 'panV3').sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 1100);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(P, P.name(p, k), k);
	});

	// engine and Grids
	const en = P.obj('v8 dm_engine.js', 400, 300), gr = P.obj('vb.mi.grds~', 20, 420);
	const rg = P.obj('route x y chaos bd sd hh', 400, 360);
	P.link(en, 0, rg, 0);
	// v3: through [f], because the external reads only floats here: a whole 0 or 1 from the script was ignored (Chaos 0 stayed at its 50 % start value)
	for (let i = 0; i < 6; i++) { P.hi = 2111 + i; const fl = P.obj('f', 420 + i * 40, 390); P.hi = 0; P.link(rg, i, fl, 0); P.link(fl, 0, gr, i + 1); }
	P.link(rg, 6, gr, 0);
	const td0 = P.obj('live.thisdevice', 400, 240), ini0 = P.msg('init', 400, 268);
	P.link(td0, 0, ini0, 0); P.link(ini0, 0, en, 0);
	// clock: a phasor~ per 1/8 (locked to Live, or free at Rate), squared into four 1/32 with swing on the 2nd and 4th
	const ck = P.obj('route sel freq swing run ph', 400, 390);
	P.link(en, 2, ck, 0);
	// with Sync the step follows Div: 1/32 (phasor per 1/8), 1/16 (per 1/4) or 1/8 (per 1/2)
	const ph8 = P.obj('phasor~ 8n @lock 1', 20, 180), ph4 = P.obj('phasor~ 4n @lock 1', 120, 180), ph2 = P.obj('phasor~ 2n @lock 1', 220, 180);
	const phL = P.obj('selector~ 3 1', 20, 210);
	P.link(ph8, 0, phL, 1); P.link(ph4, 0, phL, 2); P.link(ph2, 0, phL, 3);
	const phF = P.obj('phasor~ 4.', 180, 240), sel = P.obj('selector~ 2 1', 20, 290);
	P.link(phL, 0, sel, 1); P.link(phF, 0, sel, 2);
	P.link(ck, 0, sel, 0); P.link(ck, 1, phF, 0); P.link(ck, 4, phF, 1);
	// square = (p<.125) + (p>=.25)(p<t2) + (p>=t3)(p<t4) + (p>=t5)(p<t6): the four 1/32 of a 1/8, high for half of each
	const thr = P.obj('unpack 0. 0. 0. 0. 0.', 200, 320); P.link(ck, 2, thr, 0);
	const c0 = P.obj('<~ 0.125', 20, 330); P.link(sel, 0, c0, 0);
	const sum = P.obj('+~', 20, 400); P.link(c0, 0, sum, 0);
	[['0.25', -1, '0.375', 0], ['0.5', 1, '0.625', 2], ['0.75', 3, '0.875', 4]].forEach(([lo, tl, hi, th], i) => {
		const a = P.obj('>=~ ' + lo, 100 + i * 120, 360), b = P.obj('<~ ' + hi, 160 + i * 120, 360), m = P.obj('*~', 100 + i * 120, 390);
		P.link(sel, 0, a, 0); P.link(sel, 0, b, 0); P.link(a, 0, m, 0); P.link(b, 0, m, 1);
		if (tl >= 0) P.link(thr, tl, a, 1);
		P.link(thr, th, b, 1);
		P.link(m, 0, sum, 1);
	});
	const gate = P.obj('*~ 0.', 20, 430);
	P.link(sum, 0, gate, 0); P.link(ck, 3, gate, 1); P.link(gate, 0, gr, 0);
	const eck = P.obj('edge~', 20, 380), mtk = P.msg('tick', 20, 400);
	P.link(gate, 0, eck, 0); P.link(eck, 0, mtk, 0); P.link(mtk, 0, en, 0);
	// triggers: rising edge of BD, SD, HH -> read the accent output -> "trig part accent" to the engine
	for (let v = 0; v < 3; v++) {
		const x0 = 20 + v * 200, y0 = 480;
		const eg = P.obj('edge~', x0, y0), tr = P.obj('t b b', x0, y0 + 30);
		const sa = P.obj('snapshot~', x0 + 60, y0 + 60);
		const mv = P.msg(String(v), x0, y0 + 60), pk = P.obj('pack 0 0.', x0, y0 + 90), pt = P.obj('prepend trig', x0, y0 + 120);
		// v3: the trigger is seen one signal vector (64 samples) after the accent rises: read together, snapshot~ sometimes gave the accent of the hit before
		P.hi = 2101 + v; const dl = P.obj('delay~ 64 64', x0, y0 - 25); P.hi = 0;
		P.link(gr, v, dl, 0); P.link(dl, 0, eg, 0); P.link(eg, 0, tr, 0);
		P.link(gr, 3 + v, sa, 0);
		P.link(tr, 1, sa, 0); P.link(tr, 0, mv, 0);
		P.link(sa, 0, pk, 1); P.link(mv, 0, pk, 0); P.link(pk, 0, pt, 0); P.link(pt, 0, en, 0);
	}
	// notes out (outlet 1): note p v d | stop
	const nr = P.obj('route note stop later', 400, 660), up = P.obj('append 0', 400, 690), mk = P.obj('makenote 100 60', 400, 720);
	const stp = P.msg('stop', 520, 690), pk2 = P.obj('pack 0 0', 400, 750), mf = P.obj('midiformat', 400, 780), mo = P.obj('midiout', 400, 810);
	P.link(en, 1, nr, 0); P.link(nr, 0, up, 0);   // v3: every note goes through the pipe of the Drift panel, below (0 ms when it is not late)
	P.link(nr, 1, stp, 0); P.link(stp, 0, mk, 0);
	P.link(mk, 1, pk2, 1); P.link(mk, 0, pk2, 0); P.link(pk2, 0, mf, 0); P.link(mf, 0, mo, 0);
	const mi = P.obj('midiin', 600, 780); P.link(mi, 0, mo, 0);

	// controls -> engine (prepend Key) and -> Launchpad (prepend param Key)
	const ctl = {};
	const wire = (name, id) => {
		ctl[name] = id;
		const pp = P.obj('prepend ' + name.replace(/ /g, '_'), P.get(id).patching_rect[0], P.get(id).patching_rect[1] + 56);
		P.link(id, 0, pp, 0); P.link(pp, 0, en, 0);
	};
	DIALS.forEach((d, i) => {
		const [name, short, min, max, init, opts] = d;
		const id = P.dial(name, short, min, max, init, 900 + (i % 6) * 90, 20 + Math.floor(i / 6) * 100, opts);
		place(P, id, name); wire(name, id);
	});
	NUMS.forEach((d, i) => {
		const [name, short, min, max, init, unit] = d;
		const id = P.add({ maxclass: 'live.numbox', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [900 + i * 90, 220, 44, 15], varname: name,
			saved_attribute_attributes: { valueof: P.valueof(name, short, 1, min, max, init, unit) } });
		place(P, id, name); wire(name, id);
	});
	const mode = P.tab('Mode', 'Mode', ['Map', 'Euclid', 'Sieve'], 0, 900, 260, 158, 16);
	place(P, mode, 'Mode'); wire('Mode', mode);
	// Div: step length when Sync is on (Rate is used only when Sync is off)
	const div = P.tab('Div', 'Div', ['1/32', '1/16', '1/8'], 0, 900, 300, 138, 16); place(P, div, 'Div'); wire('Div', div);
	const dv1 = P.obj('+ 1', 900, 330); P.link(div, 0, dv1, 0); P.link(dv1, 0, phL, 0);
	TOGGLES.forEach((t, i) => {
		const id = ltext(P, t[0], t[1], t[2], t[3], 900 + i * 80, 360);
		place(P, id, t[0]); wire(t[0], id);
	});
	Object.keys(SIEVE).forEach((p, i) => {
		const id = ltext(P, p + ' Op', p + ' Op', '\u222A', SIEVE[p][2], 900 + i * 80, 390);
		P.get(id).texton = '\u2229';
		P.get(id).fontsize = 13;
		P.get(id).saved_attribute_attributes.valueof.parameter_enum = ['or', 'and'];
		place(P, id, p + ' Op'); wire(p + ' Op', id);
	});
	// Sync on: Div active, Rate greyed out; Sync off: the reverse
	const sa = P.obj('t i i', 1300, 400), na = P.obj('== 0', 1360, 430), aD = P.msg('active $1', 1300, 460), aR = P.msg('active $1', 1360, 460);
	P.link(ctl.Sync, 0, sa, 0); P.link(sa, 0, aD, 0); P.link(sa, 1, na, 0); P.link(na, 0, aR, 0); P.link(aD, 0, div, 0); P.link(aR, 0, ctl.Rate, 0);
	// Reset: momentary button (not a parameter)
	const rst = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
		mode: 0, text: 'Reset', texton: 'Reset', patching_rect: [900, 420, 60, 20], varname: 'Reset' });
	place(P, rst, 'Reset');
	const rsel = P.obj('t b', 900, 450), rmsg = P.msg('reset', 900, 480);   // a click on live.text (button) sends a bang, not 1
	P.link(rst, 0, rsel, 0); P.link(rsel, 0, rmsg, 0); P.link(rmsg, 0, en, 0);
	// engine UI messages (outlet 3): status -> comment; the rest -> step display
	const ur = P.obj('route status take', 400, 900); P.link(en, 3, ur, 0);   // take: v3
	const stc = P.comment('', 400, 940, 300, { textcolor: GREY_TXT });
	place(P, P.name(stc, 'status'), 'status');
	const ps = P.obj('prepend set', 400, 920); P.link(ur, 0, ps, 0); P.link(ps, 0, stc, 0);
	const steps = P.v8ui('dm_steps.js', 0, 700, 940, 382, 96); place(P, P.name(steps, 'steps'), 'steps');
	P.link(ur, 2, steps, 0);
	// XY pad: display of X and Y, drag -> the dials
	const xy = P.v8ui('dm_xy.js', 1, 1100, 940, 118, 118); place(P, P.name(xy, 'xy'), 'xy');
	const sx = P.obj('prepend setx', 1100, 900), sy = P.obj('prepend sety', 1200, 900), rxy = P.obj('route x y', 1100, 1070);
	P.link(ctl.X, 0, sx, 0); P.link(sx, 0, xy, 0); P.link(ctl.Y, 0, sy, 0); P.link(sy, 0, xy, 0);
	P.link(xy, 0, rxy, 0); P.link(rxy, 0, ctl.X, 0); P.link(rxy, 1, ctl.Y, 0);
	// labels
	[['lbl_map', 'Map'], ['lbl_den', 'Density · Fill'], ['lbl_clk', 'Clock'], ['lbl_out', 'Output'],
		['lbl_len', 'Length (Euclid, Sieve)'], ['lbl_rot', 'Rotate (Euclid, Sieve)'], ['lbl_sv', 'Sieve'],
		['lbl_sBD', 'BD'], ['lbl_sSD', 'SD'], ['lbl_sHH', 'HH'], ['lbl_hint', 'every n steps · from step'], ['lbl_note', 'Notes'], ['lbl_xy', 'X / Y map'], ['lbl_pat', 'Pattern · 32 steps'],
		['lbl_macro', 'Macro']]
		.forEach(([k, t], i) => place(P, P.name(P.comment(t, 20 + i * 90, 1060, 80, { textcolor: GREY_TXT }), k), k));
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 1000, 600, 40, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 dm_layout.js', 1000, 660), pla = P.obj('prepend layout', 1000, 630);
	P.link(ui, 0, pla, 0); P.link(pla, 0, lay, 0);
	const plm = P.obj('prepend mode', 1100, 630);
	P.link(mode, 0, plm, 0); P.link(plm, 0, lay, 0);
	// Launchpad Mini MK3 through the Live API
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1600, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj('v8 dm_launchpad.js', 1600, 160);
	const td = P.obj('live.thisdevice', 1600, 60), ini = P.msg('init', 1600, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1700, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1800, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	// v3: Drift panel
	P.hi = 2001;
	{
		const X = 2900, pv = P.panel(X, 1100);
		place(P, P.name(pv, 'panV3'), 'panV3');
		P.boxes.unshift(P.boxes.pop());            // in front of the background panel
		DRIFT_DIALS.forEach(([n, init], i) => { const id = P.dial(n, n, 0, 100, init, X + i * 90, 20, { int: 1, unit: 5, color: i ? undefined : BLUE }); place(P, id, n); wire(n, id); });
		['BD', 'SD', 'HH'].forEach((p, i) => { const id = ltext(P, p + ' Drift', p + ' Drift', p, i ? 1 : 0, X + i * 90, 140); place(P, id, p + ' Drift'); wire(p + ' Drift', id); });
		const rp = P.tab('Repeat', 'Repeat', ['Off', '1', '2', '4'], 0, X + 280, 140, 96, 15); place(P, rp, 'Repeat'); wire('Repeat', rp);
		// Take: which variation; hidden, saved with the set and in the snapshots
		const tk = P.add({ maxclass: 'live.numbox', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'], parameter_enable: 1,
			patching_rect: [X, 240, 44, 15], varname: 'Take',
			saved_attribute_attributes: { valueof: P.valueof('Take', 'Take', 1, 1, 250, 1, 0, { parameter_invisible: 1 }) } });
		wire('Take', tk); P.link(ur, 1, tk, 0);
		const nw = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
			mode: 0, text: 'New', texton: 'New', patching_rect: [X + 100, 240, 42, 15], varname: 'New' });
		place(P, nw, 'New');
		const nb = P.obj('t b', X + 100, 270), nm = P.msg('newtake', X + 100, 300); P.link(nw, 0, nb, 0); P.link(nb, 0, nm, 0); P.link(nm, 0, en, 0);
		P.newMsg = nm;
		// notes, late notes and rolls: p v dur ms -> pipe -> makenote; emptied when Live stops
		const pi = P.obj('pipe 0 0 0 0', X, 690), cl = P.msg('clear', X + 140, 660);
		// whole lists into the pipe: from there on everything runs in the scheduler, like the note-offs of makenote, so on and off cannot mix
		P.link(nr, 2, pi, 0); P.link(up, 0, pi, 0);
		for (let i = 2; i >= 0; i--) P.link(pi, i, mk, i);
		P.link(nr, 1, cl, 0); P.link(cl, 0, pi, 0);
		const lg = P.v8ui('dm_legend.js', 0, X, 940, 168, 14); place(P, P.name(lg, 'legend'), 'legend');
		place(P, P.name(P.comment('Drift', X, 1060, 60, { textcolor: BLUE }), 'lbl_drift'), 'lbl_drift');
		place(P, P.name(P.comment('Repeat', X + 90, 1060, 60, { textcolor: GREY_TXT }), 'lbl_rep'), 'lbl_rep');
		place(P, P.name(P.comment('bars · Off = never the same', X + 180, 1060, 140, { textcolor: GREY_TXT }), 'lbl_rephint'), 'lbl_rephint');
	}
	const hi3 = P.hi; P.hi = 0;
	const idFor = k => ctl[k] || ctl[k.replace(/_/g, ' ')];
	const rr = P.obj('route ' + KEYS.concat(KEYS3).join(' ') + ' layout Rst New', 1600, 260);
	P.link(lp, 0, rr, 0);
	KEYS.concat(KEYS3).forEach((k, i) => {
		if (i === KEYS.length) P.hi = hi3;
		const id = idFor(k);
		if (!id) throw new Error('no object for key ' + k);
		const pp = P.obj('prepend param ' + k, 2000 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.hi = 0;
	const nk = KEYS.length + KEYS3.length;
	P.link(rr, nk, ui, 0);
	P.link(rr, nk + 1, rmsg, 0);
	P.link(rr, nk + 2, P.newMsg, 0);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr dm_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1600, 320, 100, 22], varname: 'dm_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1600, 350);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	// parameter banks
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	applyTheme(P);
	return { P, LAYOUT };
}

// ---------- output ----------
function checkLinks(P) {
	const ids = new Map(P.boxes.map(b => [b.box.id, b.box]));
	let bad = 0;
	for (const { patchline: l } of P.lines) {
		const s = ids.get(l.source[0]), d = ids.get(l.destination[0]);
		if (!s || !d || l.source[1] >= s.numoutlets || l.destination[1] >= d.numinlets) { bad++; console.log('bad line', JSON.stringify(l)); }
	}
	return bad;
}
function write() {
	const { P, LAYOUT } = device();
	if (checkLinks(P)) throw new Error('bad patch lines');
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, 'cex_midi_DrumMap', path.resolve(__dirname, '..'));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('mmmm'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(ROOT, 'cex_midi_DrumMap.amxd'), buf);
	fs.writeFileSync(path.join(ROOT, '_debug_cex_midi_DrumMap.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	let s = fs.readFileSync(path.join(ROOT, '..', 'cex_instr_Strings', 'other', 'templates', 'layout.js'), 'utf8')
		.replace(/__P__/g, 'dm').replace(/__DEVICE__/g, 'cex_midi_DrumMap')
		.replace('generated from cex_instr_Strings/other/templates/layout.js: edit the template', 'generated by cex_midi_DrumMap/other/genera_device.js');
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	// the bank follows the Mode tab: 1 = Sieve
	s = s.replace('function loadbang()', 'function mode(v) { curBank = Math.round(v) === 2 ? 1 : 0; apply(); }\nfunction loadbang()')
		.replace('(k < 0 || k === curBank)', '(k < 0 || k === curBank || (lay && name === "Chaos"))')
		.replace('// Inlet 0: layout <0|1>', '// Inlet 0: layout <0|1> | mode <0-2> (Sieve takes the place of X, Y, Chaos and of the XY pad)');
	s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	fs.writeFileSync(path.join(ROOT, 'dm_layout.js'), s, 'utf8');
	console.log('written cex_midi_DrumMap (' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines, ' + Object.keys(LAYOUT).length + ' layout objects)');
}

write();
