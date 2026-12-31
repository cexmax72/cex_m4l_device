// genera_device.js - cex_midi_Conductor and cex_midi_Part (MIDI effects)
// Generates ../cex_midi_Conductor.amxd, ../cex_midi_Part.amxd, ../cd_layout.js, ../cd_launchpad.js, ../cd_parts.js, ../cd_flow.js, ../cd_mods.js.
// The other scripts (cd_engine.js, cd_chords.js, cd_keys.js, cd_roll.js, cd_part.js, cd_map.js, cd_modview.js, cd_drag.js) are written by hand;
// the modulators of cex_midi_Part are partmod.genexpr (gen~).
// Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand, bring the change into this generator.
// The patcher builder comes from cex_midi_RandomSeq/other/genera_device.js.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/).filter(x => !x.startsWith('@'));
	const c = w[0], n = w.length - 1;
	const tab = {
		'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, n + 1], 't': [1, n], 'metro': [2, 1], 'deferlow': [1, 1],
		'transport': [2, 9], 'cpuclock': [1, 1], 'pipe': [n, n - 1], 'pack': [n, 1], 'unpack': [1, n], 'makenote': [3, 2],
		'midiformat': [7, 1], 'midiin': [1, 1], 'midiout': [1, 0], 'gate': [2, Number(w[1]) || 1], 'switch': [Number(w[1]) + 1, 1],
		's': [1, 0], 'i': [2, 1], 'r': [0, 1], 'expr': [1, 1], '+': [2, 1], '*': [2, 1], '==': [2, 1], 'clip': [3, 1], 'live.thisdevice': [1, 3],
		'phasor~': [2, 1], 'snapshot~': [2, 1], 'live.map': [1, 5], 'opendialog': [1, 2], 'borax': [3, 9], 'counter': [5, 4], 'cex.dragfile': [1, 1]
	};
	if (c === 'v8') {
		const k = { _engine: [1, 5], _layout: [1, 0], _launchpad: [1, 2], _part: [1, 2], _map: [1, 5], _mods: [1, 1] };
		for (const x in k) if (text.includes(x + '.js')) return [k[x][0], k[x][1], new Array(k[x][1]).fill('')];
		throw new Error('unknown v8: ' + text);
	}
	if (!tab[c]) throw new Error('unknown object in the generator: ' + c);
	return [tab[c][0], tab[c][1], new Array(tab[c][1]).fill('')];
}

// ---------- patcher builder ----------
class Patcher {
	constructor(rect, opts = {}) { this.rect = rect; this.opts = opts; this.boxes = []; this.lines = []; this.n = 0; }
	add(box, pres) {
		box.id = 'obj-' + (++this.n);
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
	numbox(name, short, min, max, init, x, y, unit = 0) {
		return this.add({ maxclass: 'live.numbox', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 44, 15], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 1, min, max, init, unit) } });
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

// gen~ with the GenExpr code in one codebox; messages "<param> <value>" go to inlet 0
function genBox(P, code, nin, nout, x, y) {
	const gb = [], gl = [];
	let n = 0;
	const add = b => { b.id = 'obj-' + (++n); gb.push({ box: b }); return b.id; };
	const cb = add({ maxclass: 'codebox', code, fontface: 0, fontname: '<Monospaced>', fontsize: 12.0, numinlets: nin, numoutlets: nout,
		outlettype: new Array(nout).fill(''), patching_rect: [20, 60, 700, 500] });
	for (let i = 0; i < nin; i++) { const id = add({ maxclass: 'newobj', text: 'in ' + (i + 1), numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [20 + i * 80, 20, 30, 22] }); gl.push({ patchline: { source: [id, 0], destination: [cb, i] } }); }
	for (let i = 0; i < nout; i++) { const id = add({ maxclass: 'newobj', text: 'out ' + (i + 1), numinlets: 1, numoutlets: 0, patching_rect: [20 + i * 60, 580, 37, 22] }); gl.push({ patchline: { source: [cb, i], destination: [id, 0] } }); }
	return P.add({ maxclass: 'newobj', text: 'gen~', numinlets: nin, numoutlets: nout, outlettype: new Array(nout).fill('signal'),
		patching_rect: [x, y, 300, 22],
		patcher: { fileversion: 1, appversion: { major: 9, minor: 0, revision: 0, architecture: 'x64', modernui: 1 }, classnamespace: 'dsp.gen',
			rect: [100, 100, 760, 640], default_fontsize: 12.0, default_fontname: 'Arial', gridsize: [15.0, 15.0], boxes: gb, lines: gl } });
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
const TEAL = [0.18, 0.7, 0.55, 1], BLUE = [0.37, 0.69, 0.86, 1], PURPLE = [0.56, 0.53, 0.91, 1], LIGHT = [0.79, 0.79, 0.8, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];
const PARTS = ['Melody', 'Bass', 'Chords', 'Ghost', 'Perc'], PCOL = [TEAL, BLUE, PURPLE, LIGHT, THEME.amber];
const FLOW = ['Density', 'Evolve', 'Breath', 'Drift'];
const P_DENS = [0.5, 0.35, 0.6, 0.25, 0.4], P_VEL = [90, 95, 65, 40, 80], P_OCT = [1, -2, 0, 2, 0];

// controls: [name, kind, short, ...]; the key sent to the engine is the name with _ for spaces
const CTL = [
	['Scale', 'menu', 'Scale', ['Hirajoshi', 'Miyako', 'Ryukyu', 'Maj7', 'Live', 'Iwato', 'In Sen', 'Yo', 'Pelog', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Harm Minor', 'Whole Tone'], 0],
	['Root', 'menu', 'Root', ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'].map(n => 'Root ' + n), 0],
	['Chord Time', 'enum', 'Chord', ['1/2 bar', '1 bar', '2 bars', '4 bars', '8 bars', '16 bars'], 3, { color: TEAL }],
	['Color', 'dial', 'Color', 0, 1, 0.5, { color: TEAL }],
	['Auto Key', 'toggle', 'Auto Key', 'Auto Key', 1],
	...PARTS.map(p => [p, 'toggle', p, p, 1]),
	...PARTS.map((p, i) => [p + ' Density', 'dial', 'Density', 0, 1, P_DENS[i], { color: PCOL[i] }]),
	...PARTS.map((p, i) => [p + ' Velocity', 'dial', 'Velocity', 1, 127, P_VEL[i], { int: 1, unit: 0, color: PCOL[i] }]),
	...PARTS.map((p, i) => [p + ' Oct', 'num', 'Oct', -3, 3, P_OCT[i]]),
	['Density', 'dial', 'Density', 0, 1, 0.7, { color: PURPLE }], ['Evolve', 'dial', 'Evolve', 0, 1, 0.3, { color: PURPLE }],
	['Drift', 'dial', 'Drift', 0, 1, 0.2, { color: PURPLE }], ['Breath', 'dial', 'Breath', 0, 1, 0.4, { color: PURPLE }],
	['Length', 'dial', 'Length', 0.25, 4, 1, { exp: 2.322, color: PURPLE }],
	['Human', 'dial', 'Human', 0, 50, 12, { int: 1, unit: 2, color: PURPLE }],
	['Melody Mode', 'menu', 'Mel Mode', ['Free', 'Up', 'Down', 'Up·Dn', 'Converge', 'Random', 'Pedal', 'Wave', 'Motif', 'Answer', 'Long', 'Canon'], 0],
	['Run', 'toggle', 'Run', 'Run', 1], ['Sync', 'toggle', 'Sync', 'Sync', 1],
	['Step', 'menu', 'Step', ['Step 1/4', 'Step 1/8', 'Step 1/16'], 1],
	['Tempo', 'dial', 'Tempo', 30, 200, 90, { int: 1, unit: 0 }],
	// new ones at the end: the snapshots stored in a set keep their order
	['Progression', 'menu', 'Progr', ['Classic', 'Pedal', 'Falling', 'Rising', 'Wander'], 0],
	['Chord Type', 'menu', 'Ch Type', ['Color', 'Triad', 'Seventh', 'Sus', 'Quartal', 'Open 5ths', 'Cluster', 'Drone'], 0],
	['Key Path', 'menu', 'Key Path', ['Direct', 'Dim 7th', 'Common Tone', 'Mediants', 'Borrowed', 'Bass Walk', 'Mixed'], 0],
	['Bridge', 'tab', 'Bridge', ['1/4', '1/2', '1'], 1],
	['Cadence', 'menu', 'Cadence', ['No cadence', 'Noise', 'Side', 'Noise + Side'], 0]          // v3
];
const KEYS = CTL.map(c => c[0].replace(/ /g, '_'));
const BANKS = [
	['Flow', ['Density', 'Evolve', 'Breath', 'Drift', 'Length', 'Human', 'Melody Mode', 'Color']],
	['Parts', [...PARTS.map(p => p + ' Density'), 'Chord Time', 'Auto Key', 'Run']],
	['Harmony', ['Scale', 'Root', 'Progression', 'Chord Type', 'Color', 'Chord Time', 'Auto Key', 'Melody Mode']],
	['Time · Export', ['Sync', 'Step', 'Tempo', 'Run', 'Length', 'Human', 'Bars', 'Cadence']],
	['Key Path', ['Key Path', 'Bridge', 'Auto Key', 'Root', 'Scale', 'Chord Time', 'Progression', 'Chord Type']]
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const W = 1012, KP = 126, X = 786;          // X: the Export panel; KP: width of the panel Key Path, which moves what is on its right
const R = {
	panBG: [[0, 0, W, 169], [0, 0, W, 169]],
	panA1: [[2, 2, 186, 165], null], panA2: [[192, 2, 284, 165], null], panA3: [[480, 2, 146, 165], null],
	panB1: [null, [2, 2, 276, 165]], panB2: [null, [282, 2, 202, 165]], panB3: [null, [488, 2, 138, 165]],
	panC: [[630, 2, 152, 165], [630, 2, 152, 165]],
	panX: [[X, 2, 98, 165], [X, 2, 98, 165]], lbl_exp: [[X + 4, 4, 90, 16], [X + 4, 4, 90, 16]],
	lbl_bars: [[X + 4, 21, 40, 16], [X + 4, 21, 40, 16]],
	Bars: [[X + 40, 21, 52, 15], [X + 40, 21, 52, 15]],
	lbl_take: [[X + 4, 39, 40, 16], [X + 4, 39, 40, 16]],
	Take: [[X + 40, 39, 52, 15], [X + 40, 39, 52, 15]],
	export: [[X + 6, 57, 48, 18], [X + 6, 57, 48, 18]],
	folder: [[X + 56, 57, 36, 18], [X + 56, 57, 36, 18]],
	text1: [[X + 4, 76, 94, 16], [X + 4, 76, 94, 16]],
	text2: [[X + 4, 89, 94, 16], [X + 4, 89, 94, 16]],
	lbl_drag: [[X + 4, 104, 94, 16], [X + 4, 104, 94, 16]],
	drag: [[X + 6, 119, 86, 45], [X + 6, 119, 86, 45]],
	Progression: [[8, 121, 86, 15], null], 'Chord Type': [[97, 121, 85, 15], null],
	title: [[8, 4, 176, 16], [8, 4, 240, 16]], lbl_parts: [[198, 4, 60, 16], [288, 4, 60, 16]],
	flow: [[486, 4, 138, 16], [494, 4, 130, 16]], lbl_out: [[636, 4, 90, 16], null], lbl_play: [null, [636, 4, 60, 16]],
	Scale: [[8, 22, 104, 15], null], Root: [[116, 22, 66, 15], null],
	chords: [[8, 42, 174, 26], [8, 111, 264, 50]],
	'Chord Time': [[8, 70, 46, 48], null], Color: [[56, 70, 46, 48], null],
	next: [[106, 76, 76, 17], [636, 62, 69, 24]], 'Auto Key': [[106, 97, 76, 17], [636, 90, 69, 24]],
	newkey: [[72, 134, 110, 20], [709, 62, 69, 24]], breathe: [null, [709, 90, 69, 24]],
	timer: [[6, 151, 182, 16], null], notes: [[6, 137, 182, 16], null],
	Density: [[484, 21, 46, 48], null], Evolve: [[530, 21, 46, 48], null], Drift: [[576, 21, 46, 48], null],
	Breath: [[484, 73, 46, 48], null], Length: [[530, 73, 46, 48], null], Human: [[576, 73, 46, 48], null],
	lbl_mel: [[484, 142, 48, 16], [634, 116, 50, 16]], 'Melody Mode': [[532, 143, 88, 15], [686, 117, 92, 15]],
	lbl_cad: [[484, 124, 52, 16], [634, 131, 52, 16]], Cadence: [[532, 125, 88, 15], [686, 133, 92, 14]],
	Run: [[636, 22, 66, 24], [636, 22, 142, 36]], Sync: [[706, 22, 72, 13], null], Step: [[706, 38, 72, 15], null],
	Tempo: [[632, 50, 46, 48], null], lbl_link: [[682, 57, 60, 16], null], Link: [[684, 74, 94, 16], null],
	lbl_this: [[634, 102, 120, 16], null], 'This Track': [[636, 119, 142, 15], null],
	Launchpad: [[636, 145, 142, 16], [636, 149, 142, 15]], UI: [[737, 4, 42, 15], [737, 4, 42, 15]],
	roll: [null, [8, 22, 264, 84]], fparts: [null, [287, 22, 192, 104]], fflow: [null, [494, 22, 126, 141]]
};
PARTS.forEach((p, i) => {
	const x = 197 + i * 55.5, b = 287 + i * 38.9;
	R[p] = [[x, 22, 51, 16], [b, 130, 36.4, 31]];
	R[p + ' Density'] = [[x + 2, 41, 46, 48], null];
	R[p + ' Velocity'] = [[x + 2, 92, 46, 48], null];
	R['lbl_oct' + i] = [[x, 144, 28, 16], null];
	R[p + ' Oct'] = [[x + 25, 145, 24, 15], null];
});

// the panel Key Path: after Harmony, everything on its right moves
const PAST = [190, 280];
for (const k in R) if (k !== 'panBG') R[k] = R[k].map((r, i) => (r && r[0] >= PAST[i] ? [r[0] + KP, ...r.slice(1)] : r));
R.newkey[0] = [198, 134, 110, 20];
Object.assign(R, {
	panK: [[192, 2, 122, 165], [282, 2, 122, 165]], lbl_path: [[196, 4, 90, 16], [286, 4, 90, 16]],
	'Key Path': [[198, 22, 110, 15], [288, 22, 110, 15]], keys: [[198, 42, 110, 46], [288, 42, 110, 80]],
	way: [[193, 91, 120, 16], [283, 125, 120, 16]],
	lbl_bridge: [[196, 111, 40, 16], [286, 146, 40, 16]], Bridge: [[234, 111, 74, 15], [324, 146, 74, 15]]
});

// ---------- helpers shared by the two devices ----------
function tools(P, rects, LAYOUT) {
	const place = (id, key) => {
		const [a, b] = rects[key], box = P.get(id);
		box.varname = box.varname || key;
		box.presentation = 1;
		box.presentation_rect = a || b;
		if (!a) box.hidden = 1;
		LAYOUT[box.varname] = [a, b, -1];
		return id;
	};
	const toggle = (name, short, label, init, x, y, vis = 0) => P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2,
		outlettype: ['', ''], parameter_enable: 1, mode: 1, text: label, texton: label, patching_rect: [x, y, 60, 20], varname: name,
		saved_attribute_attributes: { valueof: P.valueof(name, short, 2, 0, 1, init, 9, { parameter_enum: ['off', 'on'], parameter_invisible: vis }) } });
	const panels = () => Object.keys(rects).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 1300);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(P.name(p, k), k);
	});
	const label = (k, t, x, y, color = GREY_TXT) => place(P.name(P.comment(t, x, y, 120, { textcolor: color }), k), k);
	return { place, toggle, panels, label };
}
// a chain of notes: list <pitch vel dur>, pitch -1 = release
function noteChain(P, mf, x, y) {
	const rt = P.obj('route -1', x, y), st = P.msg('stop', x, y + 30), up = P.obj('unpack 0 0 0', x + 60, y + 30),
		mk = P.obj('makenote 100 100 @repeatmode 1', x, y + 120), pk = P.obj('pack 0 0', x, y + 150);
	P.link(rt, 0, st, 0); P.link(st, 0, mk, 0); P.link(rt, 1, up, 0); P.link(up, 2, mk, 2);
	P.link(mk, 1, pk, 1); P.link(mk, 0, pk, 0); P.link(pk, 0, mf, 0);
	return { rt, st, up, mk };
}

// ---------- cex_midi_Conductor ----------
function conductor() {
	const LAYOUT = {}, P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: W });
	const { place, toggle, panels, label } = tools(P, R, LAYOUT);
	panels();
	const en = P.obj('v8 cd_engine.js', 400, 300);
	const td0 = P.obj('live.thisdevice', 560, 240), ini0 = P.msg('init', 560, 268);
	P.link(td0, 0, ini0, 0); P.link(ini0, 0, en, 0);
	// clock: every 20 ms, in the same (low priority) thread as the script: transport and clock of Max, then "poll"
	const lb = P.obj('loadbang', 20, 20), on = P.msg('1', 20, 50), me = P.obj('metro 20', 20, 80), df = P.obj('deferlow', 20, 110),
		tr = P.obj('t b b b', 20, 140), tp = P.obj('transport', 120, 180), cc = P.obj('cpuclock', 300, 180), po = P.msg('poll', 20, 180);
	P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, df, 0); P.link(df, 0, tr, 0);
	P.link(tr, 2, cc, 0); P.link(tr, 1, tp, 0); P.link(tr, 0, po, 0); P.link(po, 0, en, 0);
	[[4, 'tempo'], [5, 'sig'], [6, 'state'], [7, 'ticks']].forEach(([o, k], i) => { const p = P.obj('prepend ' + k, 120 + i * 90, 220); P.link(tp, o, p, 0); P.link(p, 0, en, 0); });
	const pc = P.obj('prepend cpu', 480, 220); P.link(cc, 0, pc, 0); P.link(pc, 0, en, 0);
	// events, delayed in the scheduler: part pitch velocity duration | delay
	const pi = P.obj('pipe 0 0 0 0 0', 20, 400), pk = P.obj('pack 0 0 0 0', 20, 430), sp = P.obj('route 0 1 2 3 4', 20, 480);
	P.link(en, 0, pi, 0);
	[3, 2, 1, 0].forEach(i => P.link(pi, i, pk, i));
	P.link(pk, 0, sp, 0);
	// this track: one chain per part, open when the menu This Track says so
	const mf = P.obj('midiformat', 20, 760), mo = P.obj('midiout', 20, 790), mi = P.obj('midiin', 160, 760);
	P.link(mf, 0, mo, 0); P.link(mi, 0, mo, 0);
	const tt = P.menu('This Track', 'Track', ['Nothing', ...PARTS, 'All parts'], 1, 20, 840); place(tt, 'This Track');
	const ttb = P.obj('t i b', 20, 870);
	P.link(tt, 0, ttb, 0);
	// Link: the parts go to the devices cex_midi_Part that listen to the same number
	const lk = P.tab('Link', 'Link', ['1', '2', '3', '4'], 0, 700, 400, 94, 16); place(lk, 'Link');
	const lt = P.obj('t i b', 700, 430), l1 = P.obj('+ 1', 700, 460), gt = P.obj('gate 4', 700, 520), off = P.obj('t b b b b b', 860, 460);
	P.link(lk, 0, lt, 0); P.link(lt, 1, off, 0); P.link(lt, 0, l1, 0); P.link(l1, 0, gt, 0); P.link(pk, 0, gt, 1);
	for (let i = 0; i < 4; i++) P.link(gt, i, P.obj('s cex_conductor' + (i + 1), 700 + i * 130, 560), 0);
	PARTS.forEach((p, i) => { const m = P.msg(i + ' -1 0 0', 860 + i * 70, 490); P.link(off, i, m, 0); P.link(m, 0, gt, 1); });
	const h1 = P.obj('metro 1000', 1100, 400), h2 = P.msg('hello', 1100, 430); P.link(on, 0, h1, 0); P.link(h1, 0, h2, 0); P.link(h2, 0, gt, 1);
	// halt: forget what is in [pipe], release everything
	const ht = P.obj('t b b', 300, 400), cl = P.msg('clear', 300, 430); P.link(en, 2, ht, 0); P.link(ht, 1, cl, 0); P.link(cl, 0, pi, 0); P.link(ht, 0, off, 0);
	for (let i = 0; i < 5; i++) {
		const x = 20 + i * 220, ga = P.obj('gate', x, 540), ex = P.obj(`expr ($i1==${i + 1})||($i1==6)`, x + 40, 510), n = noteChain(P, mf, x, 580);
		P.link(sp, i, ga, 1); P.link(ttb, 0, ex, 0); P.link(ex, 0, ga, 0); P.link(ga, 0, n.rt, 0);
		P.link(n.up, 1, n.mk, 1); P.link(n.up, 0, n.mk, 0);
		P.link(ttb, 1, n.st, 0); P.link(ht, 0, n.st, 0);
	}
	// controls -> engine and Launchpad
	const ctl = {};
	CTL.forEach((c, i) => {
		const [name, kind, short] = c, x = 1300 + (i % 6) * 150, y = 20 + Math.floor(i / 6) * 110;
		let id;
		if (kind === 'menu') id = P.menu(name, short, c[3], c[4], x, y);
		else if (kind === 'dial') id = P.dial(name, short, c[3], c[4], c[5], x, y, c[6] || {});
		else if (kind === 'num') id = P.numbox(name, short, c[3], c[4], c[5], x, y);
		else if (kind === 'tab') id = P.tab(name, short, c[3], c[4], x, y, 134, 17);
		else if (kind === 'toggle') id = toggle(name, short, c[3], c[4], x, y);
		else if (kind === 'enum') {
			id = P.dial(name, short, 0, c[3].length - 1, c[4], x, y, c[5]);
			Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: c[3] });
		}
		ctl[name] = id;
		place(id, name);
		const pp = P.obj('prepend ' + KEYS[i], x, y + 60);
		P.link(id, 0, pp, 0); P.link(pp, 0, en, 0);
	});
	// Tempo is used only without Sync
	const nt = P.obj('== 0', 1150, 620), ac = P.obj('prepend active', 1150, 650); P.link(ctl.Sync, 0, nt, 0); P.link(nt, 0, ac, 0); P.link(ac, 0, ctl.Tempo, 0);
	// buttons: a click on live.text (button) sends a bang
	[['next', 'Next chord'], ['newkey', 'New key'], ['breathe', 'Breathe']].forEach(([k, t], i) => {
		const b = P.lbutton(k, t, 1150 + i * 90, 700), tb = P.obj('t b', 1150 + i * 90, 730), m = P.msg('do ' + k, 1150 + i * 90, 760);
		place(b, k); P.link(b, 0, tb, 0); P.link(tb, 0, m, 0); P.link(m, 0, en, 0);
	});
	// displays
	const ur = P.obj('route names chord notes timer title breath ev state flow keys way', 400, 900);
	P.link(en, 1, ur, 0);
	const ch = P.v8ui('cd_chords.js', 1, 400, 1000, 174, 26); place(P.name(ch, 'chords'), 'chords'); P.link(ch, 0, en, 0);
	const ro = P.v8ui('cd_roll.js', 0, 700, 1000, 300, 84); place(P.name(ro, 'roll'), 'roll');
	[['names', 0, ch], ['chord', 1, ch], ['breath', 5, ro], ['ev', 6, ro]].forEach(([k, o, d], i) => { const p = P.obj('prepend ' + k, 400 + i * 120, 940); P.link(ur, o, p, 0); P.link(p, 0, d, 0); });
	const ky = P.v8ui('cd_keys.js', 1, 2000, 1400, 110, 80), kp = P.obj('prepend keys', 2000, 1370), wy = label('way', '', 2200, 1400, LIGHT_TXT), wp = P.obj('prepend set', 2200, 1370);
	place(P.name(ky, 'keys'), 'keys'); P.link(ur, 9, kp, 0); P.link(kp, 0, ky, 0); P.link(ky, 0, en, 0); P.link(ur, 10, wp, 0); P.link(wp, 0, wy, 0);
	P.get(wy).textjustification = 1;
	const rc = P.msg('clear', 900, 970); P.link(ht, 0, rc, 0); P.link(rc, 0, ro, 0);
	[['notes', 2, LIGHT_TXT], ['timer', 3, GREY_TXT], ['title', 4, TEAL], ['flow', 8, PURPLE]].forEach(([k, o, c], i) => {
		const t = label(k, k === 'title' ? 'Harmony' : k === 'flow' ? 'Flow' : '', 1050 + i * 200, 1000, c), p = P.obj('prepend set', 1050 + i * 200, 940);
		P.link(ur, o, p, 0); P.link(p, 0, t, 0);
	});
	const faders = (file, key, list, x) => {
		const f = P.v8ui(file, 1, x, 1120, 170, 104), r = P.obj('route ' + list.map(n => n.replace(/ /g, '_')).join(' '), x, 1240);
		place(P.name(f, key), key); P.link(f, 0, r, 0);
		list.forEach((n, i) => { const p = P.obj('prepend show ' + i, x + i * 110, 1090); P.link(ctl[n], 0, p, 0); P.link(p, 0, f, 0); P.link(r, i, ctl[n], 0); });
	};
	// Export: files from the engine, played at once without the transport
	[['Bars', ['4', '8', '16', '32', '64', '128'], 2]].forEach(([n, l, v]) => { const m = P.menu(n, n, l, v, 2000, 1000), p = P.obj('prepend ' + n, 2000, 1030); place(m, n); P.link(m, 0, p, 0); P.link(p, 0, en, 0); });
	const tk = P.numbox('Take', 'Take', 1, 999, 1, 2140, 1000), tkp = P.obj('prepend Take', 2140, 1030); place(tk, 'Take'); P.link(tk, 0, tkp, 0); P.link(tkp, 0, en, 0);
	const ex = P.lbutton('export', 'Export', 2240, 1000), ext = P.obj('t b', 2240, 1030), exm = P.msg('do export', 2240, 1060); place(ex, 'export'); P.link(ex, 0, ext, 0); P.link(ext, 0, exm, 0); P.link(exm, 0, en, 0);
	const fo = P.lbutton('folder', 'Folder', 2340, 1000), fot = P.obj('t b', 2340, 1030), od = P.obj('opendialog fold', 2340, 1090), odp = P.obj('prepend folder', 2340, 1120), odc = P.msg('nofolder', 2460, 1120);
	place(fo, 'folder'); P.link(fo, 0, fot, 0); P.link(fot, 0, od, 0); P.link(od, 0, odp, 0); P.link(odp, 0, en, 0); P.link(od, 1, odc, 0); P.link(odc, 0, en, 0);
	const xr = P.obj('route ask path text1 text2 take on drag', 2240, 1180), xa = P.obj('t b', 2240, 1210), xs = P.obj('prepend set', 2340, 1210);
	P.link(en, 4, xr, 0); P.link(xr, 0, xa, 0); P.link(xa, 0, od, 0); P.link(xr, 4, tk, 0);
	const fp = P.add({ maxclass: 'newobj', text: 'pattr cd_folder', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [2340, 1240, 100, 22], varname: 'cd_folder',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Export Folder', parameter_shortname: 'Folder', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const fps = P.obj('prepend savedfolder', 2340, 1270); P.link(xr, 1, xs, 0); P.link(xs, 0, fp, 0); P.link(fp, 0, fps, 0); P.link(fps, 0, en, 0);
	// dragging a part onto a track of Live
	const dg = P.v8ui('cd_drag.js', 1, 2640, 1240, 86, 45), xo = P.obj('prepend on', 2640, 1210), xf = P.obj('prepend drag', 2760, 1210), df2 = P.obj('cex.dragfile', 2760, 1240),
		dr = P.obj('route temp drop', 2760, 1270), dt = P.obj('prepend tempfolder', 2760, 1300), dd = P.obj('prepend drop', 2900, 1300), tm = P.msg('temp cex_conductor', 2900, 1210);
	place(P.name(dg, 'drag'), 'drag'); P.link(xr, 5, xo, 0); P.link(xo, 0, dg, 0); P.link(dg, 0, en, 0); P.link(xr, 6, xf, 0); P.link(xf, 0, df2, 0);
	P.link(df2, 0, dr, 0); P.link(dr, 0, dt, 0); P.link(dt, 0, en, 0); P.link(dr, 1, dd, 0); P.link(dd, 0, dg, 0); P.link(td0, 0, tm, 0); P.link(tm, 0, df2, 0);
	[['text1', 2, 'Press Export:', LIGHT_TXT], ['text2', 3, 'a file per part', GREY_TXT]].forEach(([k, o, s, c], i) => { const l = label(k, s, 2440 + i * 100, 1300, c), p = P.obj('prepend set', 2440 + i * 100, 1270); P.link(xr, o, p, 0); P.link(p, 0, l, 0); });
	P.link(en, 3, gt, 1);                                            // Evolve, Breath and chord for the modulators of cex_midi_Part
	faders('cd_parts.js', 'fparts', PARTS.map(p => p + ' Density'), 400);
	faders('cd_flow.js', 'fflow', FLOW, 1050);
	[['lbl_parts', 'Parts', BLUE], ['lbl_out', 'Time · Out'], ['lbl_play', 'Play'], ['lbl_exp', 'Export MIDI', TEAL], ['lbl_bars', 'Bars'], ['lbl_take', 'Take'], ['lbl_drag', 'Drag to a track'], ['lbl_mel', 'Melody'], ['lbl_cad', 'Cadence'], ['lbl_path', 'Key Path', TEAL], ['lbl_bridge', 'Bridge'],
		['lbl_link', 'Link'], ['lbl_this', 'This track plays'], ...PARTS.map((p, i) => ['lbl_oct' + i, 'Oct'])].forEach(([k, t, c], i) => label(k, t, 20 + i * 90, 1260, c));
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 1600, 900, 40, 15, 1); place(ui, 'UI');
	const pla = P.obj('prepend layout', 1600, 930), lay = P.obj('v8 cd_layout.js', 1600, 960);
	P.link(ui, 0, pla, 0); P.link(pla, 0, lay, 0);
	// Launchpad Mini MK3 through the Live API
	const lpOn = toggle('Launchpad', 'LP', 'Launchpad', 0, 2300, 20, 1); place(lpOn, 'Launchpad');
	const lp = P.obj('v8 cd_launchpad.js', 2300, 160), td = P.obj('live.thisdevice', 2400, 60), ini = P.msg('init', 2400, 90), pen = P.obj('prepend enable', 2300, 60);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	P.link(pla, 0, lp, 0);
	const ps = P.obj('prepend state', 2300, 120); P.link(ur, 7, ps, 0); P.link(ps, 0, lp, 0);
	const rr = P.obj('route ' + KEYS.join(' ') + ' layout do', 2300, 260);
	P.link(lp, 0, rr, 0);
	CTL.forEach((c, i) => { const p = P.obj('prepend param ' + KEYS[i], 2700 + (i % 5) * 190, 100 + Math.floor(i / 5) * 30); P.link(ctl[c[0]], 0, p, 0); P.link(p, 0, lp, 0); P.link(rr, i, ctl[c[0]], 0); });
	P.link(rr, KEYS.length, ui, 0);
	const pdo = P.obj('prepend do', 2300, 290); P.link(rr, KEYS.length + 1, pdo, 0); P.link(pdo, 0, en, 0);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr cd_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [2300, 330, 100, 22], varname: 'cd_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 2300, 360);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	applyTheme(P);
	Object.assign(P.get(ex), { bgcolor: THEME.amber, activebgcolor: THEME.amber, textcolor: THEME.onText, activetextcolor: THEME.onText });
	PARTS.forEach((p, i) => { const b = P.get(ctl[p]); b.bgoncolor = b.activebgoncolor = PCOL[i]; });   // every part has its colour
	return { P, LAYOUT };
}

// ---------- cex_midi_Part ----------
const DIVS = [['1/16', 0.25], ['1/8T', 1 / 3], ['1/8', 0.5], ['1/4T', 2 / 3], ['1/8D', 0.75], ['1/4', 1], ['1/4D', 1.5], ['1/2', 2],
	['1 bar', -1], ['2 bars', -2], ['4 bars', -4], ['8 bars', -8], ['16 bars', -16]];
const SOURCES = ['LFO', 'Random', 'Envelope', 'Velocity', 'Pitch', 'Evolve', 'Breath', 'Chord', 'Side'], SRC0 = [0, 1, 2, 0, 6, 5, 3, 4];
// [name, kind, short, gen~ parameter, ...]
const MODS = [
	['LFO Shape', 'menu', 'LFO', 'lsh', ['Sine', 'Triangle', 'Ramp up', 'Ramp down', 'Square'], 0],
	['LFO Sync', 'toggle', 'LFO Sync', 'lsy', 'Sync', 1],
	['LFO Rate', 'dial', 'Rate', 'lrt', 0.01, 20, 0.25, { exp: 4, unit: 3, color: THEME.amber }],
	['LFO Div', 'enum', 'Rate', 'ldiv', DIVS.map(d => d[0]), 8, { color: THEME.amber }],
	['LFO Phase', 'dial', 'Phase', 'lph', 0, 360, 0, { int: 1, unit: 0, color: THEME.amber }],
	['Rnd Type', 'menu', 'Random', 'rty', ['Walk', 'Steps', 'Lorenz'], 0],
	['Rnd Sync', 'toggle', 'Rnd Sync', 'rsy', 'Sync', 0],
	['Rnd Rate', 'dial', 'Rate', 'rrt', 0.01, 20, 0.5, { exp: 4, unit: 3, color: TEAL }],
	['Rnd Div', 'enum', 'Rate', 'rdiv', DIVS.map(d => d[0]), 7, { color: TEAL }],
	['Rnd Smooth', 'dial', 'Smooth', 'rsm', 0, 1, 0.6, { color: TEAL }],
	['Env Mode', 'menu', 'Envelope', 'emd', ['On notes', 'Gate', 'On chords'], 0],
	['Env Loop', 'toggle', 'Env Loop', 'elp', 'Loop', 0],
	['Attack', 'dial', 'Attack', 'eat', 1, 10000, 20, { exp: 4, unit: 2, color: PURPLE }],
	['Decay', 'dial', 'Decay', 'edc', 10, 20000, 1200, { exp: 4, unit: 2, color: PURPLE }]
];
const PART_BANKS = [
	['Part', ['Part', 'Link', 'Transp', 'Velo', 'Amount', 'Env Mode', 'Env Loop']],
	['Modulators', ['LFO Shape', 'LFO Rate', 'LFO Phase', 'Rnd Type', 'Rnd Rate', 'Rnd Smooth', 'Attack', 'Decay']],
	['Sync', ['LFO Sync', 'LFO Div', 'Rnd Sync', 'Rnd Div']],
	['Map Depth', [1, 2, 3, 4, 5, 6, 7, 8].map(n => 'Depth ' + n)],
	['Map Source', [1, 2, 3, 4, 5, 6, 7, 8].map(n => 'Source ' + n)]
];
// modulators and the 8 Map slots; notes: [object, outlet] of pitch and velocity as they leave, mod: Evolve Breath Chord Side from the Conductor
function partMods(P, place, label, toggle, n, mod) {
	const g = genBox(P, fs.readFileSync(path.join(__dirname, 'partmod.genexpr'), 'utf8'), 1, 11, 1100, 560);
	const send = (src, o, par, x, y) => { const p = P.obj('prepend ' + par, x, y); P.link(src, o, p, 0); P.link(p, 0, g, 0); };
	const ph = P.obj('phasor~ 4n @lock 1', 1100, 520); P.link(ph, 0, g, 0);
	const js = P.obj('v8 cd_mods.js', 1500, 420); P.link(js, 0, g, 0);
	MODS.forEach(([name, kind, short, par, ...a], i) => {
		const x = 1100 + (i % 7) * 130, y = 20 + Math.floor(i / 7) * 120, color = (a[a.length - 1] || {}).color;
		const id = kind === 'menu' ? P.menu(name, short, a[0], a[1], x, y) : kind === 'toggle' ? toggle(name, short, a[0], a[1], x, y)
			: kind === 'dial' ? P.dial(name, short, a[0], a[1], a[2], x, y, a[3]) : P.dial(name, short, 0, a[0].length - 1, a[1], x, y, { color });
		if (kind === 'enum') Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: a[0] });
		place(id, name);
		if (kind === 'enum') { const p = P.obj('prepend ' + par, x, y + 60); P.link(id, 0, p, 0); P.link(p, 0, js, 0); } else send(id, 0, par, x, y + 60);
		if (name === 'LFO Sync' || name === 'Rnd Sync') { const p = P.obj('prepend ' + (name[0] === 'L' ? 'lsync' : 'rsync'), x, y + 85); P.link(id, 0, p, 0); P.link(p, 0, js, 0); }
		if (name === 'LFO Rate' || name === 'Rnd Div') P.get(id).hidden = 1;
	});
	// song position and bar, in the scheduler
	const lb = P.obj('loadbang', 1100, 280), on = P.msg('1', 1100, 305), me = P.obj('metro 20', 1100, 330), tp = P.obj('transport', 1100, 360), po = P.obj('expr $f1/480.', 1300, 400), ba = P.obj('expr $f1*4./$f2', 1200, 400);
	P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, tp, 0); P.link(tp, 7, po, 0); send(po, 0, 'pos', 1300, 430); P.link(tp, 5, ba, 0); send(ba, 0, 'bar', 1200, 430);
	// notes: velocity, pitch, how many are held, one more at every attack
	const bx = P.obj('borax', 700, 520), sl = P.obj('route 0', 900, 600), tv = P.obj('t b f', 900, 630), co = P.obj('counter 0 1000000', 900, 690), vs = P.obj('expr $f1/127.', 960, 660), pp = P.obj('expr ($f1-60.)/36.', 780, 660), cp = P.obj('clip -1. 1.', 780, 690);
	P.link(n.mk, 1, bx, 1); P.link(n.mk, 0, bx, 0);
	P.link(bx, 4, sl, 0); P.link(sl, 1, tv, 0); P.link(tv, 1, vs, 0); P.link(tv, 0, co, 0); P.link(bx, 3, pp, 0); P.link(pp, 0, cp, 0);
	send(bx, 2, 'hld', 700, 730); send(cp, 0, 'pit', 780, 730); send(co, 0, 'trg', 880, 730); send(vs, 0, 'vel', 980, 730);
	const um = P.obj('unpack 0. 0. 0. 0.', 700, 780); P.link(mod[0], mod[1], um, 0); ['evo', 'bre', 'chd', 'sid'].forEach((k, i) => send(um, i, k, 700 + i * 90, 810));
	// display
	const vw = P.v8ui('cd_modview.js', 0, 1500, 700, 214, 37); place(P.name(vw, 'modview'), 'modview');
	const qm = P.obj('metro 33', 1500, 560), tb = P.obj('t b b b', 1500, 585), pk = P.obj('pack 0. 0. 0.', 1500, 640), pv = P.obj('prepend v', 1500, 670);
	P.link(on, 0, qm, 0); P.link(qm, 0, tb, 0); P.link(pk, 0, pv, 0); P.link(pv, 0, vw, 0);
	for (let c = 0; c < 3; c++) { const sn = P.obj('snapshot~', 1500 + c * 80, 612); P.link(g, 8 + c, sn, 0); P.link(tb, 2 - c, sn, 0); P.link(sn, 0, pk, c); }
	// the 8 slots (live.modulate~ keeps its target with the set)
	const am = P.numbox('Amount', 'Amount', 0, 100, 100, 1900, 20, 5), as = P.obj('* 0.01', 1900, 50); place(am, 'Amount'); P.link(am, 0, as, 0); send(as, 0, 'amt', 1900, 80);
	const mp = P.obj('v8 cd_map.js', 1900, 200), td = P.obj('live.thisdevice', 1900, 140), ini = P.msg('init', 1900, 170); P.link(td, 0, ini, 0); P.link(ini, 0, mp, 0);
	const R8 = [0, 1, 2, 3, 4].map(i => { const q = P.obj('route 1 2 3 4 5 6 7 8', 1900 + i * 200, 240); P.link(mp, i, q, 0); return q; });
	for (let c = 0; c < 8; c++) {
		const k = c + 1, x = 1900 + c * 260, y = 300;
		const lm = P.obj('live.map', x, y), lmod = P.add({ maxclass: 'newobj', text: 'live.modulate~', numinlets: 2, numoutlets: 1, outlettype: [''], patching_rect: [x, y + 120, 100, 22], saved_object_attributes: { _persistence: 1 } });
		P.link(g, c, lmod, 0); P.link(R8[0], c, lm, 0); P.link(R8[1], c, lmod, 1); P.link(R8[3], c, lmod, 0);
		[[lm, 1, 'picked ', 0], [lm, 3, 'mapping ', 110], [lmod, 0, 'cur ', 0]].forEach(([s, o, t, dx], i) => { const p = P.obj('prepend ' + t + k, x + dx, i === 2 ? y + 150 : y + 30); P.link(s, o, p, 0); P.link(p, 0, mp, 0); });
		const b = P.lbutton('map' + k, String(k), x, y + 200), pc = P.obj('t b', x, y + 230), pm = P.msg('click ' + k + ' 1', x, y + 260); place(b, 'map' + k); P.link(b, 0, pc, 0); P.link(pc, 0, pm, 0); P.link(pm, 0, mp, 0);
		['bgcolor', 'activebgcolor'].forEach((s, i) => { const p = P.obj('prepend ' + s, x + 80 + i * 90, y + 200); P.link(R8[4], c, p, 0); P.link(p, 0, b, 0); });
		const nm = label('name' + k, 'Map', x, y + 290, LIGHT_TXT), ps = P.obj('prepend set', x + 130, y + 290); P.link(R8[2], c, ps, 0); P.link(ps, 0, nm, 0);
		const so = P.menu('Source ' + k, 'Source ' + k, SOURCES, SRC0[c], x, y + 330), sp = P.obj('prepend setsrc ' + k, x + 130, y + 330); place(so, 'Source ' + k); send(so, 0, 's' + k, x, y + 355); P.link(so, 0, sp, 0); P.link(sp, 0, mp, 0);
		const de = P.numbox('Depth ' + k, 'Depth ' + k, -100, 100, 50, x, y + 400, 5), ds = P.obj('* 0.01', x, y + 425); place(de, 'Depth ' + k); P.link(de, 0, ds, 0); send(ds, 0, 'd' + k, x, y + 450);
	}
}
function part() {
	const RP = { panBG: [[0, 0, 664, 169], null], panA2: [[182, 2, 226, 165], null], panA3: [[412, 2, 250, 165], null], panA1: [[2, 2, 176, 165], null], lbl_part: [[8, 4, 140, 16], null], led: [[162, 6, 11, 11], null],
		Part: [[8, 22, 164, 32], null], lbl_link: [[6, 59, 60, 16], null], Link: [[8, 75, 74, 16], null],
		Transp: [[84, 58, 46, 48], null], Velo: [[128, 58, 46, 48], null], found: [[6, 110, 168, 16], null], roll: [[8, 129, 164, 32], null],
		lbl_mod: [[186, 4, 100, 16], null], lbl_map: [[416, 4, 130, 16], null], lbl_amt: [[558, 4, 50, 16], null], Amount: [[610, 4, 46, 15], null], modview: [[188, 124, 214, 37], null] };
	[['LFO', 'lbl_lfo', 'LFO Shape', 'LFO Sync', ['LFO Rate', 'LFO Div'], 'LFO Phase'], ['Random', 'lbl_rnd', 'Rnd Type', 'Rnd Sync', ['Rnd Rate', 'Rnd Div'], 'Rnd Smooth'],
		['Envelope', 'lbl_env', 'Env Mode', 'Env Loop', ['Attack'], 'Decay']].forEach(([, l, m, s, d, e], i) => {
		const x = 188 + i * 74;
		RP[l] = [[x - 2, 20, 70, 16], null]; RP[m] = [[x, 36, 66, 15], null]; RP[s] = [[x, 54, 66, 14], null];
		d.forEach(k => { RP[k] = [[x - 5, 71, 42, 48], null]; }); RP[e] = [[x + 30, 71, 42, 48], null];
	});
	for (let i = 0; i < 8; i++) {
		const x = 417 + (i >> 2) * 122, y = 24 + (i % 4) * 35.5, k = i + 1;
		RP['slot' + k] = [[x, y, 118, 33], null]; RP['map' + k] = [[x + 3, y + 2, 17, 13], null]; RP['name' + k] = [[x + 20, y, 99, 16], null];
		RP['Source ' + k] = [[x + 3, y + 17, 64, 15], null]; RP['Depth ' + k] = [[x + 71, y + 17, 44, 15], null];
	}
	const P = new Patcher([60, 80, 900, 700], { openinpresentation: 1, devicewidth: 664 });
	const { place, panels, label, toggle } = tools(P, RP, {});
	for (let i = 1; i <= 8; i++) { const p = P.panel(20 + i * 70, 1400); Object.assign(P.get(p), { bgcolor: [0.225, 0.225, 0.235, 1], rounded: 3 }); place(P.name(p, 'slot' + i), 'slot' + i); }
	panels();
	[['lbl_mod', 'Modulators', LIGHT_TXT], ['lbl_map', 'Map · 8 parameters'], ['lbl_amt', 'Amount'], ['lbl_lfo', 'LFO', THEME.amber], ['lbl_rnd', 'Random', TEAL], ['lbl_env', 'Envelope', PURPLE]].forEach(([k, t, c], i) => label(k, t, 20 + i * 130, 1500, c));
	label('lbl_part', 'Part from Conductor', 20, 640, TEAL); label('lbl_link', 'Link', 160, 640);
	const pt = P.tab('Part', 'Part', PARTS, 0, 300, 20, 164, 32, 0, 2); place(pt, 'Part');
	const lk = P.tab('Link', 'Link', ['1', '2', '3', '4'], 0, 20, 20, 74, 16); place(lk, 'Link');
	const tr = P.dial('Transp', 'Transp', -24, 24, 0, 500, 20, { int: 1, unit: 7, color: TEAL }), ve = P.dial('Velo', 'Velo', 0, 2, 1, 600, 20, { color: TEAL });
	place(tr, 'Transp'); place(ve, 'Velo');
	const sw = P.obj('switch 4 1', 20, 180), rh = P.obj('route hello mod', 20, 210), rp = P.obj('route 0 1 2 3 4', 60, 240), sp = P.obj('switch 5 1', 60, 280);
	const lt = P.obj('t i b', 20, 80), l1 = P.obj('+ 1', 20, 110), ptt = P.obj('t i b', 300, 80), p1 = P.obj('+ 1', 300, 110);
	P.link(lk, 0, lt, 0); P.link(lt, 0, l1, 0); P.link(l1, 0, sw, 0); P.link(pt, 0, ptt, 0); P.link(ptt, 0, p1, 0); P.link(p1, 0, sp, 0);
	for (let i = 0; i < 4; i++) P.link(P.obj('r cex_conductor' + (i + 1), 60 + i * 130, 150), 0, sw, i + 1);
	P.link(sw, 0, rh, 0); P.link(rh, 2, rp, 0);
	for (let i = 0; i < 5; i++) P.link(rp, i, sp, i + 1);
	const mf = P.obj('midiformat', 60, 540), mo = P.obj('midiout', 60, 570), mi = P.obj('midiin', 200, 540);
	P.link(mf, 0, mo, 0); P.link(mi, 0, mo, 0);
	const n = noteChain(P, mf, 60, 320), tp = P.obj('+ 0', 120, 390), c1 = P.obj('clip 0 127', 120, 415), vm = P.obj('* 1.', 240, 390), c2 = P.obj('clip 1 127', 240, 415);
	P.link(sp, 0, n.rt, 0);
	P.link(n.up, 1, vm, 0); P.link(vm, 0, c2, 0); P.link(c2, 0, n.mk, 1); P.link(n.up, 0, tp, 0); P.link(tp, 0, c1, 0);
	P.link(tr, 0, tp, 1); P.link(ve, 0, vm, 1);
	P.link(lt, 1, n.st, 0); P.link(ptt, 1, n.st, 0);              // another part or Link: release what is held
	// display: the notes as they come out in the colour of the part
	const ro = P.v8ui('cd_roll.js', 0, 400, 480, 164, 32); P.get(ro).jsarguments = ['1']; place(P.name(ro, 'roll'), 'roll');
	const pk = P.obj('pack 0 0 0 0', 400, 420), pe = P.obj('prepend ev', 400, 450), tg = P.obj('t b i i', 300, 440), pi = P.obj('i', 400, 390);
	P.link(c1, 0, tg, 0); P.link(tg, 2, n.mk, 0); P.link(tg, 1, pk, 1); P.link(tg, 0, pi, 0); P.link(ptt, 0, pi, 1); P.link(pi, 0, pk, 0);
	P.link(n.up, 2, pk, 3); P.link(c2, 0, pk, 2); P.link(pk, 0, pe, 0); P.link(pe, 0, ro, 0);
	const sc = P.obj('v8 cd_part.js', 560, 250), me = P.obj('metro 1000', 660, 190), lb = P.obj('loadbang', 660, 130), on = P.msg('1', 660, 160), ti = P.msg('tick', 660, 220), pl = P.obj('prepend link', 560, 190);
	P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, ti, 0); P.link(ti, 0, sc, 0); P.link(lk, 0, pl, 0); P.link(pl, 0, sc, 0);
	const he = P.msg('hello', 560, 220); P.link(rh, 0, he, 0); P.link(he, 0, sc, 0);
	const fd = label('found', '', 560, 320), ps = P.obj('prepend set', 560, 285); P.link(sc, 0, ps, 0); P.link(ps, 0, fd, 0);
	const led = P.add({ maxclass: 'led', numinlets: 1, numoutlets: 1, outlettype: ['int'], parameter_enable: 0, ignoreclick: 1,
		patching_rect: [700, 285, 14, 14], oncolor: TEAL, offcolor: THEME.field, bgcolor: THEME.panel });
	place(P.name(led, 'led'), 'led'); P.link(sc, 1, led, 0);
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	PART_BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	partMods(P, place, label, toggle, n, [rh, 1]);
	applyTheme(P);
	for (let i = 1; i <= 8; i++) { const b = P.boxes.find(q => q.box.varname === 'map' + i).box; Object.assign(b, { textcolor: THEME.onText, activetextcolor: THEME.onText }); }
	return P;
}

// ---------- output ----------
function checkLinks(P) {
	const ids = new Map(P.boxes.map(b => [b.box.id, b.box]));
	let bad = 0;
	if (ids.size !== P.boxes.length) { bad++; console.log('duplicate ids'); }
	for (const { patchline: l } of P.lines) {
		const s = ids.get(l.source[0]), d = ids.get(l.destination[0]);
		if (!s || !d || l.source[1] >= s.numoutlets || l.destination[1] >= d.numinlets) { bad++; console.log('bad line', JSON.stringify(l), s && s.text, d && d.text); }
	}
	return bad;
}
function writeDevice(name, P) {
	if (checkLinks(P)) throw new Error(name + ': bad patch lines');
	require(path.resolve(ROOT, '..', 'versioni.js')).stamp(P, name, ROOT);   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	fs.writeFileSync(path.join(ROOT, name + '.amxd'), Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('mmmm'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]));
	fs.writeFileSync(path.join(ROOT, '_debug_' + name + '.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log('written ' + name + ' (' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines)');
}
function template(file, out, map) {
	let s = fs.readFileSync(path.join(__dirname, 'templates', file), 'utf8');
	for (const k in map) s = s.split(k).join(map[k]);
	fs.writeFileSync(path.join(ROOT, out), s, 'utf8');
}
function write() {
	const init = {};
	CTL.forEach((c, i) => { init[KEYS[i]] = c[1] === 'dial' || c[1] === 'num' ? c[5] : c[4]; });
	// the values the engine starts with must be those of the controls
	const src = fs.readFileSync(path.join(ROOT, 'cd_engine.js'), 'utf8'), S = new Function(src.match(/const S = \{[\s\S]*?\r?\n\};/)[0] + ' return S;')();
	KEYS.forEach(key => { if (S[key] !== init[key]) throw new Error('cd_engine.js: ' + key + ' starts at ' + S[key] + ', the control at ' + init[key]); });

	const { P, LAYOUT } = conductor();
	writeDevice('cex_midi_Conductor', P);
	writeDevice('cex_midi_Part', part());
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	fs.writeFileSync(path.join(ROOT, 'cd_layout.js'), fs.readFileSync(path.join(ROOT, '..', 'cex_instr_Strings', 'other', 'templates', 'layout.js'), 'utf8')
		.replace(/__P__/g, 'cd').replace(/__DEVICE__/g, 'cex_midi_Conductor')
		.replace('generated from cex_instr_Strings/other/templates/layout.js: edit the template', 'generated by cex_midi_Conductor/other/genera_device.js')
		.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>'), 'utf8');
	template('launchpad.js', 'cd_launchpad.js', { __KEYS__: JSON.stringify(KEYS), __INIT__: JSON.stringify(init) });
	template('mods.js', 'cd_mods.js', { __BEATS__: JSON.stringify(DIVS.map(d => +d[1].toFixed(6))) });
	const k = list => JSON.stringify(list.map(n => n.replace(/ /g, '_')));
	template('faders.js', 'cd_parts.js', { __FILE__: 'cd_parts', __CFG__: `{ names: ${k(PARTS.map(p => p + ' Density'))}, colors: ${JSON.stringify(PCOL)}, init: ${JSON.stringify(P_DENS)}, gap: 2.5 }` });
	template('faders.js', 'cd_flow.js', { __FILE__: 'cd_flow', __CFG__: `{ names: ${k(FLOW)}, labels: ${JSON.stringify(FLOW)}, colors: ${JSON.stringify([PURPLE])}, init: [0.7, 0.3, 0.4, 0.2], gap: 3.8 }` });
}

write();
