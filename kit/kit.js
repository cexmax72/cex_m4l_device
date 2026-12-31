// kit.js - builds the devices made from one description: instruments (eight gen~ voices or one engine), audio effects
// (gen~ or gen~ inside pfft~) and MIDI effects (a v8 script). Used by the other/genera_device.js of each device:
//   require('../../kit/kit.js').build({ ... })
// The description gives controls, groups, displays and Launchpad; places, wiring, snapshots, Roto banks and layouts are made here.
// WARNING: it overwrites the generated files. Edit the description or the templates, never the .amxd.
'use strict';
const fs = require('fs');
const path = require('path');
const { Patcher, THEME, applyTheme, genBox } = require('../cex_instr_TideOsc/other/genera_device.js');

const ROOT = path.resolve(__dirname, '..');
const COL = { p: [0.56, 0.53, 0.91, 1], b: [0.37, 0.69, 0.86, 1], o: THEME.amber, t: [0.18, 0.7, 0.55, 1], g: [0.6, 0.6, 0.62, 1], x: [0.55, 0.55, 0.55, 1] };
const key = n => n.replace(/[ >]/g, '_');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const T = f => rd(path.join(__dirname, 'templates', f + '.js'));
const J = JSON.stringify;
const rep = (s, m) => { for (const k in m) s = s.split(k).join(m[k]); return s; };

// ---------- short forms for the controls: [name, kind, short name, ..., options] ----------
const dial = (name, min, max, init, o = {}) => [name, 'dial', o.short || name, min, max, init, o];
const K = {
	dial,
	int: (name, min, max, init, o = {}) => dial(name, min, max, init, { int: 1, unit: 0, ...o }),
	pct: (name, init, o = {}) => dial(name, 0, 1, init, { units: '%.2f', ...o }),
	ms: (name, min, max, init, o = {}) => dial(name, min, max, init, { unit: 2, exp: 3, mul: 0.001, ...o }),
	hz: (name, min, max, init, o = {}) => dial(name, min, max, init, { unit: 3, exp: 4, ...o }),
	db: (name, min, max, init, o = {}) => dial(name, min, max, init, { unit: 4, ...o }),
	st: (name, min, max, init, o = {}) => dial(name, min, max, init, { unit: 7, ...o }),
	menu: (name, items, init, o = {}) => [name, 'menu', o.short || name, items, init, o],
	tab: (name, items, init, o = {}) => [name, 'tab', o.short || name, items, init, o],
	tog: (name, init, o = {}) => [name, 'toggle', o.short || name, o.text || name, init, o],
	enum: (name, items, init, o = {}) => [name, 'enum', o.short || name, items, init, o]
};
const DIVS = [['1/64', 0.0625], ['1/32', 0.125], ['1/16T', 1 / 6], ['1/16', 0.25], ['1/8T', 1 / 3], ['1/8', 0.5], ['1/4T', 2 / 3], ['1/4', 1], ['1/2', 2], ['1 bar', 4]];
K.div = (name, init, o = {}) => K.enum(name, DIVS.map(d => d[0]), init, { look: DIVS.map(d => d[1]), ...o });
// controls that every instrument has
K.amp = (a = 5, d = 600, s = 0.7, r = 500) => [K.ms('Attack', 1, 10000, a, { to: 'att', color: 'b', exp: 4 }), K.ms('Decay', 5, 20000, d, { to: 'dca', color: 'b' }),
	K.pct('Sustain', s, { to: 'sus', color: 'b' }), K.ms('Release', 5, 20000, r, { to: 'rel', color: 'b' })];
K.play = () => [K.menu('Voices', ['1', '2', '3', '4', '6', '8'], 5, { look: [1, 2, 3, 4, 6, 8], to: 'nv' }), K.int('Coarse', -24, 24, 0, { unit: 7, color: 't' }), K.int('Fine', -100, 100, 0, { color: 't' }),
	K.ms('Glide', 0, 4000, 0, { to: 'gli', color: 'g' })];
K.level = (o = {}) => K.db('Level', -60, 6, o.init === undefined ? -6 : o.init, { to: 'lev', color: 'g', nosnap: 1 });

// names for the faders of layout B, 28 pixels wide
const SHORT = { Density: 'Dens', Duration: 'Dur', Release: 'Rel', Scatter: 'Scat', Tension: 'Tens', Overlap: 'Overl', Contrast: 'Contr', Balance: 'Bal', Inertia: 'Inert' };
const opt = c => c[c.length - 1];
const init = c => (c[1] === 'dial' ? c[5] : c[4]);
const range = c => (c[1] === 'dial' ? [c[3], c[4], opt(c).exp || 1, opt(c).int || 0] : [0, c[1] === 'toggle' ? 1 : c[3].length - 1, 1, 1]);

// ---------- places ----------
// group: { t title, c colour, rows: [[cell...]...], head: [[name, width]...], view: width, w, out }
//   cell: 'Name', 'Name|Other' (two controls in the same place, shown by a switch) or [width, name, name...] (small controls, one over the other)
function places(D) {
	const midi0 = D.type === 'midi', R = {}, set = (k, i, r) => { (R[k] = R[k] || [null, null])[i] = r; };
	const BANK = {}, C = n => D.ctl.find(c => c[0] === n), wide = c => (typeof c === 'string' ? 45 : c[0]);
	const cells = (row, x, y, i) => { for (const c of row) {
		if (typeof c === 'string') c.split('|').forEach(n => { if (!C(n)) throw new Error('no control ' + n); set(n, i, [x, y, 44, 48]); if (opt(C(n)).swap) BANK[n] = opt(C(n)).swap; });
		else { const l = c.slice(1), h = l.length > 2 ? 14 : 15, st = l.length > 2 ? 16 : 19; l.forEach((n, j) => n && set(n, i, [x, Math.round(y + (48 - l.length * st) / 2 + j * st), c[0] - 4, h])); }
		x += wide(c); } };
	let x = 2, outX = 0;
	D.groups.forEach((g, n) => {
		const rows = g.rows || [], need = Math.max(0, ...rows.map(r => r.reduce((a, c) => a + wide(c), 0))) + 8;
		const head = (g.head || []).reduce((a, h) => a + h[1] + 3, 0) + g.t.length * 6 + 14, w = Math.max(need, g.view ? g.view + 12 : 0, head, g.out ? 104 : 0, g.w || 0), first = 3 - rows.length;
		if (g.out) outX = x;
		set('panA' + n, 0, [x, 2, w, 165]); set('lbl_' + n, 0, [x + 4, 4, g.t.length * 7 + 10, 16]);
		let hx = x + w - 4; (g.head || []).slice().reverse().forEach(([k, kw]) => { hx -= kw; set(k, 0, [hx, 4, kw, 14]); hx -= 3; });
		if (g.view) set('view', 0, [x + 6, 21, w - 12, 144 - rows.length * 49]);
		if (g.out) {
			set('UI', 0, [x + w - 42, 4, 38, 14]); set('Launchpad', 0, [x + 6, 22, w - 12, 14]);
			(g.small || []).forEach((s, j) => set(s, 0, g.small.length === 1 && midi0 ? [x + 6, 40, w - 12, 14] : [x + 6 + (j % 2) * (w - 8) / 2, 40 + Math.floor(j / 2) * 17, (w - 16) / 2, 14]));
		}
		else (g.small || []).forEach((q, j) => set(q, 0, [x + 6, 22 + j * 17, w - 12, 14]));
		rows.forEach((r, j) => cells(r, x + 5, 19 + (first + j) * 49, 0));
		g.x = x; g.w = w; x += w + 2;
	});
	if (!D.groups.some(g => g.out)) throw new Error(D.name + ': no group with out');
	const W = x, og = D.groups.find(g => g.out), B = D.B, fw = B.fad.length * 31 + 12, pw = B.pick ? 88 : 0;
	// layout B: display, choices, faders, Out
	const vx = outX - 2 - fw - (pw ? pw + 2 : 0);
	set('panB0', 1, [2, 2, vx - 2, 165]); set('view', 1, [8, 21, vx - 14, 141]); set('lbl_v', 1, [6, 4, 200, 16]);
	let hx = vx - 6; (B.head || []).slice().reverse().forEach(([k, kw]) => { hx -= kw; set(k, 1, [hx, 4, kw, 14]); hx -= 3; });
	if (pw) { set('panB1', 1, [vx + 2, 2, pw, 165]); set('pick', 1, [vx + 8, 21, pw - 12, 141]); set('lbl_p', 1, [vx + 6, 4, pw - 8, 16]); }
	set('panB2', 1, [outX - 2 - fw + 2, 2, fw - 2, 165]); set('faders', 1, [outX - fw + 6, 21, fw - 13, 141]); set('lbl_f', 1, [outX - fw + 4, 4, 80, 16]);
	set('panB3', 1, [og.x, 2, og.w, 165]); set('lbl_o', 1, [og.x + 4, 4, 40, 16]); set('UI', 1, [og.x + og.w - 42, 4, 38, 14]); set('Launchpad', 1, [og.x + 6, 22, og.w - 12, 14]);
	const bt = B.buttons || [], bh = Math.min(30, Math.floor(76 / Math.max(1, bt.length)) - 3);
	bt.forEach((b, j) => set(b, 1, [og.x + 6, 41 + j * (bh + 3), og.w - 12, bh]));
	const lb = B.dials || [D.ctl.some(c => c[0] === 'Level') ? 'Level' : 'Velocity'], x0 = og.x + (og.w - lb.length * 46) / 2;
	lb.forEach((n, j) => set(n, 1, [Math.round(x0 + j * 46), 118, 44, 48]));
	set('panBG', 0, [0, 0, W, 169]); set('panBG', 1, [0, 0, W, 169]);
	return { R, W, BANK };
}

function build(D) {
	const { name, p } = D, DIR = path.join(ROOT, D.dir || name), OTHER = path.join(DIR, 'other');
	const midi = D.type === 'midi', instr = D.type === 'instr', CTL = D.ctl, by = n => CTL.find(c => c[0] === n);
	const names = new Set(CTL.map(c => c[0])); if (names.size !== CTL.length) throw new Error(name + ': two controls with the same name');
	const { R, W, BANK } = places(D), LAYOUT = {};
	const P = new Patcher([60, 80, 1700, 1000], { openinpresentation: 1, devicewidth: W });
	const box = (text, ni, no, x, y, types) => P.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no, outlettype: types || new Array(no).fill(''), patching_rect: [x, y, Math.max(40, text.length * 7 + 12), 22] });
	const place = (id, k) => {
		if (!R[k]) return id;                                   // a parameter without a place on the device
		const [a, b] = R[k], o = P.get(id), s = BANK[k] || ['', 0];
		o.varname = k; o.presentation = 1; o.presentation_rect = a || b;
		if (!a || s[1]) o.hidden = 1;
		LAYOUT[k] = [a, b, key(s[0]), s[1]];
		return id;
	};
	const pre = (src, so, text, dst, x, y, di = 0) => { const o = P.obj('prepend ' + text, x, y); P.link(src, so, o, 0); P.link(o, 0, dst, di); return o; };
	Object.keys(R).filter(k => k.startsWith('pan')).sort((a, b) => (a === 'panBG') - (b === 'panBG')).forEach((k, i) => {
		const q = P.panel(20 + i * 70, 980); if (k === 'panBG') Object.assign(P.get(q), { bgcolor: THEME.bg, rounded: 0 }); place(q, k);
	});
	const view = P.v8ui(p + '_view.js', 1, 1700, 800, R.view[1][2], 141); place(view, 'view');
	const lay = box(`v8 ${p}_layout.js`, 1, 0, 2300, 300), lp = box(`v8 ${p}_launchpad.js`, 1, 5, 2300, 400);
	const td = P.obj('live.thisdevice', 1100, 500), lb = P.obj('loadbang', 1100, 120), on = P.msg('1', 1100, 150); P.link(lb, 0, on, 0);
	const ui0 = P.obj('delay 300', 1100, 560), bufs = P.obj('t b b', 1100, 530), im = P.msg('init', 1100, 600); P.link(td, 0, bufs, 0); P.link(bufs, 0, ui0, 0); P.link(ui0, 0, im, 0);

	// ---------- sound ----------
	let G = null, extra = null;                                 // G gets the values of the controls, extra = script of the device
	const liveOuts = D.live || 0;
	const liveQ = src => {                                      // values for the display, every 50 ms
		if (!liveOuts) return;
		const q = box('metro 50', 2, 1, 300, 740), t = box('t ' + 'b '.repeat(liveOuts).trim(), 1, liveOuts, 300, 770), pk = box('pack ' + '0. '.repeat(liveOuts).trim(), Math.max(1, liveOuts), 1, 300, 860);
		P.link(on, 0, q, 0); P.link(q, 0, t, 0);
		for (let i = 0; i < liveOuts; i++) { const s = box('snapshot~', 2, 1, 300 + i * 80, 830); P.link(src[0], src[1] + i, s, 0); P.link(t, liveOuts - 1 - i, s, 0); P.link(s, 0, pk, i); }
		pre(pk, 0, 'live', view, 300, 890);
	};
	const transport = dst => {
		const me = box('metro 20', 2, 1, 1100, 180), tp = box('transport', 2, 9, 1100, 210), e = P.obj('expr $f1/480.', 1180, 240), b = P.obj('expr $f1/60.', 1100, 300);
		P.link(on, 0, me, 0); P.link(me, 0, tp, 0); P.link(tp, 7, e, 0); pre(e, 0, 'bt', dst, 1180, 270); pre(tp, 6, 'play', dst, 1300, 270); P.link(tp, 4, b, 0); pre(b, 0, 'bps', dst, 1100, 330);
	};
	const routing = () => {                                     // the second input: any track of the set
		const pt = P.msg('port audio_inputs 1', 1700, 230), lr = box('live.routing', 1, 5, 1700, 270); P.link(td, 0, pt, 0); P.link(pt, 0, lr, 0);
		[['rtype', 2, 0, 'type $1'], ['rchan', 3, 1, 'channel $1']].forEach(([k, avail, cur, m], i) => {
			const x = 1700 + i * 260, tl = box('t l clear', 1, 2, x, 310), it = box('iter', 1, 1, x, 340), ap = P.obj('prepend append', x, 370), sy = P.obj('prepend setsymbol', x + 120, 340), mm = P.msg(m, x, 440);
			const mn = P.add({ maxclass: 'umenu', numinlets: 1, numoutlets: 3, outlettype: ['int', '', ''], parameter_enable: 0, patching_rect: [x, 410, 100, 15], fontsize: 9, bgcolor: THEME.ctrl, bgfillcolor_type: 'color', bgfillcolor_color: THEME.ctrl, textcolor: THEME.text, items: ['--'] });
			place(mn, k); P.link(lr, avail, tl, 0); P.link(tl, 1, mn, 0); P.link(tl, 0, it, 0); P.link(it, 0, ap, 0); P.link(ap, 0, mn, 0); P.link(lr, cur, sy, 0); P.link(sy, 0, mn, 0); P.link(mn, 0, mm, 0); P.link(mm, 0, lr, 0);
		});
	};
	const rest = [];                                            // messages with the names of the buffers, for gen~
	(D.buffers || []).forEach(([b, ms], i) => {
		box(`buffer~ ---${p}${b} ${ms} 1`, 1, 2, 1100 + i * 180, 760, ['float', 'bang']);
		const m = P.msg(`${b} ---${p}${b}`, 1100 + i * 180, 690); P.link(bufs, 1, m, 0); rest.push(m);
		if (b === 'disp') { const v = P.msg(`buf ---${p}disp`, 1100 + i * 180, 720); P.link(bufs, 1, v, 0); P.link(v, 0, view, 0); }
	});
	const code = !midi && assemble(D, OTHER);
	if (code) { const top = Math.max(...[...code.replace(/\/\/.*/g, '').matchAll(/\bin(\d+)\b/g)].map(m => +m[1]), 0), n = instr ? 1 : (D.side ? 4 : 2) * (D.fft ? 2 : 1) + (D.fft ? 1 : 0); if (top > n) throw new Error(name + ': reads in' + top + ', there are ' + n); }
	if (!midi) {
		const po = box('plugout~ 1 2', 2, 2, 20, 900, ['signal', 'signal']);
		if (instr) {
			G = genBox(P, code, 1, 2 + liveOuts, 20, 700); P.link(G, 0, po, 0); P.link(G, 1, po, 1); liveQ([G, 2]);
		} else {
			const nin = D.side ? 4 : 2, pi = box('plugin~ ' + [1, 2, 3, 4].slice(0, nin).join(' '), nin, nin, 20, 300, new Array(nin).fill('signal'));
			if (D.side) routing();
			if (D.fft) {
				fftPatch(D, code, DIR, nin);
				G = P.add({ maxclass: 'newobj', text: `pfft~ ${p}_fft ${D.fft} 4`, numinlets: nin + 1, numoutlets: 2, outlettype: ['signal', 'signal'], patching_rect: [20, 500, 180, 22] });
				for (let i = 0; i < nin; i++) P.link(pi, i, G, i);
				// after the FFT: Mix with the dry sound delayed like the FFT, and Level
				const O = genBox(P, `Param mix(1);\nParam lev(0);\nDelay d1(8192);\nDelay d2(8192);\nHistory m(1);\nHistory g(0);\nm = m + (mix - m) * 0.001;\ng = g + (dbtoa(lev) - g) * 0.001;\nd1.write(in3);\nd2.write(in4);\na = in1;\nb = in2;\na = abs(a) > 1.5 ? sign(a) * (1.5 + tanh(abs(a) - 1.5)) : a;\nb = abs(b) > 1.5 ? sign(b) * (1.5 + tanh(abs(b) - 1.5)) : b;\nout1 = (d1.read(${D.dry || D.fft}, interp="none") * (1 - m) + a * m) * g;\nout2 = (d2.read(${D.dry || D.fft}, interp="none") * (1 - m) + b * m) * g;`, 4, 2, 20, 640);
				P.link(G, 0, O, 0); P.link(G, 1, O, 1); P.link(pi, 0, O, 2); P.link(pi, 1, O, 3); P.link(O, 0, po, 0); P.link(O, 1, po, 1);
				D.post = O;
				if (D.buffers) { const q = box('metro 50', 2, 1, 300, 740); P.link(on, 0, q, 0); const m = box('counter 0 9999', 5, 4, 300, 770); P.link(q, 0, m, 0); pre(m, 0, 'live', view, 300, 800); }
			} else { G = genBox(P, code, nin, 2 + liveOuts, 20, 700); for (let i = 0; i < nin; i++) P.link(pi, i, G, i); P.link(G, 0, po, 0); P.link(G, 1, po, 1); liveQ([G, 2]); }
		}
		const gi = D.fft ? P.get(G).numinlets - 1 : 0;
		if (D.fft) { const ds = box('dspstate~', 1, 4, 700, 480, ['int', 'float', 'int', 'int']); pre(ds, 1, 'srt', G, 700, 510, gi); }   // inside pfft~ the sampling rate is another
		D.toG = m => P.link(m, 0, G, gi);
		rest.forEach(D.toG);
		if (D.time || instr) { const h = P.obj('t l', 1100, 360); transport(h); P.link(h, 0, G, gi); }
	} else {
		// clock, notes and storage, as in cex_midi_Permute
		const en = G = box(`v8 ${p}_engine.js`, 1, 5, 400, 300); D.toG = m => P.link(m, 0, en, 0); P.link(im, 0, en, 0);
		const me = box('metro 20', 2, 1, 20, 80), df = box('deferlow', 1, 1, 20, 110), tr = P.obj('t b b b', 20, 140), tp = box('transport', 2, 9, 120, 180), cc = box('cpuclock', 1, 1, 300, 180), po = P.msg('poll', 20, 180);
		P.link(on, 0, me, 0); P.link(me, 0, df, 0); P.link(df, 0, tr, 0); P.link(tr, 2, cc, 0); P.link(tr, 1, tp, 0); P.link(tr, 0, po, 0); P.link(po, 0, en, 0);
		[[4, 'tempo'], [5, 'sig'], [6, 'state'], [7, 'ticks']].forEach(([o, k], i) => pre(tp, o, k, en, 120 + i * 90, 220)); pre(cc, 0, 'cpu', en, 480, 220);
		const mo = box('midiout', 1, 0, 20, 700), mf = box('midiformat', 7, 1, 20, 660), pi = box('pipe 0 0 0 0', 4, 3, 20, 400), pk = box('pack 0 0 0', 3, 1, 20, 430), up = P.obj('unpack 0 0 0', 20, 460),
			mk = box('makenote 100 100 @repeatmode 1', 3, 2, 20, 520), pn = box('pack 0 0', 2, 1, 20, 560);
		P.link(en, 0, pi, 0); [2, 1, 0].forEach(i => { P.link(pi, i, pk, i); P.link(up, i, mk, i); });
		P.link(pk, 0, up, 0); P.link(mk, 1, pn, 1); P.link(mk, 0, pn, 0); P.link(pn, 0, mf, 0); P.link(mf, 0, mo, 0);
		const ht = P.obj('t b b', 200, 370), cl = P.msg('clear', 200, 400), st = P.msg('stop', 200, 430); P.link(en, 2, ht, 0); P.link(ht, 1, cl, 0); P.link(cl, 0, pi, 0); P.link(ht, 0, st, 0); P.link(st, 0, mk, 0);
		const mi = P.obj('midiin', 400, 480), mp = P.obj('midiparse', 400, 520); P.link(mi, 0, mp, 0); pre(mp, 0, 'key', en, 640, 510);
		if (D.input === 'take') { const m2 = box('midiformat', 7, 1, 480, 660); [1, 2, 3, 4, 5, 6].forEach(i => P.link(mp, i, m2, i)); P.link(m2, 0, mo, 0); } else P.link(mi, 0, mo, 0);
		P.link(en, 1, view, 0); P.link(en, 1, lp, 0);
		extra = en;
	}
	if (D.table) {
		const tj = extra = box(`v8 ${p}_table.js`, 1, 4, 1100, 640), m = P.msg(`buf ---${p}tab`, 1240, 640), h = P.obj('t b', 1000, 670), g2 = P.msg(`tab ---${p}tab`, 1000, 700);
		P.link(bufs, 1, m, 0); P.link(m, 0, tj, 0); P.link(im, 0, tj, 0); P.link(tj, 0, view, 0); P.link(tj, 2, h, 0); P.link(h, 0, g2, 0); D.toG(g2);
	}
	if (extra) {                                                // what the script keeps in the set
		const pa = P.add({ maxclass: 'newobj', text: `pattr ${p}_state`, numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [900, 440, 100, 22], varname: p + '_state',
			saved_attribute_attributes: { valueof: { parameter_longname: 'State', parameter_shortname: 'State', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
		P.link(extra, D.table ? 1 : 4, pa, 0); pre(pa, 0, 'restore', extra, 900, 470);
	}

	// ---------- controls ----------
	const ctl = {}, route = box('route ' + CTL.map(c => key(c[0])).join(' ') + ' do', 1, CTL.length + 2, 1500, 900);
	const outs = D.fft ? { mix: 1, lev: 1 } : {};
	CTL.forEach((c, i) => {
		const [nm, kind, short] = c, o = { ...opt(c) }, x = 1500 + (i % 10) * 140, y = 20 + Math.floor(i / 10) * 130, r = (R[nm] && (R[nm][0] || R[nm][1])) || [0, 0, 60, 15];
		if (typeof o.color === 'string') o.color = COL[o.color];
		let id;
		if (kind === 'dial') { id = P.dial(nm, short, c[3], c[4], c[5], x, y, o); if (o.units) Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_unitstyle: 9 }); }
		else if (kind === 'menu') id = P.menu(nm, short, c[3], c[4], x, y, r[2], r[3]);
		else if (kind === 'tab') id = P.tab(nm, short, c[3], c[4], x, y, r[2], r[3]);
		else if (kind === 'toggle') id = P.toggle(nm, short, c[3], c[4], x, y, r[2], r[3]);
		else { id = P.dial(nm, short, 0, c[3].length - 1, c[4], x, y, o); Object.assign(P.get(id).saved_attribute_attributes.valueof, { parameter_type: 2, parameter_unitstyle: 9, parameter_enum: c[3] }); }
		ctl[nm] = id; place(id, nm); P.link(route, i, id, 0);
		pre(id, 0, 'param ' + key(nm), lp, x + 60, y + 60); pre(id, 0, key(nm), view, x + 60, y + 90);
		if (midi) pre(id, 0, key(nm), G, x, y + 90);
		else if (o.to) {
			let s = id;
			if (o.look) { s = box('zl lookup ' + o.look.map(v => +v.toFixed(6)).join(' '), 2, 2, x, y + 60); P.link(id, 0, s, 0); }
			if (o.mul) { s = P.obj('* ' + o.mul, x, y + 60); P.link(id, 0, s, 0); }
			const q = P.obj('prepend ' + o.to, x, y + 90); P.link(s, 0, q, 0); if (outs[o.to]) P.link(q, 0, D.post, 0); else D.toG(q);
		}
	});
	[...new Set(Object.values(BANK).map(b => b[0]))].forEach((s, i) => pre(ctl[s], 0, 'bank ' + key(s), lay, 2400 + i * 100, 270));
	if (instr) {
		const e = box('expr $f1+$f2*0.01', 2, 1, 900, 600), t = box('t b f', 1, 2, 960, 570); P.link(ctl.Coarse, 0, e, 0); P.link(ctl.Fine, 0, t, 0); P.link(t, 1, e, 1); P.link(t, 0, e, 0); pre(e, 0, 'tune', G, 900, 630);
		const b = P.obj('xbendin', 760, 570), f = P.obj('expr ($f1-8192.)/4096.', 760, 600); P.link(b, 0, f, 0); pre(f, 0, 'bend', G, 760, 630);
		// notes: <pitch velocity> becomes one message for one of the 16 slots of the gen~ (see notes.genexpr)
		const tl = box('t b l', 1, 2, 20, 470), un = P.obj('unpack 0 0', 80, 500), ct = box('counter 0 1023', 5, 4, 20, 530), ti = box('t i i', 1, 2, 20, 560),
			ex = box('expr $i1*16384+$i2*128+$i3', 3, 1, 70, 590), md = box('% 16', 2, 1, 20, 620), sp = box('sprintf q%ld %ld', 2, 1, 20, 650);
		P.link(tl, 1, un, 0); P.link(un, 1, ex, 2); P.link(un, 0, ex, 1); P.link(tl, 0, ct, 0); P.link(ct, 0, ti, 0); P.link(ti, 1, ex, 0); P.link(ex, 0, sp, 1); P.link(ti, 0, md, 0); P.link(md, 0, sp, 0); P.link(sp, 0, G, 0);
		const mi = P.obj('midiin', 20, 20), mp = P.obj('midiparse', 20, 50), rn = box('route note', 1, 2, 160, 120); P.link(mi, 0, mp, 0); P.link(mp, 0, tl, 0); P.link(lp, 3, rn, 0); P.link(rn, 0, tl, 0);
	}
	P.link(view, 0, route, 0); P.link(lp, 0, route, 0);
	if (midi) P.link(G, 3, route, 0); else if (D.table) P.link(extra, 3, route, 0);
	if (extra) { pre(route, CTL.length, 'do', extra, 1500, 940); if (midi) P.link(lp, 4, extra, 0); }
	if (D.random) {                                             // Scatter: random values inside the ranges of the description
		const s = box(`v8 ${p}_scatter.js`, 1, 1, 2300, 640); P.link(s, 0, route, 0);
		pre(route, CTL.length, 'do', s, 1640, 940);
	}
	(D.actions || (D.random ? [['Shuffle', 'scatter']] : [])).forEach(([t, m], i) => {
		const b = P.add({ maxclass: 'live.text', numinlets: 1, numoutlets: 2, outlettype: ['', ''], parameter_enable: 0, mode: 0, text: t, texton: t, patching_rect: [2300 + i * 90, 540, 75, 23] }), t1 = P.obj('t b', 2300 + i * 90, 570), q = P.msg('do ' + m, 2300 + i * 90, 595);
		place(b, t); P.link(b, 0, t1, 0); P.link(t1, 0, q, 0); P.link(q, 0, route, 0);
	});
	const F = D.B.fad, fd = P.v8ui(p + '_faders.js', 1, 1700, 1000, R.faders[1][2], 141); place(fd, 'faders'); P.link(fd, 0, route, 0);
	F.forEach((n, i) => pre(ctl[n], 0, 'show ' + i, fd, 1950 + i * 90, 970));
	if (D.B.pick) { const pk = P.v8ui(p + '_pick.js', 1, 2450, 800, 76, 141); place(pk, 'pick'); P.link(pk, 0, route, 0); pre(ctl[D.B.pick], 0, key(D.B.pick), pk, 2450, 760); }

	// ---------- layout, Launchpad, snapshots, names ----------
	const ui = P.tab('UI', 'UI', ['A', 'B'], 0, 2300, 200, 38, 14, 1); place(ui, 'UI');
	const pl = P.obj('prepend layout', 2300, 230); P.link(ui, 0, pl, 0); [lay, lp].forEach(o => P.link(pl, 0, o, 0)); P.link(lp, 2, ui, 0);
	const lo = P.toggle('Launchpad', 'LP', 'Launchpad', 0, 2400, 200, 100, 14); P.get(lo).saved_attribute_attributes.valueof.parameter_invisible = 1; place(lo, 'Launchpad'); pre(lo, 0, 'enable', lp, 2400, 230);
	const ld = P.obj('delay 600', 2500, 200), li = P.msg('init', 2500, 230); P.link(td, 0, ld, 0); P.link(ld, 0, li, 0); P.link(li, 0, lp, 0);
	const pa = P.add({ maxclass: 'newobj', text: `pattr ${p}_snaps`, numinlets: 1, numoutlets: 3, outlettype: ['', '', ''], parameter_enable: 1, patching_rect: [2400, 440, 100, 22], varname: p + '_snaps',
		saved_attribute_attributes: { valueof: { parameter_longname: 'Snapshots', parameter_shortname: 'Snaps', parameter_type: 3, parameter_invisible: 1, parameter_modmode: 0 } } });
	P.link(lp, 1, pa, 0); pre(pa, 0, 'snaps', lp, 2520, 440);
	D.groups.forEach((g, i) => place(P.comment(g.t, 20 + i * 90, 940, 120, { textcolor: COL[g.c || 'x'] }), 'lbl_' + i));
	[['lbl_v', D.B.title || name.replace(/^cex_[a-z]+_/, ''), 't'], ['lbl_p', D.B.pick || '', 'x'], ['lbl_f', 'Play', 't'], ['lbl_o', 'Out', 'x']].forEach(([k, t, c], i) => { if (R[k]) place(P.comment(t, 20 + i * 90, 960, 120, { textcolor: COL[c] }), k); });
	(D.labels || []).forEach(([k, t], i) => place(P.comment(t, 500 + i * 90, 960, 120, { textcolor: COL.x, fontsize: 9 }), k));
	P.opts.parameters = { parameterbanks: {}, inherited_shortname: 1 };
	D.banks.forEach(([n, l], i) => { l.forEach(q => { if (!by(q)) throw new Error(name + ' bank: ' + q); }); if (l.length > 8) throw new Error(name + ' bank ' + n); P.opts.parameters.parameterbanks[String(i)] = { index: i, name: n, parameters: l }; });
	applyTheme(P);

	// ---------- checks and output ----------
	const ids = new Map(P.boxes.map(b => [b.box.id, b.box]));
	for (const { patchline: l } of P.lines) { const s = ids.get(l.source[0]), q = ids.get(l.destination[0]); if (!s || !q || l.source[1] >= s.numoutlets || l.destination[1] >= q.numinlets) throw new Error(name + ' bad line ' + J(l) + ' ' + (s && s.text) + ' > ' + (q && q.text)); }
	Object.keys(R).forEach(k => { if (!LAYOUT[k]) throw new Error(name + ' not placed: ' + k); });
	CTL.forEach(c => { if (!R[c[0]] && !opt(c).hide) throw new Error(name + ' without a place: ' + c[0]); });
	for (const i of [0, 1]) overlaps(name, 'AB'[i], LAYOUT, i, W);
	const params = !midi && (code.match(/^Param (\w+)/gm) || []).map(s => s.slice(6)), known = new Set(['mix', 'lev']);
	if (!midi) CTL.forEach(c => { const o = opt(c); if (o.to && !params.includes(o.to) && !(D.fft && known.has(o.to))) throw new Error(name + ': no Param ' + o.to); });
	require('../versioni.js').stamp(P, name, DIR);
	const text = J(P.toJSON(), null, '\t') + '\n', json = Buffer.from(text + '\0', 'utf8'), u32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
	fs.writeFileSync(path.join(DIR, name + '.amxd'), Buffer.concat([Buffer.from('ampf'), u32(4), Buffer.from(midi ? 'mmmm' : instr ? 'iiii' : 'aaaa'), Buffer.from('meta'), u32(4), u32(0), Buffer.from('ptch'), u32(json.length), json]));
	fs.writeFileSync(path.join(DIR, '_debug_' + name + '.maxpat'), text, 'utf8');
	if (!midi) fs.writeFileSync(path.join(OTHER, 'build', 'params.json'), J(CTL.filter(c => opt(c).to).map(c => { const r = range(c), o = opt(c), v = x => (o.look ? o.look[Math.round(x)] : x) * (o.mul || 1); return { n: c[0], to: o.to, lo: o.look ? 0 : v(r[0]), hi: o.look ? o.look.length - 1 : v(r[1]), exp: r[2], int: o.look || r[3] ? 1 : 0, look: o.look || null, init: v(init(c)) }; }).concat({ type: D.type, fft: D.fft || 0, live: liveOuts, side: D.side ? 1 : 0, table: D.table ? 1 : 0 })), 'utf8');
	const out = (f, s) => { s = rep(s, { __P__: p, __DEV__: name }); new Function(s.replace(/\bthis\.patcher\b/g, '0')); fs.writeFileSync(path.join(DIR, p + '_' + f + '.js'), s, 'utf8'); };
	const start = {}, rg = {}; CTL.forEach(c => { start[key(c[0])] = init(c); rg[key(c[0])] = range(c); });
	const keys = CTL.filter(c => !opt(c).nosnap).map(c => key(c[0])), L = D.lp || {}, bodyOf = f => rd(path.join(OTHER, f + '.js'));
	out('view', rep(T('view'), { __INIT__: J(start), __RANGE__: J(rg) }).replace('__BODY__', () => bodyOf('view')));
	out('layout', T('layout').replace('__LAYOUT__', () => '{\n' + Object.entries(LAYOUT).map(([k, v]) => '\t' + J(k) + ': ' + J(v)).join(',\n') + '\n}'));
	out('faders', T('faders').replace('__CFG__', () => J({ names: F.map(key), labels: F.map(n => SHORT[by(n)[2]] || (by(n)[2].length > 6 ? by(n)[2].slice(0, 6) : by(n)[2])), colors: F.map(n => { const c = opt(by(n)).color; return (typeof c === 'string' ? COL[c] : c) || COL.g; }), range: F.map(n => range(by(n))), init: F.map(n => init(by(n))) })));
	if (D.B.pick) out('pick', rep(T('pick'), { __KEY__: key(D.B.pick), __NAMES__: J(by(D.B.pick)[3]), __INIT__: init(by(D.B.pick)) }));
	if (midi) out('engine', T('midi').replace('__INIT__', J(start)).replace('__BODY__', () => bodyOf('engine')));
	if (D.table) out('table', rep(T('table'), { __N__: D.table.n, __SIZE__: D.table.size }).replace('__BODY__', () => bodyOf('table')));
	if (D.random) out('scatter', `// __P___scatter.js - __DEV__ (generated by kit/kit.js): Scatter, new values inside these ranges\nautowatch = 1;\ninlets = 1;\noutlets = 1;\nconst R = ${J(Object.fromEntries(Object.entries(D.random).map(([n, r]) => [key(n), r])))}, RANGE = ${J(Object.fromEntries(Object.keys(D.random).map(n => [key(n), range(by(n))])))};\nfunction scatter() {\n\tfor (const k in R) { const r = R[k], q = RANGE[k], v = r[0] + (r[1] - r[0]) * Math.pow(Math.random(), q[2]); outlet(0, k, q[3] ? Math.min(r[1], Math.floor(r[0] + (r[1] - r[0] + 1) * Math.random())) : v); }\n}\nfunction anything(a) { if (messagename === "do" && a === "scatter") scatter(); }\n`);
	const kind = instr ? 'keys' : midi ? 'grid' : 'fx', fads = L.fad || [F.slice(0, kind === 'fx' ? 3 : 2), F.slice(-(kind === 'fx' ? 3 : 2))];
	fads.flat().forEach(n => { if (!by(n)) throw new Error(name + ' Launchpad: ' + n); });
	const side = (L.side || []).map(s => (!s ? null : s.toggle ? { toggle: key(s.toggle) } : { press: s.press }));
	out('launchpad', T('launchpad').replace('__CFG__', () => J({ kind, name, keys, init: start, range: rg, top: L.top ? { key: key(L.top), n: Math.min(8, by(L.top)[3].length) } : null, fad: fads.map(f => f.map(key)), side: [0, 1, 2, 3].map(i => side[i] || null) })));
	fs.writeFileSync(path.join(OTHER, 'device.json'), J({ name, p, type: D.type, W, title: D.title, doc: D.doc, kind, top: L.top ? [L.top, by(L.top)[3].slice(0, 8)] : null, fads, side: L.side || [], grid: L.grid || null, banks: D.banks, fft: D.fft || 0 }, null, '\t') + '\n', 'utf8');
	console.log(`${name}: ${P.boxes.length} boxes, ${P.lines.length} lines, ${W} px, ${keys.length} values in a snapshot`);
	return P;
}

// the engine: a whole .genexpr, or its sections put in the voices of synth.genexpr
function assemble(D, OTHER) {
	const src = rd(path.join(OTHER, D.engine)), k = f => rd(path.join(__dirname, f + '.genexpr'));
	let s = src;
	if (D.type === 'instr') {
		if (src.includes('// === ')) {
			const sec = {}; src.split(/^\/\/ === /m).slice(1).forEach(q => { const n = q.indexOf('\n'); sec[q.slice(0, n).trim()] = q.slice(n + 1).trimEnd(); });
			s = src.split(/^\/\/ === /m)[0] + k('synth').replace(/^([ \t]*)\/\/ <(FUNCS|DATA|START|FRAME|VOICE|POST)>$/gm, (m, tab, n) => (sec[n] || '').split('\n').map(l => tab + l).join('\n').trimEnd());
		}
		s = s.replace('// <NOTES>', () => k('notes')).replace('// <RUN>', () => k('notes_run'));
	}
	s = tidy(s, D.name);
	fs.mkdirSync(path.join(OTHER, 'build'), { recursive: true });
	fs.writeFileSync(path.join(OTHER, 'build', 'engine.genexpr'), s, 'utf8');            // whole, for the tests outside Max
	return s;
}
// gen~ refuses variables born inside an "if" and some functions inside its condition: every variable starts at 0 at the
// beginning of the sample, and a condition with a function is worked out before
function tidy(src, name) {
	const L = src.split('\n'), decl = /^(Param|History|Data|Buffer|Delay)\s+(\w+)/, known = new Set(), vars = new Set();
	let depth = 0, inFn = false, last = -1, n = 0;
	const out = [], at = [];
	L.forEach((l, i) => {
		const code = l.replace(/\/\/.*/, ''), d = code.match(decl);
		if (d) { known.add(d[2]); last = i; if (vars.size) throw new Error(name + ': declaration after code: ' + l); }
		if (!depth && /^\w+\s*\([\w\s,]*\)\s*\{/.test(code) && !/^(if|for|while)/.test(code)) inFn = true;
		if (!inFn && !d) {
			for (const m of code.matchAll(/(?:^|[;{(]|\t)\s*([a-zA-Z_]\w*)\s*\+?=(?!=)/g)) if (!/^out\d/.test(m[1])) vars.add(m[1]);
			for (const m of code.matchAll(/for \((\w+)/g)) known.add(m[1]);
			if (/else if \(.*[a-z]\w*\(.*\) \{/.test(code) && /[a-z]\w+\(/.test(code.replace(/^.*else if \(/, '').replace(/\{.*/, ''))) throw new Error(name + ': function in an else if: ' + l);
			const c = code.match(/^(\s*)if \((.*?)\) \{(.*)$/);
			if (c) { let cond = '', k = code.indexOf('if (') + 4, p = 1; for (; p; k++) { if (code[k] === '(') p++; if (code[k] === ')') p--; if (p) cond += code[k]; }
				if (/[a-z]\w*\(/.test(cond)) { const v = 'c_' + n++; vars.add(v); at.push(out.length); out.push(c[1] + v + ' = ' + cond + ';', c[1] + 'if (' + v + ') {' + code.slice(k).replace(/^\s*\{/, '')); depth += (code.match(/\{/g) || []).length - (code.match(/\}/g) || []).length; return; } }
		}
		depth += (code.match(/\{/g) || []).length - (code.match(/\}/g) || []).length;
		if (!depth) inFn = false;
		out.push(l);
	});
	for (const x of vars) if (/^(e|pi|gt|lt|gte|lte|eq|neq|mc_\w+|in\d*|out\d*)$/i.test(x)) throw new Error(name + ': reserved name ' + x);
	const v = [...vars].filter(x => !known.has(x)), k = out.findIndex(l => l === L[last]);
	const lastDecl = out.reduce((a, l, i) => (decl.test(l) ? i : a), k);
	out.splice(lastDecl + 1, 0, ...v.map(x => x + ' = 0;'));
	return out.join('\n');
}
function fftPatch(D, code, DIR, nin) {
	const Q = new Patcher([100, 100, 900, 520]), nb = (t, ni, no, x, y, ty) => Q.add({ maxclass: 'newobj', text: t, numinlets: ni, numoutlets: no, outlettype: ty || new Array(no).fill('signal'), patching_rect: [x, y, 70, 22] });
	const g = genBox(Q, code, nin * 2 + 1, 4, 20, 120), mi = nb('in ' + (nin + 1), 0, 1, 700, 20, ['']);
	for (let i = 0; i < nin; i++) { const f = nb('fftin~ ' + (i + 1), 1, 3, 20 + i * 160, 20); Q.link(f, 0, g, i * 2); Q.link(f, 1, g, i * 2 + 1); if (!i) Q.link(f, 2, g, nin * 2); }
	for (let i = 0; i < 2; i++) { const f = nb('fftout~ ' + (i + 1), 2, 0, 20 + i * 160, 200); Q.link(g, i * 2, f, 0); Q.link(g, i * 2 + 1, f, 1); }
	Q.link(mi, 0, g, 0);
	fs.writeFileSync(path.join(DIR, D.p + '_fft.maxpat'), J(Q.toJSON(), null, '\t') + '\n', 'utf8');
}
// two controls in the same place, or outside the device, are an error of the description
function overlaps(name, L, LAYOUT, i, W) {
	const l = Object.entries(LAYOUT).filter(([k, v]) => v[i] && !k.startsWith('pan')).map(([k, v]) => [k, v[i], v[2] + v[3]]);
	l.forEach(([k, r, s], a) => {
		if (r[0] < 0 || r[1] < 0 || r[2] < 12 || r[0] + r[2] > W || r[1] + r[3] > 169) throw new Error(`${name} ${L}: ${k} is outside ${r}`);
		l.slice(a + 1).forEach(([k2, q, s2]) => { if ((k.startsWith('lbl') || k2.startsWith('lbl')) || (s && s2 && s.slice(0, -1) === s2.slice(0, -1) && s !== s2)) return;
			if (r[0] + 1 < q[0] + q[2] && q[0] + 1 < r[0] + r[2] && r[1] + 1 < q[1] + q[3] && q[1] + 1 < r[1] + r[3]) throw new Error(`${name} ${L}: ${k} over ${k2} ${r} ${q}`); });
	});
}
module.exports = { build, K, DIVS };
