// one trainlet: the impulses inside its envelope, and its harmonics. Drag on the harmonics: Harmonics (across) and Chroma (up)
function keyLive(a) { return Math.round(a[0] * 2) + "," + Math.round(a[2] * 20); }
function draw() {
	const c0 = lim(P.Chroma + P.E_Chroma * (live[1] > 0.001 ? live[2] : 0), 0, 1.6), c = Math.abs(c0 - 1) < 0.02 ? 0.98 : c0, n = Math.round(P.Harmonics), l = Math.round(P.Low), hh = H * 0.46, cy = hh / 2 + 2, v = [];
	let top = 0.001;
	const cyc = 8, N = Math.round(W * 1.5);
	for (let i = 0; i <= N; i++) {
		const t = i / N; let y = 0, a = 1;
		for (let k = 0; k < Math.min(n, 40); k++) { y += a * Math.cos(2 * Math.PI * (l + k) * t * cyc); a *= c; }
		y *= P.Shape === 0 ? Math.exp(-4 * t) : P.Shape === 1 ? Math.pow(Math.sin(Math.PI * t), 2) : Math.exp(4 * t - 4);
		v.push(y); top = Math.max(top, Math.abs(y));
	}
	col("t"); curve(N, u => [u * W, cy - v[Math.round(u * N)] / top * (hh / 2 - 3)], 1.1);
	const m = 32, bw = W / m, y0 = H - 12;
	let mx = 0; for (let k = 0; k < n; k++) mx = Math.max(mx, Math.pow(c, k));
	for (let k = 1; k <= m; k++) {
		const on = k >= l && k < l + n, a = on ? Math.pow(c, k - l) / mx : 0, h = Math.max(1, Math.pow(a, 0.5) * (y0 - hh - 10));
		col(on ? "p" : "d"); rect((k - 1) * bw + 1, y0 - h, bw - 2, h);
	}
	col("g"); text("harmonics " + l + "-" + (l + n - 1), 4, H - 2); text("chroma " + c0.toFixed(2), W - 4, H - 2, 9.5, 1);
}
function press() { return "xy"; }
function move(x, y) { send("Harmonics", x / W); send("Chroma", 1 - y / H); }
