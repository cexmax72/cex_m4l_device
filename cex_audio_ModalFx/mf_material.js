// mf_material.js - cex_audio_ModalFx v3 (written by hand: it is not generated)
// Material of the resonator (object [v8]). With Elements the messages of the dials go to vb.mi.reson~ as they are
// (the resonator of v1 and v2). With a material the frequencies of the modes come from a table, Inharm stretches
// them, and the decay (Q) and the level of each mode are made here with the formulas of Elements
// (Resonator::ComputeFilters): vb.mi.reson~ gets them with setFreqs, setGains and setQs.
// Custom: the modes are the 32 strongest peaks of a dropped WAV; they are saved with the set (pattr), so the file
// is not needed again.
// Inlet 0: frequency f | geometry g | brightness b | damping d (from the dials, as for vb.mi.reson~)
//          material 0..6 | inharm -1..1 | rate <sr> | buf <name> | init | drop <path> | fileloaded
//          | custom <name> <r g r g ...> (pattr)
// Outlet 0: messages for vb.mi.reson~       Outlet 1: modes <r g ...> (picture of the panel)
// Outlet 2: legend <text> (live.drop) | info <text> | replace <path> (to the buffer~)
// Outlet 3: set <r g ...> (to the pattr)    Outlet 4: active 0/1 for Geometry (1 with Elements)
// Outlet 5: <gain> <ms> after the resonator (to [line~])

autowatch = 1;
inlets = 1;
outlets = 6;

const MAXM = 64, ELEM_GAIN = 0.25, NFFT = 16384, NPEAK = 32;

// ---------- tables: [ratio, level] ----------
// Bar: free-free bending modes (roots of cos x cosh x = 1); Plate: circular plate clamped at the edge (Leissa,
// k·a); Membrane: ideal circular membrane (zeros of the Bessel functions); Bell: tuned church bell (hum, prime,
// tierce, quint, nominal...); Tube: tube closed at one end (odd harmonics). Frequencies go as (k·a)^2 for bar and
// plate, as the zero for the membrane.
const BAR_ROOTS = [4.7300, 7.8532, 10.9956, 14.1372, 17.2788, 20.4204, 23.5619, 26.7035, 29.8451, 32.9867, 36.1283, 39.2699];
const PLATE_KA = [3.196, 4.611, 5.906, 6.306, 7.144, 7.799, 8.347, 9.197, 9.439, 9.526, 10.537, 10.687, 10.958, 11.837, 12.402, 12.577];
const BESSEL = [2.4048, 3.8317, 5.1356, 5.5201, 6.3802, 7.0156, 7.5883, 8.4172, 8.6537, 8.7715, 9.7610, 9.9361, 10.1735,
	11.0647, 11.0864, 11.6198, 12.2251, 13.0152, 13.3237, 13.3543];
const TABLES = [
	null,                                                                                              // 0 Elements
	BAR_ROOTS.map((x, i) => [Math.pow(x / BAR_ROOTS[0], 2), 1 / Math.sqrt(i + 1)]),                    // 1 Bar
	PLATE_KA.map((x, i) => [Math.pow(x / PLATE_KA[0], 2), Math.pow(0.85, i)]),                          // 2 Plate
	BESSEL.map((x, i) => [x / BESSEL[0], Math.pow(0.88, i)]),                                          // 3 Membrane
	[[0.5, 0.9], [1, 0.8], [1.2, 1], [1.5, 0.45], [2, 0.9], [2.5, 0.5], [2.667, 0.35], [3, 0.4], [4, 0.3],
		[5.333, 0.2], [6, 0.15], [8, 0.1]],                                                            // 4 Bell
	Array.from({ length: 16 }, (_, i) => [2 * i + 1, 1 / (i + 1)]),                                    // 5 Tube
	null                                                                                               // 6 Custom
];
const HARM = Array.from({ length: 16 }, (_, i) => [i + 1, 1 / Math.sqrt(i + 1)]);   // Custom with no file yet

let mat = 0, inh = 0, f0 = 65.4, geo = 0.4, bri = 0.55, dmp = 0.6, sr = 44100;
let custom = null, file = null, ready = false, waiting = false, path = "", fname = "";
let modes = [];                                   // [ratio after Inharm, level] of the material in use

function sendInfo() {
	if (mat === 6) {
		outlet(2, "legend", custom ? fname || "WAV" : "Drop WAV");
		outlet(2, "info", custom ? custom.length + " modes found" : "for Custom");
	} else { outlet(2, "legend", "Drop WAV"); outlet(2, "info", "for Custom"); }
}
const sayT = new Task(sendInfo);
function say(s) { outlet(2, "info", s); sayT.cancel(); sayT.schedule(2500); }
const late = new Task(() => { if (waiting) { waiting = false; say("Cannot read"); } });

// ---------- the modes ----------
function table() {
	if (mat === 6) return custom || HARM;
	return TABLES[mat];
}
function makeModes() {
	const t = table(), e = 1 + 0.15 * inh;          // Inharm: ratio^(1 + 0.15 · Inharm)
	modes = t.map(([r, g]) => [Math.pow(r, e), g]).slice(0, MAXM);
}
// The band-pass filters of vb.mi.reson~ are not normalized: the energy of a mode goes as gain² · Q · f. The gains are
// made so that each mode has the energy of its level in the table, and all of them together the energy that
// Elements has on the same note (64 harmonic modes with gain 0.25): changing material does not change the volume.
let fr = [], qs = [];
function sendModes() {
	fr = [];
	for (let i = 0; i < MAXM; i++) {
		const m = modes[i], f = m ? f0 * m[0] : 0;
		fr.push(m && f < 0.45 * sr && f >= 8 ? f : 0);
	}
	makeQs();
	outlet(0, ["setFreqs"].concat(fr.map(f => f || 20000)));
	sendGains();
	outlet(0, ["setQs"].concat(qs));
}
function sendGains() {
	const eq = qOf(f0 * 1, i => f0 * (i + 1));
	let e = 0, s = 0;
	for (let i = 0; i < MAXM && f0 * (i + 1) < 0.49 * sr; i++) e += ELEM_GAIN * ELEM_GAIN * eq[i] * f0 * (i + 1);
	modes.forEach((m, i) => { if (fr[i]) s += m[1] * m[1]; });
	const k = Math.sqrt(0.5 * e / Math.max(s, 1e-12));   // 3 dB under Elements: the few strong modes of a material sound louder
	let g = modes.slice(0, MAXM).map((m, i) => fr[i] ? m[1] * k / Math.sqrt(qs[i] * fr[i]) : 0);
	// the gains of vb.mi.reson~ stop at 1: what is missing is given back after it (outlet 5, at most +30 dB)
	const top = Math.max.apply(null, g.concat(1e-9)), mk = Math.min(31.6, Math.max(1, top));
	g = g.map(v => v / mk);
	while (g.length < MAXM) g.push(0);
	outlet(0, ["setGains"].concat(g));
	outlet(5, mk, 50);
}
// Q of each mode as in Elements: q = 1 + f/sr · 500 · 10^(3.2 · Damping), multiplied by the loss of Bright at each mode
function qOf(_, fAt) {
	let q = 500 * Math.pow(10, 3.2 * dmp);
	let loss = bri * (2 - bri) * 0.85 + 0.15;
	const rate = 0.075, out = [];                    // Elements: geometry · (2 - geometry) · 0.1, here as with geometry 0.5
	for (let i = 0; i < MAXM; i++) {
		const f = Math.min(fAt(i) || 20000, 0.49 * sr);
		out.push(Math.max(1, 1 + f / sr * q));
		loss += rate * (1 - loss);
		q *= loss;
	}
	return out;
}
function makeQs() { qs = qOf(0, i => fr[i]); }
function sendQs() { makeQs(); outlet(0, ["setQs"].concat(qs)); }
function picture() {
	if (mat === 0) {
		outlet(1, ["modes"].concat([].concat.apply([], HARM.slice(0, 16).map(([r]) => [r, 0.6]))));
		return;
	}
	const mx = Math.max.apply(null, modes.map(m => m[1]).concat(1e-9));
	outlet(1, ["modes"].concat([].concat.apply([], modes.map(([r, g]) => [r, g / mx]))));
}
function toElements() {
	outlet(5, 1, 50);
	const g = []; for (let i = 0; i < MAXM; i++) g.push(ELEM_GAIN);
	outlet(0, ["setGains"].concat(g));               // the gains of Elements again (they are used by its own formula)
	outlet(0, "frequency", f0); outlet(0, "geometry", geo); outlet(0, "brightness", bri); outlet(0, "damping", dmp);
}
function update() { makeModes(); sendModes(); picture(); }

// ---------- messages from the dials ----------
function frequency(v) { f0 = v; if (mat) sendModes(); else outlet(0, "frequency", v); }
function geometry(v) { geo = v; if (!mat) outlet(0, "geometry", v); }
function brightness(v) { bri = v; if (mat) { makeQs(); sendGains(); outlet(0, ["setQs"].concat(qs)); } else outlet(0, "brightness", v); }
function damping(v) {
	if (mat) { if (v !== dmp) { dmp = v; sendQs(); } }   // it comes every 30 ms (Env>Damp)
	else { dmp = v; outlet(0, "damping", v); }
}
function material(v) {
	const n = Math.max(0, Math.min(6, Math.round(v)));
	if (n === mat) return;
	mat = n;
	outlet(4, "active", mat ? 0 : 1);
	if (mat) update(); else { toElements(); picture(); }
	sendInfo();
}
function inharm(v) { inh = v; if (mat) update(); }

// ---------- Custom: the WAV ----------
const CS = new Float64Array(NFFT / 2), SN = new Float64Array(NFFT / 2);
for (let i = 0; i < NFFT / 2; i++) { CS[i] = Math.cos(2 * Math.PI * i / NFFT); SN[i] = -Math.sin(2 * Math.PI * i / NFFT); }
function fft(re, im) {
	for (let i = 1, j = 0; i < NFFT; i++) {
		let b = NFFT >> 1;
		while (j & b) { j ^= b; b >>= 1; }
		j |= b;
		if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
	}
	for (let size = 2; size <= NFFT; size <<= 1) {
		const half = size >> 1, stp = NFFT / size;
		for (let s = 0; s < NFFT; s += size) for (let k = 0; k < half; k++) {
			const c = CS[k * stp], sn = SN[k * stp], a = s + k, b = a + half;
			const tr = re[b] * c - im[b] * sn, ti = re[b] * sn + im[b] * c;
			re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
		}
	}
}
// sum of the spectra of 6 windows (16384, Hann) in the first second after the attack
function spectrum(x) {
	let top = 0;
	for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]));
	if (top < 1e-4) return null;
	let on = 0;
	while (Math.abs(x[on]) < 0.1 * top) on++;
	const left = x.length - on, win = Math.min(NFFT, left);
	if (win < 1024) return null;
	const last = Math.min(left - win, Math.floor(sr)), cnt = last > win / 4 ? 6 : 1, sum = new Float64Array(NFFT / 2);
	for (let p = 0; p < cnt; p++) {
		const a = on + (cnt > 1 ? Math.floor(p * last / (cnt - 1)) : 0), re = new Float64Array(NFFT), im = new Float64Array(NFFT);
		for (let i = 0; i < win; i++) re[i] = x[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / win));
		fft(re, im);
		for (let i = 0; i < NFFT / 2; i++) sum[i] += Math.sqrt(re[i] * re[i] + im[i] * im[i]);
	}
	return sum;
}
// the 32 strongest peaks (40 Hz - 16 kHz, at least 3 % apart); ratios to the lowest strong one
function peaks(m, fsr) {
	const hz = fsr / NFFT, lo = Math.ceil(40 / hz), hi = Math.min(m.length - 2, Math.floor(16000 / hz)), all = [];
	for (let i = lo; i <= hi; i++) if (m[i] > m[i - 1] && m[i] >= m[i + 1]) {
		const a = m[i - 1], b = m[i], c = m[i + 1], d = a - 2 * b + c;
		all.push([(i + (d ? 0.5 * (a - c) / d : 0)) * hz, b]);
	}
	all.sort((p, q) => q[1] - p[1]);
	if (!all.length) return null;
	const mx = all[0][1], pick = [];
	for (const p of all) {
		if (p[1] < 0.003 * mx || pick.length >= NPEAK) break;
		if (pick.every(q => Math.abs(p[0] / q[0] - 1) > 0.03)) pick.push(p);
	}
	const base = Math.min.apply(null, pick.filter(p => p[1] >= 0.1 * mx).map(p => p[0]));
	return pick.map(([f, g]) => [f / base, g / mx]).filter(p => p[0] >= 0.25).sort((p, q) => p[0] - q[0]);
}
function load(p) {
	if (!ready || !file) return;                   // live.drop sends its old path when the set opens: the modes are in the pattr
	path = p; waiting = true;
	sayT.cancel();
	outlet(2, "info", "Reading...");
	late.cancel(); late.schedule(4000);
	outlet(2, "replace", path);
}
function fileloaded() {
	if (!waiting) return;
	waiting = false;
	late.cancel();
	const n = file.framecount(), ch = file.channelcount(), fsr = 1000 * n / file.length();
	if (!(n > 1023)) { say("Too short"); return; }
	const use = Math.min(n, Math.ceil(20 * fsr)), x = new Float32Array(use);
	for (let c = 1; c <= Math.min(2, ch); c++) for (let i = 0; i < use; i += 8192) {
		const b = [].concat(file.peek(c, i, Math.min(8192, use - i)));
		for (let j = 0; j < b.length; j++) x[i + j] += b[j];
	}
	file.send("sizeinsamps", 1, 1);                // the memory is given back
	const sp = spectrum(x), pk = sp && peaks(sp, fsr);
	if (!pk || !pk.length) { say("No sound"); return; }
	custom = pk;
	fname = path.split(/[\/\\]/).pop().replace(/\.[^.]+$/, "").slice(0, 14);
	outlet(3, ["set", fname].concat([].concat.apply([], pk)));
	if (mat === 6) update();
	sendInfo();
}

// ---------- other messages ----------
function buf(n) { file = new Buffer(n); }
function init() { ready = true; sendInfo(); picture(); }
function rate(v) { if (v > 0 && v !== sr) { sr = v; if (mat) sendModes(); } }   // sample rate, from [dspstate~]
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "drop") load(a.join(" "));
	else if (messagename === "custom") {           // from the pattr: <name> r g r g ...
		if (a.length < 3) return;
		fname = String(a[0]);
		const v = a.slice(1).map(Number), c = [];
		for (let i = 0; i + 1 < v.length; i += 2) c.push([v[i], v[i + 1]]);
		custom = c.length ? c : null;
		if (mat === 6) update();
		sendInfo();
	}
}
function notifydeleted() { sayT.cancel(); late.cancel(); }
