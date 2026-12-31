// genera_device.js - cex_audio_Filter, cex_audio_Reverb, cex_audio_ModalFx, cex_audio_CrossMod, cex_audio_Spectral, cex_mod_TideMod, cex_mod_RandomMod, cex_audio_GrainDelay (shared generator for effects)
// Generates the two Max for Live audio effects, their scripts (from other/templates) and the layout
// tables. Usage:  node genera_device.js [filter|reverb|modalfx|crossmod|spectral|tidemod|randommod|graindelay|dynamics|segments|keyframer|euclid]   (no argument = all)
// WARNING: it overwrites the generated files. If you edit a device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from cex_instr_TideOsc/other/genera_device.js.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const TPL = path.join(__dirname, 'templates');
const DEVICE_W = 664;
const MF = require('./midifrom.js');   // MIDI From panel

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'edge~': [1, 2, ['bang', 'bang']], 'i': [2, 1, ['int']], 'makenote': [3, 2, ['float', 'float']], 'noteout': [3, 0], 'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1], 't': [1, nargs], 'sel': [2, nargs + 1],
		'plugin~': [nargs || 2, nargs || 2, new Array(nargs || 2).fill(S)], 'plugout~': [nargs || 2, nargs || 2, new Array(nargs || 2).fill(S)], 'line~': [2, 2, [S, 'bang']],
		'*~': [2, 1, [S]], '+~': [2, 1, [S]], '-~': [2, 1, [S]], '!-~': [2, 1, [S]], '%~': [2, 1, [S]],
		'abs~': [1, 1, [S]], 'noise~': [1, 1, [S]], 'phasor~': [2, 1, [S]], 'cycle~': [2, 1, [S]],
		'sah~': [2, 1, [S]], 'selector~': [Number(w[1]) + 1, 1, [S]], 'sig~': [1, 1, [S]], 'slide~': [3, 1, [S]],
		'clip~': [3, 1, [S]], 'dspstate~': [1, 4, ['int', 'float', 'int', 'int']],
		'cex.rppls~': [3, 3, [S, S, S]], 'vb.mi.verb~': [2, 2, [S, S]],
		'vb.mi.reson~': [1, 3, [S, S, '']], 'vb.mi.wrps~': [6, 2, [S, S]], 'vb.mi.pvoc~': [2, 2, [S, S]], 'vb.mi.tds~': [7, 4, [S, S, S, S]], 'vb.mi.twodrunks~': [7, 4, [S, S, S, S]],
		'<~': [2, 1, [S]], '>~': [2, 1, [S]], 'click~': [1, 1, [S]], 'borax': [3, 9], 'midiin': [1, 1, ['int']], 'midiout': [1, 0],
		'midiparse': [1, 8], 'stripnote': [2, 2, ['int', 'int']], 'unpack': [1, nargs], 'qmetro': [2, 1, ['bang']], 'metro': [2, 1, ['bang']], 'live.map': [1, 5], 'live.modulate~': [2, 1], '>': [2, 1], 'snapshot~': [2, 1, ['float']],
		'translate': [1, 1], 'live.routing': [1, 5], 'delay': [2, 1, ['bang']], 'pipe': [2, 1], 'change': [1, 3], 'mute~': [1, 1], 'iter': [1, 1], 'zl.lookup': [2, 2],
		'-': [2, 1], '/': [2, 1], '*': [2, 1], '+': [2, 1], '!=': [2, 1], 'dbtoa': [1, 1], 'abs': [1, 1],
		'scale': [6, 1], 'pack': [nargs, 1], 'pak': [nargs, 1], 'pattr': [1, 3], 'expr': [/\$[if]2/.test(text) ? 2 : 1, 1],
		'line': [3, 3], 'mtof': [1, 1], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { _lfo: [1, 1], _layout: [1, 0], _launchpad: [1, 4], _tidemap: [1, 4], _quantmap: [1, 1], _flow: [1, 7], _polywaves: [1, 0], _bufops: [1, 2], _midi: [1, 3], _predly: [1, 2], _modesay: [1, 7], _material: [1, 6] };
		for (const k in n) if (text.includes(k)) return [n[k][0], n[k][1], new Array(n[k][1]).fill('')];
		throw new Error('unknown v8: ' + text);
	}
	const r = tab[c];
	if (!r) throw new Error('unknown object in the generator: ' + c);
	return [r[0], r[1], r[2] || new Array(r[1]).fill('')];
}

// ---------- patcher builder ----------
class Patcher {
	constructor(rect, opts = {}) { this.rect = rect; this.opts = opts; this.boxes = []; this.lines = []; this.n = 0; this.hi = false; this.hn = 1000; this.h3 = 2000; }
	add(box) {
		box.id = 'obj-' + (this.hi === 3 ? ++this.h3 : this.hi ? ++this.hn : ++this.n);   // hi: objects added by a v2 (3: by a v3), so the older ones keep their ids
		this.boxes.push({ box });
		return box.id;
	}
	get(id) { return this.boxes.find(b => b.box.id === id).box; }
	namebox(id, v) { this.get(id).varname = v; return id; }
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
	// Live parameter attributes
	valueof(name, short, type, min, max, init, unit, extra = {}) {
		const v = { parameter_longname: name, parameter_shortname: short, parameter_type: type,
			parameter_mmin: min, parameter_mmax: max, parameter_unitstyle: unit, parameter_modmode: 0 };
		if (init !== undefined) { v.parameter_initial_enable = 1; v.parameter_initial = [init]; }
		return Object.assign(v, extra);
	}
	dial(name, short, min, max, init, x, y, opts = {}) {
		const extra = {};
		if (opts.exp) extra.parameter_exponent = opts.exp;
		let type = opts.int ? 1 : 0, unit = opts.unit !== undefined ? opts.unit : 1;
		if (opts.enum) { type = 2; min = 0; max = opts.enum.length - 1; unit = 9; extra.parameter_enum = opts.enum; }
		const b = { maxclass: 'live.dial', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 44, 48], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, type, min, max, init, unit, extra) } };
		if (opts.units) { b.saved_attribute_attributes.valueof.parameter_unitstyle = 9; b.saved_attribute_attributes.valueof.parameter_units = opts.units; }
		if (opts.color) { b.activedialcolor = opts.color; b.activeneedlecolor = opts.color; }
		if (opts.numbox) { b.maxclass = 'live.numbox'; b.patching_rect = [x, y, 44, 15]; }
		if (opts.menu) { b.maxclass = 'live.menu'; b.numoutlets = 3; b.outlettype = ['', '', 'float']; b.patching_rect = [x, y, 100, 15]; }
		return this.add(b);
	}
	tab(name, short, items, init, x, y, w, h, vis = 0, lines = 1) {
		return this.add({ maxclass: 'live.tab', numinlets: 1, numoutlets: 3, outlettype: ['', '', 'float'],
			parameter_enable: 1, num_lines_patching: lines, num_lines_presentation: lines,
			patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, items.length - 1, init, 9,
				{ parameter_enum: items, parameter_invisible: vis }) } });
	}
	toggle(name, short, label, init, x, y, w, h, vis = 0) {
		return this.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
			mode: 1, text: label, texton: label, patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, 1, init, 9,
				{ parameter_enum: ['off', 'on'], parameter_invisible: vis }) } });
	}
	btn(label, x, y, w, h) {
		return this.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
			mode: 0, text: label, texton: label, patching_rect: [x, y, w, h] });
	}
	menu(x, y, w = 160) {
		return this.add({ maxclass: 'umenu', numinlets: 1, numoutlets: 3, outlettype: ['int', '', ''], parameter_enable: 0,
			items: [], fontsize: 10, patching_rect: [x, y, w, 18], textcolor: THEME.text,
			bgfillcolor_type: 'color', bgfillcolor_color: THEME.ctrl, color: THEME.text });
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

const { restEngine } = require(path.join(ROOT, 'riposo.js'));   // engines that are not selected are switched off

// gen~ with the GenExpr code in one codebox (nin signal inlets, nout outlets); messages "<param> <value>" go to inlet 0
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

// cex_audio_Spectral v2: the pfft~ patch of the Scrub (fftin~ -> gen~ scrub.genexpr -> fftout~), written next to the device
function writeScrubPatch() {
	const Q = new Patcher([100, 100, 760, 520]);
	const fi = Q.add({ maxclass: 'newobj', text: 'fftin~ 1', numinlets: 1, numoutlets: 3, outlettype: ['signal', 'signal', 'signal'], patching_rect: [20, 20, 60, 22] });
	const mi = Q.add({ maxclass: 'newobj', text: 'in 2', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [200, 20, 40, 22] });
	const code = fs.readFileSync(path.join(ROOT, 'cex_audio_Spectral', 'other', 'scrub.genexpr'), 'utf8');
	const gb = genBox(Q, code, 3, 3, 20, 80);
	const fo = Q.add({ maxclass: 'newobj', text: 'fftout~ 1', numinlets: 2, numoutlets: 0, patching_rect: [20, 140, 60, 22] });
	// the position leaves as a nofft signal, which pfft~ overlap-adds: a constant 1 goes out beside it, and the
	// parent divides one by the other
	const fp = Q.add({ maxclass: 'newobj', text: 'fftout~ 2 nofft', numinlets: 2, numoutlets: 0, patching_rect: [200, 140, 90, 22] });
	const fr1 = Q.add({ maxclass: 'newobj', text: 'fftout~ 3 nofft', numinlets: 2, numoutlets: 0, patching_rect: [320, 140, 90, 22] });
	const one = Q.add({ maxclass: 'newobj', text: 'sig~ 1.', numinlets: 1, numoutlets: 1, outlettype: ['signal'], patching_rect: [320, 100, 50, 22] });
	Q.link(one, 0, fr1, 0);
	Q.link(fi, 0, gb, 0); Q.link(fi, 1, gb, 1); Q.link(fi, 2, gb, 2); Q.link(mi, 0, gb, 0);
	Q.link(gb, 0, fo, 0); Q.link(gb, 1, fo, 1); Q.link(gb, 2, fp, 0);
	fs.writeFileSync(path.join(ROOT, 'cex_audio_Spectral', 'sp_scrub.maxpat'), JSON.stringify(Q.toJSON(), null, '\t') + '\n', 'utf8');
}

// ---------- colours (dark style of Cex_GenPerf_001, independent of the Live theme) ----------
const THEME = {
	bg: [0.13, 0.13, 0.135, 1], panel: [0.19, 0.19, 0.2, 1], text: [0.72, 0.72, 0.72, 1], value: [0.92, 0.92, 0.92, 1],
	ctrl: [0.27, 0.27, 0.28, 1], track: [0.33, 0.33, 0.34, 1], amber: [0.94, 0.66, 0.12, 1], onText: [0.12, 0.09, 0.02, 1]
};
function applyTheme(P) {
	const T = THEME;
	for (const { box: b } of P.boxes) {
		const both = (k, v) => { b[k] = v; b['active' + k] = v; };
		if (b.maxclass === 'live.dial') {
			b.textcolor = T.text; b.dialcolor = T.track; b.needlecolor = T.value; b.panelcolor = T.panel;
			if (!b.activedialcolor) { b.activedialcolor = [0.6, 0.6, 0.62, 1]; b.activeneedlecolor = [0.6, 0.6, 0.62, 1]; }
		} else if (b.maxclass === 'live.numbox') {
			b.textcolor = T.value; b.activebgcolor = T.ctrl; b.bordercolor = T.ctrl; b.focusbordercolor = T.amber; b.tricolor = T.amber;
		} else if (b.maxclass === 'live.menu') {
			b.activebgcolor = T.ctrl; b.bgcolor = T.ctrl; b.textcolor = T.value; b.tricolor = T.text; b.bordercolor = T.ctrl;
		} else if (b.maxclass === 'live.tab' || b.maxclass === 'live.text') {
			both('bgcolor', b.fixedcolor || T.ctrl); both('bgoncolor', b.oncolor || T.amber); both('textcolor', b.fixedcolor ? T.onText : T.text); both('textoncolor', T.onText);
			b.bordercolor = T.ctrl; b.focusbordercolor = T.amber;
			delete b.oncolor; delete b.fixedcolor;
		}
	}
}

const AMBER = [0.94, 0.66, 0.12, 1], TEAL = [0.18, 0.7, 0.55, 1], RED = [0.86, 0.25, 0.2, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], PURPLE = [0.69, 0.66, 0.93, 1], BLUE = [0.37, 0.72, 0.85, 1];
const TEAL_UI = [0.36, 0.79, 0.65], AMBER_UI = [0.94, 0.66, 0.12];
const d = (x, y) => [x, y, 42, 48];
const key = n => n.replace(/ /g, '_');

// a dial value as a smoothed signal: dial -> [post] -> $1 20 -> line~
function sigOf(P, src, x, y, post) {
	let s = src;
	if (post) { const p = P.obj(post, x, y); P.link(src, 0, p, 0); s = p; }
	const m = P.msg('$1 20', x, y + 25), l = P.obj('line~', x, y + 50);
	P.link(s, 0, m, 0); P.link(m, 0, l, 0);
	return l;
}
// dry/wet and level at the end of the chain (both channels)
function outStage(P, dial, pin, wet, po, x) {
	const mix = sigOf(P, dial.Mix, x, 700), inv = P.obj('!-~ 1.', x, 780);
	P.link(mix, 0, inv, 0);
	const lv = sigOf(P, dial.Level, x + 120, 700, 'dbtoa');
	[0, 1].forEach(c => {
		const wg = P.obj('*~', x + c * 200, 820), dg = P.obj('*~', x + c * 200 + 60, 820), o = P.obj('*~', x + c * 200, 860);
		P.link(wet[c], 0, wg, 0); P.link(mix, 0, wg, 1);
		P.link(pin, c, dg, 0); P.link(inv, 0, dg, 1);
		P.link(wg, 0, o, 0); P.link(dg, 0, o, 0); P.link(lv, 0, o, 1);
		P.link(o, 0, po, c);
	});
}
// faders of layout B: names -> [scale] -> dials and back
function faders(P, C, dial, place, x, y, F = C.FADERS, vn = 'mix') {
	const mx = P.v8ui(C.p + '_' + vn + '.js', 1, x, y, 150, 138); place(P.namebox(mx, vn), vn);
	const mr = P.obj('route ' + F.map(f => key(f[0])).join(' '), x, y + 160);
	P.link(mx, 0, mr, 0);
	F.forEach(([n, lo, hi, ex], i) => {
		const a = P.obj(ex ? `expr ${lo}*pow(${hi / lo}\\,$f1)` : `scale 0. 1. ${lo} ${hi}`, x + i * 130, y + 190),
			b = P.obj(ex ? `expr log(max($f1\\,${lo})/${lo})/log(${hi / lo})` : `scale ${lo} ${hi} 0. 1.`, x + i * 130, y + 220),
			s = P.obj('prepend show ' + i, x + i * 130, y + 250);
		P.link(mr, i, a, 0); P.link(a, 0, dial[n], 0); P.link(dial[n], 0, b, 0); P.link(b, 0, s, 0); P.link(s, 0, mx, 0);
	});
}

// =====================================================================================
// cex_audio_Filter
// =====================================================================================
const DIV_LABELS = ['1/1', '1/2', '1/4', '1/8', '1/16', '1/32', '1/2T', '1/4T', '1/8T', '1/16T', '1/2D', '1/4D', '1/8D'];
const FILTER = {
	name: 'cex_audio_Filter', p: 'fl', dir: 'cex_audio_Filter',
	DIALS: [
		['Cutoff', 'Cutoff', 20, 20000, 1200, { unit: 3, exp: 3, color: AMBER }],
		['Res', 'Res', 0, 1, 0.3, { color: AMBER }],
		['Drive', 'Drive', 0, 24, 0, { unit: 4, color: AMBER }],
		['Spread', 'Spread', -24, 24, 0, { unit: 7, int: true, color: AMBER }],
		['LFO Amt', 'LFO>Cut', -5, 5, 0, { color: PURPLE }],
		['Env Amt', 'Env>Cut', -5, 5, 0, { color: PURPLE }],
		['Rate', 'Rate', 0.02, 20, 1, { unit: 3, exp: 3, color: PURPLE }],
		['Division', 'Div', 0, 0, 2, { enum: DIV_LABELS, color: PURPLE }],
		['Phase', 'Phase', 0, 360, 0, { unit: 0, int: true, color: PURPLE }],
		['Attack', 'Attack', 0.5, 500, 5, { unit: 2, exp: 3, color: TEAL }],
		['Release', 'Release', 5, 3000, 150, { unit: 2, exp: 3, color: TEAL }],
		['Res Mod', 'Env>Res', -1, 1, 0, { color: TEAL }],
		['Mix', 'Dry/Wet', 0, 1, 1, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }]
	],
	TABS: [['Mode', ['BP2', 'LP2', 'LP4', 'Moog'], 2], ['Shape', ['Sine', 'Tri', 'S&H'], 0]],
	TOGGLES: [['Sync', 'Sync', 'Sync', 0]],
	EXTRA_KEYS: [],
	BANKS: [
		['Filter · Out', ['Cutoff', 'Res', 'Mode', 'Drive', 'Spread', 'Env Amt', 'Mix', 'Level']],
		['Mod', ['Rate', 'Division', 'LFO Amt', 'Shape', 'Phase', 'Attack', 'Release', 'Res Mod']]
	],
	FADERS: [['Drive', 0, 24], ['LFO Amt', -5, 5], ['Env Amt', -5, 5], ['Mix', 0, 1]],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panF: [[2, 2, 134, 165], null], panL: [[140, 2, 134, 165], null], panE: [[278, 2, 92, 165], null],
		panD: [[374, 2, 170, 165], null], panO: [[548, 2, 114, 165], null],
		panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
		lbl_f: [[8, 4, 60, 16], null], lbl_l: [[146, 4, 40, 16], null], lbl_e: [[284, 4, 70, 16], null],
		lbl_d: [[380, 4, 70, 16], null], lbl_o: [[554, 4, 50, 16], null],
		lbl_xy: [null, [8, 4, 120, 14]], lbl_p: [null, [302, 4, 120, 14]],
		Mode: [[8, 22, 122, 16], [302, 22, 150, 16]],
		Cutoff: [d(8, 44), null], Res: [d(50, 44), null], Drive: [d(92, 44), null],
		Spread: [d(8, 104), null], 'LFO Amt': [d(50, 104), null], 'Env Amt': [d(92, 104), null],
		Shape: [[146, 22, 88, 16], [458, 22, 110, 16]], Sync: [[238, 22, 30, 16], [572, 22, 36, 16]],
		Rate: [d(146, 44), d(458, 42)], Division: [d(188, 44), d(502, 42)], Phase: [d(230, 44), null],
		lfoview: [[146, 104, 122, 48], null],
		Attack: [d(284, 44), null], Release: [d(326, 44), null], 'Res Mod': [d(284, 104), null],
		resp: [[380, 22, 158, 138], null],
		Mix: [d(554, 44), null], Level: [d(600, 44), d(502, 96)],
		xy: [null, [8, 20, 278, 140]], mix: [null, [302, 42, 150, 118]], snapui: [null, [550, 42, 106, 100]],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[554, 146, 102, 16], [458, 146, 198, 16]]
	},
	LABELS: [['lbl_f', 'Filter', AMBER], ['lbl_l', 'LFO', PURPLE], ['lbl_e', 'Envelope', TEAL], ['lbl_d', 'Response', GREY_TXT],
		['lbl_o', 'Output', GREY_TXT], ['lbl_xy', 'Cutoff × Res', AMBER], ['lbl_p', 'Performance', GREY_TXT]],
	lp: {
		top: [{ type: 'set', key: 'Mode', val: 0, color: 'purple' }, { type: 'set', key: 'Mode', val: 1, color: 'purple' },
			{ type: 'set', key: 'Mode', val: 2, color: 'purple' }, { type: 'toggle', key: 'Sync', color: 'teal' },
			{ type: 'set', key: 'Shape', val: 0, color: 'blue' }, { type: 'set', key: 'Shape', val: 1, color: 'blue' },
			{ type: 'set', key: 'Shape', val: 2, color: 'blue' }, { type: 'set', key: 'Mode', val: 3, color: 'orange' }],
		fader: { key: 'Mix', min: 0, max: 1 },
		xy: { x: { key: 'Cutoff', min: 20, max: 20000, exp: true }, y: { key: 'Res', min: 0, max: 1 } },
		cur: { Mode: 2, Shape: 0, Sync: 0, Mix: 1, Cutoff: 1200, Res: 0.3 }
	},
	scripts: { xy: { x: 0.6, y: 0.3, lx: 'Cutoff', ly: 'Res', color: AMBER_UI, grid: true },
		mix: { names: ['Drive', 'LFO_Amt', 'Env_Amt', 'Mix'], labels: ['Drive', 'LFO', 'Env', 'Mix'], init: [0, 0.5, 0.5, 1], color: AMBER_UI },
		extra: ['resp', 'lfoview', 'lfo'] },
	engine(P, dial, ctl, pin, po) {
		// ---- input stage: drive, a little noise (it starts self-oscillation), the two Ripples models
		const dg = sigOf(P, dial.Drive, 20, 100, 'dbtoa');
		// output compensation: half the drive, in dB
		const cdb = P.obj('* -0.5', 260, 100), cda = P.obj('dbtoa', 260, 125), cm = P.msg('$1 20', 260, 150), cl = P.obj('line~', 260, 175);
		P.link(dial.Drive, 0, cdb, 0); P.link(cdb, 0, cda, 0); P.link(cda, 0, cm, 0); P.link(cm, 0, cl, 0);
		const ns = P.obj('noise~', 380, 100), nz = P.obj('*~ 0.00003', 380, 125);
		P.link(ns, 0, nz, 0);
		const mode = P.obj('+ 1', 500, 100);
		// 30 ms later: the engine that comes in (Ripples or Moog) starts at once and is already running at the switch
		const late = P.obj('pipe 30', 500, 75); P.link(ctl.Mode, 0, late, 0); P.link(late, 0, mode, 0);
		const fr = P.obj('expr log(max($f1\\,20.)/20.)/log(1000.)', 600, 100), frp = P.obj('prepend freq', 600, 125);
		P.link(dial.Cutoff, 0, fr, 0); P.link(fr, 0, frp, 0);
		const rsp = P.obj('prepend res', 800, 100); P.link(dial.Res, 0, rsp, 0);
		// Moog mode: the gen~ ladder takes the cutoff in Hz (Res goes as it is, 0..1)
		const mfq = P.obj('prepend freq', 700, 130); P.link(dial.Cutoff, 0, mfq, 0);
		const moogCode = fs.readFileSync(path.join(ROOT, 'cex_audio_Filter', 'other', 'moog.genexpr'), 'utf8');
		// ---- LFO: one phasor, the right channel shifted by Phase; sine, triangle or sample and hold
		const lr = P.obj('v8 fl_lfo.js', 20, 300), ph = P.obj('phasor~ 1. @lock 1', 20, 330);
		P.link(lr, 0, ph, 0);
		const pr = P.obj('prepend rate', 20, 270); P.link(dial.Rate, 0, pr, 0); P.link(pr, 0, lr, 0);
		const pdv = P.obj('prepend div', 130, 270); P.link(dial.Division, 0, pdv, 0); P.link(pdv, 0, lr, 0);
		const psy = P.obj('prepend sync', 240, 270); P.link(ctl.Sync, 0, psy, 0); P.link(psy, 0, lr, 0);
		const po360 = P.obj('/ 360.', 160, 330), phR = P.obj('+~ 0.', 160, 360), wr = P.obj('%~ 1.', 160, 390);
		P.link(dial.Phase, 0, po360, 0); P.link(po360, 0, phR, 1); P.link(ph, 0, phR, 0); P.link(phR, 0, wr, 0);
		const shp = P.obj('+ 1', 300, 330); P.link(ctl.Shape, 0, shp, 0);
		const shNoise = P.obj('noise~', 420, 330);
		const amt = sigOf(P, dial['LFO Amt'], 540, 300);
		const lfo = [ph, wr].map((p, c) => {
			const x = 20 + c * 300;
			const sn = P.obj('cycle~ 0.', x, 430), t1 = P.obj('-~ 0.5', x + 80, 430), t2 = P.obj('abs~', x + 80, 455),
				t3 = P.obj('*~ -4.', x + 80, 480), t4 = P.obj('+~ 1.', x + 80, 505), sh = P.obj('sah~ 0.5', x + 160, 430),
				se = P.obj('selector~ 3', x, 540), sc = P.obj('*~ 0.', x, 570);
			P.link(p, 0, sn, 1); P.link(p, 0, t1, 0); P.link(t1, 0, t2, 0); P.link(t2, 0, t3, 0); P.link(t3, 0, t4, 0);
			P.link(shNoise, 0, sh, 0); P.link(p, 0, sh, 1);
			P.link(shp, 0, se, 0); P.link(sn, 0, se, 1); P.link(t4, 0, se, 2); P.link(sh, 0, se, 3);
			P.link(se, 0, sc, 0); P.link(amt, 0, sc, 1);
			return sc;
		});
		// ---- envelope follower on the input (both channels), attack/release in ms -> samples
		const aL = P.obj('abs~', 700, 300), aR = P.obj('abs~', 760, 300), sl = P.obj('slide~ 220 6600', 700, 360);
		P.link(pin, 0, aL, 0); P.link(pin, 1, aR, 0); P.link(aL, 0, sl, 0); P.link(aR, 0, sl, 0);
		const ds = P.obj('dspstate~', 900, 260), k = P.obj('/ 1000.', 900, 290);
		P.link(ds, 1, k, 0);
		const ta = P.obj('*', 900, 330), tr = P.obj('*', 960, 330);
		P.link(k, 0, ta, 1); P.link(k, 0, tr, 1);
		P.link(dial.Attack, 0, ta, 0); P.link(dial.Release, 0, tr, 0); P.link(ta, 0, sl, 1); P.link(tr, 0, sl, 2);
		const ea = sigOf(P, dial['Env Amt'], 1040, 300), envC = P.obj('*~ 0.', 700, 420);
		P.link(sl, 0, envC, 0); P.link(ea, 0, envC, 1);
		const rm = sigOf(P, dial['Res Mod'], 1160, 300, '* 4.3'), envR = P.obj('*~ 0.', 820, 420);
		P.link(sl, 0, envR, 0); P.link(rm, 0, envR, 1);
		// ---- spread: half the semitones each way, in octaves (V/oct)
		const spL = P.obj('/ -24.', 1000, 100), spR = P.obj('/ 24.', 1080, 100), sgL = P.obj('sig~', 1000, 125), sgR = P.obj('sig~', 1080, 125);
		P.link(dial.Spread, 0, spL, 0); P.link(dial.Spread, 0, spR, 0); P.link(spL, 0, sgL, 0); P.link(spR, 0, sgR, 0);
		// ---- the two channels
		const ripples = [], moog = [];
		const wet = [0, 1].map(c => {
			const x = 20 + c * 400;
			const pre = P.obj('*~', x, 620), add = P.obj('+~', x, 645), rp = P.obj('cex.rppls~', x, 680), se = P.obj('selector~ 4', x, 715),
				cp = P.obj('*~', x, 745);
			P.link(pin, c, pre, 0); P.link(dg, 0, pre, 1); P.link(pre, 0, add, 0); P.link(nz, 0, add, 1); P.link(add, 0, rp, 0);
			P.link(frp, 0, rp, 0); P.link(rsp, 0, rp, 0);
			P.link(lfo[c], 0, rp, 1); P.link(envC, 0, rp, 1); P.link(c ? sgR : sgL, 0, rp, 1);
			P.link(envR, 0, rp, 2);
			P.link(mode, 0, se, 0); P.link(rp, 0, se, 1); P.link(rp, 1, se, 2); P.link(rp, 2, se, 3);
			// Moog ladder (gen~): same input, same cutoff modulation in octaves, same resonance modulation
			const mg = genBox(P, moogCode, 3, 1, x + 200, 680);
			P.link(add, 0, mg, 0); P.link(mfq, 0, mg, 0); P.link(rsp, 0, mg, 0);
			P.link(lfo[c], 0, mg, 1); P.link(envC, 0, mg, 1); P.link(c ? sgR : sgL, 0, mg, 1);
			P.link(envR, 0, mg, 2);
			P.link(mg, 0, se, 4);
			ripples.push(rp); moog.push(mg);
			P.link(se, 0, cp, 0); P.link(cl, 0, cp, 1);
			return cp;
		});
		const isR = P.obj('expr $i1!=3', 900, 560), isM = P.obj('expr $i1==3', 1200, 560);
		P.link(ctl.Mode, 0, isR, 0); P.link(ctl.Mode, 0, isM, 0);
		restEngine(P, ripples, 'ripples', isR, 900, 680); restEngine(P, moog, 'moog', isM, 1200, 680);
		return wet;
	},
	extras(P, dial, ctl, place) {
		// response display
		const rs = P.v8ui('fl_resp.js', 0, 1500, 400, 158, 138); place(P.namebox(rs, 'resp'), 'resp');
		const pc = P.obj('prepend cutoff', 1680, 400), pr = P.obj('prepend res', 1680, 425), pm = P.obj('prepend mode', 1680, 450);
		P.link(dial.Cutoff, 0, pc, 0); P.link(dial.Res, 0, pr, 0); P.link(ctl.Mode, 0, pm, 0);
		[pc, pr, pm].forEach(p => P.link(p, 0, rs, 0));
		// LFO display
		const lv = P.v8ui('fl_lfoview.js', 0, 1500, 560, 122, 48); place(P.namebox(lv, 'lfoview'), 'lfoview');
		const ls = P.obj('prepend shape', 1680, 560), lp = P.obj('prepend phase', 1680, 585), la = P.obj('prepend amt', 1680, 610);
		P.link(ctl.Shape, 0, ls, 0); P.link(dial.Phase, 0, lp, 0); P.link(dial['LFO Amt'], 0, la, 0);
		[ls, lp, la].forEach(p => P.link(p, 0, lv, 0));
		// XY pad Cutoff x Res (layout B); the circle shows the LFO depth
		const xy = P.v8ui('fl_xy.js', 1, 1500, 660, 278, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820), xe = P.obj('expr 20.*pow(1000.\\,$f1)', 1500, 850);
		P.link(xy, 0, xr, 0); P.link(xr, 0, xe, 0); P.link(xe, 0, dial.Cutoff, 0); P.link(xr, 1, dial.Res, 0);
		const nx = P.obj('expr log(max($f1\\,20.)/20.)/log(1000.)', 1800, 660), sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Cutoff, 0, nx, 0); P.link(nx, 0, sx, 0); P.link(dial.Res, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		const ab = P.obj('abs', 1800, 760), a5 = P.obj('/ 5.', 1800, 785), so = P.obj('prepend orbit', 1800, 810);
		P.link(dial['LFO Amt'], 0, ab, 0); P.link(ab, 0, a5, 0); P.link(a5, 0, so, 0); P.link(so, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
	}
};

// =====================================================================================
// cex_audio_Reverb
// =====================================================================================
const REVERB = {
	name: 'cex_audio_Reverb', p: 'rv', dir: 'cex_audio_Reverb', W: 784,
	// v2: second model (Space, gen~) with size, pitch in the tail and random modulation; pre-delay for both
	NEW: ['Model', 'Sync', 'Size', 'Pitch', 'Tone', 'Pre Dly', 'Mod Amt', 'Pre Div'],
	MODE: 'Model', FACES: { xy: 0, xy2: 1, lbl_xy: 0, lbl_xy2: 1 },
	DIALS: [
		['Time', 'Time', 0, 1.25, 0.55, { color: BLUE }],
		['Diffusion', 'Diffusion', 0, 1, 0.62, { color: BLUE }],
		['Damping', 'Damping', 0, 1, 0.4, { color: BLUE }],
		['Low Cut', 'Low Cut', 0, 1, 0.15, { color: BLUE }],
		['Input', 'Input', -24, 12, 0, { unit: 4, color: BLUE }],
		['Shimmer', 'Mod Rate', 0.05, 5, 0.5, { unit: 3, exp: 2, color: BLUE }],
		['Width', 'Width', 0, 2, 1, { color: BLUE }],
		['Duck', 'Duck', 0, 1, 0, { color: RED }],
		['Tail Mix', 'Tail Mix', 0, 1, 1, { color: RED }],
		['Mix', 'Dry/Wet', 0, 1, 0.35, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }],
		['Size', 'Size', 0, 1, 0.7, { color: BLUE }],
		['Pitch', 'Pitch', -12, 12, 0, { unit: 7, color: BLUE }],
		['Tone', 'Tone', -1, 1, 0, { color: BLUE }],
		['Pre Dly', 'Pre-Dly', 0, 500, 0, { unit: 2, exp: 2, color: BLUE }],
		['Mod Amt', 'Mod Amt', 0, 1, 0.25, { color: BLUE }],
		['Pre Div', 'Pre Div', 0, 0, 2, { menu: true, enum: ['1/32', '1/16T', '1/16', '1/16D', '1/8T', '1/8', '1/8D', '1/4T', '1/4', '1/4D', '1/2'] }]
	],
	TABS: [['Freeze Mode', ['Latch', 'Momentary'], 0], ['Model', ['Classic', 'Space'], 0]],
	TOGGLES: [['Freeze', 'Freeze', 'Freeze', 0, RED], ['Sync', 'Sync', 'Sync', 0]],
	EXTRA_KEYS: ['Freeze'],          // routed and shown, but not stored in the snapshots
	BANKS: [
		['Reverb', ['Time', 'Diffusion', 'Damping', 'Low Cut', 'Input', 'Shimmer', 'Mix', 'Level']],
		['Freeze · Out', ['Freeze', 'Freeze Mode', 'Duck', 'Tail Mix', 'Width']],
		['Space', ['Model', 'Size', 'Pre Dly', 'Sync', 'Pitch', 'Shimmer', 'Mod Amt', 'Tone']]
	],
	FADERS: [['Mix', 0, 1], ['Time', 0, 1.25], ['Diffusion', 0, 1], ['Low Cut', 0, 1]],
	R: {
		panBG: [[0, 0, 784, 169], [0, 0, 784, 169]], panM2: [[664, 2, 118, 165], [664, 2, 118, 165]],
		lbl_m: [[670, 4, 60, 16], [670, 4, 60, 16]], Model: [[669, 21, 110, 18], [669, 21, 110, 18]],
		Size: [[668, 44, 36, 48], [668, 44, 36, 48]], Pitch: [[704, 44, 36, 48], [704, 44, 36, 48]], Tone: [[740, 44, 38, 48], [740, 44, 38, 48]],
		'Pre Dly': [[665, 96, 38, 48], [665, 96, 38, 48]], 'Mod Amt': [[703, 96, 41, 48], [703, 96, 41, 48]],
		Sync: [[744, 113, 35, 15], [744, 113, 35, 15]], 'Pre Div': [[719, 147, 60, 15], [719, 147, 60, 15]],
		panR: [[2, 2, 218, 165], null], panF: [[224, 2, 246, 165], null], panO: [[474, 2, 188, 165], null],
		panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
		lbl_r: [[8, 4, 60, 16], null], lbl_f: [[230, 4, 60, 16], null], lbl_o: [[480, 4, 60, 16], null],
		lbl_xy: [null, [8, 4, 120, 14]], lbl_xy2: [null, [8, 4, 120, 14]], lbl_p: [null, [302, 4, 120, 14]],
		Time: [d(8, 44), null], Diffusion: [d(50, 44), null], Damping: [d(92, 44), null], 'Low Cut': [d(134, 44), null],
		Input: [d(176, 44), null], Shimmer: [d(8, 104), null], Width: [d(50, 104), null],
		Freeze: [[230, 24, 110, 134], [458, 22, 60, 60]], 'Freeze Mode': [[346, 22, 118, 16], [522, 22, 134, 16]],
		Duck: [d(346, 104), d(504, 96)], 'Tail Mix': [d(398, 104), null],
		Mix: [d(480, 44), null], Level: [d(526, 44), d(458, 96)],
		xy: [null, [8, 20, 278, 140]], xy2: [null, [8, 20, 278, 140]], mix: [null, [302, 22, 150, 138]], snapui: [null, [552, 42, 104, 100]],
		UI: [[737, 4, 42, 15], [737, 4, 42, 15]],
		Launchpad: [[480, 146, 176, 16], [458, 146, 198, 16]]
	},
	LABELS: [['lbl_r', 'Reverb', BLUE], ['lbl_f', 'Freeze', RED], ['lbl_o', 'Output', GREY_TXT],
		['lbl_xy', 'Time × Damping', BLUE], ['lbl_p', 'Performance', GREY_TXT]],
	LABELS2: [['lbl_m', 'Model', BLUE], ['lbl_xy2', 'Size × Pitch', BLUE]],
	lp: {
		top: [{ type: 'hold', key: 'Freeze', mode: 'Freeze_Mode', color: 'red' }, { type: 'toggle', key: 'Freeze_Mode', color: 'purple' },
			{ type: 'set', key: 'Time', val: 0.3, color: 'teal' }, { type: 'set', key: 'Time', val: 0.55, color: 'teal' },
			{ type: 'set', key: 'Time', val: 0.8, color: 'teal' }, { type: 'set', key: 'Time', val: 1.0, color: 'teal' }, null, null],
		fader: { key: 'Mix', min: 0, max: 1 },
		xy: { x: { key: 'Time', min: 0, max: 1.25 }, y: { key: 'Damping', min: 0, max: 1 } },
		alt: { key: 'Model', fader: { key: 'Mix', min: 0, max: 1 }, xy: { x: { key: 'Size', min: 0, max: 1 }, y: { key: 'Pitch', min: -12, max: 12 } } },
		scene: { 1: { key: 'Model', color: 'blue' } },
		cur: { Freeze: 0, Freeze_Mode: 0, Mix: 0.35, Time: 0.55, Damping: 0.4, Model: 0, Size: 0.7, Pitch: 0 }
	},
	scripts: { xy: { x: 0.44, y: 0.4, lx: 'Time', ly: 'Damping', color: [0.37, 0.72, 0.85], grid: false },
		xy2: { x: 0.7, y: 0.5, lx: 'Size', ly: 'Pitch', color: [0.37, 0.72, 0.85], grid: false },
		mix: { names: ['Mix', 'Time', 'Diffusion', 'Low_Cut'], labels: ['Mix', 'Time', 'Diff', 'Lo Cut'], init: [0.35, 0.44, 0.62, 0.15], color: [0.37, 0.72, 0.85] },
		extra: ['predly'] },
	engine(P, dial, ctl, pin, po) {
		const ig = sigOf(P, dial.Input, 20, 100, 'dbtoa');
		const v = P.obj('vb.mi.verb~', 20, 300);
		P.get(v).patching_rect[2] = 200;
		const pre = [0, 1].map(c => { const m = P.obj('*~', 20 + c * 100, 250); P.link(pin, c, m, 0); P.link(ig, 0, m, 1); return m; });
		// v2: pre-delay (both models), then Classic and Space side by side; Space hands Classic over when it is not chosen
		const gen = n => fs.readFileSync(path.join(ROOT, 'cex_audio_Reverb', 'other', n + '.genexpr'), 'utf8');
		P.hi = true;
		const pd = genBox(P, gen('predelay'), 2, 2, 20, 275), sp = genBox(P, gen('space'), 4, 2, 20, 330);
		[0, 1].forEach(c => { P.link(pre[c], 0, pd, c); P.link(pd, c, v, c); P.link(pd, c, sp, c); P.link(v, c, sp, 2 + c); });
		const pj = P.obj('v8 rv_predly.js', 1100, 200), tr = P.obj('translate notevalues ms @listen 1', 1100, 230), bt = P.obj('prepend beat', 1100, 260);
		[['Pre Dly', 'time'], ['Pre Div', 'div'], ['Sync', 'sync']].forEach(([n, m], i) => { const p = P.obj('prepend ' + m, 1100 + i * 100, 170); P.link(dial[n] || ctl[n], 0, p, 0); P.link(p, 0, pj, 0); });
		P.link(pj, 0, pd, 0); P.link(pj, 1, tr, 0); P.link(tr, 0, bt, 0); P.link(bt, 0, pj, 0);
		[['Model', 'model'], ['Size', 'size'], ['Pitch', 'pitch'], ['Tone', 'tone'], ['Mod Amt', 'modamt'], ['Shimmer', 'modrate'], ['Time', 'time'],
			['Diffusion', 'diff'], ['Damping', 'damp'], ['Low Cut', 'lowcut'], ['Freeze', 'freeze']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 1100 + (i % 6) * 110, 300 + Math.floor(i / 6) * 25); P.link(dial[n] || ctl[n], 0, p, 0); P.link(p, 0, sp, 0);
		});
		// the controls that do nothing now are grey
		const a1 = P.obj('prepend active', 1100, 100), a2 = P.obj('prepend active', 1220, 100), ni = P.obj('expr 1-$i1', 1340, 75), a3 = P.obj('prepend active', 1340, 100);
		P.link(ctl.Model, 0, a1, 0); ['Size', 'Pitch', 'Tone', 'Mod Amt'].forEach(n => P.link(a1, 0, dial[n], 0));
		P.link(ctl.Sync, 0, a2, 0); P.link(a2, 0, dial['Pre Div'], 0); P.link(ctl.Sync, 0, ni, 0); P.link(ni, 0, a3, 0); P.link(a3, 0, dial['Pre Dly'], 0);
		P.hi = false;
		const lb = P.obj('loadbang', 260, 100), dw = P.msg('drywet 1.', 260, 125);
		P.link(lb, 0, dw, 0); P.link(dw, 0, v, 0);
		[['Time', 'time'], ['Diffusion', 'diffusion'], ['Damping', 'damp'], ['Low Cut', 'hp']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 380 + i * 110, 200); P.link(dial[n], 0, p, 0); P.link(p, 0, v, 0);
		});
		// shimmer: the two LFOs of the reverb tank (originally 0.5 and 0.3 Hz)
		const st = P.obj('t f f', 820, 120), s6 = P.obj('* 0.6', 870, 145), pk = P.obj('pack 0. 0.', 820, 170), pl = P.obj('prepend lfo', 820, 200);
		P.link(dial.Shimmer, 0, st, 0); P.link(st, 1, s6, 0); P.link(s6, 0, pk, 1); P.link(st, 0, pk, 0); P.link(pk, 0, pl, 0); P.link(pl, 0, v, 0);
		const pf = P.obj('prepend freeze', 960, 200); P.link(ctl.Freeze, 0, pf, 0); P.link(pf, 0, v, 0);
		// width (mid/side on the wet signal)
		const md = P.obj('+~', 20, 360), mh = P.obj('*~ 0.5', 20, 385), sd = P.obj('-~', 120, 360), shh = P.obj('*~ 0.5', 120, 385),
			sw = P.obj('*~ 1.', 120, 410);
		P.link(sp, 0, md, 0); P.link(sp, 1, md, 1); P.link(sp, 0, sd, 0); P.link(sp, 1, sd, 1);
		P.link(md, 0, mh, 0); P.link(sd, 0, shh, 0); P.link(shh, 0, sw, 0);
		const wd = sigOf(P, dial.Width, 240, 360); P.link(wd, 0, sw, 1);
		const oL = P.obj('+~', 20, 450), oR = P.obj('-~', 120, 450);
		P.link(mh, 0, oL, 0); P.link(sw, 0, oL, 1); P.link(mh, 0, oR, 0); P.link(sw, 0, oR, 1);
		// duck: an envelope of the input lowers the wet signal
		const aL = P.obj('abs~', 400, 360), aR = P.obj('abs~', 460, 360), sl = P.obj('slide~ 220 8820', 400, 390),
			g4 = P.obj('*~ 4.', 400, 415), cl = P.obj('clip~ 0. 1.', 400, 440), dk = P.obj('*~ 0.', 400, 465), inv = P.obj('!-~ 1.', 400, 490);
		P.link(pin, 0, aL, 0); P.link(pin, 1, aR, 0); P.link(aL, 0, sl, 0); P.link(aR, 0, sl, 0);
		P.link(sl, 0, g4, 0); P.link(g4, 0, cl, 0); P.link(cl, 0, dk, 0); P.link(dk, 0, inv, 0);
		const dks = sigOf(P, dial.Duck, 540, 360); P.link(dks, 0, dk, 1);
		// tail mix: level of the wet signal while Freeze is on
		const tt = P.obj('t b f', 700, 360), ex = P.obj('expr ($i1 > 0) * $f2 + ($i1 < 1)', 700, 420);
		P.link(dial['Tail Mix'], 0, tt, 0); P.link(tt, 1, ex, 1); P.link(tt, 0, ex, 0); P.link(ctl.Freeze, 0, ex, 0);
		const tg = sigOf(P, ex, 700, 450);
		return [oL, oR].map((o, c) => {
			const a = P.obj('*~', 20 + c * 100, 560), b = P.obj('*~', 20 + c * 100, 590);
			P.link(o, 0, a, 0); P.link(inv, 0, a, 1); P.link(a, 0, b, 0); P.link(tg, 0, b, 1);
			return b;
		});
	},
	extras(P, dial, ctl, place) {
		const xy = P.v8ui('rv_xy.js', 1, 1500, 660, 278, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820), x5 = P.obj('* 1.25', 1500, 850);
		P.link(xy, 0, xr, 0); P.link(xr, 0, x5, 0); P.link(x5, 0, dial.Time, 0); P.link(xr, 1, dial.Damping, 0);
		const nx = P.obj('/ 1.25', 1800, 660), sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Time, 0, nx, 0); P.link(nx, 0, sx, 0); P.link(dial.Damping, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
		// Size x Pitch, seen with the model Space
		P.hi = true;
		const xb = P.v8ui('rv_xy2.js', 1, 1500, 900, 278, 140); place(P.namebox(xb, 'xy2'), 'xy2');
		const br = P.obj('route x y', 1500, 1060), bp = P.obj('scale 0. 1. -12. 12.', 1600, 1085), bq = P.obj('scale -12. 12. 0. 1.', 1800, 900), bx = P.obj('prepend setx', 1800, 930), by = P.obj('prepend sety', 1900, 930);
		P.link(xb, 0, br, 0); P.link(br, 0, dial.Size, 0); P.link(br, 1, bp, 0); P.link(bp, 0, dial.Pitch, 0);
		P.link(dial.Size, 0, bx, 0); P.link(dial.Pitch, 0, bq, 0); P.link(bq, 0, by, 0); P.link(bx, 0, xb, 0); P.link(by, 0, xb, 0);
		P.hi = false;
	}
};

// =====================================================================================
// cex_audio_ModalFx (resonator of Elements)
// =====================================================================================
const FREQ_EXPR = 'expr 440.*pow(2.\\,($f1+$f2/100.-69.)/12.)';
// note + fine (cents) -> Hz; Fine re-triggers the expression
function freqOf(P, dial, x, y) {
	const ex = P.obj(FREQ_EXPR, x, y), tb = P.obj('t b f', x + 200, y - 30);
	P.link(dial.Freq, 0, ex, 0); P.link(dial.Fine, 0, tb, 0); P.link(tb, 1, ex, 1); P.link(tb, 0, ex, 0);
	return ex;
}
const MODALFX = {
	name: 'cex_audio_ModalFx', p: 'mf', dir: 'cex_audio_ModalFx',
	// v2: MIDI From (mf_midi.js); v3: Material and Inharm (mf_material.js), panel on the right
	W: 936, NEW: ['MIDI', 'Transp', 'Glide', 'Material', 'Inharm'], NEW3: ['Material', 'Inharm'],
	DIALS: [
		['Geometry', 'Geometry', 0, 1, 0.4, { color: AMBER }],
		['Bright', 'Bright', 0, 1, 0.55, { color: AMBER }],
		['Damping', 'Damping', 0, 1, 0.6, { color: AMBER }],
		['Position', 'Position', 0, 1, 0.3, { color: AMBER }],
		['Freq', 'Freq', 24, 96, 36, { unit: 8, int: true, color: AMBER }],
		['Fine', 'Fine', -50, 50, 0, { unit: 0, int: true, color: AMBER }],
		['Blend', 'Blend', 0, 1, 0.5, { color: AMBER }],
		['Width', 'Width', 0, 1, 0.5, { color: AMBER }],
		['Rate', 'Rate', 0.02, 10, 0.3, { unit: 3, exp: 3, color: PURPLE }],
		['Division', 'Div', 0, 0, 2, { enum: DIV_LABELS, color: PURPLE }],
		['LFO Amt', 'Amount', 0, 1, 0, { color: PURPLE }],
		['Input', 'In', -24, 12, 0, { unit: 4, color: TEAL }],
		['Env Damp', 'Env>Damp', -1, 1, 0, { color: TEAL }],
		['Mix', 'Dry/Wet', 0, 1, 0.5, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }],
		['Transp', 'Transp', -24, 24, 0, { unit: 7, int: true, color: PURPLE }],
		['Glide', 'Glide', 0, 2000, 20, { unit: 2, exp: 3, color: PURPLE }],
		['Inharm', 'Inharm', -1, 1, 0, { color: AMBER }]
	],
	TABS: [['Mode', ['Both', 'Modal', 'Bowed'], 1], ['Material', ['Elem.', 'Bar', 'Plate', 'Memb.', 'Bell', 'Tube', 'Cust.'], 0, 2]],
	TOGGLES: [['Sync', 'Sync', 'Sync', 0], ['MIDI', 'MIDI', 'On', 0]],
	EXTRA_KEYS: [],
	BANKS: [
		['Resonator', ['Geometry', 'Bright', 'Damping', 'Position', 'Freq', 'Fine', 'Mode', 'Blend']],
		['Motion · Out', ['Rate', 'Division', 'LFO Amt', 'Input', 'Env Damp', 'Width', 'Mix', 'Level']],
		['MIDI', ['MIDI', 'Transp', 'Glide', 'Geometry', 'Damping', 'Position', 'Mix', 'Level']],
		['Material', ['Material', 'Inharm', 'Damping', 'Bright', 'Position', 'Freq', 'Glide', 'Mix']]
	],
	FADERS: [['Bright', 0, 1], ['Damping', 0, 1], ['Blend', 0, 1], ['Mix', 0, 1]],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panR: [[2, 2, 262, 165], null], panM: [[268, 2, 150, 165], null], panI: [[422, 2, 96, 165], null], panO: [[522, 2, 140, 165], null],
		panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
		lbl_r: [[8, 4, 70, 16], null], lbl_m: [[274, 4, 60, 16], null], lbl_i: [[428, 4, 60, 16], null], lbl_o: [[528, 4, 50, 16], null],
		lbl_xy: [null, [8, 4, 140, 14]], lbl_p: [null, [302, 4, 120, 14]],
		Mode: [[8, 22, 250, 16], [302, 22, 150, 16]],
		Geometry: [d(8, 44), null], Bright: [d(72, 44), null], Damping: [d(136, 44), null], Position: [d(200, 44), null],
		Freq: [d(8, 104), d(458, 42)], Fine: [d(72, 104), null], Blend: [d(136, 104), null], Width: [d(200, 104), d(502, 42)],
		Sync: [[274, 22, 40, 16], null], Rate: [d(274, 44), null], Division: [d(330, 44), null], 'LFO Amt': [d(274, 104), d(502, 96)],
		Input: [d(449, 44), null], 'Env Damp': [[440, 104, 60, 48], null],
		Mix: [d(528, 44), null], Level: [d(580, 44), d(458, 96)],
		xy: [null, [8, 20, 278, 140]], mix: [null, [302, 42, 150, 118]], snapui: [null, [550, 42, 106, 100]],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[528, 146, 128, 16], [458, 146, 198, 16]],
		...MF.RECTS, Transp: MF.both([676, 104, 44, 48]), Glide: MF.both([730, 104, 44, 48]), note: MF.both([694, 74, 60, 20]),
		// v3: Material panel on the right, the same in both layouts
		panBG: MF.both([0, 0, 936, 169]), panMat: MF.both([786, 2, 148, 165]), lbl_mat: MF.both([792, 4, 60, 16]),
		Material: MF.both([792, 22, 136, 32]), modes: MF.both([792, 58, 136, 40]), Inharm: MF.both([790, 104, 44, 48]),
		drop: MF.both([838, 112, 90, 22]), matinfo: MF.both([838, 138, 92, 14])
	},
	LABELS: [['lbl_r', 'Resonator', AMBER], ['lbl_m', 'Motion', PURPLE], ['lbl_i', 'Input', TEAL], ['lbl_o', 'Output', GREY_TXT],
		['lbl_xy', 'Geometry × Position', AMBER], ['lbl_p', 'Performance', GREY_TXT]],
	lp: {
		top: [{ type: 'set', key: 'Mode', val: 0, color: 'purple' }, { type: 'set', key: 'Mode', val: 1, color: 'purple' },
			{ type: 'set', key: 'Mode', val: 2, color: 'purple' }, { type: 'toggle', key: 'Sync', color: 'teal' },
			{ type: 'set', key: 'Freq', val: 24, color: 'blue' }, { type: 'set', key: 'Freq', val: 36, color: 'blue' },
			{ type: 'set', key: 'Freq', val: 48, color: 'blue' }, { type: 'set', key: 'Freq', val: 60, color: 'blue' }],
		fader: { key: 'Mix', min: 0, max: 1 },
		xy: { x: { key: 'Geometry', min: 0, max: 1 }, y: { key: 'Position', min: 0, max: 1 } },
		cur: { Mode: 1, Sync: 0, Freq: 36, Mix: 0.5, Geometry: 0.4, Position: 0.3 },
		scene: { 1: { key: 'MIDI', color: 'purple' }, 2: { key: 'Material', color: 'orange', n: 7 } }   // v3: 3 = next material
	},
	scripts: { xy: { x: 0.4, y: 0.3, lx: 'Geometry', ly: 'Position', color: AMBER_UI, grid: true },
		mix: { names: ['Bright', 'Damping', 'Blend', 'Mix'], labels: ['Bright', 'Damp', 'Blend', 'Mix'], init: [0.55, 0.6, 0.5, 0.5], color: AMBER_UI },
		extra: ['lfo'] },
	engine(P, dial, ctl, pin, po) {
		// mono input (Elements has one input) with gain
		const ig = sigOf(P, dial.Input, 20, 100, 'dbtoa');
		const sm = P.obj('+~', 20, 200), hf = P.obj('*~ 0.5', 20, 225), gi = P.obj('*~', 20, 250);
		P.link(pin, 0, sm, 0); P.link(pin, 1, sm, 1); P.link(sm, 0, hf, 0); P.link(hf, 0, gi, 0); P.link(ig, 0, gi, 1);
		const r = P.obj('vb.mi.reson~', 20, 300);
		P.get(r).patching_rect[2] = 200;
		P.link(gi, 0, r, 0);
		const pm = P.obj('prepend mode', 260, 100); P.link(ctl.Mode, 0, pm, 0); P.link(pm, 0, r, 0);
		// v3: Geometry, Bright, the frequency and Damping go through the material script, which passes them on with Elements
		P.hi = 3;
		const mat = P.obj('v8 mf_material.js', 3400, 300); P.link(mat, 0, r, 0); this._mat = mat;
		P.hi = false;
		[['Geometry', 'geometry'], ['Bright', 'brightness'], ['Blend', 'xfade'], ['Width', 'spread']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 380 + i * 120, 200); P.link(dial[n], 0, p, 0); P.link(p, 0, i < 2 ? mat : r, 0);
		});
		const fq = freqOf(P, dial, 860, 170), pf = P.obj('prepend frequency', 860, 200);
		P.link(pf, 0, mat, 0);
		// v2: with MIDI off the script passes the frequency on as it is, with MIDI on the notes set it
		P.hi = true;
		const mm = P.obj('v8 mf_midi.js', 3000, 560), ph0 = P.obj('prepend hz', 860, 230); P.link(fq, 0, ph0, 0); P.link(ph0, 0, mm, 0); P.link(mm, 0, pf, 0);
		const ln = P.obj('line 36. 10', 3100, 600), mt = P.obj('mtof', 3100, 630); P.link(mm, 1, ln, 0); P.link(ln, 0, mt, 0); P.link(mt, 0, pf, 0);
		[[ctl.MIDI, 'midi'], [dial.Transp, 'transp'], [dial.Glide, 'glide'], [dial.Freq, 'freq'], [dial.Fine, 'fine']].forEach(([c, m], i) => {
			const p = P.obj('prepend ' + m, 3000 + i * 110, 500); P.link(c, 0, p, 0); P.link(p, 0, mm, 0);
		});
		this._mm = mm;
		P.hi = false;
		// position, moved by a sine LFO (free or synced)
		const lr = P.obj('v8 mf_lfo.js', 20, 420), ph = P.obj('phasor~ 1. @lock 1', 20, 450), sn = P.obj('cycle~ 0.', 20, 480);
		P.link(lr, 0, ph, 0); P.link(ph, 0, sn, 1);
		const pr = P.obj('prepend rate', 20, 390); P.link(dial.Rate, 0, pr, 0); P.link(pr, 0, lr, 0);
		const pdv = P.obj('prepend div', 130, 390); P.link(dial.Division, 0, pdv, 0); P.link(pdv, 0, lr, 0);
		const psy = P.obj('prepend sync', 240, 390); P.link(ctl.Sync, 0, psy, 0); P.link(psy, 0, lr, 0);
		const amt = sigOf(P, dial['LFO Amt'], 360, 390, '* 0.5'), pos = sigOf(P, dial.Position, 480, 390);
		const lm = P.obj('*~', 20, 510), ps = P.obj('+~', 20, 535), pc = P.obj('clip~ 0. 1.', 20, 560), pss = P.obj('snapshot~ 20', 20, 585),
			pp = P.obj('prepend position', 20, 610);
		P.link(sn, 0, lm, 0); P.link(amt, 0, lm, 1); P.link(lm, 0, ps, 0); P.link(pos, 0, ps, 1); P.link(ps, 0, pc, 0);
		P.link(pc, 0, pss, 0); P.link(pss, 0, pp, 0); P.link(pp, 0, r, 0);
		// damping, opened or closed by the input level
		const aL = P.obj('abs~', 640, 420), aR = P.obj('abs~', 700, 420), sl = P.obj('slide~ 220 6600', 640, 450),
			g4 = P.obj('*~ 4.', 640, 475), cl = P.obj('clip~ 0. 1.', 640, 500), em = P.obj('*~', 640, 525), ds = P.obj('+~', 640, 550),
			dc = P.obj('clip~ 0. 1.', 640, 575), dss = P.obj('snapshot~ 30', 640, 600), pd = P.obj('prepend damping', 640, 625);
		P.link(pin, 0, aL, 0); P.link(pin, 1, aR, 0); P.link(aL, 0, sl, 0); P.link(aR, 0, sl, 0); P.link(sl, 0, g4, 0); P.link(g4, 0, cl, 0);
		P.link(cl, 0, em, 0);
		const ea = sigOf(P, dial['Env Damp'], 800, 420), dm = sigOf(P, dial.Damping, 920, 420);
		P.link(ea, 0, em, 1); P.link(em, 0, ds, 0); P.link(dm, 0, ds, 1); P.link(ds, 0, dc, 0); P.link(dc, 0, dss, 0); P.link(dss, 0, pd, 0); P.link(pd, 0, this._mat, 0);
		const outs = [r, r].map((x, c) => P.obj('*~ 1.', 20 + c * 100, 660));
		// v3: makeup gain of the materials (mf_material.js, outlet 5)
		P.hi = 3;
		const mk = P.obj('line~ 1.', 3400, 620); P.link(this._mat, 5, mk, 0);
		outs.forEach((o, c) => { const m = P.obj('*~', 3400 + c * 80, 650); P.link(r, c, m, 0); P.link(mk, 0, m, 1); P.link(m, 0, o, 0); });
		P.hi = false;
		return outs;
	},
	extras(P, dial, ctl, place) {
		const xy = P.v8ui('mf_xy.js', 1, 1500, 660, 278, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Geometry, 0); P.link(xr, 1, dial.Position, 0);
		const sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Geometry, 0, sx, 0); P.link(dial.Position, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		const so = P.obj('prepend orbit', 1800, 760); P.link(dial['LFO Amt'], 0, so, 0); P.link(so, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
		P.hi = true;
		const notes = MF.build(P, place, 3000, 20); P.link(notes, 0, this._mm, 0);
		const nt = P.comment('–', 3200, 600, 60, { textcolor: MF.LIGHT, fontsize: 13, textjustification: 1 });
		place(P.namebox(nt, 'note'), 'note'); P.link(this._mm, 2, nt, 0);
		P.hi = false;
		// v3: Material panel
		P.hi = 3;
		const mat = this._mat;
		place(P.namebox(P.comment('Material', 3400, 20, 60, { textcolor: AMBER }), 'lbl_mat'), 'lbl_mat');
		[[ctl.Material, 'material'], [dial.Inharm, 'inharm']].forEach(([o, m], i) => { const p = P.obj('prepend ' + m, 3400 + i * 110, 260); P.link(o, 0, p, 0); P.link(p, 0, mat, 0); });
		const ds = P.obj('dspstate~', 3640, 200), pr = P.obj('prepend rate', 3640, 230); P.link(ds, 1, pr, 0); P.link(pr, 0, mat, 0);
		const lb = P.obj('loadbang', 3640, 140); P.link(lb, 0, ds, 0);
		const wb = P.add({ maxclass: 'newobj', text: 'buffer~ ---mfwav 10 2', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'],
			patching_rect: [3400, 100, 150, 22], varname: 'mfwavbuf' });
		const fl = P.msg('fileloaded', 3400, 130); P.link(wb, 1, fl, 0); P.link(fl, 0, mat, 0);
		const td = P.obj('live.thisdevice', 3560, 20), tb = P.obj('t b b', 3560, 50), bm = P.msg('buf ---mfwav', 3640, 80),
			dl = P.obj('delay 300', 3560, 80), im = P.msg('init', 3560, 110);
		P.link(td, 0, tb, 0); P.link(tb, 1, bm, 0); P.link(bm, 0, mat, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, im, 0); P.link(im, 0, mat, 0);
		// in Live live.drop must be a parameter (type 4, file) to receive drops
		const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop WAV',
			decodemode: 0, patching_rect: [3800, 20, 90, 22], varname: 'drop',
			saved_attribute_attributes: { valueof: { parameter_longname: 'Custom file', parameter_shortname: 'File', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
		place(dr, 'drop');
		const pd = P.obj('prepend drop', 3800, 50); P.link(dr, 0, pd, 0); P.link(pd, 0, mat, 0);
		const inf = P.comment('for Custom', 3800, 400, 92, { textcolor: GREY_TXT });
		place(P.namebox(inf, 'matinfo'), 'matinfo');
		const rt = P.obj('route legend info replace', 3400, 340), pl = P.obj('prepend legend', 3400, 370), ps = P.obj('prepend set', 3520, 370), pf = P.obj('prepend replace', 3640, 370);
		P.link(mat, 2, rt, 0); P.link(rt, 0, pl, 0); P.link(pl, 0, dr, 0); P.link(rt, 1, ps, 0); P.link(ps, 0, inf, 0); P.link(rt, 2, pf, 0); P.link(pf, 0, wb, 0);
		const mv = P.v8ui('mf_modes.js', 0, 3400, 420, 136, 40); place(P.namebox(mv, 'modes'), 'modes');
		P.link(mat, 1, mv, 0);
		const ac = P.obj('prepend active', 3560, 340); P.link(mat, 4, ac, 0); P.link(ac, 0, dial.Geometry, 0);
		const ne = P.obj('!= 0', 3560, 290), ai = P.obj('prepend active', 3560, 315); P.link(ctl.Material, 0, ne, 0); P.link(ne, 0, ai, 0); P.link(ai, 0, dial.Inharm, 0);
		// the modes of Custom are saved with the set (pattr as a hidden "blob" parameter)
		const pa = P.add({ maxclass: 'newobj', text: 'pattr mf_custom', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
			parameter_enable: 1, patching_rect: [3400, 500, 100, 22], varname: 'mf_custom',
			saved_attribute_attributes: { valueof: { parameter_longname: 'Custom modes', parameter_shortname: 'Modes',
				parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
		const pc = P.obj('prepend custom', 3400, 530); P.link(mat, 3, pa, 0); P.link(pa, 0, pc, 0); P.link(pc, 0, mat, 0);
		P.hi = false;
	}
};

// =====================================================================================
// cex_audio_CrossMod (Warps): carrier from a sidechain (inputs 3-4) or the internal oscillator
// =====================================================================================
const CROSSMOD = {
	name: 'cex_audio_CrossMod', p: 'cm', dir: 'cex_audio_CrossMod', pin: 'plugin~ 1 2 3 4', W: 784,
	// v2: modes Doppler, Cheby and Bits (gen~), Noise for the vocoder
	NEW: ['Space', 'Rate', 'Radius', 'Noise'],
	MODE: 'Mode', FACES: { xy: 0, xy2: 1, lbl_xy: 0, lbl_xy2: 1 },
	modeFrom(P, ctl) { const e = P.obj('expr $i1==2', 760, 20); P.link(ctl.Mode, 0, e, 0); return e; },
	DIALS: [
		['Algo', 'Algo', 0, 1, 0.25, { color: AMBER }],
		['Timbre', 'Timbre', 0, 1, 0.5, { color: AMBER }],
		['Freq', 'Freq', 24, 96, 45, { unit: 8, int: true, color: PURPLE }],
		['Fine', 'Fine', -50, 50, 0, { unit: 0, int: true, color: PURPLE }],
		['Carrier', 'Carrier', -24, 12, 0, { unit: 4, color: TEAL }],
		['Modulator', 'Modulator', -24, 12, 0, { unit: 4, color: TEAL }],
		['Mix', 'Dry/Wet', 0, 1, 1, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }],
		['Rate', 'Rate', 0.02, 20, 0.3, { unit: 3, exp: 3, color: AMBER }],
		['Radius', 'Radius', 0, 1, 0.4, { color: AMBER }],
		['Noise', 'Noise', 0, 1, 0, { color: TEAL }]
	],
	TABS: [['Mode', ['X-Mod', 'Shift', 'Doppler', 'Cheby', 'Bits'], 0, 2], ['Source', ['Side', 'Sine', 'Tri', 'Saw'], 0], ['Space', ['Small', 'Mid', 'Large'], 1]],
	TOGGLES: [['Swap', 'Swap', 'Swap', 0]],
	EXTRA_KEYS: [],
	BANKS: [
		['CrossMod', ['Algo', 'Timbre', 'Mode', 'Source', 'Freq', 'Fine', 'Carrier', 'Modulator']],
		['Out', ['Swap', 'Mix', 'Level']],
		['Doppler', ['Mode', 'Algo', 'Timbre', 'Rate', 'Radius', 'Space', 'Noise', 'Mix']]
	],
	FADERS: [['Carrier', -24, 12], ['Modulator', -24, 12], ['Mix', 0, 1], ['Level', -24, 6]],
	R: {
		panBG: [[0, 0, 784, 169], [0, 0, 784, 169]], panM2: [[664, 2, 118, 165], [664, 2, 118, 165]],
		lbl_m: [[670, 4, 60, 16], [670, 4, 60, 16]], dopview: [[669, 21, 110, 58], [669, 21, 110, 58]],
		Rate: [[666, 82, 38, 48], [666, 82, 38, 48]], Radius: [[704, 82, 36, 48], [704, 82, 36, 48]], Noise: [[741, 82, 38, 48], [741, 82, 38, 48]],
		lbl_sp: [[667, 133, 60, 14], [667, 133, 60, 14]], Space: [[669, 149, 110, 15], [669, 149, 110, 15]],
		lbl_h1: [[8, 118, 180, 14], null], lbl_h2: [[8, 132, 182, 14], null], lbl_xy2: [null, [8, 4, 140, 14]], xy2: [null, [8, 20, 278, 140]],
		panA: [[2, 2, 190, 165], null], panC: [[196, 2, 214, 165], null], panL: [[414, 2, 104, 165], null], panO: [[522, 2, 140, 165], null],
		panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
		lbl_a: [[8, 4, 70, 16], null], lbl_c: [[202, 4, 60, 16], null], lbl_l: [[420, 4, 60, 16], null], lbl_o: [[528, 4, 50, 16], null],
		lbl_xy: [null, [8, 4, 140, 14]], lbl_p: [null, [302, 4, 120, 14]],
		Mode: [[8, 23, 178, 32], [456, 94, 88, 45]],
		Algo: [d(8, 62), null], Timbre: [d(56, 62), null], algoname: [[104, 76, 84, 18], null],
		Source: [[202, 22, 202, 16], [302, 22, 150, 16]],
		rtype: [[202, 44, 202, 18], null], rchan: [[202, 66, 202, 18], null],
		Freq: [d(202, 96), d(458, 42)], Fine: [d(250, 96), d(502, 42)], Swap: [[302, 112, 50, 16], null],
		Carrier: [[436, 44, 60, 48], null], Modulator: [[436, 104, 60, 48], null],
		Mix: [d(528, 44), null], Level: [d(580, 44), null],
		xy: [null, [8, 20, 278, 140]], mix: [null, [302, 42, 150, 118]], snapui: [null, [550, 42, 106, 100]],
		UI: [[737, 4, 42, 15], [737, 4, 42, 15]],
		Launchpad: [[528, 146, 128, 16], [458, 146, 198, 16]]
	},
	LABELS: [['lbl_a', 'Algorithm', AMBER], ['lbl_c', 'Carrier', PURPLE], ['lbl_l', 'Levels', TEAL], ['lbl_o', 'Output', GREY_TXT],
		['lbl_xy', 'Algo × Timbre', AMBER], ['lbl_p', 'Performance', GREY_TXT]],
	LABELS2: [['lbl_m', 'Doppler', AMBER], ['lbl_xy2', 'Position X × Y', AMBER], ['lbl_sp', 'Space', GREY_TXT], ['lbl_h1', '', GREY_TXT], ['lbl_h2', '', GREY_TXT]],
	afterLabels(P) { ['lbl_h1', 'lbl_h2'].forEach((n, i) => P.link(this._say, 1 + i, P.boxes.find(b => b.box.varname === n).box.id, 0)); },
	lp: {
		top: [{ type: 'set', key: 'Source', val: 0, color: 'purple' }, { type: 'set', key: 'Source', val: 1, color: 'purple' },
			{ type: 'set', key: 'Source', val: 2, color: 'purple' }, { type: 'set', key: 'Source', val: 3, color: 'purple' },
			{ type: 'cycle', key: 'Mode', n: 5, colors: ['darkRed', 'red', 'amber', 'green', 'blue'] }, { type: 'toggle', key: 'Swap', color: 'teal' },
			{ type: 'set', key: 'Algo', val: 0.3, color: 'blue' }, { type: 'set', key: 'Algo', val: 0.76, color: 'blue' }],
		fader: { key: 'Mix', min: 0, max: 1 },
		xy: { x: { key: 'Algo', min: 0, max: 1 }, y: { key: 'Timbre', min: 0, max: 1 } },
		scene: {},
		cur: { Source: 0, Mode: 0, Swap: 0, Mix: 1, Algo: 0.25, Timbre: 0.5 }
	},
	scripts: { xy: { x: 0.25, y: 0.5, lx: 'Algo', ly: 'Timbre', color: AMBER_UI, grid: true },
		xy2: { x: 0.25, y: 0.5, lx: 'X', ly: 'Y', color: AMBER_UI, grid: true },
		mix: { names: ['Carrier', 'Modulator', 'Mix', 'Level'], labels: ['Car', 'Mod', 'Mix', 'Lvl'], init: [0.667, 0.667, 1, 0.8], color: AMBER_UI },
		extra: ['dopview', 'modesay'] },
	engine(P, dial, ctl, pin, po) {
		// sidechain (inputs 3-4) as mono; Swap exchanges the roles of track and sidechain
		const ss = P.obj('+~', 20, 100), sh = P.obj('*~ 0.5', 20, 125);
		P.link(pin, 2, ss, 0); P.link(pin, 3, ss, 1); P.link(ss, 0, sh, 0);
		const sw = sigOf(P, ctl.Swap, 140, 100), si = P.obj('!-~ 1.', 140, 175);
		P.link(sw, 0, si, 0);
		// the wrapper ignores @attributes in the box and leaves the vocoder limiter gain at 0 (silent vocoder)
		const lb = P.obj('loadbang', 1240, 80), pg = P.msg('pre_gain 1, level1 0.85, level2 0.85', 1240, 110);
		P.link(lb, 0, pg, 0);
		const msgs = [pg];
		[['Algo', 'algo', '* 8.'], ['Timbre', 'timbre']].forEach(([n, m, post], i) => {
			let s = dial[n];
			if (post) { const p = P.obj(post, 300 + i * 110, 80); P.link(s, 0, p, 0); s = p; }
			const p = P.obj('prepend ' + m, 300 + i * 110, 110); P.link(s, 0, p, 0); msgs.push(p);
		});
		const fq = freqOf(P, dial, 760, 110), pf = P.obj('prepend freq', 760, 140); P.link(fq, 0, pf, 0); msgs.push(pf);
		const po2 = P.obj('prepend osc_shape', 960, 110); P.link(ctl.Source, 0, po2, 0); msgs.push(po2);
		P.hi = true;
		const shift = P.obj('expr $i1==1', 1100, 80); P.link(ctl.Mode, 0, shift, 0);   // Warps has only X-Mod and Shift
		P.hi = false;
		const pe = P.obj('prepend easteregg', 1100, 110); P.link(shift, 0, pe, 0); msgs.push(pe);
		// Warps' level pots are a steep drive curve that multiplies both inputs (vocoder: 0.7 -> -54 dB,
		// 0.9 -> limiter). X-Mod: pots fixed at 0.85, Carrier/Modulator are linear dB gains before the object.
		// Shift (easter egg): the pots are feedback and dry/wet, so there the dials drive them (gains at 0 dB).
		const gs = [['Carrier', 'level1'], ['Modulator', 'level2']].map(([n, m], i) => {
			const x = 1300 + i * 200, pk = P.obj('pak 0. 0', x, 140);
			P.link(dial[n], 0, pk, 0); P.link(shift, 0, pk, 1);
			const lv = P.obj('expr $f2*($f1+24.)/36. + (1-$f2)*0.85', x, 170), pl = P.obj('prepend ' + m, x, 200);
			P.link(pk, 0, lv, 0); P.link(lv, 0, pl, 0); msgs.push(pl);
			return sigOf(P, pk, x + 100, 230, 'expr (1-$f2)*pow(10.\,$f1/20.) + $f2');
		});
		const gc = gs[0], gm = gs[1];
		// v2: Noise before Warps, the other three modes after it
		const code = n => fs.readFileSync(path.join(ROOT, 'cex_audio_CrossMod', 'other', n + '.genexpr'), 'utf8');
		P.hi = true;
		const sib = genBox(P, code('sibil'), 2, 2, 820, 290), md = genBox(P, code('modes'), 7, 4, 20, 400);
		const send = (src, name, x, y, ...to) => { const p = P.obj('prepend ' + name, x, y); P.link(src, 0, p, 0); to.forEach(t => P.link(p, 0, t, 0)); };
		send(ctl.Mode, 'mode', 1700, 300, sib);
		// 30 ms later: when X-Mod or Shift come back, Warps is already running (then the modes fade out and in, 8 ms each)
		const late = P.obj('pipe 30', 1700, 245); P.link(ctl.Mode, 0, late, 0); send(late, 'mode', 1700, 270, md);
		send(dial.Algo, 'p1', 1780, 300, md); send(dial.Algo, 'algo', 1860, 300, sib);
		send(dial.Timbre, 'p2', 1940, 300, md); send(ctl.Source, 'src', 2020, 300, md); send(fq, 'freq', 2100, 300, md); send(dial.Rate, 'rate', 1700, 330, md);
		send(dial.Radius, 'radius', 1780, 330, md); send(ctl.Space, 'space', 1860, 330, md); send(dial.Noise, 'amt', 1940, 330, sib);
		P.link(gc, 0, md, 6);
		this._md = md;
		P.hi = false;
		const warps = [];
		[0, 1].forEach(c => {
			const x = 20 + c * 400;
			const w = P.obj('vb.mi.wrps~', x, 330);
			warps.push(w);
			P.get(w).patching_rect[2] = 200;
			const ct = P.obj('*~', x, 250), cs = P.obj('*~', x + 50, 250), mt = P.obj('*~', x + 100, 250), ms = P.obj('*~', x + 150, 250);
			P.link(pin, c, ct, 0); P.link(sw, 0, ct, 1); P.link(sh, 0, cs, 0); P.link(si, 0, cs, 1);
			P.link(pin, c, mt, 0); P.link(si, 0, mt, 1); P.link(sh, 0, ms, 0); P.link(sw, 0, ms, 1);
			const cg = P.obj('*~', x, 290), mg = P.obj('*~', x + 100, 290);
			P.link(ct, 0, cg, 0); P.link(cs, 0, cg, 0); P.link(gc, 0, cg, 1); P.link(mt, 0, mg, 0); P.link(ms, 0, mg, 0); P.link(gm, 0, mg, 1);
			P.link(cg, 0, w, 0); P.link(mg, 0, w, 1);
			msgs.forEach(m => P.link(m, 0, w, 0));
			P.link(mg, 0, sib, c); P.link(sib, c, w, 0); P.link(w, 0, md, c); P.link(cg, 0, md, 2 + c); P.link(mg, 0, md, 4 + c);
		});
		// Warps and its noise are used only by X-Mod and Shift
		const isW = P.obj('expr $i1<2', 900, 200); P.link(ctl.Mode, 0, isW, 0);
		restEngine(P, [...warps, sib], 'warps', isW, 900, 330);
		// the mixer takes one object per channel
		P.hi = true;
		const o = [0, 1].map(c => { const s = P.obj('*~ 1.', 20 + c * 100, 440); P.link(md, c, s, 0); return s; });
		P.hi = false;
		return o;
	},
	extras(P, dial, ctl, place) {
		// name of the algorithm zone under the Algo dial
		const ex = P.obj('expr ($f1>0.98) + ($f1>0.7)*6 + ($f1<=0.7)*min(int($f1*8.)\\,5)', 1500, 300),
			zl = P.obj('zl.lookup Xfade Fold Diode Ring XOR Comp Vocoder Freeze', 1500, 330), ps = P.obj('prepend zone', 1500, 360);
		const nm = P.comment('Fold', 1500, 390, 84, { textcolor: THEME.value, fontsize: 12 });
		place(P.namebox(nm, 'algoname'), 'algoname');
		P.link(dial.Algo, 0, ex, 0); P.link(ex, 0, zl, 0); P.link(zl, 0, ps, 0);
		// v2: names that follow the mode, display of the Doppler
		P.hi = true;
		const say = P.obj('v8 cm_modesay.js', 1500, 420), m1 = P.obj('prepend mode', 1500, 450), m2 = P.obj('prepend algo', 1600, 450);
		this._say = say;
		P.link(ps, 0, say, 0); P.link(ctl.Mode, 0, m1, 0); P.link(m1, 0, say, 0); P.link(dial.Algo, 0, m2, 0); P.link(m2, 0, say, 0);
		P.link(say, 0, nm, 0); P.link(say, 3, dial.Algo, 0); P.link(say, 4, dial.Timbre, 0);
		[dial.Rate, dial.Radius, ctl.Space].forEach(t => P.link(say, 5, t, 0)); P.link(say, 6, dial.Noise, 0);
		const dv = P.v8ui('cm_dopview.js', 1, 1500, 500, 110, 58); place(P.namebox(dv, 'dopview'), 'dopview');
		const on = P.obj('expr $i1==2', 1500, 570);
		P.link(ctl.Mode, 0, on, 0);
		[[on, 'on'], [dial.Algo, 'cx'], [dial.Timbre, 'cy'], [dial.Radius, 'rad']].forEach(([s, n], i) => { const p = P.obj('prepend ' + n, 1580 + i * 80, 570); P.link(s, 0, p, 0); P.link(p, 0, dv, 0); });
		['px', 'py'].forEach((n, i) => { const s = P.obj('snapshot~ 40', 1700 + i * 100, 500), p = P.obj('prepend ' + n, 1700 + i * 100, 530); P.link(this._md, 2 + i, s, 0); P.link(s, 0, p, 0); P.link(p, 0, dv, 0); });
		const dr = P.obj('route x y', 1500, 600); P.link(dv, 0, dr, 0); P.link(dr, 0, dial.Algo, 0); P.link(dr, 1, dial.Timbre, 0);
		const xb = P.v8ui('cm_xy2.js', 1, 1500, 900, 278, 140); place(P.namebox(xb, 'xy2'), 'xy2');
		const br = P.obj('route x y', 1500, 1060), bx = P.obj('prepend setx', 1800, 930), by = P.obj('prepend sety', 1900, 930);
		P.link(xb, 0, br, 0); P.link(br, 0, dial.Algo, 0); P.link(br, 1, dial.Timbre, 0); P.link(dial.Algo, 0, bx, 0); P.link(dial.Timbre, 0, by, 0); P.link(bx, 0, xb, 0); P.link(by, 0, xb, 0);
		P.hi = false;
		// sidechain source: Live routing of the second audio input (channels 3-4)
		const td = P.obj('live.thisdevice', 1700, 200), pt = P.msg('port audio_inputs 1', 1700, 230), lr = P.obj('live.routing', 1700, 270);
		P.link(td, 0, pt, 0); P.link(pt, 0, lr, 0);
		[['rtype', 2, 0, 'type $1'], ['rchan', 3, 1, 'channel $1']].forEach(([k, avail, cur, m], i) => {
			const x = 1700 + i * 260;
			const tl = P.obj('t l clear', x, 310), it = P.obj('iter', x, 340), ap = P.obj('prepend append', x, 370), sy = P.obj('prepend setsymbol', x + 120, 340);
			const mn = P.menu(x, 410, 202); place(P.namebox(mn, k), k);
			const mm = P.msg(m, x, 440);
			P.link(lr, avail, tl, 0); P.link(tl, 1, mn, 0); P.link(tl, 0, it, 0); P.link(it, 0, ap, 0); P.link(ap, 0, mn, 0);
			P.link(lr, cur, sy, 0); P.link(sy, 0, mn, 0);
			P.link(mn, 0, mm, 0); P.link(mm, 0, lr, 0);
		});
		const xy = P.v8ui('cm_xy.js', 1, 1500, 660, 278, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Algo, 0); P.link(xr, 1, dial.Timbre, 0);
		const sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Algo, 0, sx, 0); P.link(dial.Timbre, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
	}
};

// =====================================================================================
// cex_audio_Spectral (phase vocoder of Clouds)
// =====================================================================================
const SPECTRAL = {
	name: 'cex_audio_Spectral', p: 'sp', dir: 'cex_audio_Spectral', W: 800,
	DIALS: [
		['Position', 'Position', 0, 1, 0, { color: PURPLE }],
		['Warp', 'Warp', 0, 1, 0.5, { color: PURPLE }],
		['Pitch', 'Pitch', -24, 24, 0, { unit: 7, color: PURPLE }],
		['Refresh', 'Refresh', 0, 1, 0.5, { color: PURPLE }],
		['Quant', 'Quant', 0, 1, 0.5, { color: PURPLE }],
		['Input', 'Input', -18, 18, 0, { unit: 4, color: PURPLE }],
		['Speed', 'Speed', -2, 2, 1, { color: TEAL }],
		['Scan', 'Scan', 0, 1, 1, { color: TEAL }],
		['Mix', 'Dry/Wet', 0, 1, 1, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }]
	],
	TABS: [['Freeze Mode', ['Latch', 'Mom'], 0], ['Glitch Mode', ['Latch', 'Mom'], 1], ['Scrub Mode', ['Latch', 'Mom'], 0]],
	TOGGLES: [['Freeze', 'Freeze', 'Freeze', 0, RED], ['Glitch', 'Glitch', 'Glitch', 0, AMBER], ['Scrub', 'Scrub', 'Scrub', 0, TEAL]],
	EXTRA_KEYS: ['Freeze', 'Glitch', 'Scrub'],          // routed and shown, but not stored in the snapshots
	NOSNAP: ['Scrub Mode', 'Speed', 'Scan'],          // v2 controls out of the snapshots: those saved with v1 still load
	BANKS: [
		['Spectral', ['Position', 'Warp', 'Pitch', 'Refresh', 'Quant', 'Input', 'Mix', 'Level']],
		['Freeze', ['Freeze', 'Glitch', 'Freeze Mode', 'Glitch Mode']],
		['Scrub', ['Scrub', 'Scrub Mode', 'Speed', 'Scan']]
	],
	FADERS: [['Mix', 0, 1], ['Pitch', -24, 24], ['Position', 0, 1], ['Refresh', 0, 1]],
	R: {
		panBG: [[0, 0, 800, 169], [0, 0, 800, 169]],
		panS: [[2, 2, 300, 165], null], panF: [[306, 2, 150, 165], null], panC: [[460, 2, 170, 165], null], panO: [[634, 2, 164, 165], null],
		panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 502, 165]],
		lbl_s: [[8, 4, 70, 16], null], lbl_f: [[312, 4, 110, 16], null], lbl_c: [[466, 4, 60, 16], null], lbl_o: [[640, 4, 50, 16], null],
		lbl_xy: [null, [8, 4, 120, 14]], lbl_p: [null, [302, 4, 120, 14]],
		Position: [d(8, 22), null], Warp: [d(56, 22), null], Pitch: [d(104, 22), null], Refresh: [d(152, 22), null],
		Quant: [d(200, 22), null], Input: [d(248, 22), null],
		spectrum: [[10, 76, 286, 84], null],
		Freeze: [[312, 24, 68, 70], [458, 22, 86, 58]], Glitch: [[384, 24, 66, 70], [458, 84, 86, 58]],
		'Freeze Mode': [[312, 100, 68, 16], null], 'Glitch Mode': [[384, 100, 66, 16], null],
		Scrub: [[466, 24, 60, 58], [550, 22, 86, 40]], Speed: [d(532, 22), d(550, 70)], Scan: [d(578, 22), d(594, 70)],
		scrubpos: [[466, 90, 158, 10], null], 'Scrub Mode': [[466, 106, 158, 16], null],
		Mix: [d(646, 40), null], Level: [d(694, 40), null],
		xy: [null, [8, 20, 278, 140]], mix: [null, [302, 22, 150, 138]], snapui: [null, [644, 22, 148, 96]],
		UI: [[752, 4, 42, 15], [752, 4, 42, 15]],
		Launchpad: [[640, 146, 152, 16], [458, 146, 334, 16]]
	},
	LABELS: [['lbl_s', 'Spectral', PURPLE], ['lbl_f', 'Freeze · Glitch', RED], ['lbl_c', 'Scrub', TEAL], ['lbl_o', 'Output', GREY_TXT],
		['lbl_xy', 'Warp × Quant', PURPLE], ['lbl_p', 'Performance', GREY_TXT]],
	lp: {
		top: [{ type: 'hold', key: 'Freeze', mode: 'Freeze_Mode', color: 'red' }, { type: 'toggle', key: 'Freeze_Mode', color: 'purple' },
			{ type: 'hold', key: 'Glitch', mode: 'Glitch_Mode', color: 'orange' },
			{ type: 'set', key: 'Pitch', val: -12, color: 'blue' }, { type: 'set', key: 'Pitch', val: -5, color: 'blue' },
			{ type: 'set', key: 'Pitch', val: 0, color: 'teal' }, { type: 'set', key: 'Pitch', val: 7, color: 'blue' },
			{ type: 'set', key: 'Pitch', val: 12, color: 'blue' }],
		row4: [{ type: 'hold', key: 'Scrub', mode: 'Scrub_Mode', color: 'teal' },
			{ type: 'set', key: 'Speed', val: -1, color: 'blue' }, { type: 'set', key: 'Speed', val: -0.5, color: 'blue' },
			{ type: 'set', key: 'Speed', val: 0, color: 'teal' }, { type: 'set', key: 'Speed', val: 0.25, color: 'blue' },
			{ type: 'set', key: 'Speed', val: 0.5, color: 'blue' }, { type: 'set', key: 'Speed', val: 1, color: 'blue' },
			{ type: 'set', key: 'Speed', val: 2, color: 'blue' }],
		fader: { key: 'Mix', min: 0, max: 1 },
		xy: { x: { key: 'Warp', min: 0, max: 1 }, y: { key: 'Quant', min: 0, max: 1 } },
		cur: { Freeze: 0, Freeze_Mode: 0, Glitch: 0, Glitch_Mode: 1, Scrub: 0, Scrub_Mode: 0, Speed: 1, Pitch: 0, Mix: 1, Warp: 0.5, Quant: 0.5 }
	},
	scripts: { xy: { x: 0.5, y: 0.5, lx: 'Warp', ly: 'Quant', color: [0.69, 0.66, 0.93], grid: true },
		mix: { names: ['Mix', 'Pitch', 'Position', 'Refresh'], labels: ['Mix', 'Pitch', 'Pos', 'Refr'], init: [1, 0.5, 0, 0.5], color: [0.69, 0.66, 0.93] },
		extra: ['scrubpos'] },
	engine(P, dial, ctl, pin, po) {
		// vb.mi.pvoc~: the phase vocoder of Clouds (FFT 4096) at the host sample rate; its own dry/wet stays at 1
		const v = P.obj('vb.mi.pvoc~', 20, 300);
		P.get(v).patching_rect[2] = 200;
		// ---- Scrub (v2): spectral scrubbing with phase correction (Lyon, scrubber~), gen~ inside pfft~, one per channel.
		// The pfft~ patch is written next to the device; the scrubbed sound goes into Clouds, with a 50 ms crossfade.
		writeScrubPatch();
		const xm = P.msg('$1 50', 380, 240), xf = P.obj('line~', 380, 265), nx = P.obj('!-~ 1.', 380, 290);
		P.link(ctl.Scrub, 0, xm, 0); P.link(xm, 0, xf, 0); P.link(xf, 0, nx, 0);
		const sm = [['Scrub', 'scrub', ctl], ['Speed', 'speed', dial], ['Scan', 'scan', dial]].map(([n, m, src], i) => {
			const p = P.obj('prepend ' + m, 500 + i * 110, 240); P.link(src[n], 0, p, 0); return p; });
		const pf = [0, 1].map(c => {
			const f = P.add({ maxclass: 'newobj', text: 'pfft~ sp_scrub 2048 4', numinlets: 2, numoutlets: 3, outlettype: ['signal', 'signal', 'signal'],
				patching_rect: [20 + c * 180, 200, 150, 22] });
			P.link(pin, c, f, 0); sm.forEach(p => P.link(p, 0, f, 1));
			const a = P.obj('*~', 20 + c * 180, 240), b = P.obj('*~', 80 + c * 180, 240), s = P.obj('+~', 20 + c * 180, 270);
			P.link(pin, c, a, 0); P.link(nx, 0, a, 1); P.link(f, 0, b, 0); P.link(xf, 0, b, 1); P.link(a, 0, s, 0); P.link(b, 0, s, 1);
			P.link(s, 0, v, c);
			return f;
		});
		this._pf = pf[0];
		const lb = P.obj('loadbang', 260, 100), dw = P.msg('drywet 1.', 260, 125);
		P.link(lb, 0, dw, 0); P.link(dw, 0, v, 0);
		[['Position', 'position'], ['Warp', 'warp'], ['Pitch', 'pitch'], ['Refresh', 'refresh'], ['Quant', 'quant'], ['Input', 'in_gain']]
			.forEach(([n, m], i) => { const p = P.obj('prepend ' + m, 380 + i * 110, 200); P.link(dial[n], 0, p, 0); P.link(p, 0, v, 0); });
		[['Freeze', 'freeze'], ['Glitch', 'glitch']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 1060 + i * 110, 200); P.link(ctl[n], 0, p, 0); P.link(p, 0, v, 0);
		});
		return [v, v].map((o, c) => { const b = P.obj('*~ 1.', 20 + c * 100, 360); P.link(o, c, b, 0); return b; });
	},
	extras(P, dial, ctl, place) {
		// scrub position display (layout A)
		const spv = P.v8ui('sp_scrubpos.js', 0, 1800, 400, 158, 10); place(P.namebox(spv, 'scrubpos'), 'scrubpos');
		const s1 = P.obj('snapshot~ 40', 1800, 405), s2 = P.obj('snapshot~ 40', 1900, 405), dv = P.obj('/ 1.', 1800, 430);
		const sp1 = P.obj('prepend pos', 1800, 455), so = P.obj('prepend on', 1900, 455);
		P.link(this._pf, 1, s1, 0); P.link(this._pf, 2, s2, 0); P.link(s2, 0, dv, 1); P.link(s1, 0, dv, 0); P.link(dv, 0, sp1, 0); P.link(sp1, 0, spv, 0); P.link(ctl.Scrub, 0, so, 0); P.link(so, 0, spv, 0);
		// spectrum of the wet signal (layout A)
		const sp = P.add({ maxclass: 'spectroscope~', numinlets: 2, numoutlets: 1, outlettype: [''], patching_rect: [1500, 400, 286, 84],
			logfreq: 1, interval: 50, border: 0, rounded: 0, sono: 0, bgcolor: [0.1, 0.1, 0.105, 1], fgcolor: PURPLE,
			curvecolor: PURPLE, bordercolor: [0.19, 0.19, 0.2, 1], markercolor: [0.3, 0.3, 0.32, 1], monochrome: 1 });
		place(P.namebox(sp, 'spectrum'), 'spectrum');
		const vb = P.boxes.find(b => b.box.text === 'vb.mi.pvoc~').box.id;
		P.link(vb, 0, sp, 0);
		const xy = P.v8ui('sp_xy.js', 1, 1500, 660, 278, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Warp, 0); P.link(xr, 1, dial.Quant, 0);
		const sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Warp, 0, sx, 0); P.link(dial.Quant, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
	}
};

// =====================================================================================
// cex_audio_GrainDelay: Beads (granular mode) ported to gen~ (cex_audio_GrainDelay/other/graindelay.genexpr)
// =====================================================================================
// Ratio lists are in cycles per beat; on screen they show as note values (1 = 1/4, 3 = 1/8T, 4/3 = 1/8D...).
// Only the labels change: the index (and so the saved value) of every entry stays the same.
function musRatio(r) {
	const [a, b] = r.split('/'); const v = b ? +a / +b : +a, p = 1 / v; // period in beats
	const N = { 4: '1/1', 2: '1/2', 1: '1/4', 0.5: '1/8', 0.25: '1/16', 0.125: '1/32', 0.0625: '1/64' };
	if (p >= 8 && Math.abs(p / 4 - Math.round(p / 4)) < 1e-6) return Math.round(p / 4) + ' Bars';
	for (const [m, suf] of [[1, ''], [2 / 3, 'T'], [1.5, 'D']]) { const k = +(p / m).toFixed(6); if (N[k]) return N[k] + suf; }
	return '\u00d7' + r;
}
const mus = list => list.map(musRatio);
const GD_RATIOS = ['1/4', '1/2', '1', '2', '3', '4', '6', '8', '12', '16'];
const GRAINDELAY = {
	name: 'cex_audio_GrainDelay', p: 'gd', dir: 'cex_audio_GrainDelay', kind: 'own', W: 862,
	MODE: 'Mode', FACES: { lbl_g: 0, lbl_gd: 1 },          // v3: title and dial names follow Grain / Delay
	DIALS: [
		['Time', 'Time', 0, 1, 0.3, { color: AMBER }],
		['Size', 'Size', 0, 1, 0.55, { color: AMBER }],
		['Shape', 'Shape', 0, 1, 0.5, { color: AMBER }],
		['Pitch', 'Pitch', -24, 24, 0, { unit: 7, color: AMBER }],
		['Gliss', 'Gliss', -24, 24, 0, { unit: 7, color: AMBER }],
		['T Rnd', 'T Rnd', 0, 1, 0, { color: TEAL }],
		['S Rnd', 'S Rnd', 0, 1, 0, { color: TEAL }],
		['Sh Rnd', 'Sh Rnd', 0, 1, 0, { color: TEAL }],
		['P Rnd', 'P Rnd', 0, 1, 0, { color: TEAL }],
		['Density', 'Density', 0, 1, 0.3, { color: AMBER }],
		['Ratio', 'Ratio', 0, 0, 3, { enum: mus(GD_RATIOS) }],
		['Feedback', 'Feedback', 0, 1, 0, {}],
		['Mix', 'Dry/Wet', 0, 1, 0.5, {}],
		['Reverb', 'Reverb', 0, 1, 0, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }],
		['Filter', 'Filter', 0, 1, 0, { color: PURPLE }],          // v4: a band-pass for every grain
		['F Freq', 'Freq', 60, 12000, 1000, { unit: 3, exp: 3, color: PURPLE }],
		['F Rnd', 'F Rnd', 0, 1, 0.5, { color: TEAL }]
	],
	TABS: [['Media', ['Dirty tape', 'Clean tape', 'Vintage', 'Digital'], 3, 4], ['Mode', ['Grain', 'Delay'], 0, 1]],
	TOGGLES: [['Freeze', 'Freeze', 'Freeze', 0, RED], ['Latch', 'Latch', 'Latch', 1, AMBER], ['Sync', 'Sync', 'Sync', 0, TEAL],
		['Seed', 'Seed', 'Seed', 0, AMBER], ['Reverse', 'Reverse', 'Reverse', 0, TEAL], ['Normalize', 'Normalize', 'Normalize', 0, TEAL],
		['Fade', 'Fade', 'Fade', 0, TEAL], ['Shuffle', 'Shuffle', 'Shuffle', 0, TEAL], ['Undo', 'Undo', 'Undo', 0, RED]],
	EXTRA_KEYS: ['Freeze', 'Seed', 'Reverse', 'Normalize', 'Fade', 'Shuffle', 'Undo'],
	NOSNAP: ['Mode', 'Gliss', 'Filter', 'F Freq', 'F Rnd'],          // v2 and v4 controls kept out of the snapshots, so the snapshots saved with v1 still load
	BANKS: [
		['Grains', ['Time', 'Size', 'Shape', 'Pitch', 'Density', 'Feedback', 'Mix', 'Reverb']],
		['Random', ['T Rnd', 'S Rnd', 'Sh Rnd', 'P Rnd', 'Media', 'Freeze', 'Seed', 'Level']],
		['Delay · Buffer', ['Mode', 'Gliss', 'Ratio', 'Sync', 'Latch', 'Media', 'Feedback', 'Level']],
		['Grain filter', ['Filter', 'F Freq', 'F Rnd', 'Density', 'Size', 'Pitch', 'P Rnd', 'Mix']]
	],
	FADERS: [['Density', 0, 1], ['Pitch', -24, 24], ['Gliss', -24, 24], ['Feedback', 0, 1], ['Mix', 0, 1], ['Reverb', 0, 1]],
	R: {
		panBG: [[0, 0, 862, 169], [0, 0, 862, 169]],
		panF: [[806, 2, 54, 165], [806, 2, 54, 165]], lbl_f: [[808, 4, 52, 16], [808, 4, 52, 16]],
		Filter: [d(809, 20), d(809, 20)], 'F Freq': [d(809, 68), d(809, 68)], 'F Rnd': [d(809, 116), d(809, 116)],
		panG: [[2, 2, 266, 165], null], panS: [[272, 2, 134, 165], null], panM: [[410, 2, 92, 165], null], panB: [[506, 2, 84, 165], null],
		panO: [[594, 2, 208, 165], null],
		panXY: [null, [2, 2, 200, 165]], panP: [null, [206, 2, 596, 165]],
		lbl_g: [[8, 4, 120, 16], null], lbl_s: [[278, 4, 60, 16], null], lbl_m: [[416, 4, 60, 16], null], lbl_b: [[512, 4, 60, 16], null],
		lbl_o: [[600, 4, 60, 16], null], lbl_hint: [[600, 100, 198, 16], null], lbl_hint2: [[600, 116, 198, 16], null],
		lbl_gd: [[8, 4, 120, 16], null],
		lbl_xy: [null, [8, 4, 120, 14]], lbl_p: [null, [212, 4, 120, 14]],
		Time: [d(8, 24), null], Size: [d(60, 24), null], Shape: [d(112, 24), null], Pitch: [d(164, 24), null], Gliss: [d(216, 24), null],
		'T Rnd': [d(8, 96), null], 'S Rnd': [d(60, 96), null], 'Sh Rnd': [d(112, 96), null], 'P Rnd': [d(164, 96), null],
		Mode: [[164, 4, 98, 15], [690, 22, 106, 34]],
		Density: [d(280, 24), null], Ratio: [d(342, 24), null],
		SeedBtn: [[278, 82, 60, 34], [470, 22, 104, 34]], Freeze: [[342, 82, 58, 34], [580, 22, 104, 34]],
		Latch: [[278, 124, 60, 18], null], Sync: [[342, 124, 58, 18], null], Seed: [null, null],
		Media: [[416, 24, 80, 132], null],
		Reverse: [[512, 24, 72, 22], null], Normalize: [[512, 50, 72, 22], null], Fade: [[512, 76, 72, 22], null],
		Shuffle: [[512, 102, 72, 22], null], Undo: [[512, 128, 72, 22], null],
		Feedback: [d(602, 30), null], Mix: [d(652, 30), null], Reverb: [d(702, 30), null], Level: [d(752, 30), null],
		xy: [null, [8, 20, 188, 140]], mix: [null, [212, 22, 250, 138]], snapui: [null, [470, 62, 326, 78]],
		UI: [[756, 4, 42, 15], [756, 4, 42, 15]],
		Launchpad: [[602, 146, 194, 16], [470, 146, 326, 16]]
	},
	LABELS: [['lbl_g', 'Grains · Beads', AMBER], ['lbl_s', 'Seed', AMBER], ['lbl_m', 'Media', GREY_TXT], ['lbl_b', 'Buffer', GREY_TXT], ['lbl_o', 'Output', GREY_TXT],
		['lbl_hint', 'Delay: Taps = ×1–16, Env = shape of', GREY_TXT], ['lbl_hint2', 'the repeats, Time = longest at 0.5', GREY_TXT],
		['lbl_xy', 'Time × Size', AMBER], ['lbl_p', 'Performance', GREY_TXT], ['lbl_f', 'Grain BP', PURPLE]],
	LABELS2: [['lbl_gd', 'Delay · Beads', AMBER]],
	lp: {
		top: [{ type: 'hold', key: 'Seed', mode: '_mom', color: 'orange' }, { type: 'toggle', key: 'Freeze', color: 'red' },
			{ type: 'toggle', key: 'Latch', color: 'orange' }, { type: 'toggle', key: 'Sync', color: 'teal' },
			{ type: 'set', key: 'Media', val: 0, color: 'purple' }, { type: 'set', key: 'Media', val: 1, color: 'purple' },
			{ type: 'set', key: 'Media', val: 2, color: 'blue' }, { type: 'set', key: 'Media', val: 3, color: 'blue' }],
		row4: [{ type: 'toggle', key: 'Mode', color: 'blue' }, { type: 'press', key: 'Reverse', color: 'teal' },
			{ type: 'press', key: 'Normalize', color: 'teal' }, { type: 'press', key: 'Fade', color: 'teal' },
			{ type: 'press', key: 'Shuffle', color: 'teal' }, { type: 'press', key: 'Undo', color: 'red' }],
		fader: { key: 'Density', min: 0, max: 1 },
		xy: { x: { key: 'Time', min: 0, max: 1 }, y: { key: 'Size', min: 0, max: 1 } },
		cur: { Seed: 0, _mom: 1, Freeze: 0, Latch: 1, Sync: 0, Media: 3, Mode: 0, Density: 0.3, Time: 0.3, Size: 0.55 }
	},
	scripts: { xy: { x: 0.3, y: 0.55, lx: 'Time', ly: 'Size', color: AMBER_UI, grid: true },
		mix: { names: ['Density', 'Pitch', 'Gliss', 'Feedback', 'Mix', 'Reverb'], labels: ['Dens', 'Pitch', 'Gliss', 'Fdbk', 'Mix', 'Verb'],
			init: [0.3, 0.5, 0.5, 0, 0.5, 0], color: AMBER_UI },
		extra: ['bufops'] },
	engine(P, dial, ctl, pin, po) {
		const code = fs.readFileSync(path.join(ROOT, 'cex_audio_GrainDelay', 'other', 'graindelay.genexpr'), 'utf8');
		const g = genBox(P, code, 3, 4, 20, 400);
		this._g = g;
		// the 4 s ring buffer: a buffer~ of the device (8.2 s at the sample rate it is created with), bound by name
		P.add({ maxclass: 'newobj', text: 'buffer~ ---gd 8200 2', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'], patching_rect: [20, 160, 160, 22] });
		const lb = P.obj('live.thisdevice', 20, 100), bk = P.msg('buf ---gd', 20, 130); P.link(lb, 0, bk, 0); P.link(bk, 0, g, 0);
		this._bk = bk;
		P.link(pin, 0, g, 0); P.link(pin, 1, g, 1);
		const ph = P.obj('phasor~ 4n @lock 1', 400, 340); P.link(ph, 0, g, 2);
		const send = (src, name, x, y, post) => {
			let s = src;
			if (post) { const p = P.obj(post, x, y - 30); P.link(src, 0, p, 0); s = p; }
			const p = P.obj('prepend ' + name, x, y); P.link(s, 0, p, 0); P.link(p, 0, g, 0);
		};
		[['Time', 'time'], ['Size', 'size'], ['Shape', 'shape'], ['Pitch', 'pitch'], ['T Rnd', 'trnd'], ['S Rnd', 'srnd'], ['Sh Rnd', 'shrnd'],
			['P Rnd', 'prnd'], ['Density', 'density'], ['Ratio', 'ratioi'], ['Feedback', 'feedback'], ['Mix', 'drywet'], ['Reverb', 'reverb'], ['Gliss', 'gliss'], ['Filter', 'gfl'], ['F Freq', 'ffr'], ['F Rnd', 'frn']]
			.forEach(([n, m], i) => send(dial[n], m, 20 + (i % 7) * 110, 250 + Math.floor(i / 7) * 60));
		send(dial.Level, 'level', 800, 250, 'dbtoa');
		[['Freeze', 'freeze'], ['Latch', 'latch'], ['Sync', 'sync'], ['Seed', 'seed']].forEach(([n, m], i) => send(ctl[n], m, 920 + i * 100, 250));
		send(ctl.Media, 'media', 1320, 250);
		send(ctl.Mode, 'mode', 1420, 250);
		// v3: names of the dials in Delay mode
		P.hi = true;
		const sm = P.obj('sel 0 1', 1420, 60); P.link(ctl.Mode, 0, sm, 0);
		[['Time', 'Taps'], ['Size', 'Tone'], ['Shape', 'Env'], ['Density', 'Time']].forEach(([n, dl], j) => [n, dl].forEach((t, k) => {
			const m = P.msg('_parameter_shortname ' + t, 1420 + k * 200, 90 + j * 25); P.link(sm, k, m, 0); P.link(m, 0, dial[n], 0);
		}));
		[1, 0].forEach((v, k) => {          // these three act only on the grains
			const m = P.msg('active ' + v, 1820 + k * 80, 90); P.link(sm, k, m, 0); ['Gliss', 'S Rnd', 'P Rnd', 'Filter', 'F Freq', 'F Rnd'].forEach(n => P.link(m, 0, dial[n], 0));
		});
		P.hi = false;
		P.link(g, 0, po, 0); P.link(g, 1, po, 1);
		return [];
	},
	extras(P, dial, ctl, place) {
		// on-screen Seed: a short tap of the (hidden) Seed parameter -> one grain, or a manual tap at the centre of Density
		const b = P.btn('Seed', 1500, 300, 60, 34); place(P.namebox(b, 'SeedBtn'), 'SeedBtn');
		P.get(b).oncolor = AMBER;
		const t = P.obj('t b b', 1500, 350), on = P.msg('1', 1600, 380), dl = P.obj('delay 60', 1500, 380), off = P.msg('0', 1500, 410);
		P.link(b, 0, t, 0); P.link(t, 1, on, 0); P.link(t, 0, dl, 0); P.link(dl, 0, off, 0);
		P.link(on, 0, ctl.Seed, 0); P.link(off, 0, ctl.Seed, 0);
		const xy = P.v8ui('gd_xy.js', 1, 1500, 660, 188, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Time, 0); P.link(xr, 1, dial.Size, 0);
		const sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Time, 0, sx, 0); P.link(dial.Size, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
		// Buffer: operations on the frozen buffer (gd_bufops.js); each button acts on the press and goes back off
		const bo = P.obj('v8 gd_bufops.js', 3000, 700), g = this._g;
		P.link(this._bk, 0, bo, 0);
		const pf = P.obj('prepend freeze', 3000, 640); P.link(ctl.Freeze, 0, pf, 0); P.link(pf, 0, bo, 0);
		P.link(bo, 0, ctl.Freeze, 0);
		const tb = P.obj('t b b', 3200, 740), s3 = P.obj('snapshot~', 3200, 780), s4 = P.obj('snapshot~', 3300, 780),
			pw = P.obj('prepend w', 3200, 810), pl = P.obj('prepend len', 3300, 810);
		P.link(bo, 1, tb, 0); P.link(tb, 1, s3, 0); P.link(tb, 0, s4, 0); P.link(g, 2, s3, 0); P.link(g, 3, s4, 0);
		P.link(s3, 0, pw, 0); P.link(s4, 0, pl, 0); P.link(pw, 0, bo, 0); P.link(pl, 0, bo, 0);
		[['Reverse', 'reverse'], ['Normalize', 'normalize'], ['Fade', 'fade'], ['Shuffle', 'shuffle'], ['Undo', 'undo']].forEach(([k, m], j) => {
			const x = 3000 + j * 120, sl = P.obj('sel 1', x, 560), t2 = P.obj('t b b', x, 590), mm = P.msg(m, x, 620),
				dl = P.obj('delay 150', x + 50, 620), z = P.msg('0', x + 50, 650);
			P.link(ctl[k], 0, sl, 0); P.link(sl, 0, t2, 0); P.link(t2, 1, mm, 0); P.link(mm, 0, bo, 0); P.link(t2, 0, dl, 0); P.link(dl, 0, z, 0); P.link(z, 0, ctl[k], 0);
		});
	}
};
const DYNAMICS = {
	name: 'cex_audio_Dynamics', p: 'dy', dir: 'cex_audio_Dynamics', kind: 'own', W: 820, pin: 'plugin~ 1 2 3 4',
	NEW: ['Character', 'Attack', 'Half'],          // v3: Half-life character of Vactrol
	// the second face of the panel: Vactrol with the Half-life character
	MODE: 'Character', modeFrom(P, ctl) {
		const pk = P.obj('pak 0 0', 760, 110), ex = P.obj('expr ($i1==1)&&($i2==1)', 760, 135);
		P.link(ctl.Function, 0, pk, 0); P.link(ctl.Character, 0, pk, 1); P.link(pk, 0, ex, 0);
		const ph = P.obj('prepend h', 900, 135); P.link(ex, 0, ph, 0); P.link(ph, 0, this._mon, 0);
		return ex;
	},
	FACES: { Shape: 0, Attack: 1, Half: 1, Mod: [d(206, 96), null], Trig: [[162, 96, 40, 34], [486, 20, 100, 24]],
		xy: 0, xy2: 1, mix: 0, mix2: 1, lbl_xy: 0, lbl_xy2: 1 },
	DIALS: [
		['Shape', 'Shape', 0, 1, 0.3, { color: AMBER }],
		['Mod', 'Mod', 0, 1, 0.5, { color: AMBER }],
		['Sense', 'Sense', -24, 24, 0, { unit: 4, color: TEAL }],
		['Ratio', 'Ratio', 0, 0, 2, { enum: mus(GD_RATIOS) }],
		['Mix', 'Dry/Wet', 0, 1, 1, {}],
		['Level', 'Level', -24, 6, 0, { unit: 4 }],
		['Shape 2', 'Shape 2', 0, 1, 0.5, { color: TEAL }],
		['Mod 2', 'Mod 2', 0, 1, 0.5, { color: TEAL }],
		['Attack', 'Attack', 0.5, 500, 2, { unit: 2, exp: 3, color: AMBER }],
		['Half', 'Half', 5, 5000, 120, { unit: 2, exp: 3, color: AMBER }]
	],
	TABS: [['Function', ['Env', 'Vactrol', 'Follow', 'Comp', 'Filter', 'Lorenz'], 0, 2], ['Source', ['Input', 'Trig', 'Sync', 'Side'], 0, 1],
		['Mode', ['Single', 'Linked', 'L/R', 'Series'], 0, 1], ['Function 2', ['Env', 'Vac', 'Fol', 'Comp', 'Filt', 'Lor'], 3, 2], ['Character', ['Streams', 'Half-life'], 0, 1]],
	TOGGLES: [['Alt', 'Alt', 'Alt', 0, AMBER], ['Trig', 'Trig', 'Trig', 0, RED], ['Alt 2', 'Alt 2', 'Alt 2', 0, TEAL]],
	EXTRA_KEYS: ['Trig'],
	NOSNAP: ['Mode', 'Function 2', 'Alt 2', 'Shape 2', 'Mod 2'],   // v2 controls out of the snapshots: those saved with v1 still load
	BANKS: [
		['Dynamics', ['Shape', 'Mod', 'Function', 'Alt', 'Sense', 'Source', 'Mix', 'Level']],
		['Trig · Half-life', ['Trig', 'Ratio', 'Source', 'Sense', 'Character', 'Attack', 'Half', 'Mod']],
		['Channel 2', ['Mode', 'Function 2', 'Alt 2', 'Shape 2', 'Mod 2', 'Source', 'Sense', 'Level']]
	],
	FADERS: [['Shape', 0, 1], ['Mod', 0, 1], ['Sense', -24, 24], ['Shape 2', 0, 1], ['Mod 2', 0, 1], ['Mix', 0, 1]],
	R: {
		panBG: [[0, 0, 820, 169], [0, 0, 820, 169]],
		panF: [[2, 2, 150, 165], null], panD: [[156, 2, 140, 165], null], panC: [[300, 2, 170, 165], null],
		panM: [[474, 2, 200, 165], null], panO: [[678, 2, 140, 165], null],
		panXY: [null, [2, 2, 200, 165]], panP: [null, [206, 2, 612, 165]],
		lbl_f: [[8, 4, 140, 16], null], lbl_src: [[8, 91, 60, 14], null], lbl_d: [[162, 4, 130, 16], null],
		lbl_c: [[306, 4, 120, 16], null], lbl_hint: [[306, 146, 160, 16], null],
		lbl_m: [[480, 4, 60, 16], null], lbl_o: [[684, 4, 60, 16], null],
		lbl_xy: [null, [8, 4, 120, 14]], lbl_xy2: [null, [8, 4, 120, 14]], lbl_p: [null, [212, 4, 120, 14]],
		Function: [[8, 20, 138, 34], [486, 48, 326, 32]],
		Alt: [[8, 57, 138, 15], [590, 20, 70, 24]], Character: [[8, 75, 138, 15], [664, 24, 148, 16]],
		Source: [[8, 105, 138, 16], null],
		rtype: [[8, 124, 138, 18], null], rchan: [[8, 144, 138, 18], null],
		Shape: [d(162, 24), null], Mod: [d(206, 24), null], Sense: [d(250, 24), null],
		Attack: [d(162, 24), null], Half: [d(206, 24), null],
		Trig: [[162, 96, 80, 34], [486, 20, 100, 24]], Ratio: [d(250, 96), null],
		Mode: [[306, 22, 158, 18], [486, 84, 326, 16]],
		'Function 2': [[306, 44, 158, 36], null],
		'Shape 2': [d(306, 88), null], 'Mod 2': [d(350, 88), null],
		'Alt 2': [[398, 104, 66, 18], null],
		mon: [[480, 22, 188, 140], null],
		Mix: [d(686, 30), null], Level: [d(744, 30), null],
		xy: [null, [8, 20, 188, 140]], mix: [null, [212, 22, 268, 138]], xy2: [null, [8, 20, 188, 140]], mix2: [null, [212, 22, 268, 138]], snapui: [null, [486, 102, 326, 44]],
		UI: [[772, 4, 42, 15], [772, 4, 42, 15]],
		Launchpad: [[684, 146, 128, 16], [486, 148, 326, 16]]
	},
	LABELS: [['lbl_f', 'Function · Streams', AMBER], ['lbl_src', 'Source', GREY_TXT], ['lbl_d', 'Dynamics · Ch 1', AMBER], ['lbl_c', 'Channel 2', TEAL], ['lbl_hint', 'Single: channel 2 off', GREY_TXT],
		['lbl_m', 'Monitor', GREY_TXT], ['lbl_o', 'Output', GREY_TXT],
		['lbl_xy', 'Shape × Mod', AMBER], ['lbl_p', 'Performance', GREY_TXT]],
	LABELS2: [['lbl_xy2', 'Attack × Half', AMBER]],
	lp: {
		top: [{ type: 'set', key: 'Function', val: 0, color: 'orange' }, { type: 'set', key: 'Function', val: 1, color: 'orange' },
			{ type: 'set', key: 'Function', val: 2, color: 'teal' }, { type: 'set', key: 'Function', val: 3, color: 'teal' },
			{ type: 'set', key: 'Function', val: 4, color: 'purple' }, { type: 'set', key: 'Function', val: 5, color: 'purple' },
			{ type: 'toggle', key: 'Alt', color: 'orange' }, { type: 'hold', key: 'Trig', mode: '_mom', color: 'red' }],
		row4: [{ type: 'set', key: 'Mode', val: 0, color: 'teal' }, { type: 'set', key: 'Mode', val: 1, color: 'teal' },
			{ type: 'set', key: 'Mode', val: 2, color: 'teal' }, { type: 'set', key: 'Mode', val: 3, color: 'teal' },
			{ type: 'toggle', key: 'Alt_2', color: 'teal' }, { type: 'set', key: 'Source', val: 3, color: 'purple' },
			{ type: 'set', key: 'Function_2', val: 0, color: 'orange' }, { type: 'set', key: 'Function_2', val: 3, color: 'teal' }],
		fader: { key: 'Shape', min: 0, max: 1 },
		xy: { x: { key: 'Shape', min: 0, max: 1 }, y: { key: 'Mod', min: 0, max: 1 } },
		scene: { 1: { key: 'Character', color: 'purple' } },
		alt: { key: 'Character', when: ['Function', 1], fader: { key: 'Half', min: 5, max: 5000, exp: true },
			xy: { x: { key: 'Attack', min: 0.5, max: 500, exp: true }, y: { key: 'Half', min: 5, max: 5000, exp: true } } },
		cur: { Character: 0, Attack: 2, Half: 120, Function: 0, Alt: 0, Trig: 0, _mom: 1, Source: 0, Shape: 0.3, Mod: 0.5, Mode: 0, Alt_2: 0, Function_2: 3 }
	},
	scripts: { xy: { x: 0.3, y: 0.5, lx: 'Shape', ly: 'Mod', color: AMBER_UI, grid: true },
		mix: { names: ['Shape', 'Mod', 'Sense', 'Shape 2', 'Mod 2', 'Mix'], labels: ['Shape', 'Mod', 'Sense', 'Shp 2', 'Mod 2', 'Mix'],
			init: [0.3, 0.5, 0.5, 0.5, 0.5, 1], color: AMBER_UI },
		xy2: { x: 0.2, y: 0.46, lx: 'Attack', ly: 'Half', color: AMBER_UI, grid: true },
		mix2: { names: ['Attack', 'Half', 'Mod', 'Sense', 'Mod_2', 'Mix'], labels: ['Attack', 'Half', 'Mod', 'Sense', 'Mod 2', 'Mix'],
			init: [0.2, 0.46, 0.5, 0.5, 0.5, 1], color: AMBER_UI },
		extra: ['dynmon'] },
	engine(P, dial, ctl, pin, po) {
		const code = fs.readFileSync(path.join(ROOT, 'cex_audio_Dynamics', 'other', 'dynamics.genexpr'), 'utf8');
		// two copies of the engine: g = channel 1 (wet only), g2 = channel 2 + final routing (mode, dry/wet, level)
		const g = genBox(P, code, 6, 5, 20, 400), g2 = genBox(P, code, 6, 5, 420, 400);
		const rl = P.msg('role 1', 420, 360), lb0 = P.obj('loadbang', 420, 330); P.link(lb0, 0, rl, 0); P.link(rl, 0, g2, 0);
		[g, g2].forEach(x => { P.link(pin, 0, x, 0); P.link(pin, 1, x, 1); });
		const ph = P.obj('phasor~ 4n @lock 1', 400, 340); P.link(ph, 0, g, 2); P.link(ph, 0, g2, 2);
		// sidechain (inputs 3-4) as mono
		const ss = P.obj('+~', 200, 330), sh = P.obj('*~ 0.5', 200, 360);
		P.link(pin, 2, ss, 0); P.link(pin, 3, ss, 1); P.link(ss, 0, sh, 0); P.link(sh, 0, g, 3); P.link(sh, 0, g2, 3);
		P.link(g, 0, g2, 4); P.link(g, 1, g2, 5);
		const send = (src, name, x, y, post, gens) => {
			let s = src;
			if (post) { const p = P.obj(post, x, y - 30); P.link(src, 0, p, 0); s = p; }
			const p = P.obj('prepend ' + name, x, y); P.link(s, 0, p, 0); (gens || [g, g2]).forEach(t => P.link(p, 0, t, 0));
		};
		[['Shape', 'shape'], ['Mod', 'modp']].forEach(([n, m], i) => send(dial[n], m, 20 + i * 110, 250, null, [g]));
		[['Sense', 'sense'], ['Ratio', 'ratioi']].forEach(([n, m], i) => send(dial[n], m, 240 + i * 110, 250));
		send(dial.Mix, 'drywet', 460, 250, null, [g2]);
		send(dial.Level, 'level', 600, 250, 'dbtoa', [g2]);
		[['Function', 'func'], ['Alt', 'alt']].forEach(([n, m], i) => send(ctl[n], m, 720 + i * 100, 250, null, [g]));
		[['Source', 'source'], ['Trig', 'trig'], ['Mode', 'mode']].forEach(([n, m], i) => send(ctl[n], m, 920 + i * 100, 250));
		// channel 2's own controls; its Shape and Mod also reach channel 1 as the Linked "globals"
		send(ctl['Function 2'], 'func', 1220, 250, null, [g2]);
		send(ctl['Alt 2'], 'alt', 1320, 250, null, [g2]);
		send(dial['Shape 2'], 'shape', 1420, 250, null, [g2]); send(dial['Shape 2'], 'sh2', 1520, 250, null, [g]);
		send(dial['Mod 2'], 'modp', 1620, 250, null, [g2]); send(dial['Mod 2'], 'md2', 1720, 250, null, [g]);
		P.hi = true;
		[[ctl.Character, 'vchar'], [dial.Attack, 'hatt'], [dial.Half, 'hhalf']].forEach(([c, m], i) => send(c, m, 1820 + i * 100, 250, null, [g]));
		P.hi = false;
		P.link(g2, 0, po, 0); P.link(g2, 1, po, 1);
		// hint under channel 2: what its knobs do in each mode
		const hz = P.obj('zl.lookup "Single: channel 2 off" "Linked: Shape 2 = decay" "L/R: ch 1 left, ch 2 right" "Series: ch 1 then ch 2"', 1820, 280),
			hs = P.obj('prepend set', 1820, 310);
		this._hint = [hz, hs];
		P.link(ctl.Mode, 0, hz, 0); P.link(hz, 0, hs, 0);
		// monitor: gain, frequency, reduction about 30 times per second
		const mon = P.v8ui('dy_dynmon.js', 0, 1500, 300, 188, 140);
		this._mon = mon;
		const sn = [2, 3, 4].map((o, i) => { const s2 = P.obj('snapshot~ 33', 20 + i * 110, 480); P.link(g, o, s2, 0); return s2; });
		const pk = P.obj('pak f f f f f f', 20, 520), pv = P.obj('prepend v', 20, 550);
		sn.forEach((s2, i) => P.link(s2, 0, pk, i)); P.link(pk, 0, pv, 0); P.link(pv, 0, mon, 0);
		// v3: the same three values of channel 2, after those of channel 1
		P.hi = true;
		const sn2 = [2, 3, 4].map((o, i) => { const s2 = P.obj('snapshot~ 33', 350 + i * 110, 480); P.link(g2, o, s2, 0); return s2; });
		sn2.forEach((s2, i) => P.link(s2, 0, pk, i + 3));
		const pmd = P.obj('prepend m', 500, 550); P.link(ctl.Mode, 0, pmd, 0); P.link(pmd, 0, mon, 0);
		P.hi = false;
		const pf = P.obj('pak 0 0', 400, 520), pff = P.obj('prepend f', 400, 550);
		P.link(ctl.Function, 0, pf, 0); P.link(ctl.Alt, 0, pf, 1); P.link(pf, 0, pff, 0); P.link(pff, 0, mon, 0);
		return [];
	},
	afterLabels(P) {
		const lb = P.boxes.find(b => b.box.varname === 'lbl_hint').box.id;
		P.link(this._hint[1], 0, lb, 0);
	},
	extras(P, dial, ctl, place) {
		place(P.namebox(this._mon, 'mon'), 'mon');
		// sidechain source: Live routing of the second audio input (channels 3-4), as in cex_audio_CrossMod
		const td = P.obj('live.thisdevice', 1700, 1200), pt = P.msg('port audio_inputs 1', 1700, 1230), lr = P.obj('live.routing', 1700, 1270);
		P.link(td, 0, pt, 0); P.link(pt, 0, lr, 0);
		[['rtype', 2, 0, 'type $1'], ['rchan', 3, 1, 'channel $1']].forEach(([k, avail, cur, m], i) => {
			const x = 1700 + i * 260;
			const tl = P.obj('t l clear', x, 1310), it = P.obj('iter', x, 1340), ap = P.obj('prepend append', x, 1370), sy = P.obj('prepend setsymbol', x + 120, 1340);
			const mn = P.menu(x, 1410, 138); place(P.namebox(mn, k), k);
			const mm = P.msg(m, x, 1440);
			P.link(lr, avail, tl, 0); P.link(tl, 1, mn, 0); P.link(tl, 0, it, 0); P.link(it, 0, ap, 0); P.link(ap, 0, mn, 0);
			P.link(lr, cur, sy, 0); P.link(sy, 0, mn, 0);
			P.link(mn, 0, mm, 0); P.link(mm, 0, lr, 0);
		});
		const xy = P.v8ui('dy_xy.js', 1, 1500, 660, 188, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 820);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Shape, 0); P.link(xr, 1, dial.Mod, 0);
		const sx = P.obj('prepend setx', 1800, 690), sy = P.obj('prepend sety', 1800, 720);
		P.link(dial.Shape, 0, sx, 0); P.link(dial.Mod, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		faders(P, this, dial, place, 2000, 400);
		// layout B with the Half-life character: pad Attack x Half and its faders
		P.hi = true;
		const xb = P.v8ui('dy_xy2.js', 1, 1500, 1460, 188, 140); place(P.namebox(xb, 'xy2'), 'xy2');
		const xq = P.obj('route x y', 1500, 1620); P.link(xb, 0, xq, 0);
		[['Attack', 0.5, 'setx'], ['Half', 5, 'sety']].forEach(([n, lo, m], i) => {          // three decades each
			const a = P.obj(`expr ${lo}*pow(1000.\\,$f1)`, 1500 + i * 200, 1650), b = P.obj(`expr log(max($f1\\,${lo})/${lo})/log(1000.)`, 1500 + i * 200, 1680),
				c = P.obj('prepend ' + m, 1500 + i * 200, 1710);
			P.link(xq, i, a, 0); P.link(a, 0, dial[n], 0); P.link(dial[n], 0, b, 0); P.link(b, 0, c, 0); P.link(c, 0, xb, 0);
		});
		faders(P, this, dial, place, 2000, 1460, [['Attack', 0.5, 500, true], ['Half', 5, 5000, true], ['Mod', 0, 1], ['Sense', -24, 24], ['Mod 2', 0, 1], ['Mix', 0, 1]], 'mix2');
		P.hi = false;
	}
};


// =====================================================================================
// cex_mod_TideMod (Tides 2 as a modulator): two versions from one config
//   MIDI effect  (cex_midi_TideMod):  notes trigger AD/AR, MIDI passes through
//   Audio effect (cex_audio_TideMod): transients of the audio trigger AD/AR, audio passes through
// The 4 outputs drive 4 Live parameters through live.modulate~ (Map buttons, persistent mapping).
// =====================================================================================
const RATIO_LABELS = ['1/16', '1/8', '1/6', '1/4', '1/3', '1/2', '2/3', '3/4', '4/5', '1', '5/4', '4/3', '3/2', '2', '3', '4', '6', '8', '16'];
const OUT_COLS = [AMBER, [0.36, 0.79, 0.65, 1], PURPLE, BLUE];
// --- shared by the modulators (cex_mod_TideMod, cex_mod_RandomMod) ---
// gate signal: held notes (MIDI) or transients (audio), plus the Trig button
function modGate(P, dial, ctl, pin, audio) {
	const tg = P.obj('sig~', 300, 200); if (ctl.Trig) P.link(ctl.Trig, 0, tg, 0);
	const sum = P.obj('+~', 300, 330), gt = P.obj('>~ 0.5', 300, 360);
	P.link(tg, 0, sum, 1); P.link(sum, 0, gt, 0);
	if (audio) {
		const aL = P.obj('abs~', 20, 100), aR = P.obj('abs~', 80, 100), sl = P.obj('slide~ 20 2200', 20, 130), cmp = P.obj('>~ 0.03', 20, 160);
		P.link(pin, 0, aL, 0); P.link(pin, 1, aR, 0); P.link(aL, 0, sl, 0); P.link(aR, 0, sl, 0); P.link(sl, 0, cmp, 0);
		const th = P.obj('dbtoa', 200, 100); P.link(dial.Thresh, 0, th, 0); P.link(th, 0, cmp, 1);
		P.link(cmp, 0, sum, 0);
	} else {
		// every note-on makes a one-sample dip in the gate, so legato notes retrigger too
		const mi = P.obj('midiin', 20, 20), mo = P.obj('midiout', 20, 60), mp = P.obj('midiparse', 120, 20), up = P.obj('unpack 0 0', 120, 50),
			bx = P.obj('borax', 120, 80), gz = P.obj('> 0', 220, 110), hs = P.obj('sig~', 220, 140), ck2 = P.obj('click~', 120, 140),
			inv = P.obj('!-~ 1.', 120, 170), g2 = P.obj('*~', 220, 170);
		P.link(mi, 0, mo, 0); P.link(mi, 0, mp, 0); P.link(mp, 0, up, 0); P.link(up, 0, bx, 0); P.link(up, 1, bx, 1);
		const tb = P.obj('t b', 120, 110);
		P.link(bx, 2, gz, 0); P.link(gz, 0, hs, 0); P.link(bx, 0, tb, 0); P.link(tb, 0, ck2, 0); P.link(ck2, 0, inv, 0);
		P.link(hs, 0, g2, 0); P.link(inv, 0, g2, 1); P.link(g2, 0, sum, 0);
	}
	return gt;
}
// 4 outputs: pre(c, x) gives the signal already in -1..1; then x Amount, x Depth
function modOuts(C, P, dial, am, pre) {
	C.OUTS = [0, 1, 2, 3].map(c => {
		const x = 20 + c * 220;
		const cl = pre(c, x), a = P.obj('*~', x, 580);   // pre: an object id, or { id, port }
		P.link(cl.id || cl, cl.port || 0, a, 0); P.link(am, 0, a, 1);
		const dp = sigOf(P, dial['Depth ' + (c + 1)], x + 100, 520, '* 0.01'), o = P.obj('*~', x, 620);
		P.link(a, 0, o, 0); P.link(dp, 0, o, 1);
		return { scaled: a, mod: o };
	});
	if (C.quant) modQuant(C, P, dial);
}
// v2: scale quantizer on the 4 modulations (quantmod.genexpr); with every Q off they pass untouched
const QSCALES = ['Live scale', 'Chromatic', 'Major', 'Minor', 'Dorian', 'Harm Minor', 'Penta Maj', 'Penta Min', 'Blues', 'Whole Tone',
	'Triad Maj', 'Triad Min', 'Fifths', 'Octaves'];
const QUANT_DIALS = [['Scale', 'Scale', 0, 0, 0, { enum: QSCALES, menu: true }], ['Soft', 'Soft', 0, 1, 0, { units: 'Soft %.2f', numbox: true }],
	['Oct', 'Octaves', 1, 5, 2, { int: true, units: '%d oct', numbox: true }]];
const QUANT_KEYS = ['Q 1', 'Q 2', 'Q 3', 'Q 4', 'Scale', 'Soft', 'Oct'];
const quantToggles = () => [1, 2, 3, 4].map(n => ['Q ' + n, 'Q ' + n, 'Q', 0, OUT_COLS[n - 1]]);
const QUANT_RECTS = { Scale: [[416, 121, 104, 15], null], Soft: [[526, 121, 64, 15], null], Oct: [[594, 121, 62, 15], null] };
[1, 2, 3, 4].forEach(n => { QUANT_RECTS['Q ' + n] = [[526, 23 + (n - 1) * 22, 24, 16], null]; });
function modQuant(C, P, dial) {
	P.hi = true;
	const g = genBox(P, fs.readFileSync(path.join(__dirname, 'quantmod.genexpr'), 'utf8'), 4, 4, 20, 660);
	C.OUTS.forEach((o, c) => { P.link(o.mod, 0, g, c); o.mod = g; o.port = c; });
	const send = (src, name, i) => { const p = P.obj('prepend ' + name, 20 + i * 110, 700); P.link(src, 0, p, 0); P.link(p, 0, g, 0); };
	[1, 2, 3, 4].forEach(n => send(C.ctl['Q ' + n], 'q' + n, n - 1));
	send(dial.Soft, 'soft', 4); send(dial.Oct, 'oct', 5);
	const qm = P.obj('v8 ' + C.p + '_quantmap.js', 700, 740), ps = P.obj('prepend scale', 700, 700);
	P.link(dial.Scale, 0, ps, 0); P.link(ps, 0, qm, 0); P.link(qm, 0, g, 0);
	C.quantmap = qm;
	P.hi = false;
}

// display, the 4 Map slots, XY pad and faders
function modExtras(C, P, dial, ctl, place, xk, yk) {
	P.hi = !!(C.NEW && C.newScope);
	if (C.R.scope) {   // 4-lane display of the outputs (cex_mod_Keyframer draws its own)
		const sc = P.v8ui(C.p + '_tidescope.js', 0, 1500, 300, 138, 88); place(P.namebox(sc, 'scope'), 'scope');
		const qm = P.obj('qmetro 33', 1500, 160), lb = P.obj('loadbang', 1500, 130), on = P.msg('1', 1500, 145);
		P.link(lb, 0, on, 0); P.link(on, 0, qm, 0);
		const tb = P.obj('t b b b b', 1500, 190), pk = P.obj('pack 0. 0. 0. 0.', 1500, 250), pv = P.obj('prepend v', 1500, 275);
		P.link(qm, 0, tb, 0);
		C.OUTS.forEach((o, c) => { const sn = P.obj('snapshot~', 1500 + c * 80, 220); P.link(o.scaled, 0, sn, 0); P.link(tb, 3 - c, sn, 0); P.link(sn, 0, pk, c); });
		P.link(pk, 0, pv, 0); P.link(pv, 0, sc, 0);
	}
	P.hi = false;
	const mp = P.obj('v8 ' + C.p + '_tidemap.js', 1700, 500);
	const td = P.obj('live.thisdevice', 1700, 440), ini = P.msg('init', 1700, 470); P.link(td, 0, ini, 0); P.link(ini, 0, mp, 0);
	if (C.quantmap) P.link(ini, 0, C.quantmap, 0);
	const RT = 'route 1 2 3 4' + (C.TRIG ? ' 5' : ''), rMap = P.obj(RT, 1700, 540), rId = P.obj(RT, 1900, 540), rNm = P.obj(RT, 2100, 540), rGet = P.obj(RT, 2300, 540);
	P.link(mp, 0, rMap, 0); P.link(mp, 1, rId, 0); P.link(mp, 2, rNm, 0); P.link(mp, 3, rGet, 0);
	C.OUTS.concat(C.TRIG || []).forEach((o, c) => {   // C.TRIG: slot 5, the trigger pulse (cex_mod_Keyframer v3)
		if (c === 4) P.hi = 3;
		const n = c + 1, x = 1700 + c * 260, y = 600, ry = 22 + c * (C.quant ? 22 : 24), mx = C.mapX || 0;
		const lm = P.obj('live.map', x, y), lmod = P.add({ maxclass: 'newobj', text: 'live.modulate~', numinlets: 2, numoutlets: 1, outlettype: [''],
			patching_rect: [x, y + 120, 100, 22], saved_object_attributes: { _persistence: 1 } });
		P.link(o.mod, o.port || 0, lmod, 0); P.link(rMap, c, lm, 0); P.link(rId, c, lmod, 1); P.link(rGet, c, lmod, 0);
		const pid = P.obj('prepend picked ' + n, x, y + 30), pmp = P.obj('prepend mapping ' + n, x + 120, y + 30), pcur = P.obj('prepend cur ' + n, x, y + 150);
		P.link(lm, 1, pid, 0); P.link(lm, 3, pmp, 0); P.link(lmod, 0, pcur, 0);
		[pid, pmp, pcur].forEach(p => P.link(p, 0, mp, 0));
		if (C.quantmap) {   // the quantizer needs to know how many semitones the mapped parameter covers
			P.hi = true; const ptg = P.obj('prepend target ' + n, x + 120, y + 150); P.hi = false;
			P.link(lmod, 0, ptg, 0); P.link(rId, c, ptg, 0); P.link(ptg, 0, C.quantmap, 0);
		}
		const b = P.btn(c === 4 ? 'T' : String(n), x, y + 200, 30, 20); C.R['map' + n] = [[416 + mx, ry, 30, 20], null]; place(P.namebox(b, 'map' + n), 'map' + n);
		P.get(b).fixedcolor = OUT_COLS[c] || RED;
		const pc = P.obj('prepend click ' + n, x, y + 230); P.link(b, 0, pc, 0); P.link(pc, 0, mp, 0);
		const nm = P.comment('Map', x, y + 260, C.quant ? 76 : 128, { textcolor: THEME.value, fontsize: 10 });
		C.R['name' + n] = [[450 + mx, ry + 2, C.quant || (c === 4 && C.kind === 'thru') ? 76 : 128, 18], null]; place(P.namebox(nm, 'name' + n), 'name' + n);
		const ps = P.obj('prepend set', x, y + 290); P.link(rNm, c, ps, 0); P.link(ps, 0, nm, 0);
		if (c === 4) { P.hi = false; return; }
		C.R['Depth ' + n] = C.quant ? [[554, ry + 2, 102, 15], null] : [[582 + mx, ry + 2, 74, 15], null]; place(dial['Depth ' + n], 'Depth ' + n);
	});
	if (xk) {   // on-screen XY pad (cex_mod_Segments has none)
		const xy = P.v8ui(C.p + '_xy.js', 1, 1500, 900, 278, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 1500, 1060);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial[xk], 0); P.link(xr, 1, dial[yk], 0);
		const sx = P.obj('prepend setx', 1800, 930), sy = P.obj('prepend sety', 1800, 960);
		P.link(dial[xk], 0, sx, 0); P.link(dial[yk], 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
	}
	if (C.FADERS) faders(P, C, dial, place, 2000, 400);   // cex_mod_Euclid has its own
}
const MAP_DIALS = [1, 2, 3, 4].map(n => ['Depth ' + n, 'Depth ' + n, -100, 100, 50, { unit: 5, numbox: true }]);
const mapSlots = C => [1, 2, 3, 4].forEach(n => { C.R['Depth ' + n] = [[582, 22 + (n - 1) * 24 + 2, 74, 15], null]; });

function tideMod(kind) {
	const audio = kind === 'audio';
	const tag = audio ? 'Audio' : 'MIDI';
	const C = {
		name: 'cex_' + (audio ? 'audio' : 'midi') + '_TideMod', p: audio ? 'ta' : 'tm', dir: 'cex_mod_TideMod', kind: audio ? 'thru' : 'midi', type: audio ? 'aaaa' : 'mmmm',
		quant: true, NEW: QUANT_KEYS,
		DIALS: [
			['Rate', 'Rate', 0.02, 40, 1, { unit: 3, exp: 3, color: AMBER }],
			['Shape', 'Shape', 0, 1, 0.5, { color: AMBER }],
			['Slope', 'Slope', 0, 1, 0.5, { color: AMBER }],
			['Smooth', 'Smooth', 0, 1, 0.5, { color: AMBER }],
			['Shift', 'Shift', 0, 1, 0.3, { color: AMBER }],
			['Ratio', 'Ratio', 0, 0, 9, { enum: mus(RATIO_LABELS), color: PURPLE }]
		].concat(audio ? [['Thresh', 'Thresh', -60, 0, -30, { unit: 4, color: RED }]] : [], [
			['Amount', 'Amount', 0, 1, 1, { color: TEAL }]], MAP_DIALS, QUANT_DIALS),
		TABS: [['Ramp', ['AD', 'Loop', 'AR'], 1], ['Output', ['Gates', 'Ampl', 'Phase', 'Freq'], 2]],
		TOGGLES: [['Sync', 'Sync', 'Sync', 0], ['Trig', 'Trig', 'Trig', 0, RED]].concat(quantToggles()),
		EXTRA_KEYS: ['Trig'],
		BANKS: [
			['Tides', ['Rate', 'Shape', 'Slope', 'Smooth', 'Shift', 'Ramp', 'Output', 'Sync']],
			['Map', ['Depth 1', 'Depth 2', 'Depth 3', 'Depth 4', 'Amount', 'Ratio', 'Trig'].concat(audio ? ['Thresh'] : [])],
			['Quantize', QUANT_KEYS]
		],
		FADERS: [['Rate', 0.02, 40, true], ['Smooth', 0, 1], ['Shift', 0, 1], ['Amount', 0, 1]],
		R: {
			panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
			panT: [[2, 2, 250, 165], null], panS: [[256, 2, 150, 165], null], panM: [[410, 2, 252, 165], null],
			panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
			lbl_t: [[8, 4, 120, 16], null], lbl_s: [[262, 4, 60, 16], null], lbl_m: [[416, 4, 60, 16], null], lbl_out: [[8, 94, 60, 16], null],
			lbl_xy: [null, [8, 4, 140, 14]], lbl_p: [null, [302, 4, 160, 14]],
			Ramp: [[8, 22, 124, 16], [458, 84, 86, 16]], Sync: [[138, 22, 50, 16], [458, 106, 86, 16]], Trig: [[192, 22, 54, 16], [458, 22, 86, 56]],
			Rate: [d(8, 42), null], Shape: [d(56, 42), null], Slope: [d(104, 42), null], Smooth: [d(152, 42), null], Shift: [d(200, 42), null],
			Output: [[8, 112, 238, 16], null],
			scope: [[262, 22, 138, 88], null],
			Ratio: [d(262, 114), null], Amount: [d(358, 114), null],
			xy: [null, [8, 20, 278, 140]], mix: [null, [302, 22, 150, 138]], snapui: [null, [550, 42, 106, 100]],
			UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
			Launchpad: [[416, 146, 240, 16], [458, 146, 198, 16]]
		},
		LABELS: [['lbl_t', 'Tides · ' + tag, AMBER], ['lbl_s', 'Outputs', GREY_TXT], ['lbl_m', 'Map', GREY_TXT], ['lbl_out', 'Output', GREY_TXT],
			['lbl_xy', 'Shape × Slope', AMBER], ['lbl_p', 'Performance · ' + tag, GREY_TXT]],
		lp: {
			scene: [1, 2, 3, 4].reduce((o, n) => { o[n] = { key: 'Q_' + n, color: ['orange', 'teal', 'purple', 'blue'][n - 1] }; return o; }, {}),
			top: [{ type: 'set', key: 'Ramp', val: 0, color: 'purple' }, { type: 'set', key: 'Ramp', val: 1, color: 'purple' },
				{ type: 'set', key: 'Ramp', val: 2, color: 'purple' },
				{ type: 'set', key: 'Output', val: 0, color: 'blue' }, { type: 'set', key: 'Output', val: 1, color: 'blue' },
				{ type: 'set', key: 'Output', val: 2, color: 'blue' }, { type: 'set', key: 'Output', val: 3, color: 'blue' },
				{ type: 'hold', key: 'Trig', mode: '_mom', color: 'red' }],
			fader: { key: 'Rate', min: 0.02, max: 40, exp: true },
			xy: { x: { key: 'Shape', min: 0, max: 1 }, y: { key: 'Slope', min: 0, max: 1 } },
			cur: { Ramp: 1, Output: 2, Trig: 0, _mom: 1, Rate: 1, Shape: 0.5, Slope: 0.5 }
		},
		scripts: { xy: { x: 0.5, y: 0.5, lx: 'Shape', ly: 'Slope', color: AMBER_UI, grid: true },
			mix: { names: ['Rate', 'Smooth', 'Shift', 'Amount'], labels: ['Rate', 'Smth', 'Shift', 'Amt'],
				init: [Math.log(1 / 0.02) / Math.log(2000), 0.5, 0.3, 1], color: AMBER_UI },
			extra: ['tidescope', 'tidemap', 'quantmap'] },
		engine(P, dial, ctl, pin) {
			const t = P.obj('vb.mi.tds~', 20, 400);
			P.get(t).patching_rect[2] = 260;
			const msgs = [];
			[['Rate', 'freq'], ['Shape', 'shape'], ['Slope', 'slope'], ['Smooth', 'smooth'], ['Shift', 'shift'], ['Ratio', 'ratio']].forEach(([n, m], i) => {
				const p = P.obj('prepend ' + m, 300 + i * 100, 300); P.link(dial[n], 0, p, 0); msgs.push(p);
			});
			const rm = P.obj('prepend ramp_mode', 900, 300); P.link(ctl.Ramp, 0, rm, 0); msgs.push(rm);
			const om = P.obj('prepend output_mode', 1040, 300); P.link(ctl.Output, 0, om, 0); msgs.push(om);
			msgs.forEach(m => P.link(m, 0, t, 0));
			// trigger input always enabled; clock input (from Live's transport) enabled by Sync
			const lb = P.obj('loadbang', 20, 200), one = P.msg('1', 20, 230);
			P.link(lb, 0, one, 0); P.link(one, 0, t, 5);
			P.link(ctl.Sync, 0, t, 6);
			const ph = P.obj('phasor~ 4n @lock 1', 140, 200), ck = P.obj('<~ 0.5', 140, 230);
			P.link(ph, 0, ck, 0); P.link(ck, 0, t, 6);
			P.link(modGate(P, dial, ctl, pin, audio), 0, t, 5);
			// outputs to -1..1: Loop is bipolar (+-0.5), AD/AR unipolar (0..0.8)
			const kx = P.obj('expr ($i1==1)*2. + ($i1!=1)*1.25', 900, 400); P.link(ctl.Ramp, 0, kx, 0);
			const k = sigOf(P, kx, 900, 430), am = sigOf(P, dial.Amount, 1040, 430);
			modOuts(C, P, dial, am, (c, x) => {
				const m = P.obj('*~', x, 520), cl = P.obj('clip~ -1. 1.', x, 550);
				P.link(t, c, m, 0); P.link(k, 0, m, 1); P.link(m, 0, cl, 0);
				return cl;
			});
			return [];
		},
		extras(P, dial, ctl, place) { modExtras(C, P, dial, ctl, place, 'Shape', 'Slope'); }
	};
	Object.assign(C.R, QUANT_RECTS);
	if (audio) C.R.Thresh = [d(310, 114), null];
	mapSlots(C);
	return C;
}
const TIDEMOD_MIDI = tideMod('midi'), TIDEMOD_AUDIO = tideMod('audio');

// =====================================================================================
// cex_mod_RandomMod: Two Drunks (Tides 1 "parasites" firmware) as a random modulator
//   two random walks, each stepping on its own clock derived from the main one:
//   walk 1 on a randomly delayed clock, walk 2 on a divided clock that skips beats at random.
//   Outputs: 1 Walk 1, 2 Walk 2, 3 Clock 1, 4 Clock 2. Same two versions as cex_mod_TideMod.
// =====================================================================================
// with Sync, Ratio = cycles of the main clock per beat (frequency_ratios_ of the generator, both ways)
const DRUNK_RATIOS = ['1/16', '1/12', '1/8', '1/6', '1/4', '1/3', '1/2', '3/5', '2/3', '3/4', '4/5', '1',
	'5/4', '4/3', '3/2', '5/3', '2', '3', '4', '6', '8', '12', '16'];
// v3: the Flow panel (Evolve and Breath), the same in the two layouts. templates/flow.js decides, breath.genexpr fades.
const FLOW_DIALS = [['Evolve', 'Evolve', 0, 100, 0, { unit: 5, color: BLUE }], ['Time', 'Time', 2000, 60000, 12000, { unit: 2, exp: 2 }],
	['Breath', 'Breath', 0, 100, 0, { unit: 5, color: BLUE }], ['Length', 'Length', 1000, 20000, 6000, { unit: 2, exp: 2 }],
	['Fade', 'Fade', 0, 5000, 1000, { unit: 2, exp: 2 }]];
const FLOW_CTL = ['Rate', 'Interp', 'Random', 'Step', 'Width'];
const FLOW_TOGGLES = FLOW_CTL.map((n, i) => ['Ev ' + n, 'Ev ' + n, ['Rate', 'Intp', 'Rnd', 'Step', 'Wid'][i], [0, 1, 1, 1, 0][i]]);
const FLOW_KEYS = FLOW_DIALS.map(x => x[0]).concat(['Breath Mode'], FLOW_TOGGLES.map(x => x[0]));
const both = r => [r, r];
const FLOW_RECTS = { panFlow: both([668, 2, 148, 165]), lbl_flow: both([674, 4, 60, 16]), Evolve: both(d(670, 20)), Time: both(d(718, 20)), flowtime: both([764, 24, 50, 34]),
	flowbars: both([674, 87, 138, 3]), Breath: both(d(670, 93)), Length: both(d(718, 93)), Fade: both(d(766, 93)),
	'Breath Mode': both([674, 146, 72, 16]), breathe: both([752, 146, 58, 16]) };
FLOW_TOGGLES.forEach((x, i) => { FLOW_RECTS[x[0]] = both([674 + i * 27.6, 71, 26, 14]); });
function flowEngine(C, P, dial, ctl, src) {
	const fl = P.obj('v8 ' + C.p + '_flow.js', 3400, 300), lb = P.obj('loadbang', 3400, 200), on = P.msg('1', 3400, 225), mt = P.obj('metro 30', 3400, 250);
	P.link(lb, 0, on, 0); P.link(on, 0, mt, 0); P.link(mt, 0, fl, 0);
	const say = (s, name, i) => { const p = P.obj('prepend ' + name, 3500 + (i % 6) * 130, 150 + Math.floor(i / 6) * 30); P.link(s, 0, p, 0); P.link(p, 0, fl, 0); };
	['Evolve', 'Time', 'Breath', 'Length', 'Fade'].forEach((n, i) => say(dial[n], 'set ' + n, i));
	say(ctl['Breath Mode'], 'set Hold', 5); say(ctl.Sync, 'set Sync', 6);
	FLOW_CTL.forEach((n, i) => { say(ctl['Ev ' + n], 'set ' + n, 7 + i); say(src[n], 'from ' + n, 12 + i); });
	const rt = P.obj('route ' + FLOW_CTL.join(' '), 3400, 340), eff = {};
	P.link(fl, 0, rt, 0);
	FLOW_CTL.forEach((n, i) => {
		// $f1 the control, $f2 the reach of Evolve, $f3 its position in the reach: with a reach of 0 the control passes as it is
		const x = 3400 + i * 200, un = P.obj('unpack 0. 0.', x, 370), pk = P.obj('pak 0. 0. 0.', x, 400),
			ex = P.obj(i ? 'expr max(0.\\,$f1-$f2)+$f3*(min(1.\\,$f1+$f2)-max(0.\\,$f1-$f2))'
				: 'expr max(0.02\\,$f1*pow(2.\\,-3.*$f2))*pow(min(40.\\,$f1*pow(2.\\,3.*$f2))/max(0.02\\,$f1*pow(2.\\,-3.*$f2))\\,$f3)', x, 430);
		P.link(rt, i, un, 0); P.link(un, 1, pk, 2); P.link(un, 0, pk, 1); P.link(src[n], 0, pk, 0); P.link(pk, 0, ex, 0);
		eff[n] = ex;
	});
	const g = genBox(P, fs.readFileSync(path.join(ROOT, 'cex_mod_RandomMod', 'other', 'breath.genexpr'), 'utf8'), 4, 4, 20, 480);
	P.link(fl, 1, g, 0); P.link(fl, 6, ctl['Ev Rate'], 0);
	C.flowjs = fl;
	return { eff, breath: g };
}
function flowPanel(C, P, place) {
	P.hi = 3;
	const box = n => P.boxes.find(b => b.box.varname === n).box.id;
	const t = P.v8ui(C.p + '_flowview.js', 0, 3400, 500, 50, 34), b = P.v8ui(C.p + '_flowview.js', 0, 3500, 500, 138, 3);
	P.get(t).ignoreclick = P.get(b).ignoreclick = 1; place(P.namebox(t, 'flowtime'), 'flowtime'); place(P.namebox(b, 'flowbars'), 'flowbars');
	P.link(C.flowjs, 3, t, 0); P.link(C.flowjs, 2, b, 0); P.link(C.flowjs, 5, box('xy'), 0);
	// the button is lit during every breath, also those that come by themselves; it is not a parameter, so Live's undo stays clean
	const bt = P.btn('Breathe', 3400, 560, 58, 16); place(P.namebox(bt, 'breathe'), 'breathe');
	const tb = P.obj('t b', 3400, 590), m = P.msg('breathe', 3400, 620), r = P.obj('route breathing', 3600, 560), s = P.obj('sel 1 0', 3600, 590);
	P.link(bt, 0, tb, 0); P.link(tb, 0, m, 0); P.link(m, 0, C.flowjs, 0); P.link(C.flowjs, 4, r, 0); P.link(r, 0, s, 0);
	[[BLUE, THEME.onText], [THEME.ctrl, THEME.text]].forEach(([bg, tx], i) => {
		const c = P.msg(['bgcolor', 'activebgcolor'].map(k => k + ' ' + bg.join(' ')).concat(['textcolor', 'activetextcolor'].map(k => k + ' ' + tx.join(' '))).join(', '), 3600, 620 + i * 30);
		P.link(s, i, c, 0); P.link(c, 0, bt, 0);
	});
	C.flowbtn = { m, r };
	P.hi = false;
}
function flowLaunchpad(C, P, { rr, lp, other }) {   // right column, sixth button
	const r = P.obj('route Breathe', 3400, 650), tb = P.obj('t b', 3400, 680), pp = P.obj('prepend param Breathe', 3600, 650);
	P.link(rr, other, r, 0); P.link(r, 0, tb, 0); P.link(tb, 0, C.flowbtn.m, 0); P.link(C.flowbtn.r, 0, pp, 0); P.link(pp, 0, lp, 0);
}
function randomMod(kind) {
	const audio = kind === 'audio';
	const tag = audio ? 'Audio' : 'MIDI';
	const C = {
		name: 'cex_' + (audio ? 'audio' : 'midi') + '_RandomMod', p: audio ? 'ra' : 'rm', dir: 'cex_mod_RandomMod', kind: audio ? 'thru' : 'midi', type: audio ? 'aaaa' : 'mmmm',
		W: 818, flow: true, quant: true, NEW: ['Model', 'Macro', 'Complex'].concat(QUANT_KEYS, FLOW_KEYS), NEW3: FLOW_KEYS,
		DIALS: [
			['Rate', 'Rate', 0.02, 40, 1, { unit: 3, exp: 3, color: AMBER }],
			['Interp', 'Interp', 0, 1, 0.5, { color: AMBER }],
			['Random', 'Random', 0, 1, 0.5, { color: AMBER }],
			['Step', 'Step', 0, 1, 0.5, { color: AMBER }],
			['Width', 'Width', 0, 1, 0.5, { color: AMBER }],
			['Ratio', 'Ratio', 0, 0, 11, { enum: mus(DRUNK_RATIOS), color: PURPLE }]
		].concat(audio ? [['Thresh', 'Thresh', -60, 0, -30, { unit: 4, color: RED }]] : [], [
			['Amount', 'Amount', 0, 1, 1, { color: TEAL }]], MAP_DIALS, QUANT_DIALS, [['Complex', 'Complex', 0, 1, 0.5, { color: PURPLE }]], FLOW_DIALS),
		TABS: [['Ramp', ['AD', 'Loop', 'AR'], 1], ['Model', ['Drunks', 'Bernoulli', 'Urn', 'Lorenz'], 0], ['Breath Mode', ['Zero', 'Hold'], 0]],
		TOGGLES: [['Sync', 'Sync', 'Sync', 0], ['Trig', 'Trig', 'Trig', 0, RED], ['Freeze', 'Freeze', 'Freeze', 0, BLUE], ['Macro', 'Macro', 'Macro', 0, PURPLE]].concat(quantToggles(), FLOW_TOGGLES),
		EXTRA_KEYS: ['Trig', 'Freeze'],
		BANKS: [
			['Drunks', ['Rate', 'Interp', 'Random', 'Step', 'Width', 'Ramp', 'Sync', 'Freeze']],
			['Map', ['Depth 1', 'Depth 2', 'Depth 3', 'Depth 4', 'Amount', 'Ratio', 'Trig'].concat(audio ? ['Thresh'] : [])],
			['Quantize', QUANT_KEYS],
			['Model', ['Model', 'Macro', 'Complex']],
			['Flow', ['Evolve', 'Time', 'Breath', 'Length', 'Fade', 'Breath Mode']],
			['Evolve', FLOW_TOGGLES.map(x => x[0])]
		],
		FADERS: [['Rate', 0.02, 40, true], ['Step', 0, 1], ['Width', 0, 1], ['Amount', 0, 1]],
		R: {
			panBG: [[0, 0, 818, 169], [0, 0, 818, 169]],
			panT: [[2, 2, 250, 165], null], panS: [[256, 2, 150, 165], null], panM: [[410, 2, 252, 165], null],
			panXY: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
			lbl_t: [[8, 4, 120, 16], null], lbl_s: [[262, 4, 60, 16], null], lbl_m: [[416, 4, 60, 16], null],
			lbl_o1: [[104, 144, 146, 16], null], lbl_o2: [[104, 126, 146, 16], null],
			Model: [[8, 22, 240, 16], null], Macro: [[8, 130, 44, 16], null], Complex: [d(58, 115), null],
			lbl_xy: [null, [8, 4, 140, 14]], lbl_p: [null, [302, 4, 160, 14]],
			Ramp: [[8, 42, 108, 16], [458, 88, 86, 16]], Sync: [[120, 42, 40, 16], [458, 110, 86, 16]],
			Trig: [[164, 42, 40, 16], [458, 22, 86, 40]], Freeze: [[208, 42, 40, 16], [458, 66, 86, 16]],
			Rate: [d(8, 64), null], Interp: [d(56, 64), null], Random: [d(104, 64), null], Step: [d(152, 64), null], Width: [d(200, 64), null],
			scope: [[262, 22, 138, 88], null],
			Ratio: [d(262, 114), null], Amount: [d(358, 114), null],
			xy: [null, [8, 20, 278, 140]], mix: [null, [302, 22, 150, 138]], snapui: [null, [550, 42, 106, 100]],
			UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
			Launchpad: [[416, 146, 240, 16], [458, 146, 198, 16]]
		},
		LABELS: [['lbl_t', 'Drunks · ' + tag, AMBER], ['lbl_s', 'Outputs', GREY_TXT], ['lbl_m', 'Map', GREY_TXT],
			['lbl_o1', '1 2 walks · 3 4 clocks', GREY_TXT], ['lbl_o2', 'order ↔ chaos', GREY_TXT],
			['lbl_xy', 'Interp × Random', AMBER], ['lbl_p', 'Performance · ' + tag, GREY_TXT]],
		LABELS3: [['lbl_flow', 'Flow', BLUE]],
		lp: {
			scene: [1, 2, 3, 4].reduce((o, n) => { o[n] = { key: 'Q_' + n, color: ['orange', 'teal', 'purple', 'blue'][n - 1] }; return o; }, { 5: { key: 'Breathe', color: 'blue' } }),
			top: [{ type: 'set', key: 'Ramp', val: 0, color: 'purple' }, { type: 'set', key: 'Ramp', val: 1, color: 'purple' },
				{ type: 'set', key: 'Ramp', val: 2, color: 'purple' },
				{ type: 'cycle', key: 'Model', n: 4, colors: ['amber', 'teal', 'purple', 'blue'] },
				{ type: 'toggle', key: 'Sync', color: 'blue' }, { type: 'toggle', key: 'Macro', color: 'purple' },
				{ type: 'hold', key: 'Freeze', mode: '_mom', color: 'blue' },
				{ type: 'hold', key: 'Trig', mode: '_mom', color: 'red' }],
			fader: { key: 'Rate', min: 0.02, max: 40, exp: true },
			xy: { x: { key: 'Interp', min: 0, max: 1 }, y: { key: 'Random', min: 0, max: 1 } },
			cur: { Ramp: 1, Sync: 0, Trig: 0, Freeze: 0, _mom: 1, Rate: 1, Interp: 0.5, Random: 0.5 }
		},
		scripts: { xy: { x: 0.5, y: 0.5, lx: 'Interp', ly: 'Random', color: AMBER_UI, grid: true },
			mix: { names: ['Rate', 'Step', 'Width', 'Amount'], labels: ['Rate', 'Step', 'Width', 'Amt'],
				init: [Math.log(1 / 0.02) / Math.log(2000), 0.5, 0.5, 1], color: AMBER_UI },
			extra: ['tidescope', 'tidemap', 'quantmap', 'flow', 'flowview'] },
		engine(P, dial, ctl, pin) {
			const t = P.obj('vb.mi.twodrunks~', 20, 400);
			P.get(t).patching_rect[2] = 260;
			// v2: with Macro on, Complex drives Random and Step together (order: regular and narrow; chaos: random and
			// wide; for Bernoulli the most random coin is the fair one, Random 0.5). The two dials turn grey.
			P.hi = true;
			const eff = {};
			[['Random', '$i1*$f2*(1.-0.5*($i4==1)) + (1-$i1)*$f3'], ['Step', '$i1*(0.1+0.9*$f2) + (1-$i1)*$f3']].forEach(([n, f], i) => {
				const pk = P.obj('pak 0 0. 0. 0', 1200 + i * 320, 200), ex = P.obj('expr ' + f, 1200 + i * 320, 230);
				P.link(ctl.Macro, 0, pk, 0); P.link(dial.Complex, 0, pk, 1); P.link(dial[n], 0, pk, 2); P.link(ctl.Model, 0, pk, 3);
				P.link(pk, 0, ex, 0); eff[n] = ex;
			});
			P.hi = 3;
			const flow = flowEngine(C, P, dial, ctl, { Rate: dial.Rate, Interp: dial.Interp, Random: eff.Random, Step: eff.Step, Width: dial.Width });
			Object.assign(eff, flow.eff);          // from here on: the controls after Evolve
			P.hi = true;
			const mo = P.obj('expr 1-$i1', 1200, 150), pa = P.obj('prepend active', 1200, 175), pb = P.obj('prepend active', 1340, 175);
			P.link(ctl.Macro, 0, mo, 0); P.link(mo, 0, pa, 0); P.link(pa, 0, dial.Random, 0); P.link(pa, 0, dial.Step, 0);
			P.link(ctl.Macro, 0, pb, 0); P.link(pb, 0, dial.Complex, 0);
			P.hi = false;
			// knobs: 0..1 on screen, -1..1 in the object
			[['Interp', 'shape'], ['Random', 'slope'], ['Step', 'smooth']].forEach(([n, m], i) => {
				const s = P.obj('scale 0. 1. -1. 1.', 300 + i * 120, 270), p = P.obj('prepend ' + m, 300 + i * 120, 300);
				P.link(eff[n] || dial[n], 0, s, 0); P.link(s, 0, p, 0); P.link(p, 0, t, 0);
			});
			const pw = P.obj('prepend pw', 660, 300); P.link(eff.Width, 0, pw, 0); P.link(pw, 0, t, 0);
			const rm = P.obj('prepend ramp_mode', 780, 300); P.link(ctl.Ramp, 0, rm, 0); P.link(rm, 0, t, 0);
			// pitch in semitones (note 0 = 8.1758 Hz): from Rate, or with Sync the Ratio index
			// (generator: ratio index = (pitch - 48) / 4, negative = inverted ratio)
			const st = P.obj('t i i', 900, 200), pk = P.obj('pak 0 0. 0', 900, 240),
				ex = P.obj('expr $i1*(48.+4.*($i3-11)+2.*(($i3>11)-($i3<11))) + (1-$i1)*12.*log(max($f2\\,0.01)/8.1758)/log(2.)', 900, 270),
				pf = P.obj('prepend freq', 900, 300);
			P.get(ex).patching_rect[2] = 420;
			P.link(ctl.Sync, 0, st, 0); P.link(st, 1, t, 6); P.link(st, 0, pk, 0);
			P.link(eff.Rate, 0, pk, 1); P.link(dial.Ratio, 0, pk, 2); P.link(pk, 0, ex, 0); P.link(ex, 0, pf, 0); P.link(pf, 0, t, 0);
			// trigger input enabled; clock (Live's transport, one pulse per beat) only with Sync:
			// without sync a clock edge would pick a random range
			const lb = P.obj('loadbang', 20, 200), one = P.msg('1', 20, 230);
			P.link(lb, 0, one, 0); P.link(one, 0, t, 5);
			const ph = P.obj('phasor~ 4n @lock 1', 140, 200), ck = P.obj('<~ 0.5', 140, 230), sy = P.obj('sig~', 220, 200), cg = P.obj('*~', 140, 260);
			P.link(ph, 0, ck, 0); P.link(ctl.Sync, 0, sy, 0); P.link(ck, 0, cg, 0); P.link(sy, 0, cg, 1); P.link(cg, 0, t, 6);
			const fz = P.obj('sig~', 600, 200); P.link(ctl.Freeze, 0, fz, 0); P.link(fz, 0, t, 4);
			const gate = modGate(P, dial, ctl, pin, audio);
			P.link(gate, 0, t, 5);
			// outlets: 0 walk 1 (0..1), 1 clock 1, 2 walk 2 (-1..1), 3 clock 2  ->  slots 1 walk 1, 2 walk 2, 3 clock 1, 4 clock 2
			const am = sigOf(P, dial.Amount, 1040, 430);
			const SRC = [0, 2, 1, 3];
			// v2: the other models (gen~, cex_mod_RandomMod/other/models.genexpr); with Drunks the four signals pass through
			P.hi = true;
			const g = genBox(P, fs.readFileSync(path.join(ROOT, 'cex_mod_RandomMod', 'other', 'models.genexpr'), 'utf8'), 7, 4, 20, 440);
			P.link(gate, 0, g, 0); P.link(ph, 0, g, 1); P.link(fz, 0, g, 2);
			const send = (src, name, i) => { const p = P.obj('prepend ' + name, 1200 + i * 100, 300); P.link(src, 0, p, 0); P.link(p, 0, g, 0); };
			const rz = P.obj('zl.lookup ' + DRUNK_RATIOS.map(x => { const [a, b] = x.split('/'); return +(b ? a / b : +a).toFixed(5); }).join(' '), 1200, 270);
			P.link(dial.Ratio, 0, rz, 0);
			[[ctl.Model, 'model'], [ctl.Ramp, 'ramp'], [ctl.Sync, 'sync'], [eff.Rate, 'rhz'], [rz, 'ratio'], [eff.Interp, 'intp'],
				[eff.Random, 'rnd'], [eff.Step, 'stp'], [eff.Width, 'wid']].forEach(([s, n], i) => send(s, n, i));
			// what the panel says: model in the title, meaning of outputs 3 and 4
			this._say = [['lbl_t', ['Drunks', 'Bernoulli', 'Urn', 'Lorenz'].map(m => m + ' · ' + tag)],
				['lbl_o1', ['1 2 walks · 3 4 clocks', '3 clock 1 · 4 clock 2', '3 each draw · 4 refill', '3 clock · 4 lobe']]].map(([lb, names], i) => {
				const z = P.obj('zl.lookup ' + names.map(s => '"' + s + '"').join(' '), 1200 + i * 500, 340), ps = P.obj('prepend set', 1200 + i * 500, 365);
				P.link(ctl.Model, 0, z, 0); P.link(z, 0, ps, 0);
				return [lb, ps];
			});
			P.hi = false;
			modOuts(C, P, dial, am, (c, x) => {
				const cl = P.obj('clip~ -1. 1.', x, 550);
				if (c === 0) { const m = P.obj('-~ 0.5', x, 490), m2 = P.obj('*~ 2.', x, 520); P.link(t, 0, m, 0); P.link(m, 0, m2, 0); P.link(m2, 0, cl, 0); }
				else P.link(t, SRC[c], cl, 0);
				P.link(cl, 0, g, 3 + c);
				P.link(g, c, flow.breath, c);
				return { id: flow.breath, port: c };
			});
			return [];
		},
		extras(P, dial, ctl, place) { modExtras(C, P, dial, ctl, place, 'Interp', 'Random'); flowPanel(C, P, place); },
		finish(P, x) { P.hi = 3; flowLaunchpad(C, P, x); P.hi = false; }
	};
	Object.assign(C.R, QUANT_RECTS, FLOW_RECTS);
	C.afterLabels = function (P) { this._say.forEach(([lb, ps]) => P.link(ps, 0, P.boxes.find(b => b.box.varname === lb).box.id, 0)); };
	if (audio) C.R.Thresh = [d(310, 114), null];
	mapSlots(C);
	return C;
}
const RANDOMMOD_MIDI = randomMod('midi'), RANDOMMOD_AUDIO = randomMod('audio');

// =====================================================================================
// cex_mod_Segments: the segment generator of Stages ported to gen~ (cex_mod_Segments/other/segments.genexpr)
//   up to 6 chained segments (Ramp, Step, Hold, Loop) as one envelope or a sequencer.
//   Outputs: 1 envelope, 2 inverted envelope, 3 phase of the active segment, 4 step.
//   Same two versions as cex_mod_TideMod (MIDI: notes are the gate; Audio: transients).
// =====================================================================================
const SEG_TYPES = ['Ramp', 'Step', 'Hold'];
const SEG_T = [0, 0, 2, 0, 1, 1], SEG_L = [0, 0, 1, 0, 0, 0], SEG_M = [0.25, 0.4, 0.6, 0.5, 0.3, 0.7], SEG_A = [0.5, 0.5, 0.3, 0.5, 0.2, 0.2];
function segmentsMod(kind) {
	const audio = kind === 'audio';
	const tag = audio ? 'Audio' : 'MIDI';
	const N6 = [1, 2, 3, 4, 5, 6];
	const C = {
		name: 'cex_' + (audio ? 'audio' : 'midi') + '_Segments', p: audio ? 'sa' : 'sm', dir: 'cex_mod_Segments', kind: audio ? 'thru' : 'midi', type: audio ? 'aaaa' : 'mmmm', W: 720, mapX: 56,
		DIALS: [].concat(
			N6.map(i => ['Type ' + i, 'Type ' + i, 0, 0, SEG_T[i - 1], { enum: SEG_TYPES, numbox: true }]),
			N6.map(i => ['Main ' + i, 'Main ' + i, 0, 1, SEG_M[i - 1], { color: AMBER }]),
			N6.map(i => ['Aux ' + i, 'Aux ' + i, 0, 1, SEG_A[i - 1], { color: TEAL }]),
			[['Length', 'Length', 1, 6, 4, { int: true, unit: 0, color: AMBER }],
			['Ratio', 'Ratio', 0, 0, 2, { enum: mus(GD_RATIOS), color: PURPLE }]],
			audio ? [['Thresh', 'Thresh', -60, 0, -30, { unit: 4, color: RED }]] : [],
			[['Amount', 'Amount', 0, 1, 1, { color: TEAL }]], MAP_DIALS),
		TABS: [['Source', ['Main', 'Rnd', 'In'], 0, 3]],
		TOGGLES: N6.map(i => ['Loop ' + i, 'Loop ' + i, 'Loop', SEG_L[i - 1], TEAL]).concat([['Sync', 'Sync', 'Sync', 0], ['Trig', 'Trig', 'Trig', 0, RED], ['Free', 'Free', 'Free', 0]]),
		EXTRA_KEYS: ['Trig'],
		NOSNAP: ['Free', 'Source'],          // v2 controls out of the snapshots: those saved with v1 still load
		BANKS: [
			['Main', N6.map(i => 'Main ' + i).concat(['Length', 'Amount'])],
			['Aux', N6.map(i => 'Aux ' + i).concat(['Ratio', 'Trig'])],
			['Map', ['Depth 1', 'Depth 2', 'Depth 3', 'Depth 4', 'Sync'].concat(audio ? ['Thresh'] : [], ['Free', 'Source'])]
		],
		FADERS: N6.map(i => ['Main ' + i, 0, 1]),
		R: {
			panBG: [[0, 0, 720, 169], [0, 0, 720, 169]],
			panT: [[2, 2, 296, 165], null], panC: [[302, 2, 160, 165], null], panM: [[466, 2, 252, 165], null],
			panV: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 422, 165]],
			lbl_t: [[8, 4, 160, 16], null], lbl_c: [[308, 4, 60, 16], null], lbl_m: [[472, 4, 60, 16], null],
			lbl_p: [null, [302, 4, 160, 14]], lbl_fn: [[308, 124, 150, 16], null],
			Length: [d(308, 22), null], Amount: [d(356, 22), null], Ratio: [d(308, 72), null],
			Free: [[404, 22, 52, 16], [550, 22, 60, 16]], Source: [[404, 42, 52, 54], [550, 42, 60, 54]],
			Sync: [[308, 144, 72, 16], [458, 66, 86, 16]], Trig: [[384, 144, 72, 16], [458, 22, 86, 40]],
			view: [null, [8, 8, 278, 152]],
			scope: [null, [458, 86, 86, 56]],
			mix: [null, [302, 22, 150, 138]], snapui: [null, [616, 22, 96, 120]],
			UI: [[672, 4, 42, 15], [672, 4, 42, 15]],
			Launchpad: [[472, 146, 240, 16], [458, 146, 254, 16]]
		},
		LABELS: [['lbl_t', 'Segments · ' + tag, AMBER], ['lbl_c', 'Chain', GREY_TXT], ['lbl_m', 'Map', GREY_TXT],
			['lbl_p', 'Performance · ' + tag, GREY_TXT], ['lbl_fn', 'Length 1 = single function', AMBER]],
		lp: {
			top: N6.map(i => ({ type: 'set', key: 'Length', val: i, color: i <= 3 ? 'orange' : 'teal' })).concat([
				{ type: 'toggle', key: 'Sync', color: 'blue' }, { type: 'hold', key: 'Trig', mode: '_mom', color: 'red' }]),
			fader: { key: 'Amount', min: 0, max: 1 },
			xy: { x: { key: 'Main_1', min: 0, max: 1 }, y: { key: 'Main_2', min: 0, max: 1 } },
			cur: { Length: 4, Sync: 0, Trig: 0, _mom: 1, Amount: 1, Main_1: 0.25, Main_2: 0.4 }
		},
		scripts: { xy: { x: 0.25, y: 0.4, lx: 'Main 1', ly: 'Main 2', color: AMBER_UI, grid: true },
			mix: { names: N6.map(i => 'Main ' + i), labels: N6.map(String), init: SEG_M, color: AMBER_UI },
			extra: ['tidescope', 'tidemap', 'segview'] },
		engine(P, dial, ctl, pin) {
			const code = fs.readFileSync(path.join(ROOT, 'cex_mod_Segments', 'other', 'segments.genexpr'), 'utf8');
			const g = genBox(P, code, 3, 4, 20, 400);
			this._g = g;
			P.link(modGate(P, dial, ctl, pin, audio), 0, g, 0);
			const ph = P.obj('phasor~ 4n @lock 1', 400, 340); P.link(ph, 0, g, 1);
			const send = (src, name, x, y) => { const p = P.obj('prepend ' + name, x, y); P.link(src, 0, p, 0); P.link(p, 0, g, 0); };
			N6.forEach(i => {
				const x = 20 + (i - 1) * 120;
				send(dial['Type ' + i], 't' + i, x, 250); send(ctl['Loop ' + i], 'l' + i, x, 275);
				send(dial['Main ' + i], 'm' + i, x, 300); send(dial['Aux ' + i], 'a' + i, x, 325);
			});
			send(dial.Length, 'len', 760, 250); send(ctl.Sync, 'sync', 760, 275); send(dial.Ratio, 'ratioi', 760, 300);
			// v2: single-segment functions (Length 1): Free = no gate, Source of S&H / Slew / Delay
			send(ctl.Free, 'free', 880, 250); send(ctl.Source, 'src', 880, 275);
			if (audio) {
				const ia = P.obj('abs~', 1000, 330), is = P.obj('slide~ 20 2200', 1000, 360), ic = P.obj('clip~ 0. 1.', 1000, 390);
				P.link(pin, 0, ia, 0); P.link(ia, 0, is, 0); P.link(is, 0, ic, 0); P.link(ic, 0, g, 2);
			} else {
				// last note number / 127
				const mi2 = P.obj('midiin', 1000, 300), mp2 = P.obj('midiparse', 1000, 330), up2 = P.obj('unpack 0 0', 1000, 360),
					sn2 = P.obj('stripnote', 1000, 390), d2 = P.obj('/ 127.', 1000, 420), sg2 = P.obj('sig~', 1000, 450);
				P.link(mi2, 0, mp2, 0); P.link(mp2, 0, up2, 0); P.link(up2, 0, sn2, 0); P.link(up2, 1, sn2, 1);
				P.link(sn2, 0, d2, 0); P.link(d2, 0, sg2, 0); P.link(sg2, 0, g, 2);
			}
			// name of the single-segment function, in layout A and in the drawing of layout B
			const fk = P.obj('pak 0 0 0 4', 1200, 250), fe = P.obj('expr ($i4 == 1) * (1 + $i1 * 4 + $i2 * 2 + $i3)', 1200, 280),
				fl = P.obj('zl.lookup "Length 1 = single function" "1 seg: Decay" "1 seg: off (Free)" "1 seg: Tap LFO" "1 seg: LFO" "1 seg: S&H" "1 seg: Slew" "1 seg: S&H" "1 seg: Slew" "1 seg: Pulse" "1 seg: Delay" "1 seg: Random gate" "1 seg: Delay"', 1200, 310),
				fs2 = P.obj('prepend set', 1200, 340);
			P.link(dial['Type 1'], 0, fk, 0); P.link(ctl['Loop 1'], 0, fk, 1); P.link(ctl.Free, 0, fk, 2); P.link(dial.Length, 0, fk, 3);
			P.link(fk, 0, fe, 0); P.link(fe, 0, fl, 0); P.link(fl, 0, fs2, 0);
			this._fn = [fl, fs2];
			const am = sigOf(P, dial.Amount, 1040, 430);
			modOuts(C, P, dial, am, (c, x) => {
				const cl = P.obj('clip~ -1. 1.', x, 550);
				if (c === 0) P.link(g, 0, cl, 0);
				else if (c === 1) { const iv = P.obj('*~ -1.', x, 520); P.link(g, 0, iv, 0); P.link(iv, 0, cl, 0); }
				else P.link(g, c - 1, cl, 0);
				return cl;
			});
			return [];
		},
		extras(P, dial, ctl, place) {
			modExtras(C, P, dial, ctl, place, null, null);
			const vw = P.v8ui(C.p + '_segview.js', 0, 2400, 300, 278, 152); place(P.namebox(vw, 'view'), 'view');
			const to = (src, pre, x, y) => { const p = P.obj('prepend ' + pre, x, y); P.link(src, 0, p, 0); P.link(p, 0, vw, 0); };
			N6.forEach(i => {
				const x = 2400 + (i - 1) * 90;
				to(dial['Type ' + i], 't ' + (i - 1), x, 480); to(ctl['Loop ' + i], 'l ' + (i - 1), x, 505);
				to(dial['Main ' + i], 'm ' + (i - 1), x, 530); to(dial['Aux ' + i], 'a ' + (i - 1), x, 555);
			});
			to(dial.Length, 'n', 2940, 480);
			const fv = P.obj('prepend fn', 2940, 505); P.link(this._fn[0], 0, fv, 0); P.link(fv, 0, vw, 0);
			const sn = [3, 1, 0].map((o, k) => { const s2 = P.obj('snapshot~ 33', 2400 + k * 90, 600); P.link(this._g, o, s2, 0); return s2; });
			const pk = P.obj('pak 0 0. 0.', 2400, 630), pv = P.obj('prepend v', 2400, 660);
			sn.forEach((s2, k) => P.link(s2, 0, pk, k)); P.link(pk, 0, pv, 0); P.link(pv, 0, vw, 0);
		}
	};
	if (audio) C.R.Thresh = [d(356, 72), null];
	C.afterLabels = function (P) { const lb = P.boxes.find(b => b.box.varname === 'lbl_fn').box.id; P.link(this._fn[1], 0, lb, 0); };
	N6.forEach(i => {
		const x = 8 + (i - 1) * 48;
		C.R['Type ' + i] = [[x, 22, 44, 15], null];
		C.R['Loop ' + i] = [[x, 40, 44, 14], null];
		C.R['Main ' + i] = [d(x, 58), null];
		C.R['Aux ' + i] = [d(x, 108), null];
	});
	mapSlots(C);
	return C;
}
const SEGMENTS_MIDI = segmentsMod('midi'), SEGMENTS_AUDIO = segmentsMod('audio');

// =====================================================================================
// cex_mod_Keyframer: the keyframer of Frames ported to gen~ (cex_mod_Keyframer/other/keyframer.genexpr)
//   up to 64 keyframes of 4 values (kept by <p>_kfview.js, written into buffer~ ---kf, saved with
//   the set through a blob pattr), easing per channel, Frame moved by hand, in a loop or step by step.
//   Outputs: Ch 1-4. Same two versions as cex_mod_TideMod.
// =====================================================================================
const KF_EASE = ['Step', 'Linear', 'In 4', 'Out 4', 'Sine', 'Bounce'];
const KF_RESP = Array.from({ length: 101 }, (_, i) => i === 0 ? 'Lin' : i === 100 ? 'Exp' : i + ' %');
const KF_NOTES = ['Off'].concat(Array.from({ length: 128 }, (_, i) => ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][i % 12] + (Math.floor(i / 12) - 2)));
const KF_RATIO_VALUES = DRUNK_RATIOS.map(r => { const [a, b] = r.split('/'); return b ? +a / +b : +a; });
function keyframerMod(kind) {
	const audio = kind === 'audio';
	const tag = audio ? 'Audio' : 'MIDI';
	const N4 = [1, 2, 3, 4], KF_NEW3 = N4.map(i => 'Resp ' + i).concat(['Trig Len'], audio ? [] : ['Trig Note'], ['Depth T']);
	const C = {
		name: 'cex_' + (audio ? 'audio' : 'midi') + '_Keyframer', p: audio ? 'ka' : 'km', dir: 'cex_mod_Keyframer', kind: audio ? 'thru' : 'midi', type: audio ? 'aaaa' : 'mmmm',
		NEW: ['Mode', 'Shape', 'Sh Spr', 'Ph Spr', 'Couple', 'Freeze'].concat(KF_NEW3), NEW3: KF_NEW3, newScope: true, MODE: 'Mode',   // v2: the Poly LFO of Frames; v3: Response and Trigger
		DIALS: [
			['Frame', 'Frame', 0, 1, 0, { color: AMBER }]].concat(
			N4.map(i => ['Ch ' + i, 'Ch ' + i, 0, 1, 0.5, { color: OUT_COLS[i - 1] }]),
			N4.map(i => ['Ease ' + i, 'Ease ' + i, 0, 0, 1, { enum: KF_EASE, numbox: true }]),
			[['Rate', 'Rate', 0.01, 10, 0.25, { unit: 3, exp: 3, color: AMBER }],
			['Ratio', 'Ratio', 0, 0, 4, { enum: mus(DRUNK_RATIOS), color: PURPLE }]],
			audio ? [['Thresh', 'Thresh', -60, 0, -30, { unit: 4, color: RED }]] : [],
			[['Amount', 'Amount', 0, 1, 1, { color: TEAL }]], MAP_DIALS,
			[['Shape', 'Shape', 0, 1, 0.5, { color: AMBER }], ['Sh Spr', 'Sh Spr', -1, 1, 0, { color: TEAL }],
			['Ph Spr', 'Ph Spr', -1, 1, 0.5, { color: TEAL }], ['Couple', 'Couple', -1, 1, 0, { color: PURPLE }]],
			N4.map(i => ['Resp ' + i, 'Resp ' + i, 0, 0, 0, { enum: KF_RESP, numbox: true }]), [['Trig Len', 'Trig Len', 5, 2000, 100, { unit: 2, numbox: true }]],
			audio ? [] : [['Trig Note', 'Trig Note', 0, 0, 0, { enum: KF_NOTES, numbox: true }]], [['Depth T', 'Depth T', -100, 100, 100, { unit: 5, numbox: true }]]),
		TABS: [['Drive', ['Manual', 'Loop', 'Step'], 0], ['Mode', ['Frames', 'Poly'], 0]],
		TOGGLES: [['Sync', 'Sync', 'Sync', 0], ['Trig', 'Trig', 'Trig', 0, RED],
			['Add', 'Add', 'Add', 0], ['Delete', 'Delete', 'Delete', 0, RED], ['Clear', 'Clear', 'Clear', 0, RED], ['Freeze', 'Freeze', 'Freeze', 0, BLUE]],
		EXTRA_KEYS: ['Trig', 'Add', 'Delete', 'Clear', 'Freeze'],
		BANKS: [
			['Frames', ['Frame', 'Ch 1', 'Ch 2', 'Ch 3', 'Ch 4', 'Rate', 'Drive', 'Amount']],
			['Map', ['Depth 1', 'Depth 2', 'Depth 3', 'Depth 4', 'Ratio', 'Sync', 'Trig'].concat(audio ? ['Thresh'] : ['Add'])],
			['Poly', ['Mode', 'Shape', 'Sh Spr', 'Ph Spr', 'Couple', 'Rate', 'Freeze', 'Sync']],
			['Response', KF_NEW3]
		],
		FADERS: [['Frame', 0, 1], ['Rate', 0.01, 10, true], ['Amount', 0, 1]],
		R: {
			panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
			panT: [[2, 2, 250, 165], null], panK: [[256, 2, 150, 165], null], panM: [[410, 2, 252, 165], null],
			panV: [null, [2, 2, 290, 165]], panP: [null, [296, 2, 366, 165]],
			lbl_t: [[8, 4, 120, 16], null], lbl_k: [[262, 4, 80, 16], null], lbl_m: [[416, 4, 60, 16], null],
			lbl_v: [null, [8, 4, 200, 14]], lbl_p: [null, [302, 4, 160, 14]],
			Frame: [d(8, 20), null],
			Add: [[8, 72, 44, 16], [458, 22, 86, 30]], Drive: [[8, 94, 130, 16], [458, 82, 86, 16]],
			Sync: [[142, 94, 50, 16], [458, 102, 86, 16]], Trig: [[196, 94, 50, 16], [458, 56, 86, 22]],
			Rate: [d(8, 114), null], Delete: [[56, 146, 44, 16], null], Clear: [[104, 146, 44, 16], null],
			lbl_r: [[56, 111, 80, 16], null],
			view: [[262, 22, 138, 88], [8, 20, 278, 140]],
			Ratio: [d(262, 114), null], Amount: [d(358, 114), null],
			mix: [null, [302, 22, 150, 138]], snapui: [null, [550, 22, 106, 120]],
			Mode: [[150, 4, 98, 16], [458, 122, 86, 16]], Freeze: [[136, 102, 60, 16], [458, 22, 86, 30]],
			Shape: [d(56, 40), null], 'Sh Spr': [d(104, 40), null], 'Ph Spr': [d(152, 40), null], Couple: [d(200, 40), null],
			scope: [[262, 22, 138, 88], [8, 20, 278, 140]], mix2: [null, [302, 22, 150, 138]],
			lbl_t2: [[8, 4, 130, 16], null], lbl_k2: [[262, 4, 80, 16], null], lbl_v2: [null, [8, 4, 200, 14]],
			lbl_h1: [[8, 141, 50, 16], null], lbl_h2: [[8, 122, 240, 16], null],
			UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
			Launchpad: [[416, 146, 240, 16], [458, 146, 198, 16]]
		},
		LABELS: [['lbl_t', 'Frames · ' + tag, AMBER], ['lbl_k', 'Keyframes', GREY_TXT], ['lbl_m', 'Map', GREY_TXT],
			['lbl_v', 'Keyframes · click to set Frame', AMBER], ['lbl_p', 'Performance · ' + tag, GREY_TXT]],
		LABELS2: [['lbl_t2', 'Poly LFO · ' + tag, AMBER], ['lbl_k2', 'Outputs', GREY_TXT], ['lbl_v2', 'Poly LFO · outputs', AMBER],
			['lbl_h1', 'Resp', GREY_TXT], ['lbl_h2', 'Four linked LFOs, spread out from 1 to 4', GREY_TXT]],
		LABELS3: [['lbl_r', 'Response', GREY_TXT]].concat(audio ? [] : [['lbl_tr', 'Trigger', GREY_TXT]]),
		FACES: Object.assign({ Rate: [d(8, 40), null], Sync: [[8, 102, 60, 16], [458, 82, 86, 16]], Trig: [[72, 102, 60, 16], [458, 56, 86, 22]] },
			...['Frame', 'Add', 'Drive', 'Delete', 'Clear', 'view', 'mix', 'lbl_t', 'lbl_k', 'lbl_v', 'lbl_r'].concat(N4.map(i => 'Ch ' + i), N4.map(i => 'Ease ' + i)).map(n => ({ [n]: 0 })),
			...N4.map(i => ({ ['Resp ' + i]: [[56 + (i - 1) * 48, 142, 44, 15], null] })),
			...['Freeze', 'Shape', 'Sh Spr', 'Ph Spr', 'Couple', 'scope', 'mix2', 'lbl_t2', 'lbl_k2', 'lbl_v2', 'lbl_h1', 'lbl_h2'].map(n => ({ [n]: 1 }))),
		lp: {
			scene: { 1: { key: 'Mode', color: 'orange' }, 2: { key: 'Freeze', color: 'blue' } },
			alt: { key: 'Mode', fader: { key: 'Rate', min: 0.01, max: 10, exp: true },
				xy: { x: { key: 'Shape', min: 0, max: 1 }, y: { key: 'Ph_Spr', min: -1, max: 1 } } },
			top: [{ type: 'set', key: 'Drive', val: 0, color: 'purple' }, { type: 'set', key: 'Drive', val: 1, color: 'purple' },
				{ type: 'set', key: 'Drive', val: 2, color: 'purple' }, { type: 'toggle', key: 'Sync', color: 'blue' }, null,
				{ type: 'hold', key: 'Add', mode: '_mom', color: 'teal' }, { type: 'hold', key: 'Delete', mode: '_mom', color: 'red' },
				{ type: 'hold', key: 'Trig', mode: '_mom', color: 'red' }],
			fader: { key: 'Frame', min: 0, max: 1 },
			xy: { x: { key: 'Ch_1', min: 0, max: 1 }, y: { key: 'Ch_2', min: 0, max: 1 } },
			cur: { Drive: 0, Sync: 0, Add: 0, Delete: 0, Trig: 0, _mom: 1, Frame: 0, Ch_1: 0.5, Ch_2: 0.5, Mode: 0, Freeze: 0, Rate: 0.25, Shape: 0.5, Ph_Spr: 0.5 }
		},
		scripts: { xy: { x: 0.5, y: 0.5, lx: 'Ch 1', ly: 'Ch 2', color: AMBER_UI, grid: true },
			mix: { names: ['Frame', 'Rate', 'Amount'], labels: ['Frame', 'Rate', 'Amt'],
				init: [0, Math.log(0.25 / 0.01) / Math.log(1000), 1], color: AMBER_UI },
			mix2: { names: ['Rate', 'Shape', 'Ph_Spr', 'Couple'], labels: ['Rate', 'Shape', 'Ph Spr', 'Cpl'],
				init: [Math.log(0.25 / 0.01) / Math.log(1000), 0.5, 0.75, 0.5], color: AMBER_UI },
			extra: ['tidemap', 'kfview', 'tidescope', 'polywaves'] },
		engine(P, dial, ctl, pin) {
			const code = fs.readFileSync(path.join(ROOT, 'cex_mod_Keyframer', 'other', 'keyframer.genexpr'), 'utf8');
			const g = genBox(P, code, 2, 8, 20, 400);
			this._g = g;
			P.add({ maxclass: 'newobj', text: 'buffer~ ---kf 10 5', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'], patching_rect: [20, 160, 140, 22] });
			const lb = P.obj('loadbang', 20, 100), bk = P.msg('kf ---kf', 20, 130); P.link(lb, 0, bk, 0); P.link(bk, 0, g, 0);
			P.link(modGate(P, dial, ctl, pin, audio), 0, g, 0);
			const ph = P.obj('phasor~ 4n @lock 1', 400, 340); P.link(ph, 0, g, 1);
			const send = (src, name, x, y) => { const p = P.obj('prepend ' + name, x, y); P.link(src, 0, p, 0); P.link(p, 0, g, 0); return p; };
			send(dial.Frame, 'frame', 20, 250); send(ctl.Drive, 'drive', 120, 250); send(dial.Rate, 'lrate', 220, 250); send(ctl.Sync, 'sync', 320, 250);
			const zl = P.obj('zl.lookup ' + KF_RATIO_VALUES.map(v => +v.toFixed(5)).join(' '), 420, 220); P.get(zl).patching_rect[2] = 300;
			P.link(dial.Ratio, 0, zl, 0); send(zl, 'ratio', 420, 250);
			N4.forEach(i => { send(dial['Ch ' + i], 'c' + i, 20 + (i - 1) * 100, 280); send(dial['Ease ' + i], 'e' + i, 20 + (i - 1) * 100, 310); });
			// v2: Poly LFO
			P.hi = true;
			const wbuf = P.add({ maxclass: 'newobj', text: 'buffer~ ---wt 100 1', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'], patching_rect: [200, 160, 140, 22] });
			const td = P.obj('live.thisdevice', 620, 60), t2 = P.obj('t b b b', 620, 85), sz = P.msg('sizeinsamps 4369', 860, 110), wb = P.msg('buf ---wt', 740, 110),
				wg = P.msg('wt ---wt', 620, 110), pw = P.obj('v8 ' + C.p + '_polywaves.js', 740, 140);
			P.link(td, 0, t2, 0); P.link(t2, 2, sz, 0); P.link(sz, 0, wbuf, 0);
			P.link(t2, 1, wb, 0); P.link(wb, 0, pw, 0); P.link(t2, 0, wg, 0); P.link(wg, 0, g, 0);
			[[ctl.Mode, 'mode'], [dial.Shape, 'shape'], [dial['Sh Spr'], 'shspr'], [dial['Ph Spr'], 'phspr'], [dial.Couple, 'cpl'], [ctl.Freeze, 'frz'],
				[ctl.Trig, 'rst']].forEach(([s, n], i) => send(s, n, 620 + i * 90, 310));
			P.hi = false;
			const am = sigOf(P, dial.Amount, 1040, 430);
			modOuts(C, P, dial, am, (c, x) => {
				const m = P.obj('*~ 2.', x, 490), m2 = P.obj('-~ 1.', x, 520), cl = P.obj('clip~ -1. 1.', x, 550);
				P.link(g, c, m, 0); P.link(m, 0, m2, 0); P.link(m2, 0, cl, 0);
				return cl;
			});
			// v3: response of each channel; trigger pulse for slot T and, in the MIDI version, a note
			P.hi = 3;
			N4.forEach(i => send(dial['Resp ' + i], 'rs' + i, 620 + (i - 1) * 90, 340)); send(dial['Trig Len'], 'tlen', 980, 340);
			const dt = sigOf(P, dial['Depth T'], 1200, 520, '* 0.01'), tm = P.obj('*~', 1100, 620); P.link(g, 6, tm, 0); P.link(dt, 0, tm, 1);
			C.TRIG = { mod: tm };
			const eg = P.obj('edge~', 1100, 660), tb = P.obj('t b b', 1100, 690); P.link(g, 6, eg, 0); P.link(eg, 0, tb, 0); this._hit = tb;
			if (!audio) {   // Trig Note: 0 = off, then the pitch + 1
				const nt = P.obj('i', 1200, 720), sl = P.obj('sel 0', 1200, 750), mi = P.obj('- 1', 1240, 780), mk = P.obj('makenote 100 100', 1240, 810), no = P.obj('noteout', 1240, 840);
				P.link(tb, 0, nt, 0); P.link(dial['Trig Note'], 0, nt, 1); P.link(nt, 0, sl, 0); P.link(sl, 1, mi, 0); P.link(mi, 0, mk, 0);
				P.link(dial['Trig Len'], 0, mk, 2); P.link(mk, 0, no, 0); P.link(mk, 1, no, 1);
			}
			P.hi = false;
			return [];
		},
		extras(P, dial, ctl, place) {
			modExtras(C, P, dial, ctl, place, null, null);
			P.hi = true;
			faders(P, C, dial, place, 2000, 760, [['Rate', 0.01, 10, true], ['Shape', 0, 1], ['Ph Spr', -1, 1], ['Couple', -1, 1]], 'mix2');
			P.hi = false;
			const vw = P.v8ui(C.p + '_kfview.js', 1, 2400, 300, 278, 140); place(P.namebox(vw, 'view'), 'view');
			const to = (src, pre, x, y) => { const p = P.obj('prepend ' + pre, x, y); P.link(src, 0, p, 0); P.link(p, 0, vw, 0); };
			const td = P.obj('live.thisdevice', 2400, 200), bm = P.msg('buf ---kf', 2400, 230); P.link(td, 0, bm, 0); P.link(bm, 0, vw, 0);
			to(dial.Frame, 'f', 2400, 480);
			N4.forEach(i => { to(dial['Ch ' + i], 'c ' + i, 2480 + i * 80, 480); to(dial['Ease ' + i], 'e ' + i, 2480 + i * 80, 510); });
			P.hi = 3;
			N4.forEach(i => to(dial['Resp ' + i], 'r ' + i, 2480 + i * 80, 540));
			{ const sn = P.obj('snapshot~', 2820, 600), ph = P.obj('prepend hit', 2820, 630); P.link(this._g, 7, sn, 0); P.link(this._hit, 1, sn, 0); P.link(sn, 0, ph, 0); P.link(ph, 0, vw, 0); }
			P.hi = false;
			// Add / Delete / Clear: act on the press, then the button goes back off
			[['Add', 'add'], ['Delete', 'del'], ['Clear', 'clear']].forEach(([k, m], j) => {
				const x = 2400 + j * 120, sl = P.obj('sel 1', x, 560), tb = P.obj('t b b', x, 590), mm = P.msg(m, x, 620),
					dl = P.obj('delay 150', x + 50, 620), z = P.msg('0', x + 50, 650);
				P.link(ctl[k], 0, sl, 0); P.link(sl, 0, tb, 0); P.link(tb, 1, mm, 0); P.link(mm, 0, vw, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, z, 0); P.link(z, 0, ctl[k], 0);
			});
			// script out: nk to gen~, frame from a click, dials following the keyframe under Frame
			const rt = P.obj('route nk frame set', 2400, 700), rs = P.obj('route 1 2 3 4', 2500, 730), pn = P.obj('prepend nk', 2400, 730);
			P.link(vw, 0, rt, 0); P.link(rt, 0, pn, 0); P.link(pn, 0, this._g, 0); P.link(rt, 1, dial.Frame, 0); P.link(rt, 2, rs, 0);
			N4.forEach(i => { const ps = P.obj('prepend set', 2500 + (i - 1) * 80, 760); P.link(rs, i - 1, ps, 0); P.link(ps, 0, dial['Ch ' + i], 0); });
			// position from the engine
			const sn = P.obj('snapshot~ 33', 2700, 600), pp = P.obj('prepend p', 2700, 630); P.link(this._g, 4, sn, 0); P.link(sn, 0, pp, 0); P.link(pp, 0, vw, 0);
			// keyframes saved with the set
			P.add({ maxclass: 'newobj', text: 'pattr kfstore @bindto view', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
				patching_rect: [2700, 700, 180, 22], varname: 'kfstore', parameter_enable: 1,
				saved_attribute_attributes: { valueof: { parameter_longname: 'kfstore', parameter_shortname: 'kfstore', parameter_type: 3, parameter_invisible: 1 } } });
		}
	};
	if (audio) { C.R.Thresh = [d(310, 114), null]; C.R['Trig Len'] = [[530, 120, 48, 15], null]; }
	else Object.assign(C.R, { lbl_tr: [[304, 111, 54, 16], null], 'Trig Len': [[306, 127, 48, 15], null], 'Trig Note': [[306, 146, 48, 15], null] });
	C.R['Depth T'] = [[582, 120, 74, 15], null];
	N4.forEach(i => {
		C.R['Resp ' + i] = [[56 + (i - 1) * 48, 126, 44, 15], null];
		C.R['Ch ' + i] = [d(56 + (i - 1) * 48, 20), null];
		C.R['Ease ' + i] = [[56 + (i - 1) * 48, 72, 44, 15], null];
	});
	mapSlots(C);
	return C;
}
const KEYFRAMER_MIDI = keyframerMod('midi'), KEYFRAMER_AUDIO = keyframerMod('audio');

// =====================================================================================
// common build
// =====================================================================================
// =====================================================================================
// cex_mod_Euclid: four euclidean rhythms that follow Live, every hit moves one output
//   (cex_mod_Euclid/other/euclid.genexpr, our own engine). Outputs: the four rhythms, 0..1.
//   Same two versions as the other modulators (MIDI: Restart on the notes; Audio: on the transients).
// =====================================================================================
const EU_RATES = ['1/32', '1/16T', '1/16', '1/8T', '1/8', '1/4T', '1/8D', '1/4', '1/2', '1/1'], EU_SHAPES = ['Gate', 'Decay', 'Ramp', 'Random', 'Stairs'];
const EU = { Rate: [2, 2, 4, 3], Steps: [16, 12, 8, 13], Fill: [5, 7, 3, 4], Rotate: [0, 2, 1, 0], Chance: [100, 100, 100, 100],
	Shape: [0, 1, 2, 3], Attack: [0, 2, 0, 30], Length: [50, 150, 100, 100] };
function euclidMod(kind) {
	const audio = kind === 'audio', tag = audio ? 'Audio' : 'MIDI', N4 = [1, 2, 3, 4], COLS = [AMBER, TEAL, PURPLE, BLUE];
	const OPT = { Rate: [0, 0, { enum: EU_RATES, menu: true }], Steps: [1, 32, { int: true, unit: 0, numbox: true }], Fill: [0, 32, { int: true, unit: 0, numbox: true }],
		Rotate: [0, 31, { int: true, unit: 0, numbox: true }], Chance: [0, 100, { unit: 5, numbox: true }], Shape: [0, 0, { enum: EU_SHAPES, menu: true }],
		Attack: [0, 2000, { unit: 2, exp: 3, numbox: true }], Length: [5, 800, { unit: 5, exp: 2, numbox: true }] };
	const X = { Rate: [36, 50], Steps: [90, 44], Fill: [138, 44], Rotate: [186, 44], Chance: [234, 46], Shape: [284, 58], Attack: [346, 54], Length: [404, 54] };
	const row = n => N4.map(i => n + ' ' + i);
	const C = {
		name: 'cex_' + (audio ? 'audio' : 'midi') + '_Euclid', p: audio ? 'ea' : 'em', dir: 'cex_mod_Euclid', kind: audio ? 'thru' : 'midi', type: audio ? 'aaaa' : 'mmmm', W: 800, euclid: true,
		DIALS: [].concat(
			...Object.keys(EU).map(n => N4.map(i => [n + ' ' + i, n + ' ' + i, OPT[n][0], OPT[n][1], EU[n][i - 1], OPT[n][2]])),
			[['Swing', 'Swing', 0, 100, 0, { unit: 5, color: AMBER }], ['Amount', 'Amount', 0, 1, 1, { color: TEAL }], ['Smooth', 'Smooth', 0, 2000, 0, { unit: 2, exp: 3, color: PURPLE }]],
			audio ? [['Thresh', 'Thresh', -60, 0, -30, { unit: 4, color: RED }]] : [], MAP_DIALS),
		TABS: [['Restart', ['Bar', audio ? 'Audio' : 'Note', 'Off'], 0], ['Link', ['Off', '1+2', '1-2', '1\u00d72'], 0]],
		TOGGLES: N4.map(i => ['On ' + i, 'On ' + i, String(i), 1, COLS[i - 1]]).concat([['Freeze', 'Freeze', 'Freeze', 0, AMBER]]),
		EXTRA_KEYS: ['Freeze'],
		BANKS: [['Fill · Rotate', row('Fill').concat(row('Rotate'))], ['Steps · Rate', row('Steps').concat(row('Rate'))], ['Shape · Chance', row('Shape').concat(row('Chance'))],
			['Attack · Length', row('Attack').concat(row('Length'))], ['Map · Clock', row('Depth').concat(['Amount', 'Swing', 'Smooth', 'Restart'])],
			['Mute · Link', row('On').concat(['Link', 'Freeze'], audio ? ['Thresh'] : [])]],
		R: {
			panBG: [[0, 0, 800, 169], [0, 0, 800, 169]],
			panE: [[2, 2, 462, 165], null], panC: [[466, 2, 142, 165], null], panM: [[610, 2, 188, 165], null],
			panV: [null, [2, 2, 172, 165]], panP: [null, [176, 2, 312, 165]], panO: [null, [490, 2, 142, 165]], panS: [null, [634, 2, 164, 165]],
			lbl_e: [[8, 3, 120, 16], null], lbl_c: [[472, 3, 60, 16], null], lbl_m: [[616, 3, 60, 16], null], lbl_rs: [[470, 21, 46, 16], null], lbl_lk: [[470, 124, 30, 16], null],
			lbl_p: [null, [182, 3, 160, 16]], lbl_o: [null, [496, 3, 80, 16]], lbl_s: [null, [640, 3, 80, 16]],
			Restart: [[514, 21, 88, 15], null], Link: [[498, 124, 104, 15], null],
			Swing: [[audio ? 467 : 472, 42, audio ? 36 : 42, 48], null], Amount: [[audio ? 501 : 516, 42, audio ? 38 : 42, 48], null], Smooth: [[audio ? 538 : 560, 42, audio ? 36 : 42, 48], null],
			Freeze: [[472, 100, 63, 18], [496, 131, 64, 16]], resetb: [[539, 100, 63, 18], [562, 131, 64, 16]], scatb: [null, [496, 150, 130, 14]],
			ring: [null, [7, 5, 162, 159]], fad: [null, [182, 20, 302, 145]], scope: [null, [496, 21, 130, 84]], snapui: [null, [640, 24, 152, 98]],
			UI: [[754, 4, 38, 14], [754, 4, 38, 14]], Launchpad: [[472, 146, 130, 16], [640, 146, 152, 17]]
		},
		LABELS: [['lbl_e', 'Euclid · ' + tag, AMBER], ['lbl_c', 'Clock', GREY_TXT], ['lbl_m', 'Map', GREY_TXT], ['lbl_rs', 'Restart', GREY_TXT], ['lbl_lk', 'Link', GREY_TXT],
			['lbl_p', 'Performance · ' + tag, AMBER], ['lbl_o', 'Outputs', GREY_TXT], ['lbl_s', 'Snapshots', GREY_TXT]].concat(Object.keys(X).map(n => ['hd_' + n, n, GREY_TXT])),
		lp: {
			top: N4.map(i => ({ type: 'toggle', key: 'On_' + i, color: ['orange', 'teal', 'purple', 'blue'][i - 1] })).concat([{ type: 'toggle', key: 'Freeze', color: 'blue' },
				{ type: 'press', key: 'Reset', color: 'orange' }, { type: 'press', key: 'Scatter', color: 'purple' }, { type: 'cycle', key: 'Restart', n: 3, colors: ['teal', 'orange', 'dim'] }]),
			fader: { key: 'Amount', min: 0, max: 1 }, rates: EU_RATES.length, cur: { Amount: 1, Freeze: 0, Restart: 0 }
		},
		scripts: { extra: ['tidescope', 'tidemap', 'eucstate', 'eucview', 'eucfad'] },
		engine(P, dial, ctl, pin) {
			const raw = (text, ni, no, x, y) => P.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no, outlettype: new Array(no).fill(''), patching_rect: [x, y, text.length * 7 + 12, 22] });
			this._raw = raw;
			const g = this._g = genBox(P, fs.readFileSync(path.join(ROOT, 'cex_mod_Euclid', 'other', 'euclid.genexpr'), 'utf8'), 1, 8, 20, 400);
			P.link(modGate(P, dial, ctl, pin, audio), 0, g, 0);
			const send = (src, name, x, y, pre) => { const p = P.obj('prepend ' + name, x, y); if (pre) { const e = raw(pre, 1, 1, x, y - 25); P.link(src, 0, e, 0); src = e; } P.link(src, 0, p, 0); P.link(p, 0, g, 0); };
			const RB = 'expr ' + '(($i1==0)*0.125+($i1==1)/6.+($i1==2)*0.25+($i1==3)/3.+($i1==4)*0.5+($i1==5)*2./3.+($i1==6)*0.75+($i1==7)+($i1==8)*2.+($i1==9)*4.)';
			[['Rate', 'd', RB], ['Steps', 'n'], ['Fill', 'k'], ['Rotate', 'r'], ['Chance', 'c'], ['Shape', 's'], ['Attack', 'a'], ['Length', 'l']].forEach(([n, q, pre], j) =>
				N4.forEach(i => send(dial[n + ' ' + i], q + i, 20 + (i - 1) * 110 + j * 460, 340, pre)));
			N4.forEach(i => send(ctl['On ' + i], 'm' + i, 20 + (i - 1) * 110, 370));
			send(ctl.Restart, 'rst', 500, 370); send(ctl.Link, 'lnk', 600, 370); send(ctl.Freeze, 'frz', 700, 370); send(dial.Swing, 'swg', 800, 370); send(dial.Smooth, 'smo', 900, 370);
			// Live's position, all the values of one reading together
			const lb = P.obj('loadbang', 1200, 20), on = P.msg('1', 1200, 45), me = raw('metro 10', 2, 1, 1200, 70), tp = raw('transport', 2, 9, 1200, 100),
				pk = raw('pack 0 0. 0. 0. 4 4 0 0.', 8, 1, 1200, 150), us = P.obj('unpack 4 4', 1300, 125), tl = raw('t l l l l l', 1, 5, 1200, 180);
			P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, tp, 0);
			P.link(tp, 7, pk, 7); P.link(tp, 6, pk, 6); P.link(tp, 5, us, 0); P.link(us, 0, pk, 4); P.link(us, 1, pk, 5); P.link(tp, 4, pk, 3); P.link(tp, 2, pk, 2); P.link(tp, 1, pk, 1); P.link(tp, 0, pk, 0);
			P.link(pk, 0, tl, 0);
			[['play', 'expr $i7'], ['bt', 'expr $f8/480.'], ['bs', 'expr floor(($f8/480.-($f2-1.)*4./$f6-$f3/480.)*8.+0.5)/8.'], ['bpb', 'expr $f5*4./$f6'], ['bps', 'expr $f4/60.']].forEach(([n, e], i) => {
				const x = raw(e, 1, 1, 1200 + i * 130, 210), p = P.obj('prepend ' + n, 1200 + i * 130, 235); P.link(tl, i, x, 0); P.link(x, 0, p, 0); P.link(p, 0, g, 0); });
			modOuts(C, P, dial, sigOf(P, dial.Amount, 1040, 430), c => ({ id: g, port: c }));
			return [];
		},
		extras(P, dial, ctl, place) {
			modExtras(C, P, dial, ctl, place, null, null);
			const st = this._st = raw('v8 ' + C.p + '_eucstate.js', 1, 7), g = this._g;
			function raw(t, a, b) { return C._raw(t, a, b, 2400, 400); }
			const view = (v, w, h, y) => place(P.namebox(P.v8ui(C.p + '_eucview.js', 0, 2400, y, w, h), v), v);
			N4.forEach(i => { C.R['strip' + i] = [[36, 51 + (i - 1) * 33, 422, 10], null]; P.link(st, i - 1, view('strip' + i, 422, 10, 440 + i * 20), 0); });
			P.link(st, 4, view('ring', 162, 159, 560), 0);
			const fd = place(P.namebox(P.v8ui(C.p + '_eucfad.js', 1, 2600, 560, 302, 145), 'fad'), 'fad');
			[['Steps', 'n'], ['Fill', 'k'], ['Rotate', 'r'], ['Rate', 'd']].forEach(([n, q], j) => N4.forEach(i => {
				const p = P.obj('prepend ' + q + ' ' + (i - 1), 2400 + j * 110, 200 + i * 25); P.link(dial[n + ' ' + i], 0, p, 0); P.link(p, 0, st, 0); if (q !== 'd') P.link(p, 0, fd, 0); }));
			N4.forEach(i => { const p = P.obj('prepend on ' + (i - 1), 2840, 200 + i * 25); P.link(ctl['On ' + i], 0, p, 0); P.link(p, 0, st, 0); });
			const pl = P.obj('prepend link', 2840, 330); P.link(ctl.Link, 0, pl, 0); P.link(pl, 0, st, 0);
			const sn = [0, 1, 2, 3].map(c => { const s = P.obj('snapshot~ 33', 2400 + c * 90, 340); P.link(g, 4 + c, s, 0); return s; }), pk = P.obj('pack 0. 0. 0. 0.', 2400, 365), pn = P.obj('prepend now', 2500, 365);
			sn.forEach((s, c) => P.link(s, 0, pk, c)); P.link(pk, 0, pn, 0); P.link(pn, 0, st, 0);
			[['resetb', 'Reset', 'reset'], ['scatb', 'Scatter', 'scatter']].forEach(([v, t, m], i) => {
				const b = P.btn(t, 2900, 400 + i * 60, 64, 16), tb = P.obj('t b', 2980, 400 + i * 60), ms = P.msg(m, 3020, 400 + i * 60);
				place(P.namebox(b, v), v); P.link(b, 0, tb, 0); P.link(tb, 0, ms, 0); P.link(ms, 0, st, 0); });
			P.link(st, 5, g, 0);
			this._fd = fd;
			// the Map slots have more room here: name above, depth below
			N4.forEach(n => {
				const y = 24 + (n - 1) * 35, id = v => P.boxes.find(b => b.box.varname === v).box.id;
				C.R['map' + n] = [[616, y, 24, 15], null]; C.R['name' + n] = [[643, y - 2, 152, 18], null]; C.R['Depth ' + n] = [[646, y + 16, 58, 15], null];
				['map' + n, 'name' + n, 'Depth ' + n].forEach(v => place(id(v), v));
				P.get(id('name' + n)).patching_rect[2] = 152;
			});
		},
		finish(P, o) {   // faders, Scatter and the Launchpad reach the dials through the same route
			P.link(this._fd, 0, o.rr, 0); P.link(this._st, 6, o.rr, 0); P.link(o.rr, o.other, this._st, 0);
		}
	};
	if (audio) C.R.Thresh = [[573, 42, 36, 48], null];
	Object.keys(X).forEach(n => {
		C.R['hd_' + n] = [[X[n][0] - 2, 17, X[n][1] + 4, 16], null];
		N4.forEach(i => { C.R[n + ' ' + i] = [[X[n][0], 33 + (i - 1) * 33, X[n][1], 15], null]; });
	});
	N4.forEach(i => { C.R['On ' + i] = [[8, 33 + (i - 1) * 33, 24, 15], [496 + (i - 1) * 33, 110, 31, 17]]; C.R['Depth ' + i] = [[646, 40 + (i - 1) * 35, 58, 15], null]; });
	return C;
}
const EUCLID_MIDI = euclidMod('midi'), EUCLID_AUDIO = euclidMod('audio');

function device(C) {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: C.W || DEVICE_W });
	C.LAYOUT = {};
	const place = (id, k) => {
		const [a, b] = C.R[k];
		const box = P.get(id);
		box.varname = box.varname || k;
		box.presentation = 1;
		box.presentation_rect = a || b;
		if (!a) box.hidden = 1;
		C.LAYOUT[box.varname] = [a, b, -1];
		return id;
	};
	Object.keys(C.R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		P.hi = k === 'panMat' || k === 'panFlow' ? 3 : k === 'panM2';
		const p = P.panel(20 + i * 70, 1000);
		P.hi = false;
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(P.namebox(p, k), k);
	});
	const midi = C.kind === 'midi';
	const pin = midi ? null : P.obj(C.pin || 'plugin~ 1 2', 20, 20), po = midi ? null : P.obj('plugout~ 1 2', 20, 940);
	// controls
	const dial = {}, ctl = {}, NEW = C.NEW || [], NEW3 = C.NEW3 || [];   // NEW: controls added by a v2 (NEW3: by a v3, also in NEW)
	const hiOf = n => NEW3.includes(n) ? 3 : NEW.includes(n);
	C.DIALS.forEach((dd, i) => {
		const [name, short, min, max, init, opts] = dd;
		P.hi = hiOf(name);
		const id = P.dial(name, short, min, max, init, 1300 + (i % 8) * 60, 1000 + Math.floor(i / 8) * 70, opts);
		place(id, name);
		dial[name] = id;
	});
	C.TABS.forEach(([n, items, init, lines], i) => { P.hi = hiOf(n); ctl[n] = place(P.tab(n, n, items, init, 1300 + i * 130, 1160, 120, 16, 0, lines || 1), n); });
	C.TOGGLES.forEach(([n, short, label, init, col], i) => {
		P.hi = hiOf(n);
		ctl[n] = place(P.toggle(n, short, label, init, 1300 + i * 80, 1190, 60, 16), n);
		if (col) P.get(ctl[n]).oncolor = col;
	});
	P.hi = false;
	C.ctl = ctl;
	const wet = C.engine(P, dial, ctl, pin, po);
	if (C.kind === 'thru') { P.link(pin, 0, po, 0); P.link(pin, 1, po, 1); }
	else if (!midi && C.kind !== 'own') outStage(P, dial, pin, wet, po, 900);   // 'own': the engine mixes and drives plugout~
	C.extras(P, dial, ctl, place);
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 660, 20, 42, 15, 1); place(ui, 'UI');
	const lay = P.obj('v8 ' + C.p + '_layout.js', 660, 80), pl = P.obj('prepend layout', 660, 50);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	C.LABELS.concat(C.LABELS2 || []).forEach(([k, t, c], i) => { P.hi = i >= C.LABELS.length; place(P.namebox(P.comment(t, 1200, 1300 + i * 24, 120, { textcolor: c }), k), k); });
	P.hi = 3;
	(C.LABELS3 || []).forEach(([k, t, c], i) => place(P.namebox(P.comment(t, 1340, 1300 + i * 24, 120, { textcolor: c }), k), k));
	P.hi = false;
	if (C.MODE) layoutModes(C, P, ctl, lay);
	if (C.afterLabels) C.afterLabels(P);
	// parameter banks (Live / Roto-Control)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	C.BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	// Launchpad Mini MK3 through the Live API
	const lpOn = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 2600, 20, 76, 16, 1);
	place(lpOn, 'Launchpad');
	const lp = P.obj('v8 ' + C.p + '_launchpad.js', 2600, 160);
	const td = P.obj('live.thisdevice', 2600, 60), ini = P.msg('init', 2600, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 2700, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 2800, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	// stored parameters: their values go to the script (snapshots, LEDs) and come back on recall
	const NOSNAP = C.NOSNAP || [];
	const SNAP = C.TABS.map(t => t[0]).concat(C.TOGGLES.map(t => t[0]).filter(n => !C.EXTRA_KEYS.includes(n)), C.DIALS.map(x => x[0]))
		.filter(n => !NOSNAP.includes(n)).sort((a, b) => (NEW.includes(a) + NEW3.includes(a)) - (NEW.includes(b) + NEW3.includes(b)));   // v2 controls last, then v3
	C.OLD_KEYS = SNAP.length - SNAP.filter(n => NEW.includes(n)).length;
	C.V2_KEYS = SNAP.length - SNAP.filter(n => NEW3.includes(n)).length;
	const ALL = SNAP.concat(C.EXTRA_KEYS, NOSNAP);
	C.KEYS = SNAP.map(key);
	const rr = P.obj('route ' + ALL.map(key).join(' '), 2600, 260);
	P.get(rr).patching_rect[2] = 900;
	P.link(lp, 0, rr, 0);
	ALL.forEach((n, i) => {
		const id = ctl[n] || dial[n];
		P.hi = hiOf(n);
		const pp = P.obj('prepend param ' + key(n), 2600 + (i % 6) * 150, 320 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.hi = false;
	P.link(lp, 2, ui, 0);
	// on-screen snapshot pads (layout B)
	const su = P.v8ui(C.p + '_snaps.js', 1, 2600, 600, 104, 100); place(P.namebox(su, 'snapui'), 'snapui');
	P.link(lp, 3, su, 0); P.link(su, 0, lp, 0);
	// the 40 snapshots are saved with the Live set (pattr as a hidden "blob" parameter)
	const pa = P.add({ maxclass: 'newobj', text: 'pattr ' + C.p + '_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [2600, 520, 100, 22], varname: C.p + '_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 2600, 550);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	if (C.finish) C.finish(P, { rr, lp, other: ALL.length });   // other: the outlet of rr for what is not a parameter
	applyTheme(P);
	return P;
}

// two faces of the same panel, chosen by a tab (cex_mod_Keyframer: Frames | Poly).
// C.FACES[varname] = 0 or 1 (seen only with that mode) or [rect A, rect B] (its place with mode 1)
function layoutModes(C, P, ctl, lay) {
	for (const [k, v] of Object.entries(C.FACES)) {
		const e = C.LAYOUT[k];
		if (!e) throw new Error('layoutModes: ' + k);
		if (Array.isArray(v)) C.LAYOUT[k] = [e[0], e[1], -1, v[0], v[1]];
		else { e[2] = v; if (v) P.boxes.find(b => b.box.varname === k).box.hidden = 1; }
	}
	P.hi = true;
	const pm = P.obj('prepend mode', 760, 50); P.link(C.modeFrom ? C.modeFrom(P, ctl) : ctl[C.MODE], 0, pm, 0); P.link(pm, 0, lay, 0);
	P.hi = false;
}

function writeAmxd(C, P) {
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, C.name, path.join(ROOT, C.dir));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	// 'aaaa' = audio effect
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from(C.type || 'aaaa'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(ROOT, C.dir, C.name + '.amxd'), buf);
	fs.writeFileSync(path.join(ROOT, C.dir, '_debug_' + C.name + '.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log(C.name + ': written ' + C.name + '.amxd (' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines)');
}

// Launchpad script of the v2 modulators: CFG.scene = toggles on the right column, pads of type "cycle",
// and snapshots saved with v1 (CFG.oldKeys values each, the new ones start from CFG.newInit)
function launchpadV2(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('launchpadV2: ' + a); s = s.replace(a, () => b); };
	rep('// Right column (top to bottom): 1 layout A/B, 7 Clear (B), 8 Save (B)', '// Right column (top to bottom): 1 layout A/B, 2-6 the toggles of CFG.scene, 7 Clear (B), 8 Save (B)');
	rep('	if (layout === 1 && i === 7) holdSave', '	if (CFG.scene[i]) { if (vel > 0) outlet(0, CFG.scene[i].key, cur[CFG.scene[i].key] ? 0 : 1); return; }\n	if (layout === 1 && i === 7) holdSave');
	rep('		if (layout === 1 && i === 6) c = holdClear', '		if (CFG.scene[i]) c = cur[CFG.scene[i].key] ? C.white : C[CFG.scene[i].color + "Dim"];\n		if (layout === 1 && i === 6) c = holdClear');
	rep('drawTop(); drawFader(); if (layout === 0) drawLower(); break;', 'drawTop(); drawFader(); drawScenes(); if (layout === 0) drawLower(); break;');
	rep('	else if (t.type === "press")', '	else if (t.type === "cycle") { if (vel > 0) outlet(0, t.key, ((cur[t.key] || 0) + 1) % t.n); }\n	else if (t.type === "press")');
	rep('		if (t) {\n', '		if (t && t.type === "cycle") c = C[t.colors[cur[t.key] || 0]];\n		else if (t) {\n');
	rep('	snaps = new Array(NSLOT).fill(null);\n	for', '	snaps = new Array(NSLOT).fill(null);\n	if (a.length === NSLOT * CFG.oldKeys) {   // saved with v1: the new values are added\n		const b = [];\n		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * CFG.oldKeys, (i + 1) * CFG.oldKeys).concat(CFG.newInit));\n		a = b;\n	}\n	for');
	return s;
}

// v3 (cex_audio_ModalFx): snapshots saved with v2 (CFG.v2Keys values each), and buttons of the right column that
// go to the next value (CFG.scene[i].n values, the LED white when not 0)
function launchpadV3(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('launchpadV3: ' + a); s = s.replace(a, () => b); };
	rep('	if (CFG.scene[i]) { if (vel > 0) outlet(0, CFG.scene[i].key, cur[CFG.scene[i].key] ? 0 : 1); return; }',
		'	if (CFG.scene[i]) { const sc = CFG.scene[i]; if (vel > 0) outlet(0, sc.key, sc.n ? ((cur[sc.key] || 0) + 1) % sc.n : cur[sc.key] ? 0 : 1); return; }');
	rep('		a = b;\n	}\n', '		a = b;\n	} else if (a.length === NSLOT * CFG.v2Keys) {   // saved with v2\n		const b = [];\n		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * CFG.v2Keys, (i + 1) * CFG.v2Keys).concat(CFG.newInit.slice(CFG.v2Keys - CFG.oldKeys)));\n		a = b;\n	}\n');
	return s;
}

// Launchpad script of cex_mod_Euclid: in layout A rows 2-5 = Fill of the 4 rhythms, rows 6-8 = Rotate, Steps and
// Rate one step down or up (two columns for each rhythm). Layout B as the others: 16-step fader and 40 snapshots.
function launchpadEuclid(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('launchpadEuclid: ' + a); s = s.replace(a, () => b); };
	rep('//   rows 2-3   16-step fader for CFG.fader (left to right, row 2 then row 3)\n//   rows 4-8   layout A: XY pad 8x5 for CFG.xy (x = columns, y = rows, bottom = minimum)\n//              layout B: 40 snapshots',
		'//   layout A   rows 2-5: Fill of rhythms 1-4 (left = few hits, right = all the steps)\n//              rows 6-8: Rotate, Steps, Rate one step down | up, two columns for each rhythm\n//   layout B   rows 2-3: 16-step fader for CFG.fader; rows 4-8: 40 snapshots');
	rep('// ---------- input ----------', `// ---------- layout A ----------
const RC = [[C.orange, C.darkOrange], [C.teal, C.tealDim], [C.purple, C.purpleDim], [C.blue, C.blueDim]];
let lit = {};                          // only the LEDs that change are sent
function eucPad(x, y) {
	if (y < 5) { const n = cur["Steps_" + y]; outlet(0, "Fill_" + y, Math.max(1, Math.round((x + 1) / 8 * n))); return; }
	const i = (x >> 1) + 1, up = x & 1 ? 1 : -1;
	if (y === 5) { const n = cur["Steps_" + i]; outlet(0, "Rotate_" + i, (cur["Rotate_" + i] + up + n) % n); }
	else if (y === 6) outlet(0, "Steps_" + i, Math.max(1, Math.min(32, cur["Steps_" + i] + up)));
	else outlet(0, "Rate_" + i, Math.max(0, Math.min(CFG.rates - 1, cur["Rate_" + i] + up)));
}
function drawEuc() {
	for (let y = 1; y < 8; y++) for (let x = 0; x < 8; x++) {
		const i = y < 5 ? y - 1 : x >> 1;
		led(x, y, RC[i][y < 5 ? (Math.round((x + 1) / 8 * cur["Steps_" + y]) <= cur["Fill_" + y] || cur["Fill_" + y] >= cur["Steps_" + y] ? 0 : 1) : 1 - (x & 1)]);
	}
}

// ---------- input ----------`);
	rep('	if (y < 3) {', '	if (layout === 0) { if (vel > 0) eucPad(x, y); return; }\n	if (y < 3) {');
	rep('	else if (t.type === "press")', '	else if (t.type === "cycle") { if (vel > 0) outlet(0, t.key, ((cur[t.key] || 0) + 1) % t.n); }\n	else if (t.type === "press")');
	rep('		if (t) {\n', '		if (t && t.type === "cycle") c = C[t.colors[cur[t.key] || 0]];\n		else if (t) {\n');
	rep('drawLower(); drawScenes(); break;\n		case "param"', 'drawFader(); drawLower(); drawScenes(); break;\n		case "param"');
	rep('function drawFader() {\n	if (!mat) return;', 'function drawFader() {\n	if (!mat || layout === 0) return;');
	rep('function drawLower() {\n	if (!mat) return;', 'function drawLower() {\n	if (!mat) return;\n	if (layout === 0) { drawEuc(); return; }');
	rep('function led(x, y, c) { if (mat) mat.call("send_value", x, y, c); }', 'function led(x, y, c) {\n	if (!mat || lit[x + y * 8] === c) return;\n	lit[x + y * 8] = c;\n	mat.call("send_value", x, y, c);\n}');
	rep('	drawAll();\n}', '	lit = {};\n	drawAll();\n}');
	s = s.replace(/	const px = Math[^\n]*\n	const py = [^\n]*\n/, '');
	rep('		if (layout === 0) c = (x === px && y === py) ? C.amber : (x === px || y === py) ? C.purpleDim : C.dim;\n		else {\n			const i = (y - Y0) * 8 + x;\n			c = i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim;\n		}', '		const i = (y - Y0) * 8 + x;\n		c = i === curSnap ? C.amber : snaps[i] ? C.snap : C.dim;');
	rep('	if (layout === 0) {\n		outlet(0, CFG.xy.x.key, fromNorm(CFG.xy.x, x / 7));\n		outlet(0, CFG.xy.y.key, fromNorm(CFG.xy.y, (7 - y) / YN));\n	} else snapPad', '	snapPad');
	return s;
}

// XY pad of cex_mod_RandomMod v3: a hollow dot where Evolve has taken the two controls
function xyGhost(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('xyGhost: ' + a); s = s.replace(a, () => b); };
	rep('// Inlet 0: setx v |', '// Inlet 0: ghost <show 0/1> <x> <y> (where Evolve has taken them) | setx v |');
	rep('let tx = CFG.x,', 'let gh = 0, gx = 0, gy = 0;\nlet tx = CFG.x,');
	rep('	g.set_source_rgba(C[0], C[1], C[2], 1);\n	g.ellipse(', '	if (gh) {\n		g.set_source_rgba(0.37, 0.72, 0.85, 1);\n		g.set_line_width(1);\n		g.move_to(x, y); g.line_to(px(gx), py(gy)); g.stroke();\n		g.set_source_rgba(0.11, 0.11, 0.11, 1);\n		g.ellipse(px(gx) - 4.5, py(gy) - 4.5, 9, 9); g.fill();\n		g.set_source_rgba(0.37, 0.72, 0.85, 1);\n		g.set_line_width(1.6);\n		g.ellipse(px(gx) - 4.5, py(gy) - 4.5, 9, 9); g.stroke();\n	}\n	g.set_source_rgba(C[0], C[1], C[2], 1);\n	g.ellipse(');
	return s + '\nfunction ghost(on, x, y) { gh = on; gx = x; gy = y; mgraphics.redraw(); }\n';
}

function writeScript(C, tpl, out, cfg) {
	let s = fs.readFileSync(path.join(TPL, tpl), 'utf8').replace(/__P__/g, C.p).replace(/__DEV__/g, C.name);
	if (tpl === 'launchpad.js' && C.NEW) s = launchpadV2(s);
	if (tpl === 'launchpad.js' && C.NEW3) s = launchpadV3(s);
	if (tpl === 'launchpad.js' && C.euclid) s = launchpadEuclid(s);
	if (tpl === 'xy.js' && C.flow) s = xyGhost(s);
	if (tpl === 'tidescope.js' && C.euclid) s = s.replace('mid = lh * c + lh / 2, amp = lh / 2 - 3', 'mid = lh * c + lh - 3, amp = lh - 6').replace('(values -1..1', '(values 0..1');
	if (tpl === 'launchpad.js' && C.lp.alt) s = s.replace(/CFG\.fader/g, 'face().fader').replace(/CFG\.xy/g, 'face().xy').replace(/\] \|\| face\(\)\.xy/g, '] ?? face().xy')
		.replace('let ready = 0,', '// CFG.alt: the fader and the XY pad when the tab CFG.alt.key is on 1\nfunction face() { return CFG.alt && cur[CFG.alt.key] ? CFG.alt : CFG; }\n\nlet ready = 0,');
	if (tpl === 'launchpad.js' && C.lp.alt && C.lp.alt.when) s = s.replace('CFG.alt && cur[CFG.alt.key] ?', 'CFG.alt && cur[CFG.alt.key] && cur[CFG.alt.when[0]] === CFG.alt.when[1] ?');
	if (tpl === 'tidemap.js' && C.TRIG) s = s.replace('ids = [0, 0, 0, 0], listening = [0, 0, 0, 0]', 'ids = [0, 0, 0, 0, 0], listening = [0, 0, 0, 0, 0]   /* slot 5: the trigger */').replace(/i > 3/g, 'i > 4').replace(/< 4;/g, '< 5;');
	if (tpl === 'tidemap.js' && C.quant) s = s.replace('s.length > 20 ? s.slice(0, 19)', 's.length > 15 ? s.slice(0, 14)').replace('d.length > 9) d = d.slice(0, 8)', 'd.length > 6) d = d.slice(0, 5)');
	if (cfg) s = s.replace(/\/\/ <CONFIG>[\s\S]*\/\/ <\/CONFIG>/, '// <CONFIG> (written by other/genera_device.js)\nconst CFG = ' + JSON.stringify(cfg) + ';\n// </CONFIG>');
	if (tpl === 'layout.js' && C.MODE) {
		const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('layout.js: ' + a); s = s.replace(a, () => b); };
		rep('let lay = 0;', '// with a fourth and fifth value: the rects when the mode tab is on 1; third value 0/1: seen only in that mode\nlet lay = 0, face = 0;');
		rep('		const [a, b] = LAYOUT[name];\n		const r = lay ? b : a;', '		const e = LAYOUT[name], k = face && e.length > 3 ? 3 : 0;\n		const r = e[2] < 0 || e[2] === face ? e[k + lay] : null;');
		rep('function loadbang()', 'function mode(v) { face = v ? 1 : 0; apply(); }\nfunction loadbang()');
	}
	if (tpl === 'layout.js') {
		const body = Object.entries(C.LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
		s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	}
	fs.writeFileSync(path.join(ROOT, C.dir, out), s, 'utf8');
}

// starting values of the new controls, in the order of the snapshot list
function newInit(C) {
	const all = [].concat(C.TABS.map(t => [t[0], t[2]]), C.TOGGLES.map(t => [t[0], t[3]]), C.DIALS.map(d => [d[0], d[4]]));
	return C.KEYS.slice(C.OLD_KEYS).map(k => all.find(a => key(a[0]) === k)[1]);
}

function build(C) {
	fs.mkdirSync(path.join(ROOT, C.dir), { recursive: true });
	writeAmxd(C, device(C));
	const p = C.p;
	writeScript(C, 'layout.js', p + '_layout.js');
	if (C.scripts.xy) writeScript(C, 'xy.js', p + '_xy.js', C.scripts.xy);
	if (C.scripts.mix) writeScript(C, 'mix.js', p + '_mix.js', C.scripts.mix);
	if (C.scripts.xy2) writeScript(C, 'xy.js', p + '_xy2.js', C.scripts.xy2);
	if (C.scripts.mix2) writeScript(C, 'mix.js', p + '_mix2.js', C.scripts.mix2);
	writeScript(C, 'snaps.js', p + '_snaps.js', { n: 8, cols: 4 });
	C.scripts.extra.forEach(t => writeScript(C, t + '.js', p + '_' + t + '.js'));
	writeScript(C, 'launchpad.js', p + '_launchpad.js', Object.assign({ name: C.name, keys: C.KEYS }, C.NEW ? { oldKeys: C.OLD_KEYS, newInit: newInit(C) } : {}, C.NEW3 ? { v2Keys: C.V2_KEYS } : {}, C.lp));
	console.log(C.name + ': scripts written, layout table ' + Object.keys(C.LAYOUT).length + ' objects');
}

const which = process.argv[2];
if (!which || which === 'filter') build(FILTER);
if (!which || which === 'reverb') build(REVERB);
if (!which || which === 'modalfx') build(MODALFX);
if (!which || which === 'crossmod') build(CROSSMOD);
if (!which || which === 'spectral') build(SPECTRAL);
if (!which || which === 'tidemod') { build(TIDEMOD_MIDI); build(TIDEMOD_AUDIO); }
if (!which || which === 'randommod') { build(RANDOMMOD_MIDI); build(RANDOMMOD_AUDIO); }
if (!which || which === 'graindelay') build(GRAINDELAY);
if (!which || which === 'dynamics') build(DYNAMICS);
if (!which || which === 'segments') { build(SEGMENTS_MIDI); build(SEGMENTS_AUDIO); }
if (!which || which === 'keyframer') { build(KEYFRAMER_MIDI); build(KEYFRAMER_AUDIO); }
if (!which || which === 'euclid') { build(EUCLID_MIDI); build(EUCLID_AUDIO); }
