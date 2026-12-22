// material.js - the Material panel of cex_instr_ModalVoice v3 and cex_audio_Resonator v4 (used by both generators):
// objects of the panel, and the scripts <prefix>_material.js and <prefix>_modes.js, with the table of materials.js.
'use strict';
const fs = require('fs'), path = require('path');
const MATERIALS = require('./materials.js');
const AMBER = [0.94, 0.66, 0.12, 1], GREY = [0.55, 0.55, 0.55, 1];
const both = r => [r, r];
// panel at x = 786, the same in both layouts
const RECTS = {
	lbl_mat: both([792, 4, 60, 16]), Material: both([792, 23, 136, 15]), modes: both([792, 44, 136, 44]),
	Inharm: both([794, 96, 44, 48]), Buzz: both([842, 96, 44, 48]), mdesc: both([792, 148, 138, 14])
};
const NAMES = MATERIALS.map(m => m.name);
const BANK = m => ['Material', ['Material', 'Inharm', 'Buzz', 'Damping', 'Brightness', 'Position', ...m, 'Level']];

// returns { ctl, js, ui(selector) }: the controls, the script and the outlets of its [route]
function build(P, place, prefix, x, y) {
	const label = (k, t, c, w) => { const id = P.comment(t, x, y + 200, w, { textcolor: c }); P.get(id).varname = k; place(P, id, k); return id; };
	label('lbl_mat', 'Material', AMBER, 60);
	const menu = P.menu('Material', 'Material', NAMES, 0, x, y); place(P, menu, 'Material');
	const inh = P.dial('Inharm', 'Inharm', -1, 1, 0, x + 140, y, { color: AMBER }); place(P, inh, 'Inharm');
	const buzz = P.dial('Buzz', 'Buzz', 0, 1, 0.5, x + 200, y, { color: AMBER }); place(P, buzz, 'Buzz');
	const pic = P.v8ui(prefix + '_modes.js', 0, x + 300, y, 136, 44); P.get(pic).varname = 'modes'; place(P, pic, 'modes');
	const desc = label('mdesc', '', GREY, 138);
	const js = P.obj('v8 ' + prefix + '_material.js', x, y + 120);
	const to = (id, k, i) => { const p = P.obj('prepend ' + k, x + i * 120, y + 80); P.link(id, 0, p, 0); P.link(p, 0, js, 0); };
	to(menu, 'material', 0); to(inh, 'inharm', 1); to(buzz, 'buzz', 2);
	P.link(js, 2, pic, 0);
	const SEL = ['act', 'buzzact', 'desc', 'geoact', 'h1', 'h2', 'title', 'xy', 'setx', 'matname'];
	const ui = P.obj('route ' + SEL.join(' '), x + 200, y + 150); P.link(js, 3, ui, 0);
	const pa = P.obj('prepend active', x, y + 180), pb = P.obj('prepend active', x + 120, y + 180), pg = P.obj('prepend active', x + 240, y + 180);
	P.link(ui, 0, pa, 0); P.link(pa, 0, menu, 0); P.link(pa, 0, inh, 0); P.link(ui, 1, pb, 0); P.link(pb, 0, buzz, 0); P.link(ui, 2, desc, 0); P.link(ui, 3, pg, 0);
	const back = P.obj('route inharm geo bank', x, y + 150); P.link(js, 4, back, 0); P.link(back, 0, inh, 0);
	const td = P.obj('live.thisdevice', x + 500, y + 60), dl = P.obj('delay 200', x + 500, y + 90), im = P.msg('init', x + 500, y + 120);
	P.link(td, 0, dl, 0); P.link(dl, 0, im, 0); P.link(im, 0, js, 0);
	return { ctl: { Material: menu, Inharm: inh, Buzz: buzz }, js, ui: k => [ui, SEL.indexOf(k)], geoActive: pg, back };
}
function write(dir, prefix, device, dial) {
	const table = MATERIALS.map(m => '\t{ name: ' + JSON.stringify(m.name) + ', hint: ' + JSON.stringify(m.hint) + ', buzz: ' + (m.buzz ? 1 : 0) + ', modes: ['
		+ m.modes.map(([r, g, l]) => '[' + [r, +(g * m.level).toFixed(4), +l.toFixed(4)].join(', ') + ']').join(', ') + '] }').join(',\n');
	const t = f => fs.readFileSync(path.join(__dirname, 'templates', f), 'utf8').replace(/\r/g, '').replace(/__P__/g, prefix).replace(/__DEVICE__/g, device).replace(/__GEO__/g, dial);
	fs.writeFileSync(path.join(dir, prefix + '_material.js'), t('material.js').replace('__TABLE__', () => table), 'utf8');
	fs.writeFileSync(path.join(dir, prefix + '_modes.js'), t('modes.js'), 'utf8');
}
module.exports = { RECTS, NAMES, BANK, build, write };
