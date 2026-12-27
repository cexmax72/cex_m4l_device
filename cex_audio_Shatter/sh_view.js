// sh_view.js - cex_audio_Shatter: the display of both layouts ([v8ui]): A Timeline, B Wave.
// It reads the playhead and the levels from a buffer and sends the edits to sh_engine.js.
// Outlets: 0 engine | 1 controls to change for real (name value) | 2 layout script (tab n)

autowatch = 1;
inlets = 1;
outlets = 3;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

// <CONFIG> (written by other/genera_device.js)
const DIVN = ["1/2","1/4D","1/4","1/8D","1/4T","1/8","1/16D","1/8T","1/16","1/16T","1/32","1/32T","1/64","1/128"];
// </CONFIG>
const g = mgraphics, TAU = 2 * Math.PI, sin = Math.sin;
const O = [0.941, 0.663, 0.294], C = [0.337, 0.722, 0.788], P = [0.69, 0.58, 0.91], W = [0.79, 0.8, 0.82], INK = [0.08, 0.09, 0.1];
// name, colour, shape of the sound (0..1 -> -1..1), names of the four values
const FX = [
	["Retrig", O, t => sin(t * TAU * 12) * (1 - (t * 4 % 1)), ["Division", "Decay", "Pitch", "Accel"]],
	["Shuffle", O, t => sin(t * TAU * 10) * [0.9, 0.3, 0.7, 0.45][t * 4 & 3], ["Slice", "Amount", "Range", "Reverse"]],
	["Stretch", O, t => sin(t * TAU * 3) * 0.8, ["Speed", "Grain", "Jitter", "Pitch"]],
	["Reverse", O, t => sin(t * TAU * 12) * t, ["Length", "Chance", "Fade", "Pitch"]],
	["Tape", O, t => sin(TAU * 9 * (t - t * t / 2)) * (1 - t * 0.75), ["Time", "Curve", "Mode", "Wow"]],
	["Gate", C, t => sin(t * TAU * 12) * (t * 4 % 1 < 0.5 ? 0.9 : 0.04), ["Division", "Width", "Shape", "Swing"]],
	["Delay", C, t => sin(t * TAU * 12) * Math.exp(-(t * 3 % 1) * 5) * (1 - Math.floor(t * 3) * 0.3), ["Time", "Feedback", "Width", "Tail"]],
	["Drive", P, t => Math.max(-0.75, Math.min(0.75, 2.6 * sin(t * TAU * 4))), ["Amount", "Type", "Tone", "Bias"]],
	["Crush", P, t => Math.round(sin(Math.floor(t * 16) / 16 * TAU * 2) * 3) / 3.3, ["Rate", "Bits", "Jitter", "Smooth"]],
	["Ring", P, t => sin(t * TAU * 14) * sin(t * TAU * 1.5), ["Freq", "Depth", "Sweep", "Stereo"]],
	["Random", W, t => sin(t * TAU * 7) * sin(t * 41) * 0.8, null]
];
const NL = 11, ST = 16;
const X0 = 64, CW = 26.5, Y0 = 41, LH = 11.5, PX = 494, PW = 167, BW = 41;
let lay = 0, tab = 0, sel = 0, sc = 0, solo = -1, steps = 16, pat = 1, bs = null, last = "", punch = -1;
let G = new Array(NL * ST).fill(0), vals = new Array(10).fill(0.5), full = new Array(16).fill(0), st = new Array(288).fill(0);
const pun = new Array(10).fill(0), mac = [1, 0, 1, 1];
const MAC = ["Chance", "Chaos", "Filter", "Mix"];

function bufs(a) { bs = new Buffer(a); }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "grid": G = a; break;
		case "full": full = a; break;
		case "vals": sel = a[0]; vals = a.slice(1); break;
		case "scene": sc = a[0]; break;
		case "solo": solo = a[0]; break;
		case "layout": lay = a[0]; hold(-1); break;
		case "steps": steps = a[0]; break;
		case "pat": pat = a[0]; break;
		case "punch": pun[a[0]] = a[1]; break;
		case "macro": mac[a[0]] = a[1]; break;
		default: return;
	}
	g.redraw();
}
// ---------- playhead: one drawing per step, none while nothing changes ----------
const timer = new Task(() => {
	if (!bs) return;
	const h = [].concat(bs.peek(1, 0, 3)), k = h.join(" ");
	if (k === last) return;
	last = k;
	st = [].concat(bs.peek(1, 0, 288));
	g.redraw();
});
timer.interval = 33;
timer.repeat();
function notifydeleted() { timer.cancel(); }

// ---------- drawing ----------
function ink(c, k = 1, a = 1) { g.set_source_rgba(c[0] * k, c[1] * k, c[2] * k, a); }
function rect(x, y, w, h, c, r = 0) { ink(c); if (r) g.rectangle_rounded(x, y, w, h, r * 2, r * 2); else g.rectangle(x, y, w, h); g.fill(); }
const BG = [0.125, 0.133, 0.149], DARK = [0.09, 0.094, 0.106], BTN = [0.2, 0.212, 0.235], ON = [0.235, 0.25, 0.28], TXT = [0.73, 0.74, 0.76], LIT = [0.95, 0.95, 0.95], DIM = [0.52, 0.54, 0.57];
function text(s, x, y, c, al = 0, size = 9.5) {
	g.select_font_face("Arial"); g.set_font_size(size); ink(c);
	const w = al ? g.text_measure(s)[0] : 0;
	g.move_to(x - w * al / 2, y); g.show_text(s);
}
function button(x, y, w, h, s, on, c = O) { rect(x, y, w, h, on ? c : BTN, 2); text(s, x + w / 2, y + h / 2 + 3.4, on ? INK : TXT, 1); }
function wave(f, x, y, w, h, c, lw = 1) {
	ink(c); g.set_line_width(lw);
	const n = Math.max(16, Math.floor(w * 0.9));
	for (let i = 0; i <= n; i++) { const px = x + w * i / n, py = y + h / 2 - f(i / n) * h * 0.44; if (i) g.line_to(px, py); else g.move_to(px, py); }
	g.stroke();
}
function peaks(o, step, n, x, w, y, h, c) {            // levels written by gen~, 8 per step
	ink(c);
	for (let i = 0; i < n; i++) { const v = Math.max(0.6, Math.min(1, st[o + step * 8 + i]) * h * 0.47), bw = w / n; g.rectangle(x + i * bw, y + h / 2 - v, Math.max(0.8, bw - 0.6), v * 2); }
	g.fill();
}
function runs(l) {
	const o = [], b = l * ST;
	for (let i = 0; i < ST; i++) if (G[b + i]) { let n = 1; while (i + n < ST && G[b + i + n] === 2) n++; o.push([i, n]); i += n - 1; }
	return o;
}
function paint() {
	rect(0, 0, g.size[0], g.size[1], BG);
	if (lay) paintB(); else paintA();
}
function paintA() {
	const now = st[2] > 0.5 || st[0] >= 0 ? st[0] : -1;
	button(4, 3, 16, 15, "\u25C0"); text("Scene " + (sc + 1), 46, 14, st[1] === sc ? LIT : O, 1); button(72, 3, 16, 15, "\u25B6");
	button(94, 3, 40, 15, "Rand"); button(137, 3, 46, 15, "Mutate"); button(186, 3, 40, 15, "Clear");
	text("Mix", 368, 14, TXT, 2); text("Input", 11, 34, DIM);
	rect(X0, 21, CW * ST, 18, DARK, 1);
	for (let i = 0; i < steps; i++) peaks(32, i, 8, X0 + i * CW, CW, 21, 18, i === now ? LIT : [0.42, 0.44, 0.47]);
	for (let l = 0; l < NL; l++) {
		const y = Y0 + l * LH, c = FX[l][1], off = solo >= 0 && solo !== l;
		if (l === sel) rect(4, y, 57, LH - 1, ON, 1);
		rect(4, y, 2.5, LH - 1, off ? DIM : c);
		text(FX[l][0], 11, y + 8.6, l === sel ? LIT : off ? DIM : TXT);
		for (let i = 0; i < ST; i++) rect(X0 + i * CW, y, CW - 0.7, LH - 1, i >= steps ? [0.105, 0.11, 0.12] : i === now ? [0.24, 0.25, 0.28] : i % 8 < 4 ? [0.15, 0.16, 0.18] : [0.118, 0.125, 0.14]);
		for (const [a, n] of runs(l)) {
			if (off || a >= steps) ink(c, 0.4); else ink(c);
			g.rectangle_rounded(X0 + a * CW, y, n * CW - 1.5, LH - 1, 4, 4); g.fill();
			wave(FX[l][2], X0 + a * CW + 3, y, n * CW - 7.5, LH - 1, INK);
		}
	}
	if (now >= 0) { ink(LIT); g.rectangle(X0 + now * CW - 0.5, 21, 1, 146); g.fill(); }
	rect(PX, 21, PW, 146, DARK, 3);
	["Effect", "Setup"].forEach((s, i) => { if (tab === i) rect(PX + 3 + i * 81, 23, 79, 14, ON, 2); text(s, PX + 42 + i * 81, 33.5, tab === i ? LIT : DIM, 1); });
	if (tab) { ["MIDI From", "Channel", "Trigger", "Quantize", "Loop", "Seed", "Level"].forEach((s, i) => text(s, PX + 6, 51.5 + i * 17.8, TXT)); return; }
	const c = FX[sel][1];
	rect(PX + 5, 40, 105, 22, [0.06, 0.065, 0.075], 2);
	wave(FX[sel][2], PX + 8, 40, 99, 22, c, 1.2);
	button(PX + 113, 43, 15, 16, "S", solo === sel); button(PX + 130, 43, 15, 16, "R"); button(PX + 147, 43, 15, 16, "M");
	const [y0, h, n] = rows();
	for (let i = 0; i < n; i++) {
		const y = y0 + i * h;
		text(sel === 10 ? FX[i][0] : i < 4 ? FX[sel][3][i] : ["Filter", "Pan", "Volume", "Mix"][i - 4], PX + 6, y + h - 4.2, TXT, 0, n > 8 ? 8.5 : 9.5);
		text(say(i), PX + PW - 6, y + h - 4.2, LIT, 2, n > 8 ? 8.5 : 9.5);
		rect(PX + 6, y + h - 2.4, PW - 12, 1.8, [0.23, 0.24, 0.27]);
		const v = vals[i], mid = middle(i);
		rect(PX + 6 + (PW - 12) * (mid ? Math.min(0.5, v) : 0), y + h - 2.4, Math.max(1, (PW - 12) * (mid ? Math.abs(v - 0.5) : v)), 1.8, sel === 10 ? FX[i][1] : c);
	}
}
function rows() { return sel === 10 ? [64, 10.2, 10] : [64, 12.7, 8]; }
function middle(i) { return sel < 10 && (i === 4 || i === 5 || (sel === 0 && i > 1) || ((sel === 2 || sel === 3) && i === 3) || (sel === 9 && i === 2)); }
const pc = v => Math.round(v * 100) + " %", hz = f => f >= 1000 ? (f / 1000).toFixed(f < 10000 ? 1 : 0) + " kHz" : Math.round(f) + " Hz";
const semi = v => { const n = Math.floor((v - 0.5) * 24 + 0.5); return (n > 0 ? "+" : "") + n + " st"; }, dv = v => DIVN[Math.floor(v * (DIVN.length - 1) + 0.5)];
const sg = v => (v > 0 ? "+" : "") + v;
const SAY = [
	[dv, v => pc(v * 0.6), semi, v => sg(Math.round((v - 0.5) * 200)) + " %"], [dv, pc, v => (1 + Math.floor(v * 15 + 0.5)) + " back", pc],
	[pc, v => Math.round(10 * Math.pow(20, v)) + " ms", pc, semi], [dv, pc, v => Math.pow(50, v).toFixed(v < 0.59 ? 1 : 0) + " ms", semi],
	[v => pc(0.05 + 0.95 * v), v => Math.pow(4, v * 2 - 1).toFixed(2), v => ["Stop", "Start", "Stop+Start"][Math.floor(v * 2 + 0.5)], pc], [dv, v => pc(0.05 + 0.95 * v), pc, pc],
	[dv, v => pc(v * 0.95), pc, pc], [v => Math.round(v * 42) + " dB", v => ["Soft", "Hard", "Fold", "Rectify"][Math.floor(v * 3 + 0.5)], v => hz(400 * Math.pow(50, v)), pc],
	[v => hz(200 * Math.pow(240, v)), v => (1 + v * 15).toFixed(1), pc, pc], [v => hz(Math.pow(5000, v)), pc, v => sg(((v - 0.5) * 6).toFixed(1)) + " oct", v => Math.round(v * 180) + "\u00B0"]
];
function say(i) {
	const v = vals[i];
	if (sel === 10) return pc(v);
	if (i < 4) return SAY[sel][i](v);
	if (i === 4) { const f = v * 2 - 1; return Math.abs(f) <= 0.02 ? "Off" : f < 0 ? "LP " + hz(60 * Math.pow(333, 1 + f)) : "HP " + hz(20 * Math.pow(500, f)); }
	if (i === 5) { const p = Math.round((v - 0.5) * 100); return p ? Math.abs(p) + (p < 0 ? " L" : " R") : "C"; }
	if (i === 6) return (v * 36 - 24).toFixed(1) + " dB";
	return pc(v);
}
function paintB() {
	const now = st[0], hit = pun.lastIndexOf(1), used = [];
	button(62, 3, 40, 15, "Rand"); button(105, 3, 46, 15, "Mutate");
	for (let i = 0; i < ST; i++) {
		const x = 4 + i * BW;
		rect(x, 21, BW - 0.8, 46, i >= steps ? [0.105, 0.11, 0.12] : i % 4 ? [0.09, 0.094, 0.106] : [0.122, 0.13, 0.145]);
		if (i >= steps) continue;
		let l = -1; for (let k = 0; k < NL; k++) if (G[k * ST + i]) { l = k; break; }
		peaks(160, i, 8, x, BW, 21, 46, hit >= 0 ? FX[hit][1] : l >= 0 && pat ? FX[l][1] : [0.47, 0.49, 0.52]);
	}
	const lines = [[], [], []];
	for (let l = 0; l < NL; l++) for (const [a, n] of runs(l)) {
		const r = lines.findIndex(q => q.every(b => a >= b[0] + b[1] || a + n <= b[0]));
		if (r < 0) continue;
		lines[r].push([a, n]);
		if (pat) ink(FX[l][1]); else ink(FX[l][1], 0.4);
		g.rectangle_rounded(4 + a * BW, 69 + r * 12.5, n * BW - 2, 11.5, 4, 4); g.fill();
		text(FX[l][0], 8 + a * BW, 78 + r * 12.5, INK, 0, 9);
	}
	if (now >= 0) { ink(LIT); g.rectangle(3.5 + now * BW, 21, 1, 85); g.fill(); }
	for (let k = 0; k < 10; k++) {
		const x = 4 + k * 65.6, on = pun[k];
		rect(x, 108, 63.6, 27, on ? FX[k][1] : BTN, 2); rect(x, 108, 63.6, 2, FX[k][1]);
		text(FX[k][0], x + 31.8, 120, on ? INK : LIT, 1);
		wave(FX[k][2], x + 10, 122, 43.6, 11, on ? INK : FX[k][1]);
	}
	for (let i = 0; i < 16; i++) {
		const x = 4 + i % 8 * 39, y = 138 + (i >> 3) * 15;
		rect(x, y, 37, 13.5, i === sc ? O : full[i] ? [0.29, 0.31, 0.35] : [0.16, 0.17, 0.19], 2);
		text(String(i + 1), x + 18.5, y + 10, i === sc ? INK : full[i] ? LIT : DIM, 1);
		if (i === sc && st[1] !== sc && st[2] > 0.5) rect(x + 4, y + 11, 29, 1.5, INK);   // waiting for Quantize
	}
	MAC.forEach((s, i) => {
		const x = 326 + i * 84, f = 80 * Math.pow(250, mac[i]);
		text(s, x, 148, TXT); text(i === 2 ? (mac[i] > 0.994 ? "Off" : hz(f)) : pc(mac[i]), x + 77, 148, LIT, 2);
		rect(x, 152.5, 77, 12, BTN, 2); if (mac[i] > 0.01) rect(x, 152.5, 77 * mac[i], 12, O, 2);
	});
}

// ---------- mouse ----------
let act = null;                                        // what the drag is doing: [kind, ...]
function inside(x, y, a, b, w, h) { return x >= a && x < a + w && y >= b && y < b + h; }
function hold(k) {
	if (punch >= 0) outlet(1, "Punch", FX[punch][0], 0);
	punch = k;
	if (k >= 0) outlet(1, "Punch", FX[k][0], 1);
}
function onclick(x, y) {
	act = null;
	if (lay) { clickB(x, y); return; }
	if (y < 19) {
		if (inside(x, y, 4, 3, 16, 15)) outlet(0, "pick", sc - 1);
		else if (inside(x, y, 72, 3, 16, 15)) outlet(0, "pick", sc + 1);
		else if (inside(x, y, 94, 3, 40, 15)) outlet(0, "rand");
		else if (inside(x, y, 137, 3, 46, 15)) outlet(0, "mutate");
		else if (inside(x, y, 186, 3, 40, 15)) outlet(0, "wipe");
		return;
	}
	if (x >= PX) {
		if (y < 38) { tab = x < PX + 83 ? 0 : 1; outlet(2, "tab", tab); g.redraw(); return; }
		if (tab) return;
		if (y < 62) { if (x >= PX + 113 && x < PX + 162) outlet(0, x < PX + 129 ? "soloing" : x < PX + 146 ? "randone" : "mutone", sel); return; }
		const [y0, h, n] = rows(), i = Math.floor((y - y0) / h);
		if (i >= 0 && i < n) { act = ["val", i]; ondrag(x, y, 1); }
		return;
	}
	const l = Math.floor((y - Y0) / LH);
	if (l < 0 || l >= NL) return;
	outlet(0, "lane", l);
	const i = Math.floor((x - X0) / CW);
	if (x < X0 || i >= ST) return;
	const was = G[l * ST + i];
	outlet(0, "cell", l, i, was ? 0 : 1);
	act = ["cell", l, i, was ? 0 : 2];
}
function clickB(x, y) {
	if (y < 19) { if (inside(x, y, 62, 3, 40, 15)) outlet(0, "rand"); else if (inside(x, y, 105, 3, 46, 15)) outlet(0, "mutate"); return; }
	if (y >= 108 && y < 135) { const k = Math.floor((x - 4) / 65.6); if (k >= 0 && k < 10) hold(k); return; }
	if (y >= 138) {
		if (x < 316) { const i = Math.floor((x - 4) / 39) + (y >= 153 ? 8 : 0); if (x >= 4) outlet(0, "pick", i); return; }
		const m = Math.floor((x - 322) / 84);
		if (m >= 0 && m < 4) { act = ["mac", m]; ondrag(x, y, 1); }
	}
}
function ondrag(x, y, but) {
	if (!but) { hold(-1); act = null; return; }
	if (!act) return;
	if (act[0] === "val") {
		let v = Math.max(0, Math.min(1, (x - PX - 6) / (PW - 12)));
		if (middle(act[1]) && Math.abs(v - 0.5) < 0.02) v = 0.5;
		outlet(0, "setval", act[1], v);
	} else if (act[0] === "mac") outlet(1, MAC[act[1]], Math.max(0, Math.min(1, (x - 326 - act[1] * 84) / 77)));
	else {
		const i = Math.max(0, Math.min(ST - 1, Math.floor((x - X0) / CW)));
		if (act[3] === 0) { outlet(0, "cell", act[1], i, 0); return; }
		for (let k = act[2] + 1; k <= i; k++) if (!G[act[1] * ST + k]) outlet(0, "cell", act[1], k, 2);   // a longer block
	}
}
function ondblclick(x, y) {
	if (lay || tab || x < PX || y < 62) return;
	const [y0, h, n] = rows(), i = Math.floor((y - y0) / h);
	if (i >= 0 && i < n) { act = null; outlet(0, "defval", i); }
}
