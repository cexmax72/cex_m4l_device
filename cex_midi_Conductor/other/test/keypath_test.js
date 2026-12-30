// keypath_test.js - checks the key paths of cd_engine.js without Max. Usage: node keypath_test.js [engine of the first version | -] [only this path 1-6]
// With the old engine as argument it also checks that Direct writes the same notes, Take by Take.
const fs = require('fs'), vm = require('vm'), path = require('path');
let bad = 0;
const ok = (c, n, d = '') => { console.log((c ? 'ok  ' : 'NO  ') + n + ' ' + d); if (!c) bad++; };
function load(file, seed) {
	const out = [], w = { post() { }, outlet: (n, ...a) => out.push([n, ...a.flat()]), arrayfromargs: a => Array.from(a), messagename: '', LiveAPI: function () { this.id = 0; }, File: function () { } };
	const c = vm.createContext(w); vm.runInContext(fs.readFileSync(file, 'utf8'), c);
	const run = s => vm.runInContext(s, c);
	run(`rnd = seeded(${seed})`);
	return { out, run, msg(n, ...a) { w.messagename = n; w.__a = a; run('anything(...__a)'); } };
}
const NEW = path.join(__dirname, '../../cd_engine.js'), OLD = process.argv[2] === '-' ? '' : process.argv[2], ONLY = Number(process.argv[3]), mod = (a, n) => ((a % n) + n) % n;
const PATHS = ['Direct', 'Dim 7th', 'Common Tone', 'Mediants', 'Borrowed', 'Bass Walk', 'Mixed'];

if (OLD) {
	let same = 0, n = 0;
	const a = load(OLD, 1), b = load(NEW, 1);
	for (let sc = 0; sc < 16; sc++) for (let take = 1; take < 5; take++) {
		[a, b].forEach(e => { e.msg('Scale', sc); e.msg('Progression', take); e.msg('Melody_Mode', (sc + take * 3) % 12); e.msg('Breath', take / 5); e.msg('Evolve', take / 4); e.msg('Chord_Time', 1 + take % 3); });
		const x = JSON.stringify(a.run(`compose(64,${take})`)), y = JSON.stringify(b.run(`compose(64,${take})`)); n++; if (x === y) same++;
	}
	ok(same === n, 'Direct = first version', same + ' of ' + n + ' takes of 64 bars');
}

// live playing, position by position, with every note checked against the chord or the scale of its moment
const count = {}, why = {};
let notes = 0, arrivals = 0, bridges = 0, short = 0, runs = 0;
const err = (k, d) => { count[k] = (count[k] || 0) + 1; why[k] = why[k] || d; };
for (let p = 1; p < 7; p++) if (!ONLY || ONLY === p) for (let sc = 0; sc < 16; sc++) if (sc !== 4) for (let v = 0; v < 6; v++) {
	const e = load(NEW, p * 1000 + sc * 10 + v), id = PATHS[p] + ' scale ' + sc + ' v' + v; runs++;
	[['Scale', sc], ['Root', (sc * 5 + v) % 12], ['Key_Path', p], ['Bridge', v % 3], ['Chord_Time', v], ['Melody_Mode', (sc + v * 5) % 12], ['Step', v % 3], ['Human', 0], ['Progression', v % 5], ['Chord_Type', (v * 3 + sc) % 8], ['Breath', v % 2 ? 0.6 : 0], ['Sync', 1], ['Melody_Density', 0.9], ['Ghost_Density', 0.8]].forEach(q => e.msg(...q));
	e.msg('tempo', 90); e.msg('state', 1);
	const st = () => e.run('({key,scl,b:bridge?plan.br[bridge.i]:null,pcs:chord?pcsOf(chord.notes):[],root:chord?chord.root:0,low:chord&&chord.mute,cur,iv:intervals(),plan:plan&&plan.to,held:plan&&plan.held,minor:isMinor(),br:!!bridge,quiet:breathLeft>0})');
	// step() itself is wrapped, so that every note is compared with the state in which it was composed
	e.run('const _step=step;step=function(n,sb,bps,sec){_step(n,sb,bps,sec);globalThis.__log=globalThis.__log||[];__log.push([n*sb,key,!!bridge,bridge?bridge.i:-1,scl,cur]);}');
	let last = st(), seen = false;
	for (let ms = 0; ms < 240000; ms += 20) {
		if (v === 4 && ms % 30000 === 9000) e.msg('do', 'newkey');
		if (v === 5 && ms % 25000 === 8000 && last.plan !== null) { const k = e.run('allWays().map(w=>w.to)'); e.msg('do', 'key', k[ms / 1000 % k.length | 0]); }
		if (v === 2 && ms === 100000) { e.msg('ticks', 480); e.msg('poll'); }            // the song jumps back
		e.out.length = 0; e.msg('ticks', (v === 2 && ms >= 100000 ? ms - 100000 : ms) / 1000 * 1.5 * 480); e.msg('poll');
		const s = st();
		if (s.br && !last.br) bridges++;
		if (s.key !== last.key) { arrivals++; if (s.cur !== 0 && !s.quiet) err('not on the tonic', id); }
		e.out.filter(o => o[0] === 0 && o[2] >= 0).forEach(o => {
			notes++;
			const pc = mod(o[2], 12); if (o[1] === 4) return;
			const okNow = q => q.b ? q.pcs.includes(pc) || (o[1] === 1 && pc === q.root) : q.pcs.includes(pc) || q.iv.some(i => mod(i + q.key - pc, 12) === 0);
			if (!okNow(s) && !okNow(last)) err('wrong note', id + ' ' + JSON.stringify(o) + JSON.stringify(s));
			if (s.b && s.low && last.b && o[1] === 1) err('bass under the held note', id);
			if (!(o[4] >= 20) || !isFinite(o[5])) err('bad time', id);
		});
		last = s;
	}
	const lg = e.run('__log'); for (let i = 1; i < lg.length; i++) { if (lg[i][1] !== lg[i - 1][1] && PATHS[p] !== 'Mediants' && p !== 6 && !lg[i - 1][2]) err('change without a bridge', id + ' at ' + lg[i][0]); }
}
ok(!Object.keys(count).length, 'playing', runs + ' runs of 4 minutes, ' + notes + ' notes, ' + bridges + ' bridges, ' + arrivals + ' changes ' + JSON.stringify(count) + JSON.stringify(why));

// the harmony of the paths
const t = load(NEW, 5); t.msg('Scale', 3); t.msg('Root', 0); const rd = (p, sc) => { t.msg('Scale', sc); t.msg('Key_Path', p); return t.run('allWays().map(w=>[w.to,w.br.map(b=>b.name).join(","),w.br.map(b=>pcsOf(b.notes)),w.held])'); };
const d7 = rd(1, 3).map(w => [...w[2][0]].sort((a, b) => a - b).join()); ok(new Set(d7).size === 1 && d7[0] === '2,5,8,11', 'Dim 7th: one chord, three roots', rd(1, 3).map(w => w[1] + '>' + w[0]).join(' '));
let cm = 1; for (let sc = 0; sc < 16; sc++) if (sc !== 4) { const l = rd(2, sc), T = t.run('tonic(scl)'); if (!l.length || !l.every(w => T.some(v => mod(v, 12) === w[3]) && T.some(v => mod(v + w[0], 12) === w[3]))) cm = 0; } ok(cm, 'Common Tone: the note is in both chords, 15 scales');
ok(rd(5, 3).every(w => w[2].every(x => x.join() === w[2][0].join())), 'Bass Walk: the chord stays', rd(5, 3).map(w => w[1] + '>' + w[0]).join(' '));
ok(rd(4, 3).length === 3 && rd(4, 13).length === 3, 'Borrowed', rd(4, 3).map(w => w[1] + '>' + w[0]).join(' ') + ' | ' + rd(4, 13).map(w => w[1] + '>' + w[0]).join(' '));
t.msg('Scale', 4); ok(t.run('pathOn()') === false && t.run('plan') === null, 'Live scale: off');

// export
let ex = 0, sameTake = 1, keep = 1, len = 1;
for (let p = 0; p < 7; p++) for (let q = 0; q < 6; q++) {
	const e = load(NEW, 9); [['Scale', [0, 3, 6, 9, 13, 15][q]], ['Key_Path', p], ['Bridge', q % 3], ['Chord_Time', q % 4 + 1]].forEach(a => e.msg(...a)); e.msg('state', 1); for (let i = 0; i < 400; i++) { e.msg('ticks', i * 14.4); e.msg('poll'); }
	const s0 = e.run('JSON.stringify([key,scl,plan,bridge,due,go,prevKey,cur])'), a = e.run('compose(64,3)'), b = e.run('compose(64,3)'); ex++;
	if (JSON.stringify(a) !== JSON.stringify(b)) sameTake = 0; if (e.run('JSON.stringify([key,scl,plan,bridge,due,go,prevKey,cur])') !== s0) keep = 0;
	a.parts.forEach(l => l.forEach(n => { if (n[1] > a.end || n[1] <= n[0] || n[2] < 0 || n[2] > 127) len = 0; }));
}
ok(sameTake && keep && len, 'export', ex + ' settings: same Take same notes, playing not disturbed, right length');
process.exit(bad ? 1 : 0);
