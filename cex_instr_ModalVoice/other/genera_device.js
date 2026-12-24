// genera_device.js - cex_instr_ModalVoice
// Generates the Max for Live instrument cex_instr_ModalVoice.amxd (v2: Motion column, objects with ids from 1001; v3: Material panel, ids from 2001), the voice patch mo_voice.maxpat (for poly~)
// and the layout table in mo_layout.js. Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from cex_instr_MacroVoice (via cex_instr_ShapeOsc).
'use strict';
const fs = require('fs');
const path = require('path');

const OUTDIR = path.resolve(__dirname, '..');
const DEVICE_W = 936;
const MAT = require('./material.js');   // v3: Material panel, shared with cex_audio_Resonator

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'in': [0, 1], 'out~': [1, 0], 'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1],
		't': [1, nargs], 'r': [0, 1], 's': [1, 0], 'line': [3, 3], 'line~': [2, 2, [S, 'bang']],
		'*~': [2, 1, [S]], 'cex.elmnts~': [16, 3, [S, S, '']], 'poly~': [1, 2, [S, S]], 'sig~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], '!/': [2, 1], 'minimum': [2, 1], 'dbtoa': [1, 1],
		'plugout~': [2, 2, [S, S]], 'sel': [2, nargs + 1], 'delay': [2, 1], 'gate': [2, 1], '>=': [2, 1],
		'pattr': [1, 3], 'phasor~': [2, 1, [S]], 'send~': [1, 0], 'receive~': [1, 1, [S]], 'play~': [1, 2, [S, 'bang']], 'snapshot~': [2, 1], 'buffer~': [1, 2, ['float', 'bang']], 'opendialog': [1, 2], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { mo_voice: [1, 5], mo_motion: [1, 6], mo_wav: [1, 3], mo_alloc: [1, 1], mo_layout: [1, 0], mo_material: [1, 5], mo_launchpad: [1, 4] };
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
		box.id = 'obj-' + (this.hi ? this.hi++ : ++this.n);   // objects of v2: from 1001, the ids of v1 do not change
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
	toggle(name, short, text, init, x, y, w, h) {
		return this.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
			mode: 1, text, texton: text, patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, 1, init, 9, { parameter_enum: ['off', 'on'] }) } });
	}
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

function genBox(P, code, nin, nout, x, y) {   // as in cex_audio_Filter/other/genera_device.js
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

// ---------- parameters ----------
const AMBER = [0.94, 0.66, 0.12, 1], TEAL = [0.18, 0.7, 0.55, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];
const PURPLE = [0.69, 0.66, 0.93, 1];
const MODELS = ['Modal', 'String', 'Strings', 'Ominous'];
// what Geometry does in each model (text under the Model tabs in layout A)
const HINTS = [['Geometry:', 'plate to bell'], ['Geometry:', 'string stiffness'], ['Chord:', ''], ['Dark FM', 'drone voice']];
// dials: [varname/longname, short name, min, max, initial, options, destination]
// destination: 'el:<msg>' = message to every vb.mi.elmnts~, 'voice:<msg>' = mo_voice.js in every voice,
//              'main' = main patch
const DIALS = [
	['Bow', 'Bow', 0, 1, 0, { color: TEAL }, 'el:bow'],
	['Blow', 'Blow', 0, 1, 0, { color: TEAL }, 'el:blow'],
	['Strike', 'Strike', 0, 1, 0.8, { color: TEAL }, 'el:strike'],
	['Contour', 'Contour', 0, 1, 0.2, { color: TEAL }, 'el:contour'],
	['Flow', 'Flow', 0, 1, 0.5, { color: TEAL }, 'el:flow'],
	['Mallet', 'Mallet', 0, 1, 0.5, { color: TEAL }, 'el:mallet'],
	['Bow T', 'Bow T', 0, 1, 0.5, { color: TEAL }, 'el:bow_timbre'],
	['Blow T', 'Blow T', 0, 1, 0.5, { color: TEAL }, 'el:blow_timbre'],
	['Strike T', 'Strike T', 0, 1, 0.5, { color: TEAL }, 'el:strike_timbre'],
	['Timbre', 'Timbre', 0, 1, 0.5, { color: TEAL }, 'main'],
	['Geometry', 'Geometry', 0, 1, 0.4, { color: PURPLE }, 'el:geometry'],
	['Brightness', 'Bright', 0, 1, 0.6, { color: PURPLE }, 'el:brightness'],
	['Damping', 'Damping', 0, 1, 0.5, { color: PURPLE }, 'el:damping'],
	['Position', 'Position', 0, 1, 0.3, { color: PURPLE }, 'el:position'],
	['Space', 'Space', 0, 1, 0.6, { color: PURPLE }, 'el:space'],
	['Fine', 'Fine', -100, 100, 0, { unit: 0, int: true }, 'voice:fine'],
	['Transp', 'Transp', -24, 24, 0, { unit: 7, int: true }, 'voice:transp'],
	['Glide', 'Glide', 0, 2000, 0, { unit: 2, exp: 2 }, 'voice:glide'],
	['Bend', 'Bend', 0, 24, 2, { unit: 7, int: true }, 'main'],
	['Velo', 'Velo', 0, 1, 0.5, {}, 'voice:velo'],
	['Level', 'Level', -70, 6, -6, { unit: 4 }, 'main']
];
// v2, Motion column: dials (destination 'main'), then the menus and toggles of motionPanel()
const MOTION = [
	['WAV', 'WAV', 0, 1, 0.8, { color: TEAL }],
	['LFO Rate', 'LFO', 0.01, 20, 0.3, { unit: 3, exp: 3, color: PURPLE }],
	['LFO Geo', '>Geo', -1, 1, 0, { color: PURPLE }],
	['LFO Pos', '>Pos', -1, 1, 0, { color: PURPLE }],
	['LFO Bright', '>Bright', -1, 1, 0, { color: PURPLE }]
];
const SHAPES = ['Sine', 'Tri', 'Saw', 'Square', 'Step', 'Random'];
const DIV_LABELS = ['1/1', '1/2', '1/4', '1/8', '1/16', '1/32', '1/2T', '1/4T', '1/8T', '1/16T', '1/2D', '1/4D', '1/8D'];
const BANKS = [
	['Exciter', ['Bow', 'Blow', 'Strike', 'Contour', 'Flow', 'Mallet', 'Bow T', 'Strike T']],
	['Resonator', ['Geometry', 'Brightness', 'Damping', 'Position', 'Space', 'Blow T', 'Transp', 'Level']],
	['Motion', ['LFO Rate', 'LFO Shape', 'LFO Geo', 'LFO Pos', 'LFO Bright', 'Freeze', 'WAV', 'Space']],
	MAT.BANK(['Space'])
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const X3 = (x0, dx) => [x0, x0 + dx, x0 + 2 * dx];
const EA = X3(108, 58), RA = X3(304, 58), PA = X3(492, 60), RB = X3(486, 56);
const d = (x, y, h = 48) => [x, y, 44, h];
const both = r => [r, r], m3 = (x, y) => both([x, y, 38, 48]);
const R = {
	panBG: both([0, 0, 936, 169]), panV3: both([786, 2, 148, 165]), ...MAT.RECTS,
	panA1: [[2, 2, 96, 165], [2, 2, 96, 165]], panA2: [[102, 2, 190, 165], null], panA3: [[296, 2, 186, 165], null],
	panA4: [[486, 2, 176, 165], null],
	panB2: [null, [102, 2, 170, 165]], panB3: [null, [276, 2, 200, 165]], panB4: [null, [480, 2, 182, 165]],
	lbl_model: [[8, 4, 60, 16], [8, 4, 60, 16]],
	Model: [[8, 22, 84, 76], [8, 22, 84, 138]],
	hint1: [[8, 104, 86, 16], null], hint2: [[8, 118, 86, 16], null],
	lbl_exc: [[108, 2, 60, 16], null], lbl_res: [[302, 4, 80, 16], null], lbl_play: [[492, 4, 80, 16], null],
	lbl_voices: [[552, 92, 46, 14], null], lbl_mix: [null, [108, 4, 90, 14]], lbl_xy: [null, [282, 4, 150, 14]],
	lbl_resout: [null, [486, 4, 110, 14]],
	Bow: [d(EA[0], 17), null], Blow: [d(EA[1], 17), null], Strike: [d(EA[2], 17), null],
	Contour: [d(EA[0], 67), d(220, 22)], Flow: [d(EA[1], 67), null], Mallet: [d(EA[2], 67), null],
	'Bow T': [d(EA[0], 117), null], 'Blow T': [d(EA[1], 117), null], 'Strike T': [d(EA[2], 117), null],
	Timbre: [null, d(220, 92)],
	Geometry: [d(RA[0], 22), null], Brightness: [d(RA[1], 22), null], Damping: [d(RA[2], 22), d(RB[0], 20)],
	Position: [d(RA[0], 94), d(RB[1], 20)], Space: [d(RA[1], 94), d(RB[2], 20)], Fine: [d(RA[2], 94), null],
	Transp: [d(PA[0], 22), d(RB[0], 84)], Glide: [d(PA[1], 22), null], Bend: [d(PA[2], 22), null],
	Velo: [d(PA[0], 92), d(RB[1], 84)], Voices: [[552, 108, 44, 15], null], Level: [d(PA[2], 92), d(RB[2], 84)],
	mix: [null, [108, 20, 104, 140]],
	xy: [null, [282, 20, 188, 140]],
	panV2: both([666, 2, 116, 165]), lbl_motion: both([670, 4, 60, 16]), UI: both([737, 4, 42, 15]),
	wave: both([670, 22, 76, 20]), drop: both([670, 22, 76, 20]), Open: both([749, 22, 30, 20]),
	WAV: m3(667, 45), 'LFO Rate': m3(705, 45),
	'LFO Shape': both([744, 46, 36, 14]), 'LFO Sync': both([744, 62, 36, 14]), 'LFO Div': both([744, 78, 36, 14]),
	'LFO Geo': m3(667, 96), 'LFO Pos': m3(705, 96), 'LFO Bright': m3(743, 96), Freeze: both([670, 148, 109, 15]),
	Launchpad: [[492, 146, 166, 16], [486, 146, 170, 16]]
};
const LAYOUT = {};   // varname -> [rectA, rectB, -1]
function place(P, id, key) {
	const [a, b] = R[key];
	const box = P.get(id);
	box.varname = box.varname || key;
	box.presentation = 1;
	box.presentation_rect = a || b;
	if (!a) box.hidden = 1;
	LAYOUT[box.varname] = [a, b, -1];
	return id;
}
const snd = n => n.toLowerCase().replace(/ /g, '_');

// ---------- voice patch (poly~) ----------
function voicePatch() {
	const P = new Patcher([100, 100, 1300, 620]);
	const inl = P.obj('in 1', 20, 20);   // inside poly~ messages arrive only through [in], not [inlet]
	const js = P.obj('v8 mo_voice.js', 20, 70);
	P.link(inl, 0, js, 0);
	const el = P.obj('cex.elmnts~', 20, 330);
	P.get(el).patching_rect[2] = 400;
	const ln = P.obj('line 60. 5', 20, 130), pn = P.obj('prepend note', 20, 160);
	P.link(js, 0, ln, 0); P.link(ln, 0, pn, 0); P.link(pn, 0, el, 0);
	P.link(js, 1, el, 0);                                     // gate: play 0/1
	const sg = P.obj('sig~', 160, 160); P.link(js, 2, sg, 0); P.link(sg, 0, el, 4);   // strength (velocity)
	const o1 = P.obj('out~ 1', 20, 400), o2 = P.obj('out~ 2', 120, 400);
	P.link(el, 0, o1, 0); P.link(el, 1, o2, 0);
	let x = 460;
	const route = (name, msgname, dest, pre) => {
		const r = P.obj('r ---' + name, x, 200);
		let src = r;
		if (pre) { const m = P.obj(pre, x, 225); P.link(r, 0, m, 0); src = m; }
		const p = P.obj('prepend ' + msgname, x, 250); P.link(src, 0, p, 0); P.link(p, 0, dest, 0);
		x += 120;
		return r;
	};
	// Model: 0-2 = resonator models, 3 = easter egg (Ominous voice)
	route('model', 'model', el, 'minimum 2');
	route('model', 'easteregg', el, '>= 3');
	DIALS.forEach(dd => {
		const [kind, m] = dd[6].split(':');
		// Space above 1.1 (inside the object: value x 1.11) freezes the reverb: keep the dial just below
		if (kind === 'el') route(snd(dd[0]), m, el, m === 'space' ? '* 0.98' : null);
		if (kind === 'voice') route(snd(dd[0]), m, js);
	});
	route('bend', 'bend', js);
	// v2: the LFO of the main patch on the inputs of Geometry, Position and Brightness (their attenuverters stay at 1)
	P.hi = 1001;
	const lb = P.obj('loadbang', 460, 300), one = P.msg('1.', 530, 300); P.link(lb, 0, one, 0);
	[['mogeo', 11], ['mopos', 12], ['mobri', 13]].forEach(([n, i], k) => {
		const r = P.obj('receive~ ---' + n, 620 + k * 160, 300); P.link(r, 0, el, i); P.link(one, 0, el, i);
	});
	// v2: the WAV, played once by every note into the external strike input
	const pl = P.obj('play~ ---mowav', 260, 200), vg = P.obj('*~ 0.', 260, 230), wl = P.obj('*~ 0.', 260, 260), st = P.msg('start', 260, 170);
	P.link(js, 3, vg, 1); P.link(js, 4, st, 0); P.link(st, 0, pl, 0); P.link(pl, 0, vg, 0); P.link(vg, 0, wl, 0); P.link(wl, 0, el, 1);
	const rw = P.obj('r ---wavlevel', 340, 230); P.link(rw, 0, wl, 1);
	const rs = P.obj('r ---mowset', 340, 140), sm = P.msg('set ---mowav', 340, 170); P.link(rs, 0, sm, 0); P.link(sm, 0, pl, 0);
	P.hi = 2001;                              // v3: modes and buzz of the material
	const rmat = P.obj('r ---material', 20, 290); P.link(rmat, 0, el, 0);
	const json = require(path.resolve(__dirname, '..', '..', 'riposo.js')).restPatch(P.toJSON(), { out: true });   // the engine rests when the voice is silent
	fs.writeFileSync(path.join(OUTDIR, 'mo_voice.maxpat'), JSON.stringify(json, null, '\t') + '\n', 'utf8');
	console.log('written mo_voice.maxpat');
}

// ---------- v2: Motion column (WAV strike, LFO, Freeze) ----------
// returns the controls: name -> object id
function motionPanel(P, dial, mm, hint2, xy) {
	const X = 20, Y = 1000, ctl = {};
	place(P, P.name(P.panel(X, 720), 'panV2'), 'panV2');
	P.boxes.unshift(P.boxes.pop());            // in front of the background panel only
	place(P, P.name(P.comment('Motion', 1200, 800, 60, { textcolor: PURPLE }), 'lbl_motion'), 'lbl_motion');
	MOTION.forEach(([n, s, a, b, i, o], k) => { ctl[n] = P.dial(n, s, a, b, i, X + 500 + k * 70, Y, o); place(P, ctl[n], n); });
	ctl['LFO Shape'] = P.menu('LFO Shape', 'LFO Shape', SHAPES, 0, X + 900, Y);
	ctl['LFO Sync'] = P.toggle('LFO Sync', 'LFO Sync', 'Sync', 0, X + 900, Y + 30, 36, 14);
	ctl['LFO Div'] = P.menu('LFO Div', 'LFO Div', DIV_LABELS, 2, X + 900, Y + 60);
	ctl.Freeze = P.toggle('Freeze', 'Freeze', 'Freeze', 0, X + 900, Y + 90, 109, 15);
	['LFO Shape', 'LFO Sync', 'LFO Div', 'Freeze'].forEach(n => place(P, ctl[n], n));
	// LFO rate, chord name, Space and Freeze
	const js = P.obj('v8 mo_motion.js', X, Y + 200);
	const to = (src, k, o, x, y) => { const p = P.obj('prepend ' + k, x, y); P.link(src, o, p, 0); P.link(p, 0, js, 0); };
	[[ctl['LFO Rate'], 'rate'], [ctl['LFO Div'], 'div'], [ctl['LFO Sync'], 'sync'], [mm, 'model'], [dial.Geometry, 'geo'], [dial.Space, 'space'], [ctl.Freeze, 'freeze']]
		.forEach(([o, k], i) => to(o, k, 0, X + i * 110, Y + 150));
	const g = genBox(P, fs.readFileSync(path.join(__dirname, 'motion.genexpr'), 'utf8').replace(/\r/g, ''), 1, 1, X, Y + 300);
	const ph = P.obj('phasor~ 0.075 @lock 1', X, Y + 260), ps = P.obj('prepend shape', X + 200, Y + 260);
	P.link(js, 0, ph, 0); P.link(ph, 0, g, 0); P.link(ctl['LFO Shape'], 0, ps, 0); P.link(ps, 0, g, 0);
	P.link(js, 1, ctl['LFO Rate'], 0); P.link(js, 2, ctl['LFO Div'], 0); P.link(js, 3, hint2, 0); P.link(js, 4, xy, 0);
	const ss = P.obj('s ---space', X + 500, Y + 230); P.link(js, 5, ss, 0);
	// an amount of 1 moves the control by +-0.5 (the object adds 1.65 x the signal)
	[['LFO Geo', 'mogeo'], ['LFO Pos', 'mopos'], ['LFO Bright', 'mobri']].forEach(([n, s], i) => {
		const m = P.obj('* 0.30303', X + 350 + i * 130, Y + 300), a = P.obj('*~ 0.', X + i * 100, Y + 340), o = P.obj('send~ ---' + s, X + i * 130, Y + 370);
		P.link(ctl[n], 0, m, 0); P.link(m, 0, a, 1); P.link(g, 0, a, 0); P.link(a, 0, o, 0);
		if (i === 0) { const sn = P.obj('snapshot~ 60', X, Y + 400), k = P.obj('* 1.65', X, Y + 430); P.link(a, 0, sn, 0); P.link(sn, 0, k, 0); to(k, 'lfo', 0, X, Y + 460); }
	});
	// WAV
	const wl = P.obj('s ---wavlevel', X + 500, Y + 60); P.link(ctl.WAV, 0, wl, 0);
	const bf = P.obj('buffer~ ---mowav 100 1', X + 1100, Y), wj = P.obj('v8 mo_wav.js', X + 1100, Y + 200), fl = P.msg('fileloaded', X + 1100, Y + 30);
	P.link(bf, 1, fl, 0); P.link(fl, 0, wj, 0);
	const tw = (src, k, x, y) => { const p = P.obj('prepend ' + k, x, y); P.link(src, 0, p, 0); P.link(p, 0, wj, 0); };
	// in Live live.drop must be a parameter (type 4, file) to receive drops; the path that counts is the one in mo_file
	const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop WAV',
		decodemode: 0, patching_rect: [X + 1300, Y + 40, 76, 20], varname: 'drop', fontsize: 9.0,
		saved_attribute_attributes: { valueof: { parameter_longname: 'Drop file', parameter_shortname: 'Drop', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
	const wv = P.v8ui('mo_wave.js', 0, X + 1300, Y, 76, 20);      // after the drop box: it is drawn behind it
	place(P, dr, 'drop'); place(P, P.name(wv, 'wave'), 'wave'); tw(dr, 'drop', X + 1300, Y + 70);
	const op = P.lbutton('Open', 'Open', X + 1420, Y), ot = P.obj('t b', X + 1420, Y + 30), od = P.obj('opendialog WAVE AIFF', X + 1420, Y + 60);
	place(P, op, 'Open'); P.link(op, 0, ot, 0); P.link(ot, 0, od, 0); tw(od, 'openfile', X + 1420, Y + 90);
	const rt = P.obj('route legend replace', X + 1100, Y + 230), pl = P.obj('prepend legend', X + 1100, Y + 260), pr = P.obj('prepend replace', X + 1220, Y + 260);
	P.link(wj, 0, rt, 0); P.link(rt, 0, pl, 0); P.link(pl, 0, dr, 0); P.link(rt, 1, pr, 0); P.link(pr, 0, bf, 0); P.link(wj, 2, wv, 0);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr mo_file', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [X + 1300, Y + 230, 100, 22], varname: 'mo_file',
		saved_attribute_attributes: { valueof: { parameter_longname: 'WAV file', parameter_shortname: 'WavFile',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(wj, 1, pa, 0); tw(pa, 'file', X + 1300, Y + 260);
	// when the device is ready: name of the buffer, then (300 ms later) the stored file
	const td = P.obj('live.thisdevice', X + 1600, Y), tb = P.obj('t b b b', X + 1600, Y + 30), bm = P.msg('buf ---mowav', X + 1700, Y + 60), sb = P.obj('s ---mowset', X + 1800, Y + 60),
		dl = P.obj('delay 300', X + 1600, Y + 60), im = P.msg('init', X + 1600, Y + 90);
	P.link(td, 0, tb, 0); P.link(tb, 2, sb, 0); P.link(tb, 1, bm, 0); P.link(bm, 0, wj, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, im, 0);
	P.link(im, 0, wj, 0); P.link(im, 0, js, 0);
	return ctl;
}

// ---------- main device ----------
function device() {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: DEVICE_W });
	// panels
	Object.keys(R).filter(k => k.startsWith('pan') && k !== 'panV2' && k !== 'panV3').sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => { const p = P.panel(20 + i * 70, 760); if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 }); place(P, P.name(p, k), k); });
	// MIDI, allocation, voices, output
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), pn = P.obj('prepend note', 20, 80);
	const al = P.obj('v8 mo_alloc.js', 20, 110), poly = P.obj('poly~ mo_voice 4', 20, 150);
	P.link(mi, 0, mp, 0); P.link(mp, 0, pn, 0); P.link(pn, 0, al, 0); P.link(al, 0, poly, 0);
	const xb = P.obj('xbendin', 160, 50), sub = P.obj('- 8192', 160, 80), dv = P.obj('/ 8192.', 160, 110),
		mul = P.obj('* 2.', 160, 140), sb = P.obj('s ---bend', 160, 170);
	P.link(mi, 0, xb, 0); P.link(xb, 0, sub, 0); P.link(sub, 0, dv, 0); P.link(dv, 0, mul, 0); P.link(mul, 0, sb, 0);
	const aL = P.obj('*~ 0.5', 20, 200), aR = P.obj('*~ 0.5', 80, 200);
	const lL = P.obj('*~ 0.5', 20, 260), lR = P.obj('*~ 0.5', 80, 260), po = P.obj('plugout~ 1 2', 20, 300);
	P.link(poly, 0, aL, 0); P.link(poly, 1, aR, 0); P.link(aL, 0, lL, 0); P.link(aR, 0, lR, 0);
	P.link(lL, 0, po, 0); P.link(lR, 0, po, 1);
	const db = P.obj('dbtoa', 160, 200), dm = P.msg('$1 20', 160, 230), dl = P.obj('line~', 160, 260);
	P.link(db, 0, dm, 0); P.link(dm, 0, dl, 0); P.link(dl, 0, lL, 1); P.link(dl, 0, lR, 1);
	// dials
	const dial = {};
	DIALS.forEach((dd, i) => {
		const [name, short, min, max, init, opts, dest] = dd;
		const id = P.dial(name, short, min, max, init, 400 + (i % 7) * 60, 20 + Math.floor(i / 7) * 70, opts);
		place(P, id, name);
		dial[name] = id;
		if (dest !== 'main') { const s = P.obj('s ---' + snd(name), 400 + (i % 7) * 60, 70 + Math.floor(i / 7) * 70); if (name === 'Geometry') P._geo = s; else if (name !== 'Space') P.link(id, 0, s, 0); }   // Space goes through mo_motion.js, Geometry through mo_material.js
	});
	P.link(dial.Bend, 0, mul, 1);
	P.link(dial.Level, 0, db, 0);
	// Timbre (layout B): moves Bow T, Blow T and Strike T together. The gate opens 1 s after loading,
	// so the stored Timbre value does not overwrite the three timbres when the set is opened.
	const tg = P.obj('gate', 400, 240), tlb = P.obj('loadbang', 460, 180), tdl = P.obj('delay 1000', 460, 205),
		t1 = P.msg('1', 460, 230), tt = P.obj('t f f f', 400, 270);
	P.link(tlb, 0, tdl, 0); P.link(tdl, 0, t1, 0); P.link(t1, 0, tg, 0); P.link(dial.Timbre, 0, tg, 1); P.link(tg, 0, tt, 0);
	P.link(tt, 0, dial['Strike T'], 0); P.link(tt, 1, dial['Blow T'], 0); P.link(tt, 2, dial['Bow T'], 0);
	// model: live.tab (4 rows) + hint of what Geometry does
	const mm = P.tab('Model', 'Model', MODELS, 0, 20, 400, 84, 76, 0, 4);
	place(P, mm, 'Model');
	const sm = P.obj('s ---model', 120, 400); P.link(mm, 0, sm, 0);
	const hs = P.obj('sel 0 1 2 3', 20, 500);
	P.link(mm, 0, hs, 0);
	const hintId = [];
	[0, 1].forEach(j => {
		const hint = P.comment(HINTS[0][j], 20, 600 + j * 24, 86, { textcolor: j ? LIGHT_TXT : GREY_TXT });
		place(P, P.name(hint, 'hint' + (j + 1)), 'hint' + (j + 1));
		hintId.push(hint);
		HINTS.forEach((h, i) => { const m = P.msg('set ' + h[j], 20 + i * 180, 540 + j * 26); if (h[j] && i) P.link(hs, i, m, 0);   // Modal: mo_material.js
		 P.link(m, 0, hint, 0); });   // the name of the chord comes from mo_motion.js
	});
	// voices, UI layout
	const vo = P.numbox('Voices', 'Voices', 1, 4, 2, 600, 180); place(P, vo, 'Voices');
	const pv = P.obj('prepend voices', 600, 220); P.link(vo, 0, pv, 0); P.link(pv, 0, al, 0);
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 660, 180, 42, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 mo_layout.js', 660, 260), pl = P.obj('prepend layout', 660, 220);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	// section labels
	const lblId = {};
	[['lbl_model', 'Model', AMBER], ['lbl_exc', 'Exciter', TEAL], ['lbl_res', 'Resonator', PURPLE], ['lbl_play', 'Play · Out', GREY_TXT],
		['lbl_voices', 'Voices', GREY_TXT], ['lbl_mix', 'Exciter mix', TEAL], ['lbl_xy', 'Geometry × Brightness', PURPLE],
		['lbl_resout', 'Resonator · Out', PURPLE]]
		.forEach(([k, t, c], i) => { lblId[k] = P.comment(t, 1200, 520 + i * 24, 120, { textcolor: c }); place(P, P.name(lblId[k], k), k); });
	// exciter mixer (layout B): three faders that drive Bow, Blow and Strike
	const mx = P.v8ui('mo_mix.js', 1, 820, 600, 104, 140); place(P, P.name(mx, 'mix'), 'mix');
	const mr = P.obj('route Bow Blow Strike', 820, 760);
	P.link(mx, 0, mr, 0); P.link(mr, 0, dial.Bow, 0); P.link(mr, 1, dial.Blow, 0); P.link(mr, 2, dial.Strike, 0);
	['Bow', 'Blow', 'Strike'].forEach((n, i) => { const p = P.obj('prepend show ' + i, 960, 600 + i * 30); P.link(dial[n], 0, p, 0); P.link(p, 0, mx, 0); });
	// XY pad (Geometry / Brightness, layout B)
	const xy = P.v8ui('mo_xy.js', 1, 820, 400, 188, 140); place(P, P.name(xy, 'xy'), 'xy');
	const xr = P.obj('route x y', 820, 560);
	P.link(xy, 0, xr, 0); P.link(xr, 1, dial.Brightness, 0);
	const tp = P.obj('prepend setx', 1040, 400), cp = P.obj('prepend sety', 1040, 430);
	P.link(dial.Brightness, 0, cp, 0); P.link(tp, 0, xy, 0); P.link(cp, 0, xy, 0);
	P.hi = 1001;
	const ctl2 = motionPanel(P, dial, mm, hintId[1], xy);
	P.hi2 = P.hi;
	// v3: Material. Geometry and the x of the pad go through mo_material.js
	P.hi = 2001;
	place(P, P.name(P.panel(20, 1600), 'panV3'), 'panV3'); P.boxes.unshift(P.boxes.pop());   // in front of the background panel only
	const mt = MAT.build(P, place, 'mo', 20, 1650), smt = P.obj('s ---material', 160, 1800);
	P.link(mt.js, 0, P._geo, 0); P.link(mt.js, 1, smt, 0); P.link(mt.geoActive, 0, dial.Geometry, 0); P.link(mt.back, 1, dial.Geometry, 0);
	const uil = (k, id) => { const [r, o] = mt.ui(k); P.link(r, o, id, 0); };
	uil('h1', hintId[0]); uil('h2', hintId[1]); uil('title', lblId.lbl_xy); uil('xy', xy); uil('setx', tp);
	[[dial.Geometry, 0, 'geo'], [mm, 0, 'model'], [xr, 0, 'padx']].forEach(([id, o, k], i) => { const p = P.obj('prepend ' + k, 500 + i * 110, 1730); P.link(id, o, p, 0); P.link(p, 0, mt.js, 0); });
	P.hi3 = P.hi; P.hi = 0;
	// parameter banks (Live / Roto-Control)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	// Launchpad Mini MK3 through the Live API (mo_launchpad.js)
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1300, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj('v8 mo_launchpad.js', 1300, 160);
	const td = P.obj('live.thisdevice', 1300, 60), ini = P.msg('init', 1300, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1400, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1500, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	// stored parameters: their values go to the script (snapshot capture, LEDs) and come back on recall
	const ctl = { Model: mm, Voices: vo };
	const KEYS = ['Model', 'Bow', 'Blow', 'Strike', 'Contour', 'Flow', 'Mallet', 'Bow T', 'Blow T', 'Strike T', 'Geometry',
		'Brightness', 'Damping', 'Position', 'Space', 'Fine', 'Transp', 'Glide', 'Bend', 'Velo', 'Voices', 'Level'];
	// v2: new values at the end; Freeze is not in the snapshots
	const KEYS2 = ['WAV', 'LFO Rate', 'LFO Geo', 'LFO Pos', 'LFO Bright', 'LFO Shape', 'LFO Sync', 'LFO Div', 'Freeze'];
	const KEYS3 = ['Material', 'Inharm', 'Buzz'];   // v3, after Freeze in the route
	const key = n => n.replace(/ /g, '_');
	const rr = P.obj('route ' + KEYS.concat(KEYS2, KEYS3).map(key).join(' '), 1300, 260);
	P.link(lp, 0, rr, 0);
	KEYS.forEach((n, i) => {
		const id = ctl[n] || dial[n];
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.hi = P.hi2;
	KEYS2.forEach((n, i) => {
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 260 + Math.floor(i / 6) * 30);
		P.link(ctl2[n], 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, KEYS.length + i, ctl2[n], 0);
	});
	P.hi = P.hi3;
	KEYS3.forEach((n, i) => {
		const pp = P.obj('prepend param ' + n, 1700 + i * 130, 340);
		P.link(mt.ctl[n], 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, KEYS.length + KEYS2.length + i, mt.ctl[n], 0);
	});
	P.hi = 0;
	P.link(lp, 2, ui, 0);
	P.link(lp, 3, al, 0);                   // keyboard notes (layout A)
	// the 32 snapshots are saved with the Live set (pattr as a hidden "blob" parameter)
	const pa = P.add({ maxclass: 'newobj', text: 'pattr mo_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1300, 320, 100, 22], varname: 'mo_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1300, 350);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	applyTheme(P);
	return P;
}

function writeAmxd(P, file) {
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, 'cex_instr_ModalVoice', path.resolve(__dirname, '..'));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('iiii'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(OUTDIR, file), buf);
	// the same patch as .maxpat, to open and inspect it in Max without Live
	fs.writeFileSync(path.join(OUTDIR, '_debug_cex_instr_ModalVoice.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log('written', file, '(' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines)');
}

function writeLayoutTable() {
	const f = path.join(OUTDIR, 'mo_layout.js');
	const src = fs.readFileSync(f, 'utf8');
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	const out = src.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	fs.writeFileSync(f, out, 'utf8');
	console.log('written layout table in mo_layout.js (' + Object.keys(LAYOUT).length + ' objects)');
}

MAT.write(OUTDIR, 'mo', 'cex_instr_ModalVoice', 'Geometry');
voicePatch();
writeAmxd(device(), 'cex_instr_ModalVoice.amxd');
writeLayoutTable();
