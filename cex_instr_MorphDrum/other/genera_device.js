// genera_device.js - cex_instr_MorphDrum. Usage: node genera_device.js
// Writes the device, the scripts (from templates/) and the layout table. The patcher builder and the theme
// are shared with cex_instr_TideOsc/other/genera_device.js.
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox, writeAmxd } = require('../../cex_instr_TideOsc/other/genera_device.js');

const DIR = path.resolve(__dirname, '..'), W = 918;
const C = { name: 'cex_instr_MorphDrum', dir: 'cex_instr_MorphDrum', p: 'md' };
const TEAL = [0.18, 0.7, 0.55, 1], TEALT = [0.36, 0.79, 0.65, 1], PURPLE = [0.69, 0.66, 0.93, 1], AMBER = [0.94, 0.66, 0.12, 1], GREY = [0.6, 0.6, 0.62, 1], PINK = [0.9, 0.54, 0.66, 1];
const NAMES = ['Kick', 'Snare', 'Tom', 'Metal', 'Noise', 'Click', 'Zap', 'Bass'];
const src = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');

// sound of a voice: name, min, max, options, [gen~] parameter, factor to its unit, first value of the eight voices
const SND = [
	['Pitch', 12, 108, { unit: 8, int: true }, 'pit', 1, [33, 54, 45, 76, 88, 98, 60, 29]],
	['Sweep', -48, 48, { unit: 7 }, 'swp', 1, [30, 7, 12, 0, -12, 24, 36, 0]],
	['Time', 1, 500, { unit: 2, exp: 3 }, 'tim', 1, [28, 18, 45, 20, 60, 6, 70, 10]],
	['Decay', 5, 5000, { unit: 2, exp: 3 }, 'dec', 1, [260, 170, 240, 200, 110, 28, 190, 900]],
	['FM', 0, 100, { unit: 5 }, 'fm', 0.01, [10, 25, 20, 30, 40, 20, 45, 12]],
	['Ratio', 0.25, 8, { unit: 1, exp: 2 }, 'rto', 1, [1.41, 1.73, 1.5, 1.31, 1.7, 2.1, 0.51, 1]],
	['Noise', 0, 100, { unit: 5 }, 'nzz', 0.01, [3, 60, 8, 5, 0, 30, 0, 0]],
	['Cutoff', 60, 20000, { unit: 3, exp: 4 }, 'cut', 1, [7000, 9500, 6000, 14000, 13000, 16000, 8000, 900]],
	['Gate', 5, 2000, { unit: 2, exp: 3 }, 'gat', 1, [2000, 140, 2000, 90, 60, 2000, 120, 420]],
	['Drive', 0, 100, { unit: 5 }, 'drv', 0.01, [35, 25, 20, 10, 20, 0, 30, 40]],
	['Pan', -50, 50, { unit: 6, int: true }, 'pan', 0.02, [0, 0, -15, 20, -25, 30, 10, 0]],
	['Level', -70, 6, { unit: 4 }, 'lev', 1, [-4, -7, -8, -13, -9, -12, -13, -8]]
];
// controls of the whole device: name, min, max, first value, options (they go to ctl() in md_engine.js)
const EVO = [
	['Morph', 0, 100, 0, { unit: 5, color: TEAL }], ['Bars', 0, 6, 4, { color: TEAL, items: ['1', '2', '4', '8', '16', '32', '64'] }], ['Mutate', 0, 100, 15, { unit: 5, color: PINK }],
	['Slack', 0, 100, 0, { unit: 5, color: TEAL }], ['Gate', 0, 100, 100, { unit: 5 }], ['Room', 0, 100, 30, { unit: 5 }], ['Width', 0, 100, 30, { unit: 5 }],
	['Groups', 0, 9, 0, { color: AMBER, items: ['Off', '3+2+2', '2+2+3', '3+2', '2+3', '3+3+2', '3+2+3', '4+3', '4+4+3', '3+3+3+2'] }]          // v2: additive meter
];
const LANES = ['Vel', 'Pitch', 'Decay', 'FM', 'Noise', 'Cut', 'Gate', 'Rat', 'Prob'];
const d = (x, y) => [x, y, 42, 48];
// varname -> [layout A, layout B]
const R = {
	panA1: [[3, 3, 522, 163], null], panA2: [[528, 3, 184, 163], null], panA3: [[715, 3, 138, 163], null],
	panB1: [null, [3, 3, 574, 163]], panB2: [null, [580, 3, 148, 163]], panB3: [null, [731, 3, 122, 163]], panCtl: [[856, 3, 59, 163], [856, 3, 59, 163]],
	panBG: [[0, 0, W, 169], [0, 0, W, 169]],
	Edit: [[65, 5, 90, 14], null], Steps: [[158, 5, 50, 14], null], Rate: [[211, 5, 44, 14], null],
	'Copy A>B': [[261, 5, 52, 14], null], Rand: [[316, 5, 34, 14], null], Clear: [[353, 5, 34, 14], null], Rotate: [[390, 5, 38, 14], null], info: [[430, 5, 92, 14], null],
	grid: [[6, 21, 516, 88], null], Lane: [[65, 110, 457, 13], null], lane: [[6, 124, 516, 40], null],
	title: [[531, 4, 110, 16], null], lbl_evo: [[718, 4, 80, 16], null],
	UI: [[859, 6, 53, 15], [859, 6, 53, 15]], Motion: [[859, 23, 53, 45], null], 'Motion B': [null, [6, 144, 132, 19]], Ping: [[859, 70, 53, 14], [141, 144, 44, 19]],
	'New seed': [[859, 86, 53, 14], [859, 23, 53, 15]], Seed: [[859, 102, 53, 14], null], burst1: [[859, 118, 53, 14], null],
	'To Clip': [[859, 134, 53, 14], null], Launchpad: [[859, 150, 53, 14], [859, 148, 53, 15]],
	morph: [null, [6, 6, 568, 28]], gridB: [null, [6, 37, 568, 104]], bars: [null, [188, 144, 48, 19]], When: [null, [239, 144, 48, 19]], legend: [null, [294, 144, 280, 19]],
	faders: [null, [582, 5, 144, 159]],
	lbl_bur: [null, [734, 4, 100, 16]], burst: [null, [734, 20, 116, 48]], Burst: [null, [735, 70, 70, 14]], Accel: [null, [808, 70, 41, 14]],
	lbl_sna: [null, [734, 86, 80, 16]], snaps: [null, [734, 102, 116, 62]],
	'Mute all': [null, [859, 40, 53, 15]], Save: [null, [859, 57, 53, 15]], Out: [d(808, 117), d(864, 86)]
};
SND.forEach((q, i) => { R['V ' + q[0]] = [d(532 + (i % 4) * 45, 20 + (i >> 2) * 48.5 | 0), null]; });
EVO.forEach((q, i) => { R[q[0]] = [d([718, 763, 808, 718, 763, 808, 718, 763][i], [20, 20, 20, 68, 68, 68, 117, 117][i]), null]; });

const box = (P, text, ni, no, x, y, types, extra = {}) => P.add(Object.assign({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no,
	outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] }, extra));

function device() {
	const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: W });
	const LAYOUT = {}, ctl = {};
	const place = (id, k) => {
		const [a, b] = R[k], o = P.get(id);
		o.varname = k; o.presentation = 1; o.presentation_rect = a || b;
		if (!a) o.hidden = 1;
		LAYOUT[k] = [a, b]; ctl[k] = id;
		return id;
	};
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 940);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(p, k);
	});
	const eng = box(P, 'v8 md_engine.js', 1, 7, 500, 400, null, { varname: 'engine' });
	const lay = box(P, 'v8 md_layout.js', 1, 0, 1500, 500), lp = box(P, 'v8 md_launchpad.js', 1, 2, 1300, 400);
	const to = (s, so, text, dst, x, y) => { const o = P.obj(text, x, y); P.link(s, so, o, 0); P.link(o, 0, dst, 0); return o; };
	const vis = (id, v) => { P.get(id).saved_attribute_attributes.valueof.parameter_invisible = v; return id; };

	// ---------- buffers and start ----------
	['---mdd', '---mdp', '---mds'].forEach((n, i) => box(P, 'buffer~ ' + n + ' 10 1', 1, 2, 20 + i * 140, 620, ['float', 'bang']));
	const td = P.obj('live.thisdevice', 500, 20), tb = P.obj('t b b', 500, 50), dl = P.obj('delay 250', 500, 80), ini = P.msg('init', 500, 110), mb = P.msg('bufs ---mdd ---mdp ---mds', 600, 80);
	P.link(td, 0, tb, 0); P.link(tb, 1, mb, 0); P.link(mb, 0, eng, 0); P.link(mb, 0, lp, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, ini, 0); P.link(ini, 0, eng, 0);
	const di = P.obj('delay 600', 1300, 80), li = P.msg('init', 1300, 110); P.link(td, 0, di, 0); P.link(di, 0, li, 0); P.link(li, 0, lp, 0);

	// ---------- sequencer: phase of the beat, position from the host ----------
	const seq = genBox(P, src('sequencer.genexpr'), 1, 10, 20, 400);
	const ph = box(P, 'phasor~ 4n @lock 1', 2, 1, 20, 360, ['signal']); P.link(ph, 0, seq, 0); P.link(eng, 2, seq, 0);
	const ps = box(P, 'plugsync~', 1, 9, 20, 200, ['int', 'int', 'int', 'float', 'list', 'float', 'float', 'int', 'int']);
	const pbt = box(P, 'prepend bt', 1, 1, 120, 330, [''], { varname: 'hostbt' }), ppl = box(P, 'prepend play', 1, 1, 20, 330, [''], { varname: 'hostplay' }), chp = box(P, 'change', 1, 3, 20, 300, ['', 'int', 'int']);
	P.link(ps, 6, pbt, 0); P.link(pbt, 0, seq, 0); P.link(ps, 0, chp, 0); P.link(chp, 0, ppl, 0); P.link(ppl, 0, seq, 0);
	const zc = box(P, 'zl change', 2, 2, 220, 230); to(zc, 0, 'prepend timesig', eng, 220, 260); P.link(ps, 4, zc, 0);

	// ---------- voices, room, output ----------
	const rb = P.obj('route rebind', 620, 500), rv = P.obj('route 0 1 2 3 4 5 6 7', 20, 440);
	P.link(eng, 4, rb, 0); P.link(eng, 1, rv, 0);
	['dat ---mdd', 'par ---mdp', 'st ---mds'].forEach((m, i) => { const q = P.msg(m, 620 + i * 80, 530); P.link(rb, 0, q, 0); P.link(q, 0, seq, 0); });
	const room = genBox(P, src('space.genexpr'), 2, 2, 20, 800), po = box(P, 'plugout~ 1 2', 2, 2, 20, 860, ['signal', 'signal']);
	P.link(room, 0, po, 0); P.link(room, 1, po, 1); P.link(eng, 3, room, 0);
	const vcode = src('voice.genexpr');
	for (let t = 0; t < 8; t++) {
		const x = 20 + t * 150, g = genBox(P, vcode, 1, 2, x, 720);
		P.get(g).patching_rect[2] = 120;
		P.link(seq, t, g, 0); P.link(rv, t, g, 0); P.link(g, 0, room, 0); P.link(g, 1, room, 1);
		['st ---mds', 'trk ' + t, 'typ ' + t].forEach((m, i) => { const q = P.msg(m, x + i * 50, 690); P.link(rb, 0, q, 0); P.link(q, 0, g, 0); });
	}

	// ---------- dials ----------
	const items = (id, l) => Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: l });
	const shows = SND.map(q => q[0]).concat('Morph', 'title'), ru = box(P, 'route ' + shows.join(' '), 1, shows.length + 1, 700, 560);
	P.link(eng, 0, ru, 0);
	const show = (n, id, x, y) => { const s = P.obj('prepend set', x, y); P.link(ru, shows.indexOf(n), s, 0); P.link(s, 0, id, 0); };
	SND.forEach(([n, min, max, o, , , first], i) => {          // the selected voice: they follow it, the parameters to automate are below
		const x = 700 + (i % 8) * 110, y = 160 + (i >> 3) * 110, id = place(vis(P.dial('V ' + n, n, min, max, first[0], x, y, Object.assign({ color: PURPLE }, o)), 2), 'V ' + n);
		to(id, 0, 'prepend dial ' + n, eng, x, y + 56); show(n, id, x, y + 80);
	});
	const isCtl = (id, n, x, y) => to(id, 0, 'prepend ctl ' + n, eng, x, y);
	EVO.forEach(([n, min, max, first, o], i) => {
		const x = 1700 + i * 90, id = place(P.dial(n, n, min, max, first, x, 600, o), n);
		if (o.items) items(id, o.items);
		isCtl(id, n, x, 660);
		if (n === 'Morph') show(n, id, x, 690);
	});
	const out = place(P.dial('Out', 'Level', -70, 6, -5, 2400, 600, { unit: 4, color: AMBER }), 'Out'); to(out, 0, 'prepend olv', room, 2400, 660);

	// ---------- tabs, menus and buttons ----------
	const tab = (n, l, first, x, v, lines = 1) => { const [r] = [R[n][0] || R[n][1]]; return isCtl(place(P.tab(n, n, l, first, x, 20, r[2], r[3], v, lines), n), n, x, 60); };
	tab('Edit', ['A', 'B', 'Live'], 0, 900, 1); tab('Motion', ['Hold', 'Run', 'Back'], 0, 1000, 0, 3);
	// a [live.tab] cannot change its rows: layout B has its own, which only moves and follows Motion
	const mo = place(vis(P.tab('Motion B', 'Motion', ['Hold', 'Run', 'Back'], 0, 1000, 90, 132, 19, 2), 2), 'Motion B'), ms = P.obj('prepend set', 1060, 90);
	P.link(mo, 0, ctl.Motion, 0); P.link(ctl.Motion, 0, ms, 0); P.link(ms, 0, mo, 0);
	const lane = place(P.tab('Lane', 'Lane', LANES, 1, 1100, 20, 457, 13, 1), 'Lane'); P.get(lane).fontsize = 9; to(lane, 0, 'prepend setlane', eng, 1100, 60);
	const ui = place(P.tab('UI', 'UI', ['A', 'B'], 0, 1200, 20, 53, 15, 1), 'UI'), pl = P.obj('prepend layout', 1200, 60); P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0); P.link(pl, 0, lp, 0);
	const menu = (n, l, first, x) => { const r = R[n][0] || R[n][1]; isCtl(place(P.menu(n, n, l, first, x, 130, r[2], r[3]), n), n, x, 160); };
	menu('Rate', ['1/8', '1/8T', '1/16', '1/16T', '1/32'], 2, 900); menu('Burst', ['1/16-1/64', '1/8-1/32', '1/16-1/32', '1/16T-1/64T', '1/64-1/16'], 0, 1000);
	const num = (n, min, max, first, units, x) => {
		const id = P.octbox(x, 130);
		P.get(id).saved_attribute_attributes.valueof = P.valueof(n, n, 1, min, max, first, 9, { parameter_units: units });
		isCtl(place(id, n), n, x, 160);
	};
	num('Steps', 1, 64, 48, '%d steps', 1100); num('Seed', 1, 999, 217, 'Seed %d', 1200);
	const flag = (n, off, on, first, x, v) => { const r = R[n][0] || R[n][1], id = place(vis(P.toggle(n, n, off, first, x, 760, r[2], r[3]), v), n); P.get(id).texton = on; P.get(id).fontsize = 9; return id; };
	isCtl(flag('Ping', 'A <> B', 'A <> B', 0, 1700, 0), 'Ping', 1700, 790); isCtl(flag('When', 'Smooth', 'Cycle', 0, 1790, 0), 'When', 1790, 790); isCtl(flag('Accel', 'Accel', 'Accel', 1, 1880, 0), 'Accel', 1880, 790);
	to(flag('Save', 'Save', 'Save', 0, 1970, 2), 0, 'prepend arming', eng, 1970, 790); to(flag('Launchpad', 'Launchpad', 'Launchpad', 0, 2060, 1), 0, 'prepend enable', lp, 2060, 790);
	[['Copy A>B', 'copyab'], ['Rand', 'randomvoice'], ['Clear', 'clearvoice'], ['Rotate', 'rotatevoice'], ['New seed', 'newseed'], ['To Clip', 'toclip'], ['Mute all', 'muteall']].forEach(([n, m], i) => {
		const x = 1300 + i * 80, r = R[n][0] || R[n][1], id = place(P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: n, texton: n, fontsize: 9, patching_rect: [x, 130, r[2], r[3]] }), n);
		const b = P.obj('t b', x, 160), q = P.msg(m, x, 185); P.link(id, 0, b, 0); P.link(b, 0, q, 0); P.link(q, 0, eng, 0);
	});
	// controls moved by the displays, the Launchpad and the snapshots: these do output
	const moved = EVO.map(q => q[0]).concat('Steps', 'Seed', 'Motion', 'Edit', 'UI', 'Accel', 'Save'), rk = P.obj('route ' + moved.join(' '), 1300, 460);
	Object.assign(P.get(rk), { numoutlets: moved.length + 1, outlettype: new Array(moved.length + 1).fill('') });
	P.link(eng, 6, rk, 0); P.link(lp, 1, rk, 0); P.link(lp, 0, eng, 0); P.link(eng, 4, lp, 0);
	moved.forEach((n, i) => P.link(rk, i, ctl[n], 0));

	// ---------- displays ----------
	const vb = P.msg('bufs ---mdd ---mdp ---mds', 900, 400); P.link(tb, 1, vb, 0);
	[['grid', 'grid 0'], ['gridB', 'grid 1'], ['lane', 'lane 0'], ['info', 'info 0'], ['morph', 'morph 1'], ['faders', 'faders 1'], ['burst1', 'burst 0'], ['burst', 'burst 1'], ['snaps', 'snaps 1'], ['bars', 'bars 1'], ['legend', 'legend 1']].forEach(([n, m], i) => {
		const r = R[n][0] || R[n][1], id = place(P.v8ui('md_view.js', 1, 700 + (i % 6) * 200, 760 + (i > 5 ? 120 : 0), r[2], r[3]), n), vm = P.msg('view ' + m, 1000 + i * 90, 430);
		P.link(td, 0, vm, 0); P.link(vm, 0, id, 0); P.link(vb, 0, id, 0); P.link(eng, 4, id, 0); P.link(pl, 0, id, 0); P.link(id, 0, eng, 0);
	});
	[['title', 'Kick voice', PURPLE], ['lbl_evo', 'Evolution', TEALT], ['lbl_bur', 'Burst (hold)', AMBER], ['lbl_sna', 'Snapshots', GREY]].forEach(([k, t, c], i) => place(P.comment(t, 1200, 900 + i * 24, 120, { textcolor: c }), k));
	show('title', ctl.title, 1100, 880);

	// ---------- MIDI notes C1-G1 play the voices; storage ----------
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50); P.link(mi, 0, mp, 0); to(mp, 0, 'prepend note', eng, 20, 80);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr md_store', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [500, 480, 100, 22], varname: 'md_store',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Patterns', parameter_shortname: 'Patterns', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(eng, 5, pa, 0); to(pa, 0, 'prepend restore', eng, 500, 510);

	// ---------- the parameters of every voice, for automation (no control on the device) ----------
	NAMES.forEach((tn, t) => SND.concat([['Mute', 0, 1, { items: ['off', 'on'] }, '', 1, new Array(8).fill(0)]]).forEach(([n, min, max, o, , , first], i, l) => {
		const x = 2700 + i * 110, y = 20 + t * 110, id = P.dial(tn + ' ' + n, tn + ' ' + n, min, max, first[t], x, y, o);
		if (o.items) items(id, o.items);
		to(id, 0, 'prepend tp ' + (t * l.length + i), eng, x, y + 56);
	}));
	applyTheme(P);
	return [P, LAYOUT];
}

const [P, LAYOUT] = device();
writeAmxd(C, P);
const model = src('templates/model.js').trimEnd();
const sounds = '// (written by other/genera_device.js)\nconst SND = ' + JSON.stringify(SND.map(q => q[0])) + ', SNDG = ' + JSON.stringify(SND.map(q => q[4])) + ', SNDK = ' + JSON.stringify(SND.map(q => q[5])) +
	';\nconst SND0 = [' + NAMES.map((n, t) => '\n\t' + JSON.stringify(SND.map(q => q[6][t]))).join(',') + '\n];';
const block = (s, tag, body) => s.replace(new RegExp('// <' + tag + '>[\\s\\S]*// </' + tag + '>'), () => '// <' + tag + '>\n' + body + '\n// </' + tag + '>');
for (const f of ['engine', 'view', 'launchpad', 'layout']) {
	let s = block(block(src('templates/' + f + '.js'), 'MODEL', model), 'SOUNDS', sounds);
	s = block(s, 'LAYOUT', 'const LAYOUT = {\n' + Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n};');
	fs.writeFileSync(path.join(DIR, 'md_' + f + '.js'), s, 'utf8');
}
console.log(C.name + ': scripts written, layout table ' + Object.keys(LAYOUT).length + ' objects');
