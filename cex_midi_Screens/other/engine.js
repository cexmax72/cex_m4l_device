// Screens: eight screens of register, strength and density (Xenakis, Formalized Music, chapter 3), and a table that says from
// which screen to which one the music may go (Markov chain). A screen is 12 registers x 4 strengths, each with its density.
let sc = [], tb = new Array(64).fill(0), at = 0, last = 0, left = 0, way = [0];
const SUB = 4;
function stepBeats() { return [0.25, 0.5, 1, 2, 4, 8][S.Time] / SUB; }
function makeScreens() {
	sc = []; for (let i = 0; i < 8; i++) {
		const h = k => hash(i, k, S.Seed), c = i === 0 ? 5.5 : h(1) * 11, w = 0.8 + h(2) * h(2) * 6 * (0.3 + S.Spread), g = h(3) * 3, gw = 0.5 + h(4) * 1.5, d = Math.pow(2, (h(5) - 0.5) * 4 * S.Contrast), s = [];
		for (let r = 0; r < 12; r++) for (let q = 0; q < 4; q++) s.push(d * Math.exp(-Math.pow((r - c) / w, 2) - Math.pow((q - g) / gw, 2)) * (0.4 + 0.6 * hash(r * 4 + q, i, S.Seed + 9)) / Math.sqrt(w)); sc.push(s);
	}
}
function newTable() { tb = tb.map((_, i) => { const a = i >> 3, b = i & 7; return a === b ? 1 : Math.random() < 0.38 ? 1 + irnd(3) : 0; }); keep(); }
function start() { if (!sc.length) makeScreens(); if (tb.every(v => !v)) newTable(); }
function stopped() { at = 0; way = [0]; }
function changed(m) { if (/Seed|Spread|Contrast/.test(m)) makeScreens(); }
function go() {
	last = at; if (Math.random() < S.Return) { at = 0; } else if (Math.random() >= S.Inertia) {
		const w = []; let s = 0; for (let b = 0; b < 8; b++) { const v = [0, 1, 3, 9][tb[at * 8 + b]]; w.push(v); s += v; }
		if (s) { let u = Math.random() * s; for (let b = 0; b < 8; b++) { u -= w[b]; if (u < 0) { at = b; break; } } }
	}
	way.push(at); if (way.length > 24) way.shift();
}
function step(n, delay, ms) {
	if (!sc.length) start(); if (mod(n, SUB) === 0) go();
	const s = sc[at], sec = ms / 1000; let tot = 0; s.forEach(v => tot += v);
	const mean = S.Density * tot * 0.12 * sec; let k = 0, p = Math.exp(-mean), u = Math.random(), a = p; while (u > a && k < 24) { k++; p *= mean / k; a += p; }
	for (let i = 0; i < k; i++) {
		let q = Math.random() * tot, c = 0; for (; c < 47; c++) { q -= s[c]; if (q < 0) break; }
		const r = c >> 2, g = c & 3, x = (r + Math.random()) / 12 * S.Span, d = S.Chromatic ? 12 * (S.Base + 1) + Math.floor(x * 12) : degree(Math.floor(x * liveIv.length), S.Base - 1);
		play(d, 25 + (g + Math.random()) * 25, Math.min(12000, -Math.log(1 - 0.95 * Math.random()) * S.Length), delay + Math.random() * ms);
	}
}
function cyc(i) { tb[i] = (tb[i] + 1) % 4; keep(); }
function onGrid(x, y, v) { if (v) cyc(y * 8 + x); }
function action(m, a) { if (m === "cell") cyc(a); else if (m === "go") { at = clamp(a, 0, 7); way.push(at); } else if (m === "table") newTable(); else if (m === "shuffle") { setCtl("Seed", irnd(1000)); makeScreens(); } }
function keep() { save(tb); }
function onRestore(l) { if (l.length >= 64) tb = l.slice(0, 64); }
function show() {
	if (!sc.length) return; put("tb", ...tb); put("at", at, last); put("way", ...way); const m = Math.max(...sc[at], 0.01); put("sc", ...sc[at].map(v => Math.round(Math.sqrt(v / m) * 100)));
	put("leds", ...tb.map((v, i) => { const a = i >> 3, b = i & 7; return a === at ? (v ? [0, 11, 9, 3][v] : 1) : a === last && b === at ? 21 : [a === b ? 1 : 0, 51, 49, 45][v]; }));
}
