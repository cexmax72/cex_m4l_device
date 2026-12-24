// genera_device.js - cex_instr_ShapeOsc
// Generates the Max for Live instrument cex_instr_ShapeOsc.amxd, the voice patch so_voice.maxpat (for poly~)
// and the layout table in so_layout.js. Usage:  node genera_device.js
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again
// (or bring the changes here). The patcher builder comes from cex_instr_MacroVoice.
'use strict';
const fs = require('fs');
const path = require('path');

const OUTDIR = path.resolve(__dirname, '..');
const DEVICE_W = 664;
const W3 = 936;   // v3: LFO and Pitch Env panel on the right

// ---------- inlets/outlets of the objects used ----------
function io(text) {
	const w = text.trim().split(/\s+/);
	const c = w[0];
	const nargs = w.length - 1;
	const S = 'signal';
	const tab = {
		'in': [0, 1], 'out~': [1, 0], 'loadbang': [1, 1], 'prepend': [1, 1], 'route': [2, nargs + 1],
		't': [1, nargs], 'r': [0, 1], 's': [1, 0], 'line': [3, 3], 'line~': [2, 2, [S, 'bang']],
		'*~': [2, 1, [S]], 'vb.mi.brds~': [5, 1, [S]], 'poly~': [1, 1, [S]], 'midiin': [1, 1], 'midiparse': [1, 8],
		'xbendin': [1, 2], '-': [2, 1], '+': [2, 1], '==': [2, 1], '/': [2, 1], '*': [2, 1], '!/': [2, 1], 'minimum': [2, 1], 'dbtoa': [1, 1],
		'plugout~': [2, 2, [S, S]], 'sel': [2, 2], 'delay': [2, 1], 'degrade~': [3, 1, [S]],
		'dspstate~': [1, 4, ['int', 'float', 'int', 'int']],
		'phasor~': [2, 1, [S]], 'cycle~': [2, 1, [S]], 'triangle~': [2, 1, [S]], 'selector~': [nargs > 0 ? +w[1] + 1 : 2, 1, [S]], 'noise~': [1, 1, [S]],
		'sah~': [2, 1, [S]], '<~': [2, 1, [S]], '+~': [2, 1, [S]], '-~': [2, 1, [S]], 'send~': [1, 0], 'receive~': [1, 1, [S]], 'live.thisdevice': [1, 3, ['bang', 'int', 'int']]
	};
	if (c === 'v8') {
		const n = { so_voice: [1, 7], so_alloc: [1, 1], so_lfosync: [1, 3], so_engine: [1, 2], so_layout: [1, 0], so_launchpad: [1, 5] };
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
		// hi: objects added by the v2 get ids from 1001, so the v1 ones keep theirs (mappings in saved sets)
		box.id = 'obj-' + (this.hi === 4 ? 3000 + (this.nhi4 = (this.nhi4 || 0) + 1) : this.hi ? 1000 + (this.nhi = (this.nhi || 0) + 1) : ++this.n);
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
	// small number box with its name inside: cents added to every octave (tuning of the keys, in the voice allocator)
	octbox(x, y) {
		return this.add({ maxclass: 'live.numbox', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'],
			parameter_enable: 1, patching_rect: [x, y, 52, 15], varname: 'Octave',
			saved_attribute_attributes: { valueof: this.valueof('Octave', 'Octave', 1, -20, 20, 0, 9, { parameter_units: 'Oct %+d ct' }) } });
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
			// a dial switched off by "active 0" (dimoff, v3): darker than when on
			if (b.dimoff) { delete b.dimoff; b.needlecolor = T.track; }   // (textcolor is used in both states: it stays as it is)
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
const AMBER = [0.94, 0.66, 0.12, 1], TEAL = [0.18, 0.7, 0.55, 1], PURPLE = [0.56, 0.53, 0.91, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT_TXT = [0.88, 0.88, 0.88, 1];
const MODELS = ['CSAW', 'Morph', 'Saw/Square', 'Sine/Tri', 'Buzz', 'Square Sub', 'Saw Sub', 'Square Sync', 'Saw Sync',
	'Triple Saw', 'Triple Square', 'Triple Tri', 'Triple Sine', 'Triple Ring', 'Saw Swarm', 'Saw Comb', 'Toy',
	'Filter LP', 'Filter Peak', 'Filter BP', 'Filter HP', 'VOSIM', 'Vowel', 'Vowel FOF', 'Harmonics', 'FM',
	'Feedback FM', 'Chaotic FM', 'Plucked', 'Bowed', 'Blown', 'Fluted', 'Bell', 'Drum', 'Kick', 'Cymbal', 'Snare',
	'Wavetables', 'Wave Map', 'Wave Line', 'Paraphonic', 'Filtered Noise', 'Twin Peaks', 'Clocked Noise', 'Granular',
	'Particles', 'Digital Mod', 'Question Mark'];
const SCALES = ['Off', 'Semitones', 'Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Locrian',
	'Blues major', 'Blues minor', 'Pent. major', 'Pent. minor', 'Folk', 'Japanese', 'Gamelan', 'Gypsy', 'Arabian',
	'Flamenco', 'Whole tone', 'Pythagorean', '1/4 Eb', '1/4 E', '1/4 Ea', 'Bhairav', 'Gunakri', 'Marwa', 'Shree',
	'Purvi', 'Bilawal', 'Yaman', 'Kafi', 'Bhimpalasree', 'Darbari', 'Rageshree', 'Khamaj', 'Mimal', 'Parameshwari',
	'Rangeshwari', 'Gangeshwari', 'Kameshwari', 'Pa. Kafi', 'Natbhairav', 'M. Kauns', 'Bairagi', 'B. Todi',
	'Chandradeep', 'Kaushik Todi', 'Jogeshwari'];
const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// dials: [varname/longname, short name, min, max, initial, options, destination]
// destination: 'brds:<msg>' = message to every vb.mi.brds~, 'voice:<msg>' = so_voice.js in every voice,
//              'mul' = right inlet of the env modulation [*~] in every voice, 'main' = main patch
const DIALS = [
	['Timbre', 'Timbre', 0, 1, 0.4, { color: AMBER }, 'brds:timbre'],
	['Color', 'Color', 0, 1, 0.25, { color: AMBER }, 'brds:color'],
	['Env T', 'Env›T', -1, 1, 0, { color: TEAL }, 'mul'],
	['Env C', 'Env›C', -1, 1, 0, { color: TEAL }, 'mul'],
	['Coarse', 'Coarse', -24, 24, 0, { unit: 7, int: true }, 'voice:coarse'],
	['Fine', 'Fine', -100, 100, 0, { unit: 0, int: true }, 'voice:fine'],
	['Drift', 'Drift', 0, 15, 0, { unit: 0, int: true }, 'brds:drift'],
	['Glide', 'Glide', 0, 2000, 0, { unit: 2, exp: 2 }, 'voice:glide'],
	['Attack', 'Attack', 0.5, 5000, 2, { unit: 2, exp: 3, color: TEAL }, 'voice:att'],
	['Decay', 'Decay', 1, 5000, 300, { unit: 2, exp: 3, color: TEAL }, 'voice:dec'],
	['Sustain', 'Sustain', 0, 1, 0.7, { color: TEAL }, 'voice:sus'],
	['Release', 'Release', 1, 8000, 200, { unit: 2, exp: 3, color: TEAL }, 'voice:rel'],
	['Rate', 'Rate', 500, 48000, 48000, { unit: 3, exp: 3 }, 'main'],
	['Bits', 'Bits', 2, 16, 16, { unit: 0, int: true }, 'main'],
	['Velocity', 'Velo', 0, 1, 0.5, {}, 'voice:velo'],
	['Bend', 'Bend', 0, 24, 2, { unit: 7, int: true }, 'main'],
	['Level', 'Level', -70, 6, -6, { unit: 4 }, 'main'],
	// v2: Chord (so_alloc.js)
	['Detune', 'Detune', 0, 50, 0, { unit: 9, units: '%.0f ct', color: TEAL, v2: true }, 'alloc:detune'],
	['Width', 'Width', 0, 1, 0.6, { color: TEAL, v2: true }, 'alloc:spread'],
	// v3: one LFO for all the voices (main patch, signal to the voices) and Pitch Env in every voice
	['LFO Rate', 'Rate', 0.01, 40, 1, { unit: 3, exp: 3, color: PURPLE, v2: true }, 'main'],
	['LFO Timbre', 'Timbre', 0, 1, 0, { color: PURPLE, v2: true }, 'sig:lfo_t'],
	['LFO Color', 'Color', 0, 1, 0, { color: PURPLE, v2: true }, 'sig:lfo_c'],
	['LFO Pitch', 'Pitch', -12, 12, 0, { unit: 9, units: '%+.1f st', color: PURPLE, v2: true }, 'sig:lfo_p'],
	['PEnv Amount', 'Amount', -48, 48, 0, { unit: 9, units: '%+.0f st', color: AMBER, v2: true }, 'sig:penv'],
	['PEnv Decay', 'Decay', 1, 2000, 80, { unit: 2, exp: 3, color: AMBER, v2: true }, 'voice:pdec']
];
const DIV_LABELS = ['1/1', '1/2', '1/4', '1/8', '1/16', '1/32', '1/2T', '1/4T', '1/8T', '1/16T', '1/2D', '1/4D', '1/8D'];
// same order as CHORDS in so_alloc.js (template chordalloc.js)
const CHORD_TYPES = ['Unison', 'Octaves', '4ths', '5ths', 'Major', 'Minor', 'Sus4', 'Maj7', 'Min7', 'Dom7', 'Maj9', 'Min9', '6/9', 'Min11'];
const BANKS = [
	['Tone', ['Model', 'Timbre', 'Color', 'Env T', 'Env C', 'Coarse', 'Fine', 'Drift']],
	['Env/Out', ['Attack', 'Decay', 'Sustain', 'Release', 'Rate', 'Bits', 'Level', 'Glide']],
	['Chord', ['Chord', 'Chord Type', 'Chord Notes', 'Detune', 'Width', 'Timbre', 'Color', 'Level']],
	['LFO · Pitch', ['LFO Rate', 'LFO Shape', 'LFO Timbre', 'LFO Color', 'LFO Pitch', 'PEnv Amount', 'PEnv Decay', 'LFO Sync']],
	['Tuning', ['Octave', 'Fine', 'Coarse', 'Glide', 'Bend', 'Detune', 'Voices', 'Level']]
];

// presentation rects: [layout A, layout B] (null = hidden in that layout)
const R = {
	panBG: [[0, 0, W3, 169], [0, 0, W3, 169]],
	// v3: LFO and Pitch Env panel, the same in both layouts
	...Object.fromEntries(Object.entries({ panL: [786, 2, 148, 165], lbl_lfo: [792, 4, 30, 16], 'LFO Sync': [820, 4, 30, 15], 'LFO Div': [853, 4, 34, 15],
		lfopic: [890, 3, 38, 17], 'LFO Shape': [792, 21, 136, 16],
		'LFO Rate': [788, 41, 40, 48], 'LFO Timbre': [825, 41, 36, 48], 'LFO Color': [860, 41, 36, 48], 'LFO Pitch': [895, 41, 36, 48],
		lbl_penv: [792, 97, 70, 16], penvpic: [890, 96, 40, 17], 'PEnv Amount': [798, 113, 44, 48], 'PEnv Decay': [844, 113, 44, 48],
		lbl_pnote: [882, 132, 46, 14] }).map(([k, r]) => [k, [r, r]])),
	// v2: Chord panel on the right, the same in both layouts
	...Object.fromEntries(Object.entries({ panX: [666, 2, 116, 165], lbl_x: [672, 4, 60, 16], Chord: [736, 5, 40, 15],
		'Chord Type': [672, 28, 104, 15], lbl_notes: [672, 52, 40, 16], 'Chord Notes': [712, 52, 64, 15],
		Detune: [676, 80, 44, 48], Width: [728, 80, 44, 48], lbl_key: [672, 140, 104, 16] }).map(([k, r]) => [k, [r, r]])),
	panA1: [[2, 2, 196, 165], null], panA2: [[202, 2, 200, 165], null], panA3: [[406, 2, 198, 165], null],
	panA4: [[608, 2, 54, 165], null],
	panB1: [null, [2, 2, 296, 165]], panB2: [null, [302, 2, 140, 165]], panB3: [null, [446, 2, 216, 165]],
	modsel: [[8, 6, 184, 39], [8, 6, 284, 156]],
	mod_prev: [[8, 50, 22, 18], null], mod_next: [[170, 50, 22, 18], null],
	mod_name: [[32, 50, 136, 18], [78, 104, 214, 18]],
	hint1: [[8, 74, 184, 16], [78, 124, 214, 16]], hint2: [[8, 90, 184, 16], [78, 140, 214, 16]],
	'Env Mode': [[8, 112, 184, 16], [548, 96, 108, 16]],
	Scale: [[8, 136, 100, 15], null], Root: [[112, 136, 80, 15], null],
	lbl_tone: [[208, 4, 60, 16], null], lbl_pitch: [[208, 84, 36, 16], null], Octave: [[246, 81, 52, 15], [556, 4, 52, 15]],
	lbl_env: [[412, 4, 60, 16], [452, 4, 60, 16]], lbl_lofi: [[412, 84, 60, 16], null],
	lbl_play: [[508, 84, 60, 16], null], lbl_voices: [[612, 82, 46, 14], null], lbl_xy: [null, [308, 4, 100, 14]],
	Timbre: [[208, 20, 44, 48], null], Color: [[256, 20, 44, 48], null],
	'Env T': [[304, 20, 44, 48], [312, 114, 44, 48]], 'Env C': [[352, 20, 44, 48], [384, 114, 44, 48]],
	Coarse: [[208, 100, 44, 48], null], Fine: [[256, 100, 44, 48], null],
	Drift: [[304, 100, 44, 48], null], Glide: [[352, 100, 44, 48], null],
	Attack: [[412, 20, 44, 48], [452, 20, 44, 48]], Decay: [[460, 20, 44, 48], [500, 20, 44, 48]],
	Sustain: [[508, 20, 44, 48], [548, 20, 44, 48]], Release: [[556, 20, 44, 48], [596, 20, 44, 48]],
	Rate: [[412, 100, 44, 48], null], Bits: [[460, 100, 44, 48], null],
	Velocity: [[508, 100, 44, 48], null], Bend: [[556, 100, 44, 48], null],
	Level: [[612, 22, 44, 48], [452, 92, 44, 48]], Voices: [[612, 98, 44, 15], null],
	xy: [null, [308, 20, 128, 92]],
	UI: [[612, 4, 46, 15], [618, 4, 42, 15]],
	Launchpad: [[608, 140, 52, 16], [548, 120, 108, 16]]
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
	const P = new Patcher([100, 100, 1100, 620]);
	const inl = P.obj('in 1', 20, 20);   // inside poly~ messages arrive only through [in], not [inlet]
	const js = P.obj('v8 so_voice.js', 20, 70);
	P.link(inl, 0, js, 0);
	const br = P.obj('vb.mi.brds~', 20, 330);
	const ln = P.obj('line 60. 5', 20, 130), pn = P.obj('prepend note', 20, 160);
	P.link(js, 0, ln, 0); P.link(ln, 0, pn, 0); P.link(pn, 0, br, 0);
	P.link(js, 1, br, 0);                                    // strike (bang)
	const env = P.obj('line~', 160, 130), vca = P.obj('line~', 240, 130);
	P.link(js, 2, env, 0); P.link(js, 3, vca, 0);
	const mt = P.obj('*~ 0.', 160, 200), mc = P.obj('*~ 0.', 240, 200);
	P.link(env, 0, mt, 0); P.link(env, 0, mc, 0); P.link(mt, 0, br, 1); P.link(mc, 0, br, 2);
	// v3: the LFO of the main patch on Timbre, Color and pitch; Pitch Env (x^3 times Amount); pitch in V/oct (1 = 12 st)
	P.hi = true;
	const lr = P.obj('receive~ ---solfo', 600, 300), lt = P.obj('*~ 0.', 600, 330), lc = P.obj('*~ 0.', 680, 330), lp = P.obj('*~ 0.', 760, 330);
	[lt, lc, lp].forEach(o => P.link(lr, 0, o, 0));
	P.link(lt, 0, br, 1); P.link(lc, 0, br, 2);
	const pe = P.obj('line~', 840, 270), p2 = P.obj('*~', 840, 300), p3 = P.obj('*~', 840, 330), pa = P.obj('*~ 0.', 840, 360);
	P.link(js, 6, pe, 0); P.link(pe, 0, p2, 0); P.link(pe, 0, p2, 1); P.link(p2, 0, p3, 0); P.link(pe, 0, p3, 1); P.link(p3, 0, pa, 0);
	const vo = P.obj('*~ 0.0833333333', 760, 400);
	P.link(lp, 0, vo, 0); P.link(pa, 0, vo, 0); P.link(vo, 0, br, 0);
	const SIG = { lfo_t: lt, lfo_c: lc, lfo_p: lp, penv: pa };
	P.hi = false;
	const g = P.obj('*~', 20, 400); P.link(br, 0, g, 0); P.link(vca, 0, g, 1);
	// v2: pan and level of the voice in a chord ("place")
	[0, 1].forEach(c => {
		const l = P.obj('line~ 1.', 80 + c * 160, 420), m = P.obj('*~', 20 + c * 160, 450), o = P.obj('out~ ' + (c + 1), 20 + c * 160, 490);
		P.link(js, 4 + c, l, 0); P.link(g, 0, m, 0); P.link(l, 0, m, 1); P.link(m, 0, o, 0);
	});
	const lb = P.obj('loadbang', 400, 20), ini = P.msg('auto_trig 0, resamp 1', 400, 50);
	P.link(lb, 0, ini, 0); P.link(ini, 0, br, 0);
	let x = 460;
	const route = (name, msgname, dest, inlet = 0) => {
		const r = P.obj('r ---' + name, x, 220);
		if (msgname) { const p = P.obj('prepend ' + msgname, x, 250); P.link(r, 0, p, 0); P.link(p, 0, dest, inlet); }
		else P.link(r, 0, dest, inlet);
		x += 120;
	};
	route('model', 'model', br); route('scale', 'scale', br); route('root', 'root', br);
	route('env_t', null, mt, 1); route('env_c', null, mc, 1);
	DIALS.forEach(d => {
		const [kind, m] = d[6].split(':');
		if (kind === 'brds') route(snd(d[0]), m, br);
		if (kind === 'voice') route(snd(d[0]), m, js);
		if (kind === 'sig') route(snd(d[0]), null, SIG[m], 1);
	});
	route('env_mode', 'mode', js);
	route('bend', 'bend', js);
	const json = require(path.resolve(__dirname, '..', '..', 'riposo.js')).restPatch(P.toJSON(), { env: [vca, 0] });   // the engine rests when the voice is silent
	fs.writeFileSync(path.join(OUTDIR, 'so_voice.maxpat'), JSON.stringify(json, null, '\t') + '\n', 'utf8');
	console.log('written so_voice.maxpat');
}

// ---------- main device ----------
function device() {
	const P = new Patcher([60, 80, 1500, 900], { openinpresentation: 1, devicewidth: W3 });
	// panels
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => { P.hi = k === 'panX' || k === 'panL'; const p = P.panel(20 + i * 70, 760); P.hi = false; if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 }); place(P, P.name(p, k), k); });
	// MIDI, allocation, voices, output
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), pn = P.obj('prepend note', 20, 80);
	const al = P.obj('v8 so_alloc.js 8 8 et', 20, 110), poly = P.obj('poly~ so_voice 8', 20, 150);
	Object.assign(P.get(poly), { numoutlets: 2, outlettype: ['signal', 'signal'] });
	P.link(mi, 0, mp, 0); P.link(mp, 0, pn, 0); P.link(pn, 0, al, 0); P.link(al, 0, poly, 0);
	const xb = P.obj('xbendin', 160, 50), sub = P.obj('- 8192', 160, 80), dv = P.obj('/ 8192.', 160, 110),
		mul = P.obj('* 2.', 160, 140), sb = P.obj('s ---bend', 160, 170);
	P.link(mi, 0, xb, 0); P.link(xb, 0, sub, 0); P.link(sub, 0, dv, 0); P.link(dv, 0, mul, 0); P.link(mul, 0, sb, 0);
	const att = P.obj('*~ 0.5', 20, 200), dg = P.obj('degrade~ 1. 24', 20, 230), lvl = P.obj('*~ 0.5', 20, 260),
		po = P.obj('plugout~ 1 2', 20, 300);
	P.link(poly, 0, att, 0); P.link(att, 0, dg, 0); P.link(dg, 0, lvl, 0); P.link(lvl, 0, po, 0);
	P.hi = true;                             // v2: right channel
	const attR = P.obj('*~ 0.5', 90, 200), dgR = P.obj('degrade~ 1. 24', 90, 230), lvlR = P.obj('*~ 0.5', 90, 260);
	P.hi = false;
	P.link(poly, 1, attR, 0); P.link(attR, 0, dgR, 0); P.link(dgR, 0, lvlR, 0); P.link(lvlR, 0, po, 1);
	const db = P.obj('dbtoa', 120, 200), dm = P.msg('$1 20', 120, 230), dl = P.obj('line~', 120, 260);
	P.link(db, 0, dm, 0); P.link(dm, 0, dl, 0); P.link(dl, 0, lvl, 1); P.link(dl, 0, lvlR, 1);
	// dials
	const dial = {};
	DIALS.forEach((d, i) => {
		const [name, short, min, max, init, opts, dest] = d;
		P.hi = !!opts.v2;
		const id = P.dial(name, short, min, max, init, 400 + (i % 7) * 60, 20 + Math.floor(i / 7) * 70, opts);
		place(P, id, name);
		dial[name] = id;
		if (dest.startsWith('alloc:')) { const s = P.obj('prepend ' + dest.slice(6), 400 + (i % 7) * 60, 70 + Math.floor(i / 7) * 70); P.link(id, 0, s, 0); P.link(s, 0, al, 0); }
		else if (dest !== 'main') { const s = P.obj('s ---' + snd(name), 400 + (i % 7) * 60, 70 + Math.floor(i / 7) * 70); P.link(id, 0, s, 0); }
		P.hi = false;
	});
	P.link(dial.Bend, 0, mul, 1);
	P.link(dial.Level, 0, db, 0);
	// lo-fi: Rate (Hz) / sample rate -> degrade~ ratio (max 1); Bits -> degrade~ bits
	const rm = P.obj('* 0.0000208333', 300, 230), rmin = P.obj('minimum 1.', 300, 260);
	P.link(dial.Rate, 0, rm, 0); P.link(rm, 0, rmin, 0); P.link(rmin, 0, dg, 1); P.link(dial.Bits, 0, dg, 2);
	P.link(rmin, 0, dgR, 1); P.link(dial.Bits, 0, dgR, 2);
	const dsl = P.obj('loadbang', 300, 140), dst = P.obj('dspstate~', 300, 170), dtb = P.obj('t b f', 300, 200),
		inv = P.obj('!/ 1.', 360, 230);
	P.link(dsl, 0, dst, 0); P.link(dst, 1, dtb, 0); P.link(dtb, 1, inv, 0); P.link(inv, 0, rm, 1); P.link(dtb, 0, dial.Rate, 0);
	// envelope mode, voices, UI layout
	const em = P.tab('Env Mode', 'Env', ['ADSR', 'Strike', 'Drone'], 0, 400, 180, 184, 16);
	place(P, em, 'Env Mode');
	const sem = P.obj('s ---env_mode', 400, 220); P.link(em, 0, sem, 0);
	const vo = P.numbox('Voices', 'Voices', 1, 8, 4, 600, 180); place(P, vo, 'Voices');
	const pv = P.obj('prepend voices', 600, 220); P.link(vo, 0, pv, 0); P.link(pv, 0, al, 0);
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 660, 180, 42, 15, 1); place(P, ui, 'UI');
	const lay = P.obj('v8 so_layout.js', 660, 260), pl = P.obj('prepend layout', 660, 220);
	P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	// scale and root of the Braids quantizer
	const sc = P.menu('Scale', 'Scale', SCALES, 0, 760, 180); place(P, sc, 'Scale');
	const ssc = P.obj('s ---scale', 760, 220); P.link(sc, 0, ssc, 0);
	const rt0 = P.menu('Root', 'Root', ROOTS, 0, 900, 180); place(P, rt0, 'Root');
	const srt = P.obj('s ---root', 900, 220); P.link(rt0, 0, srt, 0);
	// v2: Chord panel; the allocator also follows Scale, Root and Coarse, to take the chords on the scale
	P.hi = true;
	const ch = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'On', texton: 'On', patching_rect: [400, 1000, 40, 15], varname: 'Chord',
		saved_attribute_attributes: { valueof: P.valueof('Chord', 'Chord', 2, 0, 1, 0, 9, { parameter_enum: ['off', 'on'] }) } });
	place(P, ch, 'Chord');
	const ct = P.menu('Chord Type', 'Type', CHORD_TYPES, 8, 460, 1000); place(P, ct, 'Chord Type');
	const cn = P.tab('Chord Notes', 'Notes', ['2', '3', '4'], 2, 600, 1000, 64, 15); place(P, cn, 'Chord Notes');
	// Octave: tuning of the keys, in the allocator; with a Scale on the engine puts every pitch back on it, so the box rests
	P.hi = 4;
	const oc = P.octbox(1180, 1000), ocp = P.obj('prepend octave', 1180, 1030), oz = P.obj('== 0', 1300, 1000), oa = P.obj('prepend active', 1300, 1030),
		os = P.obj('sel 1', 1420, 1000), o1 = P.msg('textcolor 0.92 0.92 0.92 1.', 1420, 1030), o0 = P.msg('textcolor 0.38 0.38 0.38 1.', 1420, 1060);   // the box has no colour of its own for "off"
	P.hi = true;
	place(P, oc, 'Octave');
	P.link(oc, 0, ocp, 0); P.link(ocp, 0, al, 0); P.link(sc, 0, oz, 0); P.link(oz, 0, oa, 0); P.link(oa, 0, oc, 0);
	P.link(oz, 0, os, 0); P.link(os, 0, o1, 0); P.link(os, 1, o0, 0); P.link(o1, 0, oc, 0); P.link(o0, 0, oc, 0);
	const cs = P.obj('+ 2', 600, 1060);
	P.link(cn, 0, cs, 0);
	[[ch, 'chord'], [ct, 'type'], [cs, 'size'], [sc, 'scale'], [rt0, 'root'], [dial.Coarse, 'coarse']].forEach(([o, m], i) => {
		const p = P.obj('prepend ' + m, 400 + i * 120, 1090); P.link(o, 0, p, 0); P.link(p, 0, al, 0);
	});
	[['lbl_x', 'Chord', TEAL], ['lbl_notes', 'Notes', THEME.text], ['lbl_key', 'in key with Scale', GREY_TXT]]
		.forEach(([k, t, c], i) => place(P, P.name(P.comment(t, 1000, 1000 + i * 24, 104, { textcolor: c }), k), k));
	P.hi = false;
	// v3: LFO (one for all voices): phasor~ in Hz or locked to Live's tempo (so_lfosync.js), five shapes, send~ to the voices
	P.hi = true;
	const lsy = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Sync', texton: 'Sync', patching_rect: [400, 1200, 30, 15], varname: 'LFO Sync',
		saved_attribute_attributes: { valueof: P.valueof('LFO Sync', 'LFO Sync', 2, 0, 1, 0, 9, { parameter_enum: ['off', 'on'] }) } });
	place(P, lsy, 'LFO Sync');
	const ldv = P.menu('LFO Div', 'LFO Div', DIV_LABELS, 3, 440, 1200); place(P, ldv, 'LFO Div');
	const lsh = P.tab('LFO Shape', 'Shape', ['Sine', 'Tri', 'Saw', 'Sq', 'S&H'], 0, 560, 1200, 136, 16); place(P, lsh, 'LFO Shape');
	const lj = P.obj('v8 so_lfosync.js', 400, 1260), lsr = P.obj('s ---solfor', 400, 1290);
	[[dial['LFO Rate'], 'rate'], [lsy, 'sync'], [ldv, 'div']].forEach(([o, m], i) => { const p = P.obj('prepend ' + m, 400 + i * 90, 1230); P.link(o, 0, p, 0); P.link(p, 0, lj, 0); });
	P.link(lj, 0, lsr, 0); P.link(lj, 1, dial['LFO Rate'], 0);
	P.get(dial['LFO Rate']).dimoff = 1; P.link(lj, 2, ldv, 0);
	const ltd = P.obj('live.thisdevice', 560, 1260), ldl = P.obj('delay 200', 560, 1290); P.link(ltd, 0, ldl, 0); P.link(ldl, 0, lj, 0);
	const lrr = P.obj('r ---solfor', 700, 1300), lph = P.obj('phasor~ 1. @lock 1', 700, 1330);
	P.link(lrr, 0, lph, 0);
	const lsin = P.obj('cycle~ 0.', 700, 1370), ltri = P.obj('triangle~ 0.5', 790, 1370), lsaw = P.obj('*~ 2.', 880, 1370), lsaw2 = P.obj('-~ 1.', 880, 1400),
		lsq = P.obj('<~ 0.5', 970, 1370), lsq2 = P.obj('*~ 2.', 970, 1400), lsq3 = P.obj('-~ 1.', 970, 1430), lno = P.obj('noise~', 1060, 1340), lsh2 = P.obj('sah~ 0.5', 1060, 1370);
	const lq = P.obj('+~ 0.75', 700, 1345);   // cycle~ is a cosine: a quarter turn later it is a sine
	P.link(lph, 0, lq, 0); P.link(lq, 0, lsin, 1); P.link(lph, 0, ltri, 0); P.link(lph, 0, lsaw, 0); P.link(lsaw, 0, lsaw2, 0);
	P.link(lph, 0, lsq, 0); P.link(lsq, 0, lsq2, 0); P.link(lsq2, 0, lsq3, 0); P.link(lno, 0, lsh2, 0); P.link(lph, 0, lsh2, 1);
	const lsel = P.obj('selector~ 5 1', 700, 1470), lsp = P.obj('+ 1', 560, 1440), lsnd = P.obj('send~ ---solfo', 700, 1500);
	P.link(lsh, 0, lsp, 0); P.link(lsp, 0, lsel, 0);
	[lsin, ltri, lsaw2, lsq3, lsh2].forEach((o, i) => P.link(o, 0, lsel, i + 1));
	P.link(lsel, 0, lsnd, 0);
	const lpic = P.v8ui('so_lfopic.js', 0, 1200, 1200, 38, 17); place(P, P.name(lpic, 'lfopic'), 'lfopic');
	const psh = P.obj('prepend shape', 1200, 1240); P.link(lsh, 0, psh, 0); P.link(psh, 0, lpic, 0);
	const epic = P.v8ui('so_lfopic.js', 0, 1260, 1200, 40, 17); place(P, P.name(epic, 'penvpic'), 'penvpic');
	const elb2 = P.obj('loadbang', 1260, 1170), em1 = P.msg('env 1', 1260, 1240); P.link(elb2, 0, em1, 0); P.link(em1, 0, epic, 0);
	[['lbl_lfo', 'LFO', PURPLE], ['lbl_penv', 'Pitch Env', AMBER], ['lbl_pnote', 'per note', GREY_TXT]]
		.forEach(([k, s, c], i) => place(P, P.name(P.comment(s, 1300, 1200 + i * 24, 70, { textcolor: c }), k), k));
	P.get(P.boxes.find(b => b.box.varname === 'lbl_pnote').box.id).textjustification = 2;
	P.hi = false;
	// model: menu (the parameter) + selector, name and hints kept in sync by so_engine.js
	const mm = P.menu('Model', 'Model', MODELS, 0, 20, 400);
	Object.assign(P.get(mm), { hidden: 1 });
	const eng = P.obj('v8 so_engine.js', 20, 470), pe = P.obj('prepend model', 20, 430), se = P.obj('s ---model', 160, 430);
	P.link(mm, 0, pe, 0); P.link(pe, 0, eng, 0);
	const elb = P.obj('loadbang', 160, 470), edl = P.obj('delay 500', 160, 500), erd = P.msg('ready', 160, 530);
	P.link(elb, 0, edl, 0); P.link(edl, 0, erd, 0); P.link(erd, 0, eng, 0); P.link(mm, 0, se, 0); P.link(eng, 0, mm, 0);
	const rt = P.obj('route modsel name hint1 hint2', 20, 510);
	P.link(eng, 1, rt, 0);
	const ms = P.v8ui('so_modsel.js', 1, 20, 560, 184, 39); place(P, P.name(ms, 'modsel'), 'modsel');
	P.link(rt, 0, ms, 0); P.link(ms, 0, eng, 0);
	const txt = (key, outIdx, extra) => {
		const c = P.comment('', 1000, 520 + outIdx * 24, 140, extra);
		place(P, P.name(c, key), key);
		P.link(rt, outIdx, c, 0);
	};
	txt('mod_name', 1, { textcolor: LIGHT_TXT, fontsize: 12, textjustification: 1 });
	txt('hint1', 2, { textcolor: GREY_TXT }); txt('hint2', 3, { textcolor: GREY_TXT });
	const prev = P.lbutton('mod_prev', '◀', 20, 650), next = P.lbutton('mod_next', '▶', 60, 650);
	place(P, prev, 'mod_prev'); place(P, next, 'mod_next');
	const mprev = P.msg('prev', 20, 710), mnext = P.msg('next', 60, 710);
	const s1 = P.obj('t b', 20, 680), s2 = P.obj('t b', 60, 680);   // a click on live.text (button) sends a bang, not 1
	P.link(prev, 0, s1, 0); P.link(next, 0, s2, 0); P.link(s1, 0, mprev, 0); P.link(s2, 0, mnext, 0); P.link(mprev, 0, eng, 0); P.link(mnext, 0, eng, 0);
	// section labels
	[['lbl_tone', 'Tone'], ['lbl_pitch', 'Pitch'], ['lbl_env', 'Envelope'], ['lbl_lofi', 'Lo-fi'], ['lbl_play', 'Play'],
		['lbl_voices', 'Voices'], ['lbl_xy', 'Timbre / Color']]
		.forEach(([k, t], i) => place(P, P.name(P.comment(t, 1200, 520 + i * 24, 80, { textcolor: GREY_TXT }), k), k));
	// XY pad (Timbre / Color, layout B)
	const xy = P.v8ui('so_xy.js', 1, 820, 400, 128, 92); place(P, P.name(xy, 'xy'), 'xy');
	const xr = P.obj('route x y', 820, 540);
	P.link(xy, 0, xr, 0); P.link(xr, 0, dial.Timbre, 0); P.link(xr, 1, dial.Color, 0);
	const tp = P.obj('prepend setx', 960, 400), cp = P.obj('prepend sety', 960, 430);
	P.link(dial.Timbre, 0, tp, 0); P.link(dial.Color, 0, cp, 0); P.link(tp, 0, xy, 0); P.link(cp, 0, xy, 0);
	// parameter banks (Live / Roto-Control)
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, list], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: list }; });
	// Launchpad Mini MK3 through the Live API (so_launchpad.js)
	const lpOn = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1,
		mode: 1, text: 'Launchpad', texton: 'Launchpad', patching_rect: [1300, 20, 76, 16], varname: 'Launchpad',
		saved_attribute_attributes: { valueof: P.valueof('Launchpad', 'LP', 2, 0, 1, 0, 9,
			{ parameter_enum: ['off', 'on'], parameter_invisible: 1 }) } });
	place(P, lpOn, 'Launchpad');
	const lp = P.obj('v8 so_launchpad.js', 1300, 160);
	const td = P.obj('live.thisdevice', 1300, 60), ini = P.msg('init', 1300, 90);
	P.link(td, 0, ini, 0); P.link(ini, 0, lp, 0);
	const pen = P.obj('prepend enable', 1400, 60); P.link(lpOn, 0, pen, 0); P.link(pen, 0, lp, 0);
	const play = P.obj('prepend layout', 1500, 60); P.link(ui, 0, play, 0); P.link(play, 0, lp, 0);
	const pmod = P.obj('prepend model', 1600, 60); P.link(mm, 0, pmod, 0); P.link(pmod, 0, lp, 0);
	// stored parameters: their values go to the script (snapshot capture) and come back on recall
	const ctl = { Model: mm, 'Env Mode': em, Scale: sc, Root: rt0, Voices: vo, Chord: ch, 'Chord Type': ct, 'Chord Notes': cn, 'LFO Shape': lsh, Octave: oc };
	const KEYS = ['Model', 'Timbre', 'Color', 'Env T', 'Env C', 'Attack', 'Decay', 'Sustain', 'Release', 'Env Mode',
		'Coarse', 'Fine', 'Drift', 'Glide', 'Scale', 'Root', 'Rate', 'Bits', 'Level', 'Velocity', 'Voices', 'Bend',
		'Chord', 'Chord Type', 'Chord Notes', 'Detune', 'Width',   // v2: see NEWINIT in so_launchpad.js
		'LFO Rate', 'LFO Shape', 'LFO Timbre', 'LFO Color', 'LFO Pitch', 'PEnv Amount', 'PEnv Decay', 'Octave'];   // v3, v4 (Sync and Div are not in snapshots)
	const key = n => n.replace(/ /g, '_');
	const rr = P.obj('route ' + KEYS.map(key).join(' '), 1300, 260);
	P.link(lp, 2, rr, 0);
	KEYS.forEach((n, i) => {
		const id = ctl[n] || dial[n];
		P.hi = n === 'Octave' ? 4 : i >= 22;   // v2 and v3 keys
		const pp = P.obj('prepend param ' + key(n), 1700 + (i % 6) * 130, 100 + Math.floor(i / 6) * 30);
		P.hi = false;
		P.link(id, 0, pp, 0); P.link(pp, 0, lp, 0); P.link(rr, i, id, 0);
	});
	P.link(lp, 0, eng, 0); P.link(lp, 4, ui, 0);
	// the 16 snapshots are saved with the Live set (pattr as a hidden "blob" parameter)
	const pa = P.add({ maxclass: 'newobj', text: 'pattr so_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''],
		parameter_enable: 1, patching_rect: [1300, 320, 100, 22], varname: 'so_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps',
			parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	const psn = P.obj('prepend snaps', 1300, 350);
	P.link(lp, 3, pa, 0); P.link(pa, 0, psn, 0); P.link(psn, 0, lp, 0);
	applyTheme(P);
	return P;
}

function writeAmxd(P, file) {
	require(path.resolve(__dirname, '..', '..', 'versioni.js')).stamp(P, 'cex_instr_ShapeOsc', path.resolve(__dirname, '..'));   // version in the title bar
	const json = Buffer.from(JSON.stringify(P.toJSON(), null, '\t') + '\n\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	const buf = Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('iiii'), Buffer.from('meta'), u32(4), u32(0),
		Buffer.from('ptch'), u32(json.length), json]);
	fs.writeFileSync(path.join(OUTDIR, file), buf);
	// the same patch as .maxpat, to open and inspect it in Max without Live
	fs.writeFileSync(path.join(OUTDIR, '_debug_cex_instr_ShapeOsc.maxpat'), JSON.stringify(P.toJSON(), null, '\t') + '\n', 'utf8');
	console.log('written', file, '(' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines)');
}

function writeLayoutTable() {
	const f = path.join(OUTDIR, 'so_layout.js');
	const src = fs.readFileSync(f, 'utf8');
	const body = Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n');
	const out = src.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, '// <LAYOUT>\nconst LAYOUT = {\n' + body + '\n};\n// </LAYOUT>');
	fs.writeFileSync(f, out, 'utf8');
	console.log('written layout table in so_layout.js (' + Object.keys(LAYOUT).length + ' objects)');
}

// the allocator is shared with cex_instr_TideOsc and cex_instr_Wavetable
function writeAlloc() {
	const s = fs.readFileSync(path.resolve(__dirname, '..', '..', 'cex_instr_TideOsc', 'other', 'templates', 'chordalloc.js'), 'utf8');
	fs.writeFileSync(path.join(OUTDIR, 'so_alloc.js'), s.replace(/__P__/g, 'so').replace(/__DEV__/g, 'cex_instr_ShapeOsc'), 'utf8');
}

voicePatch();
writeAlloc();
writeAmxd(device(), 'cex_instr_ShapeOsc.amxd');
writeLayoutTable();
