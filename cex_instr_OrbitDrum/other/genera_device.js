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
	['Pan', 'Pan', -1, 1, 0, {}], ['Level', 'Level', -70, 6, 0, { unit: 4 }]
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
	['Play', ['Track', 'Pattern', 'Fill', 'Mode', 'M Swing', 'M Rotate', 'Out', 'Lane']]
];
const d = (x, y) => [x, y, 42, 48];
// varname -> [layout A, layout B]
const R = {
	panTrk: [[3, 3, 58, 163], null], panRing: [[64, 3, 166, 163], null], panSeq: [[233, 3, 226, 163], null],
	panSnd: [[462, 3, 134, 163], null], panCtl: [[599, 3, 62, 163], null],
	panB1: [null, [3, 3, 350, 163]], panB2: [null, [356, 3, 130, 163]], panB3: [null, [489, 3, 172, 163]],
	panBG: [[0, 0, 664, 169], [0, 0, 664, 169]],
	Track: [[6, 6, 52, 157], null],
	ring: [[67, 5, 160, 159], null], lanes: [[236, 24, 220, 88], null], eight: [null, [6, 5, 344, 159]],
	Lane: [[236, 6, 220, 15], null],
	Steps: [d(237, 116), null], Rate: [d(281, 116), null], Rotate: [d(325, 116), null], 'Auto Rot': [d(369, 116), null], Swing: [d(413, 116), null],
	Tune: [d(465, 21), null], Start: [d(508, 21), null], Decay: [d(551, 21), null],
	Cutoff: [d(465, 69), null], Reso: [d(508, 69), null], Drive: [d(551, 69), null],
	Pan: [d(465, 117), null], Level: [d(508, 117), null],
	UI: [[602, 6, 56, 15], [492, 128, 60, 15]],
	Window: [[602, 24, 56, 15], [556, 128, 102, 15]],
	Mode: [[602, 43, 56, 32], null],
	Fill: [[602, 79, 56, 15], [360, 122, 122, 18]],
	Random: [[602, 98, 56, 15], null], Clear: [[602, 116, 56, 15], null],
	Launchpad: [[602, 148, 56, 15], [492, 147, 166, 15]],
	lbl_pat: [null, [358, 5, 120, 16]], Pattern: [null, null], pats: [null, [360, 22, 122, 94]],
	Copy: [null, [360, 144, 60, 18]], Paste: [null, [422, 144, 60, 18]],
	lbl_mac: [null, [491, 5, 120, 16]],
	'M Swing': [null, d(496, 24)], Chance: [null, d(554, 24)], 'M Rotate': [null, d(612, 24)],
	'M Cutoff': [null, d(496, 76)], 'M Decay': [null, d(554, 76)], Out: [d(551, 117), d(612, 76)]
};
for (let t = 0; t < 8; t++) R['drop' + t] = [[465, 4, 128, 14], null];

// ---------- objects missing from the shared table ----------
const box = (P, text, ni, no, x, y, types, extra = {}) => P.add(Object.assign({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no,
	outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] }, extra));

function device() {
	const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: 664 });
	const LAYOUT = {};
	const place = (id, k) => {
		const [a, b] = R[k], o = P.get(id);
		o.varname = k;
		if (!a && !b) return id;                        // a parameter without a control on the device (Pattern)
		o.presentation = 1; o.presentation_rect = a || b;
		if (!a || /^drop[1-7]/.test(k)) o.hidden = 1;
		LAYOUT[k] = [a, b];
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
	const mb = P.msg('bufs ---oda ---opa ---ost ' + SM.join(' '), 600, 80);
	P.link(td, 0, tb, 0); P.link(tb, 1, mb, 0); P.link(mb, 0, eng, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, ini, 0); P.link(ini, 0, eng, 0);
	P.link(mb, 0, lp, 0);
	const di = P.obj('delay 600', 1300, 80), li = P.msg('init', 1300, 110); P.link(td, 0, di, 0); P.link(di, 0, li, 0); P.link(li, 0, lp, 0);

	// ---------- sequencer: phase of the beat, position from the host ----------
	const seq = genBox(P, fs.readFileSync(path.join(__dirname, 'sequencer.genexpr'), 'utf8'), 1, 8, 20, 400);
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
	const oL = P.obj('*~ 0.5', 20, 800), oR = P.obj('*~ 0.5', 120, 800), po = P.obj('plugout~ 1 2', 20, 860);
	P.link(oL, 0, po, 0); P.link(oR, 0, po, 1);
	const mv = [], rb = P.obj('route rebind', 620, 500);
	P.link(eng, 4, rb, 0);
	[['dat ---oda'], ['par ---opa'], ['st ---ost']].forEach(([m], i) => { const q = P.msg(m, 620 + i * 80, 530); P.link(rb, 0, q, 0); P.link(q, 0, seq, 0); });
	for (let t = 0; t < 8; t++) {
		const x = 20 + t * 190;
		const g = genBox(P, vcode, 1, 2, x, 720);
		P.get(g).patching_rect[2] = 120;
		mv.push(g);
		P.link(seq, t, g, 0); P.link(rv, t, g, 0); P.link(g, 0, oL, 0); P.link(g, 1, oR, 0);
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
	const all = SEQ.concat(SND), ru = box(P, 'route ' + all.map(q => key(q[0])).join(' '), 1, all.length + 1, 700, 560);
	P.link(eng, 0, ru, 0);
	all.forEach((q, i) => {
		const x = 700 + (i % 8) * 110, y = 160 + Math.floor(i / 8) * 110, id = mk(q, x, y);
		to(id, 0, 'prepend dial ' + key(q[0]), eng, x, y + 56);
		const st = P.obj('prepend set', x, y + 80); P.link(ru, i, st, 0); P.link(st, 0, id, 0);
	});
	MACRO.forEach((q, i) => {
		const id = mk(q, 1000 + i * 70, 620), [w, p] = q[6].split(' ');
		if (w === 'out') {
			const db = P.obj('dbtoa', 1400, 700), dm = P.msg('$1 20', 1400, 730), ln = P.obj('line~', 1400, 760);
			P.link(id, 0, db, 0); P.link(db, 0, dm, 0); P.link(dm, 0, ln, 0); P.link(ln, 0, oL, 1); P.link(ln, 0, oR, 1);
		} else {
			const pr = P.obj('prepend ' + p, 1000 + i * 70, 680); P.link(id, 0, pr, 0);
			(w === 'seq' ? [seq] : mv).forEach(g => P.link(pr, 0, g, 0));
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
	const ln = tab('Lane', ['Vel', 'Prob', 'Time', 'Rat', 'Pitch', 'Cut', 'Pan'], 220, 15, 1, 'lane', 1000);
	const ui = tab('UI', ['A', 'B'], 56, 15, 1, 'layout', 1100); P.link(ui, 0, lay, 0); P.link(ui, 0, lp, 0);
	const fl = P.toggle('Fill', 'Fill', 'Fill', 0, 1200, 20, 56, 15); place(fl, 'Fill'); ctl.Fill = fl;
	to(fl, 0, 'prepend filling', eng, 1200, 60);
	const button = (name, msg, dst, x) => {
		const id = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: name, texton: name, patching_rect: [x, 130, 56, 15] });
		place(id, name);
		const b = P.obj('t b', x, 160), m = P.msg(msg, x, 185); P.link(id, 0, b, 0); P.link(b, 0, m, 0); P.link(m, 0, dst, 0);
	};
	button('Random', 'random', eng, 1300); button('Clear', 'clear', eng, 1370); button('Copy', 'copy', eng, 1440); button('Paste', 'paste', eng, 1510);
	const lo = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 1400, 20, 56, 15); place(lo, 'Launchpad');
	P.get(lo).saved_attribute_attributes.valueof.parameter_invisible = 1;
	P.get(lo).fontsize = 9;
	to(lo, 0, 'prepend enable', lp, 1400, 60);
	// controls changed by the displays and by the Launchpad: these do output
	const rk = P.obj('route Track Pattern Mode UI Fill', 1300, 460);
	P.link(eng, 6, rk, 0); P.link(lp, 1, rk, 0); P.link(lp, 0, eng, 0);
	['Track', 'Pattern', 'Mode', 'UI', 'Fill'].forEach((n, i) => P.link(rk, i, ctl[n], 0));

	// ---------- displays ----------
	const vb = P.msg('bufs ---oda ---opa ---ost', 900, 400); P.link(tb, 1, vb, 0);
	const display = (Q, file, w, h, mode, x, y) => {
		const id = Q.v8ui(file, 1, x, y, w, h);
		return [id, mode];
	};
	[['ring', 160, 159, 'one 0'], ['lanes', 220, 88, 'lane 0'], ['eight', 344, 159, 'eight 1'], ['pats', 122, 94, 'pats 1']].forEach(([n, w, h, m], i) => {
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

	[['lbl_pat', 'Pattern', TEALT], ['lbl_mac', 'Macro', PURPLE]].forEach(([k, t, c], i) => place(P.comment(t, 1200, 900 + i * 24, 120, { textcolor: c }), k));
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([n, l], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: l }; });
	applyTheme(P);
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
