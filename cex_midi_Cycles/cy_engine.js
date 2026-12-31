// cy_engine.js - cex_midi_Cycles (generated from other/templates/engine.js: edit the template)
// Four rings of numbers. A ring starts from two numbers a, b (the pad of the grid) and goes on with next = A*a + B*b modulo Size:
// sooner or later it comes back to where it was, so it is a melody that closes on itself (with some rules after a short intro).
// The numbers become notes, drums, a modulation or the echo of what is played. Idea: Fibonacci Music Box (no code from there).
// The patch polls this script every 20 ms; what starts in the next 100 ms is sent with its delay and [pipe] plays it.
// Inlet 0: <Key> <value> | ticks tempo sig state (transport) | cpu <ms> | poll | key <pitch> <velocity> | layout 0/1 |
//          pad x y v, side i v (Launchpad) | do <...> (displays and buttons) | restore <list> | init
// Outlets: 0 notes for the Link: ring pitch velocity duration delay | 1 displays, layout and Launchpad | 2 halt | 3 controls (<Key> value)
//          4 storage (set <list>) | 5 notes for this track: pitch velocity duration delay | 6 modulation: ring value ramp delay

autowatch = 1;
inlets = 1;
outlets = 7;

const S = {"R1_On":1,"R1_Role":0,"R1_Start":1,"R1_Size":8,"R1_A":1,"R1_B":1,"R1_Rate":6,"R1_Octave":3,"R1_Gate":0.5,"R1_Velocity":90,"R1_Accent":25,"R1_Rests":0,"R1_Chance":1,"R1_Repeats":1,"R1_Min":0,"R1_Max":0.6,"R1_Smooth":0.4,"R1_Echoes":8,"R1_Fade":0.8,"R1_Shift":0,"R1_Here":1,"R1_Map":361576,"R2_On":1,"R2_Role":1,"R2_Start":11,"R2_Size":7,"R2_A":1,"R2_B":1,"R2_Rate":6,"R2_Octave":3,"R2_Gate":0.5,"R2_Velocity":90,"R2_Accent":25,"R2_Rests":0,"R2_Chance":1,"R2_Repeats":2,"R2_Min":0,"R2_Max":0.6,"R2_Smooth":0.4,"R2_Echoes":8,"R2_Fade":0.8,"R2_Shift":0,"R2_Here":1,"R2_Map":361576,"R3_On":1,"R3_Role":2,"R3_Start":1,"R3_Size":5,"R3_A":1,"R3_B":1,"R3_Rate":4,"R3_Octave":3,"R3_Gate":0.5,"R3_Velocity":90,"R3_Accent":25,"R3_Rests":0,"R3_Chance":1,"R3_Repeats":1,"R3_Min":0,"R3_Max":0.6,"R3_Smooth":0.4,"R3_Echoes":8,"R3_Fade":0.8,"R3_Shift":0,"R3_Here":1,"R3_Map":361576,"R4_On":1,"R4_Role":3,"R4_Start":1,"R4_Size":8,"R4_A":1,"R4_B":2,"R4_Rate":5,"R4_Octave":3,"R4_Gate":0.5,"R4_Velocity":90,"R4_Accent":25,"R4_Rests":0,"R4_Chance":1,"R4_Repeats":1,"R4_Min":0,"R4_Max":0.6,"R4_Smooth":0.4,"R4_Echoes":8,"R4_Fade":0.8,"R4_Shift":0,"R4_Here":1,"R4_Map":361576,"Scale":0,"Root":0,"Run":1,"Sync":1}, SNAPKEYS = ["R1_On","R1_Role","R1_Start","R1_Size","R1_A","R1_B","R1_Rate","R1_Octave","R1_Gate","R1_Velocity","R1_Accent","R1_Rests","R1_Chance","R1_Repeats","R1_Min","R1_Max","R1_Smooth","R1_Echoes","R1_Fade","R1_Shift","R1_Here","R1_Map","R2_On","R2_Role","R2_Start","R2_Size","R2_A","R2_B","R2_Rate","R2_Octave","R2_Gate","R2_Velocity","R2_Accent","R2_Rests","R2_Chance","R2_Repeats","R2_Min","R2_Max","R2_Smooth","R2_Echoes","R2_Fade","R2_Shift","R2_Here","R2_Map","R3_On","R3_Role","R3_Start","R3_Size","R3_A","R3_B","R3_Rate","R3_Octave","R3_Gate","R3_Velocity","R3_Accent","R3_Rests","R3_Chance","R3_Repeats","R3_Min","R3_Max","R3_Smooth","R3_Echoes","R3_Fade","R3_Shift","R3_Here","R3_Map","R4_On","R4_Role","R4_Start","R4_Size","R4_A","R4_B","R4_Rate","R4_Octave","R4_Gate","R4_Velocity","R4_Accent","R4_Rests","R4_Chance","R4_Repeats","R4_Min","R4_Max","R4_Smooth","R4_Echoes","R4_Fade","R4_Shift","R4_Here","R4_Map","Scale","Root"], INTS = {"R1_On":1,"R1_Role":1,"R1_Start":1,"R1_Size":1,"R1_A":1,"R1_B":1,"R1_Rate":1,"R1_Octave":1,"R1_Velocity":1,"R1_Accent":1,"R1_Rests":1,"R1_Repeats":1,"R1_Echoes":1,"R1_Shift":1,"R1_Here":1,"R1_Map":1,"R2_On":1,"R2_Role":1,"R2_Start":1,"R2_Size":1,"R2_A":1,"R2_B":1,"R2_Rate":1,"R2_Octave":1,"R2_Velocity":1,"R2_Accent":1,"R2_Rests":1,"R2_Repeats":1,"R2_Echoes":1,"R2_Shift":1,"R2_Here":1,"R2_Map":1,"R3_On":1,"R3_Role":1,"R3_Start":1,"R3_Size":1,"R3_A":1,"R3_B":1,"R3_Rate":1,"R3_Octave":1,"R3_Velocity":1,"R3_Accent":1,"R3_Rests":1,"R3_Repeats":1,"R3_Echoes":1,"R3_Shift":1,"R3_Here":1,"R3_Map":1,"R4_On":1,"R4_Role":1,"R4_Start":1,"R4_Size":1,"R4_A":1,"R4_B":1,"R4_Rate":1,"R4_Octave":1,"R4_Velocity":1,"R4_Accent":1,"R4_Rests":1,"R4_Repeats":1,"R4_Echoes":1,"R4_Shift":1,"R4_Here":1,"R4_Map":1,"Scale":1,"Root":1,"Run":1,"Sync":1};
const RATE = [4,2,1,0.666666667,0.5,0.333333333,0.25,0.166666667,0.125], SCALES = [null,[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,3,5,7,9,10],[0,1,3,5,7,8,10],[0,2,4,6,7,9,11],[0,2,4,5,7,9,10],[0,2,3,5,7,8,11],[0,2,4,7,9],[0,3,5,7,10],[0,2,3,7,8],[0,1,5,7,10],[0,1,3,7,8],[0,2,4,6,8,10],[0,1,2,3,4,5,6,7,8,9,10,11]], DRUM = [0, 36, 38, 42, 46];
const NOTES = 0, DRUMS = 1, MOD = 2, ECHO = 3, NS = 32;
const HUES = [1, 33, 45, 49, 57, 9, 21, 5, 37, 13, 53, 41], RINGCOL = [33, 45, 49, 57];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mod = (a, n) => ((a % n) + n) % n;
const seen = {}, cache = [{}, {}, {}, {}];
const rt = [0, 1, 2, 3].map(() => ({ nx: 0, org: 0, was: 0, q: [], pos: -1, val: -1 }));
let ticks = 0, tempo = 120, tstate = 0, cpu = 0, lastCpu = -1, freeBeat = 0, running = 0;
let liveRoot = 0, liveIv = [0, 2, 4, 5, 7, 9, 11], obs = [];
let sel = 0, lay = 0, shown = '', saving = 0, clearing = 0, lpSave = 0, cur = -1, snaps = new Array(NS).fill(null), echoes = [], lastDeg = 0;

const K = (i, k) => 'R' + (i + 1) + '_' + k, G = (i, k) => S[K(i, k)];
function put(k, ...v) { const s = v.join(' '); if (seen[k] === s) return; seen[k] = s; outlet(1, [k].concat(v)); }
// random number that depends only on its arguments: the same bar of the song plays the same thing
function hash(a, b) {
	let x = Math.imul((a | 0) + 0x9e37, 0x9e3779b1) ^ Math.imul((b | 0) + 0x51ed, 0x85ebca6b);
	x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
	return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
}

// ---------- the ring ----------
function walk(a, b, n, p, q) {
	const at = {}, v = [];
	a = mod(a, n); b = mod(b, n);
	for (; ;) {
		const k = a * 8 + b;
		if (at[k] !== undefined) return { v, intro: at[k], loop: v.length - at[k] };
		at[k] = v.length; v.push([a, b]);
		[a, b] = [b, (p * a + q * b) % n];
	}
}
function path(i) {
	const c = cache[i], s = G(i, 'Start'), n = G(i, 'Size'), p = G(i, 'A'), q = G(i, 'B'), k = [s, n, p, q].join();
	if (c.k !== k) { c.k = k; c.P = walk(s >> 3, s & 7, n, p, q); }
	return c.P;
}
const place = (P, i) => (i < 0 ? P.intro + mod(i - P.intro, P.loop) : i < P.v.length ? i : P.intro + (i - P.intro) % P.loop);
// number of the ring every pad belongs to (64 values, -1 outside)
let orbK = '', orbV = null;
function orbits(i) {
	const n = G(i, 'Size'), p = G(i, 'A'), q = G(i, 'B'), k = [n, p, q].join();
	if (k === orbK) return orbV;
	const id = new Array(64).fill(-1); let c = 0;
	for (let j = 0; j < n * n; j++) {
		let a = Math.floor(j / n), b = j % n; const tr = [];
		while (id[a * 8 + b] === -1) { id[a * 8 + b] = -2; tr.push(a * 8 + b); [a, b] = [b, (p * a + q * b) % n]; }
		const f = id[a * 8 + b] === -2 ? c++ : id[a * 8 + b];
		tr.forEach(t => { id[t] = f; });
	}
	orbK = k; orbV = id; return id;
}
const drumOf = (i, b) => Math.floor(Math.round(G(i, 'Map')) / Math.pow(5, b)) % 5;
const silent = (i, b) => { const r = G(i, 'Role'); return r === DRUMS ? !drumOf(i, b) : r === NOTES ? b < G(i, 'Rests') : false; };

// ---------- scale ----------
const iv = () => (S.Scale === 0 ? liveIv : SCALES[S.Scale]), root = () => (S.Scale === 0 ? liveRoot : S.Root);
function pitch(d) { const s = iv(), n = s.length; return root() + 12 * Math.floor(d / n) + s[mod(d, n)]; }   // degree 0 = the root in the octave -2
function degreeOf(p) {                                      // nearest degree of a played note
	const n = iv().length; let best = 0, bd = 99;
	const o = Math.floor((p - root()) / 12);
	for (let d = o * n; d <= (o + 1) * n; d++) { const q = Math.abs(pitch(d) - p); if (q < bd) { bd = q; best = d; } }
	return best;
}
function readScale() {
	const s = new LiveAPI('live_set');
	if (!s || s.id == 0) return;
	const r = [].concat(s.get('root_note')), v = [].concat(s.get('scale_intervals')).filter(x => !isNaN(x)).map(Number);
	if (r.length && !isNaN(r[r.length - 1])) liveRoot = Number(r[r.length - 1]);
	if (v.length > 1) liveIv = v;                             // Max without Live gives an empty scale
}

// ---------- what goes out ----------
function note(i, p, v, dur, delay) {
	p = Math.round(p); if (p < 0 || p > 127) return;
	const l = [p, clamp(Math.round(v), 1, 127), Math.max(5, Math.round(dur)), Math.max(0, Math.round(delay))];
	outlet(0, [i].concat(l));
	if (G(i, 'Here')) outlet(5, l);
}
function sendMod(i, v, ramp, delay) { outlet(6, i, v, Math.max(3, ramp), Math.max(0, Math.round(delay))); }
function step(i, n, delay, ms) {
	const r = rt[i], P = path(i), k = n - r.org, at = place(P, k), b = P.v[at][1], top = b === G(i, 'Size') - 1, role = G(i, 'Role');
	const vel = G(i, 'Velocity') + (top ? G(i, 'Accent') : 0);
	r.q.push([n, at]);
	if (role === NOTES) {
		if (silent(i, b) || hash(n, i) >= G(i, 'Chance')) return;
		note(i, pitch(b) + 12 * (G(i, 'Octave') + 2), vel, ms * G(i, 'Gate'), delay);
	} else if (role === DRUMS) {
		const d = DRUM[drumOf(i, b)], m = top ? G(i, 'Repeats') : 1;
		if (d) for (let j = 0; j < m; j++) note(i, d, vel * (1 - 0.15 * j), ms / m * G(i, 'Gate'), delay + j * ms / m);
	} else {
		r.val = G(i, 'Min') + (G(i, 'Max') - G(i, 'Min')) * b / (G(i, 'Size') - 1);
		sendMod(i, r.val, G(i, 'Smooth') * ms, delay);
	}
}
// a played note starts the ring of the last two degrees played, softer and softer
function onKey(p, v) {
	if (!(v > 0)) return;
	const d = degreeOf(p), t = Date.now();
	for (let i = 0; i < 4; i++) {
		if (!G(i, 'On') || G(i, 'Role') !== ECHO) continue;
		const n = G(i, 'Size'), P = walk(lastDeg, d, n, G(i, 'A'), G(i, 'B')), base = d - mod(d, n), ms = RATE[G(i, 'Rate')] * 60000 / tempo;
		for (let j = 1; j <= G(i, 'Echoes'); j++) {
			const vel = v * Math.pow(G(i, 'Fade'), j); if (vel < 1) break;
			echoes.push({ t: t + j * ms, i, p: pitch(base + P.v[place(P, j)][1]) + 12 * G(i, 'Shift'), v: vel, d: ms * G(i, 'Gate') });
		}
	}
	if (echoes.length > 400) echoes.splice(0, echoes.length - 400);
	lastDeg = d;
}
function playEchoes() {
	if (!echoes.length) return;
	const t = Date.now(), keep = [];
	echoes.forEach(e => { if (!G(e.i, 'On') || G(e.i, 'Role') !== ECHO) return; if (e.t < t + 40) note(e.i, e.p, e.v, e.d, e.t - t); else keep.push(e); });
	echoes = keep;
}

// ---------- clock ----------
function halt() { outlet(2, 'halt'); echoes = []; for (let i = 0; i < 4; i++) { rt[i].was = 0; rt[i].q = []; rt[i].pos = -1; restMod(i); } }
function restMod(i) { if (rt[i].val >= 0) { rt[i].val = -1; sendMod(i, 0, 30, 0); } }
function poll() {
	const bps = tempo / 60, look = 0.1 * bps, dt = lastCpu >= 0 ? clamp(cpu - lastCpu, 0, 1000) : 0, run = S.Run && (S.Sync ? tstate : 1);
	if (!S.Sync && run) freeBeat += dt / 1000 * bps;
	lastCpu = cpu;
	playEchoes();
	if (!run) { if (running) { running = 0; halt(); show(); } return; }
	const now = S.Sync ? ticks / 480 : freeBeat;
	if (!running) { running = 1; rt.forEach(r => { r.org = 0; r.was = 0; }); }
	for (let i = 0; i < 4; i++) {
		const r = rt[i], sb = RATE[G(i, 'Rate')];
		if (!G(i, 'On') || G(i, 'Role') === ECHO) { r.was = 0; r.pos = -1; r.q = []; continue; }
		if (!r.was || r.sb !== sb) {                               // starts, or another Rate: the ring goes on from where it was
			const at = r.was ? r.nx - r.org : null;
			r.nx = Math.floor(now / sb + 1e-6); if ((now - r.nx * sb) / bps > 0.08 || at !== null) r.nx++;
			if (at !== null) r.org = r.nx - at;
			r.was = 1; r.sb = sb; r.q = [];
		} else if (r.nx * sb < now - 0.25 * bps - 1e-6 || r.nx * sb > now + look + 2 * sb) { r.nx = Math.ceil(now / sb - 1e-6); r.q = []; }   // the song jumped
		for (let k = 0; k < 64 && r.nx * sb < now + look; k++) { step(i, r.nx, (r.nx * sb - now) / bps * 1000, sb / bps * 1000); r.nx++; }
		while (r.q.length && r.q[0][0] * sb <= now + 1e-6) r.pos = r.q.shift()[1];
	}
	const k = rt.map(r => r.pos + ' ' + r.val).join(); if (k !== shown) { shown = k; show(); }           // the displays only when something moves
}

// ---------- commands ----------
function set(k, v) { if (S[k] === v) return; const o = S[k]; S[k] = v; outlet(3, k, v); changed(k, o); }
function changed(k, old) {
	const m = /^R(\d)_(.+)$/.exec(k);
	if (!m) { if (k === 'Sync') { halt(); running = 0; } return; }
	const i = m[1] - 1, r = rt[i];
	if (m[2] === 'Start') { r.org = r.nx; r.pos = -1; r.q = []; }
	if (m[2] === 'On' || m[2] === 'Role') restMod(i);
}
function rule(i, d) {
	const n = G(i, 'Size'), s = G(i, 'Start'); let c = (G(i, 'A') % n) * n + G(i, 'B') % n;
	for (let g = 0; g < n * n; g++) { c = mod(c + d, n * n); if (walk(s >> 3, s & 7, n, Math.floor(c / n), c % n).v.length > 2) break; }
	set(K(i, 'A'), Math.floor(c / n)); set(K(i, 'B'), c % n);
}
function startAt(a, b) {
	if (a >= G(sel, 'Size') || b >= G(sel, 'Size')) return;
	const s = a * 8 + b;
	if (G(sel, 'Start') === s) changed(K(sel, 'Start')); else set(K(sel, 'Start'), s);
	set(K(sel, 'On'), 1);
}
function align() { rt.forEach(r => { r.org = 0; }); const b = (S.Sync ? ticks / 480 : freeBeat) + 0.1 * tempo / 60, q = Math.ceil(b - 1e-6); rt.forEach((r, i) => { r.org = Math.round(q / RATE[G(i, 'Rate')]); }); }
function toggle(k) { set(k, S[k] ? 0 : 1); }
function snap(i) {
	if (saving || lpSave) { snaps[i] = SNAPKEYS.map(k => +(+S[k]).toFixed(4)); cur = i; saving = 0; store(); }
	else if (clearing) { snaps[i] = null; if (cur === i) cur = -1; store(); }
	else if (snaps[i]) { cur = i; SNAPKEYS.forEach((k, j) => { if (snaps[i][j] !== undefined) set(k, snaps[i][j]); }); }
}
function store() { const l = []; snaps.forEach((s, i) => { if (s) l.push(i + ':' + s.join('/')); }); outlet(4, ['set'].concat(l.length ? l : ['none'])); }
function loadSnaps(l) {
	snaps = new Array(NS).fill(null);
	l.forEach(t => { const m = /^(\d+):(.+)$/.exec(String(t)); if (m && +m[1] < NS) snaps[+m[1]] = m[2].split('/').map(Number); });
}
function setDrum(b) { const d = drumOf(sel, b); set(K(sel, 'Map'), Math.round(G(sel, 'Map')) + ((d + 1) % 5 - d) * Math.pow(5, b)); }
function action(m, a, b) {
	switch (m) {
		case 'sel': sel = a; break;
		case 'on': toggle(K(a, 'On')); break;
		case 'role': set(K(a, 'Role'), b); break;
		case 'rate': set(K(a, 'Rate'), clamp(G(a, 'Rate') + b, 0, RATE.length - 1)); break;
		case 'rule': rule(a < 0 ? sel : a, b || 1); break;
		case 'cell': startAt(a, b); break;
		case 'drum': setDrum(a); break;
		case 'align': align(); break;
		case 'save': saving = saving ? 0 : 1; break;
		case 'snap': snap(a); break;
		case 'unsnap': snaps[a] = null; if (cur === a) cur = -1; store(); break;
	}
}
function onPad(x, y, v) {
	if (!(v > 0)) return;
	if (!lay) { startAt(x, 7 - y); return; }
	if (y > 3) { snap((y - 4) * 8 + x); return; }
	if (x === 0) toggle(K(y, 'On')); else if (x < 5) set(K(y, 'Role'), x - 1); else if (x < 7) action('rate', y, x === 5 ? -1 : 1); else rule(y, 1);
}
function onSide(i, v) {
	if (lay && i === 6) { clearing = v > 0 ? 1 : 0; return; }
	if (lay && i === 7) { lpSave = v > 0 ? 1 : 0; return; }
	if (!(v > 0)) return;
	if (i > 0 && i < 5) sel = i - 1; else if (i === 5) toggle('Run'); else if (i === 6) rule(sel, -1); else if (i === 7) rule(sel, 1);
}

// ---------- displays and lights ----------
function show() {
	put('sel', sel); put('roles', G(0, 'Role'), G(1, 'Role'), G(2, 'Role'), G(3, 'Role'));
	const pos = [];
	for (let i = 0; i < 4; i++) {
		const P = path(i);
		put('r' + i, G(i, 'On'), G(i, 'Role'), G(i, 'Size'), G(i, 'A'), G(i, 'B'), G(i, 'Rate'), P.intro, P.loop);
		put('p' + i, ...P.v.map(q => q[1])); put('m' + i, ...P.v.map(q => (silent(i, q[1]) ? 1 : 0)));
		pos.push(rt[i].pos < P.v.length ? rt[i].pos : -1);
	}
	put('pos', ...pos);
	const P = path(sel), id = orbits(sel), n = G(sel, 'Size'), s = G(sel, 'Start'), on = new Array(64).fill(0), now = pos[sel] >= 0 ? P.v[pos[sel]] : null, here = now ? now[0] * 8 + now[1] : -1;
	P.v.forEach(q => { on[q[0] * 8 + q[1]] = 1; });
	put('cells', ...id); put('on', ...on); put('at', here, ((s >> 3) % n) * 8 + (s & 7) % n);
	put('map', n, ...[0, 1, 2, 3, 4, 5, 6, 7].map(b => drumOf(sel, b)));
	put('modv', rt[sel].val < 0 ? 0 : +rt[sel].val.toFixed(3));
	put('snaps', cur, saving, ...snaps.map(q => (q ? 1 : 0)));
	const L = [], side = [lay ? 9 : 45];
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
		if (!lay) { const k = x * 8 + 7 - y, h = id[k] < 0 ? 0 : HUES[id[k] % HUES.length]; L.push(id[k] < 0 ? 0 : k === here ? 3 : on[k] ? (h === 1 ? 2 : h) : h === 1 ? 1 : h + 2); }
		else if (y > 3) { const k = (y - 4) * 8 + x; L.push(k === cur ? 3 : snaps[k] ? 37 : 1); }
		else L.push(x === 0 ? RINGCOL[y] + (G(y, 'On') ? 0 : 2) : x < 5 ? (G(y, 'Role') === x - 1 ? RINGCOL[y] : 1) : x < 7 ? 13 + (x === 5 ? 2 : 0) : 9);
	}
	for (let i = 0; i < 4; i++) side.push(RINGCOL[i] + (i === sel ? 0 : 2));
	side.push(S.Run ? 21 : 23); if (lay) side.push(clearing ? 9 : 11, lpSave ? 5 : 7); else side.push(11, 9);
	put('leds', ...L); put('side', ...side);
}
function init() {
	readScale();
	obs = ['root_note', 'scale_intervals'].map(k => { const o = new LiveAPI(function () { readScale(); }, 'live_set'); if (o && o.id != 0) o.property = k; return o; });
	for (const k in seen) delete seen[k];
	show();
}
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	switch (m) {
		case 'poll': poll(); return;
		case 'ticks': ticks = a[0]; return;
		case 'tempo': tempo = a[0] || 120; return;
		case 'state': tstate = a[0] ? 1 : 0; return;
		case 'cpu': cpu = a[0]; return;
		case 'key': onKey(a[0], a[1]); return;
		case 'layout': lay = a[0] ? 1 : 0; clearing = lpSave = 0; show(); return;
		case 'pad': onPad(a[0], a[1], a[2]); show(); return;
		case 'side': onSide(a[0], a[1]); show(); return;
		case 'do': action.apply(null, a); show(); return;
		case 'restore': loadSnaps(a); show(); return;
	}
	if (!(m in S)) return;
	const v = INTS[m] ? Math.round(a[0]) : a[0], o = S[m];
	if (o === v) return;
	S[m] = v; changed(m, o); show();
}
