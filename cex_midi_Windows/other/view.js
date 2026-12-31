// a cycle in seconds, one line per voice: light = where the note may start, dark = where it may end, bar = the note of this cycle.
// Drag a line to move its window
let ws = [], now = -1, cy = 0; const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
function message(m, a) { if (m === "wins") ws = a; else if (m === "now") { now = a[0]; cy = a[1]; } else return false; return true; }
function seg(a, b, y, h) { for (const k of [-1, 0, 1, 2]) { const x = Math.max(0, a - k), z = Math.min(1, b - k); if (z > x) rect(26 + x * (W - 28), y, Math.max(1.5, (z - x) * (W - 28)), h); } }
function draw() {
	const n = ws.length / 8, h = (H - 14) / Math.max(1, n);
	for (let i = 0; i < n; i++) { const q = ws.slice(i * 8, i * 8 + 8), y = i * h + 1, on = q[6] >= 0; col("d", 0.7); rect(26, y, W - 28, h - 2); col("p", on ? 0.38 : 0.15); seg(q[0], q[1], y, h - 2); col("b", on ? 0.25 : 0.1); seg(q[2], q[3], y, h - 2); if (on) { col(q[7] ? "t" : "o", 0.9); seg(q[4], q[5], y + h / 2 - 2.5, 4); } col(q[7] ? "t" : "g"); text(on ? NN[q[6] % 12] + (Math.floor(q[6] / 12) - 2) : "-", 2, y + h / 2 + 2.5, 9); }
	if (now >= 0) { col("w", 0.8); line(26 + now * (W - 28), 0, 26 + now * (W - 28), H - 13, 1.2); }
	col("g"); for (let i = 0; i <= 4; i++) text(Math.round(P.Cycle * i / 4) + "s", 26 + i / 4 * (W - 28), H - 3, 9, i === 4 ? 1 : i ? 0.5 : 0); 
}
function press(x, y) { const n = ws.length / 8, i = Math.floor(y / ((H - 14) / Math.max(1, n))); return i < n ? i : null; }
function move(x, y, i) { outlet(0, "do", "place", i, lim((x - 26) / (W - 28), 0, 0.999)); }
