// genera_device.js - cex_instr_Terrain. Usage: node genera_device.js
// Writes the device, the scripts (from templates/) and the layout table. The patcher builder and the theme
// are shared with cex_instr_TideOsc/other/genera_device.js, the layout script with cex_instr_Strings.
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox, writeAmxd } = require('../../cex_instr_TideOsc/other/genera_device.js');

const DIR = path.resolve(__dirname, '..');
const C = { name: 'cex_instr_Terrain', dir: 'cex_instr_Terrain', p: 'tr' };
const PURPLE = [0.56, 0.53, 0.91, 1], BLUE = [0.37, 0.69, 0.86, 1], AMBER = THEME.amber, TEAL = [0.18, 0.7, 0.55, 1], GREY = [0.6, 0.6, 0.62, 1];
const GREY_TXT = [0.55, 0.55, 0.55, 1];
const key = n => n.replace(/ /g, '_');
const SURF = ['Waves', 'Ripples', 'Hills', 'Cells', 'Ridges', 'Facets', 'Folds', 'User'];
const DIVS = [['1/16', 0.25], ['1/8', 0.5], ['1/4T', 2 / 3], ['1/4', 1], ['1/2', 2], ['1 bar', 4], ['2 bars', 8], ['4 bars', 16], ['8 bars', 32]];

// controls: name, kind, short name, ..., options; to = parameter of the gen~; mul = factor on the way; view = sent to the displays
const ms = (exp, color) => ({ unit: 2, exp, color, mul: 0.001 });
const CTL = [
	['Surface', 'menu', 'Surface', SURF, 0, { to: 'sfa', view: 1 }],
	['Morph To', 'menu', 'Morph to', SURF, 1, { to: 'sfb', view: 1 }],
	['Morph', 'dial', 'Morph', 0, 1, 0.3, { color: TEAL, to: 'mor', view: 1 }],
	['Detail', 'dial', 'Detail', 0.25, 4, 1, { exp: 2.3, color: TEAL, to: 'det', view: 1 }],
	['Warp', 'dial', 'Warp', 0, 1, 0.2, { color: TEAL, to: 'wrp', view: 1 }],
	['Smooth', 'dial', 'Smooth', 0, 1, 0, { color: TEAL, to: 'smo', view: 1 }],
	['Sides', 'dial', 'Sides', 3, 12, 5, { color: PURPLE, to: 'sid', view: 1 }],
	['Star', 'dial', 'Star', 0, 1, 0.35, { color: PURPLE, to: 'sta', view: 1 }],
	['Radius', 'dial', 'Radius', 0, 1, 0.42, { color: PURPLE, to: 'rad', view: 1 }],
	['X', 'dial', 'X', -2, 2, -0.12, { color: PURPLE, to: 'cx', view: 1 }],
	['Y', 'dial', 'Y', -1, 1, 0.08, { color: PURPLE, to: 'cy', view: 1 }],
	['Petals', 'dial', 'Petals', 0, 1, 0, { color: PURPLE, to: 'pet', view: 1 }],
	['Stretch', 'dial', 'Stretch', -2, 2, 0, { color: PURPLE, to: 'stc', view: 1 }],
	['Rotate', 'dial', 'Rotate', -2, 2, 0.1, { color: PURPLE, units: '%.2f Hz', to: 'rot' }],
	['Shear', 'dial', 'Shear', -1, 1, 0, { color: PURPLE, to: 'shr', view: 1 }],
	['Width', 'dial', 'Width', 0, 1, 0.4, { color: PURPLE, to: 'wid' }],
	['Motion', 'tab', 'Motion', ['Circle', 'Wander', 'Steps'], 1, { to: 'mmd' }],
	['Sync', 'toggle', 'Sync', 'Sync', 0, { to: 'syn' }],
	['Rate', 'dial', 'Rate', 0.01, 20, 0.08, { unit: 3, exp: 4, color: AMBER, to: 'rat', bank: 0 }],
	['Div', 'enum', 'Rate', DIVS.map(s => s[0]), 5, { color: AMBER, look: DIVS.map(s => s[1]), to: 'dvb', bank: 1 }],
	['M XY', 'dial', 'X Y', 0, 1, 0.3, { color: AMBER, to: 'mxy' }],
	['M Radius', 'dial', 'Radius', -1, 1, 0, { color: AMBER, to: 'mra' }],
	['M Morph', 'dial', 'Morph', -1, 1, 0.2, { color: AMBER, to: 'mmo' }],
	['E Attack', 'dial', 'Attack', 1, 5000, 20, { ...ms(3, AMBER), to: 'eat' }],
	['E Decay', 'dial', 'Decay', 10, 20000, 1200, { ...ms(3, AMBER), to: 'edc' }],
	['E Radius', 'dial', 'Radius', -1, 1, 0.35, { color: AMBER, to: 'era' }],
	['E Morph', 'dial', 'Morph', -1, 1, 0, { color: AMBER, to: 'emo' }],
	['Filter', 'tab', 'Filter', ['LP', 'BP', 'HP'], 0, { to: 'fty' }],
	['Cutoff', 'dial', 'Cutoff', 20, 20000, 4000, { unit: 3, exp: 4, color: BLUE, to: 'cut' }],
	['Reso', 'dial', 'Reso', 0, 1, 0.2, { color: BLUE, to: 'res' }],
	['F Env', 'dial', 'Env', -1, 1, 0.25, { color: BLUE, to: 'fen' }],
	['Key', 'dial', 'Key', 0, 1, 0.5, { color: BLUE, to: 'fky' }],
	['Attack', 'dial', 'Attack', 1, 10000, 8, { ...ms(4, BLUE), to: 'att' }],
	['Decay', 'dial', 'Decay', 5, 20000, 600, { ...ms(3, BLUE), to: 'dca' }],
	['Sustain', 'dial', 'Sustain', 0, 1, 0.6, { color: BLUE, to: 'sus' }],
	['Release', 'dial', 'Release', 5, 20000, 900, { ...ms(3, BLUE), to: 'rel' }],
	['Voices', 'menu', 'Voices', ['1', '2', '3', '4', '6', '8'], 5, { look: [1, 2, 3, 4, 6, 8], to: 'nv' }],
	['Coarse', 'dial', 'Coarse', -24, 24, 0, { int: 1, unit: 7, color: TEAL }],
	['Fine', 'dial', 'Fine', -100, 100, 0, { int: 1, unit: 0, color: TEAL }],
	['Glide', 'dial', 'Glide', 0, 4000, 0, { ...ms(3, GREY), to: 'gli' }],
	['Freeze', 'toggle', 'Freeze', 'Freeze', 0, { to: 'frz' }],
	// not in the snapshots
	['Level', 'dial', 'Level', -60, 6, -6, { unit: 4, color: GREY, to: 'lev', nosnap: 1 }]
];
const KEYS = CTL.filter(c => !c[c.length - 1].nosnap).map(c => key(c[0]));
const by = n => CTL.find(c => c[0] === n);
const range = n => { const c = by(n); return [c[3], c[4], c[6].exp || 1]; };
const init = c => (c[1] === 'dial' ? c[5] : c[4]);
const BANKS = [
	['Terrain', ['Surface', 'Morph To', 'Morph', 'Detail', 'Warp', 'Smooth', 'X', 'Y']],
	['Orbit', ['Sides', 'Star', 'Radius', 'Petals', 'Stretch', 'Shear', 'Rotate', 'Width']],
	['Motion', ['Motion', 'Rate', 'Sync', 'Div', 'M XY', 'M Radius', 'M Morph', 'Freeze']],
	['Envelope', ['E Attack', 'E Decay', 'E Radius', 'E Morph', 'Attack', 'Decay', 'Sustain', 'Release']],
	['Filter · Out', ['Filter', 'Cutoff', 'Reso', 'F Env', 'Key', 'Voices', 'Glide', 'Level']]
];
const FAD = { orbs: ['Sides', 'Star', 'Radius', 'Petals', 'Rotate'], plays: ['Morph', 'M XY', 'Cutoff'] };
const FLAB = { orbs: ['Sides', 'Star', 'Radius', 'Petals', 'Rotate'], plays: ['Morph', 'Motion', 'Cutoff'] };

const W = 930, d = (x, y) => [x, y, 44, 48];
const row = (names, x, y, st = 44) => names.map((n, i) => [n, [d(x + i * st, y), null]]);
// varname -> [layout A, layout B]
const R = {
	panBG: [[0, 0, W, 169], [0, 0, W, 169]],
	panA1: [[2, 2, 208, 165], null], panA2: [[212, 2, 232, 165], null], panA3: [[446, 2, 190, 165], null], panA4: [[638, 2, 184, 165], null],
	panB1: [null, [2, 2, 330, 165]], panB2: [null, [334, 2, 112, 165]], panB3: [null, [448, 2, 232, 165]], panB4: [null, [682, 2, 140, 165]],
	panC: [[824, 2, 104, 165], [824, 2, 104, 165]],
	lbl_ter: [[6, 4, 60, 16], [6, 4, 60, 16]], lbl_sur: [null, [338, 4, 50, 16]], lbl_orb: [[216, 4, 60, 16], [452, 4, 60, 16]], lbl_mot: [[450, 4, 60, 16], null],
	lbl_env: [[450, 89, 60, 16], null], lbl_fil: [[642, 4, 80, 16], null], lbl_play: [null, [686, 4, 60, 16]], lbl_out: [[828, 4, 40, 16], [828, 4, 40, 16]],
	lbl_to: [null, [338, 116, 60, 16]], lbl_voi: [[828, 20, 44, 16], null],
	Surface: [[8, 21, 96, 15], null], 'Morph To': [[108, 21, 96, 15], [340, 133, 100, 15]], drop: [[144, 4, 60, 14], [388, 4, 54, 14]],
	map: [[8, 40, 112, 122], [8, 21, 318, 141]], orbit: [[8, 40, 112, 122], [8, 21, 318, 141]], pick: [null, [340, 22, 101, 92]],
	...Object.fromEntries([...row(['Morph', 'Detail'], 120, 42, 43), ...row(['Warp', 'Smooth'], 120, 104, 43), ...row(['Sides', 'Star', 'Radius', 'X', 'Y'], 218, 60), ...row(['Petals', 'Stretch', 'Rotate', 'Shear', 'Width'], 218, 113),
		...row(['Rate', 'M XY', 'M Radius', 'M Morph'], 452, 42), ...row(['E Attack', 'E Decay', 'E Radius', 'E Morph'], 452, 104), ...row(['Cutoff', 'Reso', 'F Env', 'Key'], 642, 42), ...row(['Attack', 'Decay', 'Sustain', 'Release'], 642, 104),
		...row(['Coarse', 'Fine'], 830, 58, 46), ...row(['Glide', 'Level'], 830, 112, 46)]),
	wave: [[218, 21, 220, 36], null],
	Motion: [[452, 21, 179, 15], null], Sync: [[584, 4, 47, 14], null], Filter: [[726, 4, 92, 14], null], Voices: [[872, 21, 50, 15], null],
	orbs: [null, [454, 21, 220, 143]], plays: [null, [688, 21, 128, 143]],
	Freeze: [null, [830, 22, 92, 30]], scatter: [null, [830, 56, 92, 30]],
	Eco: [[830, 40, 34, 14], [830, 141, 34, 21]], Launchpad: [[867, 40, 55, 14], [867, 141, 55, 21]], UI: [[884, 4, 38, 14], [884, 4, 38, 14]]
};
R.Div = [R.Rate[0], d(830, 90)]; R.Rate[1] = d(830, 90); R.Level[1] = d(878, 90);

const LAYOUT = {};
const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: W });
const box = (text, ni, no, x, y, types) => P.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no, outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] });
const place = (id, k, bank = -1) => {
	const [a, b] = R[k], o = P.get(id);
	o.varname = k; o.presentation = 1; o.presentation_rect = a || b;
	if (!a || bank > 0) o.hidden = 1;
	LAYOUT[k] = [a, b, bank];
	return id;
};
const pre = (src, so, text, dst, x, y, di = 0) => { const o = P.obj('prepend ' + text, x, y); P.link(src, so, o, 0); P.link(o, 0, dst, di); return o; };

Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
	const p = P.panel(20 + i * 70, 980);
	if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
	place(p, k);
});

// ---------- engine and surfaces ----------
const rd = f => fs.readFileSync(path.join(__dirname, f + '.genexpr'), 'utf8').replace(/\r\n/g, '\n');
const G = genBox(P, rd('terrain').replace('// <NOTES>', () => rd('notes')).replace('// <RUN>', () => rd('notes_run')), 1, 7, 20, 700);
const po = box('plugout~ 1 2', 2, 2, 20, 850, ['signal', 'signal']); P.link(G, 0, po, 0); P.link(G, 1, po, 1);
// buffers: names with --- are private to this device
box('buffer~ ---trter 100 1', 1, 2, 1100, 760, ['float', 'bang']);
const ub = box('buffer~ ---truser 100 1', 1, 2, 1280, 760, ['float', 'bang']), tj = box('v8 tr_tables.js', 1, 1, 1100, 640);
const td = P.obj('live.thisdevice', 1100, 500), tb = box('t b b', 1, 2, 1100, 530), dl = P.obj('delay 100', 1100, 560), bm = P.msg('buf ---trter ---truser', 1240, 560), im = P.msg('init', 1100, 600);
P.link(td, 0, tb, 0); P.link(tb, 1, bm, 0); P.link(bm, 0, tj, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, im, 0); P.link(im, 0, tj, 0);
const ul = P.msg('userloaded', 1280, 790); P.link(ub, 1, ul, 0); P.link(ul, 0, tj, 0);
const rt = box('route rebind surface picked readuser', 1, 5, 1100, 670), gb = P.msg('ter ---trter', 1000, 700), vb = P.msg('buf ---trter', 1700, 700);
P.link(tj, 0, rt, 0); P.link(rt, 0, gb, 0); P.link(gb, 0, G, 0); P.link(rt, 0, vb, 0);
const rp = P.obj('prepend replace', 1400, 700); P.link(rt, 3, rp, 0); P.link(rp, 0, ub, 0);

// ---------- displays: the map, the orbit above it, the sound ----------
const map = P.v8ui('tr_map.js', 1, 1700, 800, 112, 122), orbit = P.v8ui('tr_orbit.js', 1, 1850, 800, 112, 122), wave = P.v8ui('tr_wave.js', 1, 2000, 800, 220, 36), pick = P.v8ui('tr_pick.js', 1, 2250, 800, 101, 92);
place(orbit, 'orbit'); place(map, 'map'); place(wave, 'wave'); place(pick, 'pick');
const views = [map, orbit, wave];
// the orbit stays above the map: the first in the list of the boxes is in front
{ const i = P.boxes.findIndex(b => b.box.id === orbit), j = P.boxes.findIndex(b => b.box.id === map); if (i > j) { const o = P.boxes.splice(i, 1)[0]; P.boxes.splice(j, 0, o); } }
views.forEach(v => P.link(vb, 0, v, 0));
pre(rt, 1, 'surface', map, 1500, 700); pre(rt, 1, 'surface', wave, 1600, 700);

// ---------- controls ----------
const ctl = {}, lp = box('v8 tr_launchpad.js', 1, 4, 2300, 400), lay = box('v8 tr_layout.js', 1, 0, 2300, 300);
const route = box('route ' + CTL.map(c => key(c[0])).join(' '), 1, CTL.length + 1, 1500, 900);
CTL.forEach((c, i) => {
	const [name, kind, short] = c, o = c[c.length - 1], x = 1500 + (i % 10) * 140, y = 20 + Math.floor(i / 10) * 130, r = R[name][0] || R[name][1];
	let id;
	if (kind === 'dial') {
		id = P.dial(name, short, c[3], c[4], c[5], x, y, o);
		if (o.units) Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_unitstyle: 9 });
	} else if (kind === 'menu') id = P.menu(name, short, c[3], c[4], x, y, 80, 15);
	else if (kind === 'tab') id = P.tab(name, short, c[3], c[4], x, y, r[2], r[3]);
	else if (kind === 'toggle') id = P.toggle(name, short, c[3], c[4], x, y, r[2], r[3]);
	else if (kind === 'enum') {
		id = P.dial(name, short, 0, c[3].length - 1, c[4], x, y, o);
		Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: c[3] });
	}
	ctl[name] = id; place(id, name, o.bank === undefined ? -1 : o.bank);
	P.link(route, i, id, 0);
	if (!o.nosnap) pre(id, 0, 'param ' + key(name), lp, x + 60, y + 60);
	if (o.view) { const p = pre(id, 0, key(name), map, x + 60, y + 90); P.link(p, 0, orbit, 0); P.link(p, 0, wave, 0); }
	if (o.to) {
		let s = id;
		if (o.look) { s = box('zl lookup ' + o.look.map(v => +v.toFixed(6)).join(' '), 2, 2, x, y + 60); P.link(id, 0, s, 0); }
		if (o.mul) { s = P.obj('* ' + o.mul, x, y + 60); P.link(id, 0, s, 0); }
		const p = P.obj('prepend ' + o.to, x, y + 90); P.link(s, 0, p, 0); P.link(p, 0, G, 0);
	}
});
P.link(orbit, 0, route, 0); P.link(pick, 0, route, 0); pre(ctl.Surface, 0, 'Surface', pick, 2250, 760);
pre(ctl.Surface, 0, 'use 0', tj, 1240, 610); pre(ctl['Morph To'], 0, 'use 1', tj, 1340, 610);
{ const m = P.msg('7', 1300, 670); P.link(rt, 2, m, 0); P.link(m, 0, ctl.Surface, 0); }
pre(ctl.Sync, 0, 'bank', lay, 2400, 270);
{
	const e = box('expr $f1+$f2*0.01', 2, 1, 900, 600), t = box('t b f', 1, 2, 960, 570);
	P.link(ctl.Coarse, 0, e, 0); P.link(ctl.Fine, 0, t, 0); P.link(t, 1, e, 1); P.link(t, 0, e, 0); pre(e, 0, 'tune', G, 900, 630);
	const b = P.obj('xbendin', 760, 570), f = P.obj('expr ($f1-8192.)/4096.', 760, 600); P.link(b, 0, f, 0); pre(f, 0, 'bend', G, 760, 630);
}
// drop a WAV: live.drop must be a parameter (type 4, file) to receive it; the path is saved with the set
{
	const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop WAV', fontsize: 8.5, textcolor: [0.8, 0.8, 0.8, 1], bordercolor: [0.45, 0.45, 0.46, 1], decodemode: 0, patching_rect: [1400, 560, 70, 42], varname: 'drop',
		saved_attribute_attributes: { valueof: { parameter_longname: 'User file', parameter_shortname: 'File', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
	place(dr, 'drop'); pre(dr, 0, 'load', tj, 1400, 610);
}

// ---------- notes: <pitch velocity> becomes one message for one of the 16 slots of the gen~ (see notes.genexpr) ----------
{
	const tl = box('t b l', 1, 2, 20, 470), un = P.obj('unpack 0 0', 80, 500), ct = box('counter 0 1023', 5, 4, 20, 530), ti = box('t i i', 1, 2, 20, 560),
		ex = box('expr $i1*16384+$i2*128+$i3', 3, 1, 70, 590), mo = box('% 16', 2, 1, 20, 620), sp = box('sprintf q%ld %ld', 2, 1, 20, 650);
	P.link(tl, 1, un, 0); P.link(un, 1, ex, 2); P.link(un, 0, ex, 1); P.link(tl, 0, ct, 0); P.link(ct, 0, ti, 0);
	P.link(ti, 1, ex, 0); P.link(ex, 0, sp, 1); P.link(ti, 0, mo, 0); P.link(mo, 0, sp, 0); P.link(sp, 0, G, 0);
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), rn = box('route note', 1, 2, 160, 120);
	P.link(mi, 0, mp, 0); P.link(mp, 0, tl, 0); P.link(lp, 3, rn, 0); P.link(rn, 0, tl, 0);
}

// ---------- time: position, state and tempo of Live, every 20 ms in the scheduler ----------
const lb = P.obj('loadbang', 1100, 120), on = P.msg('1', 1100, 150), me = box('metro 20', 2, 1, 1100, 180), tp = box('transport', 2, 9, 1100, 210);
P.link(lb, 0, on, 0); P.link(on, 0, me, 0); P.link(me, 0, tp, 0);
{ const e = P.obj('expr $f1/480.', 1180, 240), b = P.obj('expr $f1/60.', 1100, 300); P.link(tp, 7, e, 0); pre(e, 0, 'bt', G, 1180, 270); pre(tp, 6, 'play', G, 1300, 270); P.link(tp, 4, b, 0); pre(b, 0, 'bps', G, 1100, 330); }
{
	const q = box('metro 50', 2, 1, 300, 740), t = box('t b b b b b', 1, 5, 300, 770), pk = box('pack 0. 0. 0. 0. 0.', 5, 1, 300, 860), p = P.obj('prepend live', 300, 890);
	P.link(on, 0, q, 0); P.link(q, 0, t, 0);
	for (let i = 0; i < 5; i++) { const s = box('snapshot~', 2, 1, 300 + i * 80, 830); P.link(G, 2 + i, s, 0); P.link(t, 4 - i, s, 0); P.link(s, 0, pk, i); }
	P.link(pk, 0, p, 0); P.link(p, 0, orbit, 0); P.link(p, 0, wave, 0);
}
Object.entries(FAD).forEach(([k, list], j) => {
	const f = P.v8ui('tr_' + k + '.js', 1, 1700 + j * 250, 1000, 220, 143); place(f, k); P.link(f, 0, route, 0);
	list.forEach((n, i) => pre(ctl[n], 0, 'show ' + i, f, 1700 + j * 450 + i * 90, 970));
});

// ---------- buttons, texts, layout, Launchpad ----------
const tools = box('v8 tr_tools.js', 1, 1, 2300, 620); P.link(tools, 0, route, 0);
{ const b = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: 'Scatter', texton: 'Scatter', patching_rect: [2300, 540, 75, 23] }), t = P.obj('t b', 2300, 570), q = P.msg('scatter', 2300, 595); place(b, 'scatter'); P.link(b, 0, t, 0); P.link(t, 0, q, 0); P.link(q, 0, tools, 0); }
const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 2300, 200, 38, 14, 1); place(ui, 'UI');
const pl = P.obj('prepend layout', 2300, 230); P.link(ui, 0, pl, 0); [lay, lp].forEach(o => P.link(pl, 0, o, 0));
const lo = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 2400, 200, 100, 14);
P.get(lo).saved_attribute_attributes.valueof.parameter_invisible = 1; place(lo, 'Launchpad'); pre(lo, 0, 'enable', lp, 2400, 230);
const li = P.msg('init', 2500, 230), ld = P.obj('delay 600', 2500, 200); P.link(td, 0, ld, 0); P.link(ld, 0, li, 0); P.link(li, 0, lp, 0);
const rdo = box('route do', 1, 2, 2300, 440); P.link(lp, 0, rdo, 0); P.link(rdo, 0, tools, 0); P.link(rdo, 1, route, 0); P.link(lp, 2, ui, 0);
const pa = P.add({ maxclass: 'newobj', text: 'pattr tr_snaps', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [2400, 440, 100, 22], varname: 'tr_snaps',
	saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
P.link(lp, 1, pa, 0); pre(pa, 0, 'snaps', lp, 2520, 440);
[['lbl_ter', 'Terrain', TEAL], ['lbl_sur', 'Surface', TEAL], ['lbl_orb', 'Orbit', PURPLE], ['lbl_mot', 'Motion', AMBER], ['lbl_env', 'Envelope', AMBER], ['lbl_fil', 'Filter · Amp', BLUE], ['lbl_play', 'Play', AMBER], ['lbl_out', 'Out', GREY_TXT],
	['lbl_to', 'Morph to', GREY_TXT], ['lbl_voi', 'Voices', GREY_TXT]].forEach(([k, t, c], i) => place(P.comment(t, 20 + i * 90, 940, 120, { textcolor: c }), k));

// Eco: less CPU (no oversampling). Added last, so the ids of the other objects stay as in v1; it is not in the snapshots
{
	const e = P.toggle('Eco', 'Eco', 'Eco', 0, 2600, 200, 34, 14); place(e, 'Eco'); pre(e, 0, 'eco', G, 2600, 230);
}

P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
BANKS.forEach(([n, l], i) => { l.forEach(q => { if (!by(q)) throw new Error('bank: ' + q); }); P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: l }; });
applyTheme(P);

// ---------- checks and output ----------
const ids = new Map(P.boxes.map(b => [b.box.id, b.box]));
for (const { patchline: l } of P.lines) {
	const s = ids.get(l.source[0]), q = ids.get(l.destination[0]);
	if (!s || !q || l.source[1] >= s.numoutlets || l.destination[1] >= q.numinlets) throw new Error('bad line ' + JSON.stringify(l) + ' ' + (s && s.text) + ' > ' + (q && q.text));
}
Object.keys(R).forEach(k => { if (!LAYOUT[k]) throw new Error('not placed: ' + k); });
writeAmxd(C, P);
const T = f => fs.readFileSync(path.join(__dirname, 'templates', f + '.js'), 'utf8').replace(/\r\n/g, '\n'), J = JSON.stringify;
const out = (f, s) => fs.writeFileSync(path.join(DIR, 'tr_' + f + '.js'), s, 'utf8');
const rep = (s, m) => { for (const k in m) s = s.split(k).join(m[k]); return s; };
out('tables', T('tables')); out('tools', T('tools')); out('pick', rep(T('pick'), { __NAMES__: J(SURF) }));
const start = {}; CTL.forEach(c => { start[key(c[0])] = init(c); });
const vw = {}; CTL.filter(c => c[c.length - 1].view).forEach(c => { vw[key(c[0])] = init(c); });
['map', 'orbit', 'wave'].forEach(k => out(k, rep(T('view'), { __KIND__: k, __INIT__: J(vw) })));
for (const k in FAD) out(k, rep(T('faders'), { __FILE__: 'tr_' + k, __CFG__: J({ names: FAD[k].map(key), labels: FLAB[k], colors: FAD[k].map(n => by(n)[6].color), range: FAD[k].map(range), init: FAD[k].map(n => init(by(n))) }) }));
const rg = {}; ['Morph', 'Radius', 'X', 'Y'].forEach(n => { rg[n] = range(n); });
out('launchpad', rep(T('launchpad'), { __KEYS__: J(KEYS), __INIT__: J(start), __RANGE__: J(rg) }));
// layout: the third value of a control is the state of Sync that shows it (Rate or Div)
const LT = rep(fs.readFileSync(path.join(DIR, '..', 'cex_instr_Strings', 'other', 'templates', 'layout.js'), 'utf8').replace(/\r\n/g, '\n'), { __P__: 'tr', __DEVICE__: C.name });
if (!LT.includes('function layout(v)') || !LT.includes('curBank')) throw new Error('layout template changed');
out('layout', LT.replace('function layout(v)', 'function bank(v) { curBank = v ? 1 : 0; apply(); }     // Sync: Rate in Hz or note values\nfunction layout(v)')
	.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' + Object.entries(LAYOUT).map(([k, v]) => '\t' + J(k) + ': ' + J(v)).join(',\n') + '\n};\n// </LAYOUT>'));
console.log(C.name + ': scripts written, ' + KEYS.length + ' values in a snapshot');
