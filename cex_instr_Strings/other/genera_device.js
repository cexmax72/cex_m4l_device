// genera_device.js - cex_instr_Strings and cex_audio_Resonator (the two Rings devices)
// Generates cex_instr_Strings.amxd (instrument) in ../ and cex_audio_Resonator.amxd (audio effect) in ../../cex_audio_Resonator,
// plus their scripts (st_*.js, rs_*.js) from the templates in ./templates (with the layout table filled in).
// Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit a device or a script by hand, bring the change into
// this generator or into the templates. The patcher builder comes from Cex_GenPerf_001 / cex_audio_Granular.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const DEVICE_W = 664;
const COMB = require('./comb.js');   // the Comb model of the Resonator v3
const MAT = require(path.resolve(__dirname, '..', '..', 'cex_instr_ModalVoice', 'other', 'material.js'));   // Material panel (v4 of the Resonator)
const MF = require(path.resolve(__dirname, '..', '..', 'cex_audio_Filter', 'other', 'midifrom.js'));   // MIDI From panel (v2 of the Resonator)

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'in': [0, 1], 'out~': [1, 0], 'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1],
		't': [1, nargs], 'r': [0, 1], 's': [1, 0], 'line': [3, 3], 'line~': [2, 2, [S, 'bang']],
		'click~': [2, 1, [S]], '*~': [2, 1, [S]], '!-~': [2, 1, [S]], '+~': [2, 1, [S]], '-~': [2, 1, [S]],
		'vb.mi.rngs~': [8, 2, [S, S]], 'cex.rngs~': [8, 2, [S, S]], 'plugin~': [2, 2, [S, S]], 'metro': [2, 1, ['bang']], 'sig~': [1, 1, [S]], 'noise~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], 'zl.lookup': [2, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], 'dbtoa': [1, 1], 'plugout~': [2, 2, [S, S]],
		'poly~': [2, 2, [S, S]], 'in~': [0, 1, [S]],
		'change': [1, 3], 'mute~': [1, 1], 'sel': [2, 2], 'delay': [2, 1], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { rs_engine: [1, 7], _engine: [1, 6], _layout: [1, 0], _material: [1, 5], _launchpad: [1, 4] };   // rs: 7 with Comb (v3)
		for (const k in n) if (text.includes(k)) return [n[k][0], n[k][1], new Array(n[k][1]).fill('')];
		throw new Error('unknown v8: ' + text);
	}
	const r = tab[c];
	if (!r) throw new Error('unknown object in the generator: ' + c);
	return [r[0], r[1], r[2] || new Array(r[1]).fill('')];
}

// ---------- patcher builder ----------
class Patcher {
	constructor(rect, opts = {}) { this.rect = rect; this.opts = opts; this.boxes = []; this.lines = []; this.n = 0; this.hi = false; this.hn = 1000; this.h3 = 2000; this.h4 = 3000; }
	add(box, pres) {
		box.id = 'obj-' + (this.hi === 4 ? ++this.h4 : this.hi === 3 ? ++this.h3 : this.hi ? ++this.hn : ++this.n);   // hi: objects added by a v2 (3: by a v3, 4: by a v4), so the older ones keep their ids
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
		if (opts.units) extra.parameter_units = opts.units;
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

// gen~ with one codebox, as in cex_audio_Filter/other/genera_device.js
function genBox(P, code, nin, nout, x, y) {
	const gb = [], gl = [];
	let n = 0;
	const add = b => { b.id = 'obj-' + (++n); gb.push({ box: b }); return b.id; };
	const cb = add({ maxclass: 'codebox', code, fontface: 0, fontname: '<Monospaced>', fontsize: 12.0, numinlets: nin, numoutlets: nout,
		outlettype: new Array(nout).fill(''), patching_rect: [20, 60, 700, 500] });
	for (let i = 0; i < nin; i++) { const id = add({ maxclass: 'newobj', text: 'in ' + (i + 1), numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [20 + i * 80, 20, 30, 22] }); gl.push({ patchline: { source: [id, 0], destination: [cb, i] } }); }
	for (let i = 0; i < nout; i++) { const id = add({ maxclass: 'newobj', text: 'out ' + (i + 1), numinlets: 1, numoutlets: 0, patching_rect: [20 + i * 80, 580, 37, 22] }); gl.push({ patchline: { source: [cb, i], destination: [id, 0] } }); }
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


// ---------- shared definitions ----------
const PURPLE = [0.56, 0.53, 0.91, 1], TEAL = [0.18, 0.7, 0.55, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];
const MODELS = ['Modal', 'Sympa', 'Inharm', 'FM', 'Chords', 'Verb'];

// dials: [name, short, min, max, initial, options, target]
// target: 'r:<msg>' = message to vb.mi.rngs~, 'e:<msg>' = message to the engine script, 'level' / 'in' = gain stages
const RES_DIALS = [
	['Structure', 'Structure', 0, 1, 0.25, { color: PURPLE }, 'r:structure'],
	['Brightness', 'Bright', 0, 1, 0.5, { color: PURPLE }, ''],
	['Damping', 'Damping', 0, 1, 0.7, { color: PURPLE }, 'r:damping'],
	['Position', 'Position', 0, 1, 0.25, { color: PURPLE }, 'r:position']
];
const OUT_DIALS = [
	['Width', 'Width', 0, 1, 0.7, {}, 'e:width'],
	['Level', 'Level', -70, 6, 0, { unit: 4 }, 'level']
];
const KINDS = {
	strings: {
		device: 'cex_instr_Strings', prefix: 'st', type: 'iiii', dir: 'cex_instr_Strings', base: 48, playLabel: 'Play',
		dials: [
			...RES_DIALS.map(d => d[0] === 'Brightness' ? d.slice(0, 6).concat('e:bright') : d),
			['Transp', 'Transp', -24, 24, 0, { int: 1, unit: 7, color: PURPLE }, 'e:transp'],
			['Fine', 'Fine', -50, 50, 0, { int: 1, unit: 0, color: PURPLE }, 'e:fine'],
			['Velo', 'Velo', 0, 1, 0.5, { color: TEAL }, 'e:velo'],
			['Bend', 'Bend', 0, 12, 2, { int: 1, unit: 7, color: TEAL }, 'e:bendrange'],
			['Noise', 'Noise', 0, 1, 0, { color: TEAL }, 'e:noise'],
			...OUT_DIALS,
			// v2 ('x:' = exciter gen~, 'b:' = body gen~)
			['Exc Tone', 'Exc Tone', 0, 1, 0.5, { color: TEAL, v2: 1 }, 'x:tone'],
			['Exc Time', 'Exc Time', 0, 1, 0.5, { color: TEAL, v2: 1 }, 'x:etime'],
			['Body', 'Body', 0, 1, 0.5, { color: PURPLE, v2: 1 }, 'b:amt'],
			['Strum', 'Strum', -120, 120, 0, { int: 1, unit: 9, units: '%+.0f ms', color: TEAL, v2: 1 }, 'e:strumms']
		],
		banks: [
			['Resonator', ['Structure', 'Brightness', 'Damping', 'Position', 'Transp', 'Fine', 'Velo', 'Width']],
			['Play/Out', ['Model', 'Synth', 'Poly', 'Noise', 'Bend', 'Level']],
			['Exciter/Body', ['Exciter', 'Exc Tone', 'Exc Time', 'Noise', 'Body Type', 'Body', 'Strum', 'Velo']]
		],
		keys: ['Model', 'Synth', 'Structure', 'Brightness', 'Damping', 'Position', 'Transp', 'Fine', 'Poly', 'Velo',
			'Bend', 'Noise', 'Width', 'Level'],
		// v2: exciters, body, strum of the chords (exciter.genexpr, body.genexpr, templates/enginestrings.js)
		excbody: true, W: MF.W,
		NEW: [['Exciter', 0], ['Exc_Tone', 0.5], ['Exc_Time', 0.5], ['Body_Type', 0], ['Body', 0.5], ['Strum', 0]],
		rects: {
			panBG: MF.both([0, 0, MF.W, 169]), panM2: MF.both([MF.X, 2, 116, 165]), lbl_exc: MF.both([671, 4, 70, 16]),
			UI: MF.both([739, 4, 40, 15]), Exciter: MF.both([670, 22, 108, 31]),
			'Exc Tone': MF.both([677, 56, 44, 48]), 'Exc Time': MF.both([729, 56, 44, 48]), 'Body Type': MF.both([670, 104, 108, 15]),
			Body: MF.both([677, 120, 44, 48]), Strum: MF.both([729, 120, 44, 48]),
			Transp: [[192, 92, 46, 48], [532, 20, 44, 48]], Fine: [[238, 92, 46, 48], [580, 20, 44, 48]],
			Velo: [[436, 20, 44, 48], [320, 92, 44, 48]], Bend: [[484, 20, 44, 48], [372, 92, 44, 48]],
			Noise: [[436, 92, 44, 48], [436, 92, 44, 48]],
			Width: [[548, 20, 44, 48], [484, 92, 44, 48]], Level: [[604, 20, 44, 48], [532, 92, 44, 48]]
		}
	},
	resonator: {
		device: 'cex_audio_Resonator', prefix: 'rs', type: 'aaaa', dir: 'cex_audio_Resonator', base: 36, playLabel: 'Exciter',
		dials: [
			...RES_DIALS.map(d => d[0] === 'Brightness' ? d.slice(0, 6).concat('r:brightness') : d),
			['Freq', 'Freq', 24, 96, 48, { int: 1, unit: 8, color: PURPLE }, 'e:freq'],
			['Fine', 'Fine', -50, 50, 0, { int: 1, unit: 0, color: PURPLE }, 'e:fine'],
			['In', 'In', -18, 18, 0, { unit: 4, color: TEAL }, 'in'],
			['Dry Wet', 'Dry/Wet', 0, 1, 1, { color: TEAL }, 'e:drywet'],
			...OUT_DIALS,
			// v3 ('c:' = gen~ of Comb)
			['Scatter', 'Scatter', 0, 1, 0.35, { color: PURPLE, v3: 1 }, 'c:scatter'],
			['Harm', 'Harm', -1, 1, 0, { color: PURPLE, v3: 1 }, 'c:harm'],
			['Drive', 'Drive', 0, 1, 0.1, { color: PURPLE, v3: 1 }, 'c:drive'],
			['Stereo', 'Stereo', 0, 1, 0.75, { color: PURPLE, v3: 1 }, 'c:stereo']
		],
		banks: [
			['Resonator', ['Structure', 'Brightness', 'Damping', 'Position', 'Freq', 'Fine', 'Dry Wet', 'Width']],
			['Exciter/Out', ['Model', 'Synth', 'Poly', 'In', 'Strum', 'Level']],
			['MIDI', ['MIDI', 'Gate', 'Transp', 'Poly', 'Structure', 'Damping', 'Dry Wet', 'Level']],
			['Comb', ['Structure', 'Damping', 'Position', 'Scatter', 'Harm', 'Drive', 'Stereo', 'Dry Wet']],
			MAT.BANK(['Dry Wet'])
		],
		keys: ['Model', 'Synth', 'Structure', 'Brightness', 'Damping', 'Position', 'Freq', 'Fine', 'Poly', 'In',
			'Dry_Wet', 'Strum', 'Width', 'Level'],
		// v2: MIDI From, notes of another track (templates/enginemidi.js)
		midi: true, W: 936, NEW: [['MIDI', 0], ['Gate', 0], ['Transp', 0]],
		// v3: the Comb model (comb.js), panel on the right
		comb: true, models: MODELS.concat('Comb', ' ', '  '), modelLines: 3,   // 9 cells (a live.tab splits in rows only when they divide the items): the last two are empty
		NEW3: [['Scatter', 0.35], ['Harm', 0], ['Drive', 0.1], ['Stereo', 0.75], ['Freeze', 0]],
		// v4: Material of the Modal model; its panel takes the place of the Comb panel (banks of rs_layout.js: 0 Material, 1 Comb)
		material: true, NEW4: [['Material', 0], ['Inharm', 0], ['Buzz', 0.5]],
		bank: Object.assign({}, ...Object.keys(MAT.RECTS).map(k => ({ [k]: 0 })), ...['Scatter', 'Harm', 'Drive', 'Stereo', 'Freeze', 'panCh', 'lbl_comb', 'chord', 'cinfo', 'chint1', 'chint2', 'chint3'].map(k => ({ [k]: 1 }))),
		rects: {
			Freq: [[192, 92, 46, 48], [532, 20, 44, 48]], Fine: [[238, 92, 46, 48], [580, 20, 44, 48]],
			In: [[436, 20, 44, 48], [320, 92, 44, 48]], 'Dry Wet': [[484, 20, 44, 48], [372, 92, 44, 48]],
			lbl_strum: [[436, 92, 90, 14], [436, 92, 90, 14]], Strum: [[436, 108, 92, 16], [436, 108, 90, 16]],
			Width: [[548, 20, 44, 48], [532, 92, 44, 48]], Level: [[604, 20, 44, 48], [580, 92, 44, 48]],
			...MF.RECTS, Gate: MF.both([672, 73, 104, 15]), Transp: MF.both([676, 104, 44, 48]),
			lbl_note: MF.both([730, 104, 44, 16]), note: MF.both([730, 122, 44, 20]),
			// v3: Comb panel, the same in both layouts
			panBG: MF.both([0, 0, 936, 169]), panC: MF.both([786, 2, 148, 165]), panCh: MF.both([792, 22, 136, 30]),
			lbl_comb: MF.both([792, 4, 40, 16]), Freeze: MF.both([890, 4, 38, 15]),
			chord: MF.both([792, 23, 136, 16]), cinfo: MF.both([792, 38, 136, 14]),
			Scatter: MF.both([788, 56, 44, 48]), Harm: MF.both([836, 56, 44, 48]), Drive: MF.both([884, 56, 44, 48]), Stereo: MF.both([788, 110, 44, 48]),
			...MAT.RECTS,
			chint1: MF.both([838, 116, 96, 14]), chint2: MF.both([838, 130, 96, 14]), chint3: MF.both([838, 144, 96, 14])
		}
	}
};

// presentation rects shared by both devices: [layout A, layout B] (null = hidden in that layout)
const R_COMMON = {
	panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
	panA1: [[2, 2, 180, 165], null], panA2: [[186, 2, 240, 165], null], panA3: [[430, 2, 108, 165], null],
	panA4: [[542, 2, 120, 165], null],
	panB1: [null, [2, 2, 150, 165]], panB2: [null, [156, 2, 156, 165]], panB3: [null, [316, 2, 110, 165]],
	panB4: [null, [430, 2, 232, 165]],
	lbl_model: [[8, 4, 60, 16], null], lbl_res: [[192, 4, 70, 16], null], lbl_play: [[436, 4, 60, 16], null],
	lbl_out: [[548, 4, 50, 16], null],
	Model: [[8, 22, 168, 36], [8, 28, 138, 36]], Synth: [[124, 4, 52, 15], [8, 70, 52, 18]],
	mode_prev: [null, [8, 6, 22, 18]], mode_next: [null, [124, 6, 22, 18]],
	mode_name: [[6, 64, 172, 20], null], mode_sname: [null, [32, 6, 92, 20]],
	hint1: [[8, 90, 172, 16], [8, 116, 142, 16]], hint2: [[8, 108, 172, 16], [8, 132, 142, 16]],
	hint3: [[8, 126, 172, 16], [8, 148, 142, 16]],
	voices: [null, [8, 94, 138, 18]],
	Structure: [[192, 20, 46, 48], [436, 20, 44, 48]], Brightness: [[238, 20, 46, 48], null],
	Damping: [[284, 20, 46, 48], null], Position: [[330, 20, 46, 48], [484, 20, 44, 48]],
	lbl_poly: [[290, 94, 60, 14], null], Poly: [[290, 110, 128, 18], null],
	Launchpad: [[548, 140, 110, 16], [320, 70, 102, 16]],
	UI: [[618, 4, 40, 15], [618, 4, 40, 15]],
	xy: [null, [160, 6, 148, 156]], scope: [null, [320, 6, 102, 58]]
};

// ---------- device ----------
function device(K) {
	const R = Object.assign({}, R_COMMON, K.rects);
	const LAYOUT = {};
	const place = (P, id, key) => {
		const [a, b] = R[key];
		const box = P.get(id);
		box.varname = box.varname || key;
		box.presentation = 1;
		box.presentation_rect = a || b;
		const bank = K.bank && K.bank[key] !== undefined ? K.bank[key] : -1;
		if (!a || bank > 0) box.hidden = 1;
		LAYOUT[box.varname] = [a, b, bank];
		return id;
	};
	const ltext = (P, name, short, label, mode, x, y, vis = 0) => P.add({ maxclass: 'live.text', numinlets: 1,
		numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, mode, text: label, texton: label,
		patching_rect: [x, y, 60, 20], varname: name,
		saved_attribute_attributes: { valueof: P.valueof(name, short, 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: vis }) } });
	const pre = K.prefix;
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: K.W || DEVICE_W });
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		P.hi = k === 'panC' || k === 'panCh' ? 3 : k === 'panM2';   // added by a v2 (3: by the v3)
		const p = P.panel(20 + i * 70, 860);
		P.hi = false;
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		if (k === 'panCh') Object.assign(P.get(p), { bgcolor: THEME.field, rounded: 0 });
		place(P, P.name(p, k), k);
	});

	// engine and Rings
	const en = P.obj(`v8 ${pre}_engine.js`, 400, 400), rg = P.obj(K.material ? 'cex.rngs~' : 'vb.mi.rngs~', 20, 400);
	// outlet 0: model, easter, polyphony, brightness, frequency go unchanged to Rings
	P.link(en, 0, rg, 0);
	// signal values and inlet modes (outlet 2)
	const sv = P.obj('route vo fm wa wb dry wet x0 n6 s7', 400, 480);
	P.link(en, 2, sv, 0);
	const ramp = (out, x, y) => { const m = P.msg('$1 20', x, y), l = P.obj('line~', x, y + 28); P.link(sv, out, m, 0); P.link(m, 0, l, 0); return l; };
	if (K.prefix === 'st') { const vo = P.obj('sig~', 400, 520); P.link(sv, 0, vo, 0); P.link(vo, 0, rg, 6); }
	const fm = P.obj('sig~', 450, 520); P.link(sv, 1, fm, 0); P.link(fm, 0, rg, 1);
	P.link(sv, 6, rg, 0); P.link(sv, 7, rg, 6); P.link(sv, 8, rg, 7);
	const wa = ramp(2, 500, 520), wb = ramp(3, 560, 520);
	// strum (outlet 3): click on the strum inlet, noise burst on the audio inlet
	const st = P.obj('route noise bang', 400, 600), ck = P.obj('click~', 400, 630);
	P.link(en, 3, st, 0); P.link(st, 1, ck, 0); P.link(ck, 0, rg, 7);
	if (K.prefix === 'st') {
		const nm = P.msg('$1, 0 $2', 480, 630), nl = P.obj('line~', 480, 660), nz = P.obj('noise~', 560, 630), nx = P.obj('*~', 480, 690);
		P.link(st, 0, nm, 0); P.link(nm, 0, nl, 0); P.link(nz, 0, nx, 0); P.link(nl, 0, nx, 1);
		P.hi = true;                           // v2: exciter gen~, with the noise burst through it
		const code = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
		P._x = genBox(P, code('exciter.genexpr'), 2, 1, 3000, 60); P._b = genBox(P, code('body.genexpr'), 2, 2, 3000, 160);
		const rx = P.obj('route x b', 3000, 20); P.link(en, 5, rx, 0); P.link(rx, 0, P._x, 0); P.link(rx, 1, P._b, 0);
		P.link(ck, 0, P._x, 0); P.link(nx, 0, P._x, 1); P.link(P._x, 0, rg, 0);
		P.hi = false;
	}
	// stereo from Out/Aux (Width) and output level
	const aL = P.obj('*~ 1.', 20, 460), bL = P.obj('*~ 0.', 80, 460), aR = P.obj('*~ 1.', 140, 460), bR = P.obj('*~ 0.', 200, 460);
	P.link(rg, 0, aL, 0); P.link(rg, 1, bL, 0); P.link(rg, 1, aR, 0); P.link(rg, 0, bR, 0);
	P.link(wa, 0, aL, 1); P.link(wb, 0, bL, 1); P.link(wa, 0, aR, 1); P.link(wb, 0, bR, 1);
	const lvL = P.obj('*~ 1.', 20, 560), lvR = P.obj('*~ 1.', 140, 560), po = P.obj('plugout~ 1 2', 20, 600);
	P.link(lvL, 0, po, 0); P.link(lvR, 0, po, 1);
	const db = P.obj('dbtoa', 260, 500), dm = P.msg('$1 20', 260, 530), dl = P.obj('line~', 260, 560);
	P.link(db, 0, dm, 0); P.link(dm, 0, dl, 0); P.link(dl, 0, lvL, 1); P.link(dl, 0, lvR, 1);
	let inDb = null;
	if (K.prefix === 'rs') {
		const pi = P.obj('plugin~ 1 2', 20, 300), ig = P.obj('*~ 0.5', 20, 340);
		P.link(pi, 0, ig, 0); P.link(pi, 1, ig, 0);
		P._ig = ig; P._pi = pi;                // -> gate of the MIDI notes -> Rings, see midiFrom(); the input also feeds Comb (v3)
		inDb = P.obj('dbtoa', 120, 300); const ih = P.obj('* 0.5', 120, 325), im = P.msg('$1 20', 120, 350), il = P.obj('line~', 120, 375);
		P.link(inDb, 0, ih, 0); P.link(ih, 0, im, 0); P.link(im, 0, il, 0); P._il = il;
		if (K.comb) {                          // v3: with Comb the input of Rings is closed
			P.hi = 3; P._ron = P.obj('*~ 1.', 3600, 260); P.link(il, 0, P._ron, 0); P.link(P._ron, 0, ig, 1); P.hi = false;
		} else P.link(il, 0, ig, 1);
		const wL = P.obj('*~ 1.', 20, 510), wR = P.obj('*~ 1.', 140, 510), dL = P.obj('*~ 0.', 260, 600), dR = P.obj('*~ 0.', 320, 600);
		P.link(aL, 0, wL, 0); P.link(bL, 0, wL, 0); P.link(aR, 0, wR, 0); P.link(bR, 0, wR, 0);
		P.link(wL, 0, lvL, 0); P.link(wR, 0, lvR, 0); P._wL = wL; P._wR = wR;
		P.link(pi, 0, dL, 0); P.link(pi, 1, dR, 0); P.link(dL, 0, lvL, 0); P.link(dR, 0, lvR, 0);
		const dry = ramp(4, 620, 520), wet = ramp(5, 680, 520);
		P.link(dry, 0, dL, 1); P.link(dry, 0, dR, 1); P.link(wet, 0, wL, 1); P.link(wet, 0, wR, 1);
	} else {
		[aL, bL].forEach(o => P.link(o, 0, P._b, 0)); [aR, bR].forEach(o => P.link(o, 0, P._b, 1));
		P.link(P._b, 0, lvL, 0); P.link(P._b, 1, lvR, 0);
		// MIDI in: notes and pitch bend
		const mi = P.obj('midiin', 600, 20), mp = P.obj('midiparse', 600, 50), pn = P.obj('prepend note', 600, 80);
		P.link(mi, 0, mp, 0); P.link(mp, 0, pn, 0); P.link(pn, 0, en, 0);
		const xb = P.obj('xbendin', 720, 50), sub = P.obj('- 8192', 720, 80), dv = P.obj('/ 8192.', 720, 110), pb = P.obj('prepend bend', 720, 140);
		P.link(mi, 0, xb, 0); P.link(xb, 0, sub, 0); P.link(sub, 0, dv, 0); P.link(dv, 0, pb, 0); P.link(pb, 0, en, 0);
	}

	// dials
	const dial = {};
	K.dials.forEach((d, i) => {
		const [name, short, min, max, init, opts, target] = d;
		const x = 900 + (i % 6) * 80, y = 20 + Math.floor(i / 6) * 100;
		P.hi = opts.v3 ? 3 : !!opts.v2;
		const id = P.dial(name, short, min, max, init, x, y, opts);
		place(P, id, name);
		dial[name] = id;
		if (target.startsWith('r:') || target.startsWith('e:')) {
			const pp = P.obj('prepend ' + target.slice(2), x, y + 56);
			if (K.material && name === 'Structure') P._struct = pp;     // v4: through rs_material.js
			else P.link(id, 0, pp, 0);
			P.link(pp, 0, target[0] === 'r' ? rg : en, 0);
		} else if (target.startsWith('c:')) {
			const pp = P.obj('prepend ' + target.slice(2), x, y + 56);
			P.link(id, 0, pp, 0); (P._cq = P._cq || []).push(pp);   // -> gen~ of Comb, see combWire()
		} else if (/^[xb]:/.test(target)) {
			const pp = P.obj('prepend ' + target.slice(2), x, y + 56);
			P.link(id, 0, pp, 0); P.link(pp, 0, target[0] === 'x' ? P._x : P._b, 0);
		} else if (target === 'level') P.link(id, 0, db, 0);
		else if (target === 'in') P.link(id, 0, inDb, 0);
		P.hi = false;
	});
	// model, synth, poly, prev/next, name and hints
	const md = P.tab('Model', 'Model', K.models || MODELS, 0, 20, 700, 168, 36, 0, K.modelLines || 2); place(P, md, 'Model');
	const pmd = P.obj('prepend model', 20, 750); P.link(md, 0, pmd, 0); P.link(pmd, 0, en, 0);
	const sy = ltext(P, 'Synth', 'Synth', 'Synth', 1, 200, 700); place(P, sy, 'Synth');
	const psy = P.obj('prepend synth', 200, 730); P.link(sy, 0, psy, 0); P.link(psy, 0, en, 0);
	const pl = P.tab('Poly', 'Poly', ['1', '2', '4'], 0, 300, 700, 128, 18); place(P, pl, 'Poly');
	const ppl = P.obj('prepend poly', 300, 730); P.link(pl, 0, ppl, 0); P.link(ppl, 0, en, 0);
	const prev = P.lbutton('mode_prev', '◀', 440, 700), next = P.lbutton('mode_next', '▶', 480, 700);
	place(P, prev, 'mode_prev'); place(P, next, 'mode_next');
	const s1 = P.obj('t b', 440, 730), s2 = P.obj('t b', 480, 730), mp = P.msg('prev', 440, 755), mn = P.msg('next', 480, 755);   // a click on live.text (button) sends a bang, not 1
	P.link(prev, 0, s1, 0); P.link(next, 0, s2, 0); P.link(s1, 0, mp, 0); P.link(s2, 0, mn, 0); P.link(mp, 0, en, 0); P.link(mn, 0, en, 0);
	const ui1 = P.obj('route name hint1 hint2 hint3 voices sname', 600, 700); P.link(en, 1, ui1, 0);
	const txt = (key, out, extra) => { const c = P.comment('', 600 + out * 150, 740, 140, extra); place(P, P.name(c, key), key); P.link(ui1, out, c, 0); };
	txt('mode_name', 0, { textcolor: LIGHT_TXT, fontsize: 13 });
	txt('mode_sname', 5, { textcolor: LIGHT_TXT, fontsize: 12 });
	txt('hint1', 1, { textcolor: GREY_TXT }); txt('hint2', 2, { textcolor: GREY_TXT }); txt('hint3', 3, { textcolor: GREY_TXT });
	const vo = P.v8ui(`${pre}_voices.js`, 0, 600, 780, 138, 18); place(P, P.name(vo, 'voices'), 'voices');
	const pvo = P.obj('prepend voices', 1200, 740); P.link(ui1, 4, pvo, 0); P.link(pvo, 0, vo, 0);
	// back to the controls (outlet 4): model, freq; the rest (interval, active) goes to the metro
	let sm = null;
	const bk = P.obj('route model freq', 400, 800); P.link(en, 4, bk, 0); P.link(bk, 0, md, 0);
	if (K.prefix === 'rs') {
		P.link(bk, 1, dial.Freq, 0);
		const me = P.obj('metro 8n', 400, 830), tk = P.msg('tick', 400, 855);
		P.link(bk, 2, me, 0); P.link(me, 0, tk, 0); P.link(tk, 0, en, 0);
		sm = P.menu('Strum', 'Strum', ['Auto', '1/4', '1/8', '1/16', 'Off'], 0, 520, 830); place(P, sm, 'Strum');
		const psm = P.obj('prepend strum', 520, 855); P.link(sm, 0, psm, 0); P.link(psm, 0, en, 0);
	}
	const midiCtl = K.midi ? midiFrom(P, place, ltext, { en, rg, dial, aL, bL, aR, bR }) : {};
	if (K.comb) Object.assign(midiCtl, combWire(P, place, ltext, { en, dial }));
	if (K.material) Object.assign(midiCtl, materialWire(P, place, { en, rg, dial, md, sy }));
	if (K.excbody) {
		P.hi = true;
		const ex = P.tab('Exciter', 'Exciter', ['Pluck', 'Mallet', 'Bow', 'Blow'], 0, 3000, 300, 108, 31, 0, 2); place(P, ex, 'Exciter');
		const pe = P.obj('prepend exciter', 3000, 340); P.link(ex, 0, pe, 0); P.link(pe, 0, en, 0);
		const pt = P.obj('prepend etime', 3300, 340); P.link(dial['Exc Time'], 0, pt, 0); P.link(pt, 0, en, 0);   // length of the noise burst
		const bt = P.menu('Body Type', 'Body Type', ['Body Off', 'Guitar', 'Violin', 'Box'], 0, 3150, 300); place(P, bt, 'Body Type');
		const pb = P.obj('prepend type', 3150, 340); P.link(bt, 0, pb, 0); P.link(pb, 0, P._b, 0);
		place(P, P.name(P.comment('Exciter', 3000, 400, 80, { textcolor: TEAL }), 'lbl_exc'), 'lbl_exc');
		P.hi = false;
		Object.assign(midiCtl, { Exciter: ex, Body_Type: bt });
	}
	// labels
	const labels = [['lbl_model', 'Model'], ['lbl_res', 'Resonator'], ['lbl_play', K.playLabel], ['lbl_out', 'Output'], ['lbl_poly', 'Voices']];
	if (K.prefix === 'rs') labels.push(['lbl_strum', 'Strum']);
	labels.forEach(([k, t], i) => place(P, P.name(P.comment(t, 20 + i * 70, 960, 60, { textcolor: GREY_TXT }), k), k));
	// XY pad (Brightness / Damping) and scope (layout B)
	const xy = P.v8ui(`${pre}_xy.js`, 1, 1300, 400, 148, 156); place(P, P.name(xy, 'xy'), 'xy');
	const xr = P.obj('route x y', 1300, 570);
	P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Brightness, 0); P.link(xr, 1, dial.Damping, 0);
	const tx = P.obj('prepend setx', 1460, 400), ty = P.obj('prepend sety', 1460, 430);
	P.link(dial.Brightness, 0, tx, 0); P.link(dial.Damping, 0, ty, 0); P.link(tx, 0, xy, 0); P.link(ty, 0, xy, 0);
	const sc = P.scope(20, 660); place(P, P.name(sc, 'scope'), 'scope'); P.link(lvL, 0, sc, 0);
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 1000, 300, 40, 15, 1); place(P, ui, 'UI');
	const lay = P.obj(`v8 ${pre}_layout.js`, 1000, 360), pla = P.obj('prepend layout', 1000, 330);
	P.link(ui, 0, pla, 0); P.link(pla, 0, lay, 0);
	if (P._bank) P.link(P._bank, 0, lay, 0);
	// Launchpad Mini MK3 through the Live API
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1600, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj(`v8 ${pre}_launchpad.js`, 1600, 160);
	const td = P.obj('live.thisdevice', 1600, 60), ini = P.msg('init', 1600, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1700, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1800, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	const ctl = { Model: md, Synth: sy, Poly: pl };
	if (sm) ctl.Strum = sm;
	Object.assign(ctl, midiCtl);
	const KEYS = K.keys.concat((K.NEW || []).map(n => n[0]), (K.NEW3 || []).map(n => n[0]), (K.NEW4 || []).map(n => n[0]));   // the controls of the v2 go last (old snapshots), then the v3 and the v4
	const key = n => n.replace(/ /g, '_');
	const idFor = k => ctl[k] || dial[k] || dial[k.replace(/_/g, ' ')];
	const rr = P.obj('route ' + KEYS.join(' '), 1600, 260);
	P.link(lp, 0, rr, 0);
	KEYS.forEach((k, i) => {
		P.hi = i >= K.keys.length + (K.NEW || []).length + (K.NEW3 || []).length ? 4 : i >= K.keys.length + (K.NEW || []).length ? 3 : i >= K.keys.length;
		const id = idFor(k);
		if (!id) throw new Error('no object for key ' + k);
		const pp = P.obj('prepend param ' + key(k), 2000 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.hi = false;
	P.link(lp, 2, ui, 0); P.link(lp, 3, en, 0);
	const pa = P.add({ maxclass: 'newobj', text: `pattr ${pre}_snaps`, numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1600, 320, 100, 22], varname: `${pre}_snaps`,
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1600, 350);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	// parameter banks (Push and controllers that read Live banks; the Roto-Control uses Learn)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	K.banks.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	applyTheme(P);
	return { P, LAYOUT };
}

// ---------- MIDI From (v2 of cex_audio_Resonator) ----------
// the main Rings plays the first note; three [poly~ rs_voice 1], muted when not needed, play the others
function midiFrom(P, place, ltext, o) {
	P.hi = true;
	const { en, rg, dial } = o, X = 3000;
	const notes = MF.build(P, (id, k) => place(P, id, k), X, 20); P.link(notes, 0, en, 0);
	const tog = (name, label, y) => { const id = ltext(P, name, name, label, 1, X, y); place(P, id, name);
		const p = P.obj('prepend ' + name.toLowerCase(), X, y + 30); P.link(id, 0, p, 0); P.link(p, 0, en, 0); return id; };
	const on = tog('MIDI', 'On', 400), gt = tog('Gate', 'Gate', 480);
	const tr = P.dial('Transp', 'Transp', -24, 24, 0, X + 100, 400, { int: 1, unit: 7, color: MF.PURPLE }); place(P, tr, 'Transp');
	const pt = P.obj('prepend mtransp', X + 100, 460); P.link(tr, 0, pt, 0); P.link(pt, 0, en, 0);
	const r = P.obj('route gate v1 v2 v3 show', X, 560); P.link(en, 5, r, 0);
	const gm = P.msg('$1 15', X, 590), gl = P.obj('line~ 1.', X, 620), gx = P.obj('*~ 1.', X, 650);
	P.link(r, 0, gm, 0); P.link(gm, 0, gl, 0); P.link(P._ig, 0, gx, 0); P.link(gl, 0, gx, 1); P.link(gx, 0, rg, 0);
	const both = ['model', 'easter'], all = P.obj('route ' + both.join(' '), X + 200, 520);   // same model and synth
	P.link(en, 0, all, 0);
	const same = both.map((m, i) => { const p = P.obj('prepend ' + m, X + 200 + i * 110, 550); P.link(all, i, p, 0); return p; });
	[1, 2, 3].forEach(i => {
		const v = P.obj('poly~ rs_voice 1', X + i * 140, 620);
		(P._polys = P._polys || []).push(v);
		P.link(r, i, v, 0); P.link(P._ig, 0, v, 1);        // messages | audio
		same.forEach(p => P.link(p, 0, v, 0));
		['Structure', 'Brightness', 'Damping', 'Position'].forEach(n => {
			if (i === 1) { o[n] = P.obj('prepend ' + n.toLowerCase(), X + 500, 400 + 30 * ['S', 'B', 'D', 'P'].indexOf(n[0])); if (n === 'Structure') P._struct2 = o[n]; else P.link(dial[n], 0, o[n], 0); }
			P.link(o[n], 0, v, 0);
		});
		P.link(v, 0, o.aL, 0); P.link(v, 1, o.bL, 0); P.link(v, 1, o.aR, 0); P.link(v, 0, o.bR, 0);
	});
	place(P, P.name(P.comment('Note', X, 700, 44, { textcolor: GREY_TXT, textjustification: 1 }), 'lbl_note'), 'lbl_note');
	const nt = P.comment('–', X + 60, 700, 44, { textcolor: LIGHT_TXT, fontsize: 13, textjustification: 1 });
	place(P, P.name(nt, 'note'), 'note'); P.link(r, 4, nt, 0);
	P.hi = false;
	return { MIDI: on, Gate: gt, Transp: tr };
}
// ---------- Material (v4 of cex_audio_Resonator) ----------
// rs_material.js sends the modes to all the Rings; Structure goes through it, because with a material it is Inharm
function materialWire(P, place, o) {
	P.hi = 4;
	const X = 4400, mt = MAT.build(P, place, 'rs', X, 60);
	P.link(mt.js, 0, P._struct, 0); P.link(mt.js, 0, P._struct2, 0);
	[o.rg, ...P._polys].forEach(v => P.link(mt.js, 1, v, 0));
	P.link(mt.geoActive, 0, o.dial.Structure, 0);
	[[o.dial.Structure, 'geo'], [o.md, 'model'], [o.sy, 'synth']].forEach(([id, k], i) => { const p = P.obj('prepend ' + k, X + 500 + i * 110, 300); P.link(id, 0, p, 0); P.link(p, 0, mt.js, 0); });
	const mn = P.obj('prepend matname', X + 500, 340), bk = P.obj('prepend bank', X + 640, 340), [r, i] = mt.ui('matname');
	P.link(r, i, mn, 0); P.link(mn, 0, o.en, 0); P.link(mt.back, 2, bk, 0); P._bank = bk;
	P.hi = false;
	return mt.ctl;
}
// engine: name of the material in the hints; layout: the panel on the right; Launchpad: Modal again = next material, Structure rows = Inharm
function materialScript(t, s, K) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('materialScript: ' + a); s = s.replace(a, () => b); };
	if (t === 'engine') {
		rep('//   width v | drywet v\n', '//   width v | drywet v\n//   matname <name> (material of the Modal model, - = none; v4)\n');
		rep('	const h = syn ? SYNTH_HINTS', '	const mat = !syn && model === 0 && matName !== "-";\n	const h = mat ? [matName, "Brightness · high modes", "Position · where it is hit"] : syn ? SYNTH_HINTS');
		rep('	outlet(1, "hint1", "set", h[0]);', '	outlet(1, "hint1", "set", h[0]);\n	outlet(1, "hint1", "textcolor", mat ? [0.88, 0.88, 0.88, 1] : [0.55, 0.55, 0.55, 1]);');
		rep('let freq = 48,', 'let matName = "-";                              // material (v4)\nlet freq = 48,');
		rep('		case "poly":', '		case "matname": matName = a.join(" "); showModel(); break;\n		case "poly":');
	}
	if (t === 'layout') rep('function loadbang()', 'function bank(k) { curBank = k ? 1 : 0; apply(); }          // right panel: 0 Material, 1 Comb\nfunction loadbang()');
	if (t === 'launchpad') {
		rep('the 6 models (pad 6: Verb, again: Comb)', 'the 6 models (pad 1: Modal, again: next material; pad 6: Verb, again: Comb)');
		rep('//   rows 2-3   16 Structure steps (in the Chords model they are the chords)', '//   rows 2-3   16 Structure steps (in the Chords model they are the chords); with a material they are Inharm (0 in the middle)');
		rep('const NSLOT = 40', 'const NMAT = ' + MAT.NAMES.length + ';                        // materials, with Off\nconst NSLOT = 40');
		rep('if (/^(Model|Synth|Poly|Structure)$/', 'if (/^(Model|Synth|Poly|Structure|Material|Inharm)$/');
		rep('// ---------- input ----------\n', '// ---------- input ----------\nfunction matOn() { return Math.round(cur.Model) === 0 && !cur.Synth && cur.Material > 0; }\n');
		rep('	if (y < 3) { if (vel > 0) outlet(0, "Structure",', '	if (y < 3 && matOn()) { const i = (y - 1) * 8 + x; if (vel > 0) outlet(0, "Inharm", i < 8 ? (i - 7) / 7 : (i - 8) / 7); return; }\n	if (y < 3) { if (vel > 0) outlet(0, "Structure",');
		rep('	if (x === 5 && Math.round(cur.Model) >= 5)', '	if (x === 0 && Math.round(cur.Model) === 0) outlet(0, "Material", (Math.round(cur.Material || 0) + 1) % NMAT);   // v4\n	else if (x === 5 && Math.round(cur.Model) >= 5)');
		rep('led(x, 0, x === m ? C.white :', 'led(x, 0, x === m ? (matOn() && x === 0 ? C.amber : C.white) :');
		rep('	const s = Math.round(cur.Structure', '	if (matOn()) {\n		const v = Math.round((cur.Inharm || 0) * 7), k = v < 0 ? v + 7 : v + 8;\n		for (let i = 0; i < 16; i++) led(i % 8, 1 + Math.floor(i / 8), i === k || (v === 0 && i === 7) ? C.white : (v < 0 ? i > k && i < 8 : i >= 8 && i < k) ? C.amber : C.dim);\n		return;\n	}\n	const s = Math.round(cur.Structure');
		rep('		a = b;\n	}\n	for', '		a = b;\n	} else if (a.length === NSLOT * (old + 8)) {   // saved with v3: the values of the v4 are added\n		const b = [], add = NEW.slice(8).map(x => x[1]);\n		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * (old + 8), (i + 1) * (old + 8)).concat(add));\n		a = b;\n	}\n	for');
	}
	return s;
}
// ---------- Comb (v3 of cex_audio_Resonator) ----------
// gen~ of the Comb model (comb.js); the engine (outlet 6) gives pitch, chord, triggers and "on" (model 7)
function combWire(P, place, ltext, o) {
	P.hi = 3;
	const { en, dial } = o, X = 3600;
	const gb = genBox(P, COMB.code(), 2, 2, X, 400);
	const r = P.obj('route on chord cinfo', X, 340); P.link(en, 6, r, 0); P.link(r, 3, gb, 0);
	(P._cq || []).forEach(p => P.link(p, 0, gb, 0));
	[['Damping', 'decay'], ['Brightness', 'tone'], ['Position', 'burst']].forEach(([n, m], i) => { const p = P.obj('prepend ' + m, X + 200 + i * 110, 300); P.link(dial[n], 0, p, 0); P.link(p, 0, gb, 0); });
	const ps = P.obj('prepend cstruct', X + 530, 300); P.link(dial.Structure, 0, ps, 0); P.link(ps, 0, en, 0);
	const fz = ltext(P, 'Freeze', 'Freeze', 'Freeze', 1, X + 640, 300); place(P, fz, 'Freeze');
	const pf = P.obj('prepend freeze', X + 640, 330); P.link(fz, 0, pf, 0); P.link(pf, 0, gb, 0);
	// on: Rings in 1 -> 0, Comb in and out 0 -> 1 (30 ms)
	const om = P.msg('$1 30', X, 370), ol = P.obj('line~ 0.', X, 430), nr = P.obj('!-~ 1.', X + 80, 430);
	P.link(r, 0, om, 0); P.link(om, 0, ol, 0); P.link(ol, 0, nr, 0); P.link(nr, 0, P._ron, 1);
	[0, 1].forEach(c => {
		const a = P.obj('*~', X + c * 80, 470), b = P.obj('*~', X + c * 80, 500), q = P.obj('*~ 2.', X + c * 80, 530), w = P.obj('*~', X + c * 80, 560);
		P.link(P._pi, c, a, 0); P.link(P._il, 0, a, 1); P.link(a, 0, b, 0); P.link(ol, 0, b, 1); P.link(b, 0, q, 0); P.link(q, 0, gb, c);
		P.link(gb, c, w, 0); P.link(ol, 0, w, 1); P.link(w, 0, c ? P._wR : P._wL, 0);
	});
	const txt = (key, out, extra) => { const c = P.comment('', X + 300 + out * 150, 600, 136, extra); place(P, P.name(c, key), key); P.link(r, out, c, 0); };
	txt('chord', 1, { textcolor: LIGHT_TXT, fontsize: 11, textjustification: 1 });
	txt('cinfo', 2, { textcolor: GREY_TXT, fontsize: 9, textjustification: 1 });
	place(P, P.name(P.comment('Comb', X, 640, 40, { textcolor: PURPLE }), 'lbl_comb'), 'lbl_comb');
	['Structure · chord', 'Damping · decay', 'Position · burst'].forEach((s, i) => place(P, P.name(P.comment(s, X + i * 110, 670, 96, { textcolor: GREY_TXT }), 'chint' + (i + 1)), 'chint' + (i + 1)));
	// the gen~ is off while another model is chosen, 20 s after the switch: the combs are silent by then
	require(path.join(ROOT, 'riposo.js')).restEngine(P, [gb], 'comb', r, X + 700, 480, 20000);
	P.hi = false;
	return { Freeze: fz };
}
// engine and Launchpad of the Resonator v3: the Comb model (7th), its pitch, chord and triggers
function combScript(t, s, K) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('combScript: ' + a); s = s.replace(a, () => b); };
	if (t === 'engine') {
		rep('outlets = 6;', 'outlets = 7;');
		rep('//   4 back to the controls', '//   6 Comb (v3): on 0/1, hz, s1 s2 s3, trig n, auto 0/1 (to its gen~), chord / cinfo set <text>\n//   4 back to the controls');
		rep('//   width v | drywet v\n', '//   width v | drywet v\n//   cstruct v (Structure, for the chord of Comb; v3)\n');
		rep('	["String + reverb", "Structure · dispersion", "Brightness · reverb tone", "Position · stereo, chorus"]\n];',
			'	["String + reverb", "Structure · dispersion", "Brightness · reverb tone", "Position · stereo, chorus"],\n	["Comb", "Structure · chord", "Brightness · tone", "Position · burst length"]          // v3: not a Rings model\n];');
		rep('const SHORT = ["Modal", "Sympa", "Inharm", "FM", "Chords", "Verb"];', 'const SHORT = ["Modal", "Sympa", "Inharm", "FM", "Chords", "Verb", "Comb"];');
		rep('	const m = MODELS[model];\n	const name = synth ?', '	const m = MODELS[model], syn = synth && model < 6;      // Synth does not apply to Comb\n	const name = syn ?');
		rep('	const h = synth ? SYNTH_HINTS', '	const h = syn ? SYNTH_HINTS');
		rep('outlet(1, "sname", "set", synth ?', 'outlet(1, "sname", "set", syn ?');
		rep('case "model": model = clamp(Math.round(v), 0, 5); sendModel(); break;', 'case "model": if (Math.round(v) > 6) { outlet(4, "model", model); break; }   // the two empty cells of the tab\n\t\t\tmodel = clamp(Math.round(v), 0, 6); sendModel(); break;');
		rep('case "prev": outlet(4, "model", (model + 5) % 6); break;', 'case "prev": outlet(4, "model", (model + 6) % 7); break;');
		rep('case "next": outlet(4, "model", (model + 1) % 6); break;', 'case "next": outlet(4, "model", (model + 1) % 7); break;\n		case "cstruct": cstruct = v; combChord(); break;');
		rep('function sendModel() { outlet(0, "model", model); outlet(0, "easter", synth); showModel(); }', 'function sendModel() { if (model < 6) outlet(0, "model", model); outlet(0, "easter", synth); showModel(); combSetup(); }');
		rep('function pitch() {\n	if (midi) { tuneAll(); return; }', 'function pitch() {\n	combPitch();\n	if (midi) { tuneAll(); return; }');
		rep('function strike(v) {\n', 'function strike(v) {\n	if (model === 6) { outlet(6, "trig", ++trigN); if (midi) return; }\n');
		rep('	if (s) { outlet(4, "interval", s); outlet(4, "active", 1); }\n	else outlet(4, "active", 0);\n}', '	if (s) { outlet(4, "interval", s); outlet(4, "active", 1); }\n	else outlet(4, "active", 0);\n	outlet(6, "auto", strumMode === 0 && !midi ? 1 : 0);\n}');
		rep('	tune(i);\n	if (strike) hit(i);\n}', '	tune(i);\n	if (model === 6) { combPitch(); if (strike) outlet(6, "trig", ++trigN); return; }\n	if (strike) hit(i);\n}');
		rep('function tuneAll() {', 'function tuneAll() {\n	combPitch();');
		rep('strumSetup(); mix(); voices();\n}\n', 'strumSetup(); mix(); voices();\n	sleep.schedule(500);   // the three voices of MIDI From are on when the patch opens\n}\n');
		s += fs.readFileSync(path.join(__dirname, 'templates', 'enginecomb.js'), 'utf8').replace('__CHORDS__', JSON.stringify(COMB.CHORDS));
	}
	if (t === 'launchpad') {
		rep('//   row 1      the 6 models, Synth, Poly (cycles 1/2/4 voices)', '//   row 1      the 6 models (pad 6: Verb, again: Comb), Synth, Poly (cycles 1/2/4 voices)');
		rep('	if (x < 6) outlet(0, "Model", x);', '	if (x === 5 && Math.round(cur.Model) >= 5) outlet(0, "Model", Math.round(cur.Model) === 5 ? 6 : 5);   // v3: Verb <-> Comb\n	else if (x < 6) outlet(0, "Model", x);');
		rep('	for (let x = 0; x < 6; x++) led(x, 0, x === m ? C.white : C.purpleDim);', '	for (let x = 0; x < 6; x++) led(x, 0, x === m ? C.white : x === 5 && m === 6 ? C.amber : C.purpleDim);');
		rep('		a = b;\n	}\n	for', '		a = b;\n	} else if (a.length === NSLOT * (old + 3)) {   // saved with v2: the values of the v3 are added\n		const b = [], add = NEW.slice(3).map(x => x[1]);\n		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * (old + 3), (i + 1) * (old + 3)).concat(add));\n		a = b;\n	}\n	for');
	}
	return s;
}
// one more Rings with one voice: gate on its input, fade on its output (before the mute)
function voicePatch() {
	const P = new Patcher([100, 100, 640, 420]);
	const ain = P.obj('in~ 2', 20, 20), m = P.obj('in 1', 120, 20), r = P.obj('route gate out fm strum', 120, 60), rg = P.obj('cex.rngs~', 20, 220);
	P.link(m, 0, r, 0);
	const ramp = (out, ms, x) => { const a = P.msg('$1 ' + ms, x, 95), l = P.obj('line~', x, 125); P.link(r, out, a, 0); P.link(a, 0, l, 0); return l; };
	const g = ramp(0, 15, 120), f = ramp(1, 30, 200), gx = P.obj('*~ 0.', 20, 170);
	P.link(ain, 0, gx, 0); P.link(g, 0, gx, 1); P.link(gx, 0, rg, 0);
	const fm = P.obj('sig~', 280, 95); P.link(r, 2, fm, 0); P.link(fm, 0, rg, 1);
	const ck = P.obj('click~', 340, 125), b = P.obj('t b', 340, 95); P.link(r, 3, b, 0); P.link(b, 0, ck, 0); P.link(ck, 0, rg, 7);
	P.link(r, 4, rg, 0);                       // structure, brightness, damping, position, frequency, model, easter, polyphony
	const lb = P.obj('loadbang', 420, 20), t = P.obj('t b b b', 420, 50), ms = ['1', '0', '1'].map((v, i) => P.msg(v, 420 + i * 50, 95));
	P.link(lb, 0, t, 0); ms.forEach((id, i) => { P.link(t, i, id, 0); P.link(id, 0, rg, [0, 6, 7][i]); });   // external input and strum, internal note
	[0, 1].forEach(c => { const x = P.obj('*~ 0.', 20 + c * 100, 280), o = P.obj('out~ ' + (c + 1), 20 + c * 100, 320); P.link(rg, c, x, 0); P.link(f, 0, x, 1); P.link(x, 0, o, 0); });
	if (checkLinks(P)) throw new Error('bad lines in rs_voice');
	fs.writeFileSync(path.join(ROOT, 'cex_audio_Resonator', 'rs_voice.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
}
// the scripts of the v2 of Strings: engine with exciters and strum of the chords, Launchpad with the exciters on the right column
function excScript(t, s, K) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('excScript: ' + a); s = s.replace(a, () => b); };
	if (t === 'engine') {
		rep('outlets = 5;', 'outlets = 6;');
		rep('v = 0 is ignored: Rings has no note off)', 'v = 0 ends Bow and Blow: Rings has no note off)');
		rep('//   width v | drywet v\n', '//   width v | drywet v\n//   exciter 0..3 | etime v (length of the noise burst) | strumms ms (chords: > 0 up, < 0 down) (v2)\n');
		rep('//   4 back to the controls', '//   5 x | b <param> <value> = parameters of the gen~ of the exciter and of the body (v2)\n//   4 back to the controls');
		rep('case "note": if (a.length > 1 && Number(a[1]) > 0) play(v, Number(a[1])); break;',
			'case "note": if (a.length > 1) noteIn(v, Number(a[1])); break;\n		case "exciter": setExciter(clamp(Math.round(v), 0, 3)); break;\n		case "etime": burst = 40 * Math.pow(2, (v - 0.5) * 6); break;\n		case "strumms": strumMs = Math.round(v); break;');
		rep('function sendModel() { outlet(0, "model", model); outlet(0, "easter", synth); showModel(); }', 'function sendModel() { outlet(0, "model", model); outlet(0, "easter", synth); showModel(); excSetup(); }');
		rep('bendX * bendRange, -48, 48));\n	} else', 'bendX * bendRange, -48, 48));\n		exc("freq", 440 * Math.pow(2, (note - 69 + clamp(transp + fine / 100 + bendX * bendRange, -48, 48)) / 12));\n	} else');
		rep('outlet(3, "noise", noise * v / 127);', 'outlet(3, "noise", noise * v / 127, burst);');
		rep('let freq = 48,', 'let burst = 40;                                 // ms, noise burst\nlet freq = 48,');
		s += fs.readFileSync(path.join(__dirname, 'templates', 'enginestrings.js'), 'utf8');
	}
	if (t === 'launchpad') {
		rep('// Right column (top to bottom): 1 layout A/B, ', '// Right column (top to bottom): 1 layout A/B, 2 next exciter, ');
		newKeys(rep, K);
		rep('drawTop(); break;\n		case "snaps"', 'drawTop(); else if (a[0] === "Exciter") drawScenes(); break;\n		case "snaps"');
		rep('	if (i === 5) { if (vel', '	if (i === 1) { if (vel > 0) outlet(0, "Exciter", (Math.round(cur.Exciter || 0) + 1) % 4); return; }\n	if (i === 5) { if (vel');
		rep('	} else delete held[k];', '	} else if (held[k] !== undefined) { outlet(3, "note", held[k], 0); delete held[k]; }   // the release ends Bow and Blow');
		rep('		if (i === 5) c =', '		if (i === 1) c = [C.tealDim, C.teal, C.amber, C.blue][Math.round(cur.Exciter || 0)];\n		if (i === 5) c =');
	}
	return s;
}
// Launchpad: the controls of a v2 go last in the snapshots, the old ones get their initial values
function newKeys(rep, K) {
	rep('const NSLOT = 40', 'const NEW = ' + JSON.stringify(K.NEW.concat(K.NEW3 || [], K.NEW4 || [])) + ';   // controls added by the v2: the last values of a snapshot\nconst NSLOT = 40');
	rep('	snaps = new Array(NSLOT).fill(null);\n	for', '	snaps = new Array(NSLOT).fill(null);\n	const old = KEYS.length - NEW.length;\n	if (a.length === NSLOT * old) {               // saved with v1: the new values are added\n		const b = [], add = NEW.map(x => x[1]);\n		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * old, (i + 1) * old).concat(add));\n		a = b;\n	}\n	for');
}
// the scripts of the Resonator: engine with the MIDI notes, Launchpad with MIDI and Gate on the right column
function midiScript(t, s, K) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('midiScript: ' + a); s = s.replace(a, () => b); };
	if (t === 'engine') {
		rep('outlets = 5;', 'outlets = 6;');
		rep('//   width v | drywet v\n', '//   width v | drywet v\n//   midi 0/1 | mnote p v (notes of another track) | gate 0/1 | mtransp st (v2, MIDI From)\n');
		rep('//   4 back to the controls', '//   5 MIDI From: gate, v1-v3 (the other Rings), show (note name)\n//   4 back to the controls');
		rep('active = 0; outlet(0, "polyphony", POLY[poly]); voices(); break;', 'active = 0; if (midi) midiSetup(); else { outlet(0, "polyphony", POLY[poly]); voices(); } break;');
		rep('case "note": if (a.length > 1', 'case "note": if (midi) key(v, Number(a[1])); else if (a.length > 1');
		rep('		case "bend":', '		case "mnote": if (midi) key(v, Number(a[1])); break;\n		case "midi": midi = v ? 1 : 0; midiSetup(); break;\n		case "gate": mgate = v ? 1 : 0; if (midi) midiSetup(); break;\n		case "mtransp": mtransp = v; if (midi) tuneAll(); break;\n		case "bend":');
		rep('function pitch() {\n', 'function pitch() {\n	if (midi) { tuneAll(); return; }\n');
		rep('	outlet(3, "bang");\n	active', '	if (midi) { vox.forEach((x, i) => { if (x.on) hit(i); }); return; }   // Strum 1/4, 1/8, 1/16: all the notes\n	outlet(3, "bang");\n	active');
		rep('strumMode === 0 ? 0 : 1', 'strumMode === 0 && !midi ? 0 : 1');
		s += fs.readFileSync(path.join(__dirname, 'templates', 'enginemidi.js'), 'utf8');
	}
	if (t === 'launchpad') {
		rep('// Right column (top to bottom): 1 layout A/B, ', '// Right column (top to bottom): 1 layout A/B, 2 MIDI From on/off, 5 its Gate, ');
		newKeys(rep, K);
		rep('drawTop(); break;\n		case "snaps"', 'drawTop(); else if (a[0] === "MIDI" || a[0] === "Gate") drawScenes(); break;\n		case "snaps"');
		rep('	if (i === 5) { if (vel', '	if (i === 1 || i === 4) { const k = i === 1 ? "MIDI" : "Gate"; if (vel > 0) outlet(0, k, cur[k] ? 0 : 1); return; }\n	if (i === 5) { if (vel');
		rep('	} else delete held[k];', '	} else if (held[k] !== undefined) { outlet(3, "note", held[k], 0); delete held[k]; }   // the release counts with MIDI From on');
		rep('		if (i === 5) c =', '		if (i === 1) c = cur.MIDI ? C.white : C.purpleDim;\n		if (i === 4) c = cur.Gate ? C.white : C.tealDim;\n		if (i === 5) c =');
	}
	return s;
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
function writeDevice(K) {
	const { P, LAYOUT } = device(K);
	const dir = path.join(ROOT, K.dir);
	if (checkLinks(P)) throw new Error('bad patch lines in ' + K.device);
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, K.device, dir);   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from(K.type), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(dir, K.device + '.amxd'), buf);
	fs.writeFileSync(path.join(dir, '_debug_' + K.device + '.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	// scripts from the templates
	const tdir = path.join(__dirname, 'templates');
	const kind = K.prefix === 'st' ? 'strings' : 'resonator';
	for (const t of ['engine', 'layout', 'xy', 'voices', 'launchpad']) {
		let s = fs.readFileSync(path.join(tdir, t + '.js'), 'utf8')
			.replace(/__P__/g, K.prefix).replace(/__DEVICE__/g, K.device).replace(/__KIND__/g, kind)
			.replace(/__KEYS__/g, JSON.stringify(K.keys.concat((K.NEW || []).map(n => n[0]), (K.NEW3 || []).map(n => n[0]), (K.NEW4 || []).map(n => n[0])).map(k => k.replace(/ /g, '_'))))
			.replace(/__BASE__/g, String(K.base));
		if (K.midi) s = midiScript(t, s, K);
		if (K.comb) s = combScript(t, s, K);
		if (K.material) s = materialScript(t, s, K);
		if (K.excbody) s = excScript(t, s, K);
		if (t === 'layout') {
			const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
			s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
		}
		fs.writeFileSync(path.join(dir, `${K.prefix}_${t}.js`), s, 'utf8');
	}
	console.log('written', K.device, '(' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines, ' + Object.keys(LAYOUT).length + ' layout objects)');
}

MAT.write(path.join(ROOT, 'cex_audio_Resonator'), 'rs', 'cex_audio_Resonator', 'Structure');
writeDevice(KINDS.strings);
writeDevice(KINDS.resonator);
voicePatch();
