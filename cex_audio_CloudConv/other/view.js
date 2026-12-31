// the cloud that the sound goes through: across = delay, up = pitch, every mark a grain. Drag: Size (across) and Centre (up)
let env = 0;
function keyLive(a) { env = Math.max(lim(a[0], 0, 1), env * 0.85); return env > 0.004 ? Math.round(env * 30) + "," + (P.Evolve > 0.01 ? Math.floor(++tk * P.Evolve / 4) : 0) : "off"; }
let tk = 0;
function draw() {
	const lo = Math.log2(40), hi = Math.log2(14000), Y = f => H - 14 - (Math.log2(f) - lo) / (hi - lo) * (H - 22), T = 10, X = t => Math.pow(t / T, 0.5) * W, n = Math.round(P.Grains), pr = P.Pre_Delay / 1000, sz = P.Size / 1000, sh = P.Evolve > 0.01 ? Math.floor(tk * P.Evolve / 4) : 0;
	col("d"); [0.1, 0.5, 1, 2, 5].forEach(t => line(X(t), 0, X(t), H - 12, 1)); col("g"); [0.1, 0.5, 1, 2, 5].forEach(t => text(t + "s", X(t), H - 3, 8.5, 0.5));
	for (let i = 0; i < n; i++) {
		const k = i * 7 + (((i + sh) % n) < n / 6 ? sh : 0), u = (i + 0.2 + 0.6 * hash(k)) / n, w = [1, Math.exp(-3.5 * u), Math.exp(-3.5 * (1 - u)), Math.sin(Math.PI * u)][P.Envelope]; let f = P.Centre * Math.pow(2, P.Spread * (hash(k + 3) - 0.5));
		if (P.Harmonic) f = P.Centre * Math.max(1, Math.round(f / P.Centre)) * (hash(k + 5) > 0.65 ? 0.5 : 1);
		const x = X(pr + u * sz), l = Math.max(3, X(pr + u * sz + P.Grain / 1000) - x); col(i % 2 ? "t" : "b", (0.2 + 0.7 * w) * (0.6 + 0.4 * env)); rect(x, Y(f) - 1.5, l, 3);
	}
}
function press() { return "xy"; }
function move(x, y) { const t = 10 * Math.pow(lim(x / W, 0, 1), 2), r = RANGE.Size; outlet(0, "Size", lim(t * 1000 - P.Pre_Delay, r[0], r[1])); const lo = Math.log2(40), hi = Math.log2(14000), q = RANGE.Centre; outlet(0, "Centre", lim(Math.pow(2, lo + (H - 14 - y) / (H - 22) * (hi - lo)), q[0], q[1])); }
