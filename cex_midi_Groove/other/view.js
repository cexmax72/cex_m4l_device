// four lanes of 16 steps: full = what plays, outline = the rhythm you gave; below the level of syncopation and the target
let pat = new Array(8).fill(0), met = [0, 0], pos = -1; const LC = ["t", "p", "b", "o"];
function message(m, a) { if (m === "pat") pat = a; else if (m === "meter") met = a; else if (m === "pos") pos = a[0]; else return false; return true; }
const gy = () => H - 34;
function draw() {
	const w = W / 16, h = gy() / 4;
	for (let l = 0; l < 4; l++) for (let i = 0; i < 16; i++) {
		const a = (pat[l] >> i) & 1, b = (pat[l + 4] >> i) & 1; col("d", i % 4 ? 0.7 : 1.3); rect(i * w + 1, l * h + 1, w - 2, h - 2);
		if (b) { col(a ? LC[l] : "w", i === pos ? 1 : 0.8); rect(i * w + 2.5, l * h + 2.5, w - 5, h - 5); }
		if (a && !b) { col(LC[l], 0.8); G.set_line_width(1); G.rectangle(i * w + 3, l * h + 3, w - 6, h - 6); G.stroke(); }
	}
	if (pos >= 0) { col("w", 0.18); rect(pos * w, 0, w, gy()); }
	const y = gy() + 6, x0 = 4, bw = W - 8; col("d"); rect(x0, y, bw, 9); col("g"); rect(x0, y, bw * met[0], 3); col("t"); rect(x0, y + 3, bw * met[1], 6);
	if (P.Shape) { col("o"); rect(x0 + bw * P.Target - 1, y - 3, 3, 15); }
	col("g"); text("given " + Math.round(met[0] * 100), 4, H - 3); col("t"); text("now " + Math.round(met[1] * 100), W / 2, H - 3, 9.5, 0.5); col("o"); text("target " + Math.round(P.Target * 100), W - 4, H - 3, 9.5, 1);
}
function press(x, y) { if (y > gy()) return "t"; outlet(0, "do", "cell", lim(Math.floor(y / gy() * 4), 0, 3), lim(Math.floor(x / W * 16), 0, 15)); return null; }
function move(x) { send("Target", (x - 4) / (W - 8)); }
