// the three formants over the harmonics of the note. Drag 1, 2, 3: frequency and level
const LO = Math.log2(80), HI = Math.log2(12000);
function keyLive(a) { return Math.round(a[0]) + "," + Math.round(a[2] * 25) + "," + (a[1] > 0.001); }
function fx(f) { return (Math.log2(f) - LO) / (HI - LO) * W; }
function forms(mv) { return [1, 2, 3].map(i => [P["Freq_" + i] * Math.pow(2, mv), P["Level_" + i], i === 1 ? P.Wide_1 : P.Wide_2]); }
function draw() {
	const on = live[1] > 0.001, f0 = on ? live[0] : 130.8, e = on ? live[2] : 0, mv = 3 * P.E_Freq * e + P.Shift / 12 + P.Track * Math.log2(f0 / 261.63), F = forms(mv), y0 = H - 6, h = H - 26;
	const at = f => F.reduce((s, q) => s + q[1] * Math.exp(-Math.pow((f - q[0]) / Math.max(f0 * 0.6, q[0] * q[2] * Math.pow(2, 3 * P.E_Wide * e)), 2)), 0);
	col("t", 0.8); G.set_line_width(1.5);
	for (let k = 1; k < 150 && k * f0 < 12000; k++) { const x = fx(k * f0); if (x < 0) continue; G.move_to(x, y0); G.line_to(x, y0 - Math.min(1, at(k * f0)) * h); } G.stroke();
	col("p"); curve(140, u => [u * W, y0 - Math.min(1.05, at(Math.pow(2, LO + u * (HI - LO)))) * h]);
	F.forEach((q, i) => { const x = lim(fx(q[0]), 9, W - 9), y = y0 - q[1] * h; G.set_source_rgba(0.11, 0.11, 0.11, 1); dot(x, y, 8); col("w"); ring(x, y, 8); text(i + 1, x, y + 3.5, 10, 0.5); });
}
function press(x, y) { const mv = P.Shift / 12, d = forms(mv).map(q => Math.hypot(fx(q[0]) - x, H - 6 - q[1] * (H - 26) - y)); return d.indexOf(Math.min(...d)) + 1; }
function move(x, y, i) { const r = RANGE["Freq_" + i], f = lim(Math.pow(2, LO + x / W * (HI - LO) - P.Shift / 12), r[0], r[1]); outlet(0, "Freq_" + i, f); send("Level_" + i, (H - 6 - y) / (H - 26)); }
