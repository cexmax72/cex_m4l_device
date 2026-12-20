// genera_device.js - cex_instr_Ambient. Usage: node genera_device.js
// Writes the device, the scripts (from templates/) and the layout table. The patcher builder and the theme
// are shared with cex_instr_TideOsc/other/genera_device.js, the layout script with cex_instr_Strings.
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox, writeAmxd } = require('../../cex_instr_TideOsc/other/genera_device.js');

const DIR = path.resolve(__dirname, '..');
const C = { name: 'cex_instr_Ambient', dir: 'cex_instr_Ambient', p: 'am' };
const PURPLE = [0.56, 0.53, 0.91, 1], BLUE = [0.37, 0.69, 0.86, 1], AMBER = THEME.amber, TEAL = [0.18, 0.7, 0.55, 1], GREY = [0.6, 0.6, 0.62, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1], LIGHT = [0.88, 0.88, 0.88, 1];
const key = n => n.replace(/ /g, '_');
const VN = ['Low', 'Mid', 'Tick', 'Air'], K0 = [5, 7, 9, 3], N0 = [16, 12, 14, 10];

// parts of the Conductor: name and mask (1 Melody, 2 Bass, 4 Chords, 8 Ghost, 16 Perc)
const FROM = [['All parts', 15], ['Melody', 1], ['Bass', 2], ['Chords', 4], ['Ghost', 8], ['Mel+Bass', 3], ['Mel+Ghost', 9], ['Mel+Chords', 5], ['Bass+Chords', 6], ['Chords+Gh.', 12]];
const FROM_R = [['Perc', 16], ['All parts', 31], ['Melody', 1], ['Bass', 2], ['Chords', 4], ['Ghost', 8]];
const TIMES = [['1/16', 0.25], ['1/8T', 1 / 3], ['1/8', 0.5], ['1/4T', 2 / 3], ['1/8D', 0.75], ['1/4', 1], ['1/4D', 1.5], ['1/2', 2], ['1/2D', 3], ['1 bar', 4]];
const STEPS = [['1/2', 0.5], ['1/4', 1], ['1/4T', 1.5], ['1/8', 2], ['1/8T', 3], ['1/16', 4]];

// controls: name, kind, short name, ..., options; to = [gen~ boxes, parameter]; mul = factor on the way
const ms = (exp, color) => ({ unit: 2, exp, color, mul: 0.001 });
const CTL = [
	['Grains', 'toggle', 'Grains', 'On', 1, { color: PURPLE, to: ['g', 'on'] }],
	['Grains From', 'menu', 'From', FROM.map(f => f[0]), 9, {}],
	['Wave Bank', 'menu', 'Bank', ['Glass', 'Choir', 'Organ', 'Soft', 'Air'], 0, {}],
	['Freeze', 'toggle', 'Freeze', 'Freeze', 0, { to: ['g', 'frz'] }],
	['Wave', 'dial', 'Wave', 0, 1, 0.35, { color: PURPLE, to: ['g', 'wav'] }],
	['Size', 'dial', 'Size', 50, 8000, 1800, { ...ms(2.5, PURPLE), to: ['g', 'siz'] }],
	['Density', 'dial', 'Density', 1, 40, 12, { exp: 2, color: PURPLE, to: ['g', 'den'] }],
	['Spray', 'dial', 'Spray', 0, 1, 0.3, { color: PURPLE, to: ['g', 'spr'] }],
	['Glide', 'dial', 'Glide', 0, 4000, 150, { ...ms(3, PURPLE), to: ['g', 'gli'] }],
	['Attack', 'dial', 'Attack', 5, 10000, 600, { ...ms(3, PURPLE), to: ['g', 'att'] }],
	['Release', 'dial', 'Release', 20, 20000, 4000, { ...ms(3, PURPLE), to: ['g', 'rel'] }],
	['Pitch', 'dial', 'Pitch', 0, 100, 7, { unit: 1, exp: 2, color: PURPLE, to: ['g', 'det'] }],
	['Tone', 'dial', 'Tone', 100, 18000, 2400, { unit: 3, exp: 4, color: PURPLE, to: ['g', 'ton'] }],
	['G Level', 'dial', 'Level', -60, 6, -6, { unit: 4, color: PURPLE, to: ['g', 'lev'] }],
	['Strings', 'toggle', 'Strings', 'On', 1, { color: BLUE, to: ['s', 'on'] }],
	['Strings From', 'menu', 'From', FROM.map(f => f[0]), 5, {}],
	['Strings Mode', 'tab', 'Mode', ['Pluck', 'Modal'], 0, { to: ['s', 'mdl'] }],
	['Decay', 'dial', 'Decay', 100, 30000, 6000, { ...ms(3, BLUE), to: ['s', 'dec'] }],
	['Bright', 'dial', 'Bright', 0, 1, 0.45, { color: BLUE, to: ['s', 'bri'] }],
	['Position', 'dial', 'Position', 0.02, 0.5, 0.22, { color: BLUE, to: ['s', 'pos'] }],
	['Soft', 'dial', 'Soft', 0, 1, 0.6, { color: BLUE, to: ['s', 'sof'] }],
	['Body', 'dial', 'Amount', 0, 1, 0.5, { color: BLUE, to: ['s', 'bam'] }],
	['Body Size', 'dial', 'Size', 0.5, 2, 1, { exp: 1.585, color: BLUE, to: ['s', 'bsz'] }],
	['Spread', 'dial', 'Spread', 0, 1, 0.4, { color: BLUE, to: ['s', 'spd'] }],
	['S Level', 'dial', 'Level', -60, 6, -8, { unit: 4, color: BLUE, to: ['s', 'lev'] }],
	['Rhythm', 'toggle', 'Rhythm', 'On', 1, { to: ['r', 'on'] }],
	['Rhythm From', 'menu', 'From', FROM_R.map(f => f[0]), 0, {}],
	['Rhythm Mode', 'tab', 'Mode', ['Euclid', 'Notes'], 0, { to: ['r', 'nm'] }],
	...VN.flatMap((v, i) => [[v + ' K', 'num', v + ' K', 0, 16, K0[i], { to: ['r', 'k' + (i + 1)] }], [v + ' N', 'num', v + ' N', 2, 16, N0[i], { to: ['r', 'n' + (i + 1)] }]]),
	['Step', 'enum', 'Step', STEPS.map(s => s[0]), 3, { color: AMBER, look: STEPS.map(s => s[1]), to: ['r', 'stp'] }],
	['Drift', 'dial', 'Drift', 0, 1, 0.25, { color: AMBER, to: ['r', 'dri'] }],
	['R Tune', 'dial', 'Tune', -24, 24, 0, { int: 1, unit: 7, color: AMBER, to: ['r', 'tune'] }],
	['R Decay', 'dial', 'Decay', 0, 1, 0.4, { color: AMBER, to: ['r', 'dec'] }],
	['R Level', 'dial', 'Level', -60, 6, -10, { unit: 4, color: AMBER, to: ['r', 'lev'] }],
	['Delay L', 'menu', 'Delay L', TIMES.map(t => t[0]), 6, { look: TIMES.map(t => t[1]), to: ['f', 'tl'] }],
	['Delay R', 'menu', 'Delay R', TIMES.map(t => t[0]), 7, { look: TIMES.map(t => t[1]), to: ['f', 'tr'] }],
	['Sync', 'toggle', 'Sync', 'Sync', 1, {}],
	['Feedb', 'dial', 'Feedb', 0, 1, 0.55, { color: GREY, to: ['f', 'fbk'] }],
	['Cross', 'dial', 'Cross', 0, 1, 0.7, { color: GREY, to: ['f', 'crs'] }],
	['Damp', 'dial', 'Damp', 0, 1, 0.4, { color: GREY, to: ['f', 'dmp'] }],
	['Mix', 'dial', 'Mix', 0, 1, 0.3, { color: GREY, to: ['f', 'mxx'] }],
	['Evolve', 'dial', 'Evolve', 0, 1, 0.25, { color: TEAL, to: ['gsr', 'evo'] }],
	['Width', 'dial', 'Width', 0, 1.5, 1, { color: GREY, to: ['f', 'wid'] }],
	['Voices', 'menu', 'Voices', ['2', '4', '6', '8'], 3, { look: [2, 4, 6, 8], to: ['gs', 'nv'] }],
	['Coarse', 'dial', 'Coarse', -24, 24, 0, { int: 1, unit: 7, color: TEAL }],
	['Fine', 'dial', 'Fine', -100, 100, 0, { int: 1, unit: 0, color: TEAL }],
	// not in the snapshots
	['Level', 'dial', 'Level', -60, 6, 0, { unit: 4, color: GREY, to: ['f', 'lev'], nosnap: 1 }],
	['This Track', 'toggle', 'This Track', 'This track', 1, { nosnap: 1 }],
	['Link', 'tab', 'Link', ['Off', '1', '2', '3', '4'], 0, { nosnap: 1 }]
];
const KEYS = CTL.filter(c => !c[c.length - 1].nosnap).map(c => key(c[0]));
const by = n => CTL.find(c => c[0] === n);
const range = n => { const c = by(n); return [c[3], c[4], c[6].exp || 1]; };
const init = c => (c[1] === 'dial' || c[1] === 'num' ? c[5] : c[4]);
const BANKS = [
	['Grains', ['Wave', 'Size', 'Density', 'Spray', 'Glide', 'Attack', 'Release', 'G Level']],
	['Strings', ['Decay', 'Bright', 'Position', 'Soft', 'Body', 'Body Size', 'Spread', 'S Level']],
	['Rhythm', ['Step', 'Drift', 'R Tune', 'R Decay', 'R Level', 'Rhythm', 'Rhythm Mode', 'Evolve']],
	['Steps', VN.flatMap(v => [v + ' K', v + ' N'])],
	['Delay · Out', ['Delay L', 'Delay R', 'Feedb', 'Cross', 'Damp', 'Mix', 'Width', 'Level']],
	['Play', ['Grains', 'Strings', 'Freeze', 'Strings Mode', 'Wave Bank', 'Tone', 'Pitch', 'Link']]
];
const FAD = { strs: ['Decay', 'Bright', 'Body', 'Soft'], levs: ['G Level', 'S Level', 'R Level', 'Mix'] };
const FLAB = { strs: ['Decay', 'Bright', 'Body', 'Soft'], levs: ['Grain', 'String', 'Rhyth', 'Delay'] };

const W = 930, d = (x, y) => [x, y, 44, 48];
// varname -> [layout A, layout B]
const R = {
	panBG: [[0, 0, W, 169], [0, 0, W, 169]],
	panA1: [[2, 2, 112, 165], null], panA2: [[116, 2, 240, 165], null], panA3: [[358, 2, 190, 165], null], panA4: [[550, 2, 200, 165], null],
	panB1: [null, [2, 2, 256, 165]], panB2: [null, [260, 2, 188, 165]], panB3: [null, [450, 2, 166, 165]], panB4: [null, [618, 2, 132, 165]],
	panC: [[752, 2, 176, 165], [752, 2, 176, 165]],
	lbl_play: [[6, 4, 80, 16], [756, 4, 80, 16]], lbl_gr: [[120, 4, 80, 16], [6, 4, 80, 16]], lbl_st: [[362, 4, 80, 16], [264, 4, 80, 16]],
	lbl_rh: [[554, 4, 80, 16], [454, 4, 80, 16]], lbl_lev: [null, [622, 4, 80, 16]], lbl_out: [[756, 4, 90, 16], null],
	'This Track': [[8, 22, 100, 15], [758, 22, 66, 32]], Link: [[8, 40, 100, 16], [828, 22, 95, 32]],
	found: [[6, 57, 106, 16], [756, 57, 120, 16]], lbl_voi: [[6, 75, 50, 16], null], Voices: [[58, 76, 50, 15], null],
	Launchpad: [[8, 94, 100, 14], [758, 138, 164, 23]], Coarse: [d(8, 112), null], Fine: [d(58, 112), null],
	Grains: [[326, 4, 24, 14], [228, 4, 24, 14]], 'Grains From': [[122, 21, 74, 15], null], 'Wave Bank': [[199, 21, 70, 15], null], Freeze: [[272, 21, 78, 15], [8, 138, 118, 23]],
	cloud: [[122, 40, 74, 54], [8, 21, 244, 112]], scatter: [null, [130, 138, 122, 23]],
	Wave: [d(196, 42), null], Size: [d(235, 42), null], Density: [d(274, 42), null], Spray: [d(312, 42), null],
	Glide: [d(117, 104), null], Attack: [d(156, 104), null], Release: [d(195, 104), null], Pitch: [d(234, 104), null], Tone: [d(273, 104), null], 'G Level': [d(312, 104), null],
	Strings: [[518, 4, 24, 14], [418, 4, 24, 14]], 'Strings From': [[364, 21, 84, 15], null], 'Strings Mode': [[452, 21, 92, 15], null],
	Decay: [d(359, 42), null], Bright: [d(406, 42), null], Position: [d(453, 42), null], Soft: [d(500, 42), null], lbl_body: [[362, 89, 60, 16], null],
	Body: [d(359, 104), null], 'Body Size': [d(406, 104), null], Spread: [d(453, 104), null], 'S Level': [d(500, 104), null],
	strs: [null, [266, 22, 176, 142]], levs: [null, [623, 22, 122, 142]],
	Rhythm: [[720, 4, 24, 14], [586, 4, 24, 14]], 'Rhythm From': [[556, 21, 84, 15], null], 'Rhythm Mode': [[644, 21, 100, 15], null],
	rings: [[628, 41, 118, 60], [456, 20, 154, 116]], newrhythm: [null, [456, 138, 75, 23]], driftb: [null, [535, 138, 75, 23]],
	Step: [d(551, 104), null], Drift: [d(590, 104), null], 'R Tune': [d(629, 104), null], 'R Decay': [d(668, 104), null], 'R Level': [d(705, 104), null],
	lbl_l: [[756, 20, 14, 16], null], 'Delay L': [[767, 21, 50, 15], null], lbl_r: [[819, 20, 14, 16], null], 'Delay R': [[831, 21, 50, 15], null], Sync: [[885, 21, 37, 15], null],
	Feedb: [d(751, 42), d(754, 78)], Cross: [d(794, 42), null], Damp: [d(837, 42), null], Mix: [d(880, 42), d(796, 78)],
	Evolve: [d(751, 104), d(838, 78)], Width: [d(794, 104), null], Level: [d(837, 104), d(880, 78)],
	UI: [[884, 4, 38, 14], [884, 4, 38, 14]]
};
VN.forEach((v, i) => {
	const y = 41 + i * 15;
	R['lbl_' + v] = [[554, y - 1, 30, 16], null]; R[v + ' K'] = [[580, y, 21, 14], null]; R[v + ' N'] = [[603, y, 21, 14], null];
});

const LAYOUT = {};
const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: W });
const box = (text, ni, no, x, y, types) => P.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no, outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] });
const place = (id, k) => {
	const [a, b] = R[k], o = P.get(id);
	o.varname = k; o.presentation = 1; o.presentation_rect = a || b;
	if (!a) o.hidden = 1;
	LAYOUT[k] = [a, b, -1];
	return id;
};
const pre = (src, so, text, dst, x, y, di = 0) => { const o = P.obj('prepend ' + text, x, y); P.link(src, so, o, 0); P.link(o, 0, dst, di); return o; };
const label = (k, t, x, color = GREY_TXT) => place(P.comment(t, x, 940, 120, { textcolor: color }), k);

Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
	const p = P.panel(20 + i * 70, 980);
	if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
	place(p, k);
});

// ---------- the four gen~ ----------
const src = n => {
	const rd = f => fs.readFileSync(path.join(__dirname, f + '.genexpr'), 'utf8').replace(/\r\n/g, '\n');
	let s = rd(n);
	for (const [mark, f] of [['// <NOTES>', 'notes'], ['// <RUN>', 'notes_run']]) if (s.includes(mark)) s = s.replace(mark, () => rd(f));
	return s;
};
const G = { g: genBox(P, src('grains'), 1, 2, 20, 700), s: genBox(P, src('strings'), 1, 2, 360, 700), r: genBox(P, src('rhythm'), 1, 6, 700, 700), f: genBox(P, src('space'), 2, 2, 360, 800) };
for (const k of 'gsr') { P.link(G[k], 0, G.f, 0); P.link(G[k], 1, G.f, 1); }
const po = box('plugout~ 1 2', 2, 2, 360, 850, ['signal', 'signal']); P.link(G.f, 0, po, 0); P.link(G.f, 1, po, 1);
const ph = box('phasor~ 4n @lock 1', 2, 1, 700, 660, ['signal']); P.link(ph, 0, G.r, 0);
// buffers: names with --- are private to this device
box('buffer~ ---amt 2000 1', 1, 2, 1100, 700, ['float', 'bang']); box('buffer~ ---amv 10 1', 1, 2, 1260, 700, ['float', 'bang']);
const td = P.obj('live.thisdevice', 1100, 500), tb = box('t b b', 1, 2, 1100, 530), dl = P.obj('delay 100', 1100, 560);
const m1 = P.msg('tab ---amt, vw ---amv', 1240, 560), m2 = P.msg('buf ---amt', 1100, 600), m3 = P.msg('buf ---amv', 1240, 600), tables = box('v8 am_tables.js', 1, 0, 1100, 640);
P.link(td, 0, tb, 0); P.link(tb, 1, m1, 0); P.link(tb, 0, dl, 0); P.link(m1, 0, G.g, 0); P.link(dl, 0, m2, 0); P.link(m2, 0, tables, 0); P.link(dl, 0, m3, 0);

// ---------- controls ----------
const ctl = {}, lp = box('v8 am_launchpad.js', 1, 4, 2300, 400), lay = box('v8 am_layout.js', 1, 0, 2300, 300);
const route = box('route ' + CTL.map(c => key(c[0])).join(' '), 1, CTL.length + 1, 1500, 900);
CTL.forEach((c, i) => {
	const [name, kind, short] = c, o = c[c.length - 1], x = 1500 + (i % 10) * 140, y = 20 + Math.floor(i / 10) * 130, r = R[name][0];
	let id;
	if (kind === 'dial') id = P.dial(name, short, c[3], c[4], c[5], x, y, o);
	else if (kind === 'menu') id = P.menu(name, short, c[3], c[4], x, y, 80, 15);
	else if (kind === 'tab') id = P.tab(name, short, c[3], c[4], x, y, r[2], r[3]);
	else if (kind === 'toggle') id = P.toggle(name, short, c[3], c[4], x, y, r[2], r[3]);
	else if (kind === 'num') {
		id = P.numbox(name, short, c[3], c[4], c[5], x, y, 21, 14);
		const v = P.get(id).saved_attribute_attributes.valueof;
		Object.assign(v, { parameter_type: 1, parameter_unitstyle: 0 }); delete v.parameter_units; P.get(id).fontsize = 9;
	} else if (kind === 'enum') {
		id = P.dial(name, short, 0, c[3].length - 1, c[4], x, y, o);
		Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: c[3] });
	}
	ctl[name] = id; place(id, name);
	P.link(route, i, id, 0);
	if (!o.nosnap) pre(id, 0, 'param ' + key(name), lp, x + 60, y + 60);
	if (o.to) {
		let s = id;
		if (o.look) { s = box('zl lookup ' + o.look.map(v => +v.toFixed(6)).join(' '), 2, 2, x, y + 60); P.link(id, 0, s, 0); }
		if (o.mul) { s = P.obj('* ' + o.mul, x, y + 60); P.link(id, 0, s, 0); }
		const p = P.obj('prepend ' + o.to[1], x, y + 90); P.link(s, 0, p, 0);
		for (const k of o.to[0]) P.link(p, 0, G[k], 0);
	}
});
pre(ctl['Wave Bank'], 0, 'bank', tables, 1100, 610);
// Coarse and Fine in semitones for Grains and Strings
{
	const e = box('expr $f1+$f2*0.01', 2, 1, 1700, 700), t = box('t b f', 1, 2, 1800, 670), p = P.obj('prepend tune', 1700, 730);
	P.link(ctl.Coarse, 0, e, 0); P.link(ctl.Fine, 0, t, 0); P.link(t, 1, e, 1); P.link(t, 0, e, 0); P.link(e, 0, p, 0); P.link(p, 0, G.g, 0); P.link(p, 0, G.s, 0);
	const b = P.obj('xbendin', 1900, 670), f = P.obj('expr ($f1-8192.)/4096.', 1900, 700); P.link(b, 0, f, 0); pre(f, 0, 'bend', G.g, 1900, 730); pre(f, 0, 'bend', G.s, 2000, 730);
}

// ---------- notes ----------
// a list <pitch velocity> becomes one message for one of the 16 slots of a gen~ (see notes.genexpr)
const encoder = (k, x, y) => {
	const tl = box('t b l', 1, 2, x, y), un = P.obj('unpack 0 0', x + 60, y + 30), ct = box('counter 0 1023', 5, 4, x, y + 60), ti = box('t i i', 1, 2, x, y + 90),
		ex = box('expr $i1*16384+$i2*128+$i3', 3, 1, x + 50, y + 120), mo = box('% 16', 2, 1, x, y + 150), sp = box('sprintf q%ld %ld', 2, 1, x, y + 180);
	P.link(tl, 1, un, 0); P.link(un, 1, ex, 2); P.link(un, 0, ex, 1); P.link(tl, 0, ct, 0); P.link(ct, 0, ti, 0);
	P.link(ti, 1, ex, 0); P.link(ex, 0, sp, 1); P.link(ti, 0, mo, 0); P.link(mo, 0, sp, 0); P.link(sp, 0, G[k], 0);
	return tl;
};
const ENC = { g: encoder('g', 20, 470), s: encoder('s', 360, 470), r: encoder('r', 700, 470) };
const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), tg = box('gate', 2, 1, 20, 90), so = box('sel 0', 2, 2, 100, 60), rel = P.msg('0 0', 100, 90);
P.link(mi, 0, mp, 0); P.link(mp, 0, tg, 1); P.link(ctl['This Track'], 0, tg, 0); P.link(ctl['This Track'], 0, so, 0); P.link(so, 0, rel, 0);
const rn = box('route note', 1, 2, 160, 120); P.link(lp, 3, rn, 0);
Object.values(ENC).forEach(t => { P.link(tg, 0, t, 0); P.link(rel, 0, t, 0); P.link(rn, 0, t, 0); });
// the Conductor: part pitch velocity duration (pitch -1 = release)
const sw = box('switch 4 0', 5, 1, 260, 60), rh = box('route hello mod', 1, 3, 260, 90), lt = box('t i b', 1, 2, 200, 20);
P.link(ctl.Link, 0, lt, 0); P.link(lt, 0, sw, 0);
for (let i = 0; i < 4; i++) P.link(box('r cex_conductor' + (i + 1), 0, 1, 260 + i * 130, 20), 0, sw, i + 1);
P.link(sw, 0, rh, 0);
[['g', 'Grains From', FROM], ['s', 'Strings From', FROM], ['r', 'Rhythm From', FROM_R]].forEach(([k, n, list], i) => {
	const x = 260 + i * 340, zl = box('zl lookup ' + list.map(f => f[1]).join(' '), 2, 2, x + 180, 130), tl = box('t l l', 1, 2, x, 130), un = P.obj('unpack 0', x + 60, 160),
		ex = box('expr ($i2>>$i1)&1', 2, 1, x + 60, 190), ga = box('gate', 2, 1, x, 220), sl = box('zl slice 1', 2, 2, x, 250), ro = box('route -1', 2, 2, x, 280), st = P.msg('stop', x, 310),
		up = P.obj('unpack 0 0 0', x + 60, 310), mk = box('makenote 100 100 @repeatmode 1', 3, 2, x, 350), pk = box('pack 0 0', 2, 1, x, 380), tc = box('t b i', 1, 2, x + 180, 100);
	P.link(rh, 2, tl, 0); P.link(tl, 1, un, 0); P.link(un, 0, ex, 0); P.link(ex, 0, ga, 0); P.link(tl, 0, ga, 1); P.link(ga, 0, sl, 0); P.link(sl, 1, ro, 0);
	P.link(ro, 0, st, 0); P.link(st, 0, mk, 0); P.link(ro, 1, up, 0); P.link(up, 2, mk, 2); P.link(up, 1, mk, 1); P.link(up, 0, mk, 0);
	P.link(mk, 1, pk, 1); P.link(mk, 0, pk, 0); P.link(pk, 0, ENC[k], 0);
	// another part or another Link: release what is held
	P.link(ctl[n], 0, tc, 0); P.link(tc, 1, zl, 0); P.link(zl, 0, ex, 1); P.link(tc, 0, st, 0); P.link(lt, 1, st, 0);
});
{
	const um = P.obj('unpack 0. 0. 0.', 1300, 60), z0 = P.msg('0. 0. 0.', 1300, 30), p = P.obj('prepend cev', 1300, 90), q = P.obj('prepend bre', 1400, 90);
	P.link(rh, 1, um, 0); P.link(lt, 1, z0, 0); P.link(z0, 0, um, 0); P.link(um, 0, p, 0); P.link(um, 1, q, 0); P.link(q, 0, G.r, 0);
	for (const k of 'gsr') P.link(p, 0, G[k], 0);
}

// ---------- time: position, state and tempo of Live, every 20 ms in the scheduler ----------
const lb = P.obj('loadbang', 1100, 120), on = P.msg('1', 1100, 150), me = box('metro 20', 2, 1, 1100, 180), tp = box('transport', 2, 9, 1100, 210);
P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, tp, 0);
{
	const e = P.obj('expr $f1/480.', 1180, 240), b = box('expr ($f1*$i2+120.*(1-$i2))/60.', 2, 1, 1100, 300);
	P.link(tp, 7, e, 0); pre(e, 0, 'bt', G.r, 1180, 270); pre(tp, 6, 'play', G.r, 1300, 270);
	P.link(tp, 4, b, 0); P.link(ctl.Sync, 0, b, 1); pre(b, 0, 'bps', G.f, 1100, 330);
}

// ---------- displays ----------
const cloud = P.v8ui('am_cloud.js', 1, 1700, 800, 74, 54), rings = P.v8ui('am_rings.js', 0, 1900, 800, 118, 60); place(cloud, 'cloud'); place(rings, 'rings');
P.link(m3, 0, cloud, 0); P.link(cloud, 0, route, 0);
const q1 = box('metro 50', 2, 1, 1700, 750); P.link(on, 0, q1, 0); P.link(q1, 0, cloud, 0);
['Wave', 'Size', 'Freeze'].forEach((n, i) => pre(ctl[n], 0, n, cloud, 1700 + i * 100, 775));
VN.forEach((v, i) => { pre(ctl[v + ' K'], 0, 'k' + (i + 1), rings, 1900 + i * 80, 750); pre(ctl[v + ' N'], 0, 'n' + (i + 1), rings, 1900 + i * 80, 775); });
pre(ctl['Rhythm Mode'], 0, 'notes', rings, 2240, 775);
{
	const t = box('t b b b b', 1, 4, 700, 740), pk = box('pack 0 0 0 0', 4, 1, 700, 800);
	P.link(q1, 0, t, 0);
	for (let i = 0; i < 4; i++) { const s = box('snapshot~', 2, 1, 700 + i * 80, 770); P.link(G.r, 2 + i, s, 0); P.link(t, 3 - i, s, 0); P.link(s, 0, pk, i); }
	pre(pk, 0, 'steps', rings, 700, 830);
}
Object.entries(FAD).forEach(([k, list], j) => {
	const f = P.v8ui('am_' + k + '.js', 1, 1700 + j * 200, 1000, 176, 142); place(f, k); P.link(f, 0, route, 0);
	list.forEach((n, i) => pre(ctl[n], 0, 'show ' + i, f, 1700 + j * 400 + i * 90, 970));
});

// ---------- buttons, texts, layout, Launchpad ----------
const tools = box('v8 am_tools.js', 1, 3, 2300, 620); P.link(tools, 0, route, 0);
const textbox = (t, x) => P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: t, texton: t, patching_rect: [x, 540, 75, 23] });
const button = (k, t, m, x) => { const b = textbox(t, x), t1 = P.obj('t b', x, 570), q = P.msg(m, x, 595); place(b, k); P.link(b, 0, t1, 0); P.link(t1, 0, q, 0); P.link(q, 0, tools, 0); };
button('scatter', 'Scatter', 'scatter', 2300); button('newrhythm', 'New rhythm', 'rhythm', 2400);
{
	button('driftb', 'Drift', 'driftb', 2500); pre(ctl.Drift, 0, 'Drift', tools, 2600, 570);
	P.link(tools, 2, P.boxes.find(b => b.box.varname === 'driftb').box.id, 0);   // lit when Drift is above 0
	const h = P.msg('hello', 2800, 570), m = box('metro 1000', 2, 1, 2860, 540), t = P.msg('tick', 2860, 570);
	P.link(rh, 0, h, 0); P.link(h, 0, tools, 0); P.link(on, 0, m, 0); P.link(m, 0, t, 0); P.link(t, 0, tools, 0);
	pre(ctl.Link, 0, 'setlink', tools, 2700, 570);
	pre(tools, 1, 'set', label('found', 'Link off', 2300), 2300, 650);
}
const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 2300, 200, 38, 14, 1); place(ui, 'UI');
const pl = P.obj('prepend layout', 2300, 230); P.link(ui, 0, pl, 0); [lay, lp, cloud, rings].forEach(o => P.link(pl, 0, o, 0));
const lo = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 2400, 200, 100, 14);
P.get(lo).saved_attribute_attributes.valueof.parameter_invisible = 1; place(lo, 'Launchpad'); pre(lo, 0, 'enable', lp, 2400, 230);
const li = P.msg('init', 2500, 230), ld = P.obj('delay 600', 2500, 200); P.link(td, 0, ld, 0); P.link(ld, 0, li, 0); P.link(li, 0, lp, 0);
const rd = box('route do', 1, 2, 2300, 440); P.link(lp, 0, rd, 0); P.link(rd, 0, tools, 0); P.link(rd, 1, route, 0); P.link(lp, 2, ui, 0);
const pa = P.add({ maxclass: 'newobj', text: 'pattr am_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [2400, 440, 100, 22], varname: 'am_snaps',
	saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
P.link(lp, 1, pa, 0); pre(pa, 0, 'snaps', lp, 2520, 440);
[['lbl_play', 'Play from', TEAL], ['lbl_gr', 'Grains', PURPLE], ['lbl_st', 'Strings', BLUE], ['lbl_rh', 'Rhythm', AMBER], ['lbl_lev', 'Levels', TEAL], ['lbl_out', 'Delay · Out'],
	['lbl_voi', 'Voices'], ['lbl_body', 'Body', BLUE], ['lbl_l', 'L'], ['lbl_r', 'R'], ...VN.map(v => ['lbl_' + v, v, LIGHT])].forEach(([k, t, c], i) => label(k, t, 20 + i * 90, c));

P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
BANKS.forEach(([n, l], i) => { l.forEach(q => { if (!by(q)) throw new Error('bank: ' + q); }); P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: l }; });
applyTheme(P);
CTL.forEach(c => {
	const b = P.get(ctl[c[0]]);
	if (c[1] === 'toggle' && c[5].color) b.bgoncolor = b.activebgoncolor = c[5].color;
	if (c[1] === 'num') Object.assign(b, { activebgcolor: THEME.field, bgcolor: THEME.field, textcolor: THEME.value, activetextcolor: THEME.value });
});
P.get(ctl['This Track']).bgoncolor = P.get(ctl['This Track']).activebgoncolor = TEAL;

// ---------- checks and output ----------
const ids = new Map(P.boxes.map(b => [b.box.id, b.box]));
for (const { patchline: l } of P.lines) {
	const s = ids.get(l.source[0]), q = ids.get(l.destination[0]);
	if (!s || !q || l.source[1] >= s.numoutlets || l.destination[1] >= q.numinlets) throw new Error('bad line ' + JSON.stringify(l) + ' ' + (s && s.text) + ' > ' + (q && q.text));
}
Object.keys(R).forEach(k => { if (!LAYOUT[k]) throw new Error('not placed: ' + k); });
writeAmxd(C, P);
const T = f => fs.readFileSync(path.join(__dirname, 'templates', f + '.js'), 'utf8').replace(/\r\n/g, '\n'), J = JSON.stringify;
const out = (f, s) => fs.writeFileSync(path.join(DIR, 'am_' + f + '.js'), s, 'utf8');
const rep = (s, m) => { for (const k in m) s = s.split(k).join(m[k]); return s; };
out('tables', T('tables')); out('tools', T('tools'));
out('cloud', rep(T('cloud'), { __SIZE__: J(range('Size')) }));
out('rings', rep(T('rings'), { __K__: J(K0), __N__: J(N0) }));
for (const k in FAD) out(k, rep(T('faders'), { __FILE__: 'am_' + k, __CFG__: J({ names: FAD[k].map(key), labels: FLAB[k], colors: FAD[k].map(n => by(n)[6].color), range: FAD[k].map(range), init: FAD[k].map(n => init(by(n))) }) }));
const start = {}; CTL.forEach(c => { start[key(c[0])] = init(c); });
const rg = {}; ['Wave', 'Size', 'Evolve', 'Mix'].forEach(n => { rg[n] = range(n); });
out('launchpad', rep(T('launchpad'), { __KEYS__: J(KEYS), __INIT__: J(start), __RANGE__: J(rg) }));
out('layout', rep(fs.readFileSync(path.join(DIR, '..', 'cex_instr_Strings', 'other', 'templates', 'layout.js'), 'utf8').replace(/\r\n/g, '\n'), { __P__: 'am', __DEVICE__: C.name })
	.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' + Object.entries(LAYOUT).map(([k, v]) => '\t' + J(k) + ': ' + J(v)).join(',\n') + '\n};\n// </LAYOUT>'));
console.log(C.name + ': scripts written, ' + KEYS.length + ' values in a snapshot');
