// the matrix: voices (high at the top) x cells of time. Marks = events wanted in the cell. Click or draw up/down to change
let mt = new Array(64).fill(0), cl = -1, hits = [];
function message(m, a) { if (m === "mt") mt = a; else if (m === "now") cl = a[0]; else if (m === "hits") hits = a; else return false; return true; }
function draw() {
	const w = W / 8, h = (H - 12) / 8, n = [0, 0, 0, 0, 0]; mt.forEach(v => n[v]++);
	for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
		const v = mt[y * 8 + x], on = x === cl; col("d", on ? 1.6 : 0.9); rect(x * w + 0.5, y * h + 0.5, w - 1, h - 1);
		if (v) { col(["g", "p", "p", "o", "r"][v], on ? 1 : 0.4 + 0.12 * v); for (let k = 0; k < v; k++) rect(x * w + 4 + k * (w - 8) / 4, y * h + 3, (w - 8) / 4 - 2, h - 6); }
		if (on && hits[7 - y] > 0) { col("w"); dot(x * w + w - 5, y * h + h / 2, 1.5 + Math.min(3, hits[7 - y] * 0.5)); }
	}
	col("g"); text("empty " + n[0] + "   single " + n[1] + "   double " + n[2] + "   triple " + n[3] + "   more " + n[4], 4, H - 2, 9);
}
let i0 = 0, y0 = 0, v0 = 0;
function press(x, y) { i0 = lim(Math.floor(y / (H - 12) * 8), 0, 7) * 8 + lim(Math.floor(x / W * 8), 0, 7); y0 = y; v0 = (mt[i0] + 1) % 5; return "c"; }
function move(x, y) { const v = Math.abs(y - y0) < 4 ? v0 : lim(Math.round(v0 + (y0 - y) / 8), 0, 4); if (v !== mt[i0]) { mt[i0] = v; outlet(0, "do", "cell", i0, v); } }
