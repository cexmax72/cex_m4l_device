// genera_device.js - cex_midi_RandomSeq (Marbles, MIDI effect)
// Generates ../cex_midi_RandomSeq.amxd and the layout script ../rq_layout.js (with the layout table filled in).
// The other scripts (rq_engine.js, rq_launchpad.js, rq_activity.js, rq_dist.js, rq_pattern.js, rq_blocks.js) are written by hand.
// Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand, bring the change into this generator.
// The patcher builder comes from cex_instr_Strings/other/genera_device.js.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DEVICE_W = 818;   // v3: Composition panel on the right (664 before)

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1], 't': [1, nargs], 'sel': [2, 2],
		'vb.mi.mrbls~': [10, 8, [S, S, S, S, S, S, S, '']], 'edge~': [1, 2, ['bang', 'bang']], 'snapshot~': [2, 1],
		'phasor~': [2, 1, [S]], 'selector~': [Number(w[1]) + 1, 1, [S]], 'delta~': [1, 1, [S]], '<~': [2, 1, [S]],
		'makenote': [3, 2], 'unpack': [1, nargs], 'pack': [nargs, 1], 'midiformat': [7, 1], 'midiout': [1, 0],
		'midiin': [1, 1], 'transport': [2, 9], 'send~': [1, 0], 'receive~': [1, 1, [S]], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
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
const PURPLE = [0.56, 0.53, 0.91, 1], TEAL = [0.18, 0.7, 0.55, 1], BLUE = [0.37, 0.69, 0.86, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];

// dials: [name, short, min, max, initial, options]; the key sent to the engine is the name with _ for spaces
const DIALS = [
	['Rate', 'Rate', 20, 300, 120, { int: 1, unit: 0, color: PURPLE }],
	['T Bias', 'T Bias', 0, 1, 0.5, { color: PURPLE }],
	['Jitter', 'Jitter', 0, 1, 0, { color: PURPLE }],
	['Gate', 'Gate', 5, 100, 50, { int: 1, unit: 5 }],
	['Deja vu', 'Deja vu', 0, 1, 0, { color: TEAL }],
	['Length', 'Length', 1, 16, 8, { int: 1, unit: 0, color: TEAL }],
	['Spread', 'Spread', 0, 1, 0.5, { color: PURPLE }],
	['X Bias', 'X Bias', 0, 1, 0.5, { color: PURPLE }],
	['Steps', 'Steps', 0, 1, 0.7, { color: PURPLE }],
	['Octave', 'Octave', 1, 6, 3, { int: 1, unit: 0 }],
	['Y Vel', 'Y>Vel', 0, 1, 0.3, {}],
	['Fill', 'Fill', 0, 1, 0.4, { color: PURPLE }],
	['P Length', 'Length', 2, 32, 12, { int: 1, unit: 0, color: PURPLE }],
	['P Rotate', 'Rotate', -16, 16, 0, { int: 1, unit: 0, color: PURPLE }]
];
// tabs: [name, short, items, initial, patching w, h, lines]
const TABS = [
	['T Range', 'T Range', ['/4', 'x1', 'x4'], 1, 90, 16, 1],
	['X Range', 'X Range', ['2 oct', '5 oct'], 0, 88, 16, 1],
	['X Mode', 'X Mode', ['Ident', 'Bump', 'Tilt'], 0, 42, 48, 3],
	['Output', 'Output', ['Melody', 'Drums'], 0, 116, 16, 1]
];
// toggles: [name, short, label, initial]
const TOGGLES = [
	['Sync', 'Sync', 'Sync', 1], ['Deja T', 'Deja T', 'T', 0], ['Deja X', 'Deja X', 'X', 0], ['Lock', 'Lock', 'Lock', 0],
	['V1', 'V1', '1', 1], ['V2', 'V2', '2', 1], ['V3', 'V3', '3', 1]
];
const MENUS = [
	// 0-2 are Marbles; from 3 on, patterns computed by the engine
	['T Model', 'T Model', ['Coin', 'Divide', 'Pattern', 'Euclid', 'Sieve', 'Necklace', 'De Bruijn', 'Partition', 'Markov', 'Composition'], 0],
	['Clock', 'Clock', ['1/4', '1/8', '1/16', '1/32'], 2],
	['Scale', 'Scale', ['Live', 'Major', 'Minor', 'Penta', 'Gamelan', 'Bhairav', 'Shree', 'Sieve 7', 'Sieve 8', 'Sieve 3·4', 'Sieve 3·5', 'Sieve 4·5', 'Sieve 4·7', 'Sieve 5·7'], 0]
];
const KEYS = ['T_Model', 'T_Range', 'Sync', 'Clock', 'Rate', 'T_Bias', 'Jitter', 'Gate', 'Deja_T', 'Deja_X', 'Lock',
	'Deja_vu', 'Length', 'Scale', 'X_Range', 'Spread', 'X_Bias', 'Steps', 'X_Mode', 'Output', 'Octave', 'Y_Vel',
	'V1', 'V2', 'V3', 'Fill', 'P_Length', 'P_Rotate', 'Seed'];
const PARTS = [1, 2, 3, 4, 5, 6, 7, 8];   // v3: durations allowed in the model Composition
const KEYS3 = PARTS.map(p => 'Part_' + p).concat('Hits', 'Walk');
const BANKS = [
	['T', ['Rate', 'T Bias', 'Jitter', 'Deja vu', 'Length', 'Gate', 'T Model', 'T Range']],
	['X', ['Spread', 'X Bias', 'Steps', 'Scale', 'X Range', 'X Mode', 'Octave', 'Y Vel']],
	['Play', ['Sync', 'Clock', 'Output', 'Lock', 'Deja T', 'Deja X']],
	['Voices', ['V1', 'V2', 'V3']],
	['Pattern', ['Fill', 'P Length', 'P Rotate', 'Seed', 'Gate', 'T Model', 'T Range', 'Clock']],
	['Compose', ['Fill', 'P Length', 'P Rotate', 'Seed', 'Hits', 'Walk', 'Gate', 'Lock']],   // v3
	['Parts', PARTS.map(p => 'Part ' + p)]
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const R = {
	panBG: [[0, 0, 818, 169], [0, 0, 818, 169]],
	panA1: [[2, 2, 204, 165], null], panA2: [[210, 2, 116, 165], null], panA3: [[330, 2, 200, 165], null],
	panA4: [[534, 2, 128, 165], null],
	panB1: [null, [2, 2, 250, 165]], panB2: [null, [256, 2, 120, 165]], panB3: [null, [380, 2, 150, 165]],
	panB4: [null, [534, 2, 128, 165]],
	lbl_t: [[8, 4, 80, 16], null], lbl_dv: [[216, 4, 60, 16], null], lbl_x: [[336, 4, 60, 16], null],
	lbl_out: [[540, 4, 60, 16], null], lbl_act: [null, [8, 4, 120, 16]], lbl_dv2: [null, [262, 4, 60, 16]],
	lbl_dist: [null, [386, 4, 100, 16]], lbl_macro: [null, [540, 4, 60, 16]],
	'T Model': [[8, 22, 92, 16], null], Sync: [[158, 22, 44, 16], null],
	'T Range': [[8, 42, 92, 16], null], Clock: [[104, 22, 50, 16], null],
	Fill: [[8, 64, 46, 48], [590, 92, 46, 48]], 'P Length': [[56, 64, 46, 48], null], 'P Rotate': [[104, 64, 46, 48], null],
	New: [[8, 117, 60, 16], [768, 4, 42, 15]], pattern: [[74, 115, 128, 19], [120, 2, 128, 19]], RateN: [[104, 41, 50, 20], null], lbl_bpm: [[156, 42, 40, 16], null],
	Rate: [[8, 64, 46, 48], [540, 22, 46, 48]], 'T Bias': [[56, 64, 46, 48], [590, 92, 46, 48]],
	Jitter: [[104, 64, 46, 48], null], Gate: [[152, 64, 46, 48], null],
	status: [[8, 140, 194, 16], [8, 148, 238, 16]],
	'Deja T': [[216, 22, 30, 16], [272, 124, 40, 16]], 'Deja X': [[250, 22, 30, 16], [320, 124, 40, 16]],
	Lock: [[284, 22, 36, 16], [272, 100, 88, 18]],
	'Deja vu': [[216, 44, 50, 48], [266, 26, 50, 48]], Length: [[268, 44, 50, 48], [318, 26, 50, 48]],
	Scale: [[336, 22, 96, 16], [386, 128, 138, 16]], 'X Range': [[436, 22, 88, 16], null],
	Spread: [[336, 44, 46, 48], [590, 22, 46, 48]], 'X Bias': [[384, 44, 46, 48], null],
	Steps: [[432, 44, 46, 48], [540, 92, 46, 48]], 'X Mode': [[482, 44, 42, 48], null],
	scalename: [[336, 100, 190, 16], [386, 108, 138, 16]],
	Output: [[540, 22, 116, 16], null], Octave: [[540, 44, 46, 48], null], 'Y Vel': [[590, 44, 46, 48], null],
	V1: [[540, 100, 26, 16], null], V2: [[570, 100, 26, 16], null], V3: [[600, 100, 26, 16], null],
	Launchpad: [[540, 140, 116, 16], [386, 148, 138, 15]],
	UI: [[618, 4, 40, 15], [618, 4, 40, 15]],
	act: [null, [8, 22, 238, 124]], dist: [null, [386, 22, 138, 82]]
};
// v3: Composition panel, the same in both layouts
Object.entries({
	panV3: [668, 2, 148, 165], lbl_comp: [674, 4, 90, 16], blocks: [674, 22, 136, 30], compinfo: [672, 53, 142, 16],
	lbl_parts: [672, 70, 100, 16], lbl_hits: [672, 106, 40, 16], Hits: [714, 107, 96, 15], lbl_walk: [672, 125, 40, 16], Walk: [714, 126, 96, 15],
	comphint: [672, 146, 142, 16]
}).forEach(([k, r]) => { R[k] = [r, r]; });
PARTS.forEach((p, i) => { R['Part ' + p] = [0, 1].map(() => [674 + i * 17, 87, 16, 15]); });
// objects that share a place: 0 = models of Marbles, 1 = pattern models, -1 = always
const BANK = k => ['Rate', 'T Bias', 'Jitter'].includes(k) ? 0 : ['Fill', 'P Length', 'P Rotate', 'New', 'pattern', 'RateN', 'lbl_bpm'].includes(k) ? 1 : -1;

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

	// engine and Marbles
	const en = P.obj('v8 rq_engine.js', 400, 300), mb = P.obj('vb.mi.mrbls~', 20, 400);
	P.link(en, 0, mb, 0);
	const td0 = P.obj('live.thisdevice', 400, 240), ini0 = P.msg('init', 400, 268);
	P.link(td0, 0, ini0, 0); P.link(ini0, 0, en, 0);
	// clock from Live's transport: one impulse at every wrap of the chosen phasor~ (outlet 2: clk, clock)
	const ck = P.obj('route clk clock xyclk', 400, 360);
	P.link(en, 2, ck, 0); P.link(ck, 0, mb, 0);
	const sel = P.obj('selector~ 4 3', 20, 300);
	['4n', '8n', '16n', '32n'].forEach((n, i) => { const ph = P.obj(`phasor~ ${n} @lock 1`, 20 + i * 140, 240); P.link(ph, 0, sel, i + 1); });
	P.link(ck, 1, sel, 0);
	const dl = P.obj('delta~', 20, 330), lt = P.obj('<~ 0.', 20, 360);
	P.link(sel, 0, dl, 0); P.link(dl, 0, lt, 0); P.link(lt, 0, mb, 0);
	// pattern models: t2 clocks X1-X3 (one signal vector later, so the loop is legal)
	const sxy = P.obj('send~ ---rqxy', 20, 450), rxy = P.obj('receive~ ---rqxy', 200, 360);
	P.link(mb, 1, sxy, 0); P.link(rxy, 0, mb, 9); P.link(ck, 2, mb, 9);
	// gates: rising edge of t1, t2, t3 -> sample X1/X2/X3 and Y -> "trig v x y" to the engine
	for (let v = 0; v < 3; v++) {
		const x0 = 20 + v * 200, y0 = 480;
		const eg = P.obj('edge~', x0, y0), tr = P.obj(v === 1 ? 't b b b b b b' : 't b b b', x0, y0 + 30);
		const sx = P.obj('snapshot~', x0 + 60, y0 + 60), sy = P.obj('snapshot~', x0 + 130, y0 + 60);
		const mv = P.msg(String(v), x0, y0 + 60), pk = P.obj('pack 0 0. 0.', x0, y0 + 90), pt = P.obj('prepend trig', x0, y0 + 120);
		P.link(mb, v, eg, 0); P.link(eg, 0, tr, 0);
		P.link(mb, 4 + v, sx, 0); P.link(mb, 3, sy, 0);
		P.link(tr, 2, sy, 0); P.link(tr, 1, sx, 0); P.link(tr, 0, mv, 0);
		P.link(sy, 0, pk, 2); P.link(sx, 0, pk, 1); P.link(mv, 0, pk, 0); P.link(pk, 0, pt, 0); P.link(pt, 0, en, 0);
		if (v === 1) {   // before the trig: where the transport is, then X1 and X3 at this step
			const tp = P.obj('transport', 700, 480), ptk = P.obj('prepend ticks', 700, 510);
			P.link(tr, 5, tp, 0); P.link(tp, 7, ptk, 0); P.link(ptk, 0, en, 0);
			const s1 = P.obj('snapshot~', 700, 560), s3 = P.obj('snapshot~', 790, 560), px = P.obj('pack 0. 0.', 700, 590), pp = P.obj('prepend xs', 700, 620);
			P.link(mb, 4, s1, 0); P.link(mb, 6, s3, 0); P.link(tr, 4, s3, 0); P.link(tr, 3, s1, 0);
			P.link(s3, 0, px, 1); P.link(s1, 0, px, 0); P.link(px, 0, pp, 0); P.link(pp, 0, en, 0);
		}
	}
	// notes out (outlet 1): note p v d | stop
	const nr = P.obj('route note stop', 400, 660), up = P.obj('unpack 0 0 0', 400, 690), mk = P.obj('makenote 100 100', 400, 720);
	const stp = P.msg('stop', 520, 690), pk2 = P.obj('pack 0 0', 400, 750), mf = P.obj('midiformat', 400, 780), mo = P.obj('midiout', 400, 810);
	P.link(en, 1, nr, 0); P.link(nr, 0, up, 0); P.link(up, 2, mk, 2); P.link(up, 1, mk, 1); P.link(up, 0, mk, 0);
	P.link(nr, 1, stp, 0); P.link(stp, 0, mk, 0);
	P.link(mk, 1, pk2, 1); P.link(mk, 0, pk2, 0); P.link(pk2, 0, mf, 0); P.link(mf, 0, mo, 0);
	// incoming MIDI passes through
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
	TABS.forEach((t, i) => {
		const [name, short, items, init, w, h, lines] = t;
		const id = P.tab(name, short, items, init, 900 + i * 150, 260, w, h, 0, lines);
		place(P, id, name); wire(name, id);
	});
	TOGGLES.forEach((t, i) => {
		const id = ltext(P, t[0], t[1], t[2], t[3], 900 + i * 80, 360);
		place(P, id, t[0]); wire(t[0], id);
	});
	MENUS.forEach((m, i) => {
		const id = P.menu(m[0], m[1], m[2], m[3], 900 + i * 150, 440);
		place(P, id, m[0]); wire(m[0], id);
	});
	// Seed: stored with the set, changed by New (and by the Roto-Control); it has no place on the panel
	const seed = P.numbox('Seed', 'Seed', 0, 999, 1, 1200, 360); wire('Seed', seed);
	const bn = P.lbutton('New', 'New', 1300, 360); place(P, bn, 'New');
	const bsel = P.obj('t b', 1300, 390), bms = P.msg('newseed', 1300, 420);   // a click on live.text (button) sends a bang, not 1
	P.link(bn, 0, bsel, 0); P.link(bsel, 0, bms, 0); P.link(bms, 0, en, 0);
	// Rate as a number, for the pattern models (a copy of the dial, not a parameter)
	const rn = P.add({ maxclass: 'number', numinlets: 1, numoutlets: 2, outlettype: ['', 'bang'], parameter_enable: 0,
		minimum: 20, maximum: 300, triangle: 0, fontsize: 10, bgcolor: THEME.field, textcolor: THEME.value, bordercolor: THEME.ctrl,
		patching_rect: [1400, 360, 50, 20], varname: 'RateN' }), rset = P.obj('prepend set', 1400, 330);
	place(P, rn, 'RateN');
	P.link(ctl.Rate, 0, rset, 0); P.link(rset, 0, rn, 0); P.link(rn, 0, ctl.Rate, 0);
	// engine UI messages (outlet 3)
	const ur = P.obj('route status scalename ev dist seed comp compinfo comphint compon', 400, 900);   // the last four: v3
	P.link(ur, 4, seed, 0);
	const pd = P.v8ui('rq_pattern.js', 0, 1120, 940, 128, 19); place(P, P.name(pd, 'pattern'), 'pattern'); P.link(ur, 9, pd, 0); P.link(en, 3, ur, 0);
	[['status', 0], ['scalename', 1]].forEach(([k, o]) => {
		const c = P.comment('', 400 + o * 150, 940, 190, { textcolor: GREY_TXT });
		place(P, P.name(c, k), k);
		const ps = P.obj('prepend set', 400 + o * 150, 920); P.link(ur, o, ps, 0); P.link(ps, 0, c, 0);
	});
	const act = P.v8ui('rq_activity.js', 0, 700, 940, 238, 124); place(P, P.name(act, 'act'), 'act');
	const pev = P.obj('prepend ev', 700, 910); P.link(ur, 2, pev, 0); P.link(pev, 0, act, 0);
	const dist = P.v8ui('rq_dist.js', 0, 960, 940, 138, 82); place(P, P.name(dist, 'dist'), 'dist');
	const pdi = P.obj('prepend dist', 960, 910); P.link(ur, 3, pdi, 0); P.link(pdi, 0, dist, 0);
	// labels
	[['lbl_t', 'T · rhythm'], ['lbl_dv', 'Deja vu'], ['lbl_x', 'X · pitch'], ['lbl_out', 'Output'], ['lbl_act', 'Activity · T1 T2 T3'],
		['lbl_dv2', 'Deja vu'], ['lbl_dist', 'X distribution'], ['lbl_macro', 'Macro'], ['lbl_bpm', 'BPM']]
		.forEach(([k, t], i) => place(P, P.name(P.comment(t, 20 + i * 90, 1060, 80, { textcolor: GREY_TXT }), k), k));
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 1000, 600, 40, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 rq_layout.js', 1000, 660), pla = P.obj('prepend layout', 1000, 630);
	P.link(ui, 0, pla, 0); P.link(pla, 0, lay, 0);
	const plm = P.obj('prepend model', 1100, 630);
	P.link(ctl['T Model'], 0, plm, 0); P.link(plm, 0, lay, 0);
	// Launchpad Mini MK3 through the Live API
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1600, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj('v8 rq_launchpad.js', 1600, 160);
	const td = P.obj('live.thisdevice', 1600, 60), ini = P.msg('init', 1600, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1700, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1800, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	// v3: Composition panel
	P.hi = 2001;
	{
		const X = 2900, pv = P.panel(X, 1100);
		place(P, P.name(pv, 'panV3'), 'panV3');
		P.boxes.unshift(P.boxes.pop());            // in front of the background panel
		PARTS.forEach((p, i) => { const n = 'Part ' + p, id = ltext(P, n, n, String(p), p === 2 || p === 3 ? 1 : 0, X + i * 70, 20); place(P, id, n); wire(n, id); });
		const ht = P.tab('Hits', 'Hits', ['Fill', 'Free'], 0, X, 140, 96, 15), wk = P.tab('Walk', 'Walk', ['Hold', 'Next', 'Rnd'], 1, X + 160, 140, 96, 15);
		place(P, ht, 'Hits'); wire('Hits', ht); place(P, wk, 'Walk'); wire('Walk', wk);
		// grey with the other models
		const ac = P.msg('active $1', X, 240); P.link(ur, 8, ac, 0);
		PARTS.map(p => ctl['Part ' + p]).concat(ht, wk).forEach(id => P.link(ac, 0, id, 0));
		const bl = P.v8ui('rq_blocks.js', 0, X, 940, 136, 30), pc = P.obj('prepend comp', X, 910);
		place(P, P.name(bl, 'blocks'), 'blocks'); P.link(ur, 5, pc, 0); P.link(pc, 0, bl, 0); P.link(ur, 9, bl, 0);
		[['compinfo', 6], ['comphint', 7]].forEach(([k, o], i) => {
			const c = P.comment('', X + 200 + i * 150, 940, 142, { textcolor: GREY_TXT }), ps = P.obj('prepend set', X + 200 + i * 150, 910);
			place(P, P.name(c, k), k); P.link(ur, o, ps, 0); P.link(ps, 0, c, 0);
		});
		[['lbl_comp', 'Composition', BLUE], ['lbl_parts', 'Parts allowed', GREY_TXT], ['lbl_hits', 'Hits', GREY_TXT], ['lbl_walk', 'Walk', GREY_TXT]]
			.forEach(([k, t, c], i) => place(P, P.name(P.comment(t, X + i * 100, 1060, 90, { textcolor: c }), k), k));
	}
	const hi3 = P.hi; P.hi = 0;
	const idFor = k => ctl[k] || ctl[k.replace(/_/g, ' ')];
	const rr = P.obj('route ' + KEYS.concat(KEYS3).join(' ') + ' layout', 1600, 260);
	P.link(lp, 0, rr, 0);
	KEYS.concat(KEYS3).forEach((k, i) => {
		if (i === KEYS.length) P.hi = hi3;
		const id = idFor(k);
		if (!id) throw new Error('no object for key ' + k);
		const pp = P.obj('prepend param ' + k, 2000 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.hi = 0;
	P.link(rr, KEYS.length + KEYS3.length, ui, 0);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr rq_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1600, 320, 100, 22], varname: 'rq_snaps',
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
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, 'cex_midi_RandomSeq', path.resolve(__dirname, '..'));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('mmmm'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(ROOT, 'cex_midi_RandomSeq.amxd'), buf);
	fs.writeFileSync(path.join(ROOT, '_debug_cex_midi_RandomSeq.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	let s = fs.readFileSync(path.join(ROOT, '..', 'cex_instr_Strings', 'other', 'templates', 'layout.js'), 'utf8')
		.replace(/__P__/g, 'rq').replace(/__DEVICE__/g, 'cex_midi_RandomSeq')
		.replace('generated from cex_instr_Strings/other/templates/layout.js: edit the template', 'generated by cex_midi_RandomSeq/other/genera_device.js');
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	// the bank follows T Model: 0 = Marbles, 1 = patterns
	s = s.replace('function loadbang()', 'function model(v) { curBank = Math.round(v) > 2 ? 1 : 0; apply(); }\nfunction loadbang()')
		.replace('(k < 0 || k === curBank)', '(k < 0 || k === curBank || (lay && name === "Rate"))')
		.replace('// Inlet 0: layout <0|1>', '// Inlet 0: layout <0|1> | model <0-9> (the pattern models have their own controls)');
	s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	fs.writeFileSync(path.join(ROOT, 'rq_layout.js'), s, 'utf8');
	console.log('written cex_midi_RandomSeq (' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines, ' + Object.keys(LAYOUT).length + ' layout objects)');
}

write();
