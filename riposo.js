// riposo.js - the voices of the instruments rest when they are silent (less CPU, same sound).
// Used by the genera_device.js of the instruments whose engine is an external (vb.mi.*, cex.*); with o.wide also a gen~ (Gendy).
//
// restPatch(json, o): changes the voice patch (inside poly~). The external goes in a subpatcher [p engine], switched
//   off by [mute~]; envelopes, LFO and glide stay on, so they are in the right place at the next note. A small gen~
//   looks at a signal and says "silent" to the voice script 4 times a second while it is at 0.
//   o.env = [box id, outlet] amplitude envelope of the voice ('adsr' = its [adsr~])   or   o.out = true: the output itself (engines with their
//   own tail: resonators, reverb, low pass gate)       o.wide: not only the external, every signal object of the voice
//   except envelopes, ramps and LFO (and the ids in o.keep)       o.missed = [box id, outlet]: a pulse the engine must not lose
// restScript(source, o): changes the voice script. play() switches the engine on before everything else; "silent"
//   switches it off, never while a note is held nor just after a note.
'use strict';

const isEngine = b => /^(vb\.mi\.|cex\.)\w+~/.test(b.text || '');

// moves the boxes of the set mv into the subpatcher [p name] and rewires everything; P needs only boxes and lines
function enclose(P, mv, id, name, x, y) {
	const ins = [], outsN = [], il = [], keepL = [];
	const key = (arr, k) => { let i = arr.indexOf(k); if (i < 0) i = arr.push(k) - 1; return i; };
	P.lines.forEach(l => {
		const [a, ao] = l.patchline.source, [d, di] = l.patchline.destination;
		if (mv.has(a) && mv.has(d)) il.push(l);
		else if (mv.has(d)) { const i = key(ins, a + ' ' + ao); il.push({ patchline: { source: ['obj-i' + i, 0], destination: [d, di] } }); }
		else if (mv.has(a)) { const i = key(outsN, a + ' ' + ao); keepL.push({ patchline: { source: [id, i], destination: [d, di] } }); }
		else keepL.push(l);
	});
	ins.forEach((k, i) => { const [a, ao] = k.split(' '); keepL.push({ patchline: { source: [a, +ao], destination: [id, i] } }); });
	outsN.forEach((k, i) => { const [a, ao] = k.split(' '); il.push({ patchline: { source: [a, +ao], destination: ['obj-o' + i, 0] } }); });
	const ib = P.boxes.filter(b => mv.has(b.box.id));
	ins.forEach((k, i) => ib.push({ box: { id: 'obj-i' + i, maxclass: 'inlet', index: i + 1, comment: '', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [40 + i * 40, 10, 30, 30] } }));
	outsN.forEach((k, i) => ib.push({ box: { id: 'obj-o' + i, maxclass: 'outlet', index: i + 1, comment: '', numinlets: 1, numoutlets: 0, patching_rect: [40 + i * 40, 760, 30, 30] } }));
	P.boxes = P.boxes.filter(b => !mv.has(b.box.id) && b.box.id !== id);
	P.boxes.push({ box: { id: id, maxclass: 'newobj', text: 'p ' + name, numinlets: ins.length, numoutlets: outsN.length, outlettype: outsN.map(() => 'signal'), patching_rect: [x, y, 200, 22],
		patcher: { fileversion: 1, appversion: { major: 9, minor: 0, revision: 0, architecture: 'x64', modernui: 1 }, classnamespace: 'box', rect: [100, 100, 900, 820], boxes: ib, lines: il } } });
	P.lines = keepL;
	return id;
}

// an engine of an effect that is not always selected: its boxes go in [p name], switched off by [mute~].
// on = box whose outlet 0 says 1 (selected) or 0. On at once, off 60 ms later (after the switch of the sound, which the
// device does within 30 ms), so the engine that comes in is already running and the one that goes out is not cut.
// off = that time in ms: longer for an engine with a tail of its own (it dies away before the stop, so it does not come back later).
function restEngine(P, ids, name, on, x, y, off = 60) {
	const e = enclose(P, new Set(ids), P.add({ maxclass: 'comment', text: '', numinlets: 1, numoutlets: 0, patching_rect: [x, y, 20, 20] }), name, x, y);
	const ch = P.obj('change -1', x + 220, y - 90), sl = P.obj('sel 1 0', x + 220, y - 65), st = P.msg('stop', x + 300, y - 65), dl = P.obj('delay ' + off, x + 300, y - 40),
		m0 = P.msg('0', x + 220, y - 40), m1 = P.msg('1', x + 300, y - 15), mu = P.obj('mute~', x + 220, y - 15);
	P.link(on, 0, ch, 0); P.link(ch, 0, sl, 0);
	P.link(sl, 0, st, 0); P.link(st, 0, dl, 0); P.link(sl, 0, m0, 0); P.link(m0, 0, mu, 0);
	P.link(sl, 1, dl, 0); P.link(dl, 0, m1, 0); P.link(m1, 0, mu, 0); P.link(mu, 0, e, 0);
	return e;
}

function restPatch(json, o) {
	const P = json.patcher, box = P.boxes.map(b => b.box), app = P.appversion;
	if (o.env === 'adsr') o = Object.assign({}, o, { env: [box.find(b => b.text === 'adsr~ 2 300 0.7 400').id, 0] });
	const E = box.find(isEngine) || (o.wide && box.find(b => b.text === 'gen~')), js = box.find(b => /^v8 \w+_voice\.js/.test(b.text || ''));
	if (!E || !js) throw new Error('restPatch: engine or voice script not found');
	let n = 0;
	const add = b => { b.id = 'obj-r' + (++n); P.boxes.push({ box: b }); return b.id; };
	const link = (a, x, b, y) => P.lines.push({ patchline: { source: [a, x], destination: [b, y] } });
	const [x, y] = E.patching_rect;

	if (o.wide) return finish(wide());
	// the engine in its subpatcher, with the same inlets and outlets
	const inner = Object.assign({}, E, { id: 'obj-1', patching_rect: [40, 100, 40 + E.numinlets * 40, 22] });
	const ib = [{ box: inner }], il = [];
	for (let i = 0; i < E.numinlets; i++) {
		ib.push({ box: { id: 'obj-i' + i, maxclass: 'inlet', index: i + 1, comment: '', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [40 + i * 40, 40, 30, 30] } });
		il.push({ patchline: { source: ['obj-i' + i, 0], destination: ['obj-1', i] } });
	}
	for (let i = 0; i < E.numoutlets; i++) {
		ib.push({ box: { id: 'obj-o' + i, maxclass: 'outlet', index: i + 1, comment: '', numinlets: 1, numoutlets: 0, patching_rect: [40 + i * 40, 160, 30, 30] } });
		il.push({ patchline: { source: ['obj-1', i], destination: ['obj-o' + i, 0] } });
	}
	const sub = { id: E.id, maxclass: 'newobj', text: 'p engine', numinlets: E.numinlets, numoutlets: E.numoutlets, outlettype: E.outlettype, patching_rect: E.patching_rect,
		patcher: { fileversion: 1, appversion: app, classnamespace: 'box', rect: [100, 100, 760, 320], boxes: ib, lines: il } };
	P.boxes[box.indexOf(E)] = { box: sub };
	return finish(E.id);

	// o.wide: every signal object of the voice goes in [p engine], except envelopes, ramps, LFO, sends and o.keep
	function wide() {
		const KEEP = /^(adsr~|line~|phasor~|cycle~|\+~ 0\.25|receive~|send~|out~|edge~|mute~)/;
		const sig = b => b.maxclass === 'newobj' && /^\S+~/.test(b.text || '');
		const mv = new Set(box.filter(b => sig(b) && !KEEP.test(b.text) && !(o.keep || []).includes(b.id)).map(b => b.id));
		return enclose(P, mv, 'obj-r0', 'engine', x, y);
	}

	function finish(engine) {

	// voice script -> mute~ (new last outlet)
	const m = add({ maxclass: 'newobj', text: 'mute~', numinlets: 1, numoutlets: 1, outlettype: [''], patching_rect: [x + 320, y - 40, 45, 22] });
	js.numoutlets += 1; js.outlettype = (js.outlettype || []).concat(['']);
	link(js.id, js.numoutlets - 1, m, 0); link(m, 0, engine, 0);

	// silence detector: 1e-6 on an envelope (0.3 s), 1e-5 on the sound (1 s)
	const outs = box.filter(b => /^out~/.test(b.text || '')).sort((a, b) => a.text < b.text ? -1 : 1);
	const src = o.env ? [o.env] : outs.map(t => P.lines.find(l => l.patchline.destination[0] === t.id).patchline.source);
	const code = `// silence of the voice: a short pulse 4 times a second while the input is at 0\nHistory q(0);\nl = max(abs(in1), abs(in2));\nq = q + 1;\nif (l > ${o.env ? '0.000001' : '0.00001'}) { q = 0; }\nh = floor(${o.env ? '0.3' : '1'} * samplerate);\nout1 = (q > h) * (wrap(q - h, 0, floor(0.25 * samplerate)) < 64);\n`;
	const gb = [{ box: { id: 'obj-1', maxclass: 'codebox', code, fontface: 0, fontname: '<Monospaced>', fontsize: 12.0, numinlets: 2, numoutlets: 1, outlettype: [''], patching_rect: [20, 60, 560, 220] } },
		{ box: { id: 'obj-2', maxclass: 'newobj', text: 'in 1', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [20, 20, 30, 22] } },
		{ box: { id: 'obj-3', maxclass: 'newobj', text: 'in 2', numinlets: 0, numoutlets: 1, outlettype: [''], patching_rect: [100, 20, 30, 22] } },
		{ box: { id: 'obj-4', maxclass: 'newobj', text: 'out 1', numinlets: 1, numoutlets: 0, patching_rect: [20, 300, 37, 22] } }];
	const gl = [['obj-2', 0, 'obj-1', 0], ['obj-3', 0, 'obj-1', 1], ['obj-1', 0, 'obj-4', 0]].map(l => ({ patchline: { source: [l[0], l[1]], destination: [l[2], l[3]] } }));
	const g = add({ maxclass: 'newobj', text: 'gen~', numinlets: 2, numoutlets: 1, outlettype: ['signal'], patching_rect: [x + 380, y - 40, 60, 22],
		patcher: { fileversion: 1, appversion: app, classnamespace: 'dsp.gen', rect: [100, 100, 620, 380], default_fontsize: 12.0, default_fontname: 'Arial', gridsize: [15.0, 15.0], boxes: gb, lines: gl } });
	src.slice(0, 2).forEach((s, i) => link(s[0], s[1], g, i));
	const pulse = (from, k, text, dx) => {
		const e = add({ maxclass: 'newobj', text: 'edge~', numinlets: 1, numoutlets: 2, outlettype: ['bang', 'bang'], patching_rect: [x + dx, y - 10, 45, 22] });
		const t = add({ maxclass: 'message', text, numinlets: 2, numoutlets: 1, outlettype: [''], patching_rect: [x + dx, y + 20, 50, 22] });
		link(from, k, e, 0); link(e, 0, t, 0); link(t, 0, js.id, 0);
	};
	pulse(g, 0, 'silent', 380);
	if (o.missed) pulse(o.missed[0], o.missed[1], 'missed', 460);
	return json;
	}
}

function restScript(s, o = {}) {
	const crlf = s.includes('\r\n');
	s = s.replace(/\r/g, '');
	const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('restScript: ' + a); s = s.replace(a, () => b); };
	const n = +/^outlets = (\d+);/m.exec(s)[1];
	rep('outlets = ' + n + ';', 'outlets = ' + (n + 1) + ';');
	rep('function play(p, v) {\n', 'function play(p, v) {\n	wake();\n');
	if (o.drone) rep('	if (envMode === 2) outlet(3, 1, 20);\n', '	if (envMode === 2) { wake(); outlet(3, 1, 20); }\n');
	s = s.trimEnd() + `

// ---- rest (added by riposo.js): the engine is off while the voice is silent
// "silent" comes 4 times a second from the voice patch. Outlet ${n}: 0 = engine on, 1 = off, to [mute~].
let wokeAt = 0, engineOff = 0;
function wake() { wokeAt = Date.now(); engineOff = 0; outlet(${n}, 0); }
function silent() {
	if (gateOn || Date.now() - wokeAt < ${o.guard || 500}) return;
	engineOff = 1;
	outlet(${n}, 1);
}
` + (o.missed ? `// a Shuffle while the engine is off: engine on for a moment (nothing sounds) and the Shuffle again
const again = new Task(function () { outlet(6, "req", ++req); }, this);
function missed() {
	if (!engineOff) return;
	wake();
	again.cancel();
	again.schedule(30);
}
` : '');
	return crlf ? s.replace(/\n/g, '\r\n') : s;
}

module.exports = { restPatch, restScript, restEngine };
