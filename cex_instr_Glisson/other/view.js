// the cloud: every grain is a line that slides; white line = the note. Drag: Density (across) and Depth (up)
function keyLive(a) { return Math.round(a[0]) + "," + (a[1] > 0.001 ? tickn++ : 0); }
let tickn = 0;
function draw() {
	const on = live[1] > 0.001, n = Math.round(lim(P.Density * 0.35, 3, 70)), span = 3.2, T = 0.6, mid = H / 2 - 4, oct = v => mid - v / span * (H - 24) / 2;
	G.set_source_rgba(1, 1, 1, 0.35); line(0, mid, W, mid, 1);
	const now = tickn * 0.05;
	for (let i = 0; i < n; i++) {
		const k = i + (on ? Math.floor(now * 7) : 0), r = q => hash(k * 5 + q) * 2 - 1, pc = P.Scatter * r(1), d = P.Depth * (1 + 0.5 * P.Jitter * r(2)), s = r(3) > 0 ? 1 : -1;
		let a = pc - d / 2, b = pc + d / 2;
		if (P.Way === 0) { a = pc - d; b = pc; } else if (P.Way === 1) { a = pc + d; b = pc; } else if (P.Way === 2) { if (s < 0) { const t = a; a = b; b = t; } } else if (P.Way === 3) { a = pc + d * s; b = 0; } else { a = 0; b = pc + d * s; }
		const x = ((i + 0.5 + 0.8 * P.Jitter * r(4)) / n) * W, w = lim(P.Duration / 1000 / T * W, 3, W * 0.6), v = 0.3 + 0.6 * hash(k);
		G.set_source_rgba(0.56 - 0.2 * P.Bright, 0.53 + 0.2 * P.Bright, 0.91, on ? v : v * 0.55);
		line(x - w / 2, oct(a), x + w / 2, oct(b), 1.3);
	}
	col("g"); text(Math.round(P.Density) + " grains/s", 4, H - 4); text(P.Depth.toFixed(1) + " oct", W - 4, H - 4, 9.5, 1);
}
function press() { return "xy"; }
function move(x, y) { send("Density", x / W); send("Depth", 1 - y / H); }
