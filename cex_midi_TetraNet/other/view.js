// the chord on the circle of the twelve notes (amber = the voice that has just moved), and every chord one step away: click one to go
const NN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]; let vo = [48, 55, 59, 64], mv = -1, nm = "", nb = [], hs = [];
function message(m, a) { if (m === "vo") { vo = a.slice(0, 4); mv = a[4]; } else if (m === "nm") nm = a.join(" "); else if (m === "nb") nb = a.map(s => String(s).split("|")); else if (m === "hist") hs = a; else return false; return true; }
function geo() { const n = lim(Math.floor((W - H * 0.98) / 62), 1, 4); return [H * 0.98, n, Math.ceil(Math.min(16, Math.max(8, nb.length)) / n)]; }
function draw() {
	const cx = H * 0.48, cy = H / 2 - 4, r = H / 2 - 18, A = p => (p % 12) / 12 * 2 * Math.PI - Math.PI / 2, X = (p, q) => cx + Math.cos(A(p)) * r * q, Y = (p, q) => cy + Math.sin(A(p)) * r * q;
	col("d"); ring(cx, cy, r, 1.5); const o = vo.map((p, i) => [p % 12, i]).sort((a, b) => a[0] - b[0]);
	col("p", 0.25); o.forEach((q, i) => (i ? G.line_to(X(q[0], 1), Y(q[0], 1)) : G.move_to(X(q[0], 1), Y(q[0], 1)))); G.close_path(); G.fill(); col("p"); G.set_line_width(1.5); o.forEach((q, i) => (i ? G.line_to(X(q[0], 1), Y(q[0], 1)) : G.move_to(X(q[0], 1), Y(q[0], 1)))); G.close_path(); G.stroke();
	for (let p = 0; p < 12; p++) { const q = o.find(z => z[0] === p); col(q ? (q[1] === mv ? "o" : "p") : "d", 1); dot(X(p, 1), Y(p, 1), q ? 5 : 2.5); col(q ? "w" : "g", q ? 1 : 0.7); text(NN[p], X(p, 1.2), Y(p, 1.2) + 3, 9, 0.5); }
	col("w"); text(nm, cx, cy + 4, 12, 0.5);
	const [x0, nc, nr] = geo(), w = (W - x0 - 2) / nc, h = (H - 16) / nr; nb.forEach((n, i) => { const x = x0 + (i % nc) * w, y = Math.floor(i / nc) * h; col("d"); rect(x + 1, y + 1, w - 2, h - 2); col(["t", "b", "p", "o", "r"][Math.min(4, +n[3])]); rect(x + 1, y + 1, 3, h - 2); col("w"); text(n[0].replace("_", " "), x + 8, y + h / 2 + (h > 24 ? 1 : 3), 9.5); if (h > 24) col("g"), text("voice " + (+n[1] + 1) + (n[2] > 0 ? " +" : " ") + n[2], x + 8, y + h / 2 + 11, 8); });
	col("g"); text(hs.map(s => String(s).replace("_", " ")).join("  >  "), W - 2, H - 3, 8.5, 1);
}
function press(x, y) { const [x0, nc, nr] = geo(); if (x < x0) return null; const i = Math.floor((x - x0) / ((W - x0 - 2) / nc)) + nc * Math.floor(y / ((H - 16) / nr)); if (i < nb.length) outlet(0, "do", "go", i); return null; }
