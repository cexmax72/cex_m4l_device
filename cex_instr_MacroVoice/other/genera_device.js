// genera_device.js - cex_instr_MacroVoice
// Generates the Max for Live instrument cex_instr_MacroVoice.amxd, the voice patch mv_voice.maxpat (for poly~)
// and the layout table in mv_layout.js. Usage:  node genera_device.js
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
		'vb.mi.plts~': [8, 3, [S, S, '']], 'poly~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], 'dbtoa': [1, 1], 'plugout~': [2, 2, [S, S]],
		'sel': [2, 2], 'delay': [2, 1], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { mv_voice: [1, 5], mv_alloc: [1, 1], mv_engine: [1, 2], mv_layout: [1, 0], mv_launchpad: [1, 5] };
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
const ENGINES = ['Virtual analog', 'Waveshaping', '2-op FM', 'Formant', 'Harmonic', 'Wavetable', 'Chord', 'Speech',
	'Swarm', 'Filtered noise', 'Particle', 'Inharmonic string', 'Modal resonator', 'Bass drum', 'Snare drum', 'Hi-hat',
	'VA + filter', 'Phase distortion', '6-op FM 1', '6-op FM 2', '6-op FM 3', 'Wave terrain', 'String machine', 'Chiptune'];
const TABS = [
	['VA', 'Shape', 'FM', 'Formnt', 'Harm', 'Wtable', 'Chord', 'Speech'],
	['Swarm', 'Noise', 'Partcl', 'String', 'Modal', 'Kick', 'Snare', 'Hihat'],
	['VA+F', 'PhDist', '6op 1', '6op 2', '6op 3', 'Terrn', 'StrMc', 'Chip']
];
// dials: [varname/longname, short name, min, max, initial, options, destination]
// destination: 'plts' = message to every vb.mi.plts~, 'voice' = mv_voice.js in every voice, 'main' = main patch
const DIALS = [
	['Freq', 'Freq', -24, 24, 0, { unit: 7, color: PURPLE }, 'voice:freq'],
	['Harmonics', 'Harmo', 0, 1, 0.5, { color: PURPLE }, 'plts:harmonics'],
	['Timbre', 'Timbre', 0, 1, 0.5, { color: PURPLE }, 'plts:timbre'],
	['Morph', 'Morph', 0, 1, 0.5, { color: PURPLE }, 'plts:morph'],
	['Glide', 'Glide', 0, 2000, 0, { unit: 2, exp: 2, color: PURPLE }, 'voice:glide'],
	['Bend', 'Bend', 0, 24, 2, { unit: 7, int: true, color: PURPLE }, 'main'],
	['FM Amount', 'FM amt', -1, 1, 0, { color: TEAL }, 'plts:freq_mod'],
	['Timbre Amount', 'Tim amt', -1, 1, 0, { color: TEAL }, 'plts:timbre_mod'],
	['Morph Amount', 'Mor amt', -1, 1, 0, { color: TEAL }, 'plts:morph_mod'],
	['Velocity', 'Velo', 0, 1, 0.8, { color: TEAL }, 'voice:velo'],
	['Decay', 'Decay', 0, 1, 0.5, {}, 'plts:decay,voice:decay'],
	['Colour', 'Colour', 0, 1, 0.5, {}, 'plts:lpg_colour'],
	['Out Aux', 'Out/Aux', 0, 1, 0, {}, 'xfade'],
	['Level', 'Level', -70, 6, -6, { unit: 4 }, 'main']
];
const BANKS = [
	['Voice', ['Engine', 'Freq', 'Harmonics', 'Timbre', 'Morph', 'FM Amount', 'Timbre Amount', 'Morph Amount']],
	['Gate/Out', ['Decay', 'Colour', 'Out Aux', 'Level', 'Glide', 'Velocity', 'Voices', 'Bend']]
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const R = {
	panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
	panA1: [[2, 2, 196, 165], null], panA2: [[202, 2, 216, 165], null], panA3: [[422, 2, 96, 165], null],
	panA4: [[522, 2, 52, 165], null], panA5: [[578, 2, 84, 165], null],
	panB1: [null, [2, 2, 150, 165]], panB2: [null, [156, 2, 140, 165]], panB3: [null, [300, 2, 104, 165]],
	panB4: [null, [408, 2, 254, 165]],
	engsel: [[8, 6, 184, 62], null],
	eng_name: [[6, 74, 190, 20], null],
	hint1: [[8, 98, 188, 16], [8, 116, 142, 16]], hint2: [[8, 116, 188, 16], [8, 132, 142, 16]],
	hint3: [[8, 134, 188, 16], [8, 148, 142, 16]],
	lbl_voice: [[208, 4, 60, 16], null], lbl_mod: [[426, 4, 80, 16], null], lbl_gate: [[526, 4, 46, 16], null],
	lbl_out: [[582, 4, 40, 16], null], lbl_voices: [[582, 80, 40, 15], null],
	Engine: [null, [8, 28, 138, 18]], eng_prev: [null, [8, 6, 22, 18]], eng_next: [null, [124, 6, 22, 18]],
	eng_count: [null, [34, 7, 88, 16]], eng_group: [null, [8, 48, 138, 16]], eng_map: [null, [8, 68, 138, 42]],
	xy: [null, [160, 6, 132, 156]], scope: [null, [304, 6, 96, 58]],
	Freq: [[208, 22, 50, 64], [412, 20, 44, 48]], Harmonics: [[260, 22, 50, 64], [462, 20, 44, 48]],
	Timbre: [[312, 22, 50, 64], null], Morph: [[364, 22, 50, 64], null],
	Glide: [[208, 104, 44, 48], [562, 92, 44, 48]], Bend: [[260, 104, 44, 48], [612, 92, 44, 48]],
	'FM Amount': [[424, 22, 44, 48], [512, 20, 44, 48]], 'Timbre Amount': [[470, 22, 44, 48], [562, 20, 44, 48]],
	'Morph Amount': [[424, 96, 44, 48], [612, 20, 44, 48]], Velocity: [[470, 96, 44, 48], [354, 68, 44, 48]],
	Decay: [[526, 22, 44, 48], [412, 92, 44, 48]], Colour: [[526, 76, 44, 48], [462, 92, 44, 48]],
	'Gate Mode': [[526, 132, 44, 30], [304, 124, 96, 16]],
	'Out Aux': [[580, 22, 40, 48], [304, 68, 44, 48]], Level: [[620, 22, 40, 48], [512, 92, 44, 48]],
	Voices: [[622, 80, 36, 15], [304, 146, 36, 15]], 'Poly Mono': [[582, 100, 76, 16], [344, 146, 56, 15]],
	UI: [[618, 4, 42, 15], [618, 4, 42, 15]],
	Launchpad: [[582, 124, 76, 16], [560, 4, 54, 15]]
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

// ---------- voice patch (poly~) ----------
function voicePatch() {
	const P = new Patcher([100, 100, 900, 620]);
	const inl = P.obj('in 1', 20, 20);   // inside poly~ messages arrive only through [in], not [inlet]
	const js = P.obj('v8 mv_voice.js', 20, 70);
	P.link(inl, 0, js, 0);
	const pl = P.obj('vb.mi.plts~', 20, 330);
	const ln = P.obj('line 60. 5', 20, 130), pn = P.obj('prepend note', 20, 160);
	P.link(js, 0, ln, 0); P.link(ln, 0, pn, 0); P.link(pn, 0, pl, 0);
	const ck = P.obj('line~', 160, 130);   // gate for the trigger inlet
	P.link(js, 1, ck, 0); P.link(ck, 0, pl, 6);
	const lv = P.obj('line~', 240, 130); P.link(js, 2, lv, 0); P.link(lv, 0, pl, 7);
	P.link(js, 3, pl, 7);
	const gl = P.obj('line~', 320, 130); P.link(js, 4, gl, 0);
	const lb = P.obj('loadbang', 400, 20), one = P.msg('1', 400, 50);
	P.link(lb, 0, one, 0); P.link(one, 0, pl, 6);
	// receives of the device-local parameters (--- = unique per device instance)
	let x = 460;
	const route = (snd, msgname, dest, inlet = 0) => {
		const r = P.obj('r ---' + snd, x, 220), p = P.obj('prepend ' + msgname, x, 250);
		P.link(r, 0, p, 0); P.link(p, 0, dest, inlet); x += 120;
	};
	route('engine', 'engine', pl);
	DIALS.forEach(d => d[6].split(',').forEach(t => {
		const [kind, m] = t.split(':');
		if (kind === 'plts') route(d[0].toLowerCase().replace(/ /g, '_'), m, pl);
	}));
	DIALS.forEach(d => d[6].split(',').forEach(t => {
		const [kind, m] = t.split(':');
		if (kind === 'voice') route(d[0].toLowerCase().replace(/ /g, '_'), m, js);
	}));
	route('gate_mode', 'mode', js);
	route('bend', 'bend', js);
	// Out/Aux crossfade: out + x * (aux - out), then velocity gain
	const xr = P.obj('r ---out_aux', 20, 390), xm = P.msg('$1 20', 20, 420), xl = P.obj('line~', 20, 450);
	P.link(xr, 0, xm, 0); P.link(xm, 0, xl, 0);
	const d = P.obj('-~', 160, 390), m = P.obj('*~', 160, 450), s = P.obj('+~', 160, 480), g = P.obj('*~', 160, 510);
	P.link(pl, 1, d, 0); P.link(pl, 0, d, 1);
	P.link(d, 0, m, 0); P.link(xl, 0, m, 1);
	P.link(m, 0, s, 0); P.link(pl, 0, s, 1);
	P.link(s, 0, g, 0); P.link(gl, 0, g, 1);
	const out = P.obj('out~ 1', 160, 560); P.link(g, 0, out, 0);
	const json = require(path.resolve(__dirname, '..', '..', 'riposo.js')).restPatch(P.toJSON(), { out: true });   // the engine rests when the voice is silent
	fs.writeFileSync(path.join(OUTDIR, 'mv_voice.maxpat'), JSON.stringify(json, null, '\t') + '\n', 'utf8');
	console.log('written mv_voice.maxpat');
}

// ---------- main device ----------
function device() {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: DEVICE_W });
	const snd = n => n.toLowerCase().replace(/ /g, '_');
	// panels
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => { const p = P.panel(20 + i * 70, 760); if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 }); place(P, P.name(p, k), k); });
	// MIDI, allocation, voices, output
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), pn = P.obj('prepend note', 20, 80);
	const al = P.obj('v8 mv_alloc.js', 20, 110), poly = P.obj('poly~ mv_voice 8', 20, 150);
	P.link(mi, 0, mp, 0); P.link(mp, 0, pn, 0); P.link(pn, 0, al, 0); P.link(al, 0, poly, 0);
	const xb = P.obj('xbendin', 160, 50), sub = P.obj('- 8192', 160, 80), dv = P.obj('/ 8192.', 160, 110),
		mul = P.obj('* 2.', 160, 140), sb = P.obj('s ---bend', 160, 170);
	P.link(mi, 0, xb, 0); P.link(xb, 0, sub, 0); P.link(sub, 0, dv, 0); P.link(dv, 0, mul, 0); P.link(mul, 0, sb, 0);
	const att = P.obj('*~ 0.5', 20, 200), lvl = P.obj('*~ 0.5', 20, 260), po = P.obj('plugout~ 1 2', 20, 300);
	P.link(poly, 0, att, 0); P.link(att, 0, lvl, 0); P.link(lvl, 0, po, 0); P.link(lvl, 0, po, 1);
	const db = P.obj('dbtoa', 120, 200), dm = P.msg('$1 20', 120, 230), dl = P.obj('line~', 120, 260);
	P.link(db, 0, dm, 0); P.link(dm, 0, dl, 0); P.link(dl, 0, lvl, 1);
	// dials
	const dial = {};
	DIALS.forEach((d, i) => {
		const [name, short, min, max, init, opts, dest] = d;
		const id = P.dial(name, short, min, max, init, 400 + (i % 7) * 60, 20 + Math.floor(i / 7) * 70, opts);
		place(P, id, name);
		dial[name] = id;
		if (dest !== 'main') { const s = P.obj('s ---' + snd(name), 400 + (i % 7) * 60, 70 + Math.floor(i / 7) * 70); P.link(id, 0, s, 0); }
	});
	P.link(dial.Bend, 0, mul, 1);
	P.link(dial.Level, 0, db, 0);
	// gate mode, voices, poly/mono, UI layout
	const gm = P.tab('Gate Mode', 'Gate', ['Ping', 'Hold'], 0, 400, 180, 44, 30, 0, 2);
	place(P, gm, 'Gate Mode');
	const sgm = P.obj('s ---gate_mode', 400, 220); P.link(gm, 0, sgm, 0);
	const vo = P.numbox('Voices', 'Voices', 1, 8, 6, 460, 180); place(P, vo, 'Voices');
	const pv = P.obj('prepend voices', 460, 220); P.link(vo, 0, pv, 0); P.link(pv, 0, al, 0);
	const pm = P.tab('Poly Mono', 'Mode', ['Poly', 'Mono'], 0, 560, 180, 76, 16); place(P, pm, 'Poly Mono');
	const pmm = P.obj('prepend mono', 560, 220); P.link(pm, 0, pmm, 0); P.link(pmm, 0, al, 0);
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 660, 180, 42, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 mv_layout.js', 660, 260), pl = P.obj('prepend layout', 660, 220);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	// engine: menu (the parameter) + tabs, map, texts kept in sync by mv_engine.js
	const em = P.menu('Engine', 'Engine', ENGINES, 0, 20, 400); place(P, em, 'Engine');
	const eng = P.obj('v8 mv_engine.js', 20, 470), pe = P.obj('prepend engine', 20, 430), se = P.obj('s ---engine', 160, 430);
	P.link(em, 0, pe, 0); P.link(pe, 0, eng, 0);
	const elb = P.obj('loadbang', 160, 470), edl = P.obj('delay 500', 160, 500), erd = P.msg('ready', 160, 530);
	P.link(elb, 0, edl, 0); P.link(edl, 0, erd, 0); P.link(erd, 0, eng, 0); P.link(em, 0, se, 0); P.link(eng, 0, em, 0);
	const rt = P.obj('route engsel map name group count hint1 hint2 hint3', 20, 510);
	P.link(eng, 1, rt, 0);
	const es = P.v8ui('mv_engsel.js', 1, 20, 560, 184, 62); place(P, P.name(es, 'engsel'), 'engsel');
	P.link(rt, 0, es, 0); P.link(es, 0, eng, 0);
	const map = P.v8ui('mv_map.js', 1, 820, 560, 138, 42); place(P, P.name(map, 'eng_map'), 'eng_map');
	P.link(rt, 1, map, 0); P.link(map, 0, eng, 0);
	const txt = (key, outIdx, extra) => {
		const c = P.comment('', 1000, 520 + outIdx * 24, 140, extra);
		place(P, P.name(c, key), key);
		if (outIdx >= 0) P.link(rt, outIdx, c, 0);
	};
	txt('eng_name', 2, { textcolor: LIGHT_TXT, fontsize: 13 });
	txt('eng_group', 3, { textcolor: GREY_TXT });
	txt('eng_count', 4, { textcolor: GREY_TXT, textjustification: 1 });
	txt('hint1', 5, { textcolor: GREY_TXT }); txt('hint2', 6, { textcolor: GREY_TXT }); txt('hint3', 7, { textcolor: GREY_TXT });
	const prev = P.lbutton('eng_prev', '◀', 20, 650), next = P.lbutton('eng_next', '▶', 60, 650);
	place(P, prev, 'eng_prev'); place(P, next, 'eng_next');
	const mprev = P.msg('prev', 20, 710), mnext = P.msg('next', 60, 710);
	const s1 = P.obj('t b', 20, 680), s2 = P.obj('t b', 60, 680);   // a click on live.text (button) sends a bang, not 1
	P.link(prev, 0, s1, 0); P.link(next, 0, s2, 0); P.link(s1, 0, mprev, 0); P.link(s2, 0, mnext, 0); P.link(mprev, 0, eng, 0); P.link(mnext, 0, eng, 0);
	// section labels (layout A)
	[['lbl_voice', 'Voice'], ['lbl_mod', 'Env mod'], ['lbl_gate', 'Gate'], ['lbl_out', 'Output'], ['lbl_voices', 'Voices']]
		.forEach(([k, t], i) => place(P, P.name(P.comment(t, 1200, 520 + i * 24, 80, { textcolor: GREY_TXT }), k), k));
	// XY pad (Timbre / Morph) and scope (layout B)
	const xy = P.v8ui('mv_xy.js', 1, 820, 400, 132, 132); place(P, P.name(xy, 'xy'), 'xy');
	const xr = P.obj('route timbre morph', 820, 540);
	P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Timbre, 0); P.link(xr, 1, dial.Morph, 0);
	const tp = P.obj('prepend timbre', 960, 400), mp2 = P.obj('prepend morph', 960, 430);
	P.link(dial.Timbre, 0, tp, 0); P.link(dial.Morph, 0, mp2, 0); P.link(tp, 0, xy, 0); P.link(mp2, 0, xy, 0);
	const sc = P.scope(20, 340); place(P, P.name(sc, 'scope'), 'scope'); P.link(att, 0, sc, 0);
	// parameter banks (Live / Roto-Control)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	// Launchpad Mini MK3 through the Live API (mv_launchpad.js)
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1300, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj('v8 mv_launchpad.js', 1300, 160);
	const td = P.obj('live.thisdevice', 1300, 60), ini = P.msg('init', 1300, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1400, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1500, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	const peng = P.obj('prepend engine', 1600, 60); P.link(em, 0, peng, 0); P.link(peng, 0, lp, 0);
	// stored parameters: their values go to the script (snapshot capture) and come back on recall
	const SNAP = [['Engine', em], ...DIALS.map(d => [d[0], dial[d[0]]]), ['Gate Mode', gm], ['Voices', vo], ['Poly Mono', pm]];
	const key = n => n.replace(/ /g, '_');
	const rr = P.obj('route ' + SNAP.map(([n]) => key(n)).join(' '), 1300, 260);
	P.link(lp, 2, rr, 0);
	SNAP.forEach(([n, id], i) => {
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.link(lp, 0, eng, 0); P.link(lp, 1, al, 0); P.link(lp, 4, ui, 0);
	// the 40 snapshots are saved with the Live set (pattr as a hidden "blob" parameter)
	const pa = P.add({ maxclass: 'newobj', text: 'pattr mv_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1300, 320, 100, 22], varname: 'mv_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1300, 350);
	P.link(lp, 3, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	applyTheme(P);
	return P;
}

function writeAmxd(P, file) {
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, 'cex_instr_MacroVoice', path.resolve(__dirname, '..'));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('iiii'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(OUTDIR, file), buf);
	// the same patch as .maxpat, to open and inspect it in Max without Live
	fs.writeFileSync(path.join(OUTDIR, '_debug_cex_instr_MacroVoice.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log('written', file);
}

function writeLayoutTable() {
	const f = path.join(OUTDIR, 'mv_layout.js');
	const src = fs.readFileSync(f, 'utf8');
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	const out = src.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	fs.writeFileSync(f, out, 'utf8');
	console.log('written layout table in mv_layout.js (' + Object.keys(LAYOUT).length + ' objects)');
}

voicePatch();
writeAmxd(device(), 'cex_instr_MacroVoice.amxd');
writeLayoutTable();
