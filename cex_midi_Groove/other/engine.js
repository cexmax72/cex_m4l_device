// Groove Meter: how syncopated a rhythm is, and the same rhythm brought to the wanted level. The measure is the one of
// Longuet-Higgins and Lee: a silence on a strong place after a note on a weaker one counts as much as they differ.
const WT = [0, -4, -3, -4, -2, -4, -3, -4, -1, -4, -3, -4, -2, -4, -3, -4];
const FAM = [[0x1111, 0x1010, 0x5555, 0x0008], [0x0481, 0x1010, 0x5555, 0x4000], [0x0449, 0x1010, 0xffff, 0x0040], [0x0911, 0x9010, 0x5555, 0x4444], [0x0101, 0x0100, 0x4444, 0x0412], [0x1249, 0x2010, 0x5b5b, 0x0820]];
let base = FAM[1].map(bits), out = null, fam = 1, cur = -1, lvl = 0, got = 0, cyc = 0;
function bits(b) { return Array.from({ length: 16 }, (_, i) => (b >> i) & 1); }
function stepBeats() { return [0.5, 1 / 3, 0.25, 1 / 6, 0.125][S.Rate]; }
function sync(p) {
	const on = []; p.forEach((v, i) => v && on.push(i)); if (!on.length) return 0;
	let s = 0; on.forEach((n, k) => { const m = k + 1 < on.length ? on[k + 1] : on[0] + 16; let best = -9; for (let r = n + 1; r < m; r++) best = Math.max(best, WT[r % 16]); if (best > WT[n]) s += best - WT[n]; });
	return s / on.length;
}
function level(q) { let s = 0, w = 0; q.forEach(p => { const n = p.reduce((a, b) => a + b, 0); if (n) { s += sync(p) * Math.sqrt(n); w += Math.sqrt(n); } }); return w ? clamp(s / w / 2.6, 0, 1) : 0; }
function frozen(l) { return S.Lanes === 1 ? l === 0 : S.Lanes === 2 ? l > 0 : S.Lanes === 3 ? l < 2 : false; }
function reshape() {
	const q = base.map(p => p.slice()); lvl = level(q); if (!S.Shape) { out = q; return; }
	// small moves of one note to a near free place, each kept only when it brings the level nearer; Reach = how many
	const N = Math.round(S.Reach * 24); let d = Math.abs(lvl - S.Target), moved = 0;
	for (let it = 0; it < 160 && moved < N && d > 0.015; it++) {
		const l = Math.floor(hash(it, S.Seed, cyc) * 4), p = q[l], on = []; if (frozen(l)) continue; p.forEach((v, i) => v && on.push(i)); if (!on.length) continue;
		const a = on[Math.floor(hash(it, S.Seed + 77, cyc) * on.length)], b = mod(a + [-1, 1, -2, 2][Math.floor(hash(it, S.Seed + 99, cyc) * 4)], 16); if (p[b]) continue;
		p[a] = 0; p[b] = 1; const e = Math.abs(level(q) - S.Target); if (e < d) { d = e; moved++; } else { p[a] = 1; p[b] = 0; }
	}
	out = q;
}
function start() { reshape(); }
function started() { got = 0; }
function stopped() { cur = -1; }
function changed(m) { if (/Target|Reach|Seed|Lanes|Shape/.test(m)) reshape(); if (m === "scale") return; }
function step(n, delay, ms) {
	const i = mod(n, 16), bar = Math.floor(n / 16); if (!out) reshape();
	if (i === 0) { const c = S.Vary ? Math.floor(bar / S.Vary) : 0; if (c !== cyc) { cyc = c; reshape(); } }
	cur = i; if (S.Listen === 2) return;
	const sw = i % 2 ? (S.Swing - 0.5) * 2 * ms : 0, q = S.Listen === 1 ? base : out;
	for (let l = 0; l < 4; l++) if (q[l][i]) {
		const acc = 1 + S.Accent * (0.35 * (WT[i] + 4) / 4 - 0.25), v = S.Velocity * acc * (1 - 0.3 * S.Human * hash(n, l, 3));
		play(S["Note_" + (l + 1)], v, ms * 0.9, delay + sw + S.Human * 14 * hash(n, l, 5));
	}
}
function onKey(p, v) {
	if (!v || !S.Learn) return; let l = [1, 2, 3, 4].findIndex(k => Math.round(S["Note_" + k]) === p);
	if (l < 0) { const d = [1, 2, 3, 4].map(k => Math.abs(S["Note_" + k] - p)); l = d.indexOf(Math.min(...d)); }
	const i = mod(Math.round(position() / stepBeats()), 16);
	if (!got) { got = 1; base = base.map(() => new Array(16).fill(0)); }       // the first note after Learn starts from nothing
	base[l][i] = 1; keep(); reshape();
}
function toggle(l, i) { base[l][i] = base[l][i] ? 0 : 1; keep(); reshape(); }
function onGrid(x, y, v) { if (v) toggle(y >> 1, x + 8 * (y & 1)); }
function action(m, a, b) {
	if (m === "cell") toggle(a, b);
	else if (m === "next") { fam = (fam + 1) % FAM.length; base = FAM[fam].map(bits); keep(); reshape(); }
	else if (m === "shuffle") { setCtl("Seed", irnd(1000)); reshape(); }
	else if (m === "take") { base = out.map(p => p.slice()); keep(); reshape(); }
	else if (m === "clear") { base = base.map(() => new Array(16).fill(0)); keep(); reshape(); }
	else if (m === "relearn") got = 0;
}
function keep() { save(base.map(p => p.reduce((a, v, i) => a + (v << i), 0))); }
function onRestore(l) { if (l.length >= 4) { base = l.slice(0, 4).map(bits); reshape(); } }
function show() {
	if (!out) return; const f = q => q.map(p => p.reduce((a, v, i) => a + (v << i), 0));
	put("pat", ...f(base), ...f(out)); put("meter", +lvl.toFixed(3), +level(out).toFixed(3)); put("pos", cur);
	const L = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = y >> 1, i = x + 8 * (y & 1), a = base[l][i], b = out[l][i]; L.push(i === cur ? (b ? 3 : 1) : b ? (a ? [33, 49, 45, 9][l] : 21) : a ? 7 : 0); }
	put("leds", ...L);
}
