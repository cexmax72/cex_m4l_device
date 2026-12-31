// the two sines and their four arrows; behind, the figure they draw together. Drag an arrow up or down to change it
function keyLive(a) { return Math.round(a[2] * 30) + "," + (a[1] > 0.001); }
function draw() {
	const e = live[1] > 0.001 ? live[2] : 1, q = Math.max(0, 1 + P.E_Index * 2 * (e - (P.E_Index < 0 ? 1 : 0))), ab = 1.2 * P.A_B * P.A_B * q, ba = 1.2 * P.B_A * P.B_A * q, aa = 0.35 * P.A_A ** 2 * q, bb = 0.35 * P.B_B ** 2 * q;
	const cy = H / 2, r = Math.min(H / 2 - 8, W * 0.17), ax = W * 0.2, bx = W * 0.8;
	let ya = 0, yb = 0, sa = 0, sb = 0; col("t", 0.8); G.set_line_width(1);
	for (let i = 0; i < 900; i++) { const t = i / 700; ya = Math.sin(2 * Math.PI * (t * P.Ratio_A * 2 + ba * sb + aa * sa)); yb = Math.sin(2 * Math.PI * (t * P.Ratio_B * 2 + ab * sa + bb * sb)); sa += (ya - sa) * 0.6; sb += (yb - sb) * 0.6;
		const x = W / 2 + ya * W * 0.17, y = cy + yb * (H / 2 - 10); if (i < 100) { if (i === 99) G.move_to(x, y); } else G.line_to(x, y); }
	G.stroke();
	[[ax, "A", P.Ratio_A, P.A_A], [bx, "B", P.Ratio_B, P.B_B]].forEach(([x, n, ra, s]) => { col("p", 0.25 + 0.7 * s); ring(x, cy - 26, 9 + 6 * s, 1 + 4 * s); G.set_source_rgba(0.11, 0.11, 0.11, 1); dot(x, cy, 21); col("p"); ring(x, cy, 21, 1.8); col("w"); text(n, x, cy + 1, 13, 0.5); col("g"); text(ra.toFixed(2), x, cy + 13, 9, 0.5); });
	const arrow = (y, v, dir, l) => { col("o", 0.2 + 0.8 * v); const x1 = ax + 24, x2 = bx - 24; line(x1, y, x2, y, 1 + 4 * v); const t = dir > 0 ? x2 : x1; line(t, y, t - dir * 6, y - 5, 1.5); line(t, y, t - dir * 6, y + 5, 1.5); col("g"); text(l + " " + v.toFixed(2), W / 2, dir > 0 ? y - 5 : y + 12, 9.5, 0.5); };
	arrow(15, P.A_B, 1, "A>B"); arrow(H - 17, P.B_A, -1, "B>A");
}
let y0 = 0, v0 = 0;
function press(x, y) { const k = x < W * 0.3 ? "A_A" : x > W * 0.7 ? "B_B" : y < H / 2 ? "A_B" : "B_A"; y0 = y; v0 = P[k]; return k; }
function move(x, y, k) { send(k, v0 + (y0 - y) / 90); }
