// Duel: two players answer each other, each with six tactics; a table says how many points A wins (or loses) for every pair
// (Xenakis, Duel and Strategie, chapter 4). The whole game comes from Seed and from the place in the song: two copies of the device
// with the same values, one on A and one on B, play the same game on two tracks.
const NT = 6; let pay = [], forced = [-1, -1], st = { a: 0, b: 0, s: 0, w: [0, 0], t: -1 }, gid = -1, hist = [], pos = -1;
function stepBeats() { return 0.25; }
function turnLen() { return [4, 8, 16, 32][S.Turn]; }
let paySeed = -1;                                            // the Seed the table was made with: a saved table is not made again
function seedTable() { paySeed = S.Seed; pay = []; for (let i = 0; i < 36; i++) pay.push(Math.round((hash(i, 1, S.Seed) - 0.5) * 6.98)); for (let i = 0; i < 6; i++) { const r = pay.slice(i * 6, i * 6 + 6); if (r.every(v => v > 0) || r.every(v => v < 0)) pay[i * 6 + i] *= -1; } }
function start() { if (!pay.length) seedTable(); }
// a tactic is as likely as it is good against what the other one did last (Skill: from chance to the best answer)
function pick(who, other, h) {
	const v = []; for (let i = 0; i < NT; i++) v.push(who ? -pay[other * 6 + i] : pay[i * 6 + other]); const k = S.Skill * S.Skill * 3, w = v.map(x => Math.exp(k * x)); let s = w.reduce((a, b) => a + b, 0) * h; for (let i = 0; i < NT; i++) { s -= w[i]; if (s <= 0) return i; } return NT - 1;
}
function game(t) {
	// from the start of the game to the turn t
	const len = 16, g = Math.floor(t / len), n = t - g * len; let a = Math.floor(hash(g, 1, S.Seed) * 6), b = Math.floor(hash(g, 2, S.Seed) * 6), s = 0; hist = [];
	for (let i = 0; i <= n; i++) { const h = hash(g * len + i, 5, S.Seed); if (i % 2 === 0) a = pick(0, b, h); else b = pick(1, a, h); if (i === n) { if (forced[0] >= 0) a = forced[0]; if (forced[1] >= 0) b = forced[1]; } s += pay[a * 6 + b]; hist.push(s); }
	st.a = a; st.b = b; st.s = s; st.t = t; gid = g;
}
function changed(m) { if (m === "Seed" && S.Seed !== paySeed) seedTable(); }
function stopped() { st.t = -1; pos = -1; }
function note(who, d) { return degree(d, (who ? S.Oct_B : S.Oct_A) - 1); }
function phrase(who, tac, i, n, L, delay, ms, strong) {
	const h = k => hash(n, k + who * 31, S.Seed), q = Math.floor(n / L), r = Math.floor(hash(q, who, S.Seed + 2) * 5), v = clamp((who ? S.Vel_B : S.Vel_A) * (strong ? 1 : 1 - S.Contrast * 0.7), 1, 127), g = ms * S.Gate;
	const P = (d, dur, vel, dl) => play(note(who, d), v * (vel || 1), dur || g, delay + (dl || 0));
	switch (tac) {
		case 0: if (h(1) < 0.35) P(r + Math.floor(h(2) * 9), g * 0.6, 0.7 + 0.4 * h(3)); break;                        // points
		case 1: P(r + i % 8, g, 0.7 + 0.3 * (i % 4 === 0)); break;                                                     // up
		case 2: P(r + 8 - i % 8, g, 0.7 + 0.3 * (i % 4 === 0)); break;                                                 // down
		case 3: if (i % 8 === 0 || (i % 8 === 3 && h(1) < 0.6)) [0, 2, 4, 6].forEach((k, j) => P(r + k, ms * 3 * S.Gate, 0.8, j * 6)); break;  // chords
		case 4: P(r + 4 + (i % 2), g * 0.8, 0.6 + 0.4 * i / L); P(r + 4 + (i % 2 ? 0 : 1), g * 0.5, 0.5, ms / 2); break;  // trill
		case 5: if (i === 0) P(r, ms * L * 0.95, 0.9); break;                                                          // held
	}
}
function step(n, delay, ms) {
	const L = turnLen(), t = Math.floor(n / L), i = mod(n, L); pos = i / L; if (!pay.length) seedTable(); if (t !== st.t) { game(t); forced = [-1, -1]; }
	const A = mod(t, 2) === 0, both = hash(t, 9, S.Seed) < S.Overlap;
	if (S.Play !== 2 && (A || both)) phrase(0, st.a, i, n, L, delay, ms, A);
	if (S.Play !== 1 && (!A || both)) phrase(1, st.b, i, n, L, delay, ms, !A);
}
function cell(i, v) { pay[i] = v === undefined ? (pay[i] >= 3 ? -3 : pay[i] + 1) : v; keep(); }
function onGrid(x, y, v) { if (!v) return; if (y < 6 && x < 6) cell(y * 6 + x); else if (y === 7 && x < 6) forced[0] = x; else if (y === 6 && x < 6) forced[1] = x; else if (x === 7) setCtl("Play", clamp(y, 0, 2)); }
function action(m, a, b) { if (m === "cell") cell(a, b); else if (m === "shuffle") { setCtl("Seed", irnd(1000)); seedTable(); keep(); } }
function keep() { save(pay.concat(paySeed)); }
function onRestore(l) { if (l.length >= 36) { pay = l.slice(0, 36); if (l.length > 36) paySeed = l[36]; } }
function show() {
	put("pay", ...pay); put("st", st.t < 0 ? -1 : st.a, st.t < 0 ? -1 : st.b, st.s, st.t < 0 ? 0 : mod(st.t, 2)); put("hist", ...(st.t < 0 ? [0] : hist)); const L = [], pc = v => (v > 2 ? 21 : v > 0 ? 23 : v < -2 ? 5 : v < 0 ? 7 : 1);
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) L.push(y < 6 && x < 6 ? (st.t >= 0 && y === st.a && x === st.b ? 3 : pc(pay[y * 6 + x])) : y === 7 && x < 6 ? (st.t >= 0 && x === st.a ? 49 : 51) : y === 6 && x < 6 ? (st.t >= 0 && x === st.b ? 9 : 11) : x === 7 && y < 3 ? (S.Play === y ? 3 : 1) : 0); put("leds", ...L);
}
