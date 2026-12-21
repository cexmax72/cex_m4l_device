// genera_device.js - cex_audio_Granular
// Generates the Max for Live audio effect cex_audio_Granular.amxd and the layout table in gr_layout.js. Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from Cex_GenPerf_001 / Cex_AutoGen_001.
'use strict';
const fs = require('fs');
const path = require('path');

const OUTDIR = path.resolve(__dirname, '..');
const DEVICE_W = 936;   // v3: Grain panel on the right (784 before)

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'in': [0, 1], 'out~': [1, 0], 'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1],
		't': [1, nargs], 'r': [0, 1], 's': [1, 0], 'line': [3, 3], 'line~': [2, 2, [S, 'bang']],
		'click~': [2, 1, [S]], '*~': [2, 1, [S]], '+~': [2, 1, [S]], '-~': [2, 1, [S]],
		'vb.mi.clds~': [10, 2, [S, S]], 'cex.clds~': [10, 2, [S, S]], 'plugin~': [2, 2, [S, S]], 'metro': [2, 1, ['bang']], 'vb.mi.plts~': [8, 3, [S, S, '']], 'poly~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], 'dbtoa': [1, 1], 'plugout~': [2, 2, [S, S]],
		'snapshot~': [2, 1], 'peakamp~': [2, 1], 'abs~': [1, 1, [S]], 'maximum~': [2, 1, [S]], 'counter': [5, 4], 'gate': [2, 2],
		'buffer~': [1, 2, ['float', 'bang']], 'info~': [1, 10], 'savedialog': [1, 3], 'opendialog': [1, 2],
		'sel': [2, 2], 'delay': [2, 1], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { gr_mode: [1, 3], gr_buffer: [1, 6], gr_layout: [1, 0], gr_launchpad: [1, 3] };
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
		box.id = 'obj-' + (this.hi ? this.hi++ : ++this.n);   // hi: objects added by v2, from 1001 (v1 keeps its ids)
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

// ---------- parameters ----------
const PURPLE = [0.56, 0.53, 0.91, 1], TEAL = [0.18, 0.7, 0.55, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];
const MODES = ['Granular', 'Stretch', 'Looping', 'Spectral'];
// dials: [name, short, min, max, initial, options, clds message ('' = handled in the patch)]
const DIALS = [
	['Position', 'Position', 0, 1, 0.3, { color: PURPLE }, 'position'],
	['Size', 'Size', 0, 1, 0.5, { color: PURPLE }, 'size'],
	['Pitch', 'Pitch', -24, 24, 0, { unit: 7, color: PURPLE }, 'pitch'],
	['Density', 'Density', 0, 1, 0.65, { color: PURPLE }, 'density'],
	['Texture', 'Texture', 0, 1, 0.5, { color: PURPLE }, 'texture'],
	['Dry Wet', 'Dry/Wet', 0, 1, 0.5, { color: TEAL }, 'drywet'],
	['Spread', 'Spread', 0, 1, 0.5, { color: TEAL }, 'spread'],
	['Feedback', 'Feedbk', 0, 1, 0, { color: TEAL }, 'feedback'],
	['Reverb', 'Reverb', 0, 1, 0.3, { color: TEAL }, 'reverb'],
	['In', 'In', -18, 18, 0, { unit: 4 }, 'in_gain'],
	['Out', 'Out', -70, 6, 0, { unit: 4 }, '']
];
const BANKS = [
	['Grains', ['Position', 'Size', 'Pitch', 'Density', 'Texture', 'Dry Wet', 'Spread', 'Feedback']],
	['Blend/IO', ['Reverb', 'In', 'Out', 'Mode', 'Freeze', 'Trig', 'Sync', 'Lofi']],
	['Buffer', ['Peak Freeze', 'Rnd Pos', 'Rnd Pitch', 'Scale', 'Freeze', 'Position', 'Size', 'Dry Wet']],
	['Grain', ['Window', 'Reverse', 'Texture', 'Size', 'Density', 'Position', 'Pitch', 'Dry Wet']]   // v3
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const R = {
	panBG: [[0, 0, 936, 169], [0, 0, 936, 169]], panV2: [[666, 2, 116, 165], [666, 2, 116, 165]],
	lbl_buf: [[670, 4, 60, 16], [670, 4, 60, 16]], wave: [[670, 20, 108, 30], [670, 20, 108, 30]],
	drop: [[670, 54, 108, 16], [670, 54, 108, 16]], Save: [[670, 74, 52, 16], [670, 74, 52, 16]],
	Open: [[726, 74, 52, 16], [726, 74, 52, 16]],
	'Rnd Pos': [[674, 94, 44, 48], [674, 94, 44, 48]], 'Rnd Pitch': [[730, 94, 44, 48], [730, 94, 44, 48]],
	'Peak Freeze': [[670, 147, 52, 16], [670, 147, 52, 16]], Scale: [[726, 147, 52, 16], [726, 147, 52, 16]],
	panA1: [[2, 2, 180, 165], null], panA2: [[186, 2, 240, 165], null], panA3: [[430, 2, 108, 165], null],
	panA4: [[542, 2, 120, 165], null],
	panB1: [null, [2, 2, 150, 165]], panB2: [null, [156, 2, 156, 165]], panB3: [null, [316, 2, 110, 165]],
	panB4: [null, [430, 2, 232, 165]],
	lbl_mode: [[8, 4, 60, 16], null], lbl_grains: [[192, 4, 60, 16], null], lbl_blend: [[436, 4, 60, 16], null],
	lbl_io: [[548, 4, 40, 16], null],
	Mode: [[8, 22, 168, 36], null],
	mode_prev: [null, [8, 6, 22, 18]], mode_next: [null, [124, 6, 22, 18]],
	mode_name: [[6, 64, 172, 20], [32, 6, 92, 20]],
	hint1: [[8, 90, 172, 16], [8, 116, 142, 16]], hint2: [[8, 108, 172, 16], [8, 132, 142, 16]],
	hint3: [[8, 126, 172, 16], [8, 148, 142, 16]],
	Position: [[192, 20, 46, 48], null], Size: [[238, 20, 46, 48], null],
	Pitch: [[284, 20, 46, 48], [436, 20, 44, 48]], Density: [[330, 20, 46, 48], [484, 20, 44, 48]],
	Texture: [[376, 20, 46, 48], [532, 20, 44, 48]],
	Freeze: [[192, 84, 60, 24], [8, 32, 138, 50]], Trig: [[256, 84, 44, 24], [8, 88, 44, 20]],
	Sync: [[304, 88, 56, 16], [56, 90, 46, 16]], Lofi: [[364, 84, 56, 24], [106, 88, 40, 20]],
	'Dry Wet': [[436, 20, 44, 48], [580, 20, 44, 48]], Spread: [[484, 20, 44, 48], [436, 92, 44, 48]],
	Feedback: [[436, 92, 44, 48], [484, 92, 44, 48]], Reverb: [[484, 92, 44, 48], [532, 92, 44, 48]],
	In: [[548, 20, 44, 48], [320, 92, 44, 48]], Out: [[604, 20, 44, 48], [372, 92, 44, 48]],
	Launchpad: [[548, 140, 110, 16], [320, 70, 102, 16]],
	UI: [[738, 4, 40, 15], [738, 4, 40, 15]],
	xy: [null, [160, 6, 148, 156]], scope: [null, [320, 6, 102, 58]],
	// v3: Grain panel, the same in both layouts
	panV3: [[786, 2, 148, 165], [786, 2, 148, 165]], lbl_grain: [[792, 4, 44, 16], [792, 4, 44, 16]],
	Window: [[838, 4, 90, 15], [838, 4, 90, 15]], gwin: [[792, 22, 136, 62], [792, 22, 136, 62]],
	Reverse: [[788, 92, 44, 48], [788, 92, 44, 48]],
	ghint1: [[838, 96, 94, 14], [838, 96, 94, 14]], ghint2: [[838, 110, 94, 14], [838, 110, 94, 14]],
	ghint3: [[838, 124, 94, 14], [838, 124, 94, 14]], ghint4: [[838, 144, 94, 14], [838, 144, 94, 14]]
};
const LAYOUT = {};   // varname -> [rectA, rectB, bank]
function place(P, id, key, bank = -1) {
	const [a, b] = R[key];
	const box = P.get(id);
	box.varname = box.varname || key;
	box.presentation = 1;
	box.presentation_rect = a || b;
	if (!a) box.hidden = 1;
	LAYOUT[box.varname] = [a, b, bank];
	return id;
}
// live.text as a stored Live parameter: mode 1 = toggle, mode 0 = button
function ltext(P, name, short, label, mode, x, y, vis = 0) {
	return P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode, text: label, texton: label, patching_rect: [x, y, 60, 20], varname: name,
		saved_attribute_attributes: { valueof: P.valueof(name, short, 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: vis }) } });
}

// ---------- v2: Buffer panel (files, Peak Freeze, random grains) ----------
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
// returns the stored controls: [key, object id]
function bufferPanel(P, o) {
	P.hi = 1001;
	const X = 20, Y = 960;
	place(P, P.name(P.panel(X, 760), 'panV2'), 'panV2');
	P.boxes.unshift(P.boxes.pop());            // in front of the background panel
	// gen~: freeze gate, write head, random offsets -> inlets 2 (pitch), 3 (position) and 8 (freeze) of vb.mi.clds~
	const g = genBox(P, fs.readFileSync(path.join(__dirname, 'granular.genexpr'), 'utf8'), 2, 5, X, Y);
	P.link(o.pi, 0, g, 0); P.link(o.pi, 1, g, 1);
	P.link(g, 0, o.cl, 8); P.link(g, 1, o.cl, 2); P.link(g, 2, o.cl, 3);
	P.link(o.pfz, 0, g, 0);
	const js = P.obj('v8 gr_buffer.js', X + 700, Y);
	P.link(js, 1, g, 0);
	const toJs = (id, k, x, y) => { const p = P.obj('prepend ' + k, x, y); P.link(id, 0, p, 0); P.link(p, 0, js, 0); return p; };
	[['gate', 0], ['head', 3], ['run', 4]].forEach(([k, i]) => {
		const s = P.obj('snapshot~ 50', X + i * 100, Y + 40); P.link(g, i, s, 0); toJs(s, k, X + i * 100, Y + 70);
	});
	P.link(o.pfz, 0, js, 0); P.link(o.pmd, 0, js, 0); P.link(o.plf, 0, js, 0);
	[['Position', 'pos'], ['Pitch', 'pitch']].forEach(([n, k], i) => {
		const p = P.obj('prepend ' + k, X + 340 + i * 90, Y - 60); P.link(o.dial[n], 0, p, 0); P.link(p, 0, g, 0);
	});
	// a triggered grain (Sync, Trig, Launchpad): new random values, then the bang; 10 ms later if they are in use
	const t = P.obj('t b b', X + 700, Y - 120), ct = P.obj('counter 1 1000000', X + 800, Y - 90), pg = P.obj('prepend grain', X + 800, Y - 60);
	const ga = P.obj('gate 2 1', X + 600, Y - 60), dl = P.obj('delay 10', X + 600, Y - 30), bg = P.msg('bang', X + 700, Y - 30);
	[o.btg, o.me].forEach(id => P.link(id, 0, t, 0));
	P.link(t, 1, ct, 0); P.link(ct, 0, pg, 0); P.link(pg, 0, g, 0); P.link(t, 0, ga, 1);
	P.link(ga, 0, bg, 0); P.link(ga, 1, dl, 0); P.link(dl, 0, bg, 0); P.link(bg, 0, o.cl, 0);
	// buffers: raw = the ring of Clouds, file = the file read, out = what goes to Clouds or to a file
	P.link(js, 0, o.cl, 0);
	P.obj('buffer~ ---grraw 10 2', X + 1000, Y);
	const bf = P.obj('buffer~ ---grfile 10 2', X + 1000, Y + 60), bo = P.obj('buffer~ ---grout 10 2', X + 1200, Y + 60);
	const tf = P.obj('t b b', X + 1060, Y + 90), inf = P.obj('info~ ---grfile', X + 1100, Y + 120), ok = P.msg('fileloaded', X + 1000, Y + 120);
	P.link(bf, 1, tf, 0); P.link(tf, 1, inf, 0); toJs(inf, 'filesr', X + 1100, Y + 150); P.link(tf, 0, ok, 0); P.link(ok, 0, js, 0);
	const rf = P.obj('route replace writewave savedialog', X + 1000, Y + 30); P.link(js, 3, rf, 0);
	const pr = P.obj('prepend replace', X + 1000, Y + 45), pw = P.obj('prepend writewave', X + 1200, Y + 45);
	P.link(rf, 0, pr, 0); P.link(pr, 0, bf, 0); P.link(rf, 1, pw, 0); P.link(pw, 0, bo, 0);
	const sd = P.obj('savedialog WAVE', X + 1400, Y + 60); P.link(rf, 2, sd, 0); toJs(sd, 'saveas', X + 1400, Y + 90);
	const ini = P.msg('buf ---grraw ---grfile ---grout, init', X + 1000, Y - 60); P.link(o.td, 0, ini, 0); P.link(ini, 0, js, 0);
	// the file, saved with the set
	const pa = P.add({ maxclass: 'newobj', text: 'pattr gr_file', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [X + 900, Y + 200, 100, 22], varname: 'gr_file',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Buffer file', parameter_shortname: 'BufFile',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(js, 4, pa, 0); toJs(pa, 'file', X + 900, Y + 230);
	// panel
	place(P, P.name(P.comment('Buffer', X, Y + 260, 60, { textcolor: GREY_TXT }), 'lbl_buf'), 'lbl_buf');
	const wv = P.v8ui('gr_wave.js', 0, X, Y + 290, 108, 30); place(P, P.name(wv, 'wave'), 'wave');
	P.link(o.tp, 0, wv, 0); P.link(o.sp, 0, wv, 0); P.link(js, 5, wv, 0); P.link(js, 5, o.xy, 0);
	const al = P.obj('abs~', X + 200, Y + 260), ar = P.obj('abs~', X + 260, Y + 260), mx = P.obj('maximum~', X + 200, Y + 290), pk = P.obj('peakamp~ 38.5', X + 200, Y + 320), ad = P.obj('prepend add', X + 200, Y + 350);
	P.link(o.pi, 0, al, 0); P.link(o.pi, 1, ar, 0); P.link(al, 0, mx, 0); P.link(ar, 0, mx, 1); P.link(mx, 0, pk, 0); P.link(pk, 0, ad, 0);
	P.link(ad, 0, wv, 0); P.link(ad, 0, o.xy, 0);
	// in Live live.drop must be a parameter (type 4, file) to receive drops; the path that counts is the one in gr_file
	const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop WAV',
		decodemode: 0, patching_rect: [X, Y + 340, 108, 16], varname: 'drop',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Drop file', parameter_shortname: 'Drop', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
	place(P, dr, 'drop'); toJs(dr, 'drop', X, Y + 370);
	const sv = P.lbutton('Save', 'Save', X + 400, Y + 260), op = P.lbutton('Open', 'Open', X + 480, Y + 260); place(P, sv, 'Save'); place(P, op, 'Open');
	const s1 = P.obj('t b', X + 400, Y + 290), s2 = P.obj('t b', X + 480, Y + 290), ms = P.msg('save', X + 400, Y + 320), od = P.obj('opendialog WAVE AIFF', X + 480, Y + 320);
	P.link(sv, 0, s1, 0); P.link(s1, 0, ms, 0); P.link(ms, 0, js, 0); P.link(op, 0, s2, 0); P.link(s2, 0, od, 0); toJs(od, 'openfile', X + 480, Y + 350);
	const rd = P.dial('Rnd Pos', 'Rnd Pos', 0, 1, 0, X + 620, Y + 260, { color: PURPLE }), rp = P.dial('Rnd Pitch', 'Rnd Pitch', 0, 24, 0, X + 690, Y + 260, { unit: 7, int: 1, color: PURPLE });
	place(P, rd, 'Rnd Pos'); place(P, rp, 'Rnd Pitch'); toJs(rd, 'rndpos', X + 620, Y + 320); toJs(rp, 'rndpit', X + 690, Y + 320);
	const pf = ltext(P, 'Peak Freeze', 'Peak Frz', 'Peak Frz', 1, X + 780, Y + 260), sc = ltext(P, 'Scale', 'Scale', 'Scale', 1, X + 860, Y + 260);
	place(P, pf, 'Peak Freeze'); place(P, sc, 'Scale'); toJs(sc, 'scale', X + 860, Y + 290);
	const pp = P.obj('prepend peak', X + 780, Y + 290); P.link(pf, 0, pp, 0); P.link(pp, 0, g, 0);
	// from the script: Freeze (after a file), text of the drop box, Save and Open on or off, way of the grains
	const rt = P.obj('route freeze legend active route', X + 700, Y + 100); P.link(js, 2, rt, 0);
	const pl = P.obj('prepend legend', X + 780, Y + 130), pc = P.obj('prepend active', X + 880, Y + 130);
	P.link(rt, 0, o.fz, 0); P.link(rt, 1, pl, 0); P.link(pl, 0, dr, 0); P.link(rt, 2, pc, 0); P.link(pc, 0, sv, 0); P.link(pc, 0, op, 0); P.link(rt, 3, ga, 0);
	P.hi2 = P.hi;
	P.grain = t;
	return [['Rnd Pos', rd], ['Rnd Pitch', rp], ['Peak', pf], ['Scale', sc]];
}

// ---------- v3: Grain panel (reverse grains, windows of Parasites; cex.clds~) ----------
function grainPanel(P, o) {
	P.hi = 2001;
	const X = 2000, Y = 960;
	place(P, P.name(P.panel(X, 760), 'panV3'), 'panV3');
	P.boxes.unshift(P.boxes.pop());            // in front of the background panel
	place(P, P.name(P.comment('Grain', X, Y, 44, { textcolor: PURPLE }), 'lbl_grain'), 'lbl_grain');
	const wt = P.tab('Window', 'Window', ['Clouds', 'Ramps'], 0, X, Y + 30, 90, 15); place(P, wt, 'Window');
	const pw = P.obj('prepend window', X, Y + 60); P.link(wt, 0, pw, 0); P.link(pw, 0, o.cl, 0); P.link(pw, 0, o.gm, 0);
	const rv = P.dial('Reverse', 'Reverse', 0, 100, 0, X + 120, Y + 30, { unit: 5, int: 1, color: PURPLE }); place(P, rv, 'Reverse');
	const rs = P.obj('* 0.01', X + 120, Y + 90), pr = P.obj('prepend reverse', X + 120, Y + 120);
	P.link(rv, 0, rs, 0); P.link(rs, 0, pr, 0); P.link(pr, 0, o.cl, 0);
	// picture of the window
	const gw = P.v8ui('gr_window.js', 0, X + 300, Y + 30, 136, 62); place(P, P.name(gw, 'gwin'), 'gwin');
	const pt = P.obj('prepend texture', X + 300, Y), pv = P.obj('prepend reverse', X + 420, Y), pmo = P.obj('prepend mode', X + 520, Y);
	P.link(o.dial.Texture, 0, pt, 0); P.link(pt, 0, gw, 0); P.link(pw, 0, gw, 0); P.link(rv, 0, pv, 0); P.link(pv, 0, gw, 0);
	P.link(o.md, 0, pmo, 0); P.link(pmo, 0, gw, 0);
	// Window and Reverse only in the Granular mode
	const pa = P.obj('prepend active', X + 120, Y + 160); P.link(o.rt, 4, pa, 0); P.link(pa, 0, wt, 0); P.link(pa, 0, rv, 0);
	['0 % forward', 'between: random', '100 % backwards', 'Granular only'].forEach((s, i) =>
		place(P, P.name(P.comment(s, X + 600, Y + i * 20, 94, { textcolor: GREY_TXT }), 'ghint' + (i + 1)), 'ghint' + (i + 1)));
	P.hi3 = P.hi;
	return [['Window', wt], ['Reverse', rv]];
}

// ---------- device ----------
function device() {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: DEVICE_W });
	Object.keys(R).filter(k => k.startsWith('pan') && k !== 'panV2' && k !== 'panV3').sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 760);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(P, P.name(p, k), k);
	});
	// audio: Live -> Clouds -> output gain -> Live
	const pi = P.obj('plugin~ 1 2', 20, 20), cl = P.obj('cex.clds~ 4000', 20, 260);   // v3: vb.mi.clds~ with reverse and the windows of Parasites (cex_externals)
	P.link(pi, 0, cl, 0); P.link(pi, 1, cl, 1);
	const gl = P.obj('*~', 20, 320), gr = P.obj('*~', 120, 320), po = P.obj('plugout~ 1 2', 20, 380);
	P.link(cl, 0, gl, 0); P.link(cl, 1, gr, 0); P.link(gl, 0, po, 0); P.link(gr, 0, po, 1);
	const db = P.obj('dbtoa', 220, 260), dm = P.msg('$1 20', 220, 290), dl = P.obj('line~', 220, 320);
	P.link(db, 0, dm, 0); P.link(dm, 0, dl, 0); P.link(dl, 0, gl, 1); P.link(dl, 0, gr, 1);
	// dials
	const dial = {};
	DIALS.forEach((d, i) => {
		const [name, short, min, max, init, opts, msg] = d;
		const x = 400 + (i % 6) * 70, y = 20 + Math.floor(i / 6) * 90;
		const id = P.dial(name, short, min, max, init, x, y, opts);
		place(P, id, name);
		dial[name] = id;
		if (msg) { const pp = P.obj('prepend ' + msg, x, y + 56); P.link(id, 0, pp, 0); P.link(pp, 0, cl, 0); }
	});
	P.link(dial.Out, 0, db, 0);
	// mode, freeze, trig, lo-fi, sync
	const md = P.tab('Mode', 'Mode', MODES, 0, 20, 440, 168, 36, 0, 2); place(P, md, 'Mode');
	const pmd = P.obj('prepend mode', 20, 490); P.link(md, 0, pmd, 0); P.link(pmd, 0, cl, 0);
	const gm = P.obj('v8 gr_mode.js', 200, 520), pgm = P.obj('prepend mode', 200, 490);
	P.link(md, 0, pgm, 0); P.link(pgm, 0, gm, 0); P.link(gm, 0, md, 0);
	const prev = P.lbutton('mode_prev', '◀', 360, 440), next = P.lbutton('mode_next', '▶', 400, 440);
	place(P, prev, 'mode_prev'); place(P, next, 'mode_next');
	const s1 = P.obj('t b', 360, 470), s2 = P.obj('t b', 400, 470), mp = P.msg('prev', 360, 495), mn = P.msg('next', 400, 495);   // a click on live.text (button) sends a bang, not 1
	P.link(prev, 0, s1, 0); P.link(next, 0, s2, 0); P.link(s1, 0, mp, 0); P.link(s2, 0, mn, 0); P.link(mp, 0, gm, 0); P.link(mn, 0, gm, 0);
	const rt = P.obj('route name hint1 hint2 hint3 gactive', 200, 560); P.link(gm, 1, rt, 0);   // gactive: v3
	const txt = (key, out, extra) => { const c = P.comment('', 200 + out * 150, 600, 140, extra); place(P, P.name(c, key), key); P.link(rt, out, c, 0); };
	txt('mode_name', 0, { textcolor: LIGHT_TXT, fontsize: 13 });
	txt('hint1', 1, { textcolor: GREY_TXT }); txt('hint2', 2, { textcolor: GREY_TXT }); txt('hint3', 3, { textcolor: GREY_TXT });
	const fz = ltext(P, 'Freeze', 'Freeze', 'Freeze', 1, 20, 660); place(P, fz, 'Freeze');
	const pfz = P.obj('prepend frz', 20, 690); P.link(fz, 0, pfz, 0);   // to the gen~ (v2)
	const tg = ltext(P, 'Trig', 'Trig', 'Trig', 0, 120, 660); place(P, tg, 'Trig');
	const stg = P.obj('t b', 120, 690), btg = P.msg('bang', 120, 715); P.link(tg, 0, stg, 0); P.link(stg, 0, btg, 0);
	const lf = ltext(P, 'Lofi', 'Lo-fi', 'Lo-fi', 1, 220, 660); place(P, lf, 'Lofi');
	const plf = P.obj('prepend lofi', 220, 690); P.link(lf, 0, plf, 0); P.link(plf, 0, cl, 0);
	const sy = P.menu('Sync', 'Sync', ['Off', '1/4', '1/8', '1/16', '1/32'], 0, 320, 660); place(P, sy, 'Sync');
	const psy = P.obj('prepend sync', 320, 690), me = P.obj('metro 8n', 320, 740);
	P.link(sy, 0, psy, 0); P.link(psy, 0, gm, 0); P.link(gm, 2, me, 0);
	// section labels (layout A)
	[['lbl_mode', 'Mode'], ['lbl_grains', 'Grains'], ['lbl_blend', 'Blend'], ['lbl_io', 'I/O']]
		.forEach(([k, t], i) => place(P, P.name(P.comment(t, 600 + i * 70, 440, 60, { textcolor: GREY_TXT }), k), k));
	// XY pad (Position / Size) and scope (layout B)
	const xy = P.v8ui('gr_xy.js', 1, 820, 400, 148, 156); place(P, P.name(xy, 'xy'), 'xy');
	const xr = P.obj('route position size', 820, 570);
	P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Position, 0); P.link(xr, 1, dial.Size, 0);
	const tp = P.obj('prepend setpos', 990, 400), sp = P.obj('prepend setsize', 990, 430);
	P.link(dial.Position, 0, tp, 0); P.link(dial.Size, 0, sp, 0); P.link(tp, 0, xy, 0); P.link(sp, 0, xy, 0);
	const sc = P.scope(20, 420); place(P, P.name(sc, 'scope'), 'scope'); P.link(gl, 0, sc, 0);
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 1000, 20, 40, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 gr_layout.js', 1000, 80), pl = P.obj('prepend layout', 1000, 50);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	// Launchpad Mini MK3 through the Live API (gr_launchpad.js)
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1300, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj('v8 gr_launchpad.js', 1300, 160);
	const td = P.obj('live.thisdevice', 1300, 60), ini = P.msg('init', 1300, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1400, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1500, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	const SNAP = [['Mode', md], ...DIALS.map(d => [d[0], dial[d[0]]]), ['Freeze', fz], ['Lofi', lf], ['Sync', sy]];
	const key = n => n.replace(/ /g, '_');
	const rr = P.obj('route ' + SNAP.map(([n]) => key(n)).join(' ') + ' Trig', 1300, 260);
	P.link(lp, 0, rr, 0);
	const v2 = bufferPanel(P, { cl, pi, dial, md, pmd, lf, plf, fz, pfz, btg, me, xy, tp, sp, td });
	P.hi = 0;
	const v3 = grainPanel(P, { cl, dial, md, gm, rt });
	P.hi = 0;
	SNAP.push(...v2, ...v3);
	P.get(rr).text = 'route ' + SNAP.map(([n]) => key(n)).join(' ') + ' Trig';
	P.get(rr).numoutlets = SNAP.length + 2; P.get(rr).outlettype = new Array(SNAP.length + 2).fill('');
	SNAP.forEach(([n, id], i) => {
		if (i === SNAP.length - v2.length - v3.length) P.hi = P.hi2;
		if (i === SNAP.length - v3.length) P.hi = P.hi3;
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.hi = 0;
	const tb = P.msg('bang', 1300, 290); P.link(rr, SNAP.length, tb, 0); P.link(tb, 0, P.grain, 0);
	P.link(lp, 2, ui, 0);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr gr_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1300, 320, 100, 22], varname: 'gr_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1300, 350);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	// parameter banks (Push and controllers that read Live banks; the Roto-Control uses Learn)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	applyTheme(P);
	return P;
}

function writeAmxd(P, file) {
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, 'cex_audio_Granular', path.resolve(__dirname, '..'));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	// 'aaaa' = audio effect
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('aaaa'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(OUTDIR, file), buf);
	fs.writeFileSync(path.join(OUTDIR, '_debug_cex_audio_Granular.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log('written', file);
}

function writeLayoutTable() {
	const f = path.join(OUTDIR, 'gr_layout.js');
	const src = fs.readFileSync(f, 'utf8');
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	const out = src.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	fs.writeFileSync(f, out, 'utf8');
	console.log('written layout table in gr_layout.js (' + Object.keys(LAYOUT).length + ' objects)');
}

writeAmxd(device(), 'cex_audio_Granular.amxd');
writeLayoutTable();
