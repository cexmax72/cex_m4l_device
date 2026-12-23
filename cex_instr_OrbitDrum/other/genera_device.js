// genera_device.js - cex_instr_OrbitDrum. Usage: node genera_device.js
// Writes the device, the scripts (from templates/) and the layout table. The patcher builder and the theme
// are shared with cex_instr_TideOsc/other/genera_device.js.
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox, writeAmxd } = require('../../cex_instr_TideOsc/other/genera_device.js');

const DIR = path.resolve(__dirname, '..');
const C = { name: 'cex_instr_OrbitDrum', dir: 'cex_instr_OrbitDrum', p: 'od' };
const TEAL = [0.18, 0.7, 0.55, 1], TEALT = [0.36, 0.79, 0.65, 1], PURPLE = [0.69, 0.66, 0.93, 1], AMBER = [0.94, 0.66, 0.12, 1], GREY = [0.55, 0.55, 0.55, 1];
const NAMES = ['Kick', 'Snare', 'Hat', 'Open', 'Clap', 'Tom', 'Rim', 'Perc'];
const RATES = ['1/4x', '1/3x', '1/2x', '2/3x', '1x', '3/2x', '2x', '3x', '4x'];
const key = n => n.replace(/ /g, '_');

// name, short name, min, max, initial, options
const SEQ = [
	['Steps', 'Steps', 1, 64, 16, { unit: 0, int: true, color: TEAL }],
	['Rate', 'Rate', 0, 8, 4, { color: TEAL, items: RATES }],
	['Rotate', 'Rotate', -32, 32, 0, { unit: 0, int: true, color: TEAL }],
	['Auto Rot', 'Auto Rot', -8, 8, 0, { unit: 0, int: true, color: TEAL }],
	['Swing', 'Swing', 0, 0.5, 0, { color: TEAL }]
];
const SND = [
	['Tune', 'Tune', -24, 24, 0, { unit: 7 }], ['Start', 'Start', 0, 1, 0, {}], ['Decay', 'Decay', 5, 10000, 2000, { unit: 2, exp: 3 }],
	['Cutoff', 'Cutoff', 30, 20000, 20000, { unit: 3, exp: 4 }], ['Reso', 'Reso', 0, 1, 0, {}], ['Drive', 'Drive', 0, 1, 0, {}],
	['Pan', 'Pan', -1, 1, 0, {}], ['Level', 'Level', -70, 6, 0, { unit: 4 }], ['Send', 'Send', 0, 1, 0, { color: TEAL }]
];
// modulations of the selected track (layout C)
const LFO_RATES = ['1/32', '1/16', '1/8T', '1/8', '1/4T', '1/4', '1/2', '1 bar', '2 bars', '4 bars', '8 bars'];
const SHAPES = ['Sine', 'Tri', 'Saw', 'Ramp', 'Square', 'S&H'], TARGETS = SND.slice(0, 8).map(q => q[0]);
const SRC = ['LFO 1', 'LFO 2', 'Random', 'Velocity'], TO0 = [3, 6, 0, 2];
// effects: name, short name, min, max, initial, options, [gen~] parameter
const FXT = [['1/32', 0.125], ['1/16', 0.25], ['1/8T', 1 / 3], ['1/16D', 0.375], ['1/8', 0.5], ['1/4T', 2 / 3], ['1/8D', 0.75], ['1/4', 1], ['1/4D', 1.5], ['1/2', 2]];
const FX = [
	['FX Time', 'Time', 0, 9, 6, { color: TEAL, items: FXT.map(q => q[0]) }, 'tb'], ['FX Feedbk', 'Feedbk', 0, 0.95, 0.4, { color: TEAL }, 'fbk'],
	['FX Delay', 'Delay', 0, 1, 0.5, { color: TEAL }, 'dly'], ['FX Reverb', 'Reverb', 0, 1, 0.4, { color: TEAL }, 'rvb'], ['FX Size', 'Size', 0, 1, 0.6, { color: TEAL }, 'siz']
];
// macros: last field = where they go ([gen~] parameter of the sequencer or of the voices)
const MACRO = [
	['M Swing', 'Swing', 0, 0.5, 0, { color: PURPLE }, 'seq msw'], ['Chance', 'Chance', 0, 1, 1, { color: PURPLE }, 'seq mch'],
	['M Rotate', 'Rotate', -16, 16, 0, { unit: 0, int: true, color: PURPLE }, 'seq mrot'], ['M Cutoff', 'Cutoff', -1, 1, 0, { color: PURPLE }, 'voice mcut'],
	['M Decay', 'Decay', -1, 1, 0, { color: PURPLE }, 'voice mdec'], ['Out', 'Out', -70, 6, -6, { unit: 4, color: AMBER }, 'out']
];
const BANKS = [
	['Track', ['Steps', 'Rate', 'Rotate', 'Auto Rot', 'Swing', 'Tune', 'Decay', 'Level']],
	['Sound', ['Start', 'Cutoff', 'Reso', 'Drive', 'Pan', 'Chance', 'M Cutoff', 'M Decay']],
	['Play', ['Track', 'Pattern', 'Fill', 'Mode', 'M Swing', 'M Rotate', 'Out', 'Lane']],
	['FX', ['Send', 'FX Time', 'FX Feedbk', 'FX Delay', 'FX Reverb', 'FX Size', 'Duck', 'Rec']],
	...NAMES.map(t => [t, ['Tune', 'Decay', 'Cutoff', 'Drive', 'Pan', 'Level', 'Send', 'Mute'].map(n => t + ' ' + n)])
];
const d = (x, y) => [x, y, 42, 48];
// varname -> [layout A, layout B, layout C]
const R = {
	panTrk: [[3, 3, 58, 163], null, [3, 3, 58, 163]], panRing: [[64, 3, 166, 163], null], panSeq: [[233, 3, 226, 163], null],
	panSnd: [[462, 3, 134, 163], null], panCtl: [[599, 3, 62, 163], null],
	panB1: [null, [3, 3, 350, 163]], panB2: [null, [356, 3, 130, 163]], panB3: [null, [489, 3, 172, 163]],
	panC1: [null, null, [64, 3, 310, 163]], panC2: [null, null, [377, 3, 150, 163]], panC3: [null, null, [530, 3, 131, 163]],
	panBG: [[0, 0, 664, 169], [0, 0, 664, 169], [0, 0, 664, 169]],
	Track: [[6, 6, 52, 157], null, [6, 6, 52, 157]],
	ring: [[67, 5, 160, 159], null], lanes: [[236, 24, 220, 88], null], eight: [null, [6, 5, 344, 159]],
	Lane: [[236, 6, 220, 15], null],
	Steps: [d(237, 116), null], Rate: [d(281, 116), null], Rotate: [d(325, 116), null], 'Auto Rot': [d(369, 116), null], Swing: [d(413, 116), null],
	Tune: [d(465, 21), null], Start: [d(508, 21), null], Decay: [d(551, 21), null],
	Cutoff: [d(465, 69), null], Reso: [d(508, 69), null], Drive: [d(551, 69), null],
	Pan: [d(465, 117), null], Level: [d(508, 117), null],
	UI: [[602, 5, 56, 15], [492, 128, 60, 15], [598, 5, 60, 15]],
	Window: [[602, 22, 56, 14], [556, 128, 102, 15]],
	Rec: [[602, 38, 56, 14], null, [535, 131, 60, 15]],
	Mode: [[602, 54, 56, 30], null],
	Fill: [[602, 86, 56, 14], [360, 122, 122, 18]],
	Random: [[602, 102, 56, 14], null], Clear: [[602, 118, 56, 14], null], 'To Clip': [[602, 134, 56, 14], null],
	Pads: [null, null, [598, 131, 60, 15]],
	Launchpad: [[602, 150, 56, 14], [492, 147, 166, 15], [535, 148, 123, 15]],
	lbl_mod: [null, null, [66, 5, 120, 16]], lbl_fx: [null, null, [379, 5, 120, 16]], lbl_out: [null, null, [532, 5, 66, 16]],
	Send: [null, null, d(380, 22)], 'FX Time': [null, null, d(430, 22)], 'FX Feedbk': [null, null, d(480, 22)],
	'FX Delay': [null, null, d(380, 78)], 'FX Reverb': [null, null, d(430, 78)], 'FX Size': [null, null, d(480, 78)],
	Duck: [null, null, [383, 144, 138, 15]], outs: [null, null, [535, 24, 123, 104]],
	lbl_pat: [null, [358, 5, 120, 16]], Pattern: [null, null], pats: [null, [360, 22, 122, 94]],
	Copy: [null, [360, 144, 60, 18]], Paste: [null, [422, 144, 60, 18]],
	lbl_mac: [null, [491, 5, 120, 16]],
	'M Swing': [null, d(496, 24)], Chance: [null, d(554, 24)], 'M Rotate': [null, d(612, 24)],
	'M Cutoff': [null, d(496, 76)], 'M Decay': [null, d(554, 76)], Out: [d(551, 117), d(612, 76)]
};
for (let t = 0; t < 8; t++) R['drop' + t] = [[465, 4, 128, 14], null];
for (let s = 0; s < 4; s++) {
	const y = 27 + s * 35, n = s + 1;
	R['lbl_m' + n] = [null, null, [66, y, 52, 16]];
	if (s < 2) { R['L' + n + ' Rate'] = [null, null, [118, y, 54, 15]]; R['L' + n + ' Shape'] = [null, null, [175, y, 58, 15]]; } else R['lbl_i' + n] = [null, null, [118, y, 112, 16]];
	R['M' + n + ' To'] = [null, null, [236, y, 58, 15]]; R['M' + n + ' Amt'] = [null, null, [297, y, 44, 15]]; R['M' + n + ' On'] = [null, null, [344, y, 26, 15]];
}

// ---------- objects missing from the shared table ----------
const box = (P, text, ni, no, x, y, types, extra = {}) => P.add(Object.assign({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no,
	outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] }, extra));

function device() {
	const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: 664 });
	const LAYOUT = {};
	const place = (id, k) => {
		const [a, b, c] = R[k], o = P.get(id);
		o.varname = k;
		if (!a && !b && !c) return id;                        // a parameter without a control on the device (Pattern)
		o.presentation = 1; o.presentation_rect = a || b || c;
		if (!a || /^drop[1-7]/.test(k)) o.hidden = 1;
		LAYOUT[k] = [a, b || null, c || null];
		return id;
	};
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const p = P.panel(20 + i * 70, 940);
		if (k === 'panBG') Object.assign(P.get(p), { bgcolor: THEME.bg, rounded: 0 });
		place(p, k);
	});
	// ---------- scripts ----------
	const eng = box(P, 'v8 od_engine.js', 1, 8, 500, 400, null, { varname: 'engine' });
	const lay = box(P, 'v8 od_layout.js', 1, 0, 1500, 500);
	const lp = box(P, 'v8 od_launchpad.js', 1, 2, 1300, 400, null);
	P.link(eng, 7, lay, 0); P.link(eng, 4, lp, 0);
	const to = (src, so, text, dst, x, y) => { const o = P.obj(text, x, y); P.link(src, so, o, 0); P.link(o, 0, dst, 0); return o; };

	// ---------- buffers and start ----------
	[['---oda', 10], ['---opa', 10], ['---ost', 10]].forEach(([n], i) => box(P, 'buffer~ ' + n + ' 10 1', 1, 2, 20 + i * 140, 620, ['float', 'bang']));
	const td = P.obj('live.thisdevice', 500, 20), tb = P.obj('t b b', 500, 50), dl = P.obj('delay 250', 500, 80), ini = P.msg('init', 500, 110);
	const SM = [0, 1, 2, 3, 4, 5, 6, 7].map(t => '---os' + t);
	const MP = SM.map(n => n.replace('---os', '---om')), mb = P.msg('bufs ---oda ---opa ---ost ' + SM.concat(MP).join(' '), 600, 80);
	P.link(td, 0, tb, 0); P.link(tb, 1, mb, 0); P.link(mb, 0, eng, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, ini, 0); P.link(ini, 0, eng, 0);
	P.link(mb, 0, lp, 0);
	const di = P.obj('delay 600', 1300, 80), li = P.msg('init', 1300, 110); P.link(td, 0, di, 0); P.link(di, 0, li, 0); P.link(li, 0, lp, 0);

	// ---------- sequencer: phase of the beat, position from the host ----------
	const seq = genBox(P, fs.readFileSync(path.join(__dirname, 'sequencer.genexpr'), 'utf8'), 1, 10, 20, 400);
	const ph = box(P, 'phasor~ 4n @lock 1', 2, 1, 20, 360, ['signal']); P.link(ph, 0, seq, 0);
	P.link(eng, 2, seq, 0);
	const ps = box(P, 'plugsync~', 1, 9, 20, 200, ['int', 'int', 'int', 'float', 'list', 'float', 'float', 'int', 'int']);
	const pbt = P.obj('prepend bt', 120, 330), ppl = box(P, 'prepend play', 1, 1, 20, 330), chp = box(P, 'change', 1, 3, 20, 300, ['', 'int', 'int']);
	P.link(ps, 6, pbt, 0); P.link(pbt, 0, seq, 0); P.link(ps, 0, chp, 0); P.link(chp, 0, ppl, 0); P.link(ppl, 0, seq, 0);
	const zc = box(P, 'zl change', 2, 2, 220, 230); to(zc, 0, 'prepend timesig', eng, 220, 260); P.link(ps, 4, zc, 0);
	// (in Max alone plugsync~ has no position: to test the patch, feed these two prepend from a [transport])

	// ---------- voices ----------
	const vcode = fs.readFileSync(path.join(__dirname, 'voice.genexpr'), 'utf8');
	const rv = P.obj('route 0 1 2 3 4 5 6 7', 20, 440), rf = P.obj('route 0 1 2 3 4 5 6 7', 20, 560);
	P.link(eng, 1, rv, 0); P.link(eng, 3, rf, 0);
	const po = box(P, 'plugout~ 1 2 3 4 5 6 7 8', 8, 8, 20, 860, new Array(8).fill('signal'));   // 3-8: the pairs other tracks can take with Audio From
	const og = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const o = P.obj('*~ 0.5', 20 + i * 100, 800); P.link(o, 0, po, i); return o; });
	const fx = genBox(P, fs.readFileSync(path.join(__dirname, 'fx.genexpr'), 'utf8'), 5, 2, 900, 800);
	const bl = P.obj('+~', 900, 760), br = P.obj('+~', 980, 760);    // dry main bus: drives Duck and goes to outputs 1-2
	P.link(bl, 0, og[0], 0); P.link(br, 0, og[1], 0); P.link(bl, 0, fx, 2); P.link(br, 0, fx, 3); P.link(seq, 9, fx, 4);
	P.link(fx, 0, og[0], 0); P.link(fx, 1, og[1], 0);
	const mv = [], rb = P.obj('route rebind', 620, 500);
	P.link(eng, 4, rb, 0);
	[['dat ---oda'], ['par ---opa'], ['st ---ost']].forEach(([m], i) => { const q = P.msg(m, 620 + i * 80, 530); P.link(rb, 0, q, 0); P.link(q, 0, seq, 0); });
	for (let t = 0; t < 8; t++) {
		const x = 20 + t * 190;
		const g = genBox(P, vcode, 2, 10, x, 720);
		P.get(g).patching_rect[2] = 120;
		mv.push(g);
		P.link(seq, t, g, 0); P.link(rv, t, g, 0); P.link(seq, 8, g, 1);
		P.link(g, 0, bl, 0); P.link(g, 1, br, 0); for (let k = 2; k < 8; k++) P.link(g, k, og[k], 0); P.link(g, 8, fx, 0); P.link(g, 9, fx, 1);
		['smp ' + SM[t], 'st ---ost', 'trk ' + t].forEach((m, i) => { const q = P.msg(m, x + i * 60, 690); P.link(rb, 0, q, 0); P.link(q, 0, g, 0); });
		const b = box(P, 'buffer~ ' + SM[t] + ' 10 1', 1, 2, x, 650, ['float', 'bang']), rp = P.obj('prepend replace', x, 590), ld = P.msg('loaded ' + t, x + 100, 590);
		P.link(rf, t, rp, 0); P.link(rp, 0, b, 0); P.link(b, 1, ld, 0); P.link(ld, 0, eng, 0);
		// In Live live.drop must be a parameter of type file; it also saves the path with the set
		const dr = P.add({ maxclass: 'live.drop', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 1, legend: 'Drop sample', decodemode: 0,
			patching_rect: [x, 880, 128, 20], saved_attribute_attributes: { valueof: { parameter_longname: 'File ' + NAMES[t], parameter_shortname: 'File',
				parameter_type: 4, parameter_invisible: 1, parameter_modmode: 0 } } });
		place(dr, 'drop' + t);
		to(dr, 0, 'prepend load ' + t, eng, x, 910);
	}

	// ---------- dials ----------
	const ctl = {};
	const mk = ([name, short, min, max, init, o], x, y) => {
		const id = P.dial(name, short, min, max, init, x, y, o);
		if (o.items) Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: o.items });
		place(id, name); ctl[name] = id;
		return id;
	};
	// modulations: menus and numbers that follow the track, stored by the engine and not by Live
	const MODS = [];
	[1, 2].forEach(n => MODS.push(['L' + n + ' Rate', LFO_RATES, n === 1 ? 5 : 7], ['L' + n + ' Shape', SHAPES, 0]));
	[1, 2, 3, 4].forEach(n => MODS.push(['M' + n + ' To', TARGETS, TO0[n - 1]], ['M' + n + ' Amt'], ['M' + n + ' On']));
	const all = SEQ.concat(SND), names = all.concat(MODS), ru = box(P, 'route ' + names.map(q => key(q[0])).join(' '), 1, names.length + 1, 700, 560);
	MODS.forEach(([n, list, i0], i) => {
		const x = 1700 + (i % 4) * 120, y = 20 + Math.floor(i / 4) * 130;
		let id;
		if (list) id = P.menu(n, n, list, i0, x, y, 58, 15);
		else if (/Amt/.test(n)) { id = P.dial(n, n, -100, 100, 0, x, y, { unit: 5 }); Object.assign(P.get(id), { maxclass: 'live.numbox', patching_rect: [x, y, 44, 15] }); }
		else { id = P.toggle(n, n, 'On', 1, x, y, 26, 15); }
		P.get(id).saved_attribute_attributes.valueof.parameter_invisible = 2;
		place(id, n); ctl[n] = id;
		to(id, 0, 'prepend dial ' + key(n), eng, x, y + 30);
		const st = P.obj('prepend set', x, y + 60); P.link(ru, all.length + i, st, 0); P.link(st, 0, id, 0);
	});
	P.link(eng, 0, ru, 0);
	all.forEach((q, i) => {
		const x = 700 + (i % 8) * 110, y = 160 + Math.floor(i / 8) * 110, id = mk(q, x, y);
		to(id, 0, 'prepend dial ' + key(q[0]), eng, x, y + 56);
		const st = P.obj('prepend set', x, y + 80); P.link(ru, i, st, 0); P.link(st, 0, id, 0);
	});
	FX.forEach((q, i) => {
		const id = mk(q, 1700 + i * 90, 600), pr = P.obj('prepend ' + q[6], 1700 + i * 90, 700);
		if (q[6] === 'tb') { const zl = box(P, 'zl lookup ' + FXT.map(t => +t[1].toFixed(6)).join(' '), 2, 2, 1700, 660); P.link(id, 0, zl, 0); P.link(zl, 0, pr, 0); } else P.link(id, 0, pr, 0);
		P.link(pr, 0, fx, 0);
	});
	MACRO.forEach((q, i) => {
		const id = mk(q, 1000 + i * 70, 620), [w, p] = q[6].split(' ');
		if (w === 'out') {
			const db = P.obj('dbtoa', 1400, 700), dm = P.msg('$1 20', 1400, 730), ln = P.obj('line~', 1400, 760);
			P.link(id, 0, db, 0); P.link(db, 0, dm, 0); P.link(dm, 0, ln, 0); og.forEach(o => P.link(ln, 0, o, 1));
		} else {
			const pr = P.obj('prepend ' + p, 1000 + i * 70, 680); P.link(id, 0, pr, 0);
			(w === 'seq' ? [seq] : mv).forEach(g => P.link(pr, 0, g, 0));
			if (p === 'msw' || p === 'mrot') P.link(pr, 0, eng, 0);    // for To Clip
		}
	});

	// ---------- tabs and buttons ----------
	const tab = (name, items, w, h, lines, msg, x, vis = 0) => {
		const id = P.tab(name, name, items, 0, x, 20, w, h, vis, lines); place(id, name); ctl[name] = id;
		const pr = P.obj('prepend ' + msg, x, 60); P.link(id, 0, pr, 0);
		return pr;
	};
	P.link(tab('Track', NAMES, 52, 157, 8, 'track', 700), 0, eng, 0);
	P.link(tab('Pattern', Array.from({ length: 16 }, (_, i) => String(i + 1)), 122, 94, 4, 'pattern', 800), 0, eng, 0);
	const md = tab('Mode', ['Meter', 'Divide'], 56, 32, 2, 'mode', 900); P.link(md, 0, eng, 0); P.link(md, 0, lp, 0);
	const ln = tab('Lane', ['Vel', 'Prob', 'Time', 'Rat', 'Pitch', 'Cut', 'Pan', 'Cond'], 220, 15, 1, 'lane', 1000);
	P.get(ctl.Lane).fontsize = 9;
	const ui = tab('UI', ['A', 'B', 'C'], 56, 15, 1, 'layout', 1100); P.link(ui, 0, lay, 0); P.link(ui, 0, lp, 0);
	const fl = P.toggle('Fill', 'Fill', 'Fill', 0, 1200, 20, 56, 15); place(fl, 'Fill'); ctl.Fill = fl;
	to(fl, 0, 'prepend filling', eng, 1200, 60);
	[['Duck', 'Duck', 'duk', fx, 0], ['Rec', 'Rec', 'recording', eng, 1], ['Pads', 'Pads play', 'pads', lp, 1]].forEach(([n, text, m, dst, vis], i) => {
		const id = P.toggle(n, n, text, 0, 1700 + i * 90, 760, 56, 15); place(id, n); ctl[n] = id;
		P.get(id).saved_attribute_attributes.valueof.parameter_invisible = vis;
		to(id, 0, 'prepend ' + m, dst, 1700 + i * 90, 790);
	});
	const button = (name, msg, dst, x) => {
		const id = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: name, texton: name, patching_rect: [x, 130, 56, 15] });
		place(id, name);
		const b = P.obj('t b', x, 160), m = P.msg(msg, x, 185); P.link(id, 0, b, 0); P.link(b, 0, m, 0); P.link(m, 0, dst, 0);
	};
	button('Random', 'random', eng, 1300); button('Clear', 'clear', eng, 1370); button('Copy', 'copy', eng, 1440); button('Paste', 'paste', eng, 1510); button('To Clip', 'toclip', eng, 1650);
	const lo = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 1400, 20, 56, 15); place(lo, 'Launchpad');
	P.get(lo).saved_attribute_attributes.valueof.parameter_invisible = 1;
	P.get(lo).fontsize = 9;
	to(lo, 0, 'prepend enable', lp, 1400, 60);
	// controls changed by the displays and by the Launchpad: these do output
	const rk = P.obj('route Track Pattern Mode UI Fill Pads Rec', 1300, 460);
	P.link(eng, 6, rk, 0); P.link(lp, 1, rk, 0); P.link(lp, 0, eng, 0);
	['Track', 'Pattern', 'Mode', 'UI', 'Fill', 'Pads', 'Rec'].forEach((n, i) => P.link(rk, i, ctl[n], 0));

	// ---------- displays ----------
	const vb = P.msg('bufs ---oda ---opa ---ost', 900, 400); P.link(tb, 1, vb, 0);
	const display = (Q, file, w, h, mode, x, y) => {
		const id = Q.v8ui(file, 1, x, y, w, h);
		return [id, mode];
	};
	[['ring', 160, 159, 'one 0'], ['lanes', 220, 88, 'lane 0'], ['eight', 344, 159, 'eight 1'], ['pats', 122, 94, 'pats 1'], ['outs', 123, 104, 'outs 2']].forEach(([n, w, h, m], i) => {
		const [id] = display(P, 'od_view.js', w, h, m, 700 + i * 200, 760); place(id, n);
		const vm = P.msg('view ' + m, 1000 + i * 100, 430); P.link(td, 0, vm, 0); P.link(vm, 0, id, 0);
		P.link(vb, 0, id, 0); P.link(eng, 4, id, 0); P.link(ln, 0, id, 0); P.link(ui, 0, id, 0); P.link(id, 0, eng, 0);
	});
	// the window with the eight concentric orbits
	const W = new Patcher([120, 120, 660, 520], { openinpresentation: 1, toolbarvisible: 0, enablehscroll: 0, enablevscroll: 0, bgcolor: [0.1, 0.1, 0.1, 1], editing_bgcolor: [0.1, 0.1, 0.1, 1], title: 'OrbitDrum' });
	const wi = W.add({ maxclass: 'inlet', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [20, 20, 30, 30], index: 1, comment: '' });
	const wo = W.add({ maxclass: 'outlet', numinlets: 1, numoutlets: 0, patching_rect: [20, 640, 30, 30], index: 1, comment: '' });
	const wv = W.v8ui('od_view.js', 1, 20, 80, 660, 520);
	Object.assign(W.get(wv), { presentation: 1, presentation_rect: [0, 0, 660, 520] });
	W.link(wi, 0, wv, 0); W.link(wv, 0, wo, 0);
	const wl = W.obj('loadbang', 300, 20), wm = W.msg('window flags float, window flags nogrow, window exec', 300, 50);
	const wt = W.add({ maxclass: 'newobj', text: 'thispatcher', numinlets: 1, numoutlets: 2, outlettype: ['', ''], patching_rect: [300, 600, 70, 22] });
	W.link(wl, 0, wm, 0); W.link(wm, 0, wt, 0);
	const win = P.add({ maxclass: 'newobj', text: 'p OrbitDrum', numinlets: 1, numoutlets: 1, outlettype: [''], patching_rect: [1500, 800, 90, 22], varname: 'win', patcher: W.toJSON().patcher });
	const vw = P.msg('view big -1', 1300, 430); P.link(td, 0, vw, 0); P.link(vw, 0, win, 0); P.link(vb, 0, win, 0); P.link(eng, 4, win, 0); P.link(win, 0, eng, 0);
	const pc = box(P, 'pcontrol', 1, 1, 1500, 770); P.link(pc, 0, win, 0);
	button('Window', 'open', pc, 1580);

	// ---------- MIDI notes C1-G1 play the tracks ----------
	const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50); P.link(mi, 0, mp, 0); to(mp, 0, 'prepend note', eng, 20, 80);

	// ---------- storage ----------
	const pa = P.add({ maxclass: 'newobj', text: 'pattr od_store', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [500, 480, 100, 22], varname: 'od_store',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Patterns', parameter_shortname: 'Patterns', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(eng, 5, pa, 0); to(pa, 0, 'prepend restore', eng, 500, 510);

	[['lbl_pat', 'Pattern', TEALT], ['lbl_mac', 'Macro', PURPLE], ['lbl_mod', 'Modulation', PURPLE], ['lbl_fx', 'Effects', TEALT], ['lbl_out', 'Outputs', GREY],
		...SRC.map((s, i) => ['lbl_m' + (i + 1), s, [AMBER, TEALT, PURPLE, [0.52, 0.72, 0.92, 1]][i]]), ['lbl_i3', 'new value per hit', GREY], ['lbl_i4', 'of each hit', GREY]]
		.forEach(([k, t, c], i) => place(P.comment(t, 1200, 900 + i * 24, 120, { textcolor: c }), k));
	// v3: buffers of the darker copies of the samples, and the parameters of every track for automation
	MP.forEach((n, t) => { box(P, 'buffer~ ' + n + ' 10 1', 1, 2, 2200, 20 + t * 30, ['float', 'bang']); const q = P.msg('mips ' + n, 2400, 20 + t * 30); P.link(rb, 0, q, 0); P.link(q, 0, mv[t], 0); });
	NAMES.forEach((tn, t) => all.concat([['Mute', 'Mute', 0, 1, 0, { items: ['off', 'on'] }]]).forEach(([n, short, min, max, init, o], i, l) => {
		const x = 2200 + i * 110, y = 300 + t * 110, id = P.dial(tn + ' ' + n, tn + ' ' + short, min, max, init, x, y, o);
		if (o.items) Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: o.items });
		to(id, 0, 'prepend tp ' + (t * l.length + i), eng, x, y + 56);
	}));
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, l], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: l }; });
	applyTheme(P);
	P.boxes.map(b => b.box).filter(b => b.maxclass === 'live.numbox').forEach(b => Object.assign(b, { textcolor: THEME.value, activebgcolor: THEME.ctrl, bordercolor: THEME.ctrl, focusbordercolor: THEME.amber, tricolor: THEME.amber }));
	return [P, LAYOUT];
}

const [P, LAYOUT] = device();
writeAmxd(C, P);
for (const f of ['engine', 'view', 'launchpad', 'layout']) {
	let s = fs.readFileSync(path.join(__dirname, 'templates', f + '.js'), 'utf8').replace(/\r\n/g, '\n');
	if (f === 'layout') s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' +
		Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n};\n// </LAYOUT>');
	fs.writeFileSync(path.join(DIR, 'od_' + f + '.js'), s, 'utf8');
}
console.log(C.name + ': scripts written, layout table ' + Object.keys(LAYOUT).length + ' objects');
