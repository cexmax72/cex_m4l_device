// spectrum (green), threshold (amber), what is taken away (violet). Drag: Threshold or Offset (up) and Tilt (across)
let S = [], sm = new Array(64).fill(-100);
function keyLive() {
	if (!data) return "";
	S = data.peek(1, 0, 192); for (let i = 1; i < 64; i++) for (let k = 0; k < 3; k++) if (S[i + 64 * k] === 0) S[i + 64 * k] = S[i - 1 + 64 * k];
	let q = ""; for (let i = 0; i < 64; i++) { sm[i] = Math.max(S[i], sm[i] - 2.5); if (i % 3 === 0) q += Math.round(lim(sm[i], -100, 0) / 2) + "," + Math.round(S[i + 64]) + "," + Math.round(S[i + 128] / 2) + ";"; }
	return q;
}
const Y = d => 4 + lim(-d / 90, 0, 1) * (H - 18);
function draw() {
	const w = W / 64, off = i => P.Tilt * (4.8 + (i + 0.5) / 64 * 9.6 - Math.log2(1000)), T = i => (P.Source === 0 ? P.Threshold + off(i) : S[i + 128] || -90);
	for (let i = 0; i < 64; i++) { const g = S[i + 64] || 0, y = Y(sm[i]); if (sm[i] > -89) { col("t", 0.55); rect(i * w, y, w - 1, H - 14 - y); if (g < -0.5) { col("p", 0.85); const z = Y(sm[i] + g); rect(i * w, y, w - 1, Math.min(z, H - 14) - y); } else if (g > 0.5) { col("b", 0.85); const z = Y(sm[i] + g); rect(i * w, z, w - 1, y - z); } } }
	col("o"); curve(63, u => [(u * 63 + 0.5) * w, Y(T(Math.round(u * 63)))], 1.6);
	col("g"); [100, 1000, 10000].forEach(f => text(f < 1000 ? f : f / 1000 + "k", (Math.log2(f) - 4.8) / 9.6 * W, H - 3, 9, 0.5));
}
let x0, y0, a0, b0;
function press(x, y) { x0 = x; y0 = y; b0 = norm("Tilt"); const k = P.Source === 0 ? "Threshold" : "Offset"; a0 = norm(k); return k; }
function move(x, y, k) { send(k, a0 + (y0 - y) / (H * (k === "Offset" ? 0.6 : 0.95))); if (Math.abs(x - x0) > 6) send("Tilt", b0 + (x - x0) / W); }
