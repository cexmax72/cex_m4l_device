// left: the screen that plays now (register up, strength across); right: the table from (rows) -> to (columns). Click a cell to
// change how likely it is, a number on the left to go there at once
let sc = [], tb = new Array(64).fill(0), at = 0, la = 0, way = [];
function message(m, a) { if (m === "sc") sc = a; else if (m === "tb") tb = a; else if (m === "at") { at = a[0]; la = a[1]; } else if (m === "way") way = a; else return false; return true; }
const X0 = () => W * 0.42;
function draw() {
	const w = (X0() - 14) / 4, h = (H - 14) / 12;
	for (let r = 0; r < 12; r++) for (let g = 0; g < 4; g++) { const v = (sc[r * 4 + g] || 0) / 100; col("d", 0.7); rect(g * w + 1, (11 - r) * h + 1, w - 1.5, h - 1.5); if (v > 0.05) { col(["b", "t", "o", "r"][g], v); rect(g * w + 1, (11 - r) * h + 1, w - 1.5, h - 1.5); } }
	col("g"); text("soft", 2, H - 3, 8.5); text("loud", X0() - 14, H - 3, 8.5, 1);
	const x0 = X0() + 12, cw = (W - x0) / 8, ch = (H - 14) / 8;
	for (let a = 0; a < 8; a++) { col(a === at ? "o" : "g"); text(a + 1, x0 - 9, a * ch + ch / 2 + 3, 9.5); for (let b = 0; b < 8; b++) { const v = tb[a * 8 + b]; col("d", a === at ? 1.5 : 0.8); rect(x0 + b * cw + 0.5, a * ch + 0.5, cw - 1, ch - 1); if (v) { const s = [0, 0.35, 0.65, 1][v]; col(a === at ? "o" : a === b ? "g" : "p", 0.85); rect(x0 + b * cw + cw * (1 - s) / 2 + 0.5, a * ch + ch * (1 - s) / 2 + 0.5, cw * s - 1, ch * s - 1); } } }
	col("g"); text(way.slice(-13).map(v => v + 1).join(" "), W - 2, H - 3, 9, 1);
}
function press(x, y) { const x0 = X0() + 12, a = lim(Math.floor(y / (H - 14) * 8), 0, 7); if (x > x0) outlet(0, "do", "cell", a * 8 + lim(Math.floor((x - x0) / (W - x0) * 8), 0, 7)); else if (x > x0 - 14) outlet(0, "do", "go", a); return null; }
