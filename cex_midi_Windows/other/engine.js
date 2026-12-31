// Time Windows: up to eight voices; every voice plays one note in a cycle, that starts at a free moment inside a window and ends at
// a free moment inside another (J. Anthony Allen, "time brackets"). The clock is in seconds, not in beats.
let T = 0, V = [], cycle = -1;
function stepBeats() { return 1; }
function step() { }
function total() { return S.Cycle * 1000; }
function place(i) { const v = V[i]; const n = Math.round(S.Voices); return v && v.c !== null ? v.c : mod((i + 0.15 + 0.5 * hash(i, 7, S.Seed)) / n, 1); }
function plan(i, cy) {
	const c = place(i), w = S.Window / 2, L = S.Hold * (0.6 + 0.8 * hash(i, 8, S.Seed)), h = k => hash(cy, i * 9 + k, S.Seed), v = V[i] || (V[i] = { c: null });
	v.a = c - w / 2; v.b = c + w / 2; v.e = v.a + L; v.f = v.b + L; v.s = v.a + (v.b - v.a) * h(1); v.t = Math.max(v.s + 0.02, v.e + (v.f - v.e) * h(2)); v.on = h(3) >= S.Rests; v.done = 0; v.play = 0;
	const ch = v.d === undefined || h(4) < S.Change ? Math.floor(hash(cy, i, S.Seed + 50) * 1000) : v.d; v.d = ch; v.p = pitch(i, ch); v.vel = S.Velocity * (1 - S.Vel_Rnd * 0.8 * h(5));
}
function pitch(i, r) {
	const n = Math.round(S.Voices), z = (i + 0.5) / n * S.Span, b = 12 * (S.Base + 1) + liveRoot, u = (r % 100) / 100;
	if (S.Notes === 1) return b + 7 * Math.floor(z * 12 / 7 + u * 1.5);
	if (S.Notes === 2) { const k = Math.max(1, Math.round(Math.pow(2, z + u * 0.6))); return Math.round(b + 12 * Math.log2(k)); }
	if (S.Notes === 3) return b + Math.floor((z + u * 0.7) * 12);
	return degree(Math.floor((z + u * 0.7) * liveIv.length), S.Base - 1);
}
function start() { for (let i = 0; i < 8; i++) if (!V[i]) V[i] = { c: null }; }
function started() { T = 0; cycle = -1; }
function stopped() { cycle = -1; T = 0; V.forEach(v => { v.play = 0; }); }
function tick(now, dt) {
	const n = Math.round(S.Voices), C = total(); if (cycle < 0) { cycle = 0; T = 0; for (let i = 0; i < 8; i++) plan(i, 0); }
	T += dt; if (T >= C) { T -= C; cycle++; for (let i = 0; i < 8; i++) plan(i, cycle); }
	for (let i = 0; i < n; i++) { const v = V[i], s = mod(v.s, 1) * C; if (v.on && !v.done && T >= s && T < s + 1000) { v.done = 1; v.play = (v.t - v.s) * C; play(v.p, v.vel, Math.min(600000, v.play), 0); } if (v.play > 0) v.play -= dt; }
}
function changed(m) { if (/Voices|Window|Hold|Seed|Notes|Span|Base|scale/.test(m) && cycle >= 0) for (let i = 0; i < 8; i++) { const d = V[i].done, p = V[i].play; plan(i, cycle); V[i].done = d; V[i].play = p; } }
function onGrid(x, y, v) { if (v) action("place", y, (x + 0.5) / 8); }
function action(m, a, b) { if (m === "place") { start(); V[a].c = b; keep(); if (cycle >= 0) { const d = V[a].done, p = V[a].play; plan(a, cycle); V[a].done = mod(V[a].s, 1) * total() > T + 100 ? 0 : d; V[a].play = p; } } else if (m === "shuffle") { V.forEach(v => { v.c = null; v.d = undefined; }); setCtl("Seed", irnd(1000)); keep(); if (cycle >= 0) for (let i = 0; i < 8; i++) plan(i, cycle); } }
function keep() { save(V.map(v => (v.c === null ? -1 : +v.c.toFixed(3)))); }
function onRestore(l) { start(); l.slice(0, 8).forEach((c, i) => { V[i].c = c < 0 ? null : c; }); }
function show() {
	start(); const n = Math.round(S.Voices), r = []; if (cycle < 0) for (let i = 0; i < 8; i++) plan(i, 0); if (cycle < 0) V.forEach(v => { v.play = 0; });
	for (let i = 0; i < n; i++) { const v = V[i]; r.push(...[v.a, v.b, v.e, v.f, v.s, v.t].map(x => +x.toFixed(3)), v.on ? v.p : -1, v.play > 0 ? 1 : 0); } put("wins", ...r); put("now", cycle < 0 ? -1 : Math.round(T / total() * 300) / 300, Math.max(0, cycle));
	const L = [], c = cycle < 0 ? -1 : Math.floor(T / total() * 8); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = V[y]; let q = 0; if (y < n) { const has = (a, b) => { for (const k of [-1, 0, 1]) if ((x + 1) / 8 > a + k && x / 8 < b + k) return true; return false; }; q = has(v.a, v.b) ? 49 : has(v.b, v.t) ? 51 : 0; if (v.play > 0 && x === c) q = 21; else if (x === c) q = q ? 3 : 1; } L.push(q); } put("leds", ...L);
}
