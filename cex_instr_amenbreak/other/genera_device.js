// genera_device.js - cex_instr_amenbreak. Usage: node genera_device.js
// Writes the device, the scripts (from templates/) and the layout table. The patcher builder and the theme
// are shared with cex_instr_TideOsc/other/genera_device.js, the faders with cex_midi_Conductor.
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox, writeAmxd } = require('../../cex_instr_TideOsc/other/genera_device.js');

const DIR = path.resolve(__dirname, '..');
const C = { name: 'cex_instr_amenbreak', dir: 'cex_instr_amenbreak', p: 'am' };
const TEAL = [0.18, 0.7, 0.55, 1], TEALT = [0.36, 0.79, 0.65, 1], PURPLE = [0.69, 0.66, 0.93, 1], AMBER = [0.94, 0.66, 0.12, 1], GREY = [0.55, 0.55, 0.55, 1], RED = [0.86, 0.32, 0.26, 1], LIGHT = [0.62, 0.62, 0.64, 1];
const SOUNDS = ['Kick', 'Snare', 'Ghost', 'Ride', 'Crash'], ROWS = ['Crash', 'Ride', 'Snare', 'Kick'];
const key = n => n.replace(/ /g, '_');
const d = (x, y) => [x, y, 42, 48];

// name, short name, min, max, initial, options, where it goes (engine | gen~ parameter of the effects | out)
const DIALS = [
	['Tune', 'Tune', -24, 24, 0, { unit: 7, color: TEAL }, 'eng'], ['Decay', 'Decay', 5, 100, 100, { unit: 5, color: TEAL }, 'eng'], ['Level', 'Level', -70, 6, 0, { unit: 4, color: TEAL }, 'eng'],
	['Chop', 'Chop', 0, 1, 0.35, { pc: 1, color: PURPLE }, 'eng'], ['Ghost', 'Ghost', 0, 1, 0.2, { pc: 1, color: PURPLE }, 'eng'], ['Roll', 'Roll', 0, 1, 0.15, { pc: 1, color: PURPLE }, 'eng'],
	['Drop', 'Drop', 0, 1, 0, { pc: 1, color: PURPLE }, 'eng'], ['Feel', 'Feel', 0, 1, 1, { pc: 1, color: PURPLE }, 'eng'], ['Swing', 'Swing', 50, 75, 50, { unit: 5, color: PURPLE }, 'eng'],
	['Drive', 'Drive', 0, 1, 0.2, { pc: 1, color: AMBER }, 'drv'], ['Crush', 'Crush', 0, 1, 0, { pc: 1, color: AMBER }, 'crs'], ['Tone', 'Tone', -1, 1, 0, { color: AMBER }, 'ton'],
	['Punch', 'Punch', 0, 1, 0.3, { pc: 1, color: AMBER }, 'pun'], ['Room', 'Room', 0, 1, 0.15, { pc: 1, color: AMBER }, 'rom'], ['Out', 'Level', -70, 6, -6, { unit: 4 }, 'out']
];
const MENUS = [
	['Kit', ['Internal', "Funk '69", "Jungle '94", 'Modern DnB', 'User'], 1], ['Break', ['Amen', 'Screenshot', 'Jungle', 'Half-time', 'Drum & Bass', 'Two-step', 'Empty', 'Edited'], 0],
	['Speed', ['1/2x', '1x', '2x'], 1], ['Repeat', ['1 bar', '2 bars', '4 bars', '8 bars', 'Hold'], 2], ['Notes', ['C1 to E1', '16 slices'], 0]
];
const FADERS = [['Chop', 0, 1, PURPLE], ['Roll', 0, 1, PURPLE], ['Drive', 0, 1, AMBER], ['Out', -70, 6, LIGHT, 'Level']];
const BANKS = [
	['Kit', ['Kit', 'Sound', 'Tune', 'Decay', 'Level', 'Break', 'Pattern', 'Fill']],
	['Chop', ['Chop', 'Ghost', 'Roll', 'Drop', 'Feel', 'Swing', 'Repeat', 'Slice']],
	['Out', ['Drive', 'Crush', 'Tone', 'Punch', 'Room', 'Out', 'Stutter', 'Chop On']]
];
// varname -> [layout A, layout B]
const R = {
	pan1: [[2, 2, 150, 165], [2, 2, 506, 165]], pan2: [[156, 2, 354, 165], [512, 2, 132, 165]], pan3: [[514, 2, 132, 165], [648, 2, 134, 165]], pan4: [[650, 2, 132, 165], null],
	panBG: [[0, 0, 784, 169], [0, 0, 784, 169]],
	lbl_kit: [[6, 4, 60, 16], null], Kit: [[8, 20, 138, 15], [226, 4, 110, 15]], kit: [[8, 37, 138, 80], null],
	Tune: [d(6, 118), null], Decay: [d(54, 118), null], Level: [d(102, 118), null],
	lbl_break: [[160, 4, 40, 16], null], lbl_break4: [null, [6, 4, 100, 16]], Break: [[200, 4, 96, 15], [110, 4, 110, 15]],
	lbl_bar: [[338, 4, 28, 16], null], Bar: [[366, 4, 138, 15], null], grid: [[160, 24, 344, 96], [8, 23, 494, 108]],
	lbl_pat: [[160, 126, 46, 16], [516, 4, 60, 16]], Pattern: [[206, 126, 166, 16], null], pats: [null, [518, 22, 120, 62]],
	Copy: [[378, 126, 40, 16], null], Paste: [[421, 126, 40, 16], null], Clear: [[464, 126, 40, 16], null],
	drag: [[206, 146, 126, 16], [374, 140, 128, 16]], Speed: [[338, 146, 56, 15], null], Sync: [[398, 146, 40, 15], null], Launchpad: [[442, 146, 62, 15], [582, 146, 58, 15]],
	'Chop On': [[518, 4, 46, 15], null], New: [[596, 4, 44, 15], [580, 90, 58, 24]],
	Chop: [d(516, 22), null], Ghost: [d(558, 22), null], Roll: [d(600, 22), null], Drop: [d(516, 72), null], Feel: [d(558, 72), null], Swing: [d(600, 72), null],
	lbl_rep: [[516, 126, 46, 16], null], Repeat: [[562, 126, 78, 15], null], lbl_sl: [[516, 146, 40, 16], null], Slice: [[558, 146, 83, 15], null],
	lbl_out: [[654, 4, 40, 16], null], lbl_play: [null, [652, 4, 60, 16]], UI: [[736, 4, 40, 15], [736, 4, 40, 15]],
	Drive: [d(652, 22), null], Crush: [d(694, 22), null], Tone: [d(736, 22), null], Punch: [d(652, 72), null], Room: [d(694, 72), null], Out: [d(736, 72), null],
	lbl_notes: [[654, 126, 38, 16], null], Notes: [[692, 126, 84, 15], null], Play: [[656, 146, 58, 15], [518, 146, 60, 15]], Fill: [[718, 146, 58, 15], [518, 90, 58, 24]],
	hold: [null, [518, 117, 120, 26]], lbl_mute: [null, [238, 140, 70, 16]], faders: [null, [650, 24, 130, 136]],
	Sound: [null, null], Stutter: [null, null]
};
ROWS.forEach((n, i) => { R['Mute ' + n] = [null, [44 + i * 48, 136, 45, 24]]; });
SOUNDS.forEach((n, i) => { R['drop' + i] = [[48, 37 + i * 16, 98, 14], null]; });

const box = (P, text, ni, no, x, y, types, extra = {}) => P.add(Object.assign({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no,
	outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] }, extra));

function device() {
	const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: 784 });
	const LAYOUT = {}, ctl = {};
	const place = (id, k) => {
		const [a, b] = R[k], o = P.get(id);
		o.varname = k;
		if (!a && !b) return id;                              // a parameter without a control on the device
		o.presentation = 1; o.presentation_rect = a || b;
		if (!a) o.hidden = 1;
		LAYOUT[k] = [a, b];
		return id;
	};
	// the drop areas are in front of the list of the sounds, the panels behind everything
	SOUNDS.forEach((n, t) => {
		const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: '', decodemode: 0, bgcolor: [0, 0, 0, 0], bordercolor: [0, 0, 0, 0], textcolor: [0, 0, 0, 0],
			patching_rect: [20 + t * 190, 880, 98, 14], saved_attribute_attributes: { valueof: { parameter_longname: 'File ' + n, parameter_shortname: 'File', parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
		place(dr, 'drop' + t); ctl['drop' + t] = dr;
	});
	const TAIL = [];                                        // objects moved to the back at the end
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 940);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(p, k); TAIL.push(p);
	});
	const eng = box(P, 'v8 am_engine.js', 1, 8, 500, 400, null, { varname: 'engine' }), lay = box(P, 'v8 am_layout.js', 1, 0, 1500, 500), lp = box(P, 'v8 am_launchpad.js', 1, 2, 1300, 400);
	P.link(eng, 4, lp, 0);
	const to = (src, so, text, dst, x, y) => { const o = P.obj(text, x, y); P.link(src, so, o, 0); P.link(o, 0, dst, 0); return o; };

	// ---------- buffers and start ----------
	['---ama', '---amb', '---amc'].forEach((n, i) => box(P, 'buffer~ ' + n + ' 10 1', 1, 2, 20 + i * 140, 620, ['float', 'bang']));
	const SM = [0, 1, 2, 3, 4].map(t => '---ams' + t);
	const td = P.obj('live.thisdevice', 500, 20), tb = P.obj('t b b', 500, 50), dl = P.obj('delay 250', 500, 80), ini = P.msg('init', 500, 110), mb = P.msg('bufs ---ama ---amb ---amc ' + SM.join(' '), 600, 80);
	P.link(td, 0, tb, 0); P.link(tb, 1, mb, 0); P.link(mb, 0, eng, 0); P.link(mb, 0, lp, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, ini, 0); P.link(ini, 0, eng, 0);
	const di = P.obj('delay 600', 1300, 80), li = P.msg('init', 1300, 110); P.link(td, 0, di, 0); P.link(di, 0, li, 0); P.link(li, 0, lp, 0);

	// ---------- sequencer ----------
	const code = f => fs.readFileSync(path.join(__dirname, f + '.genexpr'), 'utf8').replace(/\r\n/g, '\n');
	const seq = genBox(P, code('sequencer'), 1, 5, 20, 400), ph = box(P, 'phasor~ 4n @lock 1', 2, 1, 20, 360, ['signal']);
	P.link(ph, 0, seq, 0); P.link(eng, 2, seq, 0);
	const ps = box(P, 'plugsync~', 1, 9, 20, 200, ['int', 'int', 'int', 'float', 'list', 'float', 'float', 'int', 'int']);
	const pbt = P.obj('prepend bt', 120, 330), ppl = box(P, 'prepend play', 1, 1, 20, 330), chp = box(P, 'change', 1, 3, 20, 300, ['', 'int', 'int']), cht = box(P, 'change 0.', 1, 3, 260, 300, ['', 'int', 'int']);
	P.link(ps, 6, pbt, 0); P.link(pbt, 0, seq, 0); P.link(ps, 0, chp, 0); P.link(chp, 0, ppl, 0); P.link(ppl, 0, seq, 0); P.link(ps, 5, cht, 0); to(cht, 0, 'prepend settempo', eng, 260, 330);
	// (in Max alone plugsync~ has no position: to test the patch, feed bt, play and settempo from a [transport])

	// ---------- voices, effects, output ----------
	const rv = P.obj('route 0 1 2 3 4', 20, 440), rf = P.obj('route 0 1 2 3 4', 20, 560), rb = P.obj('route rebind', 620, 500);
	P.link(eng, 1, rv, 0); P.link(eng, 3, rf, 0); P.link(eng, 4, rb, 0);
	['dat ---ama', 'st ---amc'].forEach((m, i) => { const q = P.msg(m, 620 + i * 90, 530); P.link(rb, 0, q, 0); P.link(q, 0, seq, 0); });
	const fx = genBox(P, code('fx'), 2, 2, 20, 780), po = P.obj('plugout~', 20, 860), og = [0, 1].map(i => { const o = P.obj('*~ 0.5', 20 + i * 120, 820); P.link(fx, i, o, 0); P.link(o, 0, po, i); return o; });
	for (let t = 0; t < 5; t++) {
		const x = 20 + t * 190, g = genBox(P, code('voice'), 1, 2, x, 720);
		P.get(g).patching_rect[2] = 120;
		P.link(seq, t, g, 0); P.link(rv, t, g, 0); P.link(g, 0, fx, 0); P.link(g, 1, fx, 1);
		const q = P.msg('smp ' + SM[t], x, 690); P.link(rb, 0, q, 0); P.link(q, 0, g, 0);
		const b = box(P, 'buffer~ ' + SM[t] + ' 10 2', 1, 2, x, 650, ['float', 'bang']), rp = P.obj('prepend replace', x, 590), ld = P.msg('loaded ' + t, x + 100, 590);
		P.link(rf, t, rp, 0); P.link(rp, 0, b, 0); P.link(b, 1, ld, 0); P.link(ld, 0, eng, 0);
		to(ctl['drop' + t], 0, 'prepend load ' + t, eng, x, 910);
	}

	// ---------- controls ----------
	const TOENG = [];
	DIALS.forEach(([name, short, min, max, init, o, dst], i) => {
		const x = 700 + (i % 8) * 110, y = 160 + Math.floor(i / 8) * 110, id = P.dial(name, short, min, max, init, x, y, o);
		if (o.pc) Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_unitstyle: 5, parameter_mmin: 0, parameter_mmax: 100, parameter_initial: [Math.round(init * 100)] });
		place(id, name); ctl[name] = id;
		if (o.pc) { const k = P.obj('* 0.01', x, y + 52); P.link(id, 0, k, 0); ctl['>' + name] = k; } else ctl['>' + name] = id;
		if (dst === 'eng') TOENG.push(name);
		else if (dst === 'out') {
			const db = P.obj('dbtoa', 1400, 700), dm = P.msg('$1 20', 1400, 730), ln = P.obj('line~', 1400, 760);
			P.link(id, 0, db, 0); P.link(db, 0, dm, 0); P.link(dm, 0, ln, 0); og.forEach(q => P.link(ln, 0, q, 1));
		} else to(ctl['>' + name], 0, 'prepend ' + dst, fx, x, y + 80);
	});
	MENUS.forEach(([n, items, init], i) => { const id = P.menu(n, n, items, init, 700 + i * 120, 20, 90, 15); place(id, n); ctl[n] = ctl['>' + n] = id; TOENG.push(n); });
	// Break is an action, remembered by the engine for each pattern: not stored by Live
	P.get(ctl.Break).saved_attribute_attributes.valueof.parameter_invisible = 2;
	['Tune', 'Decay', 'Level'].forEach(n => { P.get(ctl[n]).saved_attribute_attributes.valueof.parameter_modmode = 0; });
	const tab = (n, items, init, w, h, x, vis = 0) => { const id = P.tab(n, n, items, init, x, 60, w, h, vis, 1); place(id, n); ctl[n] = ctl['>' + n] = id; return id; };
	tab('Sound', SOUNDS, 1, 150, 15, 700); tab('Pattern', [...'ABCDEFGH'], 0, 166, 16, 870); tab('Slice', ['1/8', '1/4', '1/2'], 1, 83, 15, 1050); TOENG.push('Sound', 'Pattern', 'Slice');
	const bar = tab('Bar', ['1', '2', '3', '4', 'All'], 0, 138, 15, 1150, 1), ui = tab('UI', ['A', 'B'], 0, 40, 15, 1300, 1);
	const toggle = (n, short, text, init, x, vis = 0) => { const id = P.toggle(n, short, text, init, x, 100, 56, 15); place(id, n); ctl[n] = ctl['>' + n] = id; P.get(id).saved_attribute_attributes.valueof.parameter_invisible = vis; return id; };
	toggle('Chop On', 'Chop On', 'Chop', 1, 700); TOENG.push('Chop On');
	ROWS.forEach((n, i) => { toggle('Mute ' + n, 'Mute ' + n, n, 0, 760 + i * 60); TOENG.push('Mute ' + n); });
	[['Sync', 'Sync', 1, 'sync'], ['Play', 'Play seq', 1, 'run'], ['Fill', 'Fill', 0, 'fill'], ['Stutter', 'Stutter', 0, 'stut']].forEach(([n, text, init, m], i) => to(toggle(n, n, text, init, 1010 + i * 60), 0, 'prepend ' + m, seq, 1010 + i * 90, 130));
	const lo = toggle('Launchpad', 'LP', 'Launchpad', 0, 1300, 1); P.get(lo).fontsize = 9; to(lo, 0, 'prepend enable', lp, 1300, 140);
	TOENG.forEach((n, i) => to(ctl['>' + n], 0, 'prepend set ' + key(n), eng, 700 + (i % 8) * 130, 380 + Math.floor(i / 8) * 26 - 100));
	const SHOW = ['Tune', 'Decay', 'Level', 'Break'], rs = box(P, 'route ' + SHOW.join(' '), 1, 5, 700, 560); P.link(eng, 0, rs, 0);
	SHOW.forEach((n, i) => { const s = P.obj('prepend set', 700 + i * 90, 590); P.link(rs, i, s, 0); P.link(s, 0, ctl[n], 0); });
	const button = (name, msg, x) => {
		const id = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: name, texton: name, patching_rect: [x, 130, 56, 15] });
		place(id, name);
		const b = P.obj('t b', x, 160), m = P.msg(msg, x, 185); P.link(id, 0, b, 0); P.link(b, 0, m, 0); P.link(m, 0, eng, 0);
	};
	button('New', 'renew', 1700); button('Clear', 'clear', 1770); button('Copy', 'copy', 1840); button('Paste', 'paste', 1910);
	// controls changed by the scripts, by the displays and by the Launchpad: these do output (Chop and Roll come as 0..1)
	const RK = ['Kit', 'Sound', 'Pattern', 'Bar', 'UI', 'Fill', 'Stutter', 'Chop_On', 'Chop', 'Roll', ...ROWS.map(n => 'Mute_' + n)], rk = box(P, 'route ' + RK.join(' '), 1, RK.length + 1, 1300, 460);
	P.link(eng, 6, rk, 0); P.link(lp, 1, rk, 0); P.link(lp, 0, eng, 0);
	RK.forEach((n, i) => { const c = ctl[n.replace('_', ' ')]; if (n === 'Chop' || n === 'Roll') { const m = P.obj('* 100.', 1300 + i * 60, 490); P.link(rk, i, m, 0); P.link(m, 0, c, 0); } else P.link(rk, i, c, 0); });
	['UI', 'Bar', 'Chop On', 'Fill', 'Pattern', 'Kit', 'Chop', 'Roll', ...ROWS.map(n => 'Mute ' + n)].forEach((n, i) => to(ctl['>' + n], 0, 'prepend param ' + key(n), lp, 1700 + (i % 4) * 160, 300 + Math.floor(i / 4) * 30));

	// ---------- displays ----------
	const vb = P.msg('bufs ---ama ---amb ---amc', 900, 700); P.link(dl, 0, vb, 0);
	const pl = P.obj('prepend layout', 1500, 460); P.link(ui, 0, pl, 0); P.link(pl, 0, lay, 0);
	const grid = P.v8ui('am_view.js', 1, 900, 740, 344, 96), kit = P.v8ui('am_kit.js', 1, 1260, 740, 138, 80);
	place(grid, 'grid'); place(kit, 'kit');
	P.link(vb, 0, grid, 0); P.link(eng, 4, grid, 0); P.link(pl, 0, grid, 0); P.link(grid, 0, eng, 0); to(bar, 0, 'prepend setbar', grid, 900, 670);
	ROWS.forEach((n, i) => to(ctl['Mute ' + n], 0, 'prepend set Mute_' + n, grid, 1050 + i * 150, 670));
	P.link(eng, 4, kit, 0);
	const rq = box(P, 'route Sound', 1, 2, 1260, 830); P.link(kit, 0, rq, 0); P.link(rq, 0, ctl.Sound, 0); P.link(rq, 1, eng, 0);
	const hold = P.v8ui('am_hold.js', 1, 1420, 740, 120, 26); place(hold, 'hold'); P.link(hold, 0, ctl.Stutter, 0); { const s = box(P, 'i', 2, 1, 1420, 710, ['int']); P.link(ctl.Stutter, 0, s, 0); P.link(s, 0, hold, 0); }
	const pt = P.v8ui('am_pats.js', 1, 1420, 800, 120, 62), pi = box(P, 'i', 2, 1, 1420, 880, ['int']); place(pt, 'pats'); P.link(pt, 0, ctl.Pattern, 0); P.link(ctl.Pattern, 0, pi, 0); P.link(pi, 0, pt, 0);
	const fa = P.v8ui('am_faders.js', 1, 1560, 740, 130, 136), fr = box(P, 'route ' + FADERS.map(f => f[0]).join(' '), 1, 5, 1560, 890);
	place(fa, 'faders'); P.link(fa, 0, fr, 0);
	FADERS.forEach(([n, lo_, hi], i) => {
		const pc = n !== 'Out', a = P.obj(pc ? '* 100.' : `expr ${lo_}.+$f1*${hi - lo_}.`, 1560 + i * 150, 920), b = P.obj(pc ? '* 0.01' : `expr ($f1-(${lo_}.))/${hi - lo_}.`, 1560 + i * 150, 680), s = P.obj('prepend show ' + i, 1560 + i * 150, 710);
		P.link(fr, i, a, 0); P.link(a, 0, ctl[n], 0); P.link(ctl[n], 0, b, 0); P.link(b, 0, s, 0); P.link(s, 0, fa, 0);
	});
	// the 4 bars dragged onto a track of Live
	const dg = P.v8ui('am_drag.js', 1, 1700, 560, 128, 16), dx = box(P, 'cex.dragfile', 1, 1, 1700, 620), dr = P.obj('route temp drop', 1700, 650), dt = P.obj('prepend tempfolder', 1860, 650), dd = P.obj('prepend drop', 1860, 620), tm = P.msg('temp cex_instr_amenbreak', 1860, 590);
	place(dg, 'drag'); P.link(dg, 0, eng, 0); P.link(eng, 7, dx, 0); P.link(dx, 0, dr, 0); P.link(dr, 0, dt, 0); P.link(dt, 0, eng, 0); P.link(dr, 1, dd, 0); P.link(dd, 0, dg, 0); P.link(eng, 4, dg, 0); P.link(dl, 0, tm, 0); P.link(tm, 0, dx, 0);

	// ---------- MIDI notes, storage, labels ----------
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50); P.link(mi, 0, mp, 0); to(mp, 0, 'prepend note', eng, 20, 80);
	const pa = P.add({ maxclass: 'newobj', text: 'pattr am_store', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [500, 480, 100, 22], varname: 'am_store',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Patterns', parameter_shortname: 'Patterns', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(eng, 5, pa, 0); to(pa, 0, 'prepend restore', eng, 500, 510);
	[['lbl_kit', 'Kit', TEALT], ['lbl_break', 'Break', AMBER], ['lbl_break4', 'Break · 4 bars', AMBER], ['lbl_bar', 'Bar', GREY], ['lbl_pat', 'Pattern', GREY], ['lbl_rep', 'Repeat', GREY], ['lbl_sl', 'Slice', GREY],
		['lbl_out', 'Out', GREY], ['lbl_play', 'Play', PURPLE], ['lbl_notes', 'Notes', GREY], ['lbl_mute', 'click = mute', GREY]].forEach(([k, t, c], i) => place(P.comment(t, 1200, 900 + i * 24, 120, { textcolor: c }), k));
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, l], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: l }; });
	applyTheme(P);
	const on = (n, c) => ['bgoncolor', 'activebgoncolor'].forEach(a => { P.get(ctl[n])[a] = c; });
	on('Chop On', PURPLE); ROWS.forEach(n => on('Mute ' + n, RED));
	P.boxes = P.boxes.filter(b => !TAIL.includes(b.box.id)).concat(P.boxes.filter(b => TAIL.includes(b.box.id)));
	return [P, LAYOUT];
}

const [P, LAYOUT] = device();
writeAmxd(C, P);
const tpl = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
for (const f of ['engine', 'view', 'kit', 'hold', 'pats', 'drag', 'launchpad', 'layout']) {
	let s = tpl(path.join(__dirname, 'templates', f + '.js'));
	if (f === 'layout') s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' + Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n};\n// </LAYOUT>');
	fs.writeFileSync(path.join(DIR, 'am_' + f + '.js'), s, 'utf8');
}
const cfg = { names: FADERS.map(f => f[0]), labels: FADERS.map(f => f[4] || f[0]), colors: FADERS.map(f => f[3]), init: [0.35, 0.15, 0.2, 64 / 76], gap: 12 };
fs.writeFileSync(path.join(DIR, 'am_faders.js'), tpl(path.join(DIR, '..', 'cex_midi_Permute', 'pm_faders.js')).replace(/^\/\/ pm_faders\.js.*$/m, '// am_faders.js - cex_instr_amenbreak (from cex_midi_Permute)').replace(/^const CFG = .*$/m, () => 'const CFG = ' + JSON.stringify(cfg) + ';'), 'utf8');
console.log(C.name + ': scripts written, layout table ' + Object.keys(LAYOUT).length + ' objects');
