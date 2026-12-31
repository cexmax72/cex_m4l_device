// the drawing of the click: draw with the mouse. The line of ticks under it = when the clones start
let tab = new Array(64).fill(0), lastI = -1, lastV = 0;
const SH = ["click", "thud", "spike", "chirp", "glass", "noise", "double", "saw"];
function message(m, a) { if (m !== "table") return false; tab = a; return true; }
function keyLive(a) { return Math.round(a[0] / 2) + "," + (a[1] > 0.001); }
function draw() {
	const h = H - 34, cy = 14 + h / 2; col("d"); line(0, cy, W, cy, 1);
	SH.forEach((s, i) => { col("g"); text(s, (i + 0.5) * W / 8, 9, 8.5, 0.5); });
	col("p", 0.35); tab.forEach((v, i) => rect(i * W / 64 + 0.5, Math.min(cy, cy - v * h / 2), W / 64 - 1, Math.abs(v * h / 2)));
	col("t"); curve(63, u => [(Math.round(u * 63) + 0.5) * W / 64, cy - tab[Math.round(u * 63)] * h / 2], 1.6);
	const f = live[0] > 0 ? live[0] : 130.8, T = P.Tone ? Math.max(0.3, P.Rise / 1000 * 1.3) : 2; let t = 0; col("o"); G.set_line_width(1); G.move_to(0, H - 16); G.line_to(0, H - 2);
	for (let i = 0, x = -9; i < 1500 && t < T; i++) { const u = Math.min(1, t / Math.max(0.001, P.Rise / 1000)), q = P.Tone ? P.Rate * Math.pow(f / P.Rate, Math.pow(u, 0.4 + 2.6 * P.Curve)) : P.Rate; t += 1 / q; const X = t / T * W; if (X - x > 1.2) { G.move_to(X, H - 16); G.line_to(X, H - 2); x = X; } if (P.Clones && i + 2 > P.Clones) break; }
	G.stroke();
}
function press(x, y) { if (y < 12) { outlet(0, "do", "shape", lim(Math.floor(x / W * 8), 0, 7)); return null; } lastI = -1; return "draw"; }
function move(x, y) {
	const h = H - 34, i = lim(Math.floor(x / W * 64), 0, 63), v = lim((14 + h / 2 - y) / (h / 2), -1, 1);
	if (lastI < 0) lastI = i, lastV = v;
	const a = Math.min(i, lastI), b = Math.max(i, lastI);
	for (let k = a; k <= b; k++) { const q = b === a ? v : lastV + (v - lastV) * (k - lastI) / (i - lastI); tab[k] = q; outlet(0, "do", "draw", k, q); }
	lastI = i; lastV = v;
}
function release() { outlet(0, "do", "keep"); }
