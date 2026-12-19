// genera_device.js - cex_instr_ModalVoice
// Generates the Max for Live instrument cex_instr_ModalVoice.amxd, the voice patch mo_voice.maxpat (for poly~)
// and the layout table in mo_layout.js. Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from cex_instr_MacroVoice (via cex_instr_ShapeOsc).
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
		'*~': [2, 1, [S]], 'vb.mi.elmnts~': [16, 3, [S, S, '']], 'poly~': [1, 2, [S, S]], 'sig~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], '!/': [2, 1], 'minimum': [2, 1], 'dbtoa': [1, 1],
		'plugout~': [2, 2, [S, S]], 'sel': [2, nargs + 1], 'delay': [2, 1], 'gate': [2, 1], '>=': [2, 1],
		'pattr': [1, 3], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { mo_voice: [1, 3], mo_alloc: [1, 1], mo_layout: [1, 0], mo_launchpad: [1, 4] };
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
const AMBER = [0.94, 0.66, 0.12, 1], TEAL = [0.18, 0.7, 0.55, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];
const PURPLE = [0.69, 0.66, 0.93, 1];
const MODELS = ['Modal', 'String', 'Strings', 'Ominous'];
// what Geometry does in each model (text under the Model tabs in layout A)
const HINTS = [['Geometry:', 'plate to bell'], ['Geometry:', 'string stiffness'], ['Geometry:', 'string spread'], ['Dark FM', 'drone voice']];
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
const BANKS = [
	['Exciter', ['Bow', 'Blow', 'Strike', 'Contour', 'Flow', 'Mallet', 'Bow T', 'Strike T']],
	['Resonator', ['Geometry', 'Brightness', 'Damping', 'Position', 'Space', 'Blow T', 'Transp', 'Level']]
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const X3 = (x0, dx) => [x0, x0 + dx, x0 + 2 * dx];
const EA = X3(108, 58), RA = X3(304, 58), PA = X3(492, 60), RB = X3(486, 56);
const d = (x, y, h = 48) => [x, y, 44, h];
const R = {
	panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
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
	UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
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
	const el = P.obj('vb.mi.elmnts~', 20, 330);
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
	fs.writeFileSync(path.join(OUTDIR, 'mo_voice.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log('written mo_voice.maxpat');
}

// ---------- main device ----------
function device() {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: DEVICE_W });
	// panels
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => { const p = P.panel(20 + i * 70, 760); if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 }); place(P, P.name(p, k), k); });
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
		if (dest !== 'main') { const s = P.obj('s ---' + snd(name), 400 + (i % 7) * 60, 70 + Math.floor(i / 7) * 70); P.link(id, 0, s, 0); }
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
	[0, 1].forEach(j => {
		const hint = P.comment(HINTS[0][j], 20, 600 + j * 24, 86, { textcolor: GREY_TXT });
		place(P, P.name(hint, 'hint' + (j + 1)), 'hint' + (j + 1));
		HINTS.forEach((h, i) => { const m = P.msg('set ' + h[j], 20 + i * 180, 540 + j * 26); P.link(hs, i, m, 0); P.link(m, 0, hint, 0); });
	});
	// voices, UI layout
	const vo = P.numbox('Voices', 'Voices', 1, 4, 2, 600, 180); place(P, vo, 'Voices');
	const pv = P.obj('prepend voices', 600, 220); P.link(vo, 0, pv, 0); P.link(pv, 0, al, 0);
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 660, 180, 42, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 mo_layout.js', 660, 260), pl = P.obj('prepend layout', 660, 220);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	// section labels
	[['lbl_model', 'Model', AMBER], ['lbl_exc', 'Exciter', TEAL], ['lbl_res', 'Resonator', PURPLE], ['lbl_play', 'Play · Out', GREY_TXT],
		['lbl_voices', 'Voices', GREY_TXT], ['lbl_mix', 'Exciter mix', TEAL], ['lbl_xy', 'Geometry × Brightness', PURPLE],
		['lbl_resout', 'Resonator · Out', PURPLE]]
		.forEach(([k, t, c], i) => place(P, P.name(P.comment(t, 1200, 520 + i * 24, 120, { textcolor: c }), k), k));
	// exciter mixer (layout B): three faders that drive Bow, Blow and Strike
	const mx = P.v8ui('mo_mix.js', 1, 820, 600, 104, 140); place(P, P.name(mx, 'mix'), 'mix');
	const mr = P.obj('route Bow Blow Strike', 820, 760);
	P.link(mx, 0, mr, 0); P.link(mr, 0, dial.Bow, 0); P.link(mr, 1, dial.Blow, 0); P.link(mr, 2, dial.Strike, 0);
	['Bow', 'Blow', 'Strike'].forEach((n, i) => { const p = P.obj('prepend show ' + i, 960, 600 + i * 30); P.link(dial[n], 0, p, 0); P.link(p, 0, mx, 0); });
	// XY pad (Geometry / Brightness, layout B)
	const xy = P.v8ui('mo_xy.js', 1, 820, 400, 188, 140); place(P, P.name(xy, 'xy'), 'xy');
	const xr = P.obj('route x y', 820, 560);
	P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Geometry, 0); P.link(xr, 1, dial.Brightness, 0);
	const tp = P.obj('prepend setx', 1040, 400), cp = P.obj('prepend sety', 1040, 430);
	P.link(dial.Geometry, 0, tp, 0); P.link(dial.Brightness, 0, cp, 0); P.link(tp, 0, xy, 0); P.link(cp, 0, xy, 0);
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
	const key = n => n.replace(/ /g, '_');
	const rr = P.obj('route ' + KEYS.map(key).join(' '), 1300, 260);
	P.link(lp, 0, rr, 0);
	KEYS.forEach((n, i) => {
		const id = ctl[n] || dial[n];
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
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

voicePatch();
writeAmxd(device(), 'cex_instr_ModalVoice.amxd');
writeLayoutTable();
