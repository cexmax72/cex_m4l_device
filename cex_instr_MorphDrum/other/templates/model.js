// ---------- the same choices as sequencer.genexpr: what a step really plays (written from templates/model.js) ----------
const NT = 8, NS = 64, NF = 16, HALF = NT * NS * NF;
const NAMES = ["Kick", "Snare", "Tom", "Metal", "Noise", "Click", "Zap", "Bass"];
const MEV = 8;                                         // cycles before a step draws its mutation again
function hsh(a, b, c, d) { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719 + d * 4.581) * 43758.5453; return x - Math.floor(x); }
// D = the two patterns as in the buffer; q = { mu, mut, seed }; null = silent step
// src: 0 from A, 1 from B, 2 mutated | v: vel prob ratchet pitch decay fm noise cutoff gate
function stepAt(D, t, i, cyc, q) {
	const a = (t * NS + i) * NF, b = a + HALF, oa = D[a] > 0.5, ob = D[b] > 0.5;
	const inB = q.mu > 0.001 + 0.998 * hsh(t + 1, i, 1, q.seed);
	let w = inB ? 1 : 0, on = inB ? ob : oa, src = w, bend = false, vel, prob, rat;
	if (oa && ob) w = q.mu;
	const mix = f => D[a + f] + (D[b + f] - D[a + f]) * w;
	vel = mix(1); prob = mix(2); rat = Math.floor(mix(3) + 0.5);
	const ep = Math.floor(cyc / MEV + hsh(t + 1, i, 2, q.seed)), hm = hsh(t + 1, i, 4 + 16 * ep, q.seed), hk = hsh(t + 1, i, 5 + 16 * ep, q.seed);
	if (on) {
		if (hm < q.mut * 0.6) {
			src = 2;
			if (hk < 0.3) on = false; else if (hk < 0.5) rat = 2 + Math.floor((hk - 0.3) * 14.99); else bend = true;
		}
	} else if (hm < q.mut * 0.12) { on = true; src = 2; vel = 0.35 + 0.35 * hk; prob = 1; rat = 1; bend = true; w = 0; }
	if (!on) return null;
	const v = [vel, prob, Math.max(1, Math.min(8, rat))];
	for (let j = 0; j < 6; j++) v.push(mix(4 + j) + (bend ? (hsh(t + 1, i, 7 + j + 16 * ep, q.seed) * 2 - 1) * (j ? 0.25 + 0.35 * q.mut : 3 + 9 * q.mut) : 0));
	return { src: src, v: v };
}
function plays(s, t, i, cyc, q) { return s && (s.v[1] >= 0.995 || hsh(t + 1, i, 6 + 16 * cyc, q.seed) < s.v[1]); }
function late(t, i, cyc, slack, seed) { return slack > 0 ? (hsh(t + 1, i, 3 + 16 * cyc, seed) * 2 - 1) * 0.45 * slack : 0; }
// ---------- end of the model ----------
