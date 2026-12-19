// genera_device.js - cex_audio_Granular
// Generates the Max for Live audio effect cex_audio_Granular.amxd and the layout table in gr_layout.js. Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from Cex_GenPerf_001 / Cex_AutoGen_001.
'use strict';
const fs = require('fs');
const path = require('path');

const OUTDIR = path.resolve(__dirname, '..');
const DEVICE_W = 664;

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
		'vb.mi.clds~': [10, 2, [S, S]], 'plugin~': [2, 2, [S, S]], 'metro': [2, 1, ['bang']], 'vb.mi.plts~': [8, 3, [S, S, '']], 'poly~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], 'dbtoa': [1, 1], 'plugout~': [2, 2, [S, S]],
		'sel': [2, 2], 'delay': [2, 1], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { gr_mode: [1, 3], gr_layout: [1, 0], gr_launchpad: [1, 3] };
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
	['Blend/IO', ['Reverb', 'In', 'Out', 'Mode', 'Freeze', 'Trig', 'Sync', 'Lofi']]
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const R = {
	panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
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
	UI: [[618, 4, 40, 15], [618, 4, 40, 15]],
	xy: [null, [160, 6, 148, 156]], scope: [null, [320, 6, 102, 58]]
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

// ---------- device ----------
function device() {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: DEVICE_W });
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 760);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(P, P.name(p, k), k);
	});
	// audio: Live -> Clouds -> output gain -> Live
	const pi = P.obj('plugin~ 1 2', 20, 20), cl = P.obj('vb.mi.clds~ 4000', 20, 260);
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
	const s1 = P.obj('sel 1', 360, 470), s2 = P.obj('sel 1', 400, 470), mp = P.msg('prev', 360, 495), mn = P.msg('next', 400, 495);
	P.link(prev, 0, s1, 0); P.link(next, 0, s2, 0); P.link(s1, 0, mp, 0); P.link(s2, 0, mn, 0); P.link(mp, 0, gm, 0); P.link(mn, 0, gm, 0);
	const rt = P.obj('route name hint1 hint2 hint3', 200, 560); P.link(gm, 1, rt, 0);
	const txt = (key, out, extra) => { const c = P.comment('', 200 + out * 150, 600, 140, extra); place(P, P.name(c, key), key); P.link(rt, out, c, 0); };
	txt('mode_name', 0, { textcolor: LIGHT_TXT, fontsize: 13 });
	txt('hint1', 1, { textcolor: GREY_TXT }); txt('hint2', 2, { textcolor: GREY_TXT }); txt('hint3', 3, { textcolor: GREY_TXT });
	const fz = ltext(P, 'Freeze', 'Freeze', 'Freeze', 1, 20, 660); place(P, fz, 'Freeze');
	const pfz = P.obj('prepend freeze', 20, 690); P.link(fz, 0, pfz, 0); P.link(pfz, 0, cl, 0);
	const tg = ltext(P, 'Trig', 'Trig', 'Trig', 0, 120, 660); place(P, tg, 'Trig');
	const stg = P.obj('sel 1', 120, 690), btg = P.msg('bang', 120, 715); P.link(tg, 0, stg, 0); P.link(stg, 0, btg, 0); P.link(btg, 0, cl, 0);
	const lf = ltext(P, 'Lofi', 'Lo-fi', 'Lo-fi', 1, 220, 660); place(P, lf, 'Lofi');
	const plf = P.obj('prepend lofi', 220, 690); P.link(lf, 0, plf, 0); P.link(plf, 0, cl, 0);
	const sy = P.menu('Sync', 'Sync', ['Off', '1/4', '1/8', '1/16', '1/32'], 0, 320, 660); place(P, sy, 'Sync');
	const psy = P.obj('prepend sync', 320, 690), me = P.obj('metro 8n', 320, 740);
	P.link(sy, 0, psy, 0); P.link(psy, 0, gm, 0); P.link(gm, 2, me, 0); P.link(me, 0, cl, 0);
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
	SNAP.forEach(([n, id], i) => {
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	const tb = P.msg('bang', 1300, 290); P.link(rr, SNAP.length, tb, 0); P.link(tb, 0, cl, 0);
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
