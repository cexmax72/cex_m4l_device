// the table of points: rows = tactic of A (violet), columns = tactic of B (amber); green wins for A, red for B. Below: the game
const TN = ["points", "up", "down", "chords", "trill", "held"]; let pay = new Array(36).fill(0), st = [-1, -1, 0, 0], hist = [0];
function message(m, a) { if (m === "pay") pay = a; else if (m === "st") st = a; else if (m === "hist") hist = a; else return false; return true; }
const X0 = 36, Y0 = 12;
function dimsT() { return [(W * 0.64 - X0) / 6, (H - Y0 - 2) / 6]; }
function draw() {
	const [w, h] = dimsT(); TN.forEach((t, i) => { col(st[0] === i ? "p" : "g"); text(t, X0 - 3, Y0 + i * h + h / 2 + 3, 8.5, 1); col(st[1] === i ? "o" : "g"); text(w > 32 ? t : t.slice(0, 2), X0 + (i + 0.5) * w, 9, 8.5, 0.5); });
	for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const v = pay[a * 6 + b], on = a === st[0] && b === st[1]; col("d"); rect(X0 + b * w + 0.5, Y0 + a * h + 0.5, w - 1, h - 1); if (v) { col(v > 0 ? "t" : "r", 0.2 + 0.23 * Math.abs(v)); rect(X0 + b * w + 0.5, Y0 + a * h + 0.5, w - 1, h - 1); } if (on) { col("w"); G.set_line_width(1.5); G.rectangle(X0 + b * w + 1, Y0 + a * h + 1, w - 2, h - 2); G.stroke(); } col("w", 0.8); text(v > 0 ? "+" + v : v, X0 + (b + 0.5) * w, Y0 + a * h + h / 2 + 3, 9, 0.5); }
	const x = W * 0.64 + 10, ww = W - x - 4, my = H * 0.5, m = Math.max(6, ...hist.map(Math.abs)); col("p"); text("A wins", x, 11); col("o"); text("B wins", x, H - 4); col("d"); line(x, my, x + ww, my, 1);
	const bw = ww / 16; hist.forEach((v, i) => { col(v >= 0 ? "p" : "o", 0.85); const hh = Math.abs(v) / m * (H / 2 - 20); rect(x + i * bw, v >= 0 ? my - hh : my, bw - 1, Math.max(1, hh)); }); col("w"); text(st[0] < 0 ? "-" : (st[2] > 0 ? "+" : "") + st[2], W - 4, 11, 11, 1);
}
let i0, y0, v0;
function press(x, y) { const [w, h] = dimsT(), b = Math.floor((x - X0) / w), a = Math.floor((y - Y0) / h); if (a < 0 || a > 5 || b < 0 || b > 5) return null; i0 = a * 6 + b; y0 = y; v0 = pay[i0]; return "c"; }
function move(x, y) { const v = lim(Math.round(v0 + (y0 - y) / 9), -3, 3); if (v !== pay[i0]) { pay[i0] = v; outlet(0, "do", "cell", i0, v); } }
