// Density Matrix: 8 voices x 8 cells of time, every cell with a mean number of events (Xenakis, Achorripsis): the levels are
// spread over the cells by the law of Poisson, and inside a cell the events fall by chance around that mean.
let mt = new Array(64).fill(0), col = -1, round = 0, hits = new Array(8).fill(0);
const SUB = 8;
function stepBeats() { return [0.5, 1, 2, 4, 8, 16][S.Cell] / SUB; }
function poisson(l, u) { let k = 0, p = Math.exp(-l), s = p; while (u > s && k < 12) { k++; p *= l / k; s += p; } return k; }
function fill() {
	// the counts come from the law, the places from chance: as many empty, single, double... cells as Poisson wants
	const c = []; for (let i = 0; i < 64; i++) c.push(Math.min(4, poisson(S.Mean, (i + 0.5) / 64)));
	for (let i = 63; i > 0; i--) { const j = irnd(i + 1); [c[i], c[j]] = [c[j], c[i]]; } mt = c; keep();
}
function start() { if (mt.every(v => !v)) fill(); }
function stopped() { col = -1; hits.fill(0); }
function pitch(r, u) {
	if (S.Pitch === 2) return Math.round(S.Base) * 12 + 12 + r;
	const span = S.Span / 8, a = r * span + u * span * (1 + S.Mix);
	if (S.Pitch === 1) return 12 * (S.Base + 2) - 12 + Math.floor(a * 12);
	return degree(Math.floor(a * liveIv.length), S.Base - 1);
}
function step(n, delay, ms) {
	const c = mod(Math.floor(n / SUB), 8), rd = Math.floor(n / SUB / 8);
	if (mod(n, SUB * 8) === 0 && rd !== round) { round = rd; for (let i = 0; i < 8; i++) if (hash(rd, i, S.Seed) < S.Evolve) { const a = irnd(64), b = irnd(64);[mt[a], mt[b]] = [mt[b], mt[a]]; } if (S.Evolve > 0) keep(); }
	if (mod(n, SUB) === 0) hits.fill(0); col = c;
	const cell = ms * SUB;
	for (let r = 0; r < 8; r++) {
		const l = mt[(7 - r) * 8 + c]; if (!l) continue;
		const k = poisson(l * S.Events / SUB, hash(n, r, S.Seed + 11)); hits[r] += k;
		for (let i = 0; i < Math.min(k, 6); i++) {
			let t = hash(n * 7 + i, r, S.Seed + 5); if (S.Grid) t = 0; else t *= 1;
			const g = Math.max(20, -Math.log(1 - 0.97 * hash(n * 7 + i, r, S.Seed + 9)) * S.Length * cell * 0.5);
			play(pitch(r, hash(n * 7 + i, r, S.Seed + 3)), S.Velocity * (1 - S.Vel_Rnd * 0.8 * hash(n * 7 + i, r, S.Seed + 4)), Math.min(g, 12000), delay + t * ms);
		}
	}
}
function cycle(i) { mt[i] = (mt[i] + 1) % 5; keep(); }
function onGrid(x, y, v) { if (v) cycle(y * 8 + x); }
function action(m, a, b) { if (m === "cell") { if (b === undefined) cycle(a); else { mt[a] = b; keep(); } } else if (m === "fill") fill(); else if (m === "clear") { mt.fill(0); keep(); } else if (m === "shuffle") setCtl("Seed", irnd(1000)); }
function keep() { save(mt); }
function onRestore(l) { if (l.length >= 64) mt = l.slice(0, 64); }
function show() { put("mt", ...mt); put("now", col); put("hits", ...hits); put("leds", ...mt.map((v, i) => { const on = i % 8 === col; return v ? (on ? 3 : [0, 51, 49, 9, 5][v]) : on ? 1 : 0; })); }
