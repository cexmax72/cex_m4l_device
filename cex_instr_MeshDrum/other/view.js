// the skin seen from above in perspective: a click moves the place of the hit; the ring grows with the sound
function keyLive(a) { return a.map(v => Math.round(v * 60)).join(); }
function at(u, v, z) { const s = 0.72 + 0.28 * v; return [W / 2 + (u - 0.5) * W * 0.9 * s, H * 0.16 + v * H * 0.7 - (z || 0)]; }
function draw() {
	const n = 14, amp = (live[0] || 0), hx = live[0] > 0.002 ? live[1] : P.Position_X, hy = live[0] > 0.002 ? live[2] : P.Position_Y, F = P.Shape;
	const inside = (u, v) => (F === 1 ? Math.hypot(u - 0.5, v - 0.5) <= 0.505 : F === 2 ? Math.abs(v - 0.5) <= 0.29 : true);
	const z = (u, v) => { if (!inside(u, v)) return 0; const e = F === 1 ? Math.max(0, 1 - 4 * ((u - 0.5) ** 2 + (v - 0.5) ** 2)) : Math.sin(Math.PI * u) * (F === 2 ? Math.cos((v - 0.5) * Math.PI / 0.6) : Math.sin(Math.PI * v));
		const yy = F === 2 ? 0.21 + 0.58 * hy : hy, r = Math.hypot(u - hx, v - yy); return e * amp * 26 * Math.cos(r * 14) * Math.exp(-r * 1.6); };
	for (let i = 0; i <= n; i++) for (const w of [0, 1]) {
		let open = false; col("b", 0.35 + 0.45 * i / n); G.set_line_width(1);
		for (let j = 0; j <= n * 2; j++) { const u = w ? i / n : j / n / 2, v = w ? j / n / 2 : i / n; if (!inside(u, v)) { open = false; continue; } const p = at(u, v, z(u, v)); if (open) G.line_to(p[0], p[1]); else G.move_to(p[0], p[1]); open = true; }
		G.stroke();
	}
	const v = F === 2 ? 0.21 + 0.58 * P.Position_Y : P.Position_Y, q = at(P.Position_X, v, 0); col("o"); dot(q[0], q[1], 4.5); col("o", 0.6); ring(q[0], q[1], 7 + 10 * (1 - P.Hard), 1.2);
	col("g"); text(["square", "round", "long"][F] + " skin", 4, H - 4); text("click = place of the hit", W - 4, H - 4, 9.5, 1);
}
function press() { return "hit"; }
function move(x, y) { const v = lim((y - H * 0.16) / (H * 0.7), 0, 1), s = 0.72 + 0.28 * v; send("Position_X", 0.5 + (x - W / 2) / (W * 0.9 * s)); send("Position_Y", P.Shape === 2 ? (v - 0.21) / 0.58 : v); }
