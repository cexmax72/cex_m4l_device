// every band in two colours: green = stable part, amber = part that changes. Drag on the left: Stable, on the right: Transient
let S = [], sm = new Array(64).fill(-100), ks = new Array(64).fill(0.5);
function keyLive() {
	if (!data) return ""; S = data.peek(1, 0, 128); let q = "";
	for (let i = 1; i < 64; i++) for (const o of [0, 64]) if (S[i + o] === 0) S[i + o] = S[i - 1 + o];
	for (let i = 0; i < 64; i++) { sm[i] = Math.max(S[i], sm[i] - 2.5); ks[i] += (S[i + 64] - ks[i]) * 0.4; if (i % 3 === 0) q += Math.round(lim(sm[i], -100, 0) / 2) + "," + (sm[i] > -89 ? Math.round(ks[i] * 12) : 0) + ";"; }
	return q;
}
function draw() {
	const w = W / 64, base = H - 14, hs = P.Stable_On ? 1 : 0.25, ht = P.Transient_On ? 1 : 0.25;
	for (let i = 0; i < 64; i++) { const h = lim((sm[i] + 90) / 90, 0, 1) * (H - 20); if (h < 1) continue; col("t", 0.85 * hs); rect(i * w, base - h * ks[i], w - 1, h * ks[i]); col("o", 0.9 * ht); rect(i * w, base - h, w - 1, h * (1 - ks[i])); }
	col("t"); text("Stable " + P.Stable.toFixed(1) + " dB", 4, H - 3); col("o"); text("Transient " + P.Transient.toFixed(1) + " dB", W - 4, H - 3, 9.5, 1);
}
let y0, a0;
function press(x, y) { const k = x < W / 2 ? "Stable" : "Transient"; y0 = y; a0 = norm(k); return k; }
function move(x, y, k) { send(k, a0 + (y0 - y) / H); }
