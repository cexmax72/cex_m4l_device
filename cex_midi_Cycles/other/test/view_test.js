// view_test.js - cy_view.js outside Max: every click area of every display sends a message that cy_engine.js understands.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), D = path.join(__dirname, '../..');
const SIZE = { rings: [132, 116], grid: [146, 146], strip: [174, 97], drums: [170, 64], mod: [170, 38], rows: [552, 159], snaps: [188, 98], save: [58, 18] };
const load = (file, w) => { const c = vm.createContext(Object.assign({ inlet: 0, messagename: '', post() { }, arrayfromargs: a => Array.from(a) }, w)); vm.runInContext(fs.readFileSync(path.join(D, file), 'utf8'), c); return (k, ...a) => { c.messagename = k; c.__a = a; return vm.runInContext(k !== 'do' && vm.runInContext(`typeof globalThis['${k}'] === 'function'`, c) ? k + '(...__a)' : 'anything(...__a)', c); }; };
let bad = 0, n = 0;
for (const mode in SIZE) for (const role of [0, 1, 2, 3]) {
	const shown = [], sent = [], en = load('cy_engine.js', { outlet: (o, ...a) => { if (o === 1) shown.push(a.flat()); }, LiveAPI: function () { this.id = 1; this.get = k => (k === 'root_note' ? [0] : [0, 2, 4, 5, 7, 9, 11]); }, Date });
	const gfx = new Proxy({ size: SIZE[mode], text_measure: s => [String(s).length * 5, 9] }, { get: (t, k) => (k in t ? t[k] : () => { }) });
	const vw = load('cy_view.js', { jsarguments: ['', mode], mgraphics: gfx, outlet: (o, ...a) => sent.push(a) });
	const pass = () => { shown.splice(0).forEach(m => vw(m[0], ...m.slice(1))); vw('paint'); };
	en('init'); en('do', 'sel', 1); en('do', 'role', 1, role); pass();
	const [W, H] = SIZE[mode], seen = new Set();
	for (let y = 1; y < H; y += 3) for (let x = 1; x < W; x += 3) { sent.length = 0; vw('onclick', x, y, 1, 0, 0); sent.forEach(m => seen.add(m.join(' '))); }
	const want = { rings: 8, grid: 49, strip: 1, drums: 7, mod: 0, rows: 4 * 9, snaps: 32, save: 1 }[mode]; n++;
	if (seen.size !== want) { bad++; console.log('NO ', mode, seen.size, 'instead of', want, [...seen].slice(0, 12)); }
	for (const s of seen) { const a = s.split(' ').map(v => (isNaN(v) ? v : +v)); en(...a); pass(); n++; }
}
console.log(bad ? bad + ' wrong' : n + ' checks, all ok'); process.exit(bad ? 1 : 0);
