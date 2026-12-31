// engine_test.js - cy_engine.js outside Max: rings against a direct calculation, timing, roles, echo, snapshots, Launchpad.
// Usage: node engine_test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
let bad = 0, n = 0, clock = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('NO  ' + t); } };
function make() {
	const out = [], w = { inlet: 0, messagename: '', post() { }, arrayfromargs: a => Array.from(a), outlet: (o, ...a) => out.push([o, ...a.flat()]), Date: { now: () => clock }, LiveAPI: function () { this.id = 1; this.get = k => (k === 'root_note' ? [0] : [0, 2, 4, 5, 7, 9, 11]); } };
	const c = vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(__dirname, '../../cy_engine.js'), 'utf8'), c);
	const m = (k, ...a) => { w.messagename = k; w.__a = a; return vm.runInContext(k !== 'do' && vm.runInContext(`typeof globalThis['${k}'] === 'function'`, c) ? k + '(...__a)' : 'anything(...__a)', c); };   // as Max: a function with the name of the message comes first
	const d = { out, m, x: s => vm.runInContext(s, c), t: 0, last: k => { const l = out.filter(o => o[0] === 1 && o[1] === k); return l.length ? l[l.length - 1].slice(2) : null; } };
	// runs the clock; events: { o outlet, at beat, ... }
	d.run = (beats, bpm = 120, from) => { const ev = [], dt = 0.02 * bpm / 60; if (from !== undefined) d.t = from; const end = d.t + beats; m('tempo', bpm); m('state', 1); for (; d.t < end - 1e-9; d.t += dt) { m('ticks', d.t * 480); m('cpu', clock); const k = out.length; m('poll'); out.slice(k).forEach(o => { if ([0, 5, 6].includes(o[0])) ev.push({ o: o[0], at: d.t + o[o.length - 1] / 1000 * bpm / 60, a: o.slice(1) }); }); clock += 20; } return ev; };
	m('init'); return d;
}
const near = (a, b, e = 0.006) => Math.abs(a - b) < e;

// 1. the lengths: every pad of every rule, against a plain loop
{ const d = make(); let c = 0;
	for (let s = 3; s <= 8; s++) for (let p = 0; p < 8; p++) for (let q = 0; q < 8; q++) for (let k = 0; k < s * s; k++) {
		const P = d.x(`walk(${Math.floor(k / s)},${k % s},${s},${p},${q})`), v = []; let a = Math.floor(k / s), b = k % s;
		for (let i = 0; i < 130; i++) { v.push(b);[a, b] = [b, (p * a + q * b) % s]; }
		for (let i = 0; i < 130; i++) if (P.v[d.x('place')(P, i)][1] !== v[i]) c++;
	}
	ok(c === 0, 'rings different from the plain calculation: ' + c); }
// 2. a melody in time
{ const d = make(); const e = d.run(8).filter(x => x.o === 0 && x.a[0] === 0), v = [1, 1, 2, 3, 5, 0, 5, 5, 2, 7, 1, 0], S = [0, 2, 4, 5, 7, 9, 11];
	ok(e.length >= 32, 'notes in 8 beats: ' + e.length); e.slice(0, 32).forEach((x, i) => { const b = v[i % 12]; ok(near(x.at, i / 4) && x.a[1] === 60 + 12 * Math.floor(b / 7) + S[b % 7], `note ${i} at ${x.at}: ${x.a}`); ok(x.a[2] === (b === 7 ? 115 : 90) && x.a[3] === 63, 'velocity, duration ' + x.a); });
	// the same bar again plays the same thing; Stop empties everything
	const f = d.run(4, 120, 16).filter(x => x.o === 0 && x.a[0] === 0); ok(near(f[0].at, 16) && f[0].a[1] === 60 + S[v[64 % 12]], 'after a jump ' + f[0].a);
	d.m('state', 0); d.m('poll'); ok(d.out.some(o => o[0] === 2), 'halt'); ok(d.last('pos').every(p => p === -1), 'positions after stop'); }
// 3. drums: Repeats on the highest number, silent numbers
{ const d = make(); const e = d.run(4).filter(x => x.o === 0 && x.a[0] === 1), map = [1, 0, 3, 2, 3, 0, 3], num = [0, 36, 38, 42, 46]; let a = 1, b = 3; const w = [];
	for (let i = 0; i < 16; i++) { if (map[b]) for (let j = 0; j < (b === 6 ? 2 : 1); j++) w.push([i / 4 + j / 8, num[map[b]]]);[a, b] = [b, (a + b) % 7]; }
	w.forEach(([t, p], i) => ok(e[i] && near(e[i].at, t) && e[i].a[1] === p, `drum ${i} ${t} ${p} / ${e[i] && [e[i].at, e[i].a]}`)); }
// 4. modulation between Min and Max, back to 0 with stop
{ const d = make(); d.m('R3_Min', 0.2); d.m('R3_Max', 0.8); const e = d.run(8).filter(x => x.o === 6); ok(e.length >= 16 && e.every(x => x.a[0] === 2 && x.a[1] >= 0.2 && x.a[1] <= 0.8), 'mod'); ok(near(e[1].at, 0.5), 'mod time'); d.m('state', 0); const k = d.out.length; d.m('poll'); ok(d.out.slice(k).some(o => o[0] === 6 && o[2] === 0), 'mod back to 0'); }
// 5. echo, also with the transport stopped
{ const d = make(), k = d.out.length, t0 = clock; d.m('key', 60, 100); d.m('key', 60, 0); for (let i = 0; i < 100; i++) { d.m('cpu', clock); d.m('poll'); clock += 20; }
	const e = []; d.out.slice(k).forEach(o => { if (o[0] === 0) e.push(o); }); ok(e.length === 8, 'echoes: ' + e.length); ok(e.every((o, i) => o[1] === 3 && Math.abs(o[3] - 100 * 0.8 ** (i + 1)) <= 0.51), 'echoes softer ' + e.map(o => o[3])); ok(e.every(o => Math.abs(o[2] - 60) <= 14), 'echoes near the note ' + e.map(o => o[2]));
	d.m('key', 60, 100); d.m('R4_On', 0); const q = d.out.length; for (let i = 0; i < 100; i++) { d.m('poll'); clock += 20; } ok(!d.out.slice(q).some(o => o[0] === 0), 'echo off'); }
// 6. Run, Sync, a ring off, another Rate, a pad while it plays, This track
{ const d = make(); d.m('R1_Here', 0); let e = d.run(2); ok(!e.some(x => x.o === 5 && x.a[0] >= 60), 'This track off'); ok(e.some(x => x.o === 0 && x.a[0] === 0), 'still for the Link');
	d.m('R1_Rate', 4); e = d.run(4).filter(x => x.o === 0 && x.a[0] === 0); ok(e.slice(1).every((x, i) => near(x.at - e[i].at, 0.5)), 'Rate 1/8');
	d.m('pad', 2, 5, 127); ok(d.x('S.R1_Start') === 18, 'pad to Start ' + d.x('S.R1_Start')); e = d.run(3).filter(x => x.o === 0 && x.a[0] === 0); ok(e[0].a[1] === 64, 'starts from the pad ' + e[0].a);
	d.m('R1_On', 0); ok(!d.run(2).some(x => x.o === 0 && x.a[0] === 0), 'ring off'); d.m('Run', 0); d.m('poll'); ok(d.run(1).length === 0, 'Run off');
	d.m('Sync', 0); d.m('Run', 1); d.m('state', 0); const k = d.out.length; for (let i = 0; i < 100; i++) { d.m('cpu', clock); d.m('poll'); clock += 20; } ok(d.out.slice(k).filter(o => o[0] === 0 && o[1] === 1).length > 8, 'free clock'); }
// 7. snapshots, saved and restored
{ const d = make(); d.m('do', 'save'); d.m('do', 'snap', 3); const st = d.out.filter(o => o[0] === 4).pop().slice(2); d.m('do', 'rule', 0, 1); d.m('do', 'role', 0, 2); d.m('do', 'drum', 1); d.m('R1_Gate', 1.2); d.m('do', 'snap', 3);
	const I = d.x('JSON.stringify(S)'); ok(I === make().x('JSON.stringify(S)'), 'snapshot gives everything back'); const f = make(); f.m('R2_Size', 5); f.m('restore', ...st); f.m('do', 'snap', 3); ok(f.x('S.R2_Size') === 7, 'after the reload'); ok(st[0].length < 2000, 'size'); }
// 8. Launchpad: every pad and button of both pages does something, lights are colours
{ for (const lay of [0, 1]) for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const d = make(); d.m('layout', lay); d.m('do', 'save'); d.m('do', 'snap', 40 % 32); d.m('R1_A', 3); const st = () => d.x('JSON.stringify([S,sel,cur,clearing,lpSave,rt.map(r=>r.org)])') + d.last('leds') + d.last('side'); d.m('poll');
		const a = st(); if (x < 8) d.m('pad', x, y, 127); else if (y) d.m('side', y, 127); else continue; const same = st() === a, empty = lay && x < 8 && y > 3 && (y - 4) * 8 + x !== 8;
		const quiet = empty || (!lay && x === 0 && y === 6) || (lay && x < 8 && y < 4 && x - 1 === y) || (x === 8 && y === 1); ok(same === quiet, `layout ${lay} x ${x} y ${y} same ${same}`);
		ok(d.last('leds').length === 64 && d.last('side').length === 8 && d.last('leds').every(Number.isInteger), 'lights'); }
	const d = make(); d.m('layout', 1); d.m('side', 7, 127); d.m('pad', 4, 4, 127); d.m('side', 7, 0); ok(d.x('snaps[4]!==null'), 'Save held'); d.m('side', 6, 127); d.m('pad', 4, 4, 127); d.m('side', 6, 0); ok(d.x('snaps[4]===null'), 'Clear held'); }
// 9. limits: all the values at their extremes
{ for (let k = 0; k < 40; k++) { const d = make(); for (let i = 1; i <= 4; i++) { const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); Object.entries({ Role: r(0, 3), Start: r(0, 63), Size: r(3, 8), A: r(0, 7), B: r(0, 7), Rate: r(0, 8), Octave: r(-2, 7), Rests: r(0, 7), Map: r(0, 390624), Repeats: r(1, 4), Shift: r(-2, 2) }).forEach(([q, v]) => d.m(`R${i}_${q}`, v)); } d.m('Scale', k % 15); d.m('key', 40 + k, 100); const e = d.run(6); ok(e.every(x => x.a.every(v => Number.isFinite(v)) && (x.o === 6 || (x.a[x.o === 0 ? 1 : 0] >= 0 && x.a[x.o === 0 ? 1 : 0] <= 127))), 'finite'); d.m('do', 'align'); d.run(1); } }
console.log(bad ? bad + ' of ' + n + ' wrong' : n + ' checks, all ok'); process.exit(bad ? 1 : 0);
