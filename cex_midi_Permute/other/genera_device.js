// genera_device.js - cex_midi_Permute (MIDI effect)
// Generates ../cex_midi_Permute.amxd, ../pm_layout.js, ../pm_launchpad.js, ../pm_faders.js, ../pm_snaps.js.
// The other scripts (pm_engine.js, pm_grid.js, pm_drag.js) are written by hand.
// Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand, bring the change into this generator.
// The patcher builder comes from cex_midi_Conductor/other/genera_device.js.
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
		'midiformat': [7, 1], 'midiparse': [1, 8], 'midiin': [1, 1], 'midiout': [1, 0], 'gate': [2, Number(w[1]) || 1], 'switch': [Number(w[1]) + 1, 1],
		's': [1, 0], 'i': [2, 1], 'r': [0, 1], 'expr': [1, 1], '+': [2, 1], '*': [2, 1], '==': [2, 1], 'clip': [3, 1], 'live.thisdevice': [1, 3],
		'phasor~': [2, 1], 'snapshot~': [2, 1], 'live.map': [1, 5], 'opendialog': [1, 2], 'borax': [3, 9], 'counter': [5, 4], 'cex.dragfile': [1, 1]
	};
	if (c === 'v8') {
		const k = { _engine: [1, 5], _layout: [1, 0], _launchpad: [1, 3] };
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



// ---------- helpers ----------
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
// ---------- definitions ----------
const NAME = 'cex_midi_Permute';
const TEAL = [0.18, 0.7, 0.55, 1], BLUE = [0.37, 0.69, 0.86, 1], PURPLE = [0.56, 0.53, 0.91, 1], AMBER = THEME.amber;
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.92, 0.92, 0.92, 1];
const N8 = [1, 2, 3, 4, 5, 6, 7, 8];
// controls: [name, kind, short, ...]; the key sent to the engine is the name with _ for spaces
const CTL = [
	['Source', 'tab', 'Source', ['Scale', 'Keys'], 0],
	['Scale', 'menu', 'Scale', ['Live scale', 'Major', 'Minor', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Harm Minor', 'Penta Maj', 'Penta Min', 'Blues', 'Hirajoshi', 'Whole Tone', 'Chromatic', 'Sieve 7', 'Sieve 8', 'Sieve 3·4', 'Sieve 3·5', 'Sieve 4·5', 'Sieve 4·7', 'Sieve 5·7'], 0],
	...N8.map(i => ['Note ' + i, 'toggle', 'Note ' + i, String(i), 1]),
	['Octave', 'dial', 'Octave', 0, 7, 3, { int: 1, unit: 0, color: TEAL }],
	['Latch', 'toggle', 'Latch', 'Latch', 0],
	['Index', 'dial', 'Index', 0, 100, 30.6, { unit: 5, color: BLUE }],
	['Change', 'enum', 'Change', ['last 2', 'last 3', 'last 4', 'last 5', 'last 6', 'last 7', 'all'], 1, { color: PURPLE }],
	['Walk', 'tab', 'Walk', ['Hold', 'Next', 'Swap', 'Rnd'], 1],
	['Every', 'menu', 'Every', ['1 cycle', '2 cycles', '4 cycles', '8 cycles'], 0],
	['Rate', 'menu', 'Rate', ['1/2', '1/4', '1/8', '1/16', '1/32', '1/2T', '1/4T', '1/8T', '1/16T', '1/2D', '1/4D', '1/8D', '1/16D'], 3],
	['Sync', 'toggle', 'Sync', 'Sync', 1],
	['Gate', 'dial', 'Gate', 5, 150, 60, { int: 1, unit: 5, color: AMBER }],
	['Rests', 'dial', 'Rests', 0, 8, 0, { int: 1, unit: 0, color: AMBER }],
	['Velocity', 'dial', 'Velocity', 1, 127, 90, { int: 1, unit: 0 }],
	['Accent', 'dial', 'Accent', 0, 64, 20, { int: 1, unit: 0 }]
];
const KEYS = CTL.map(c => c[0].replace(/ /g, '_'));
const BANKS = [
	['Order', ['Index', 'Change', 'Walk', 'Every', 'Rate', 'Gate', 'Rests', 'Octave']],
	['Notes', N8.map(i => 'Note ' + i)],
	['Rhythm', ['Rate', 'Sync', 'Gate', 'Rests', 'Velocity', 'Accent', 'Source', 'Latch']]
];
const FADERS = [['Index', 0, 100], ['Change', 0, 6], ['Gate', 5, 150], ['Velocity', 1, 127]];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const W = 664, both = r => [r, r], d = (x, y) => [x, y, 44, 48];
const R = {
	panBG: both([0, 0, W, 169]),
	panN: [[2, 2, 152, 165], null], panO: [[158, 2, 310, 165], null], panR: [[472, 2, 190, 165], null],
	panG: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
	lbl_notes: [[8, 4, 60, 16], null], lbl_order: [[164, 4, 60, 16], [8, 4, 60, 16]], lbl_rhythm: [[478, 4, 60, 16], null], lbl_perf: [null, [302, 4, 90, 16]],
	Source: [[8, 22, 140, 16], null], Scale: [[8, 42, 140, 15], null], Octave: [d(4, 114), null], Latch: [[56, 120, 40, 16], null], info: [[54, 143, 98, 16], null],
	grid: [[160, 21, 190, 122], [6, 20, 282, 142]], next: [[176, 146, 176, 16], null],
	number: [[354, 1, 108, 28], [458, 14, 86, 28]], total: [[354, 27, 108, 16], [458, 39, 86, 16]],
	Index: [d(352, 46), null], Change: [d(400, 46), null], plus: [[446, 52, 16, 16], [502, 56, 42, 18]], minus: [[446, 72, 16, 16], [458, 56, 42, 18]],
	lbl_walk: [[352, 100, 40, 16], null], new: [[408, 100, 54, 15], [458, 78, 86, 24]], Walk: [[354, 119, 108, 16], [458, 106, 86, 34]],
	lbl_every: [[352, 142, 40, 16], null], Every: [[388, 143, 74, 15], null],
	Rate: [[478, 22, 84, 15], null], Sync: [[568, 22, 40, 15], null],
	Gate: [d(474, 42), null], Rests: [d(520, 42), null], Velocity: [d(566, 42), null], Accent: [d(612, 42), null],
	lbl_drag: [[476, 97, 100, 16], null], drag: [[478, 114, 178, 16], null],
	faders: [null, [302, 22, 150, 138]], snapui: [null, [552, 42, 106, 98]],
	UI: both([616, 4, 42, 15]), Launchpad: [[478, 146, 178, 16], [458, 146, 198, 16]]
};
N8.forEach(i => { R['Note ' + i] = [[8 + ((i - 1) % 4) * 35.2, 64 + Math.floor((i - 1) / 4) * 24, 33.5, 21], null]; });

function device() {
	const LAYOUT = {}, P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: W });
	const { place, toggle, panels, label } = tools(P, R, LAYOUT);
	panels();
	const en = P.obj('v8 pm_engine.js', 400, 300);
	const td = P.obj('live.thisdevice', 560, 240), ini = P.msg('init', 560, 268);
	P.link(td, 0, ini, 0); P.link(ini, 0, en, 0);
	// clock: every 20 ms, in the same (low priority) thread as the script: transport and clock of Max, then "poll"
	const lb = P.obj('loadbang', 20, 20), on = P.msg('1', 20, 50), me = P.obj('metro 20', 20, 80), df = P.obj('deferlow', 20, 110),
		tr = P.obj('t b b b', 20, 140), tp = P.obj('transport', 120, 180), cc = P.obj('cpuclock', 300, 180), po = P.msg('poll', 20, 180);
	P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, df, 0); P.link(df, 0, tr, 0);
	P.link(tr, 2, cc, 0); P.link(tr, 1, tp, 0); P.link(tr, 0, po, 0); P.link(po, 0, en, 0);
	[[4, 'tempo'], [5, 'sig'], [6, 'state'], [7, 'ticks']].forEach(([o, k], i) => { const p = P.obj('prepend ' + k, 120 + i * 90, 220); P.link(tp, o, p, 0); P.link(p, 0, en, 0); });
	const pc = P.obj('prepend cpu', 480, 220); P.link(cc, 0, pc, 0); P.link(pc, 0, en, 0);
	// notes: pitch velocity duration | delay
	const mo = P.obj('midiout', 20, 700), mf = P.obj('midiformat', 20, 660), pi = P.obj('pipe 0 0 0 0', 20, 400), pk = P.obj('pack 0 0 0', 20, 430), up = P.obj('unpack 0 0 0', 20, 460),
		mk = P.obj('makenote 100 100 @repeatmode 1', 20, 520), pn = P.obj('pack 0 0', 20, 560);
	P.link(en, 0, pi, 0); [2, 1, 0].forEach(i => { P.link(pi, i, pk, i); P.link(up, i, mk, i); });
	P.link(pk, 0, up, 0); P.link(mk, 1, pn, 1); P.link(mk, 0, pn, 0); P.link(pn, 0, mf, 0); P.link(mf, 0, mo, 0);
	// MIDI in: everything passes with Source = Scale; with Keys the notes go only to the script
	const mi = P.obj('midiin', 400, 480), sw = P.obj('+ 1', 520, 480), gt = P.obj('gate 2 1', 400, 520), mp = P.obj('midiparse', 480, 560), m2 = P.obj('midiformat', 480, 660),
		kp = P.obj('midiparse', 640, 480), pky = P.obj('prepend key', 640, 510);
	P.link(sw, 0, gt, 0); P.link(mi, 0, gt, 1); P.link(gt, 0, mo, 0); P.link(gt, 1, mp, 0); P.link(m2, 0, mo, 0);
	[1, 2, 3, 4, 5, 6].forEach(i => P.link(mp, i, m2, i));
	P.link(mi, 0, kp, 0); P.link(kp, 0, pky, 0); P.link(pky, 0, en, 0);
	const hr = P.obj('route halt off', 200, 340), ht = P.obj('t b b', 200, 370), cl = P.msg('clear', 200, 400), st = P.msg('stop', 200, 430), of = P.obj('pack 0 0', 300, 620);
	P.link(en, 2, hr, 0); P.link(hr, 0, ht, 0); P.link(ht, 1, cl, 0); P.link(cl, 0, pi, 0); P.link(ht, 0, st, 0); P.link(st, 0, mk, 0); P.link(hr, 1, of, 0); P.link(of, 0, mf, 0);
	// controls -> engine
	const ctl = {};
	CTL.forEach((c, i) => {
		const [name, kind, short] = c, x = 1300 + (i % 6) * 150, y = 20 + Math.floor(i / 6) * 110;
		let id;
		if (kind === 'menu') id = P.menu(name, short, c[3], c[4], x, y);
		else if (kind === 'dial') id = P.dial(name, short, c[3], c[4], c[5], x, y, c[6] || {});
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
	P.link(ctl.Source, 0, sw, 0);
	const ixr = P.obj('route Index', 760, 340); P.link(en, 3, ixr, 0); P.link(ixr, 0, ctl.Index, 0);
	[['plus', '+'], ['minus', '−'], ['new', 'New']].forEach(([k, t], i) => {
		const b = P.lbutton(k, t, 1150 + i * 90, 700), tb = P.obj('t b', 1150 + i * 90, 730), m = P.msg('do ' + k, 1150 + i * 90, 760);
		place(b, k); P.link(b, 0, tb, 0); P.link(tb, 0, m, 0); P.link(m, 0, en, 0);
	});
	// displays
	const ur = P.obj('route order names step number total next info label keys drop', 400, 860);
	P.link(en, 1, ur, 0);
	const gr = P.v8ui('pm_grid.js', 1, 400, 1000, 190, 122); place(P.name(gr, 'grid'), 'grid'); P.link(gr, 0, en, 0);
	const lp = P.obj('v8 pm_launchpad.js', 2300, 160);
	['order', 'names', 'step'].forEach((k, i) => { const p = P.obj('prepend ' + k, 400 + i * 120, 900); P.link(ur, i, p, 0); P.link(p, 0, gr, 0); if (k !== 'names') P.link(p, 0, lp, 0); });
	[['number', 3, LIGHT_TXT, 20], ['total', 4, GREY_TXT, 10], ['next', 5, GREY_TXT, 10], ['info', 6, GREY_TXT, 10]].forEach(([k, o, c, size], i) => {
		const t = label(k, '', 800 + i * 160, 1000, c), p = P.obj('prepend set', 800 + i * 160, 900);
		Object.assign(P.get(t), { fontsize: size, textjustification: i < 2 ? 1 : 0 });
		P.link(ur, o, p, 0); P.link(p, 0, t, 0);
	});
	// names of the notes on their buttons; with Keys these buttons and Scale rest, with Scale it is Latch
	const lr = P.obj('route ' + N8.join(' '), 1500, 900); P.link(ur, 7, lr, 0);
	N8.forEach((n, i) => ['text', 'texton'].forEach((a, k) => { const p = P.obj('prepend ' + a, 1500 + i * 110, 930 + k * 30); P.link(lr, i, p, 0); P.link(p, 0, ctl['Note ' + n], 0); }));
	const kn = P.obj('== 0', 1380, 900), ka = P.obj('prepend active', 1380, 930), kl = P.obj('prepend active', 1380, 960);
	P.link(ur, 8, kn, 0); P.link(kn, 0, ka, 0); P.link(ur, 8, kl, 0); P.link(kl, 0, ctl.Latch, 0);
	[...N8.map(n => 'Note ' + n), 'Scale', 'Octave'].forEach(n => P.link(ka, 0, ctl[n], 0));
	// faders of layout B
	const fa = P.v8ui('pm_faders.js', 1, 400, 1160, 150, 138), fr = P.obj('route ' + FADERS.map(f => f[0]).join(' '), 400, 1310);
	place(P.name(fa, 'faders'), 'faders'); P.link(fa, 0, fr, 0);
	FADERS.forEach(([n, lo, hi], i) => {
		const a = P.obj(`expr ${lo}.+$f1*${hi - lo}.${n === 'Index' ? '' : '+0.5'}`, 400 + i * 180, 1340), b = P.obj(`expr ($f1-${lo}.)/${hi - lo}.`, 400 + i * 180, 1100), s = P.obj('prepend show ' + i, 400 + i * 180, 1130);
		P.link(fr, i, a, 0); P.link(a, 0, ctl[n], 0); P.link(ctl[n], 0, b, 0); P.link(b, 0, s, 0); P.link(s, 0, fa, 0);
	});
	// dragging a melody onto a track of Live
	const dg = P.v8ui('pm_drag.js', 1, 2000, 1100, 178, 16), dx = P.obj('cex.dragfile', 2000, 1160), dr = P.obj('route temp drop', 2000, 1190), dt = P.obj('prepend tempfolder', 2000, 1220),
		dd = P.obj('prepend drop', 2160, 1220), tm = P.msg('temp cex_permute', 2160, 1130);
	place(P.name(dg, 'drag'), 'drag'); P.link(dg, 0, en, 0); P.link(en, 4, dx, 0); P.link(dx, 0, dr, 0); P.link(dr, 0, dt, 0); P.link(dt, 0, en, 0);
	P.link(dr, 1, dd, 0); P.link(ur, 9, dd, 0); P.link(dd, 0, dg, 0); P.link(td, 0, tm, 0); P.link(tm, 0, dx, 0);
	[['lbl_notes', 'Notes', TEAL], ['lbl_order', 'Order', BLUE], ['lbl_rhythm', 'Rhythm', AMBER], ['lbl_perf', 'Performance'], ['lbl_walk', 'Walk'], ['lbl_every', 'Every'], ['lbl_drag', 'Drag to a track']]
		.forEach(([k, t, c], i) => label(k, t, 20 + i * 90, 1260, c));
	// UI layout (in the narrower place of layout B the tab Walk goes on two rows by itself)
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 1600, 760, 40, 15, 1); place(ui, 'UI');
	const pla = P.obj('prepend layout', 1600, 790), lay = P.obj('v8 pm_layout.js', 1600, 820);
	P.link(ui, 0, pla, 0); P.link(pla, 0, lay, 0);
	// Launchpad Mini MK3 through the Live API
	const lpOn = toggle('Launchpad', 'LP', 'Launchpad', 0, 2300, 20, 1); place(lpOn, 'Launchpad');
	const pen = P.obj('prepend enable', 2300, 60);
	P.link(ini, 0, lp, 0); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0); P.link(pla, 0, lp, 0);
	const rr = P.obj('route ' + KEYS.join(' ') + ' layout do', 2300, 260);
	P.link(lp, 0, rr, 0);
	CTL.forEach((c, i) => { const p = P.obj('prepend param ' + KEYS[i], 2700 + (i % 5) * 190, 100 + Math.floor(i / 5) * 30); P.link(ctl[c[0]], 0, p, 0); P.link(p, 0, lp, 0); P.link(rr, i, ctl[c[0]], 0); });
	P.link(rr, KEYS.length, ui, 0);
	const pdo = P.obj('prepend do', 2300, 290); P.link(rr, KEYS.length + 1, pdo, 0); P.link(pdo, 0, en, 0);
	const su = P.v8ui('pm_snaps.js', 1, 2300, 600, 106, 98); place(P.name(su, 'snapui'), 'snapui'); P.link(lp, 2, su, 0); P.link(su, 0, lp, 0);
	// the snapshots are saved with the Live set (pattr as a hidden "blob" parameter)
	const pa = P.add({ maxclass: 'newobj', text: 'pattr pm_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [2300, 520, 100, 22], varname: 'pm_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 2300, 550); P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	applyTheme(P);
	return { P, LAYOUT };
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
	let s = fs.readFileSync(file, 'utf8');
	for (const k in map) s = s.split(k).join(map[k]);
	fs.writeFileSync(path.join(ROOT, out), s, 'utf8');
}
function write() {
	const init = {};
	CTL.forEach((c, i) => { init[KEYS[i]] = c[1] === 'dial' ? c[5] : c[4]; });
	// the values the engine starts with must be those of the controls
	const src = fs.readFileSync(path.join(ROOT, 'pm_engine.js'), 'utf8'), S = new Function(src.match(/const S = \{[\s\S]*?\r?\n\};/)[0] + ' return S;')();
	KEYS.forEach(key => { if (S[key] !== init[key]) throw new Error('pm_engine.js: ' + key + ' starts at ' + S[key] + ', the control at ' + init[key]); });
	const { P, LAYOUT } = device(), REPO = path.resolve(ROOT, '..');
	writeDevice(NAME, P);
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	fs.writeFileSync(path.join(ROOT, 'pm_layout.js'), fs.readFileSync(path.join(REPO, 'cex_instr_Strings', 'other', 'templates', 'layout.js'), 'utf8')
		.replace(/__P__/g, 'pm').replace(/__DEVICE__/g, NAME)
		.replace('generated from cex_instr_Strings/other/templates/layout.js: edit the template', 'generated by cex_midi_Permute/other/genera_device.js')
		.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>'), 'utf8');
	template(path.join(__dirname, 'templates', 'launchpad.js'), 'pm_launchpad.js', { __KEYS__: JSON.stringify(KEYS), __INIT__: JSON.stringify(init) });
	template(path.join(REPO, 'cex_audio_Filter', 'other', 'templates', 'snaps.js'), 'pm_snaps.js', { __P__: 'pm', __DEV__: NAME, 'the first CFG.n of the 40': 'the first CFG.n of the 32' });
	template(path.join(REPO, 'cex_midi_Conductor', 'other', 'templates', 'faders.js'), 'pm_faders.js', { __FILE__: 'pm_faders', 'cex_midi_Conductor (generated from other/': 'cex_midi_Permute (generated from cex_midi_Conductor/other/',
		__CFG__: `{ names: ${JSON.stringify(FADERS.map(f => f[0]))}, labels: ["Index", "Chng", "Gate", "Vel"], colors: ${JSON.stringify([BLUE, BLUE, AMBER, AMBER])}, init: ${JSON.stringify(FADERS.map(([n, lo, hi]) => +((init[n] - lo) / (hi - lo)).toFixed(4)))}, gap: 18 }` });
}

write();
