// genera_device.js - cex_midi_Cycles and cex_midi_CyclePart (MIDI effects). Usage: node genera_device.js
// Writes ../cex_midi_Cycles.amxd, ../cex_midi_CyclePart.amxd and the cy_*.js scripts (from templates/).
// WARNING: it overwrites the generated files. Edit this generator or the templates, never the .amxd.
'use strict';
const fs = require('fs'), path = require('path');
const { Patcher, THEME, applyTheme } = require('../../cex_instr_TideOsc/other/genera_device.js');
const DIR = path.resolve(__dirname, '..'), J = JSON.stringify;
const RC = [[0.18, 0.7, 0.55, 1], [0.37, 0.69, 0.86, 1], [0.56, 0.53, 0.91, 1], [0.9, 0.54, 0.66, 1]], GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT = [0.88, 0.88, 0.88, 1];
const RATES = [['1/1', 4], ['1/2', 2], ['1/4', 1], ['1/4T', 2 / 3], ['1/8', 0.5], ['1/8T', 1 / 3], ['1/16', 0.25], ['1/16T', 1 / 6], ['1/32', 0.125]];
const SCALES = [['Live', null], ['Major', [0, 2, 4, 5, 7, 9, 11]], ['Minor', [0, 2, 3, 5, 7, 8, 10]], ['Dorian', [0, 2, 3, 5, 7, 9, 10]], ['Phrygian', [0, 1, 3, 5, 7, 8, 10]], ['Lydian', [0, 2, 4, 6, 7, 9, 11]], ['Mixolydian', [0, 2, 4, 5, 7, 9, 10]], ['Harm Minor', [0, 2, 3, 5, 7, 8, 11]],
	['Pent Major', [0, 2, 4, 7, 9]], ['Pent Minor', [0, 3, 5, 7, 10]], ['Hirajoshi', [0, 2, 3, 7, 8]], ['In Sen', [0, 1, 5, 7, 10]], ['Pelog', [0, 1, 3, 7, 8]], ['Whole Tone', [0, 2, 4, 6, 8, 10]], ['Chromatic', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]];
const ROLES = ['Notes', 'Drums', 'Mod', 'Echo'], NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const mapOf = l => l.reduce((a, d, i) => a + d * 5 ** i, 0);

// ---------- controls ----------
// of a ring: [name, kind, short, min | items, max, init, options, place in layout A]
const at = (x, y) => [x, y, 44, 48], c3 = (j, y) => at(488 + j * 58, y), c4 = j => at(484 + j * 43, 21), UP = 21, LOW = 72;
const RING = [
	['On', 'hidden', 'On', 0, 1, 1, { int: 1 }], ['Role', 'tab', 'Role', ROLES, 0, 0, {}, [484, 4, 172, 15]], ['Start', 'hidden', 'Start', 0, 63, 1, { int: 1 }],
	['Size', 'dial', 'Size', 3, 8, 8, { int: 1 }, at(299, 17)], ['A', 'dial', 'A ×', 0, 7, 1, { int: 1 }, at(343, 17)], ['B', 'dial', 'B ×', 0, 7, 1, { int: 1 }, at(387, 17)], ['Rate', 'enum', 'Rate', RATES.map(r => r[0]), 0, 6, {}, at(431, 17)],
	['Octave', 'dial', 'Octave', -2, 7, 3, { int: 1 }, { 0: c3(0, UP) }], ['Gate', 'dial', 'Gate', 0.05, 1.5, 0.5, { units: '%.2f' }, { 0: c3(1, UP), 1: c4(3), 3: c4(3) }],
	['Velocity', 'dial', 'Velocity', 1, 127, 90, { int: 1 }, { 0: c3(2, UP), 1: c4(0) }], ['Accent', 'dial', 'Accent', 0, 60, 25, { int: 1 }, { 0: c3(0, LOW), 1: c4(1) }],
	['Rests', 'dial', 'Rests', 0, 7, 0, { int: 1 }, { 0: c3(1, LOW) }], ['Chance', 'dial', 'Chance', 0, 1, 1, { units: '%.2f' }, { 0: c3(2, LOW) }], ['Repeats', 'dial', 'Repeats', 1, 4, 1, { int: 1 }, { 1: c4(2) }],
	['Min', 'dial', 'Min', 0, 1, 0, { units: '%.2f' }, { 2: c3(0, UP) }], ['Max', 'dial', 'Max', 0, 1, 0.6, { units: '%.2f' }, { 2: c3(1, UP) }], ['Smooth', 'dial', 'Smooth', 0, 1, 0.4, { units: '%.2f' }, { 2: c3(2, UP) }],
	['Echoes', 'dial', 'Echoes', 1, 24, 8, { int: 1 }, { 3: c4(0) }], ['Fade', 'dial', 'Fade', 0.4, 1, 0.8, { units: '%.2f' }, { 3: c4(1) }], ['Shift', 'dial', 'Shift', -2, 2, 0, { int: 1, units: '%+d oct' }, { 3: c4(2) }],
	['Here', 'toggle', 'Here', 'This track', 0, 1, {}, { 0: [486, 147, 80, 15], 1: [486, 147, 80, 15], 3: [486, 147, 80, 15] }], ['Map', 'hidden', 'Map', 0, 390624, mapOf([1, 0, 3, 2, 3, 0, 3, 4]), {}]
];
// how the four rings start: a melody, drums, a modulation, the echo of what is played
const START = [{}, { Role: 1, Size: 7, Start: 11, Repeats: 2 }, { Role: 2, Size: 5, Rate: 4 }, { Role: 3, Rate: 5, B: 2 }];
const W = 760, init = {}, INTS = {}, LAYOUT = {}, key = n => n.replace(/ /g, '_');
const SNAP = [];

function place(P, id, name, ring, a, b) {
	const o = P.get(id); o.varname = name; o.presentation = 1;
	const role = START[Math.max(0, ring)].Role || 0, r = a && !Array.isArray(a) ? a[role] : a;
	o.presentation_rect = r || (a && !Array.isArray(a) ? Object.values(a)[0] : a) || b;
	if (!r || ring > 0) o.hidden = 1;
	LAYOUT[name] = [ring, a || null, b || null];
	return id;
}
const newbox = P => (text, ni, no, x, y, types) => P.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no, outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] });
const button = (P, text, x, y) => P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text, texton: text, patching_rect: [x, y, 60, 18] });

function cycles() {
	const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: W }), box = newbox(P);
	const pre = (s, so, text, d, x, y, di = 0) => { const o = box('prepend ' + text, 1, 1, x, y); P.link(s, so, o, 0); P.link(o, 0, d, di); return o; };
	const panel = (n, a, b, bg) => { const q = P.panel(20, 980); if (bg) Object.assign(P.get(q), { bgcolor: THEME.bg, rounded: 0 }); place(P, q, n, -1, a, b); };
	panel('panA0', [2, 2, 138, 165], null); panel('panA1', [143, 2, 334, 165], null); panel('panA2', [480, 2, 180, 165], null); panel('panA3', [663, 2, 95, 165], null);
	panel('panB0', null, [2, 2, 558, 165]); panel('panB1', null, [563, 2, 195, 165]); panel('panBG', [0, 0, W, 169], [0, 0, W, 169], 1);
	const label = (n, t, a, b, c = GREY_TXT, ring = -1) => place(P, P.comment(t, 20, 940, 120, { textcolor: c }), n, ring, a, b);
	label('lbl_rings', 'Rings', [6, 4, 60, 16]); label('lbl_cycle', 'Cycle', [147, 4, 60, 16], null, RC[0]); label('lbl_scale', 'Scale', [665, 24, 60, 16]); label('lbl_root', 'Root', [665, 58, 60, 16]); label('lbl_link', 'Link to CyclePart', [665, 94, 95, 16]);
	label('lbl_snaps', 'Snapshots', null, [567, 4, 80, 16]); label('lbl_or', 'or in a CyclePart', { 0: [567, 147, 94, 16], 1: [567, 147, 94, 16], 3: [567, 147, 94, 16] });

	// ---------- engine, clock, notes ----------
	const en = box('v8 cy_engine.js', 1, 7, 400, 300), td = box('live.thisdevice', 1, 3, 1100, 500), dl = box('delay 300', 2, 1, 1100, 530), im = P.msg('init', 1100, 560);
	P.link(td, 0, dl, 0); P.link(dl, 0, im, 0); P.link(im, 0, en, 0);
	const lb = box('loadbang', 1, 1, 20, 20), on = P.msg('1', 20, 50), me = box('metro 20', 2, 1, 20, 80), df = box('deferlow', 1, 1, 20, 110), tr = box('t b b b', 1, 3, 20, 140), tp = box('transport', 2, 9, 120, 180), cc = box('cpuclock', 1, 1, 300, 180), po = P.msg('poll', 20, 180);
	P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, df, 0); P.link(df, 0, tr, 0); P.link(tr, 2, cc, 0); P.link(tr, 1, tp, 0); P.link(tr, 0, po, 0); P.link(po, 0, en, 0);
	[[4, 'tempo'], [6, 'state'], [7, 'ticks']].forEach(([o, k], i) => pre(tp, o, k, en, 120 + i * 90, 220)); pre(cc, 0, 'cpu', en, 480, 220);
	const mo = box('midiout', 1, 0, 20, 700), mf = box('midiformat', 7, 1, 20, 660), pi = box('pipe 0 0 0 0', 4, 3, 20, 400), pk = box('pack 0 0 0', 3, 1, 20, 430), up = box('unpack 0 0 0', 1, 3, 20, 460), mk = box('makenote 100 100 @repeatmode 1', 3, 2, 20, 520), pn = box('pack 0 0', 2, 1, 20, 560);
	P.link(en, 5, pi, 0); [2, 1, 0].forEach(i => { P.link(pi, i, pk, i); P.link(up, i, mk, i); });
	P.link(pk, 0, up, 0); P.link(mk, 1, pn, 1); P.link(mk, 0, pn, 0); P.link(pn, 0, mf, 0); P.link(mf, 0, mo, 0);
	const mi = box('midiin', 1, 1, 400, 480), mp = box('midiparse', 1, 8, 400, 520); P.link(mi, 0, mp, 0); pre(mp, 0, 'key', en, 640, 510); P.link(mi, 0, mo, 0);
	// the same notes, ring by ring, for the devices cex_midi_CyclePart with the same Link
	const p2 = box('pipe 0 0 0 0 0', 5, 4, 760, 400), k2 = box('pack 0 0 0 0', 4, 1, 760, 430), gt = box('gate 4 1', 2, 4, 760, 520), off = box('t b b b b', 1, 4, 900, 430);
	P.link(en, 0, p2, 0); [3, 2, 1, 0].forEach(i => P.link(p2, i, k2, i)); P.link(k2, 0, gt, 1);
	for (let i = 0; i < 4; i++) { P.link(gt, i, box('s cex_cycles' + (i + 1), 1, 0, 760 + i * 110, 560), 0); const m = P.msg(i + ' -1 0 0', 900 + i * 70, 460); P.link(off, i, m, 0); P.link(m, 0, gt, 1); }
	const h1 = box('metro 1000', 2, 1, 1200, 400), h2 = P.msg('hello', 1200, 430); P.link(on, 0, h1, 0); P.link(h1, 0, h2, 0); P.link(h2, 0, gt, 1);
	const lk = P.tab('Link', 'Link', ['1', '2', '3', '4'], 0, 900, 340, 87, 15), lt = box('t i b', 1, 2, 900, 370), l1 = box('+ 1', 2, 1, 900, 400); place(P, lk, 'Link', -1, [667, 111, 87, 15]);
	P.link(lk, 0, lt, 0); P.link(lt, 1, off, 0); P.link(lt, 0, l1, 0); P.link(l1, 0, gt, 0);
	const ht = box('t b b', 1, 2, 200, 370), cl = P.msg('clear', 200, 400), st = P.msg('stop', 200, 430); P.link(en, 2, ht, 0); P.link(ht, 1, cl, 0); P.link(cl, 0, pi, 0); P.link(cl, 0, p2, 0); P.link(ht, 0, st, 0); P.link(st, 0, mk, 0); P.link(ht, 0, off, 0);

	// ---------- displays, layout ----------
	const lay = box('v8 cy_layout.js', 1, 0, 2300, 300), lp = box('v8 cy_launchpad.js', 1, 2, 2300, 400); P.link(en, 1, lay, 0); P.link(en, 1, lp, 0);
	[['rings', [5, 20, 132, 116], null], ['grid', [148, 20, 146, 146], null], ['strip', [300, 68, 174, 97], null], ['drums', { 1: [486, 76, 170, 64] }, null], ['mod', { 2: [486, 100, 170, 38] }, null], ['rows', null, [5, 5, 552, 159]], ['snaps', null, [567, 21, 188, 98]], ['save', null, [567, 124, 58, 18]]]
		.forEach(([m, a, b], i) => { const r = Array.isArray(a) ? a : a ? Object.values(a)[0] : b, v = P.v8ui('cy_view.js', 1, 20 + i * 200, 1100, r[2], r[3]); P.get(v).jsarguments = [m]; place(P, v, 'view_' + m, -1, a, b); P.link(en, 1, v, 0); P.link(v, 0, en, 0); });

	// ---------- modulation: one parameter of Live for each ring ----------
	const p3 = box('pipe 0 0. 0. 0', 4, 3, 1300, 600), k3 = box('pack 0 0. 0.', 3, 1, 1300, 630), r3 = box('route 0 1 2 3', 5, 5, 1300, 660), mm = box('v8 cy_map.js', 1, 5, 1900, 200), mi2 = P.msg('init', 1900, 170);
	P.link(en, 6, p3, 0); [2, 1, 0].forEach(i => P.link(p3, i, k3, i)); P.link(k3, 0, r3, 0); P.link(cl, 0, p3, 0); P.link(td, 0, mi2, 0); P.link(mi2, 0, mm, 0);
	const R8 = [0, 1, 2, 3, 4].map(i => { const q = box('route 1 2 3 4', 5, 5, 1900 + i * 200, 240); P.link(mm, i, q, 0); return q; });
	for (let c = 0; c < 4; c++) {
		const k = c + 1, x = 1900 + c * 260, y = 300, ln = box('line~ 0.', 2, 2, 1300 + c * 110, 700, ['signal', 'bang']), lm = box('live.map', 1, 5, x, y);
		const lmod = P.add({ maxclass: 'newobj', text: 'live.modulate~', numinlets: 2, numoutlets: 1, outlettype: [''], patching_rect: [x, y + 120, 100, 22], saved_object_attributes: { _persistence: 1 } });
		P.link(r3, c, ln, 0); P.link(ln, 0, lmod, 0); P.link(R8[0], c, lm, 0); P.link(R8[1], c, lmod, 1); P.link(R8[3], c, lmod, 0);
		pre(lm, 1, 'picked ' + k, mm, x, y + 30); pre(lm, 3, 'mapping ' + k, mm, x + 110, y + 30); pre(lmod, 0, 'cur ' + k, mm, x, y + 150);
		const b = button(P, 'Map', x, y + 200), t = box('t b', 1, 1, x, y + 230), m = P.msg(`click ${k} 1`, x, y + 260); place(P, b, 'map' + k, c, { 2: [486, 78, 40, 16] }); P.link(b, 0, t, 0); P.link(t, 0, m, 0); P.link(m, 0, mm, 0);
		['bgcolor', 'activebgcolor'].forEach((s, i) => { const q = box('prepend ' + s, 1, 1, x + 80 + i * 90, y + 200); P.link(R8[4], c, q, 0); P.link(q, 0, b, 0); });
		const nm = label('name' + k, 'Map a parameter', { 2: [528, 78, 132, 16] }, null, LIGHT, c), ps = box('prepend set', 1, 1, x + 130, y + 290); P.link(R8[2], c, ps, 0); P.link(ps, 0, nm, 0);
	}

	// ---------- controls ----------
	const all = [], ctl = {};
	const add = (name, id, isInt, v) => { all.push(name); ctl[name] = id; init[key(name)] = v; if (isInt) INTS[key(name)] = 1; pre(id, 0, key(name), en, P.get(id).patching_rect[0], P.get(id).patching_rect[1] + 55); };
	for (let i = 0; i < 4; i++) RING.forEach(([n, kind, short, a, b, v0, o, A], j) => {
		const name = `R${i + 1} ${n}`, v = START[i][n] === undefined ? v0 : START[i][n], x = 2700 + (j % 11) * 130, y = 20 + (i * 2 + Math.floor(j / 11)) * 90; let id;
		if (kind === 'dial') { id = P.dial(name, short, a, b, v, x, y, { ...o, unit: o.units ? 9 : 0, color: RC[i] }); }
		else if (kind === 'enum') { id = P.dial(name, short, 0, a.length - 1, v, x, y, { color: RC[i] }); Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: a }); }
		else if (kind === 'tab') { id = P.tab(name, short, a, v, x, y, 172, 15); }
		else if (kind === 'toggle') id = P.toggle(name, short, a, v, x, y, 80, 15);
		else id = P.add({ maxclass: 'live.numbox', numinlets: 1, numoutlets: 2, outlettype: ['', 'float'], parameter_enable: 1, patching_rect: [x, y, 44, 15], varname: name, saved_attribute_attributes: { valueof: P.valueof(name, short, o.int ? 1 : 0, a, b, v, 0, n === 'Map' ? { parameter_invisible: 1 } : {}) } });
		if (A) place(P, id, name, i, A, null);
		add(name, id, o.int || kind !== 'dial', v); SNAP.push(key(name));
	});
	const sc = P.menu('Scale', 'Scale', SCALES.map(s => s[0]), 0, 2700, 780, 87, 15), ro = P.menu('Root', 'Root', NOTE, 0, 2830, 780, 87, 15), ru = P.toggle('Run', 'Run', 'Run', 1, 2960, 780, 43, 22), sy = P.toggle('Sync', 'Sync', 'Sync', 1, 3090, 780, 42, 22);
	place(P, sc, 'Scale', -1, [667, 40, 87, 15]); place(P, ro, 'Root', -1, [667, 74, 87, 15]); place(P, ru, 'Run', -1, [5, 140, 43, 22], [696, 124, 58, 18]); place(P, sy, 'Sync', -1, [95, 140, 42, 22]);
	add('Scale', sc, 1, 0); add('Root', ro, 1, 0); add('Run', ru, 1, 1); add('Sync', sy, 1, 1); SNAP.push('Scale', 'Root');
	const rr = box('route ' + all.map(key).join(' '), all.length + 1, all.length + 1, 2300, 260); P.link(en, 3, rr, 0); all.forEach((n, i) => P.link(rr, i, ctl[n], 0));
	const al = button(P, 'Align', 1150, 700), at1 = box('t b', 1, 1, 1150, 730), am = P.msg('do align', 1150, 760); place(P, al, 'Align', -1, [50, 140, 43, 22], [631, 124, 59, 18]); P.link(al, 0, at1, 0); P.link(at1, 0, am, 0); P.link(am, 0, en, 0);
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 2300, 200, 38, 14, 1), pl = box('prepend layout', 1, 1, 2300, 230); place(P, ui, 'UI', -1, [716, 5, 38, 14], [716, 5, 38, 14]); P.link(ui, 0, pl, 0); [en, lay, lp].forEach(o => P.link(pl, 0, o, 0)); P.link(lp, 0, en, 0); P.link(lp, 1, ui, 0);
	const lo = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 2400, 200, 87, 16); P.get(lo).saved_attribute_attributes.valueof.parameter_invisible = 1; place(P, lo, 'Launchpad', -1, [667, 147, 87, 15], [567, 147, 187, 15]); pre(lo, 0, 'enable', lp, 2400, 230);
	const ld = box('delay 600', 2, 1, 2500, 200), li = P.msg('init', 2500, 230); P.link(td, 0, ld, 0); P.link(ld, 0, li, 0); P.link(li, 0, lp, 0);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr cy_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [900, 640, 100, 22], varname: 'cy_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(en, 4, pa, 0); pre(pa, 0, 'restore', en, 900, 670);
	const banks = {}, R = (i, l) => l.map(n => `R${i} ${n}`);
	[1, 2, 3, 4].forEach(i => { banks[i - 1] = { index: i - 1, name: 'Ring ' + i, parameters: R(i, ['Start', 'Size', 'A', 'B', 'Rate', 'Role', 'Gate', 'Velocity']) }; banks[i + 3] = { index: i + 3, name: `Ring ${i} role`, parameters: R(i, ['Octave', 'Rests', 'Chance', 'Repeats', 'Min', 'Max', 'Echoes', 'Fade']) }; });
	P.opts.parameters = { parameterbanks: banks, inherited_shortname: 1 };
	applyTheme(P);
	for (let i = 0; i < 4; i++) ['Role', 'Here'].forEach(n => { const b = P.get(ctl[`R${i + 1} ${n}`]); b.bgoncolor = b.activebgoncolor = RC[i]; });
	return P;
}

function cyclePart() {
	const P = new Patcher([60, 80, 900, 700], { openinpresentation: 1, devicewidth: 182 }), box = newbox(P);
	const put = (id, n, r) => { const o = P.get(id); o.varname = n; o.presentation = 1; o.presentation_rect = r; return id; };
	const label = (n, t, r, c = GREY_TXT) => put(P.comment(t, 20, 600, 120, { textcolor: c }), n, r);
	put(P.panel(20, 640), 'panA', [2, 2, 178, 165]); const bg = put(P.panel(90, 640), 'panBG', [0, 0, 182, 169]); Object.assign(P.get(bg), { bgcolor: THEME.bg, rounded: 0 });
	label('lbl_ring', 'Ring from Cycles', [6, 4, 140, 16], RC[0]); label('lbl_link', 'Link', [6, 56, 60, 16]);
	const rg = put(P.tab('Ring', 'Ring', ['1', '2', '3', '4'], 1, 300, 20, 164, 16), 'Ring', [8, 26, 164, 16]), lk = put(P.tab('Link', 'Link', ['1', '2', '3', '4'], 0, 20, 20, 74, 16), 'Link', [8, 74, 74, 16]);
	const tr = put(P.dial('Transp', 'Transp', -24, 24, 0, 500, 20, { int: 1, unit: 7, color: RC[2] }), 'Transp', [86, 58, 44, 48]), ve = put(P.dial('Velo', 'Velo', 0, 2, 1, 600, 20, { color: RC[2] }), 'Velo', [130, 58, 44, 48]);
	const found = label('found', '', [22, 140, 150, 16], LIGHT), led = put(P.add({ maxclass: 'led', numinlets: 1, numoutlets: 1, outlettype: ['int'], parameter_enable: 0, ignoreclick: 1, patching_rect: [700, 285, 14, 14], oncolor: RC[0], offcolor: THEME.field, bgcolor: THEME.panel }), 'led', [8, 142, 11, 11]);
	const lt = box('t i b', 1, 2, 20, 80), l1 = box('+ 1', 2, 1, 20, 110), rt = box('t i b', 1, 2, 300, 80), r1 = box('+ 1', 2, 1, 300, 110), sw = box('switch 4 1', 5, 1, 20, 180), rh = box('route hello', 2, 2, 20, 210), rp = box('route 0 1 2 3', 5, 5, 60, 240), sp = box('switch 4 2', 5, 1, 60, 280);
	P.link(lk, 0, lt, 0); P.link(lt, 0, l1, 0); P.link(l1, 0, sw, 0); P.link(rg, 0, rt, 0); P.link(rt, 0, r1, 0); P.link(r1, 0, sp, 0);
	for (let i = 0; i < 4; i++) { P.link(box('r cex_cycles' + (i + 1), 0, 1, 60 + i * 130, 150), 0, sw, i + 1); P.link(rp, i, sp, i + 1); }
	P.link(sw, 0, rh, 0); P.link(rh, 1, rp, 0);
	const ro = box('route -1', 2, 2, 60, 320), st = P.msg('stop', 60, 350), up = box('unpack 0 0 0', 1, 3, 120, 350), tp = box('+ 0', 2, 1, 120, 390), c1 = box('split 0 127', 3, 2, 120, 415), vm = box('* 1.', 2, 1, 240, 390, ['float']), c2 = box('clip 1 127', 3, 1, 240, 415);
	const mk = box('makenote 100 100 @repeatmode 1', 3, 2, 60, 450), pk = box('pack 0 0', 2, 1, 60, 490), mf = box('midiformat', 7, 1, 60, 540), mo = box('midiout', 1, 0, 60, 570), mi = box('midiin', 1, 1, 200, 540);
	P.link(sp, 0, ro, 0); P.link(ro, 0, st, 0); P.link(st, 0, mk, 0); P.link(ro, 1, up, 0); P.link(up, 2, mk, 2); P.link(up, 1, vm, 0); P.link(vm, 0, c2, 0); P.link(c2, 0, mk, 1); P.link(up, 0, tp, 0); P.link(tp, 0, c1, 0); P.link(c1, 0, mk, 0);
	P.link(tr, 0, tp, 1); P.link(ve, 0, vm, 1); P.link(mk, 1, pk, 1); P.link(mk, 0, pk, 0); P.link(pk, 0, mf, 0); P.link(mf, 0, mo, 0); P.link(mi, 0, mo, 0); P.link(lt, 1, st, 0); P.link(rt, 1, st, 0);      // another ring or Link: release what is held
	const sc = box('v8 cy_part.js', 1, 2, 560, 250), lb = box('loadbang', 1, 1, 660, 130), on = P.msg('1', 660, 160), me = box('metro 1000', 2, 1, 660, 190), ti = P.msg('tick', 660, 220), pl = box('prepend link', 1, 1, 560, 190), he = P.msg('hello', 560, 220), ps = box('prepend set', 1, 1, 560, 285);
	P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, ti, 0); P.link(ti, 0, sc, 0); P.link(lk, 0, pl, 0); P.link(pl, 0, sc, 0); P.link(rh, 0, he, 0); P.link(he, 0, sc, 0); P.link(sc, 0, ps, 0); P.link(ps, 0, found, 0); P.link(sc, 1, led, 0);
	P.opts.parameters = { parameterbanks: { 0: { index: 0, name: 'Part', parameters: ['Ring', 'Link', 'Transp', 'Velo'] } }, inherited_shortname: 1 };
	applyTheme(P);
	return P;
}

// ---------- output ----------
function write(name, P) {
	const ids = new Map(P.boxes.map(b => [b.box.id, b.box]));
	for (const { patchline: l } of P.lines) { const s = ids.get(l.source[0]), d = ids.get(l.destination[0]); if (!s || !d || l.source[1] >= s.numoutlets || l.destination[1] >= d.numinlets) throw new Error(name + ' bad line ' + J(l) + ' ' + (s && s.text) + ' > ' + (d && d.text)); }
	require('../../versioni.js').stamp(P, name, DIR);
	const text = J(P.toJSON(), null, '\t') + '\n', json = Buffer.from(text + '\0', 'utf8'), u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	fs.writeFileSync(path.join(DIR, name + '.amxd'), Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('mmmm'), Buffer.from('meta'), u32(4), u32(0), Buffer.from('ptch'), u32(json.length), json]));
	fs.writeFileSync(path.join(DIR, '_debug_' + name + '.maxpat'), text, 'utf8');
	console.log(`${name}: ${P.boxes.length} boxes, ${P.lines.length} lines`);
}
function script(f, m = {}) {
	let s = fs.readFileSync(path.join(__dirname, 'templates', f + '.js'), 'utf8').replace(/\r\n/g, '\n');
	for (const k in m) s = s.split(k).join(J(m[k]));
	if (/__[A-Z]+__/.test(s)) throw new Error(f + ': a place not filled ' + s.match(/__[A-Z]+__/)[0]);
	new Function(s.replace(/\bthis\.patcher\b/g, '0')); fs.writeFileSync(path.join(DIR, 'cy_' + f + '.js'), s, 'utf8');
}
write('cex_midi_Cycles', cycles()); write('cex_midi_CyclePart', cyclePart());
script('engine', { __INIT__: init, __SNAPKEYS__: SNAP, __INTS__: INTS, __RATE__: RATES.map(r => +r[1].toFixed(9)), __SCALES__: SCALES.map(s => s[1]) });
script('layout', { __LAYOUT__: LAYOUT, __ROLES__: START.map(s => s.Role || 0) }); script('view', { __RATES__: RATES.map(r => r[0]), __RC__: RC.map(c => c.slice(0, 3)) }); script('launchpad'); script('map'); script('part');
