// midifrom.js - the "MIDI From" panel of the audio effects (v2 of cex_audio_Resonator and cex_audio_ModalFx)
// Live routes the notes of another track to the MIDI input of the device: [live.routing] on the port
// midi_inputs fills the menus Track and Channel, [midiin] receives the notes.
// Used by cex_instr_Strings/other/genera_device.js and cex_audio_Filter/other/genera_device.js.
'use strict';
const X = 666, W = 784;                        // the panel is added on the right of the v1 device (664 px)
const PURPLE = [0.69, 0.66, 0.93, 1], GREY = [0.72, 0.72, 0.72, 1], LIGHT = [0.92, 0.92, 0.92, 1], CTRL = [0.27, 0.27, 0.28, 1];
const both = r => [r, r];                      // same place in the layouts A and B

const RECTS = {
	panBG: both([0, 0, W, 169]), panM2: both([X, 2, 116, 165]),
	lbl_midi: both([X + 5, 4, 60, 16]), MIDI: both([X + 72, 5, 38, 14]),
	mtype: both([X + 6, 26, 104, 18]), mchan: both([X + 6, 47, 104, 18])
};

// P = patcher of the generator, place(id, key) gives an object its rect; returns the object that sends "note p v"
function build(P, place, x, y) {
	const add = (text, ni, no, types, dx, dy) => P.add({ maxclass: 'newobj', text, numinlets: ni, numoutlets: no,
		outlettype: types || new Array(no).fill(''), patching_rect: [x + dx, y + dy, Math.max(40, text.length * 7 + 12), 22] });
	const msg = (text, dx, dy) => P.add({ maxclass: 'message', text, numinlets: 2, numoutlets: 1, outlettype: [''],
		patching_rect: [x + dx, y + dy, text.length * 7 + 14, 22] });
	const named = (id, k) => { P.get(id).varname = k; return place(id, k); };
	const td = add('live.thisdevice', 1, 3, ['bang', 'int', 'int'], 0, 0), pt = msg('port midi_inputs', 0, 30), lr = add('live.routing', 1, 5, null, 0, 70);
	P.link(td, 0, pt, 0); P.link(pt, 0, lr, 0);
	[['mtype', 2, 0, 'type $1'], ['mchan', 3, 1, 'channel $1']].forEach(([k, avail, cur, m], i) => {
		const dx = i * 260;
		const tl = add('t l clear', 1, 2, null, dx, 110), it = add('iter', 1, 1, null, dx, 140), ap = add('prepend append', 1, 1, null, dx, 170),
			sy = add('prepend setsymbol', 1, 1, null, dx + 120, 140), mm = msg(m, dx, 240);
		const mn = P.add({ maxclass: 'umenu', numinlets: 1, numoutlets: 3, outlettype: ['int', '', ''], parameter_enable: 0,
			items: [], fontsize: 10, patching_rect: [x + dx, y + 210, 104, 18], textcolor: GREY,
			bgfillcolor_type: 'color', bgfillcolor_color: CTRL, color: GREY });
		named(mn, k);
		P.link(lr, avail, tl, 0); P.link(tl, 1, mn, 0); P.link(tl, 0, it, 0); P.link(it, 0, ap, 0); P.link(ap, 0, mn, 0);
		P.link(lr, cur, sy, 0); P.link(sy, 0, mn, 0);
		P.link(mn, 0, mm, 0); P.link(mm, 0, lr, 0);
	});
	named(P.comment('MIDI From', x, y + 280, 80, { textcolor: PURPLE }), 'lbl_midi');
	const mi = add('midiin', 1, 1, ['int'], 560, 0), mp = add('midiparse', 1, 8, null, 560, 30), pn = add('prepend mnote', 1, 1, null, 560, 60);
	P.link(mi, 0, mp, 0); P.link(mp, 0, pn, 0);
	return pn;
}

module.exports = { RECTS, build, X, W, PURPLE, LIGHT, GREY, both };
