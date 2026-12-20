// pl_train.js - cex_instr_Pulsar (generated from other/templates/view.js)
// train = the pulses as a waveform: three periods in Tone, one pulse in Rhythm
// mask  = which pulses play: upper row left, lower row right; in slow trains the pulse that plays now is outlined
// spec  = the three formants (drag 1, 2, 3: frequency and level) and the harmonics of the note
// Inlet 0: <parameter> v | wave <n> <64 points> | live <pulses> <octaves> <Hz> (from gen~)
// Outlet 0 (spec): Freq_n v, Level_n v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const KIND = "train", P = {"Wave":0,"Envelope":2,"Cycles":2,"Skew":0,"Bend":0,"Overlap":0.5,"Freq_1":420,"Freq_2":1100,"Freq_3":2600,"Level_1":1,"Level_2":0.6,"Level_3":0.35,"Shift":0,"Track":0.25,"Spread":1,"Vowel":0,"Train":0,"Burst":4,"Rest":0,"Random":0,"Channel":0}, USES = { train: /^(?!Level$|Pan|Burst|Rest|Random|Channel)/, mask: /^(Burst|Rest|Random|Channel)$/, spec: /^(Freq|Level|Shift|Spread|Track|Vowel|Cycles|Overlap|Train)/ }[KIND];
const VOW = [[650, 1080, 2650, 0, -6, -7], [400, 1700, 2600, 0, -12, -11], [290, 1870, 2800, 0, -13, -15], [400, 800, 2600, 0, -9, -12], [350, 600, 2700, 0, -14, -16]].map(r => r.map((x, i) => (i < 3 ? Math.log2(x) : Math.pow(10, x / 20))));
const WAVES = {};
let live = [0, 0, 130], cur = "", drag = -1;

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	if (m === "wave") { WAVES[a[0]] = a.slice(1); if (KIND !== "train" || a[0] !== P.Wave) return; }
	else if (m === "live") {
		const n = [a[0], Math.round(a[1] * 20) / 20, a[2] > 0 ? a[2] : live[2]];
		const k = KIND === "mask" ? (n[2] < 25 ? n[0] : 0) + "," + (n[2] < 25) : n[1] + "," + n[2].toFixed(1);
		live = n;
		if (k === cur) return;
		cur = k;
	}
	else if (m in P) { if (P[m] === a[0]) return; P[m] = a[0]; if (!USES.test(m)) return; }
	else return;
	mgraphics.redraw();
}
// the same numbers as pulsar.genexpr: [octave, level] of the three formants, u = octaves of movement
function formants(u) {
	const f = [1, 2, 3].map(i => Math.log2(P["Freq_" + i])), c = (f[0] + f[1] + f[2]) / 3, v = P.Vowel, t = v > 1 ? v - 1 : 0, k = Math.min(3, Math.floor(t)), w = Math.min(1, v);
	const tr = P.Train ? 0 : P.Track * Math.log2(live[2] / 261.63);
	return f.map((x, i) => {
		const A = VOW[k], B = VOW[k + 1], q = t - k, g = A[i + 3] + (B[i + 3] - A[i + 3]) * q;
		x = c + (x - c) * P.Spread;
		return [x + (A[i] + (B[i] - A[i]) * q - x) * w + P.Shift / 12 + tr + u, P["Level_" + (i + 1)] * (1 + (g - 1) * w), 1 + (g - 1) * w];
	});
}
const rgb = { t: [0.18, 0.7, 0.55], p: [0.56, 0.53, 0.91], o: [0.94, 0.66, 0.12] };
const col = (c, a) => mgraphics.set_source_rgba(rgb[c][0], rgb[c][1], rgb[c][2], a === undefined ? 1 : a);
const ENV = [() => 1, t => Math.exp(-0.5 * Math.pow((t - 0.5) / 0.16, 2)), t => (Math.exp(-5 * t) - 0.0067) / 0.9933, t => (Math.exp(5 * t - 5) - 0.0067) / 0.9933, t => 1 - Math.abs(2 * t - 1),
	t => (t < 0.15 ? 0.5 - 0.5 * Math.cos(Math.PI * t / 0.15) : 1) * Math.exp(-3.5 * t) * (t > 0.8 ? 0.5 + 0.5 * Math.cos(Math.PI * (t - 0.8) / 0.2) : 1) * 1.6];
function pulse(age, dur, fd) {                          // age, dur in seconds
	if (age < 0 || age >= dur) return 0;
	const t = age / dur, b = 0.95 * P.Bend, k = 0.5 + 0.45 * P.Skew, x = dur * fd * (t + b * t * (1 - t)), w = WAVES[P.Wave];
	const y = w ? w[Math.floor((x - Math.floor(x)) * 64) & 63] : Math.sin(2 * Math.PI * x), e = Math.min(age, dur - age) / 0.000125;
	return y * ENV[P.Envelope](t < k ? 0.5 * t / k : 0.5 + 0.5 * (t - k) / (1 - k)) * Math.min(1, e);
}
const LO = Math.log2(50), HI = Math.log2(12000), BOT = 8, TOP = 18;
const fx = (o, w) => (o - LO) / (HI - LO) * w, ly = (l, h) => h - BOT - l * (h - BOT - TOP);

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
	if (KIND === "train") {
		const F = formants(live[1]).map(q => [Math.pow(2, q[0]), q[1]]), per = 1 / Math.max(0.05, live[2]), v = [];
		const D = F.map(q => Math.min(P.Cycles / q[0], (1 + 2.5 * P.Overlap) * per)), span = P.Train ? Math.min(per, 1.15 * Math.max(...D)) : 3 * per, n = Math.round(w * 2);
		let top = 0.2;
		for (let i = 0; i <= n; i++) {
			const t = i / n * span, a = t % per;
			let y = 0;
			for (let k = 0; k < (P.Train ? 1 : 4); k++) F.forEach((q, j) => { y += q[1] * pulse(a + k * per, D[j], q[0]); });
			v.push(y); top = Math.max(top, Math.abs(y));
		}
		col("t"); g.set_line_width(1.3);
		v.forEach((y, i) => { const X = i / n * w, Y = h / 2 - y / top * (h / 2 - 4); if (i) g.line_to(X, Y); else g.move_to(X, Y); });
		g.stroke();
	} else if (KIND === "mask") {
		const n = w > 180 ? 28 : 18, c = w / n, slow = live[2] < 25, now = live[0] - 1, from = slow && now > 0 ? Math.floor(now / n) * n : 0, z = P.Burst + P.Rest;
		for (let i = 0; i < n; i++) {
			const q = from + i, on = q % z < P.Burst;
			for (let r = 0; r < 2; r++) {
				g.set_source_rgba(0.22, 0.22, 0.23, 1); g.rectangle(i * c + 1, r * h / 2 + 1, c - 2, h / 2 - 2); g.fill();
				const a = on ? (1 - 0.9 * P.Random) * (q % 2 === r ? 1 : 1 - P.Channel) : 0;
				if (a > 0.01) { col("o", a); g.rectangle(i * c + 1, r * h / 2 + 1, c - 2, h / 2 - 2); g.fill(); }
			}
			if (slow && q === now) { g.set_source_rgba(1, 1, 1, 1); g.set_line_width(1.2); g.rectangle(i * c + 0.6, 0.6, c - 1.2, h - 1.2); g.stroke(); }
		}
	} else {
		const M = formants(live[1]), S = formants(0), hz = live[2];
		const wide = q => { const f = Math.pow(2, q[0]), cy = P.Train ? P.Cycles : Math.min(P.Cycles, (1 + 2.5 * P.Overlap) * f / hz); return Math.max(0.04 * f, 0.55 * f / Math.max(0.5, cy)); };
		const W = M.map(wide), at = f => M.reduce((m, q, i) => Math.max(m, q[1] * Math.exp(-0.5 * Math.pow((f - Math.pow(2, q[0])) / W[i], 2))), 0);
		if (!P.Train && hz > 20) {
			col("t", 0.75); g.set_line_width(1.5);
			for (let k = 1; k < 120 && k * hz < 12000; k++) { const v = at(k * hz), X = fx(Math.log2(k * hz), w); if (v > 0.01 && X > 0) { g.move_to(X, h); g.line_to(X, ly(v, h)); } }
			g.stroke();
		}
		col("p"); g.set_line_width(1.4);
		for (let x = 0; x <= w; x += 1.5) { const y = ly(at(Math.pow(2, LO + x / w * (HI - LO))), h); if (x) g.line_to(x, y); else g.move_to(x, y); }
		g.stroke();
		g.select_font_face("Arial"); g.set_font_size(10);
		S.forEach((q, i) => {
			const x = Math.max(8, Math.min(w - 8, fx(q[0], w))), y = ly(q[1], h);
			g.set_source_rgba(0.11, 0.11, 0.11, 1); g.ellipse(x - 8, y - 8, 16, 16); g.fill();
			g.set_source_rgba(1, 1, 1, 1); g.set_line_width(1.5); g.ellipse(x - 8, y - 8, 16, 16); g.stroke();
			g.move_to(x - g.text_measure(String(i + 1))[0] / 2, y + 3.5); g.show_text(String(i + 1));
		});
	}
}
function put(x, y) {
	const [w, h] = dims(), q = formants(0)[drag], i = drag + 1, own = 1 - Math.min(1, P.Vowel), cl = (v, a, b) => Math.max(a, Math.min(b, v));
	if (own > 0.02) outlet(0, "Freq_" + i, cl(P["Freq_" + i] * Math.pow(2, cl((LO + x / w * (HI - LO) - q[0]) / (Math.max(0.2, own) * (1 / 3 + 2 / 3 * P.Spread)), -8, 8)), 50, 12000));
	outlet(0, "Level_" + i, cl((h - BOT - y) / (h - BOT - TOP) / q[2], 0, 1));
}
function onclick(x, y) {
	if (KIND !== "spec") return;
	const [w, h] = dims(), d = formants(0).map(q => Math.hypot(fx(q[0], w) - x, ly(q[1], h) - y));
	drag = d.indexOf(Math.min(...d));
	if (d[drag] > 14) put(x, y);                            // a click on a handle only takes it
}
function ondrag(x, y, b) { if (drag < 0) return; put(x, y); if (!b) drag = -1; }
