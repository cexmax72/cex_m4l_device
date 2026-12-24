// genera_device.js - cex_instr_TideOsc and cex_instr_Wavetable (shared generator)
// Generates the two Max for Live instruments, their voice patches for poly~, the scripts (from
// other/templates) and the layout tables. Usage:  node genera_device.js [tide|wt|harm]   (no argument = all)
// WARNING: it overwrites the generated files. If you edit a device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from cex_instr_MacroVoice (via cex_instr_ModalVoice).
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const TPL = path.join(__dirname, 'templates');
const DEVICE_W = 664;
const REST = require(path.join(ROOT, 'riposo.js'));   // REST: true in a device = its engine is off while a voice is silent

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'in': [0, 1], 'out~': [1, 0], 'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1],
		't': [1, nargs], 'r': [0, 1], 's': [1, 0], 'line~': [2, 2, [S, 'bang']], 'unpack': [1, nargs],
		'*~': [2, 1, [S]], '-~': [2, 1, [S]], 'mtof~': [1, 1, [S]], 'cycle~': [2, 1, [S]],
		'adsr~': [5, 4, [S, S, '', '']], 'vb.mi.tds.osc~': [4, 1, [S]], 'vb.mi.sheep~': [7, 4, [S, S, S, S]], 'vb.mi.twobumps~': [7, 4, [S, S, S, S]], 'delay': [2, 1, ['bang']], '>': [2, 1], 'sig~': [1, 1, [S]],
		'poly~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '/': [2, 1], '*': [2, 1], 'dbtoa': [1, 1],
		'plugout~': [2, 2, [S, S]], 'sel': [2, nargs + 1], 'pattr': [1, 3],
		'live.thisdevice': [1, 3, ['bang', 'int', 'int']],
		'dspstate~': [1, 4, ['int', 'float', 'int', 'int']], 'if': [2, 1], 'scale': [6, 1],
		'phasor~': [2, 1, [S]], '+~': [2, 1, [S]], '+': [2, 1], 'zl.lookup': [2, 2], 'expr': [1, 1], 'counter': [5, 4], 'opendialog': [1, 2], 'send~': [1, 0], 'receive~': [1, 1, [S]],
		'cex.tide4~': [5, 4, [S, S, S, S]], 'snapshot~': [2, 1], 'selector~': [nargs > 0 ? +w[1] + 1 : 2, 1, [S]], 'triangle~': [2, 1, [S]],
		'noise~': [1, 1, [S]], 'sah~': [2, 1, [S]], '<~': [2, 1, [S]]
	};
	if (c === 'v8') {
		const n = { _voice: [1, 3], _alloc: [1, 1], _layout: [1, 0], _launchpad: [1, 4], _lfosync: [1, 3], _tables: [1, 2], _adwav: [1, 3], _harmshuffle: [1, 4], _output: [1, 6], _pathview: [1, 0] };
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
	add(box) {
		// hi: objects added by a v2 get ids from 1001, so the v1 ones keep theirs (mappings in saved sets)
		// hi 3: objects added by a v3, from 2001; hi 4: Octave, from 3001
		box.id = 'obj-' + (this.hi === 4 ? 3000 + (this.nhi4 = (this.nhi4 || 0) + 1) : this.hi === 3 ? 2000 + (this.nhi3 = (this.nhi3 || 0) + 1) : this.hi ? 1000 + (this.nhi = (this.nhi || 0) + 1) : ++this.n);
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
	tab(name, short, items, init, x, y, w, h, vis = 0, lines = 1) {
		return this.add({ maxclass: 'live.tab', numinlets: 1, numoutlets: 3, outlettype: ['', '', 'float'],
			parameter_enable: 1, num_lines_patching: lines, num_lines_presentation: lines,
			patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, items.length - 1, init, 9,
				{ parameter_enum: items, parameter_invisible: vis }) } });
	}
	// small number with its name inside (custom unit)
	numbox(name, short, min, max, init, x, y, w, h) {
		return this.add({ maxclass: 'live.numbox', themed: true, numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 0, min, max, init, 9, { parameter_units: name + ' %.2f' }) } });
	}
	// small number box with its name inside: cents added to every octave (tuning of the keys, in the voice allocator)
	octbox(x, y) {
		return this.add({ maxclass: 'live.numbox', themed: true, numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 52, 15], varname: 'Octave',
			saved_attribute_attributes: { valueof: this.valueof('Octave', 'Octave', 1, -20, 20, 0, 9, { parameter_units: 'Oct %+d ct' }) } });
	}
	menu(name, short, items, init, x, y, w, h) {
		return this.add({ maxclass: 'live.menu', numinlets: 1, numoutlets: 3, outlettype: ['', '', 'float'],
			parameter_enable: 1, patching_rect: [x, y, w, h], varname: name,
			saved_attribute_attributes: { valueof: this.valueof(name, short, 2, 0, items.length - 1, init, 9,
				{ parameter_enum: items }) } });
	}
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
			// a dial that is switched off by "active 0" (dimoff): darker than when on
			if (b.dimoff) { delete b.dimoff; b.needlecolor = T.track; }   // (textcolor is used in both states: it stays as it is)
		} else if (b.maxclass === 'live.tab' || b.maxclass === 'live.text') {
			both('bgcolor', T.ctrl); both('bgoncolor', T.amber); both('textcolor', T.text); both('textoncolor', T.onText);
			b.bordercolor = T.ctrl; b.focusbordercolor = T.amber;
		} else if (b.maxclass === 'live.menu' || (b.maxclass === 'live.numbox' && b.themed)) {
			both('bgcolor', T.ctrl); both('textcolor', T.text);
			if (b.themed) { delete b.themed; both('slidercolor', TEAL); b.tricolor = T.text; b.bordercolor = T.ctrl; b.focusbordercolor = T.amber; }
		}
	}
}

const AMBER = [0.94, 0.66, 0.12, 1], TEAL = [0.18, 0.7, 0.55, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], PURPLE = [0.69, 0.66, 0.93, 1];
const TEAL_UI = [0.36, 0.79, 0.65];
const d = (x, y, h = 48) => [x, y, 42, h];
// LFO of a voice: [phasor~ @lock 1] gets Hz or a note value (8n, 8nt...) from [r ---lfor];
// returns [sine, cosine] (cycle~ driven by the phase, the second a quarter turn later)
function lfoPair(P, x, y) {
	const r = P.obj('r ---lfor', x, y - 30), ph = P.obj('phasor~ 0.3 @lock 1', x, y);
	const c1 = P.obj('cycle~ 0.', x, y + 60), q = P.obj('+~ 0.25', x + 80, y + 30), c2 = P.obj('cycle~ 0.', x + 80, y + 60);
	P.link(r, 0, ph, 0); P.link(ph, 0, c1, 1); P.link(ph, 0, q, 0); P.link(q, 0, c2, 1);
	return [c1, c2, ph];
}
// v2 devices with Chord or Unison: the voice gets "place <pan> <gain> <offset>" from chordalloc.js
// (voice script outlets 3 and 4 = left and right gain, 5 = offset) and has two outputs
function stereoOut(P, js, src, x, y) {
	[0, 1].forEach(c => {
		const l = P.obj('line~ 1.', x + 60 + c * 160, y - 30), g = P.obj('*~', x + c * 160, y), o = P.obj('out~ ' + (c + 1), x + c * 160, y + 40);
		P.link(js, 3 + c, l, 0); P.link(src, 0, g, 0); P.link(l, 0, g, 1); P.link(g, 0, o, 0);
	});
}
const UNI_SCENE = n => ({ 1: { key: 'Unison', color: 'teal', n }, 4: { page: [['Detune', 0, 50], ['Width', 0, 1], ['Offset', 0, 1]], color: 'teal' } });
// names of the 21 ratio sets of Tides 2 (Shift -10..10), for a C: below 0 the other notes are lower
const SHIFT_NAMES = ['C-C-C-C', 'C-C-F-Ab', 'C-C-F-C', 'C-F-Bb-Eb', 'C-F-C-F', 'C-G-F-C', 'C-Ab-F-C', 'C-Ab-G-F', 'C-Bb-Ab-F',
	'Unison-flat', 'Unison', 'Unison-sharp', 'C-D-E-G', 'C-E-F-G', 'C-E-G-C', 'C-F-G-C', 'C-G-C-G', 'C-G-D-A', 'C-C-G-C', 'C-C-G-E', 'C-C-C-C'];
// the v2 panel on the right (116 px, the same in both layouts)
const XR = {
	panX: [666, 2, 116, 165], lbl_x: [672, 4, 60, 16], Chord: [736, 5, 40, 15], chordname: [672, 27, 104, 18], Shift: d(703, 50),
	Unison: [718, 5, 58, 15]
};
function xrects(C) {
	const r = { panX: XR.panX, lbl_x: XR.lbl_x };
	if (C.XP.kind === 'motion') Object.assign(r, { UI: [739, 4, 40, 15], wave: [669, 21, 110, 28], drop: [669, 51, 76, 16], Open: [747, 51, 32, 16],
		Damp: d(677, 70), Width: d(729, 70), Drift: d(677, 119), lbl_root: [726, 126, 48, 16], root: [726, 140, 48, 18] });
	else if (C.XP.kind === 'stereo') Object.assign(r, { UI: [737, 4, 42, 15], Width: d(676, 21), widthhint: [666, 69, 62, 14], Walk: d(728, 21), Unison: [672, 87, 50, 16], Detune: d(728, 71),
		lbl_auto: [669, 122, 110, 15], 'Auto Shuffle': [669, 138, 110, 15] });
	else if (C.XP.kind === 'chord' && C.XP.phase) Object.assign(r, { Chord: [670, 19, 108, 15], chordname: [672, 37, 104, 18], Shift: d(703, 56), Detune: d(677, 108), Width: d(729, 108) });
	else if (C.XP.kind === 'chord') Object.assign(r, { Chord: XR.Chord, chordname: XR.chordname, Shift: XR.Shift, Detune: d(677, 108), Width: d(729, 108) });
	else Object.assign(r, { Unison: C.XP.items.length === 2 ? [732, 5, 44, 15] : XR.Unison, Detune: d(703, 40), Width: d(677, 104), Offset: d(729, 104) });
	for (const k in r) C.R[k] = [r[k], r[k]];
	C.R.panBG = [[0, 0, C.W, 169], [0, 0, C.W, 169]];
}
function xpanel(C, P, dial, ctl, place, al) {
	P.hi = true;
	if (C.XP.kind === 'motion') { motionPanel(C, P, ctl, place); P.hi = false; return; }
	if (C.XP.kind === 'stereo') { stereoPanel(C, P, dial, ctl, place, al); P.hi = false; return; }
	const chord = C.XP.kind === 'chord';
	place(P.namebox(P.comment(chord ? (C.XP.phase ? 'Output' : 'Chord') : 'Unison', 1200, 1000, 80, { textcolor: TEAL }), 'lbl_x'), 'lbl_x');
	if (chord) {
		// v3 (C.XP.phase): Chord is a tab Off / Chord / Phase (same parameter, 0 and 1 as before)
		ctl.Chord = C.XP.phase ? P.tab('Chord', 'Output', ['Off', 'Chord', 'Phase'], 0, 400, 1000, 108, 15, 0, 1)
			: P.toggle('Chord', 'Chord', 'On', 0, 400, 1000, 40, 15);
		place(ctl.Chord, 'Chord');
		const pc = P.obj('prepend chord', 400, 1030), ad = P.obj('+ 10', 560, 1030), pt = P.obj('prepend type', 560, 1060);
		P.link(pc, 0, al, 0);
		if (!C.XP.phase) { P.link(ctl.Chord, 0, pc, 0); P.link(dial.Shift, 0, ad, 0); }
		P.link(ad, 0, pt, 0); P.link(pt, 0, al, 0);
		const zl = P.obj('zl.lookup ' + SHIFT_NAMES.join(' '), 560, 1090), ps = P.obj('prepend set', 560, 1120);
		const nm = P.comment('C-E-G-C', 560, 1150, 104, { textcolor: THEME.value, fontsize: 12, textjustification: 1 });
		place(P.namebox(nm, 'chordname'), 'chordname');
		P.link(ad, 0, zl, 0); P.link(zl, 0, ps, 0); P.link(ps, 0, nm, 0);
		if (C.XP.phase) {
			P.hi = 3;
			const oj = P.obj('v8 ' + C.p + '_output.js', 400, 1200);
			[[ctl.Chord, 'mode'], [dial.Shift, 'shift'], [dial['LFO To Shift'], 'depth']].forEach(([o, m], i) => { const q = P.obj('prepend ' + m, 400 + i * 90, 1170); P.link(o, 0, q, 0); P.link(q, 0, oj, 0); });
			C.OUTJS = oj;
			const s3 = P.obj('s ---tphase', 400, 1240), s4 = P.obj('s ---tshift', 490, 1240);
			P.link(oj, 0, pc, 0); P.link(oj, 1, ad, 0); P.link(oj, 2, nm, 0); P.link(oj, 3, s3, 0); P.link(oj, 4, s4, 0); P.link(oj, 5, dial.Detune, 0);
			P.get(dial.Detune).dimoff = 1;
			// Width also opens the four copies of Phase in the voices
			const sw = P.obj('s ---width', 580, 1240); P.link(dial.Width, 0, sw, 0);
			P.hi = true;
		}
	} else {
		ctl.Unison = P.tab('Unison', 'Unison', C.XP.items, 0, 400, 1000, 48, 15); place(ctl.Unison, 'Unison');
		if (C.XP.alloc) { const pc = P.obj('prepend chord', 400, 1030); P.link(ctl.Unison, 0, pc, 0); P.link(pc, 0, al, 0); }
		else { const ex = P.obj('expr int(pow(2\\,$i1))', 400, 1030), s = P.obj('s ---unison', 400, 1060); P.link(ctl.Unison, 0, ex, 0); P.link(ex, 0, s, 0); }
	}
	P.hi = false;
}
// v3 (cex_instr_TideOsc): one LFO for all the voices, in the main patch: [r ---lfor] (so_lfosync.js) -> phasor~,
// five shapes, [send~ ---<p>lfo] to the voices; sampled every 30 ms for the LFO > Shift of the chords
function lfoMain3(C, P, dial, ctl, place) {
	P.hi = 3;
	place(P.namebox(P.comment('LFO', 1300, 1200, 40, { textcolor: PURPLE }), 'lbl_lfo'), 'lbl_lfo');
	['Shift moves the', 'chord or the phase'].forEach((s, i) => place(P.namebox(P.comment(s, 1300, 1230 + i * 20, 100, { textcolor: GREY_TXT }), 'lfohint' + i), 'lfohint' + i));
	ctl['LFO Wave'] = P.tab('LFO Wave', 'LFO Wave', ['Sine', 'Tri', 'Saw', 'Sq', 'S&H'], 0, 1300, 1260, 136, 16, 0, 1);
	place(ctl['LFO Wave'], 'LFO Wave');
	const lr = P.obj('r ---lfor', 1300, 1300), ph = P.obj('phasor~ 1. @lock 1', 1300, 1330);
	P.link(lr, 0, ph, 0);
	const q = P.obj('+~ 0.75', 1300, 1360), sn = P.obj('cycle~ 0.', 1300, 1390), tr = P.obj('triangle~ 0.5', 1390, 1390),
		sw = P.obj('*~ 2.', 1480, 1390), sw2 = P.obj('-~ 1.', 1480, 1420), sq = P.obj('<~ 0.5', 1570, 1390), sq2 = P.obj('*~ -2.', 1570, 1420),
		sq3 = P.obj('+~ 1.', 1570, 1450), no = P.obj('noise~', 1660, 1360), sh = P.obj('sah~ 0.5', 1660, 1390);
	P.link(ph, 0, q, 0); P.link(q, 0, sn, 1); P.link(ph, 0, tr, 0); P.link(ph, 0, sw, 0); P.link(sw, 0, sw2, 0);
	P.link(ph, 0, sq, 0); P.link(sq, 0, sq2, 0); P.link(sq2, 0, sq3, 0); P.link(no, 0, sh, 0); P.link(ph, 0, sh, 1);
	const sel = P.obj('selector~ 5 1', 1300, 1490), p1 = P.obj('+ 1', 1200, 1460), snd = P.obj('send~ ---' + C.p + 'lfo', 1300, 1520);
	P.link(ctl['LFO Wave'], 0, p1, 0); P.link(p1, 0, sel, 0);
	[sn, tr, sw2, sq3, sh].forEach((o, i) => P.link(o, 0, sel, i + 1));
	P.link(sel, 0, snd, 0);
	const sp = P.obj('snapshot~ 30', 1450, 1520), pl = P.obj('prepend lfo', 1450, 1550);
	P.link(sel, 0, sp, 0); P.link(sp, 0, pl, 0); P.link(pl, 0, C.OUTJS, 0);
	const pic = P.v8ui(C.p + '_lfopic.js', 0, 1300, 1580, 38, 17); place(P.namebox(pic, 'lfopic'), 'lfopic');
	const pp = P.obj('prepend shape', 1300, 1550); P.link(ctl['LFO Wave'], 0, pp, 0); P.link(pp, 0, pic, 0);
}

// cex_instr_HarmOsc v2: Width (Main on one side, Perm on the other), Walk, Unison, Auto Shuffle
function stereoPanel(C, P, dial, ctl, place, al) {
	place(P.namebox(P.comment('Stereo', 1200, 1000, 60, { textcolor: TEAL }), 'lbl_x'), 'lbl_x');
	place(P.namebox(P.comment('Auto Shuffle', 1200, 1030, 110, { textcolor: GREY_TXT }), 'lbl_auto'), 'lbl_auto');
	const ht = P.comment('', 1200, 1060, 62, { textcolor: AMBER, fontsize: 9, textjustification: 1 });
	place(P.namebox(ht, 'widthhint'), 'widthhint');
	ctl.Unison = P.toggle('Unison', 'Unison', 'Unison', 0, 400, 1000, 50, 16); place(ctl.Unison, 'Unison');
	const pc = P.obj('prepend chord', 400, 1030); P.link(ctl.Unison, 0, pc, 0); P.link(pc, 0, al, 0);
	// the allocator marks the two copies with pan -1 and 1: the voice mirrors the sides of the second one
	const td = P.obj('live.thisdevice', 260, 1000), sp = P.msg('spread 1', 260, 1030); P.link(td, 0, sp, 0); P.link(sp, 0, al, 0);
	ctl['Auto Shuffle'] = P.menu('Auto Shuffle', 'AutoShuf', ['Off', 'Note', '1/1', '1/2', '1/4', '1/8', '1/16'], 0, 500, 1000, 110, 15);
	place(ctl['Auto Shuffle'], 'Auto Shuffle');
	const js = P.obj('v8 ' + C.p + '_harmshuffle.js', 500, 1100);
	[[ctl['Auto Shuffle'], 'auto'], [dial.Main, 'main'], [dial.Perm, 'perm'], [dial.Width, 'width'], [ctl.Unison, 'unison']].forEach(([o, k], i) => {
		const p = P.obj('prepend ' + k, 500 + i * 100, 1050); P.link(o, 0, p, 0); P.link(p, 0, js, 0);
	});
	const ph = P.obj('phasor~ 4n @lock 1', 500, 1130), g = genBox(P, harmCode('auto'), 1, 1, 500, 1160), s = P.obj('send~ ---hoauto', 500, 1190), sn = P.obj('s ---autonote', 700, 1130);
	P.link(js, 0, ph, 0); P.link(js, 1, g, 0); P.link(ph, 0, g, 0); P.link(g, 0, s, 0); P.link(js, 2, sn, 0); P.link(js, 3, ht, 0);
}
const harmCode = f => fs.readFileSync(path.join(ROOT, 'cex_instr_HarmOsc', 'other', f + '.genexpr'), 'utf8').replace(/\r/g, '');
// voice script of cex_instr_HarmOsc v2
function voiceHarm(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('voiceHarm: ' + a); s = s.replace(a, () => b); };
	rep('outlets = 3;', 'outlets = 7;');
	rep('velo 0..1\n', 'velo 0..1\n//          | place <pan -1..1> <gain> <offset> | width 0..1 | autonote 0/1\n');
	rep('2 mod trigger (1, 0 = release)\n', '2 mod trigger (1, 0 = release)\n//          3 Main left and Perm right, 4 Main right and Perm left, 5 the centre: gains, "<target> <ms>" for [line~]\n//          6 req <n>: a Shuffle at this note (Auto Shuffle = Note)\n');
	rep('let gateOn = 0;\n', 'let gateOn = 0, side = 1, gain = 1, widthAmt = 0, autoOn = 0, req = 0;\n');
	rep('	gateOn = 1;\n', '	if (autoOn) outlet(6, "req", ++req);\n	gateOn = 1;\n');
	rep('function loadbang()', '// equal power: with Width 0 both gains are 1, as in v1\nfunction gains() {\n	outlet(3, gain * Math.sqrt(1 + side * widthAmt), 10);\n	outlet(4, gain * Math.sqrt(1 - side * widthAmt), 10);\n	outlet(5, gain, 10);\n}\nfunction place(p, g) { side = p > 0 ? -1 : 1; gain = g; gains(); }\nfunction width(v) { widthAmt = Math.max(0, Math.min(1, v)); gains(); }\nfunction autonote(v) { autoOn = v; }\nfunction loadbang()');
	return s;
}
// cex_instr_Additive v2: Damp, Width and Drift (dials), and WAV -> spectrum (drop or Open: adwav.js)
function motionPanel(C, P, ctl, place) {
	place(P.namebox(P.comment('Motion', 1200, 1000, 60, { textcolor: PURPLE }), 'lbl_x'), 'lbl_x');
	place(P.namebox(P.comment('Root', 1200, 1030, 48, { textcolor: GREY_TXT, textjustification: 1 }), 'lbl_root'), 'lbl_root');
	const root = P.comment('-', 1200, 1060, 48, { textcolor: THEME.value, fontsize: 12, textjustification: 1 });
	place(P.namebox(root, 'root'), 'root');
	const wb = P.add({ maxclass: 'newobj', text: 'buffer~ ---adwav 10 2', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'],
		patching_rect: [400, 1000, 150, 22], varname: 'adwavbuf' });
	const js = P.obj('v8 ' + C.p + '_adwav.js', 400, 1200);
	const toJs = (src, word, x, y) => { const p = P.obj('prepend ' + word, x, y); P.link(src, 0, p, 0); P.link(p, 0, js, 0); };
	const fl = P.msg('fileloaded', 400, 1030); P.link(wb, 1, fl, 0); P.link(fl, 0, js, 0);
	const td = P.obj('live.thisdevice', 560, 1000), tb = P.obj('t b b', 560, 1030), bm = P.msg('buf ---adwav', 640, 1060),
		dl = P.obj('delay 300', 560, 1060), im = P.msg('init', 560, 1090);
	P.link(td, 0, tb, 0); P.link(tb, 1, bm, 0); P.link(bm, 0, js, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, im, 0); P.link(im, 0, js, 0);
	toJs(ctl.Edit, 'edit', 760, 1000);
	// in Live live.drop must be a parameter (type 4, file) to receive drops
	const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop WAV',
		decodemode: 0, patching_rect: [860, 1000, 76, 16], varname: 'drop',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Drop file', parameter_shortname: 'Drop', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
	place(dr, 'drop'); toJs(dr, 'drop', 860, 1030);
	const op = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
		mode: 0, text: 'Open', patching_rect: [960, 1000, 32, 16], varname: 'Open' });
	place(op, 'Open');
	const ot = P.obj('t b', 960, 1030), od = P.obj('opendialog WAVE AIFF', 960, 1060);   // the button sends a bang
	P.link(op, 0, ot, 0); P.link(ot, 0, od, 0); toJs(od, 'openfile', 960, 1090);
	const rt = P.obj('route legend root replace', 400, 1240), pl = P.obj('prepend legend', 400, 1270), pr = P.obj('prepend set', 520, 1270), pf = P.obj('prepend replace', 640, 1270);
	P.link(js, 0, rt, 0); P.link(rt, 0, pl, 0); P.link(pl, 0, dr, 0); P.link(rt, 1, pr, 0); P.link(pr, 0, root, 0); P.link(rt, 2, pf, 0); P.link(pf, 0, wb, 0);
	P.link(js, 1, ctl.editor, 0);
	const wv = P.v8ui(C.p + '_adpeaks.js', 0, 800, 1240, 110, 28); place(P.namebox(wv, 'wave'), 'wave');
	P.link(js, 2, wv, 0);
}
// voice script of the devices with chordalloc.js
function voicePlace(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('voicePlace: ' + a); s = s.replace(a, () => b); };
	rep('outlets = 3;', 'outlets = 6;');
	rep('velo 0..1\n', 'velo 0..1\n//          | place <pan -1..1> <gain> <offset>\n');
	rep('2 mod trigger (1, 0 = release)\n', '2 mod trigger (1, 0 = release)\n//          3, 4 left and right gain, 5 offset, "<target> <ms>" for [line~]\n');
	rep('function loadbang()', 'function place(p, g, o) {\n	outlet(3, g * Math.sqrt(1 - p), 10);\n	outlet(4, g * Math.sqrt(1 + p), 10);\n	outlet(5, o * 0.5, 10);\n}\nfunction loadbang()');
	return s;
}
const DIV_LABELS = ['1/1', '1/2', '1/4', '1/8', '1/16', '1/32', '1/2T', '1/4T', '1/8T', '1/16T', '1/2D', '1/4D', '1/8D'];
const snd = n => n.toLowerCase().replace(/ /g, '_');
const key = n => n.replace(/ /g, '_');

// dials: [varname/longname, short name, min, max, initial, options, destination]
// destination: 'voice' = [r ---<name>] inside every voice, 'main' = main patch, 'alloc' = voice allocator
const PLAY = [
	['Fine', 'Fine', -100, 100, 0, { unit: 0, int: true }, 'voice'],
	['Transp', 'Transp', -24, 24, 0, { unit: 7, int: true }, 'voice'],
	['Glide', 'Glide', 0, 2000, 0, { unit: 2, exp: 2 }, 'voice'],
	['Bend', 'Bend', 0, 24, 2, { unit: 7, int: true }, 'main'],
	['Velo', 'Velo', 0, 1, 0.5, {}, 'voice'],
	['Voices', 'Voices', 1, 4, 4, { unit: 0, int: true }, 'alloc'],
	['Level', 'Level', -70, 6, -6, { unit: 4 }, 'main']
];
const AMP = [
	['Attack', 'Attack', 0, 5000, 2, { unit: 2, exp: 3 }, 'voice'],
	['Decay', 'Decay', 1, 5000, 300, { unit: 2, exp: 3 }, 'voice'],
	['Sustain', 'Sustain', 0, 1, 0.7, {}, 'voice'],
	['Release', 'Release', 1, 10000, 400, { unit: 2, exp: 3 }, 'voice']
];

// =====================================================================================
// cex_instr_TideOsc
// =====================================================================================
const C_P = 'to';   // prefix of cex_instr_TideOsc (send~ of its LFO)
const TIDE = {
	name: 'cex_instr_TideOsc', p: 'to', dir: 'cex_instr_TideOsc',
	// v2: Chord (one note plays the four ratios of Tides 2, one voice each: chordalloc.js)
	// v3: Output Off / Chord / Phase (cex.tide4~: four copies of the wave shifted in phase), one LFO for all the voices
	REST: true, XP: { kind: 'chord', alloc: '16 4 ji', voices: 16, phase: true }, W: 936, LFO3: true,
	NEW: [['Chord', 0], ['Shift', 4], ['Detune', 0], ['Width', 0.6],
		['LFO Rate', 1], ['LFO Wave', 0], ['LFO To Shape', 0], ['LFO To Slope', 0], ['LFO To Smooth', 0], ['LFO To Shift', 0], ['Octave', 0]],
	OCT: [[549, 4, 52, 15], [549, 4, 52, 15]],
	NEW3: ['LFO Rate', 'LFO Wave', 'LFO To Shape', 'LFO To Slope', 'LFO To Smooth', 'LFO To Shift'],
	DIALS: [
		['Shape', 'Shape', 0, 1, 0.5, { color: TEAL }, 'voice'],
		['Slope', 'Slope', 0, 1, 0.5, { color: TEAL }, 'voice'],
		['Smooth', 'Smooth', 0, 1, 0.5, { color: TEAL }, 'voice'],
		['Mod Attack', 'Attack', 0, 5000, 2, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Mod Decay', 'Decay', 1, 5000, 300, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Mod Amt', 'Mod Amt', 0, 1, 1, { color: PURPLE }, 'voice'],
		['Shape Mod', '> Shape', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Slope Mod', '> Slope', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Smooth Mod', '> Smooth', -1, 1, 0.3, { color: PURPLE }, 'voice'],
		...AMP, ...PLAY,
		['Shift', 'Shift', -10, 10, 4, { unit: 0, int: true, color: TEAL, v2: true }, 'chord'],
		['Detune', 'Detune', 0, 50, 0, { unit: 9, units: '%.0f ct', color: TEAL, v2: true }, 'alloc:detune'],
		['Width', 'Width', 0, 1, 0.6, { color: TEAL, v2: true }, 'alloc:spread'],
		['LFO Rate', 'Rate', 0.01, 20, 1, { unit: 3, exp: 3, color: PURPLE, v3: true }, 'main'],
		['LFO To Shape', 'Shape', -1, 1, 0, { color: PURPLE, v3: true }, 'voice'],
		['LFO To Slope', 'Slope', -1, 1, 0, { color: PURPLE, v3: true }, 'voice'],
		['LFO To Smooth', 'Smooth', -1, 1, 0, { color: PURPLE, v3: true }, 'voice'],
		['LFO To Shift', 'Shift', -1, 1, 0, { color: PURPLE, v3: true }, 'voice']
	],
	BANKS: [
		['Wave · Mod', ['Shape', 'Slope', 'Smooth', 'Mod Amt', 'Mod Attack', 'Mod Decay', 'Shape Mod', 'Smooth Mod']],
		['Amp · Out', ['Attack', 'Decay', 'Sustain', 'Release', 'Slope Mod', 'Transp', 'Glide', 'Level']],
		['Chord', ['Chord', 'Shift', 'Detune', 'Width', 'Shape', 'Slope', 'Smooth', 'Level']],
		['Output · LFO', ['Chord', 'Shift', 'Width', 'LFO Rate', 'LFO To Shape', 'LFO To Slope', 'LFO To Smooth', 'LFO To Shift']],
		['Tuning', ['Octave', 'Fine', 'Transp', 'Glide', 'Bend', 'Detune', 'Voices', 'Level']]
	],
	// wave presets: [Shape, Slope, Smooth]
	PRESETS: [['Saw', [0.5, 0.0, 0.5]], ['Tri', [0.5, 0.5, 0.5]], ['Pulse', [1.0, 0.5, 0.5]], ['Fold', [0.5, 0.5, 0.85]]],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panW: [[2, 2, 178, 165], [2, 2, 200, 165]], panA2: [[184, 2, 160, 165], null], panA3: [[348, 2, 128, 165], null],
		panA4: [[480, 2, 182, 165], null], panB2: [null, [206, 2, 190, 165]], panB3: [null, [400, 2, 262, 165]],
		lbl_wave: [[8, 4, 60, 16], [8, 4, 60, 16]], lbl_mod: [[190, 4, 80, 16], null], lbl_amp: [[354, 4, 60, 16], null],
		lbl_play: [[486, 4, 60, 16], null], lbl_xy: [null, [212, 4, 120, 14]], lbl_mout: [null, [406, 4, 140, 14]],
		wave: [[8, 20, 166, 50], [8, 20, 188, 104]],
		Shape: [d(8, 74), null], Slope: [d(50, 74), null], Smooth: [d(92, 74), null], Fine: [d(134, 74), null],
		Wave: [[8, 128, 166, 16], [8, 130, 188, 18]],
		'Mod Attack': [d(190, 22), null], 'Mod Decay': [d(240, 22), null], 'Mod Amt': [d(290, 22), d(616, 22)],
		'Shape Mod': [d(190, 94), null], 'Slope Mod': [d(240, 94), null], 'Smooth Mod': [d(290, 94), null],
		adsr: [[354, 20, 116, 40], [406, 20, 120, 44]],
		Attack: [d(356, 64), d(532, 22)], Decay: [d(414, 64), d(406, 92)], Sustain: [d(356, 114), d(456, 92)],
		Release: [d(414, 114), d(574, 22)],
		Transp: [d(486, 22), d(506, 92)], Glide: [d(544, 22), null], Bend: [d(602, 22), null],
		Velo: [d(486, 92), d(556, 92)], Voices: [d(544, 92), null], Level: [d(602, 92), d(606, 92)],
		xy: [null, [212, 20, 140, 140]], mix: [null, [358, 20, 34, 140]],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[486, 146, 170, 16], [406, 146, 250, 16]],
		// v3: LFO panel on the right, the same in both layouts
		...Object.fromEntries(Object.entries({ panL: [786, 2, 148, 165], lbl_lfo: [792, 4, 30, 16], 'LFO Sync': [820, 4, 30, 15], 'LFO Div': [853, 4, 34, 15],
			lfopic: [890, 3, 38, 17], 'LFO Wave': [792, 21, 136, 16], 'LFO Rate': [788, 41, 36, 48], 'LFO To Shape': [823, 41, 36, 48],
			'LFO To Slope': [859, 41, 36, 48], 'LFO To Smooth': [895, 41, 36, 48], 'LFO To Shift': [788, 105, 36, 48], lfohint0: [830, 116, 100, 16], lfohint1: [830, 130, 100, 16] })
			.map(([k, r]) => [k, [r, r]]))
	},
	LABELS: [['lbl_wave', 'Wave', TEAL], ['lbl_mod', 'Mod env', PURPLE], ['lbl_amp', 'Amp', GREY_TXT],
		['lbl_play', 'Play · Out', GREY_TXT], ['lbl_xy', 'Shape × Slope', TEAL], ['lbl_mout', 'Mod · Amp · Out', GREY_TXT]],
	lp: { top: { key: 'Wave', n: 4, stored: false }, faders: [['Shape', 0, 1], ['Slope', 0, 1], ['Smooth', 0, 1]],
		cur: { Shape: 0.5, Slope: 0.5, Smooth: 0.5 },
		// v3: the Chord key goes Off -> Chord -> Phase; third page of faders: LFO Rate, LFO > Shape, LFO > Shift
		scene: { 1: { key: 'Chord', color: 'teal', n: 3 }, 4: { page: [['Shift', -10, 10], ['Detune', 0, 50], ['Width', 0, 1]],
			page2: [['LFO_Rate', 0.01, 20], ['LFO_To_Shape', -1, 1], ['LFO_To_Shift', -1, 1]], color: 'teal' } }, v3: true },
	// v2: columns 2 and 5 of the Launchpad = Chord on/off, second page of faders
	tabs: [],    // stored tabs that are Launchpad keys (none: Wave is a preset tab, not stored)
	scripts: {
		xy: { x: 0.5, y: 0.5, lx: 'Shape', ly: 'Slope', color: TEAL_UI, grid: false },
		mix: { names: ['Smooth'], labels: ['Smooth'], init: [0.5], color: TEAL_UI },
		wave: true, adsr: true
	},
	voice(P, js, recv) {
		// v3: cex.tide4~ = vb.mi.tds.osc~ with four outputs shifted in phase (outlet 0 is the same as before)
		const osc = P.obj('cex.tide4~ @range 1', 20, 360);
		P.get(osc).patching_rect[2] = 300;
		const lb = P.obj('loadbang', 340, 300), f0 = P.msg('freq 0', 340, 330);
		P.link(lb, 0, f0, 0); P.link(f0, 0, osc, 0);
		const ln = P.obj('line~', 20, 130), mt = P.obj('mtof~', 20, 160);
		P.link(js, 0, ln, 0); P.link(ln, 0, mt, 0); P.link(mt, 0, osc, 0);
		const amp = P.obj('adsr~ 2 300 0.7 400', 200, 130), mod = P.obj('adsr~ 2 300 0 300', 360, 130);
		P.link(js, 1, amp, 0); P.link(js, 2, mod, 0);
		const ma = P.obj('*~ 1.', 360, 190);
		P.link(mod, 0, ma, 0);
		['Shape Mod', 'Slope Mod', 'Smooth Mod'].forEach((n, i) => {
			const m = P.obj('*~ 0.', 360 + i * 70, 250);
			P.link(ma, 0, m, 0); P.link(m, 0, osc, i + 1); P.link(recv(n), 0, m, 1);
		});
		P.link(recv('Mod Amt'), 0, ma, 1);
		// v3: Phase mixes the four copies in stereo (Width); otherwise outlet 0 alone, as in v2
		const mx = genBox(P, [
			'Param phase(0);', 'Param width(0.6);',
			'// four copies panned at -w, -w/3, w/3, w (equal power); 0.3536 = 1/4 * sqrt(2): with no shift and Width 0 the level of one copy',
			'a0 = (1 - width) * 0.785398; a1 = (1 - width / 3) * 0.785398; a2 = (1 + width / 3) * 0.785398; a3 = (1 + width) * 0.785398;',
			'l = (in1 * cos(a0) + in2 * cos(a1) + in3 * cos(a2) + in4 * cos(a3)) * 0.353553;',
			'r = (in1 * sin(a0) + in2 * sin(a1) + in3 * sin(a2) + in4 * sin(a3)) * 0.353553;',
			'out1 = phase * l + (1 - phase) * in1;', 'out2 = phase * r + (1 - phase) * in1;'].join('\n'), 4, 2, 20, 400);
		[0, 1, 2, 3].forEach(j => P.link(osc, j, mx, j));
		const tph = recv('tphase'), ou = P.obj('expr $i1 * 3 + 1', 700, 360), po = P.obj('prepend outputs', 700, 390), pp = P.obj('prepend phase', 820, 390);
		P.link(tph, 0, ou, 0); P.link(ou, 0, po, 0); P.link(po, 0, osc, 0); P.link(tph, 0, pp, 0); P.link(pp, 0, mx, 0);
		P.link(recv('width', 'prepend width'), 0, mx, 0);
		P.link(recv('tshift', 'prepend shift'), 0, osc, 0);
		// the LFO of the main patch: > Shape, > Slope, > Smooth on the signal inlets, > Shift on the phase (60 degrees between the copies at 1)
		const lr = P.obj('receive~ ---' + C_P + 'lfo', 900, 200);
		['LFO To Shape', 'LFO To Slope', 'LFO To Smooth', 'LFO To Shift'].forEach((n, i) => {
			const m = P.obj('*~ 0.', 900 + i * 70, 250); P.link(lr, 0, m, 0); P.link(m, 0, osc, i + 1);
			P.link(i === 3 ? recv(n, '* 0.25') : recv(n), 0, m, 1);
		});
		[0, 1].forEach(c => {
			const v = P.obj('*~', 20 + c * 160, 440), l = P.obj('line~ 1.', 80 + c * 160, 440), g = P.obj('*~', 20 + c * 160, 480), o = P.obj('out~ ' + (c + 1), 20 + c * 160, 520);
			P.link(mx, c, v, 0); P.link(amp, 0, v, 1); P.link(js, 3 + c, l, 0); P.link(v, 0, g, 0); P.link(l, 0, g, 1); P.link(g, 0, o, 0);
		});
		['Shape', 'Slope', 'Smooth'].forEach(n => P.link(recv(n, 'prepend ' + snd(n)), 0, osc, 0));
		P.link(recv('Attack'), 0, amp, 1); P.link(recv('Decay'), 0, amp, 2);
		P.link(recv('Sustain'), 0, amp, 3); P.link(recv('Release'), 0, amp, 4);
		P.link(recv('Mod Attack'), 0, mod, 1);
		const md = recv('Mod Decay'); P.link(md, 0, mod, 2); P.link(md, 0, mod, 4);
	},
	extras(P, dial, place) {
		// wave presets: a hidden (not stored) tab that sets Shape, Slope and Smooth
		const wt = P.tab('Wave', 'Wave', this.PRESETS.map(p => p[0]), undefined, 20, 420, 166, 16, 2, 1);
		place(wt, 'Wave');
		const ws = P.obj('sel 0 1 2 3', 20, 460), up = P.obj('unpack 0. 0. 0.', 20, 520);
		P.link(wt, 0, ws, 0);
		this.PRESETS.forEach((p, i) => { const m = P.msg(p[1].join(' '), 20 + i * 90, 490); P.link(ws, i, m, 0); P.link(m, 0, up, 0); });
		P.link(up, 0, dial.Shape, 0); P.link(up, 1, dial.Slope, 0); P.link(up, 2, dial.Smooth, 0);
		// wave and envelope displays
		const wv = P.v8ui('to_wave.js', 0, 820, 400, 166, 50); place(P.namebox(wv, 'wave'), 'wave');
		['Shape', 'Slope', 'Smooth'].forEach((n, i) => { const p = P.obj('prepend ' + snd(n), 1000, 400 + i * 26); P.link(dial[n], 0, p, 0); P.link(p, 0, wv, 0); });
		const ad = P.v8ui('to_adsr.js', 0, 820, 470, 116, 40); place(P.namebox(ad, 'adsr'), 'adsr');
		[['Attack', 'atk'], ['Decay', 'dec'], ['Sustain', 'sus'], ['Release', 'rel']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 1000, 480 + i * 26); P.link(dial[n], 0, p, 0); P.link(p, 0, ad, 0);
		});
		// XY pad Shape x Slope and the Smooth fader (layout B)
		const xy = P.v8ui('to_xy.js', 1, 820, 600, 140, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 820, 760);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Shape, 0); P.link(xr, 1, dial.Slope, 0);
		const sx = P.obj('prepend setx', 1000, 600), sy = P.obj('prepend sety', 1000, 630);
		P.link(dial.Shape, 0, sx, 0); P.link(dial.Slope, 0, sy, 0); P.link(sx, 0, xy, 0); P.link(sy, 0, xy, 0);
		const mx = P.v8ui('to_mix.js', 1, 1120, 600, 34, 140); place(P.namebox(mx, 'mix'), 'mix');
		const mr = P.obj('route Smooth', 1120, 760); P.link(mx, 0, mr, 0); P.link(mr, 0, dial.Smooth, 0);
		const ms = P.obj('prepend show 0', 1200, 600); P.link(dial.Smooth, 0, ms, 0); P.link(ms, 0, mx, 0);
		return { Wave: wt };
	}
};

// =====================================================================================
// cex_instr_Wavetable
// =====================================================================================
// gen~ of the voice of cex_instr_Wavetable v3: in1 LFO phase, in2 env x Env X, in3 env x Env Y, in4 unison offset (X)
// out1 / out2: modulation of X / Y in engine units (-1..1 = the map). Path 0 Circle, 1 Line, 2 Square, 3 Eight, 4 Walk.
// Snap: X and Y (dial + modulation) go to the nearest of the 8 waves of the row / column. No ?: (see gen-ternary).
const WT_PATH = [
	'Param path(0); Param orbit(0); Param snap(0); Param bx(0); Param by(0);',
	'History lph(0); History ax(0); History ay(0); History tx(0); History ty(0);',
	'ph = in1;',
	't = ph * twopi;',
	'co = cos(t); si = sin(t);',
	'// Square: four sides from the corner (1, 1), counter-clockwise',
	'sq = min(floor(ph * 4), 3); f = ph * 4 - sq;',
	'qx = (sq == 0) * (1 - 2 * f) - (sq == 1) + (sq == 2) * (-1 + 2 * f) + (sq == 3);',
	'qy = (sq == 0) + (sq == 1) * (1 - 2 * f) - (sq == 2) + (sq == 3) * (-1 + 2 * f);',
	'// Walk: at every turn of the LFO a new random target near the last one, reached with a cosine',
	'wr = ph < lph; lph = ph;',
	'if (wr) { ax = tx; ay = ty; tx = clamp(ax + noise() * 0.8, -1, 1); ty = clamp(ay + noise() * 0.8, -1, 1); }',
	'ee = 0.5 - 0.5 * cos(ph * pi);',
	'p0 = path == 0; p1 = path == 1; p2 = path == 2; p3 = path == 3; p4 = path == 4;',
	'x = p0 * co + p1 * co + p2 * qx + p3 * si + p4 * (ax + (tx - ax) * ee);',
	'y = p0 * cos(t + halfpi) + p1 * 0.4 * co + p2 * qy + p3 * 0.6 * sin(2 * t) + p4 * (ay + (ty - ay) * ee);',
	'mx = 2 * in2 + orbit * x + in4;',
	'my = 2 * in3 + orbit * y;',
	'nx = round(clamp((bx + mx + 1) * 0.5, 0, 1) * 7) / 7 * 2 - 1 - bx;',
	'ny = round(clamp((by + my + 1) * 0.5, 0, 1) * 7) / 7 * 2 - 1 - by;',
	'out1 = snap * nx + (1 - snap) * mx;',
	'out2 = snap * ny + (1 - snap) * my;'].join('\n');
// v3 (cex_instr_Wavetable): panel Path (tab, Snap, picture of the path)
function pathPanel3(C, P, dial, ctl, place) {
	P.hi = 3;
	place(P.namebox(P.comment('Path', 1300, 1200, 40, { textcolor: PURPLE }), 'lbl_path'), 'lbl_path');
	ctl.Path = P.tab('Path', 'Path', ['Circle', 'Line', 'Square', 'Eight', 'Walk'], 0, 1300, 1230, 136, 32, 0, 2); place(ctl.Path, 'Path');
	ctl.Snap = P.toggle('Snap', 'Snap', 'Snap', 0, 1450, 1230, 38, 15); place(ctl.Snap, 'Snap');
	const pv = P.v8ui(C.p + '_pathview.js', 0, 1300, 1300, 136, 62); place(P.namebox(pv, 'pathview'), 'pathview');
	const xy = P.boxes.find(b => b.box.varname === 'xy').box.id;
	[[ctl.Path, 'path'], [ctl.Snap, 'snap']].forEach(([o, m], i) => {
		const s = P.obj('s ---' + m, 1300 + i * 90, 1270), q = P.obj('prepend ' + m, 1300 + i * 90, 1290);
		P.link(o, 0, s, 0); P.link(o, 0, q, 0); P.link(q, 0, pv, 0); P.link(q, 0, xy, 0);
	});
	['speed: LFO Rate', 'size: Orbit'].forEach((s, i) => place(P.namebox(P.comment(s, 1460, 1300 + i * 20, 136, { textcolor: GREY_TXT }), 'pathhint' + i), 'pathhint' + i));
	P.hi = false;
}
// the XY pad of a v3 with Path: the path of the LFO instead of the circle of the orbit
function xyPath(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('xyPath: ' + a); s = s.replace(a, () => b); };
	rep('let tx = CFG.x, ty = CFG.y, orb = 0;', 'let tx = CFG.x, ty = CFG.y, orb = 0, pth = 0, snp = 0;   // v3: path 0..4 and snap of the LFO');
	rep(`		g.set_source_rgba(0.69, 0.66, 0.93, 1);
		const rx = orb * (w - 12), ry = orb * (h - 12);
		g.save();
		g.translate(x, y); g.scale(rx, ry);
		g.arc(0, 0, 1, 0, 2 * Math.PI);
		g.restore();
		g.stroke();`, '		drawPath(g, pth, snp, tx, ty, orb, px, py);');
	rep('// Inlet 0: setx v | sety v | orbit r (display only, from the dials)', '// Inlet 0: setx v | sety v | orbit r | path 0..4 | snap 0/1 (display only, from the dials)');
	return s + '\nfunction path(v) { pth = Math.round(v); mgraphics.redraw(); }\nfunction snap(v) { snp = v ? 1 : 0; mgraphics.redraw(); }\n\n' + fs.readFileSync(path.join(TPL, 'pathshape.js'), 'utf8');
}

const WT = {
	name: 'cex_instr_Wavetable', p: 'wt', dir: 'cex_instr_Wavetable',
	// v2: Unison (the second copy of a note is a second voice: chordalloc.js)
	// v3: Path (shape of the LFO on the map) and Snap, panel on the right
	REST: true, XP: { kind: 'uni', alloc: '8 4 uni', voices: 8, items: ['1', '2'] }, W: 936, PATH3: true,
	NEW: [['Unison', 0], ['Detune', 12], ['Width', 0.7], ['Offset', 0.15], ['Path', 0], ['Snap', 0], ['Octave', 0]],
	OCT: [[161, 4, 52, 15], [556, 4, 52, 15]],
	NEW3: ['Path', 'Snap'],
	BANKS_NAMES: ['Harmonic', 'PWM', 'Wave map'],
	DIALS: [
		['X', 'X', 0, 1, 0.35, { color: TEAL }, 'voice'],
		['Y', 'Y', 0, 1, 0.6, { color: TEAL }, 'voice'],
		['Smooth', 'Smooth', -1, 1, 0, { color: TEAL }, 'voice'],
		['Wave', 'Wave', 0, 1, 1, { color: TEAL }, 'voice'],
		['Square', 'Square', 0, 1, 0, { color: TEAL }, 'voice'],
		['Bit', '1-bit', 0, 1, 0, { color: TEAL }, 'voice'],
		['Env Attack', 'Env A', 0, 5000, 2, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Env Decay', 'Env D', 1, 5000, 300, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['LFO Rate', 'LFO Rate', 0.01, 20, 0.3, { unit: 3, exp: 3, color: PURPLE }, 'voice'],
		['Env X', 'Env>X', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Env Y', 'Env>Y', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Orbit', 'Orbit', 0, 1, 0, { color: PURPLE }, 'voice'],
		...AMP, ...PLAY,
		['Detune', 'Detune', 0, 50, 12, { unit: 9, units: '%.0f ct', color: TEAL, v2: true }, 'alloc:detune'],
		['Width', 'Width', 0, 1, 0.7, { color: TEAL, v2: true }, 'alloc:spread'],
		['Offset', 'Offset', 0, 1, 0.15, { color: TEAL, v2: true }, 'alloc:offset']
	],
	BANKS: [
		['Wave · Mix', ['X', 'Y', 'Smooth', 'Bank', 'Wave', 'Square', 'Bit', 'Orbit']],
		['Mod · Amp', ['Env Attack', 'Env Decay', 'Env X', 'Env Y', 'LFO Rate', 'Attack', 'Release', 'Level']],
		['Unison', ['Unison', 'Detune', 'Width', 'Offset', 'X', 'Y', 'Orbit', 'Level']],
		['Path', ['Path', 'Snap', 'LFO Rate', 'Orbit', 'Env X', 'Env Y', 'X', 'Y']],
		['Tuning', ['Octave', 'Fine', 'Transp', 'Glide', 'Bend', 'Detune', 'Voices', 'Level']]
	],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		// v3: Path panel on the right, the same in both layouts
		...Object.fromEntries(Object.entries({ panL: [786, 2, 148, 165], lbl_path: [792, 4, 40, 16], Snap: [890, 4, 38, 15], Path: [792, 22, 136, 32],
			pathview: [792, 60, 136, 62], pathhint0: [792, 126, 136, 14], pathhint1: [792, 140, 136, 14] }).map(([k, r]) => [k, [r, r]])),
		panA1: [[2, 2, 218, 165], null], panA2: [[224, 2, 56, 165], null], panA3: [[284, 2, 150, 165], null],
		panA4: [[438, 2, 96, 165], null], panA5: [[538, 2, 124, 165], null],
		panB1: [null, [2, 2, 96, 165]], panB2: [null, [102, 2, 200, 165]], panB3: [null, [306, 2, 120, 165]],
		panB4: [null, [430, 2, 232, 165]],
		lbl_wave: [[8, 4, 60, 16], null], lbl_bank: [null, [8, 4, 60, 16]], lbl_mix: [[230, 4, 40, 16], [312, 4, 40, 14]],
		lbl_mod: [[290, 4, 40, 16], null], lbl_amp: [[444, 4, 40, 16], null], lbl_play: [[544, 4, 80, 16], null],
		lbl_xy: [null, [108, 4, 80, 14]], lbl_mout: [null, [436, 4, 112, 14]],
		Bank: [[8, 22, 70, 60], [8, 22, 84, 138]],
		xy: [[84, 22, 130, 60], [108, 20, 188, 140]],
		X: [d(8, 90), null], Y: [d(60, 90), null], Smooth: [d(112, 90), d(436, 22)], Fine: [d(164, 90), null],
		Wave: [d(230, 18), null], Square: [d(230, 66), null], Bit: [d(230, 114), null],
		mix: [null, [312, 20, 108, 140]],
		'Env Attack': [d(290, 22), null], 'Env Decay': [d(338, 22), null], 'LFO Rate': [d(386, 22), d(526, 22)],
		'Env X': [d(290, 94), d(571, 22)], 'Env Y': [d(338, 94), d(616, 22)], Orbit: [d(386, 94), d(481, 22)],
		Attack: [d(442, 22), d(436, 92)], Decay: [d(488, 22), null], Sustain: [d(442, 94), null],
		Release: [d(488, 94), d(481, 92)],
		Transp: [d(544, 20), d(526, 92)], Glide: [d(590, 20), null], Bend: [d(544, 68), null],
		Velo: [d(590, 68), d(571, 92)], Voices: [d(544, 116), null], Level: [d(590, 116), d(616, 92)],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[444, 146, 86, 16], [436, 146, 120, 16]],
		'LFO Sync': [[334, 4, 32, 14], [560, 146, 32, 16]], 'LFO Div': [[370, 4, 58, 14], [596, 146, 60, 16]]
	},
	LABELS: [['lbl_wave', 'Wave', TEAL], ['lbl_bank', 'Bank', AMBER], ['lbl_mix', 'Mix', TEAL], ['lbl_mod', 'Mod', PURPLE],
		['lbl_amp', 'Amp', GREY_TXT], ['lbl_play', 'Play · Out', GREY_TXT], ['lbl_xy', 'X × Y', TEAL],
		['lbl_mout', 'Mod · Amp · Out', GREY_TXT]],
	lp: { top: { key: 'Bank', n: 3, stored: true }, faders: [['X', 0, 1], ['Y', 0, 1], ['Smooth', -1, 1]],
		cur: { Bank: 0, X: 0.35, Y: 0.6, Smooth: 0 },
		// v3: pad 4 of row 1 = next Path; third page of faders LFO Rate, Orbit, Env>X
		scene: { 1: UNI_SCENE(2)[1], 4: { page: UNI_SCENE(2)[4].page, page2: [['LFO_Rate', 0.01, 20], ['Orbit', 0, 1], ['Env_X', -1, 1]], color: 'teal' } },
		cycle: { x: 3, key: 'Path', n: 5 } },
	tabs: ['Bank'],
	scripts: {
		xy: { x: 0.35, y: 0.6, lx: 'X', ly: 'Y', color: TEAL_UI, grid: true },
		mix: { names: ['Wave', 'Square', 'Bit'], labels: ['Wave', 'Square', '1-bit'], init: [1, 0, 0], color: TEAL_UI }
	},
	voice(P, js, recv) {
		const sh = P.obj('vb.mi.sheep~', 20, 420);
		P.get(sh).patching_rect[2] = 420;
		const pg = genBox(P, WT_PATH, 4, 2, 360, 260);   // v3: modulation of X and Y (Path, Snap)
		const lb = P.obj('loadbang', 460, 330), f0 = P.msg('freq 0', 460, 360);
		P.link(lb, 0, f0, 0); P.link(f0, 0, sh, 0);
		const ln = P.obj('line~', 20, 130);
		P.link(js, 0, ln, 0); P.link(ln, 0, sh, 0);                  // pitch: MIDI note as a signal
		const amp = P.obj('adsr~ 2 300 0.7 400', 200, 130), mod = P.obj('adsr~ 2 300 0 300', 360, 130);
		P.link(js, 1, amp, 0); P.link(js, 2, mod, 0);
		P.link(recv('Bank', 'prepend wt_banks'), 0, sh, 0);
		// X and Y: dial 0..1 -> -1..1 (the engine reads X from "slope" and Y from "shape")
		[['X', 'slope'], ['Y', 'shape']].forEach(([n, m]) => {
			const r = recv(n), a = P.obj('* 2.', P.get(r).patching_rect[0], 250), b = P.obj('- 1.', P.get(r).patching_rect[0], 275),
				p = P.obj('prepend ' + m, P.get(r).patching_rect[0], 300), q = P.obj('prepend b' + n.toLowerCase(), P.get(r).patching_rect[0] + 60, 300);
			P.link(r, 0, a, 0); P.link(a, 0, b, 0); P.link(b, 0, p, 0); P.link(p, 0, sh, 0); P.link(b, 0, q, 0); P.link(q, 0, pg, 0);
		});
		P.link(recv('Smooth', 'prepend smooth'), 0, sh, 0);
		// v3: the modulation of X and Y is made by a gen~ (WT_PATH): envelope x Env X / Env Y, the path of the LFO
		// (Circle = the orbit of v2: cosine on X, a quarter turn later on Y) x Orbit, the unison Offset; Snap
		const ph = P.obj('phasor~ 0.3 @lock 1', 600, 100); P.link(P.obj('r ---lfor', 600, 70), 0, ph, 0);
		const ex = P.obj('*~ 0.', 360, 190), ey = P.obj('*~ 0.', 440, 190);
		P.link(mod, 0, ex, 0); P.link(mod, 0, ey, 0); P.link(recv('Env X'), 0, ex, 1); P.link(recv('Env Y'), 0, ey, 1);
		P.link(ph, 0, pg, 0); P.link(ex, 0, pg, 1); P.link(ey, 0, pg, 2);
		P.link(pg, 0, sh, 2); P.link(pg, 1, sh, 1);
		['Orbit', 'Path', 'Snap'].forEach(n => P.link(recv(n, 'prepend ' + snd(n)), 0, pg, 0));
		// mix: wave, square (end of release flag) and 1-bit (sign) outputs; flags 0/1 -> -1..1
		const vca = P.obj('*~', 20, 560);
		const of = P.obj('line~ 0.', 520, 190); P.link(js, 5, of, 0); P.link(of, 0, pg, 3);   // unison: Offset on X (through the gen~, for Snap)
		const gw = P.obj('*~ 1.', 20, 500); P.link(sh, 0, gw, 0); P.link(recv('Wave'), 0, gw, 1); P.link(gw, 0, vca, 0);
		[['Square', 3], ['Bit', 2]].forEach(([n, out], i) => {
			const x = 120 + i * 120;
			const a = P.obj('*~ 2.', x, 460), b = P.obj('-~ 1.', x, 480), g = P.obj('*~ 0.', x, 500);
			P.link(sh, out, a, 0); P.link(a, 0, b, 0); P.link(b, 0, g, 0); P.link(g, 0, vca, 0);
			P.link(recv(n, '* 0.5'), 0, g, 1);                       // the pulse outputs are louder: half level
		});
		P.link(amp, 0, vca, 1); stereoOut(P, js, vca, 20, 600);
		P.link(recv('Attack'), 0, amp, 1); P.link(recv('Decay'), 0, amp, 2);
		P.link(recv('Sustain'), 0, amp, 3); P.link(recv('Release'), 0, amp, 4);
		P.link(recv('Env Attack'), 0, mod, 1);
		const md = recv('Env Decay'); P.link(md, 0, mod, 2); P.link(md, 0, mod, 4);
	},
	extras(P, dial, place) {
		const bk = P.tab('Bank', 'Bank', this.BANKS_NAMES, 0, 20, 420, 70, 60, 0, 3);
		place(bk, 'Bank');
		const sb = P.obj('s ---bank', 20, 490); P.link(bk, 0, sb, 0);
		// XY pad on the 8x8 wave map, with the LFO orbit
		const xy = P.v8ui('wt_xy.js', 1, 820, 400, 130, 60); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 820, 560);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.X, 0); P.link(xr, 1, dial.Y, 0);
		const sx = P.obj('prepend setx', 1000, 400), sy = P.obj('prepend sety', 1000, 430), so = P.obj('prepend orbit', 1000, 460);
		P.link(dial.X, 0, sx, 0); P.link(dial.Y, 0, sy, 0); P.link(dial.Orbit, 0, so, 0);
		[sx, sy, so].forEach(s => P.link(s, 0, xy, 0));
		// mix faders (layout B)
		const mx = P.v8ui('wt_mix.js', 1, 1120, 400, 108, 140); place(P.namebox(mx, 'mix'), 'mix');
		const mr = P.obj('route Wave Square Bit', 1120, 560);
		P.link(mx, 0, mr, 0);
		['Wave', 'Square', 'Bit'].forEach((n, i) => {
			P.link(mr, i, dial[n], 0);
			const p = P.obj('prepend show ' + i, 1260, 400 + i * 30); P.link(dial[n], 0, p, 0); P.link(p, 0, mx, 0);
		});
		return { Bank: bk };
	}
};

// =====================================================================================
// cex_instr_HarmOsc: Two Bumps (Tides 1 "parasites" firmware), additive oscillator of 16 harmonics
// whose levels follow two "bumps" on the spectrum (or two notches, "potholes")
// =====================================================================================
const HARM = {
	name: 'cex_instr_HarmOsc', p: 'ho', dir: 'cex_instr_HarmOsc',
	// v2: Stereo column (Width, Walk, Unison, Auto Shuffle)
	REST: 'shuffle', XP: { kind: 'stereo', alloc: '8 4 uni', voices: 8, outs: 7 }, W: 784,
	NEW: [['Width', 0], ['Walk', 0], ['Detune', 12], ['Unison', 0], ['Auto Shuffle', 0], ['Octave', 0]],
	OCT: [[608, 2, 52, 15], [604, 3, 52, 15]],
	DIALS: [
		['Bump1', 'Bump 1', 0, 1, 0.25, { color: TEAL }, 'voice'],
		['Bump2', 'Bump 2', 0, 1, 0.6, { color: TEAL }, 'voice'],
		['Shape', 'Shape', -0.9, 1, -0.6, { color: TEAL }, 'voice'],   // below -0.9 no harmonic is left (silence)
		['Main', 'Main', 0, 1, 0, { color: TEAL }, 'voice'],
		['Perm', 'Perm', 0, 1, 1, { color: TEAL }, 'voice'],   // Perm is the main sound, so Shuffle is heard right away
		['Bit', '1-bit', 0, 1, 0, { color: TEAL }, 'voice'],
		['Sub', 'Sub', 0, 1, 0, { color: TEAL }, 'voice'],
		['Env Attack', 'Env A', 0, 5000, 2, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Env Decay', 'Env D', 1, 5000, 300, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['LFO Rate', 'LFO Rate', 0.01, 20, 0.3, { unit: 3, exp: 3, color: PURPLE }, 'voice'],
		['Env B1', 'Env>B1', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Env B2', 'Env>B2', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Orbit', 'Orbit', 0, 1, 0, { color: PURPLE }, 'voice'],
		...AMP, ...PLAY,
		['Width', 'Width', 0, 1, 0, { color: TEAL, v2: true }, 'voice'],
		['Walk', 'Walk', 0, 1, 0, { color: PURPLE, v2: true }, 'voice'],
		['Detune', 'Detune', 0, 50, 12, { unit: 9, units: '%.0f ct', color: TEAL, v2: true }, 'alloc:detune']
	],
	BANKS: [
		['Harm · Mix', ['Bump1', 'Bump2', 'Shape', 'Harmonics', 'Main', 'Perm', 'Bit', 'Sub']],
		['Mod · Amp', ['Env Attack', 'Env Decay', 'Env B1', 'Env B2', 'LFO Rate', 'Attack', 'Release', 'Level']],
		['Stereo · Shuffle', ['Width', 'Auto Shuffle', 'Unison', 'Detune', 'Walk', 'Orbit', 'LFO Rate', 'Shape']],
		['Tuning', ['Octave', 'Fine', 'Transp', 'Glide', 'Bend', 'Detune', 'Voices', 'Level']]
	],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panA1: [[2, 2, 214, 165], null], panA2: [[220, 2, 92, 165], null], panA3: [[316, 2, 140, 165], null],
		panA4: [[460, 2, 92, 165], null], panA5: [[556, 2, 106, 165], null],
		panB1: [null, [2, 2, 196, 165]], panB2: [null, [202, 2, 136, 165]], panB3: [null, [342, 2, 320, 165]],
		lbl_harm: [[8, 4, 70, 16], [8, 4, 70, 14]], lbl_mix: [[226, 4, 40, 16], [208, 4, 40, 14]],
		lbl_mod: [[322, 4, 40, 16], null], lbl_amp: [[466, 4, 40, 16], null], lbl_play: [[560, 4, 40, 16], null],
		lbl_mout: [null, [348, 4, 140, 14]],
		Harmonics: [[8, 22, 100, 16], [80, 4, 112, 14]],
		Quality: [[112, 22, 98, 16], [572, 22, 84, 16]],
		spec: [[8, 42, 202, 46], null],
		Bump1: [d(8, 92), null], Bump2: [d(60, 92), null], Shape: [d(112, 92), d(348, 22)], Fine: [d(164, 92), null],
		Shuffle: [[8, 146, 202, 16], [572, 44, 84, 30]],
		xy: [null, [8, 22, 184, 140]],
		Main: [d(224, 22), null], Perm: [d(268, 22), null], Bit: [d(224, 94), null], Sub: [d(268, 94), null],
		mix: [null, [208, 22, 124, 138]],
		'Env Attack': [d(320, 22), null], 'Env Decay': [d(364, 22), null], 'LFO Rate': [d(408, 22), d(436, 22)],
		'Env B1': [d(320, 94), d(480, 22)], 'Env B2': [d(364, 94), d(524, 22)], Orbit: [d(408, 94), d(392, 22)],
		Attack: [d(464, 22), d(348, 92)], Decay: [d(508, 22), null], Sustain: [d(464, 94), null],
		Release: [d(508, 94), d(392, 92)],
		Transp: [d(560, 20), d(436, 92)], Glide: [d(604, 20), null], Bend: [d(560, 68), null],
		Velo: [d(604, 68), d(480, 92)], Voices: [d(560, 116), null], Level: [d(604, 116), d(524, 92)],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[464, 146, 84, 16], [572, 146, 84, 16]],
		'LFO Sync': [[364, 4, 32, 14], [480, 146, 32, 16]], 'LFO Div': [[400, 4, 52, 14], [516, 146, 52, 16]]
	},
	LABELS: [['lbl_harm', 'Harmonics', TEAL], ['lbl_mix', 'Mix', TEAL], ['lbl_mod', 'Mod', PURPLE],
		['lbl_amp', 'Amp', GREY_TXT], ['lbl_play', 'Play', GREY_TXT], ['lbl_mout', 'Mod · Amp · Out', GREY_TXT]],
	lp: { top: { key: 'Harmonics', n: 3, stored: true, mom: { x: 3, key: 'Shuffle' } },
		faders: [['Bump1', 0, 1], ['Bump2', 0, 1], ['Shape', -0.9, 1]],
		cur: { Harmonics: 1, Bump1: 0.25, Bump2: 0.6, Shape: -0.6 },
		scene: { 1: { key: 'Auto_Shuffle', color: 'teal', n: 7 }, 4: { page: [['Width', 0, 1], ['Walk', 0, 1], ['Detune', 0, 50]], color: 'teal' } } },
	tabs: ['Harmonics', 'Quality'],
	scripts: {
		xy: { x: 0.25, y: 0.6, lx: 'Bump 1', ly: 'Bump 2', color: TEAL_UI, grid: false, orbit: true },
		mix: { names: ['Main', 'Perm', 'Bit', 'Sub'], labels: ['Main', 'Perm', '1-bit', 'Sub'], init: [0, 1, 0, 0], color: TEAL_UI },
		harmspec: true, harmshuffle: true
	},
	voice(P, js, recv) {
		const sh = P.obj('vb.mi.twobumps~', 20, 420);
		P.get(sh).patching_rect[2] = 420;
		// the object has no "freq" message: a float in inlet 0 is the base pitch (default 60), set to 0
		const lb = P.obj('loadbang', 460, 330), f0 = P.msg('0.', 460, 360);
		P.link(lb, 0, f0, 0); P.link(f0, 0, sh, 0);
		const ln = P.obj('line~', 20, 130);
		P.link(js, 0, ln, 0); P.link(ln, 0, sh, 0);                  // pitch: MIDI note as a signal
		const amp = P.obj('adsr~ 2 300 0.7 400', 200, 130), mod = P.obj('adsr~ 2 300 0 300', 360, 130);
		P.link(js, 1, amp, 0); P.link(js, 2, mod, 0);
		// every note resets the phase (trigger inlet)
		const gz = P.obj('> 0.', 200, 330), gs = P.obj('sig~', 200, 360); P.link(js, 1, gz, 0); P.link(gz, 0, gs, 0); P.link(gs, 0, sh, 5);
		P.link(recv('Harmonics', 'prepend output_mode'), 0, sh, 0);
		P.link(recv('Quality', 'prepend quality'), 0, sh, 0);
		// bump centres: dial 0..1 -> -1..1 as floats in inlets 1 and 2; Shape (-1..1) in inlet 3
		[['Bump1', 1], ['Bump2', 2]].forEach(([n, i]) => {
			const r = recv(n), a = P.obj('* 2.', P.get(r).patching_rect[0], 250), b = P.obj('- 1.', P.get(r).patching_rect[0], 275);
			P.link(r, 0, a, 0); P.link(a, 0, b, 0); P.link(b, 0, sh, i);
		});
		P.link(recv('Shape'), 0, sh, 3);
		// Shuffle: a rising edge in the freeze inlet draws a new harmonic permutation (Perm output)
		const sf = P.obj('sig~', 300, 360); P.link(recv('shuffle'), 0, sf, 0);
		// modulation: envelope x Env B1 / Env B2, LFO orbit (sine on bump 1, cosine on bump 2); x 2 = dial units
		const [c1, c2, ph] = lfoPair(P, 600, 100);
		const orb = recv('Orbit', '* 0.5');
		const o1 = P.obj('*~ 0.', 600, 190), o2 = P.obj('*~ 0.', 680, 190);
		P.link(c1, 0, o1, 0); P.link(c2, 0, o2, 0); P.link(orb, 0, o1, 1); P.link(orb, 0, o2, 1);
		const ex = P.obj('*~ 0.', 360, 190), ey = P.obj('*~ 0.', 440, 190);
		P.link(mod, 0, ex, 0); P.link(mod, 0, ey, 0); P.link(recv('Env B1'), 0, ex, 1); P.link(recv('Env B2'), 0, ey, 1);
		const sx = P.obj('*~ 2.', 360, 230), sy = P.obj('*~ 2.', 440, 230);
		P.link(ex, 0, sx, 0); P.link(o1, 0, sx, 0); P.link(ey, 0, sy, 0); P.link(o2, 0, sy, 0);
		P.link(sx, 0, sh, 1); P.link(sy, 0, sh, 2);
		// mix: main and permuted outputs; 1-bit and sub (0/1) -> -1..1 at half level
		const vca = P.obj('*~', 20, 640), o = P.obj('out~ 1', 20, 680);
		// v2: Shuffle without clicks, Auto Shuffle and Walk in a gen~; two sides
		P.hi = true;
		const gv = genBox(P, harmCode('voice'), 3, 4, 300, 390), ra = P.obj('receive~ ---hoauto', 420, 360);
		P.link(sf, 0, gv, 0); P.link(ra, 0, gv, 1); P.link(ph, 0, gv, 2); P.link(gv, 0, sh, 4);
		P.shuffleKeep = [gv, sf];   // Shuffle and Walk go on at rest
		P.link(gv, 2, sx, 0); P.link(gv, 3, sy, 0);
		P.link(recv('Walk', 'prepend walk'), 0, gv, 0); P.link(recv('Bump1', 'prepend b1'), 0, gv, 0); P.link(recv('Bump2', 'prepend b2'), 0, gv, 0);
		P.link(js, 6, gv, 0); P.link(recv('Width', 'prepend width'), 0, js, 0); P.link(recv('autonote', 'prepend autonote'), 0, js, 0);
		const la = P.obj('line~ 1.', 420, 500), lb2 = P.obj('line~ 1.', 520, 500), lc = P.obj('line~ 1.', 620, 500);
		P.link(js, 3, la, 0); P.link(js, 4, lb2, 0); P.link(js, 5, lc, 0);
		const vcr = P.obj('*~', 120, 640), oR = P.obj('out~ 2', 120, 680), duck = P.obj('*~ 1.', 120, 470);
		P.link(gv, 1, duck, 1); P.link(vcr, 0, oR, 0); P.link(amp, 0, vcr, 1);
		P.hi = false;
		// a source into the two sides, through its gains
		const side = (src, l, r) => [[l, vca], [r, vcr]].forEach(([g, v], i) => { P.hi = true; const m = P.obj('*~', 20 + i * 100, 580); P.hi = false; P.link(src, 0, m, 0); P.link(g, 0, m, 1); P.link(m, 0, v, 0); });
		[['Main', 0], ['Perm', 1]].forEach(([n, out], i) => {
			const g = P.obj('*~ 0.', 20 + i * 100, 500);
			if (i) { P.link(sh, out, duck, 0); P.link(duck, 0, g, 0); } else P.link(sh, out, g, 0);
			P.link(recv(n), 0, g, 1); side(g, i ? lb2 : la, i ? la : lb2);
		});
		[['Bit', 2], ['Sub', 3]].forEach(([n, out], i) => {
			const x = 220 + i * 120;
			const a = P.obj('*~ 2.', x, 460), b = P.obj('-~ 1.', x, 480), g = P.obj('*~ 0.', x, 500);
			P.link(sh, out, a, 0); P.link(a, 0, b, 0); P.link(b, 0, g, 0); side(g, lc, lc);
			P.link(recv(n, '* 0.5'), 0, g, 1);
		});
		P.link(amp, 0, vca, 1); P.link(vca, 0, o, 0);
		P.link(recv('Attack'), 0, amp, 1); P.link(recv('Decay'), 0, amp, 2);
		P.link(recv('Sustain'), 0, amp, 3); P.link(recv('Release'), 0, amp, 4);
		P.link(recv('Env Attack'), 0, mod, 1);
		const md = recv('Env Decay'); P.link(md, 0, mod, 2); P.link(md, 0, mod, 4);
	},
	extras(P, dial, place) {
		const hm = P.tab('Harmonics', 'Harm', ['Odd', 'All', 'Oct'], 1, 20, 420, 100, 16);
		place(hm, 'Harmonics');
		const q = P.tab('Quality', 'Quality', ['Hi', 'Mid', 'Lo'], 0, 20, 450, 98, 16);
		place(q, 'Quality');
		const s1 = P.obj('s ---harmonics', 20, 480), s2 = P.obj('s ---quality', 140, 480);
		P.link(hm, 0, s1, 0); P.link(q, 0, s2, 0);
		// Shuffle button (and Launchpad pad): a short pulse to every voice
		const sb = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
			mode: 0, text: 'Shuffle', patching_rect: [260, 420, 84, 16], varname: 'Shuffle' });
		place(sb, 'Shuffle');
		const tb = P.obj('t b b', 260, 450), on = P.msg('1', 260, 480), dl = P.obj('delay 30', 320, 480), off = P.msg('0', 320, 510),
			ss = P.obj('s ---shuffle', 260, 540);
		P.link(sb, 0, tb, 0); P.link(tb, 1, on, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, off, 0);
		P.link(on, 0, ss, 0); P.link(off, 0, ss, 0);
		const lpSel = P.obj('sel 1', 260, 400); P.link(lpSel, 0, tb, 0);      // from the Launchpad pad (1 = pressed)
		// spectrum display
		const sp = P.v8ui('ho_harmspec.js', 0, 820, 620, 202, 46); place(P.namebox(sp, 'spec'), 'spec');
		[['Bump1', 'b1'], ['Bump2', 'b2'], ['Shape', 'sh']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 820 + i * 90, 590); P.link(dial[n], 0, p, 0); P.link(p, 0, sp, 0);
		});
		const pm = P.obj('prepend mode', 1090, 590); P.link(hm, 0, pm, 0); P.link(pm, 0, sp, 0);
		// XY pad bump 1 x bump 2, with the LFO orbit
		const xy = P.v8ui('ho_xy.js', 1, 820, 400, 184, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 820, 560);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Bump1, 0); P.link(xr, 1, dial.Bump2, 0);
		const sx = P.obj('prepend setx', 1000, 400), sy = P.obj('prepend sety', 1000, 430), so = P.obj('prepend orbit', 1000, 460);
		P.link(dial.Bump1, 0, sx, 0); P.link(dial.Bump2, 0, sy, 0); P.link(dial.Orbit, 0, so, 0);
		[sx, sy, so].forEach(s => P.link(s, 0, xy, 0));
		// mix faders (layout B)
		const mx = P.v8ui('ho_mix.js', 1, 1120, 400, 124, 138); place(P.namebox(mx, 'mix'), 'mix');
		const mr = P.obj('route Main Perm Bit Sub', 1120, 560);
		P.link(mx, 0, mr, 0);
		['Main', 'Perm', 'Bit', 'Sub'].forEach((n, i) => {
			P.link(mr, i, dial[n], 0);
			const p = P.obj('prepend show ' + i, 1260, 400 + i * 30); P.link(dial[n], 0, p, 0); P.link(p, 0, mx, 0);
		});
		return { Harmonics: hm, Quality: q, Shuffle: lpSel };
	}
};


// =====================================================================================
// cex_instr_Gendy: dynamic stochastic synthesis (GENDYN, Xenakis), engine in gen~
// (code in cex_instr_Gendy/other/gendy.genexpr)
// =====================================================================================
const GENDY = {
	name: 'cex_instr_Gendy', p: 'gy', dir: 'cex_instr_Gendy', REST: true,
	DIALS: [
		['Points', 'Points', 2, 32, 12, { unit: 0, int: true, color: TEAL }, 'voice'],
		['Amp Step', 'Amp stp', 0, 1, 0.15, { color: TEAL }, 'voice'],
		['Dur Step', 'Dur stp', 0, 1, 0.1, { color: TEAL }, 'voice'],
		['Spread', 'Spread', 0, 24, 2, { unit: 7, color: TEAL }, 'voice'],
		['Line', 'Line', 0, 1, 1, { color: TEAL }, 'voice'],
		['Curve', 'Curve', 0, 1, 0, { color: TEAL }, 'voice'],
		['Step', 'Step', 0, 1, 0, { color: TEAL }, 'voice'],
		['Sub', 'Sub', 0, 1, 0, { num: true }, 'voice'],
		['Env Attack', 'Env A', 0, 5000, 2, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Env Decay', 'Env D', 1, 5000, 300, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['LFO Rate', 'LFO Rate', 0.01, 20, 0.3, { unit: 3, exp: 3, color: PURPLE }, 'voice'],
		['Env Amp', 'Env>Amp', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Env Dur', 'Env>Dur', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Orbit', 'Orbit', 0, 1, 0, { color: PURPLE }, 'voice'],
		...AMP, ...PLAY,
		['Mirror', 'Mirror', 0.1, 1, 1, { color: TEAL, v2: true }, 'voice'],
		['Saw', 'Saw', 0, 1, 0, { color: TEAL, v2: true }, 'voice']
	],
	// controls of v2: [name, value for the snapshots saved with v1]
	NEW: [['Mirror', 1], ['Saw', 0], ['Dur Law', 0], ['Low', 0], ['Saw Sync', 1]],
	BANKS: [
		['Gendyn · Mix', ['Points', 'Amp Step', 'Dur Step', 'Spread', 'Dist', 'Line', 'Curve', 'Step']],
		['Mod · Amp', ['Env Attack', 'Env Decay', 'Env Amp', 'Env Dur', 'LFO Rate', 'Attack', 'Release', 'Level']],
		['Laws · Saw', ['Dist', 'Dur Law', 'Mirror', 'Low', 'Saw', 'Saw Sync', 'Sub', 'Order']]
	],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panA1: [[2, 2, 214, 165], null], panA2: [[220, 2, 92, 165], null], panA3: [[316, 2, 140, 165], null],
		panA4: [[460, 2, 92, 165], null], panA5: [[556, 2, 106, 165], null],
		panB1: [null, [2, 2, 196, 165]], panB2: [null, [202, 2, 136, 165]], panB3: [null, [342, 2, 320, 165]],
		lbl_gen: [[8, 4, 54, 16], [8, 4, 54, 14]], lbl_mix: [[226, 4, 40, 16], [208, 4, 40, 14]],
		lbl_mod: [[322, 4, 40, 16], null], lbl_amp: [[466, 4, 40, 16], null], lbl_play: [[560, 4, 54, 16], null],
		lbl_mout: [null, [348, 4, 140, 14]],
		Dist: [[58, 4, 76, 16], [52, 4, 70, 14]], 'Dur Law': [[136, 4, 76, 16], [124, 4, 70, 14]],
		disp: [[8, 24, 202, 40], null],
		Points: [[3, 68, 34, 48], d(348, 92)], 'Amp Step': [[37, 68, 41, 48], null], 'Dur Step': [[78, 68, 39, 48], null],
		Spread: [[117, 68, 36, 48], d(348, 22)], Mirror: [[153, 68, 34, 48], d(612, 92)], Fine: [[187, 68, 27, 48], null],
		Order: [[8, 124, 130, 16], [572, 22, 84, 16]], Low: [[142, 124, 68, 16], [348, 146, 124, 16]],
		Reset: [[8, 146, 202, 16], [572, 44, 84, 30]],
		xy: [null, [8, 22, 184, 140]],
		Line: [d(224, 22), null], Curve: [d(268, 22), null], Step: [d(224, 94), null], Saw: [d(268, 94), null],
		'Saw Sync': [[226, 146, 36, 16], [208, 146, 124, 16]], Sub: [[266, 146, 42, 16], null],
		mix: [null, [208, 22, 124, 120]],
		'Env Attack': [d(320, 22), null], 'Env Decay': [d(364, 22), null], 'LFO Rate': [d(408, 22), d(436, 22)],
		'Env Amp': [d(320, 94), d(480, 22)], 'Env Dur': [d(364, 94), d(524, 22)], Orbit: [d(408, 94), d(392, 22)],
		Attack: [d(464, 22), d(392, 92)], Decay: [d(508, 22), null], Sustain: [d(464, 94), null],
		Release: [d(508, 94), d(436, 92)],
		Transp: [d(560, 20), d(480, 92)], Glide: [d(604, 20), null], Bend: [d(560, 68), null],
		Velo: [d(604, 68), d(524, 92)], Voices: [d(560, 116), null], Level: [d(604, 116), d(568, 92)],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[464, 146, 84, 16], [572, 146, 84, 16]],
		'LFO Sync': [[364, 4, 32, 14], [480, 146, 32, 16]], 'LFO Div': [[400, 4, 52, 14], [516, 146, 52, 16]]
	},
	LABELS: [['lbl_gen', 'Gendyn', TEAL], ['lbl_mix', 'Mix', TEAL], ['lbl_mod', 'Mod', PURPLE],
		['lbl_amp', 'Amp', GREY_TXT], ['lbl_play', 'Play · Out', GREY_TXT], ['lbl_mout', 'Mod · Amp · Out', GREY_TXT]],
	lp: { top: { key: 'Dist', n: 6, width: 6, stored: true, toggle: { x: 6, key: 'Order' }, mom: { x: 7, key: 'Reset' }, alt: { x: 5, v: 6 } },
		scene: { 1: { key: 'Saw_Sync', color: 'teal' }, 4: { key: 'Low', color: 'blue' } },
		faders: [['Amp Step', 0, 1], ['Dur Step', 0, 1], ['Spread', 0, 24]],
		cur: { Dist: 1, Order: 1, Saw_Sync: 1, Low: 0, 'Amp Step': 0.15, 'Dur Step': 0.1, Spread: 2 } },
	tabs: ['Dist', 'Order'],
	scripts: {
		xy: { x: 0.15, y: 0.1, lx: 'Amp step', ly: 'Dur step', color: TEAL_UI, grid: false, orbit: true },
		mix: { names: ['Line', 'Curve', 'Step', 'Saw', 'Sub'], labels: ['Line', 'Curve', 'Step', 'Saw', 'Sub'], init: [1, 0, 0, 0, 0], color: TEAL_UI },
		gendyview: true
	},
	voice(P, js, recv) {
		const code = fs.readFileSync(path.join(ROOT, 'cex_instr_Gendy', 'other', 'gendy.genexpr'), 'utf8');
		const g = genBox(P, code, 4, 5, 20, 420);
		const ln = P.obj('line~', 20, 130), mf = P.obj('mtof~', 20, 160);
		P.link(js, 0, ln, 0); P.link(ln, 0, mf, 0); P.link(mf, 0, g, 0);          // pitch: MIDI note -> Hz
		const amp = P.obj('adsr~ 2 300 0.7 400', 200, 130), mod = P.obj('adsr~ 2 300 0 300', 360, 130);
		P.link(js, 1, amp, 0); P.link(js, 2, mod, 0);
		// trigger: every note (and Reset) draws a new polygon
		const gz = P.obj('> 0.', 200, 330), gs = P.obj('sig~', 200, 360); P.link(js, 1, gz, 0); P.link(gz, 0, gs, 0); P.link(gs, 0, g, 1);
		const rs = P.obj('sig~', 280, 360); P.link(recv('reset'), 0, rs, 0); P.link(rs, 0, g, 1);
		[['Points', 'points'], ['Amp Step', 'astep'], ['Dur Step', 'dstep'], ['Spread', 'spread'], ['Dist', 'dist'], ['Order', 'order'],
			['Dur Law', 'ddist'], ['Mirror', 'wall'], ['Low', 'low'], ['Saw Sync', 'sawsync']]
			.forEach(([n, m]) => P.link(recv(n, 'prepend ' + m), 0, g, 0));
		// modulation of the steps: envelope x Env>Amp / Env>Dur, LFO orbit (sine on amp step, cosine on dur step)
		const [c1, c2] = lfoPair(P, 600, 100);
		const orb = recv('Orbit', '* 0.5');
		const o1 = P.obj('*~ 0.', 600, 190), o2 = P.obj('*~ 0.', 680, 190);
		P.link(c1, 0, o1, 0); P.link(c2, 0, o2, 0); P.link(orb, 0, o1, 1); P.link(orb, 0, o2, 1);
		const ex = P.obj('*~ 0.', 360, 190), ey = P.obj('*~ 0.', 440, 190);
		P.link(mod, 0, ex, 0); P.link(mod, 0, ey, 0); P.link(recv('Env Amp'), 0, ex, 1); P.link(recv('Env Dur'), 0, ey, 1);
		P.link(ex, 0, g, 2); P.link(o1, 0, g, 2); P.link(ey, 0, g, 3); P.link(o2, 0, g, 3);
		// mix of the four readings of the polygon and of the sawtooth
		const vca = P.obj('*~', 20, 560), o = P.obj('out~ 1', 20, 600);
		['Line', 'Curve', 'Step', 'Sub', 'Saw'].forEach((n, i) => {
			const gn = P.obj('*~ 0.', 20 + i * 100, 500); P.link(g, i, gn, 0); P.link(recv(n), 0, gn, 1); P.link(gn, 0, vca, 0);
		});
		P.link(amp, 0, vca, 1); P.link(vca, 0, o, 0);
		P.link(recv('Attack'), 0, amp, 1); P.link(recv('Decay'), 0, amp, 2);
		P.link(recv('Sustain'), 0, amp, 3); P.link(recv('Release'), 0, amp, 4);
		P.link(recv('Env Attack'), 0, mod, 1);
		const md = recv('Env Decay'); P.link(md, 0, mod, 2); P.link(md, 0, mod, 4);
	},
	extras(P, dial, place) {
		const LAWS = ['Uni', 'Cau', 'Log', 'Hyp', 'Asn', 'Exp', 'Poi'];
		const dt = P.menu('Dist', 'Amp law', LAWS.map(x => 'Amp: ' + x), 1, 20, 420, 76, 16);
		place(dt, 'Dist');
		const od = P.tab('Order', 'Order', ['1st', '2nd'], 1, 20, 450, 202, 16);
		place(od, 'Order');
		const s1 = P.obj('s ---dist', 20, 480), s2 = P.obj('s ---order', 140, 480);
		P.link(dt, 0, s1, 0); P.link(od, 0, s2, 0);
		// Reset button (and Launchpad pad): a short pulse to every voice
		const rb = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
			mode: 0, text: 'Reset', patching_rect: [260, 420, 84, 16], varname: 'Reset' });
		place(rb, 'Reset');
		const tb = P.obj('t b b', 260, 450), on = P.msg('1', 260, 480), dl = P.obj('delay 30', 320, 480), off = P.msg('0', 320, 510),
			ss = P.obj('s ---reset', 260, 540);
		P.link(rb, 0, tb, 0); P.link(tb, 1, on, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, off, 0);
		P.link(on, 0, ss, 0); P.link(off, 0, ss, 0);
		const lpSel = P.obj('sel 1', 260, 400); P.link(lpSel, 0, tb, 0);      // from the Launchpad pad (1 = pressed)
		// controls of v2: law of the durations, limit at 3 Hz, hard sync of the sawtooth
		P.hi = true;
		const dl2 = P.menu('Dur Law', 'Dur law', ['Dur: same'].concat(LAWS.map(x => 'Dur: ' + x)), 0, 420, 420, 76, 16), lw = P.toggle('Low', 'Low', 'Low 3 Hz', 0, 420, 450, 68, 16),
			ss2 = P.toggle('Saw Sync', 'Saw Sync', 'Sync', 1, 420, 480, 36, 16);
		[[dl2, 'Dur Law'], [lw, 'Low'], [ss2, 'Saw Sync']].forEach(([o, n], i) => { place(o, n); const s = P.obj('s ---' + snd(n), 520, 420 + i * 30); P.link(o, 0, s, 0); });
		P.hi = false;
		// polygon display (simulation with the same parameters)
		const gv = P.v8ui('gy_gendyview.js', 0, 820, 620, 202, 40); place(P.namebox(gv, 'disp'), 'disp');
		[['Points', 'points'], ['Amp Step', 'astep'], ['Dur Step', 'dstep'], ['Spread', 'spread']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 820 + i * 90, 590); P.link(dial[n], 0, p, 0); P.link(p, 0, gv, 0);
		});
		const pd = P.obj('prepend dist', 1180, 590); P.link(dt, 0, pd, 0); P.link(pd, 0, gv, 0);
		const po = P.obj('prepend order', 1270, 590); P.link(od, 0, po, 0); P.link(po, 0, gv, 0);
		const pr = P.msg('reset', 1360, 590); P.link(tb, 1, pr, 0); P.link(pr, 0, gv, 0);
		P.hi = true;
		[[dl2, 'ddist'], [dial.Mirror, 'wall'], [lw, 'low']].forEach(([o, m], i) => { const p = P.obj('prepend ' + m, 1440 + i * 90, 590); P.link(o, 0, p, 0); P.link(p, 0, gv, 0); });
		P.hi = false;
		// XY pad amp step x dur step, with the LFO orbit
		const xy = P.v8ui('gy_xy.js', 1, 820, 400, 184, 140); place(P.namebox(xy, 'xy'), 'xy');
		const xr = P.obj('route x y', 820, 560);
		P.link(xy, 0, xr, 0); P.link(xr, 0, dial['Amp Step'], 0); P.link(xr, 1, dial['Dur Step'], 0);
		const sx = P.obj('prepend setx', 1000, 400), sy = P.obj('prepend sety', 1000, 430), so = P.obj('prepend orbit', 1000, 460);
		P.link(dial['Amp Step'], 0, sx, 0); P.link(dial['Dur Step'], 0, sy, 0); P.link(dial.Orbit, 0, so, 0);
		[sx, sy, so].forEach(s => P.link(s, 0, xy, 0));
		// mix faders (layout B)
		const mx = P.v8ui('gy_mix.js', 1, 1120, 400, 124, 138); place(P.namebox(mx, 'mix'), 'mix');
		const mr = P.obj('route Line Curve Step Sub Saw', 1120, 560);
		P.link(mx, 0, mr, 0);
		[['Line', 0], ['Curve', 1], ['Step', 2], ['Sub', 4], ['Saw', 3]].forEach(([n, f], i) => {     // f: fader
			P.link(mr, i, dial[n], 0);
			P.hi = n === 'Saw';
			const p = P.obj('prepend show ' + f, 1260, 400 + i * 30); P.link(dial[n], 0, p, 0); P.link(p, 0, mx, 0);
			P.hi = false;
		});
		return { Dist: dt, Order: od, Reset: lpSel, 'Dur Law': dl2, Low: lw, 'Saw Sync': ss2 };
	}
};

// =====================================================================================
// cex_instr_Additive (additive oscillator, 32 drawn harmonics, gen~)
// =====================================================================================
const ADD = {
	name: 'cex_instr_Additive', p: 'ad', dir: 'cex_instr_Additive',
	// v2: Damp, Width, Drift, and a spectrum from a WAV file
	XP: { kind: 'motion', voices: 4 }, W: 784,
	NEW: [['Damp', 0], ['Width', 0], ['Drift', 0], ['Octave', 0]],
	OCT: [[608, 2, 52, 15], [604, 3, 52, 15]],
	DIALS: [
		['Morph', 'Morph', 0, 1, 0, { color: TEAL }, 'voice'],
		['Tilt', 'Tilt', -1, 1, 0, { color: TEAL }, 'voice'],
		['Odd Even', 'Odd/Even', -1, 1, 0, { color: TEAL }, 'voice'],
		['Stretch', 'Stretch', -1, 1, 0, { color: TEAL }, 'voice'],
		['Partials', 'Partials', 1, 32, 32, { unit: 0, int: true, color: TEAL }, 'voice'],
		['Env Attack', 'Env A', 0, 5000, 2, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Env Decay', 'Env D', 1, 5000, 300, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['LFO Rate', 'LFO Rate', 0.01, 20, 0.3, { unit: 3, exp: 3, color: PURPLE }, 'voice'],
		['Env Morph', 'Env>Mor', -1, 1, 0, { color: PURPLE }, 'voice'],
		['Env Tilt', 'Env>Tilt', -1, 1, 0, { color: PURPLE }, 'voice'],
		['LFO Morph', 'LFO>Mor', 0, 1, 0, { color: PURPLE }, 'voice'],
		...AMP, ...PLAY,
		['Damp', 'Damp', 0, 1, 0, { color: PURPLE, v2: true }, 'voice'],
		['Width', 'Width', 0, 1, 0, { color: PURPLE, v2: true }, 'voice'],
		['Drift', 'Drift', 0, 20, 0, { unit: 9, units: '%.1f ct', color: PURPLE, v2: true }, 'voice']
	],
	BANKS: [
		['Shape', ['Morph', 'Tilt', 'Odd Even', 'Stretch', 'Partials', 'Env Morph', 'LFO Morph', 'Level']],
		['Mod · Amp', ['Env Attack', 'Env Decay', 'Env Tilt', 'LFO Rate', 'Attack', 'Decay', 'Release', 'Transp']],
		['Motion', ['Damp', 'Width', 'Drift', 'Morph', 'Stretch', 'Env Tilt', 'Attack', 'Release']],
		['Tuning', ['Octave', 'Fine', 'Transp', 'Glide', 'Bend', 'Drift', 'Voices', 'Level']]
	],
	R: {
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panA1: [[2, 2, 214, 165], null], panA2: [[220, 2, 92, 165], null], panA3: [[316, 2, 140, 165], null],
		panA4: [[460, 2, 92, 165], null], panA5: [[556, 2, 106, 165], null],
		panB1: [null, [2, 2, 330, 165]], panB2: [null, [336, 2, 92, 165]], panB3: [null, [432, 2, 230, 165]],
		lbl_harm: [[8, 4, 70, 16], [8, 4, 70, 14]], lbl_shape: [[226, 4, 50, 16], [342, 4, 50, 14]],
		lbl_mod: [[322, 4, 40, 16], null], lbl_amp: [[466, 4, 40, 16], null], lbl_play: [[560, 4, 40, 16], null],
		lbl_mout: [null, [438, 4, 140, 14]],
		Edit: [[150, 4, 60, 14], [196, 4, 60, 14]],
		Copy: [[110, 146, 100, 16], [260, 4, 66, 14]],
		edit: [[8, 22, 202, 100], [8, 22, 318, 118]],
		Wave: [[8, 126, 202, 16], [8, 146, 318, 16]],
		Morph: [d(224, 20), null], Tilt: [d(268, 20), null], 'Odd Even': [d(224, 68), null], Stretch: [d(268, 68), d(612, 22)],
		Partials: [d(224, 116), null], Fine: [d(268, 116), null],
		mix: [null, [342, 22, 80, 138]],
		'Env Attack': [d(320, 22), null], 'Env Decay': [d(364, 22), null], 'LFO Rate': [d(408, 22), d(436, 22)],
		'Env Morph': [d(320, 94), d(524, 22)], 'Env Tilt': [d(364, 94), d(568, 22)], 'LFO Morph': [d(408, 94), d(480, 22)],
		Attack: [d(464, 22), d(436, 92)], Decay: [d(508, 22), null], Sustain: [d(464, 94), null],
		Release: [d(508, 94), d(480, 92)],
		Transp: [d(560, 20), d(524, 92)], Glide: [d(604, 20), null], Bend: [d(560, 68), null],
		Velo: [d(604, 68), d(568, 92)], Voices: [d(560, 116), null], Level: [d(604, 116), d(612, 92)],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[464, 146, 84, 16], [436, 146, 84, 16]],
		'LFO Sync': [[364, 4, 32, 14], [524, 146, 32, 16]], 'LFO Div': [[400, 4, 52, 14], [560, 146, 52, 16]]
	},
	LABELS: [['lbl_harm', 'Harmonics', TEAL], ['lbl_shape', 'Shape', TEAL], ['lbl_mod', 'Mod', PURPLE],
		['lbl_amp', 'Amp', GREY_TXT], ['lbl_play', 'Play', GREY_TXT], ['lbl_mout', 'Mod · Amp · Out', GREY_TXT]],
	lp: { top: { key: 'Wave', n: 6, width: 6, stored: false, toggle: { x: 6, key: 'Edit' }, mom: { x: 7, key: 'Copy' } },
		faders: [['Morph', 0, 1], ['Tilt', -1, 1], ['Odd Even', -1, 1]],
		cur: { Edit: 0, Morph: 0, Tilt: 0, 'Odd Even': 0 },
		scene: { 1: { page: [['Damp', 0, 1], ['Width', 0, 1], ['Drift', 0, 20]], color: 'purple' } } },
	tabs: ['Edit'],
	scripts: {
		xy: { x: 0, y: 0.5, lx: 'Morph', ly: 'Tilt', color: TEAL_UI, grid: false, orbit: false },
		mix: { names: ['Morph', 'Tilt', 'OddEven'], labels: ['Morph', 'Tilt', 'O/E'], init: [0, 0.5, 0.5], color: TEAL_UI },
		adedit: true
	},
	voice(P, js, recv) {
		const code = fs.readFileSync(path.join(ROOT, 'cex_instr_Additive', 'other', 'additive.genexpr'), 'utf8');
		const g = genBox(P, code, 6, 2, 20, 420);
		// the weights buffer: named at load and again when the device is ready (the buffer exists by then)
		const lb = P.obj('loadbang', 460, 330), bm = P.msg('w ---ad', 460, 360), rb = P.obj('r ---adset', 560, 330);
		P.link(lb, 0, bm, 0); P.link(rb, 0, bm, 0); P.link(bm, 0, g, 0);
		const ln = P.obj('line~', 20, 130), mf = P.obj('mtof~', 20, 160);
		P.link(js, 0, ln, 0); P.link(ln, 0, mf, 0); P.link(mf, 0, g, 0);          // pitch: MIDI note -> Hz
		const amp = P.obj('adsr~ 2 300 0.7 400', 200, 130), mod = P.obj('adsr~ 2 300 0 300', 360, 130);
		P.link(js, 1, amp, 0); P.link(js, 2, mod, 0);
		P.link(amp, 0, g, 5);                                                  // the engine rests while the envelope is at 0
		// every note resets the phases of the partials
		const gz = P.obj('> 0.', 200, 330), gs = P.obj('sig~', 200, 360); P.link(js, 1, gz, 0); P.link(gz, 0, gs, 0); P.link(gs, 0, g, 1);
		[['Morph', 'morph'], ['Tilt', 'tilt'], ['Odd Even', 'oe'], ['Stretch', 'stretch'], ['Partials', 'partials'],
			['Damp', 'damp'], ['Width', 'width'], ['Drift', 'drift']]
			.forEach(([n, m]) => P.link(recv(n, 'prepend ' + m), 0, g, 0));
		// v2: a count of the notes, so Damp starts again also when a voice is stolen
		const ns = P.obj('sel 1', 280, 330), nc = P.obj('counter 1 9999', 280, 355), nq = P.obj('sig~', 280, 380);
		P.link(js, 2, ns, 0); P.link(ns, 0, nc, 0); P.link(nc, 0, nq, 0); P.link(nq, 0, g, 4);
		// modulation: envelope x Env>Morph / Env>Tilt, LFO on Morph (0..1 -> +-0.5)
		const [lfo] = lfoPair(P, 600, 100);
		const lm = P.obj('*~ 0.', 600, 190); P.link(lfo, 0, lm, 0); P.link(recv('LFO Morph', '* 0.5'), 0, lm, 1);
		const em = P.obj('*~ 0.', 360, 190), et = P.obj('*~ 0.', 440, 190);
		P.link(mod, 0, em, 0); P.link(mod, 0, et, 0); P.link(recv('Env Morph'), 0, em, 1); P.link(recv('Env Tilt'), 0, et, 1);
		P.link(em, 0, g, 2); P.link(lm, 0, g, 2); P.link(et, 0, g, 3);
		[0, 1].forEach(c => {
			const vca = P.obj('*~', 20 + c * 100, 560), o = P.obj('out~ ' + (c + 1), 20 + c * 100, 600);
			P.link(g, c, vca, 0); P.link(amp, 0, vca, 1); P.link(vca, 0, o, 0);
		});
		P.link(recv('Attack'), 0, amp, 1); P.link(recv('Decay'), 0, amp, 2);
		P.link(recv('Sustain'), 0, amp, 3); P.link(recv('Release'), 0, amp, 4);
		P.link(recv('Env Attack'), 0, mod, 1);
		const md = recv('Env Decay'); P.link(md, 0, mod, 2); P.link(md, 0, mod, 4);
	},
	extras(P, dial, place) {
		// the weights: buffer~ ---ad (64 samples) written by the editor, saved with the set (pattr blob)
		P.add({ maxclass: 'newobj', text: 'buffer~ ---ad 10 1', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'],
			patching_rect: [820, 300, 140, 22], varname: 'adbuf' });
		const ed = P.v8ui('ad_adedit.js', 1, 820, 400, 202, 100); place(P.namebox(ed, 'edit'), 'edit');
		const td = P.obj('live.thisdevice', 820, 340), tb = P.obj('t b b', 820, 365), bm = P.msg('buf ---ad', 820, 390),
			ss = P.obj('s ---adset', 920, 390);
		P.link(td, 0, tb, 0); P.link(tb, 1, bm, 0); P.link(bm, 0, ed, 0); P.link(tb, 0, ss, 0);
		const ds = P.obj('dspstate~', 1000, 340), psr = P.obj('prepend sr', 1000, 370);
		P.link(ds, 1, psr, 0); P.link(psr, 0, ed, 0);
		P.add({ maxclass: 'newobj', text: 'pattr adstore @bindto edit', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
			patching_rect: [1100, 300, 180, 22], varname: 'adstore', parameter_enable: 1,
			saved_attribute_attributes: { valueof: { parameter_longname: 'adstore', parameter_shortname: 'adstore', parameter_type: 3, parameter_invisible: 1 } } });
		// last note (greys the harmonics over Nyquist), Partials and Stretch for the display
		const mi = P.obj('midiin', 1100, 340), mp = P.obj('midiparse', 1100, 365), gt = P.obj('if $i2 > 0 then $i1', 1100, 490);
		P.link(mi, 0, mp, 0); P.link(mp, 0, gt, 0);   // note-on only (velocity > 0)
		const pn = P.obj('prepend note', 1100, 515); P.link(gt, 0, pn, 0); P.link(pn, 0, ed, 0);
		[['Partials', 'partials'], ['Stretch', 'stretch']].forEach(([n, m], i) => {
			const p = P.obj('prepend ' + m, 1240 + i * 100, 515); P.link(dial[n], 0, p, 0); P.link(p, 0, ed, 0);
		});
		// Edit A/B (stored, also on the Launchpad), presets (not stored), Copy A -> B
		const et = P.tab('Edit', 'Edit', ['A', 'B'], 0, 20, 420, 60, 14, 1);
		place(et, 'Edit');
		const pe = P.obj('prepend edit', 20, 450); P.link(et, 0, pe, 0); P.link(pe, 0, ed, 0);
		const wt = P.tab('Wave', 'Wave', ['Saw', 'Sqr', 'Tri', 'Organ', 'Bell', 'Rand', 'Clear'], undefined, 100, 420, 202, 16, 2, 1);
		place(wt, 'Wave');
		const pp = P.obj('prepend preset', 100, 450); P.link(wt, 0, pp, 0); P.link(pp, 0, ed, 0);
		const cb = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0,
			mode: 0, text: 'A → B', patching_rect: [320, 420, 100, 16], varname: 'Copy' });
		place(cb, 'Copy');
		const cm = P.msg('copy', 320, 480); P.link(cb, 0, cm, 0); P.link(cm, 0, ed, 0);
		const lpSel = P.obj('sel 1', 320, 450); P.link(lpSel, 0, cm, 0);      // from the Launchpad pad (1 = pressed)
		// Shape faders (layout B): Morph 0..1, Tilt and Odd/Even -1..1
		const mx = P.v8ui('ad_mix.js', 1, 1400, 400, 80, 138); place(P.namebox(mx, 'mix'), 'mix');
		const mr = P.obj('route Morph Tilt OddEven', 1400, 560);
		P.link(mx, 0, mr, 0);
		[['Morph', false], ['Tilt', true], ['Odd Even', true]].forEach(([n, bip], i) => {
			const to = bip ? P.obj('scale 0. 1. -1. 1.', 1400 + i * 110, 590) : null;
			if (to) { P.link(mr, i, to, 0); P.link(to, 0, dial[n], 0); } else P.link(mr, i, dial[n], 0);
			const fr = bip ? P.obj('scale -1. 1. 0. 1.', 1520 + i * 110, 400) : null;
			const p = P.obj('prepend show ' + i, 1520 + i * 110, 430);
			if (fr) { P.link(dial[n], 0, fr, 0); P.link(fr, 0, p, 0); } else P.link(dial[n], 0, p, 0);
			P.link(p, 0, mx, 0);
		});
		return { Edit: et, Wave: wt, Copy: lpSel, editor: ed };
	}
};

// =====================================================================================
// cex_instr_TableOsc: band-limited wavetable oscillator (gen~), banks built by a script
// (Wakefield and Taylor ch. 9: mipmap levels; Lyon ch. 5: cross-fade to a new table)
// =====================================================================================
const both = r => [r, r];
const TOSC = {
	name: 'cex_instr_TableOsc', p: 'to', dir: 'cex_instr_TableOsc',
	// v2: Unison (inside the gen~ engine of the voice)
	XP: { kind: 'uni', voices: 4, items: ['1', '2', '4'] }, W: 936,
	// v3: Warp (in the gen~ engine) and Spectral (in to_tables.js), panel panW on the right
	NEW: [['Unison', 0], ['Detune', 15], ['Width', 0.7], ['Offset', 0.1],
		['Warp', 0], ['Warp Amount', 0], ['Warp Ratio', 1], ['Env Warp', 0], ['LFO Warp', 0], ['Stretch', 0], ['Smear', 0]],
	WARPS: ['Off', 'FM', 'PW', 'Sync', 'Fold'],
	BANK_NAMES: ['Basic', 'Harmonic', 'Formant', 'PWM', 'User'],
	DIALS: [
		['Position', 'Position', 0, 1, 0, { color: TEAL }, 'voice'],
		['Fade', 'Fade', 0, 2000, 50, { unit: 2, exp: 3, color: TEAL }, 'voice'],
		['Wave', 'Wave', 0, 1, 1, { color: TEAL }, 'voice'],
		['Sub', 'Sub', 0, 1, 0, { color: TEAL }, 'voice'],
		['Env Attack', 'Env A', 0, 5000, 2, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['Env Decay', 'Env D', 1, 5000, 300, { unit: 2, exp: 3, color: PURPLE }, 'voice'],
		['LFO Rate', 'LFO Rate', 0.01, 20, 0.3, { unit: 3, exp: 3, color: PURPLE }, 'voice'],
		['Env Pos', 'Env>Pos', -1, 1, 0, { color: PURPLE }, 'voice'],
		['LFO Pos', 'LFO>Pos', 0, 1, 0, { color: PURPLE }, 'voice'],
		...AMP, ...PLAY,
		['Detune', 'Detune', 0, 50, 15, { unit: 9, units: '%.0f ct', color: TEAL, v2: true }, 'voice'],
		['Width', 'Width', 0, 1, 0.7, { color: TEAL, v2: true }, 'voice'],
		['Offset', 'Offset', 0, 1, 0.1, { color: TEAL, v2: true }, 'voice'],
		['Warp Amount', 'Amount', 0, 1, 0, { color: AMBER, v2: true }, 'voice'],
		['Warp Ratio', 'Ratio', 1, 8, 1, { int: true, unit: 9, units: '\u00d7%d', v2: true }, 'voice'],
		['Env Warp', 'Env', -1, 1, 0, { color: AMBER, v2: true }, 'voice'],
		['LFO Warp', 'LFO', 0, 1, 0, { color: AMBER, v2: true }, 'voice'],
		['Stretch', 'Stretch', -1, 1, 0, { color: PURPLE, v2: true }, 'own'],
		['Smear', 'Smear', 0, 1, 0, { color: PURPLE, v2: true }, 'own']
	],
	BANKS: [
		['Table', ['Position', 'Bank', 'Fade', 'Env Pos', 'LFO Pos', 'LFO Rate', 'Sub', 'Level']],
		['Amp', ['Attack', 'Decay', 'Sustain', 'Release', 'Env Attack', 'Env Decay', 'Glide', 'Velo']],
		['Unison', ['Unison', 'Detune', 'Width', 'Offset', 'Position', 'Env Pos', 'LFO Pos', 'Level']],
		['Warp · Spectral', ['Warp', 'Warp Amount', 'Warp Ratio', 'Env Warp', 'LFO Warp', 'Stretch', 'Smear', 'Position']]
	],
	R: {
		panW: both([786, 2, 148, 165]), lbl_warp: both([792, 4, 60, 16]), lbl_spec: both([792, 97, 60, 16]), lbl_bank2: both([858, 97, 74, 16]),
		Warp: both([792, 21, 136, 16]), 'Warp Amount': both([788, 41, 40, 48]), 'Warp Ratio': both([825, 41, 36, 48]), 'Env Warp': both([860, 41, 36, 48]), 'LFO Warp': both([895, 41, 36, 48]),
		Stretch: both(d(798, 113)), Smear: both(d(844, 113)), specreset: both([890, 129, 38, 17]),
		panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
		panA1: [[2, 2, 250, 165], null], panA2: [[256, 2, 56, 165], null], panA3: [[316, 2, 140, 165], null],
		panA4: [[460, 2, 92, 165], null], panA5: [[556, 2, 106, 165], null],
		panB1: [null, [2, 2, 330, 165]], panB2: [null, [336, 2, 92, 165]], panB3: [null, [432, 2, 230, 165]],
		lbl_table: [[8, 4, 60, 16], [8, 4, 60, 14]], lbl_mix: [[262, 4, 40, 16], null], lbl_bank: [null, [342, 4, 60, 14]],
		lbl_mod: [[322, 4, 40, 16], null], lbl_amp: [[466, 4, 40, 16], null], lbl_play: [[560, 4, 54, 16], null],
		lbl_mout: [null, [438, 4, 140, 14]],
		Bank: [[8, 22, 70, 92], [342, 22, 80, 138]],
		view: [[84, 22, 162, 92], [8, 20, 318, 142]],
		drop: [[8, 120, 70, 42], null],
		Position: [d(84, 116), null], Fade: [d(128, 116), null], Fine: [d(172, 116), null],
		Wave: [d(262, 20), d(612, 22)], Sub: [d(262, 68), d(568, 22)],
		'Env Attack': [d(320, 22), null], 'Env Decay': [d(364, 22), null], 'LFO Rate': [d(408, 22), d(524, 22)],
		'Env Pos': [d(320, 94), d(436, 22)], 'LFO Pos': [d(364, 94), d(480, 22)],
		Attack: [d(464, 22), d(436, 92)], Decay: [d(508, 22), null], Sustain: [d(464, 94), null],
		Release: [d(508, 94), d(480, 92)],
		Transp: [d(560, 20), d(524, 92)], Glide: [d(604, 20), null], Bend: [d(560, 68), null],
		Velo: [d(604, 68), d(568, 92)], Voices: [d(560, 116), null], Level: [d(604, 116), d(612, 92)],
		UI: [[616, 4, 42, 15], [616, 4, 42, 15]],
		Launchpad: [[464, 146, 84, 16], [436, 146, 84, 16]],
		'LFO Sync': [[364, 4, 32, 14], [524, 146, 32, 16]], 'LFO Div': [[400, 4, 52, 14], [560, 146, 52, 16]]
	},
	LABELS: [['lbl_table', 'Table', TEAL], ['lbl_mix', 'Mix', TEAL], ['lbl_bank', 'Bank', AMBER], ['lbl_mod', 'Mod', PURPLE],
		['lbl_amp', 'Amp', GREY_TXT], ['lbl_play', 'Play · Out', GREY_TXT], ['lbl_mout', 'Mod · Amp · Out', GREY_TXT]],
	lp: { top: { key: 'Bank', n: 5, width: 5, stored: true },
		faders: [['Position', 0, 1], ['Env Pos', -1, 1], ['LFO Pos', 0, 1]],
		cur: { Bank: 0, Position: 0, 'Env Pos': 0, 'LFO Pos': 0, Warp: 0 },
		scene: { 1: UNI_SCENE(3)[1], 4: { page: UNI_SCENE(3)[4].page, page2: [['Warp_Amount', 0, 1], ['Stretch', -1, 1], ['Smear', 0, 1]], color: 'teal' } },
		cycle: { x: 5, key: 'Warp', n: 5 } },
	tabs: ['Bank', 'Warp'],
	scripts: { tables: true },
	voice(P, js, recv) {
		const code = fs.readFileSync(path.join(ROOT, 'cex_instr_TableOsc', 'other', 'tableosc.genexpr'), 'utf8');
		const g = genBox(P, code, 4, 2, 20, 420);
		// the table buffer: named at load and again when the script has sized it
		const lb = P.obj('loadbang', 460, 330), bm = P.msg('tab ---totab', 460, 360), rb = P.obj('r ---toset', 560, 330);
		P.link(lb, 0, bm, 0); P.link(rb, 0, bm, 0); P.link(bm, 0, g, 0);
		const ln = P.obj('line~', 20, 130), mf = P.obj('mtof~', 20, 160);
		P.link(js, 0, ln, 0); P.link(ln, 0, mf, 0); P.link(mf, 0, g, 0);          // pitch: MIDI note -> Hz
		const amp = P.obj('adsr~ 2 300 0.7 400', 200, 130), mod = P.obj('adsr~ 2 300 0 300', 360, 130);
		P.link(js, 1, amp, 0); P.link(js, 2, mod, 0);
		P.link(amp, 0, g, 3);                                                  // the engine rests while the envelope is at 0
		[['Position', 'pos'], ['Fade', 'fade'], ['Wave', 'wlev'], ['Sub', 'slev'], ['tosel', 'sel'], ['tonf', 'nf'],
			['Unison', 'uni'], ['Detune', 'det'], ['Width', 'wid'], ['Offset', 'uoff'],
			['Warp', 'wmod'], ['Warp Amount', 'wamt'], ['Warp Ratio', 'wrat']]
			.forEach(([n, m]) => P.link(recv(n, 'prepend ' + m), 0, g, 0));
		// Position modulation: envelope x Env>Pos, LFO x LFO>Pos (0..1 -> +-0.5)
		const [lfo] = lfoPair(P, 600, 100);
		const lm = P.obj('*~ 0.', 600, 190); P.link(lfo, 0, lm, 0); P.link(recv('LFO Pos', '* 0.5'), 0, lm, 1);
		const em = P.obj('*~ 0.', 360, 190);
		P.link(mod, 0, em, 0); P.link(recv('Env Pos'), 0, em, 1);
		P.link(em, 0, g, 1); P.link(lm, 0, g, 1);
		// the same two on Warp
		const lw = P.obj('*~ 0.', 600, 220), ew = P.obj('*~ 0.', 360, 220);
		P.link(lfo, 0, lw, 0); P.link(recv('LFO Warp', '* 0.5'), 0, lw, 1); P.link(mod, 0, ew, 0); P.link(recv('Env Warp'), 0, ew, 1);
		P.link(ew, 0, g, 2); P.link(lw, 0, g, 2);
		[0, 1].forEach(c => {
			const vca = P.obj('*~', 20 + c * 100, 560), o = P.obj('out~ ' + (c + 1), 20 + c * 100, 600);
			P.link(g, c, vca, 0); P.link(amp, 0, vca, 1); P.link(vca, 0, o, 0);
		});
		P.link(recv('Attack'), 0, amp, 1); P.link(recv('Decay'), 0, amp, 2);
		P.link(recv('Sustain'), 0, amp, 3); P.link(recv('Release'), 0, amp, 4);
		P.link(recv('Env Attack'), 0, mod, 1);
		const md = recv('Env Decay'); P.link(md, 0, mod, 2); P.link(md, 0, mod, 4);
	},
	extras(P, dial, place) {
		// the tables (2 sets x 11 levels x 64 frames x 2048) and the dropped user file
		P.add({ maxclass: 'newobj', text: 'buffer~ ---totab 100 1', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'],
			patching_rect: [820, 300, 150, 22], varname: 'tobuf' });
		const ub = P.add({ maxclass: 'newobj', text: 'buffer~ ---touser 100 1', numinlets: 1, numoutlets: 2, outlettype: ['float', 'bang'],
			patching_rect: [1000, 300, 150, 22], varname: 'touser' });
		const tj = P.obj('v8 to_tables.js', 820, 460); P.get(tj).varname = 'tables';
		const td = P.obj('live.thisdevice', 820, 340), tb = P.obj('t b b', 820, 370), bm = P.msg('buf ---totab ---touser', 900, 400),
			dl = P.obj('delay 100', 820, 400), im = P.msg('init', 820, 430);
		P.link(td, 0, tb, 0); P.link(tb, 1, bm, 0); P.link(bm, 0, tj, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, im, 0); P.link(im, 0, tj, 0);
		const ul = P.msg('userloaded', 1000, 340); P.link(ub, 1, ul, 0); P.link(ul, 0, tj, 0);
		// Bank (stored, on the Launchpad)
		const bk = P.tab('Bank', 'Bank', this.BANK_NAMES, 0, 20, 420, 70, 92, 0, 5);
		place(bk, 'Bank');
		const pb = P.obj('prepend bank', 20, 520); P.link(bk, 0, pb, 0); P.link(pb, 0, tj, 0);
		// script -> voices (set, frames, rebind) and Bank tab (after a drop)
		const rt = P.obj('route sel nf rebind bank readuser', 820, 500);
		P.link(tj, 0, rt, 0);
		const s1 = P.obj('s ---tosel', 820, 530), s2 = P.obj('s ---tonf', 900, 530), s3 = P.obj('s ---toset', 980, 530);
		P.link(rt, 0, s1, 0); P.link(rt, 1, s2, 0); P.link(rt, 2, s3, 0); P.link(rt, 3, bk, 0);
		const rp = P.obj('prepend replace', 1100, 530); P.link(rt, 4, rp, 0); P.link(rp, 0, ub, 0);
		// drop a WAV file (frames of 2048 samples, or one cycle). In Live live.drop must be a parameter (type 4,
		// file) to receive drops, as in the Cycling '74 examples; the parameter also saves the path with the set
		// and sends it again when the set is opened.
		const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop WAV',
			decodemode: 0, patching_rect: [1200, 300, 70, 42], varname: 'drop',
			saved_attribute_attributes: { valueof: { parameter_longname: 'User file', parameter_shortname: 'File', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
		place(dr, 'drop');
		const pl = P.obj('prepend load', 1200, 360); P.link(dr, 0, pl, 0); P.link(pl, 0, tj, 0);
		// display: frames of the set playing; in layout B it is also the Position fader
		const vw = P.v8ui('to_tableview.js', 1, 820, 600, 162, 92); place(P.namebox(vw, 'view'), 'view');
		P.link(tj, 1, vw, 0);
		const pp = P.obj('prepend pos', 1000, 600); P.link(dial.Position, 0, pp, 0); P.link(pp, 0, vw, 0);
		P.link(vw, 0, dial.Position, 0);
		// v3: Warp and Spectral
		P.hi = true;
		const wt = place(P.tab('Warp', 'Warp', this.WARPS, 0, 400, 1100, 136, 16), 'Warp'), sw = P.obj('s ---' + snd('Warp'), 400, 1130);
		P.link(wt, 0, sw, 0);
		[[wt, 'warp'], [dial['Warp Amount'], 'amt'], [dial['Warp Ratio'], 'ratio']].forEach(([o, k], i) => { const p = P.obj('prepend ' + k, 560 + i * 110, 1130); P.link(o, 0, p, 0); P.link(p, 0, vw, 0); });
		['Stretch', 'Smear', 'Fade'].forEach((n, i) => { const p = P.obj('prepend ' + n.toLowerCase(), 560 + i * 110, 1160); P.link(dial[n], 0, p, 0); P.link(p, 0, tj, 0); });
		const rb = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: 'Reset', texton: 'Reset', patching_rect: [400, 1160, 38, 17] }), z = P.obj('t b', 400, 1190), m0 = P.msg('0', 450, 1190);
		place(P.namebox(rb, 'specreset'), 'specreset'); P.link(rb, 0, z, 0); P.link(z, 0, m0, 0); P.link(m0, 0, dial.Stretch, 0); P.link(m0, 0, dial.Smear, 0);
		[['lbl_warp', 'Warp', AMBER], ['lbl_spec', 'Spectral', PURPLE], ['lbl_bank2', 'whole bank', GREY_TXT]].forEach(([k, s, c], i) => place(P.namebox(P.comment(s, 1200, 1100 + i * 24, 80, { textcolor: c }), k), k));
		// Ratio counts only for FM: grey in the other modes
		const fm = P.add({ maxclass: 'newobj', text: '== 1', numinlets: 2, numoutlets: 1, outlettype: ['int'], patching_rect: [720, 1190, 40, 22] }), pa = P.obj('prepend active', 720, 1215); P.link(wt, 0, fm, 0); P.link(fm, 0, pa, 0); P.link(pa, 0, dial['Warp Ratio'], 0);
		P.boxes.find(x => x.box.varname === 'Warp Ratio').box.dimoff = 1;
		P.hi = false;
		return { Bank: bk, Warp: wt };
	}
};

// =====================================================================================
// common build
// =====================================================================================
Patcher.prototype.namebox = function (id, v) { this.get(id).varname = v; return id; };

// [gen~] with one codebox (GenExpr code), as genBox in cex_audio_Filter/other/genera_device.js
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

function voicePatch(C) {
	const P = new Patcher([100, 100, 1300, 700]);
	const inl = P.obj('in 1', 20, 20);   // inside poly~ messages arrive only through [in], not [inlet]
	const js = P.obj('v8 ' + C.p + '_voice.js', 20, 70);
	P.link(inl, 0, js, 0);
	if (C.XP && C.XP.alloc) Object.assign(P.get(js), { numoutlets: C.XP.outs || 6, outlettype: new Array(C.XP.outs || 6).fill('') });
	let x = 600;
	const made = {};
	// [r ---<name>] (+ optional object after it); one receiver per name and suffix
	const recv = (name, post) => {
		const k = name + '|' + (post || '');
		if (made[k]) return made[k];
		const r = P.obj('r ---' + snd(name), x, 300);
		let out = r;
		if (post) { out = P.obj(post, x, 325); P.link(r, 0, out, 0); }
		x += 110;
		return (made[k] = out);
	};
	C.voice(P, js, recv);
	['Fine', 'Transp', 'Glide', 'Velo'].forEach(n => P.link(recv(n, 'prepend ' + snd(n)), 0, js, 0));
	P.link(recv('bend', 'prepend bend'), 0, js, 0);
	const f = C.p + '_voice.maxpat', json = P.toJSON();
	if (C.REST) REST.restPatch(json, C.REST === true ? { env: 'adsr', wide: true } : { env: 'adsr', wide: true, keep: P.shuffleKeep, missed: [P.shuffleKeep[0], 0] });   // the engine rests when the voice is silent
	fs.writeFileSync(path.join(ROOT, C.dir, f), JSON.stringify(json, null, '\t') + '\n', 'utf8');
	console.log(C.name + ': written ' + f);
}

function device(C) {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: C.W || DEVICE_W });
	C.LAYOUT = {};
	if (C.XP) xrects(C);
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
	// panels (same order as cex_instr_ModalVoice: panBG last)
	Object.keys(C.R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		P.hi = k === 'panL' ? 3 : k === 'panX' || (k === 'panW' && C.name === 'cex_instr_TableOsc');   // panW of TableOsc is its v3 panel
		const p = P.panel(20 + i * 70, 820);
		P.hi = false;
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(P.namebox(p, k), k);
	});
	// MIDI, allocation, voices, output
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), pn = P.obj('prepend note', 20, 80);
	const al = P.obj('v8 ' + C.p + '_alloc.js' + (C.XP && C.XP.alloc ? ' ' + C.XP.alloc : ''), 20, 110),
		poly = P.obj('poly~ ' + C.p + '_voice ' + (C.XP ? C.XP.voices : 4), 20, 150);
	P.link(mi, 0, mp, 0); P.link(mp, 0, pn, 0); P.link(pn, 0, al, 0); P.link(al, 0, poly, 0);
	const xb = P.obj('xbendin', 160, 50), sub = P.obj('- 8192', 160, 80), dv = P.obj('/ 8192.', 160, 110),
		mul = P.obj('* 2.', 160, 140), sb = P.obj('s ---bend', 160, 170);
	P.link(mi, 0, xb, 0); P.link(xb, 0, sub, 0); P.link(sub, 0, dv, 0); P.link(dv, 0, mul, 0); P.link(mul, 0, sb, 0);
	const att = P.obj('*~ 0.5', 20, 200), lv = P.obj('*~ 0.5', 20, 260), po = P.obj('plugout~ 1 2', 20, 300);
	P.link(poly, 0, att, 0); P.link(att, 0, lv, 0); P.link(lv, 0, po, 0);
	let lvR = lv;
	if (C.XP) {                              // the voices are stereo
		Object.assign(P.get(poly), { numoutlets: 2, outlettype: ['signal', 'signal'] });
		P.hi = true;
		const a2 = P.obj('*~ 0.5', 90, 200); lvR = P.obj('*~ 0.5', 90, 260);
		P.hi = false;
		P.link(poly, 1, a2, 0); P.link(a2, 0, lvR, 0);
	}
	P.link(lvR, 0, po, 1);
	const db = P.obj('dbtoa', 160, 200), dm = P.msg('$1 20', 160, 230), dl = P.obj('line~', 160, 260);
	P.link(db, 0, dm, 0); P.link(dm, 0, dl, 0); P.link(dl, 0, lv, 1);
	if (C.XP) P.link(dl, 0, lvR, 1);
	// dials
	const dial = {};
	C.DIALS.forEach((dd, i) => {
		const [name, short, min, max, init, opts, dest] = dd;
		const px = 400 + (i % 8) * 60, py = 20 + Math.floor(i / 8) * 80;
		P.hi = opts.v3 ? 3 : !!opts.v2;
		const id = opts.num ? P.numbox(name, short, min, max, init, px, py, 42, 16) : P.dial(name, short, min, max, init, px, py, opts);
		place(id, name);
		dial[name] = id;
		if (dest === 'voice') { const s = P.obj('s ---' + snd(name), px, py + 52); P.link(id, 0, s, 0); }
		if (dest.startsWith('alloc:')) { const s = P.obj('prepend ' + dest.slice(6), px, py + 52); P.link(id, 0, s, 0); P.link(s, 0, al, 0); }
		if (dest === 'alloc') { const s = P.obj('prepend voices', px, py + 52); P.link(id, 0, s, 0); P.link(s, 0, al, 0); }
		P.hi = false;
	});
	P.link(dial.Bend, 0, mul, 1);
	P.link(dial.Level, 0, db, 0);
	const ctl = C.extras(P, dial, place);
	if (C.XP) xpanel(C, P, dial, ctl, place, al);
	if (C.PATH3) pathPanel3(C, P, dial, ctl, place);
	// LFO: free in Hz, or locked to Live's tempo with Sync and a division (not in snapshots or banks)
	if (C.R['LFO Sync']) {
		if (C.LFO3) P.hi = 3;
		const sy = P.toggle('LFO Sync', 'LFO Sync', 'Sync', 0, 1000, 600, 34, 14), dv = P.menu('LFO Div', 'LFO Div', DIV_LABELS, 3, 1040, 600, 56, 14);
		place(sy, 'LFO Sync'); place(dv, 'LFO Div');
		const lj = P.obj('v8 ' + C.p + '_lfosync.js', 1000, 680), ls = P.obj('s ---lfor', 1000, 710);
		const pr = P.obj('prepend rate', 1000, 650), ps = P.obj('prepend sync', 1080, 650), pd = P.obj('prepend div', 1160, 650);
		P.link(dial['LFO Rate'], 0, pr, 0); P.link(sy, 0, ps, 0); P.link(dv, 0, pd, 0);
		[pr, ps, pd].forEach(o => P.link(o, 0, lj, 0));
		P.link(lj, 0, ls, 0); P.link(lj, 1, dial['LFO Rate'], 0); P.link(lj, 2, dv, 0);
		const td2 = P.obj('live.thisdevice', 1160, 600), dl2 = P.obj('delay 200', 1160, 625);
		P.link(td2, 0, dl2, 0); P.link(dl2, 0, lj, 0);
		if (C.LFO3) { P.get(dial['LFO Rate']).dimoff = 1; lfoMain3(C, P, dial, ctl, place); }
		P.hi = false;
	}
	if (C.OCT) {                             // Octave: tuning of the keys, in the voice allocator
		C.R.Octave = C.OCT;
		P.hi = 4;
		const oc = P.octbox(860, 420), po = P.obj('prepend octave', 860, 450);
		P.hi = false;
		place(oc, 'Octave'); ctl.Octave = oc;
		P.link(oc, 0, po, 0); P.link(po, 0, al, 0);
	}
	// UI layout
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 660, 300, 42, 15, 1); place(ui, 'UI');
	const lay = P.obj('v8 ' + C.p + '_layout.js', 660, 360), pl = P.obj('prepend layout', 660, 330);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	// section labels
	C.LABELS.forEach(([k, t, c], i) => place(P.namebox(P.comment(t, 1200, 700 + i * 24, 120, { textcolor: c }), k), k));
	// parameter banks (Live / Roto-Control)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	C.BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	// Launchpad Mini MK3 through the Live API
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1300, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(lpOn, 'Launchpad');
	const lp = P.obj('v8 ' + C.p + '_launchpad.js', 1300, 160);
	const td = P.obj('live.thisdevice', 1300, 60), ini = P.msg('init', 1300, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1400, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1500, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	// stored parameters: their values go to the script (snapshot capture, LEDs) and come back on recall
	// the controls added by a v2 go last, so the snapshots of v1 can be read
	const isNew = n => !!C.NEW && C.NEW.some(x => x[0] === n);
	const isNew3 = n => !!C.NEW3 && C.NEW3.includes(n);
	const KEYS = C.tabs.concat(C.DIALS.map(dd => dd[0])).filter(n => !isNew(n)).concat((C.NEW || []).map(x => x[0]));
	C.KEYS = KEYS.map(key);
	const momKey = C.lp.top.mom ? [C.lp.top.mom.key] : [];
	const routeKeys = KEYS.concat(C.lp.top.stored ? [] : [C.lp.top.key], momKey);
	const rr = P.obj('route ' + routeKeys.map(key).join(' '), 1300, 260);
	P.get(rr).patching_rect[2] = 900;
	P.link(lp, 0, rr, 0);
	KEYS.forEach((n, i) => {
		const id = ctl[n] || dial[n];
		P.hi = n === 'Octave' ? 4 : isNew3(n) ? 3 : isNew(n);
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 140, 100 + Math.floor(i / 6) * 30);
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
		P.hi = false;
	});
	if (!C.lp.top.stored) P.link(rr, KEYS.length, ctl[C.lp.top.key], 0);
	if (momKey.length) P.link(rr, routeKeys.length - 1, ctl[momKey[0]], 0);
	P.link(lp, 2, ui, 0);
	P.link(lp, 3, al, 0);                   // keyboard notes (layout A)
	// the 32 snapshots are saved with the Live set (pattr as a hidden "blob" parameter)
	const pa = P.add({ maxclass: 'newobj', text: 'pattr ' + C.p + '_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1300, 320, 100, 22], varname: C.p + '_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1300, 350);
	P.link(lp, 1, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	applyTheme(P);
	return P;
}

function writeAmxd(C, P) {
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, C.name, path.join(ROOT, C.dir));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('iiii'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(ROOT, C.dir, C.name + '.amxd'), buf);
	// the same patch as .maxpat, to open and inspect it in Max without Live
	fs.writeFileSync(path.join(ROOT, C.dir, '_debug_' + C.name + '.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log(C.name + ': written ' + C.name + '.amxd (' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines)');
}

// scripts from the templates: __P__ = prefix, __DEV__ = device name, CONFIG and LAYOUT blocks
function writeScript(C, tpl, out, cfg) {
	let s = fs.readFileSync(path.join(TPL, tpl), 'utf8').replace(/__P__/g, C.p).replace(/__DEV__/g, C.name);
	if (cfg) s = s.replace(/\/\/ <CONFIG>[\s\S]*\/\/ <\/CONFIG>/, '// <CONFIG> (written by other/genera_device.js)\nconst CFG = ' + JSON.stringify(cfg) + ';\n// </CONFIG>');
	if (tpl === 'layout.js') {
		const body = Object.entries(C.LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
		s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	}
	if (tpl === 'voice.js' && C.XP && C.XP.alloc) s = C.XP.kind === 'stereo' ? voiceHarm(s) : voicePlace(s);
	if (tpl === 'voice.js' && C.REST) s = REST.restScript(s, { missed: C.REST === 'shuffle' });
	if (tpl === 'alloc.js' && C.OCT) s = allocOctave(s);
	if (tpl === 'launchpad.js' && C.OCT && !C.lp.v3 && !C.lp.cycle) { s = snapsAnyVersion(launchpadV2(s)); fs.writeFileSync(path.join(ROOT, C.dir, out), s, 'utf8'); return; }
	if (tpl === 'xy.js' && C.PATH3) s = xyPath(s);
	if (tpl === 'pathview.js') s += '\n' + fs.readFileSync(path.join(TPL, 'pathshape.js'), 'utf8');
	if (tpl === 'launchpad.js' && C.NEW) s = launchpadV2(s);
	if (tpl === 'launchpad.js' && (C.lp.cycle || C.lp.v3)) s = launchpadV3(s, C.lp);
	fs.writeFileSync(path.join(ROOT, C.dir, out), s, 'utf8');
}

// Launchpad script of a v2: toggles (n = number of values) and second page of faders on the right column (CFG.scene), a second value on a pad of row 1
// (CFG.top.alt = { x, v }: pressed again, the pad sends v), snapshots saved with v1 (CFG.oldKeys, CFG.newInit)
function launchpadV2(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('launchpadV2: ' + a); s = s.replace(a, () => b); };
	rep('	if (i === 5) { if (vel > 0) { low', '	const sc = CFG.scene[i];\n	if (sc) {\n		if (vel <= 0) return;\n		if (sc.page) { page = page ? 0 : 1; FADERS = page ? sc.page : CFG.faders; drawTop(); drawScenes(); }\n		else outlet(0, sc.key, (Math.round(cur[sc.key] || 0) + 1) % (sc.n || 2));\n		return;\n	}\n	if (i === 5) { if (vel > 0) { low');
	rep('		if (i === 5) c = low', '		if (CFG.scene[i]) c = (CFG.scene[i].page ? page : cur[CFG.scene[i].key]) ? C.white : C[CFG.scene[i].color + "Dim"];\n		if (i === 5) c = low');
	rep('FADERS.some(f => f[0] === a[0])) drawTop(); break;', 'FADERS.some(f => f[0] === a[0])) drawTop();\n			if (Object.values(CFG.scene).some(t => t.key === a[0])) drawScenes();\n			break;');
	rep('	if (x < TOPW) { if (x < CFG.top.n)', '	const al = CFG.top.alt;\n	if (al && x === al.x && Math.round(cur[CFG.top.key]) === x) { outlet(0, CFG.top.key, al.v); return; }\n	if (x < TOPW) { if (x < CFG.top.n)');
	rep('	if (CFG.top.toggle) led(', '	if (CFG.top.alt && m === CFG.top.alt.v) led(CFG.top.alt.x, 0, C.amber);\n	if (CFG.top.toggle) led(');
	rep('	snaps = new Array(NSLOT).fill(null);\n	for', '	snaps = new Array(NSLOT).fill(null);\n	if (a.length === NSLOT * CFG.oldKeys) {   // saved with v1: the new values are added\n		const b = [];\n		for (let i = 0; i < NSLOT; i++) b.push.apply(b, a.slice(i * CFG.oldKeys, (i + 1) * CFG.oldKeys).concat(CFG.newInit));\n		a = b;\n	}\n	for');
	rep('const FADERS = CFG.faders;   // [key, min, max]', 'let FADERS = CFG.faders;     // [key, min, max]\nlet page = 0;                // 1 = the second page of faders (CFG.scene[n].page)');
	rep('6 keyboard/snapshots, 7', '2 and 5 the toggles of CFG.scene, 6 keyboard/snapshots, 7');
	return s;
}

// cex_instr_TableOsc v3: a third page of faders (CFG.scene[n].page2), a pad of row 1 that goes to the next value
// (CFG.cycle), snapshots saved with v1 or v2 (any number of values from CFG.oldKeys on)
function launchpadV3(s, C3) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('launchpadV3: ' + a); s = s.replace(a, () => b); };
	rep('page = page ? 0 : 1; FADERS = page ? sc.page : CFG.faders;', 'page = (page + 1) % 3; FADERS = [CFG.faders, sc.page, sc.page2][page];');
	rep('let page = 0;                // 1 = the second page of faders (CFG.scene[n].page)', 'let page = 0;                // 1, 2 = the other pages of faders (CFG.scene[n].page, page2)');
	rep('(CFG.scene[i].page ? page : cur[CFG.scene[i].key]) ? C.white', 'CFG.scene[i].page && page === 2 ? C.amber : (CFG.scene[i].page ? page : cur[CFG.scene[i].key]) ? C.white');
	if (C3.cycle) rep('	const al = CFG.top.alt;\n', '	if (x === CFG.cycle.x) { outlet(0, CFG.cycle.key, ((cur[CFG.cycle.key] || 0) + 1) % CFG.cycle.n); return; }\n	const al = CFG.top.alt;\n');
	if (C3.cycle) rep('a[0] === CFG.top.key ||', 'a[0] === CFG.top.key || a[0] === CFG.cycle.key ||');
	if (C3.cycle) rep('	if (CFG.top.alt && m ===', '	led(CFG.cycle.x, 0, [C.dim, C.teal, C.blue, C.purple, C.amber][Math.round(cur[CFG.cycle.key] || 0)]);\n	if (CFG.top.alt && m ===');
	return snapsAnyVersion(s);
}

// snapshots saved with any older version: the values that are missing are added
function snapsAnyVersion(s) {
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('snapsAnyVersion: ' + a); s = s.replace(a, () => b); };
	rep('	if (a.length === NSLOT * CFG.oldKeys) {   // saved with v1: the new values are added', '	const n0 = a.length / NSLOT;\n	if (n0 >= CFG.oldKeys && n0 < KEYS.length) {   // saved with v1 or v2: the new values are added');
	rep('a.slice(i * CFG.oldKeys, (i + 1) * CFG.oldKeys).concat(CFG.newInit)', 'a.slice(i * n0, (i + 1) * n0).concat(CFG.newInit.slice(n0 - CFG.oldKeys))');
	return s;
}

// alloc.js with "octave <-20..20>" (cex_instr_Additive): same rule as chordalloc.js
function allocOctave(s) {
	const rep = (a, b, n = 1) => { if (s.split(a).length !== n + 1) throw new Error('allocOctave: ' + a); s = s.split(a).join(b); };
	rep('function noteOn(p, vel) {', '// Octave: cents added to every octave, up and down from C3 (note 60). The held notes follow.\nlet octCt = 0;\nfunction tune(x) { return octCt ? 60 + (x - 60) * (1 + octCt / 1200) : x; }\nfunction setOctave(x) {\n	const c = Math.max(-20, Math.min(20, Number(x) || 0));\n	if (c === octCt) return;\n	octCt = c;\n	for (let i = 0; i < MAXV; i++) if (vList[i].on) send(i, ["legato", tune(vList[i].note)]);\n}\n\nfunction noteOn(p, vel) {');
	rep('legato ? ["legato", p] : ["play", p, vel]', 'legato ? ["legato", tune(p)] : ["play", tune(p), vel]');
	rep('send(v, ["play", p, vel]);', 'send(v, ["play", tune(p), vel]);');
	rep('send(0, ["legato", q]);', 'send(0, ["legato", tune(q)]);');
	rep('	else if (messagename === "panic") allOff();', '	else if (messagename === "octave") setOctave(a[0]);\n	else if (messagename === "panic") allOff();');
	return s;
}

function build(C) {
	fs.mkdirSync(path.join(ROOT, C.dir), { recursive: true });
	voicePatch(C);
	writeAmxd(C, device(C));
	const p = C.p;
	writeScript(C, 'voice.js', p + '_voice.js');
	writeScript(C, C.XP && C.XP.alloc ? 'chordalloc.js' : 'alloc.js', p + '_alloc.js');
	writeScript(C, 'layout.js', p + '_layout.js');
	if (C.scripts.xy) writeScript(C, 'xy.js', p + '_xy.js', C.scripts.xy);
	if (C.scripts.mix) writeScript(C, 'mix.js', p + '_mix.js', C.scripts.mix);
	if (C.scripts.wave) writeScript(C, 'wave.js', p + '_wave.js');
	if (C.scripts.adsr) writeScript(C, 'adsr.js', p + '_adsr.js');
	if (C.scripts.harmspec) writeScript(C, 'harmspec.js', p + '_harmspec.js');
	if (C.scripts.harmshuffle) writeScript(C, 'harmshuffle.js', p + '_harmshuffle.js');
	if (C.scripts.gendyview) writeScript(C, 'gendyview.js', p + '_gendyview.js');
	if (C.scripts.adedit) ['adedit', 'adwav', 'adpeaks'].forEach(n => writeScript(C, n + '.js', p + '_' + n + '.js'));
	if (C.scripts.tables) { writeScript(C, 'tables.js', p + '_tables.js'); writeScript(C, 'tableview.js', p + '_tableview.js'); }
	if (C.R['LFO Sync']) writeScript(C, 'lfosync.js', p + '_lfosync.js');
	if (C.PATH3) writeScript(C, 'pathview.js', p + '_pathview.js');
	if (C.LFO3) {
		writeScript(C, 'tideoutput.js', p + '_output.js');
		// the LFO picture of cex_instr_ShapeOsc v3
		const pic = fs.readFileSync(path.join(ROOT, 'cex_instr_ShapeOsc', 'so_lfopic.js'), 'utf8').replace(/so_lfopic/g, p + '_lfopic').replace(/cex_instr_ShapeOsc/g, C.name);
		fs.writeFileSync(path.join(ROOT, C.dir, p + '_lfopic.js'), pic, 'utf8');
	}
	writeScript(C, 'launchpad.js', p + '_launchpad.js', Object.assign({ name: C.name, keys: C.KEYS },
		C.NEW ? { oldKeys: C.KEYS.length - C.NEW.length, newInit: C.NEW.map(x => x[1]) } : {}, C.lp));
	console.log(C.name + ': scripts written, layout table ' + Object.keys(C.LAYOUT).length + ' objects');
}

// the builder is also used by cex_instr_OrbitDrum/other/genera_device.js
module.exports = { Patcher, THEME, applyTheme, genBox, writeAmxd };
if (require.main === module) {
	const which = process.argv[2];
	if (!which || which === 'tide') build(TIDE);
	if (!which || which === 'wt') build(WT);
	if (!which || which === 'harm') build(HARM);
	if (!which || which === 'gendy') build(GENDY);
	if (!which || which === 'additive') build(ADD);
	if (!which || which === 'table') build(TOSC);
}
