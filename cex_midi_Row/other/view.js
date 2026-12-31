// the 12 x 12 square of the row: rows left to right = P, right to left = R, columns down = I, up = RI. Click a border to choose the
// next form, click inside for the P of that line. The form that plays is lit
const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]; let row = [0, 11, 3, 4, 8, 7, 9, 5, 6, 1, 2, 10], fm = [0, 0], at = [-1, 0], ln = -1;
function message(m, a) { if (m === "row") row = a; else if (m === "form") fm = a; else if (m === "at") at = a; else if (m === "learn") ln = a[0]; else return false; return true; }
const md = (a, n) => ((a % n) + n) % n;
function geo() { return [16, 11, (W - 34) / 12, (H - 22) / 12]; }
function draw() {
	const [x0, y0, w, h] = geo(), f = fm[0], t = fm[1], iv = row.map(v => md(v - row[0], 12));
	// line j is the P that starts from the inversion of the j-th note
	const line0 = iv.map(v => md(-v, 12)), li = line0.indexOf(md(t, 12)), co = iv.indexOf(md(t, 12));
	for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
		const p = md(iv[i] + line0[j], 12), inP = f % 2 === 0 && j === li, inI = f % 2 === 1 && i === co, k = f === 0 ? i : f === 2 ? 11 - i : f === 1 ? j : 11 - j, now = (inP || inI) && at[0] >= 0 && k >= at[0] && k < at[0] + at[1];
		col(now ? "o" : inP || inI ? "p" : "d", now ? 1 : inP || inI ? 0.75 : 0.35 + p * 0.05); rect(x0 + i * w + 0.5, y0 + j * h + 0.5, w - 1, h - 1); col("w", inP || inI ? 1 : 0.55); text(NN[p], x0 + (i + 0.5) * w, y0 + j * h + h / 2 + 3, Math.min(9, h), 0.5);
	}
	const m = (s, x, y, on) => { col(on ? "o" : "g"); text(s, x, y, 9, 0.5); }; m("P", 7, H / 2, f === 0); m("R", W - 8, H / 2, f === 2); m("I", W / 2, 8, f === 1); m("RI", W / 2, H - 2, f === 3);
	if (ln >= 0) { col("o"); text("play 12 notes: " + ln, W - 20, H - 2, 9, 1); }
}
function press(x, y) {
	const [x0, y0, w, h] = geo(), iv = row.map(v => md(v - row[0], 12)), i = lim(Math.floor((x - x0) / w), 0, 11), j = lim(Math.floor((y - y0) / h), 0, 11);
	const f = y < y0 ? 1 : y > y0 + 12 * h ? 3 : x > x0 + 12 * w ? 2 : 0; outlet(0, "do", "form", f, f % 2 ? iv[i] : md(-iv[j], 12)); return null;
}
