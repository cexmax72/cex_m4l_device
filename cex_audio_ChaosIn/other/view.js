// the attractor: grey = its shape with these values, violet = where the sound has just taken it. Drag: Speed (across), Push (up)
let tr = [], orb = null, key0 = "";
function keyLive(a) { tr.push([a[0], a[1]]); if (tr.length > 40) tr.shift(); return a[2] > 0.0005 || P.Speed < 30 ? Math.round(a[0] * 2) + "," + Math.round(a[1] * 2) : "x"; }
function draw() {
	const k = [P.Rho, P.Sigma, P.Beta].map(v => v.toFixed(1)).join(); if (k !== key0) { key0 = k; orb = []; let x = 1, y = 1.2, z = 20; for (let i = 0; i < 4000; i++) { const d = 0.004, a = P.Sigma * (y - x), b = x * (P.Rho - z) - y, c = x * y - P.Beta * z; x = lim(x + a * d, -100, 100); y = lim(y + b * d, -150, 150); z = lim(z + c * d, -50, 250); if (Math.abs(x) + Math.abs(y) < 1e-3) x = 0.1; if (i > 300) orb.push([x, z]); } }
	const s = Math.sqrt(Math.max(4, P.Rho)), X = x => W / 2 + lim(x / s / 4.2, -0.5, 0.5) * W, Y = z => H - 6 - lim(z / P.Rho / 1.9, 0, 1) * (H - 12);
	col("g", 0.28); curve(orb.length - 1, u => { const p = orb[Math.round(u * (orb.length - 1))]; return [X(p[0]), Y(p[1])]; }, 0.7);
	if (P.Speed < 25) { col("p"); if (tr.length > 1) curve(tr.length - 1, u => { const p = tr[Math.round(u * (tr.length - 1))]; return [X(p[0]), Y(p[1])]; }, 1.2); }
	else { col("p", 0.8); tr.forEach(p => dot(X(p[0]), Y(p[1]), 1.6)); }
	const e = tr[tr.length - 1]; if (e) { col("o"); dot(X(e[0]), Y(e[1]), 3.5); }
	col("g"); text(["ring", "voice", "filter", "delay"][P.Mode], 4, 11);
}
function press() { return "xy"; }
function move(x, y) { send("Speed", x / W); send("Push", 1 - y / H); }
