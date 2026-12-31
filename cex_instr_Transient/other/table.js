// ready drawings: click, thud, spike, chirp, glass, noise, double, saw
function shape(n) {
	const f = [t => Math.exp(-9 * t) * Math.sin(12 * t) * 1.3, t => Math.exp(-4 * t) * Math.sin(Math.PI * 2 * 1.2 * Math.sqrt(t)), t => (t < 0.06 ? t / 0.06 : t < 0.12 ? 1 - (t - 0.06) / 0.03 : -Math.exp(-14 * (t - 0.12))),
		t => Math.exp(-3 * t) * Math.sin(2 * Math.PI * (9 * t - 5 * t * t)), t => Math.exp(-4 * t) * Math.sin(2 * Math.PI * 11 * t) * Math.cos(2 * Math.PI * 4 * t), t => Math.exp(-5 * t) * rnd(-1, 1),
		t => Math.exp(-14 * t) - 0.9 * (t > 0.45 ? Math.exp(-14 * (t - 0.45)) : 0), t => 1 - 2 * t][n % 8];
	const o = []; for (let i = 0; i < N; i++) o.push(Math.max(-1, Math.min(1, f(i / (N - 1))))); return o;
}
function scatter() { v = shape(Math.floor(rnd(0, 8))).map((x, i) => Math.max(-1, Math.min(1, x + rnd(-0.3, 0.3) * Math.exp(-3 * i / N)))); write(); save(); }
