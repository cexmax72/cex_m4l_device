// genera_device.js - cex_audio_Shatter. Usage: node genera_device.js
// Writes the device, the engine (shatter.genexpr, from engine_src.js) and the scripts (from templates/). The patcher
// builder is shared with cex_instr_TideOsc/other/genera_device.js, the MIDI From part with the audio effects.
// WARNING: it overwrites the generated files. If you edit the device by hand in Max, do not run it again.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox } = require('../../cex_instr_TideOsc/other/genera_device.js');
const MF = require('../../cex_audio_Filter/other/midifrom.js');
const ENG = require('./engine_src.js');

const DIR = path.resolve(__dirname, '..'), NAME = 'cex_audio_Shatter', W = 664;
const AMBER = [0.941, 0.663, 0.294, 1], BTN = [0.2, 0.212, 0.235, 1], BG = [0.125, 0.133, 0.149, 1], TXT = [0.73, 0.74, 0.76, 1];
const RATES = [['1/32', 0.125], ['1/16T', 1 / 6], ['1/16', 0.25], ['1/8T', 1 / 3], ['1/8', 0.5], ['1/4', 1]];
const both = r => [r, r], setup = r => [r, null, 1];
// varname -> [rect in A, rect in B, only in the page Setup]
const LAYOUT = {
	Steps: [[236, 3, 56, 15], null], Rate: [[295, 3, 48, 15], null], 'Mix num': [[372, 3, 46, 15], null],
	Pattern: [null, [4, 3, 55, 15]], Launchpad: both([542, 3, 66, 15]), UI: both([611, 3, 50, 15]),
	mtype: setup([554, 39, 102, 16]), mchan: setup([554, 57, 102, 16]), Trigger: setup([554, 75, 102, 15]), Quantize: setup([554, 93, 102, 15]),
	Loop: setup([554, 111, 102, 15]), Seed: setup([554, 129, 102, 15]), Level: setup([554, 146, 102, 15])
};
const BANKS = [
	['Effect', ['Param 1', 'Param 2', 'Param 3', 'Param 4', 'FX Filter', 'FX Pan', 'FX Volume', 'FX Mix']],
	['Play', ['Scene', 'Chance', 'Chaos', 'Filter', 'Mix', 'Steps', 'Rate', 'Level']],
	['Punch 1', ENG.FX.slice(0, 8).map(n => 'Punch ' + n)],
	['Punch 2', ENG.FX.slice(8).map(n => 'Punch ' + n).concat(['Pattern', 'Loop', 'Trigger', 'Quantize', 'Seed'])]
];

const box = (P, text, ni, no, x, y, types, extra = {}) => P.add(Object.assign({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no,
	outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] }, extra));

function device() {
	const P = new Patcher([60, 80, 1500, 1000], { openinpresentation: 1, devicewidth: W });
	const place = (id, k) => {
		const r = LAYOUT[k], o = P.get(id);
		o.varname = k;
		if (!r) return id;                                    // a parameter without a control on the device
		o.presentation = 1; o.presentation_rect = r[0] || r[1];
		if (!r[0] || r[2]) o.hidden = 1;
		return id;
	};
	const to = (src, so, text, dst, x, y, di = 0) => { const o = P.obj(text, x, y); P.link(src, so, o, 0); P.link(o, 0, dst, di); return o; };

	// ---------- sound ----------
	const pi = box(P, 'plugin~', 2, 2, 20, 300, ['signal', 'signal']), po = P.obj('plugout~', 20, 500);
	const eng = genBox(P, fs.readFileSync(path.join(__dirname, 'shatter.genexpr'), 'utf8'), 3, 2, 20, 420);
	P.link(pi, 0, eng, 0); P.link(pi, 1, eng, 1); P.link(eng, 0, po, 0); P.link(eng, 1, po, 1);
	const ph = box(P, 'phasor~ 4n @lock 1', 2, 1, 200, 300, ['signal']); P.link(ph, 0, eng, 2);
	const js = box(P, 'v8 sh_engine.js', 1, 6, 500, 400, null, { varname: 'engine' });
	const lay = box(P, 'v8 sh_layout.js', 1, 0, 1200, 500), lp = box(P, 'v8 sh_launchpad.js', 1, 2, 1000, 400);
	P.link(js, 0, eng, 0); P.link(js, 5, lay, 0); P.link(js, 2, lp, 0); P.link(lp, 0, js, 0);
	// position, tempo and transport from the host
	const ps = box(P, 'plugsync~', 1, 9, 200, 60, ['int', 'int', 'int', 'float', 'list', 'float', 'float', 'int', 'int']);
	const chp = box(P, 'change', 1, 3, 200, 100, ['', 'int', 'int']), cht = box(P, 'change 0.', 1, 3, 330, 100, ['', 'int', 'int']), zc = box(P, 'zl change', 2, 2, 440, 100);
	P.link(ps, 0, chp, 0); to(chp, 0, 'prepend play', eng, 200, 130); P.link(ps, 5, cht, 0); to(cht, 0, 'prepend tempo', eng, 330, 130);
	to(ps, 6, 'prepend bt', eng, 260, 160); P.link(ps, 4, zc, 0); to(zc, 0, 'prepend timesig', js, 440, 130);

	// ---------- buffers and start ----------
	['---shd', '---shp', '---shs'].forEach((n, i) => box(P, 'buffer~ ' + n + ' 10 1', 1, 2, 20 + i * 140, 620, ['float', 'bang']));
	const td = P.obj('live.thisdevice', 500, 20), tb = P.obj('t b b', 500, 50), dl = P.obj('delay 200', 500, 80), ini = P.msg('init', 500, 110);
	const mb = P.msg('bufs ---shd ---shp', 600, 80), vb = P.msg('bufs ---shs', 760, 80);
	P.link(td, 0, tb, 0); P.link(tb, 1, mb, 0); P.link(tb, 1, vb, 0); P.link(mb, 0, js, 0); P.link(vb, 0, lp, 0); P.link(tb, 0, dl, 0); P.link(dl, 0, ini, 0); P.link(ini, 0, js, 0);
	const di = P.obj('delay 600', 1000, 80), li = P.msg('init', 1000, 110); P.link(td, 0, di, 0); P.link(di, 0, li, 0); P.link(li, 0, lp, 0);
	const rb = P.obj('route rebind', 620, 470); P.link(js, 2, rb, 0);
	['dat ---shd', 'par ---shp', 'st ---shs'].forEach((m, i) => { const q = P.msg(m, 620 + i * 90, 500); P.link(rb, 0, q, 0); P.link(q, 0, eng, 0); });

	// ---------- display ----------
	const view = P.v8ui('sh_view.js', 3, 700, 700, W, 169);
	Object.assign(P.get(view), { presentation: 1, presentation_rect: [0, 0, W, 169], varname: 'view' });
	P.link(js, 2, view, 0); P.link(vb, 0, view, 0); P.link(view, 0, js, 0); P.link(view, 2, lay, 0);

	// ---------- parameters ----------
	const ctl = {}; let n = 0;
	const at = () => { const i = n++; return [20 + (i % 13) * 110, 1000 + Math.floor(i / 13) * 130]; };
	const both2 = (id, name, dsts, scale) => {               // value -> "prepend name" -> destinations
		const [x, y] = P.get(id).patching_rect; let s = id;
		if (scale) { s = P.obj('* ' + scale, x, y + 52); P.link(id, 0, s, 0); }
		const p = P.obj('prepend ' + name, x, y + 76); P.link(s, 0, p, 0); dsts.forEach(q => P.link(p, 0, q, 0));
	};
	const dial = (name, short, min, max, init, o = {}) => { const [x, y] = at(), id = P.dial(name, short, min, max, init, x, y, o); ctl[name] = id; return place(id, name); };
	const num = id => Object.assign(P.get(id), { maxclass: 'live.numbox', themed: true, patching_rect: P.get(id).patching_rect.slice(0, 2).concat([56, 15]) });
	const units = (id, u) => Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_unitstyle: 9, parameter_units: u });

	// the eight values of the selected effect
	['Param 1', 'Param 2', 'Param 3', 'Param 4', 'FX Filter', 'FX Pan', 'FX Volume', 'FX Mix'].forEach((nm, i) => {
		const id = dial(nm, nm.replace('Param', 'P').replace('FX ', ''), 0, 100, 50, { unit: 5 });
		both2(id, 'dial ' + i, [js], '0.01');
	});
	const ru = P.obj('route 0 1 2 3 4 5 6 7', 500, 560); P.link(js, 1, ru, 0);
	for (let i = 0; i < 8; i++) { const id = ctl[BANKS[0][1][i]], [x] = P.get(id).patching_rect, m = P.obj('* 100.', x, 930), s = P.obj('prepend set', x, 960); P.link(ru, i, m, 0); P.link(m, 0, s, 0); P.link(s, 0, id, 0); }

	const sc = dial('Scene', 'Scene', 1, 16, 1, { int: true, unit: 0 });
	const sm = P.obj('- 1', 1200, 900); P.link(sc, 0, sm, 0);
	{ const a = P.obj('prepend sc', 1200, 925), b = P.obj('prepend scene', 1280, 925); P.link(sm, 0, a, 0); P.link(a, 0, eng, 0); P.link(sm, 0, b, 0); P.link(b, 0, js, 0); }
	[['Chance', 'chance', 100, 0], ['Chaos', 'chaos', 0, 1], ['Filter', 'mfil', 100, 2], ['Mix', 'mixp', 100, 3]].forEach(([nm, g, init, i]) => {
		const id = dial(nm, nm, 0, 100, init, { unit: 5 }); both2(id, g, [eng], '0.01'); both2(id, 'macro ' + i, [view], '0.01');
	});
	// Mix also has a number in the layout A: it shows and moves the same parameter
	{
		const [x, y] = at(), b = P.add({ maxclass: 'live.numbox', themed: true, numinlets: 1, numoutlets: 2, outlettype: ['', 'float'], parameter_enable: 1, patching_rect: [x, y, 62, 15],
			saved_attribute_attributes: { valueof: P.valueof('Mix num', 'Mix', 0, 0, 100, 100, 5, { parameter_invisible: 2 }) } });
		place(b, 'Mix num'); P.link(b, 0, ctl.Mix, 0); const s = P.obj('prepend set', x, y + 40); P.link(ctl.Mix, 0, s, 0); P.link(s, 0, b, 0);
	}
	const st = dial('Steps', 'Steps', 1, 16, 16, { int: true, unit: 0 }); num(st); units(st, '%d steps'); both2(st, 'steps', [eng, view, lp]);
	const seed = dial('Seed', 'Seed', 0, 127, 1, { int: true, unit: 0 }); num(seed); both2(seed, 'seed', [eng]);
	const lev = dial('Level', 'Level', -70, 6, 0, { unit: 4 }); num(lev);
	{ const [x, y] = P.get(lev).patching_rect, a = P.obj('dbtoa', x, y + 52), b = P.obj('prepend lev', x, y + 76); P.link(lev, 0, a, 0); P.link(a, 0, b, 0); P.link(b, 0, eng, 0); }
	const menu = (name, items, init, w) => { const [x, y] = at(), id = P.menu(name, name, items, init, x, y, w, 15); ctl[name] = id; return place(id, name); };
	const rate = menu('Rate', RATES.map(r => r[0]), 2, 48), zl = box(P, 'zl lookup ' + RATES.map(r => +r[1].toFixed(9)).join(' '), 2, 2, 1200, 960); P.link(rate, 0, zl, 0); to(zl, 0, 'prepend stb', eng, 1200, 985);
	both2(menu('Quantize', ['Off', '1/4', '1 Bar', '2 Bars', '4 Bars'], 2, 102), 'quant', [js]);
	const tab = (name, items, w) => { const [x, y] = at(), id = P.tab(name, name, items, 0, x, y, w, 15); ctl[name] = id; return place(id, name); };
	both2(tab('Trigger', ['Latch', 'Gate'], 102), 'gated', [eng]);
	const ui = tab('UI', ['A', 'B'], 50); both2(ui, 'layout', [lay, view, lp]); P.get(ui).saved_attribute_attributes.valueof.parameter_invisible = 1;
	const tog = (name, text, init, vis = 0) => { const [x, y] = at(), id = P.toggle(name, name, text, init, x, y, 60, 15); ctl[name] = id; P.get(id).saved_attribute_attributes.valueof.parameter_invisible = vis; return place(id, name); };
	both2(tog('Loop', 'Loop', 1), 'loop', [eng]);
	both2(tog('Pattern', 'Pattern', 1), 'pat', [eng, view, lp]);
	both2(tog('Launchpad', 'Launchpad', 0, 1), 'enable', [lp]);
	ENG.FX.forEach((f, k) => { const id = tog('Punch ' + f, f, 0); both2(id, 'pu' + k, [eng]); both2(id, 'punch ' + k, [view, lp]); });

	// controls changed by the display, the Launchpad and the notes: these do output. The scene goes 0-15 -> 1-16
	const names = ['Scene', 'UI', 'Pattern', 'Chance', 'Chaos', 'Filter', 'Mix', 'Punch'], rk = P.obj('route ' + names.join(' '), 1000, 460);
	P.link(js, 4, rk, 0); P.link(view, 1, rk, 0); P.link(lp, 1, rk, 0);
	names.forEach((nm, i) => {
		if (nm === 'Scene') { const p = P.obj('+ 1', 1000, 490); P.link(rk, i, p, 0); P.link(p, 0, sc, 0); }
		else if (nm === 'Punch') { const r2 = P.obj('route ' + ENG.FX.join(' '), 1100, 490); P.link(rk, i, r2, 0); ENG.FX.forEach((f, k) => P.link(r2, k, ctl['Punch ' + f], 0)); }
		else if (nm === 'UI' || nm === 'Pattern') P.link(rk, i, ctl[nm], 0);
		else { const m = P.obj('* 100.', 1000 + i * 60, 520); P.link(rk, i, m, 0); P.link(m, 0, ctl[nm], 0); }
	});

	// ---------- notes of another track choose the scene ----------
	P.link(MF.build(P, place, 1500, 20), 0, js, 0);

	// ---------- storage ----------
	const pa = P.add({ maxclass: 'newobj', text: 'pattr sh_store', numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [500, 480, 100, 22], varname: 'sh_store',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Scenes', parameter_shortname: 'Scenes', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(js, 3, pa, 0); to(pa, 0, 'prepend restore', js, 500, 510);

	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	BANKS.forEach(([nm, l], i) => { P.opts.parameters.parameterbanks[String(i)] = { index: i, name: nm, parameters: l.concat(new Array(8).fill('-')).slice(0, 8) }; });
	applyTheme(P);
	for (const { box: b } of P.boxes) if (/^(live\.(tab|text|menu|numbox)|umenu)$/.test(b.maxclass)) {
		Object.assign(b, { fontsize: 9.5, bgcolor: BTN, activebgcolor: BTN, textcolor: TXT, activetextcolor: TXT, bordercolor: BTN, focusbordercolor: AMBER });
		if (/tab|text/.test(b.maxclass)) Object.assign(b, { bgoncolor: AMBER, activebgoncolor: AMBER });
		if (b.maxclass === 'umenu') b.bgfillcolor_color = BTN;
	}
	// the controls stand in front of the display: the first box is the one on top
	const v = P.boxes.findIndex(b => b.box.id === view); P.boxes.push(P.boxes.splice(v, 1)[0]);
	return P;
}

function writeAmxd(P) {
	require('../../versioni.js').stamp(P, NAME, DIR);
	const text = JSON.stringify(P.toJSON(), null, '\t') + '\n', json = Buffer.from(text + '\0', 'utf8');
	const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	fs.writeFileSync(path.join(DIR, NAME + '.amxd'), Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from('aaaa'), Buffer.from('meta'), u32(4), u32(0), Buffer.from('ptch'), u32(json.length), json]));
	fs.writeFileSync(path.join(DIR, '_debug_' + NAME + '.maxpat'), text, 'utf8');
	console.log(NAME + ': ' + P.boxes.length + ' boxes, ' + P.lines.length + ' lines');
}

fs.writeFileSync(path.join(__dirname, 'shatter.genexpr'), ENG.code(), 'utf8');
writeAmxd(device());
for (const f of ['engine', 'view', 'launchpad', 'layout']) {
	const cfg = { engine: 'const DIVB = ' + JSON.stringify(ENG.DIVS.map(d => d[1])) + ';', view: 'const DIVN = ' + JSON.stringify(ENG.DIVS.map(d => d[0])) + ';' }[f];
	let s = fs.readFileSync(path.join(__dirname, 'templates', f + '.js'), 'utf8').replace(/\r\n/g, '\n');
	if (cfg) s = s.replace(/\/\/ <CONFIG>[\s\S]*\/\/ <\/CONFIG>/, () => '// <CONFIG> (written by other/genera_device.js)\n' + cfg + '\n// </CONFIG>');
	if (f === 'layout') s = s.replace(/\/\/ <LAYOUT>[\s\S]*\/\/ <\/LAYOUT>/, () => '// <LAYOUT>\nconst LAYOUT = {\n' +
		Object.entries(LAYOUT).map(([k, v]) => '\t' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n};\n// </LAYOUT>');
	fs.writeFileSync(path.join(DIR, 'sh_' + f + '.js'), s, 'utf8');
}
