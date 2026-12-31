// the five modes: place = frequency, height = how strong they are; every one with its ring. Drag: Morph (across) and Decay (up)
const RAT = [[1, 2.756, 5.404, 8.933, 13.34], [1, 3.984, 10.668, 17.98, 23.68], [1, 2.32, 4.25, 6.63, 9.38], [1, 2.78, 5.18, 8.16, 11.66], [1, 2, 3, 4, 5]];
function keyLive(a) { return Math.round(a[1] * 40) + "," + Math.round(a[0]); }
function draw() {
	const e = live[1] || 0, y0 = H - 16, w = W - 24;
	col("d"); line(8, y0, W - 8, y0, 1);
	for (let i = 0; i < 5; i++) {
		const r = RAT[P.Material][i] * Math.pow(RAT[P.To][i] / RAT[P.Material][i], P.Morph) * (1 + P.Inharm * 0.06 * i * i), x = 12 + Math.log2(r) / 5 * w, a = (0.25 + 0.75 * Math.abs(Math.cos(Math.PI * (i + 1) * P.Position * 0.5))) / (1 + 0.15 * i), h = a * (H - 44);
		if (x > W - 4) continue;
		col("b", 0.35 + 0.65 * e); G.set_line_width(3); G.move_to(x, y0); G.line_to(x, y0 - h); G.stroke();
		col("b", 0.9); dot(x, y0 - h, 3.5);
		const t = P.Decay_T / (1 + P.Damp * 3 * i) / 20000; col("t", 0.8); ring(x, y0 - h, 5 + 16 * Math.pow(t, 0.4), 1);
		col("g"); text(r.toFixed(2), x, H - 4, 8.5, 0.5);
	}
	if (P.Bow > 0.01) { col("o"); text("bow", W - 6, 12, 9.5, 1); }
}
function press() { return "xy"; }
function move(x, y) { send("Morph", (x - 12) / (W - 24)); send("Decay_T", 1 - y / H); }
