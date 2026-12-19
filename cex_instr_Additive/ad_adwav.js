// ad_adwav.js - cex_instr_Additive (from cex_instr_TideOsc/other/templates/adwav.js)
// WAV -> spectrum A or B (object [v8]). Reads a dropped or opened file, finds its note, measures the level of
// its 32 harmonics and sends them to the editor (ad_adedit.js), which writes them in the spectrum being edited.
// It works on sounds with one clear note; with noise or chords the result is only approximate ("~" before the root).
// The spectrum is saved with the set by the editor, so the file is not needed again.
// Inlet 0: buf <name> | init | edit 0/1 | drop <path> | openfile <path> ("open" would open the editor) | fileloaded
// Outlet 0: legend <text> | root <text> | replace <path> (to the buffer~, which answers "fileloaded")
// Outlet 1: spectrum <0|1> <32 values> (to the editor)        Outlet 2: peaks <values> (to the display)

autowatch = 1;
inlets = 1;
outlets = 3;

const COLS = 54, NFFT = 16384, N = 32;
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
let file = null, ready = false, slot = 0, target = 0, path = "", waiting = false, text = "Drop WAV";

function legend() { outlet(0, "legend", text); }
const sayT = new Task(legend);
function say(s) { outlet(0, "legend", s); sayT.cancel(); sayT.schedule(2500); }
const late = new Task(() => { if (waiting) { waiting = false; say("Cannot read"); } });

// ---------- FFT (radix 2, in place) ----------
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

// ---------- analysis ----------
// the note: normalized autocorrelation, first peak near the highest one (McLeod and Wyvill); x = half an FFT at most
function findNote(x, sr) {
	const n = x.length, re = new Float64Array(NFFT), im = new Float64Array(NFFT);
	for (let i = 0; i < n; i++) re[i] = x[i];
	fft(re, im);
	for (let i = 0; i < NFFT; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; }
	fft(re, im);
	const top = Math.min(n >> 1, Math.floor(sr / 25)), r = new Float64Array(top + 1);
	let e = 0;
	for (let i = 0; i < n; i++) e += 2 * x[i] * x[i];
	for (let t = 0; t <= top; t++) {
		r[t] = e > 1e-12 ? 2 * re[t] / NFFT / e : 0;
		e -= x[t] * x[t] + x[n - 1 - t] * x[n - 1 - t];
	}
	const pk = [];
	let t = 1, best = 0;
	while (t < top && r[t] > 0) t++;
	while (t < top) {
		while (t < top && r[t] <= 0) t++;
		let m = t;
		while (t < top && r[t] > 0) { if (r[t] > r[m]) m = t; t++; }
		if (m > 1 && m < top - 1) { pk.push(m); best = Math.max(best, r[m]); }
	}
	for (const m of pk) if (r[m] >= 0.92 * best) {
		const a = r[m - 1], b = r[m], c = r[m + 1], d = a - 2 * b + c;
		return { f: sr / (m + (d ? 0.5 * (a - c) / d : 0)), clear: b };
	}
	return { f: 0, clear: 0 };
}
function magnitudes(x) {                       // Hann window
	const n = x.length, re = new Float64Array(NFFT), im = new Float64Array(NFFT);
	for (let i = 0; i < n; i++) re[i] = x[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / n));
	fft(re, im);
	const m = new Float64Array(NFFT / 2);
	for (let i = 0; i < NFFT / 2; i++) m[i] = Math.sqrt(re[i] * re[i] + im[i] * im[i]);
	return m;
}
function peakNear(m, bin, reach) {             // highest local peak around a bin: [level, position]
	let b = -1;
	for (let i = Math.max(1, Math.ceil(bin - reach)); i <= Math.min(m.length - 2, bin + reach); i++)
		if (m[i] >= m[i - 1] && m[i] >= m[i + 1] && (b < 0 || m[i] > m[b])) b = i;
	return b < 0 ? [0, bin] : [m[b], b];
}
// x = mono samples: { levels (32, the highest = 1), f (Hz), clear (0..1) }, or null if there is no sound
function analyse(x, sr) {
	let top = 0;
	for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]));
	if (top < 1e-4) return null;
	let on = 0;
	while (Math.abs(x[on]) < 0.1 * top) on++;
	const left = x.length - on, win = Math.min(8192, left);
	if (win < 256) return null;
	// up to 6 windows in the first 0.6 s after the attack; a little after it, the note is clearer
	const last = Math.min(left - win, Math.floor(0.6 * sr)), cnt = last > win / 4 ? 6 : 1, parts = [];
	for (let i = 0; i < cnt; i++) { const a = on + (cnt > 1 ? Math.floor(i * last / (cnt - 1)) : 0); parts.push(x.subarray(a, a + win)); }
	let note = { f: 0, clear: 0 };
	for (const p of parts) { const q = findNote(p, sr); if (q.clear > note.clear + 0.02) note = q; }
	const sum = new Float64Array(NFFT / 2);
	for (const p of parts) { const m = magnitudes(p); for (let i = 0; i < sum.length; i++) sum[i] += m[i]; }
	let f = note.f;
	if (!(f > 0) || note.clear < 0.5) {        // no clear note: the strongest partial is the fundamental
		let b = 1;
		for (let i = 2; i < sum.length; i++) if (sum[i] > sum[b]) b = i;
		f = b * sr / NFFT;
	}
	const lv = [], lobe = 2 * NFFT / win;      // half width of the main lobe of the window
	for (let k = 1; k <= N; k++) {
		const bin = k * f * NFFT / sr;
		// the partials of real strings and bars are a little sharp: the search is wider for the high ones
		lv.push(bin < sum.length - 2 ? peakNear(sum, bin, Math.max(2, Math.min(0.35 * f * NFFT / sr, lobe / 2 + 0.012 * bin)))[0] : 0);
	}
	const mx = Math.max.apply(null, lv);
	return mx > 0 ? { levels: lv.map(v => v / mx < 0.003 ? 0 : v / mx), f, clear: note.clear } : null;
}
function noteName(f) {                         // like Live: C3 = MIDI note 60
	const m = Math.round(69 + 12 * Math.log2(f / 440));
	return NOTES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 2);
}

// ---------- the file ----------
function load(p) {
	if (!ready || !file) return;               // live.drop also sends its old path when the set opens
	path = p; target = slot; waiting = true;
	sayT.cancel();
	outlet(0, "legend", "Reading...");
	late.cancel(); late.schedule(4000);
	outlet(0, "replace", path);
}
function fileloaded() {
	if (!waiting) return;
	waiting = false;
	late.cancel();
	const n = file.framecount(), ch = file.channelcount(), sr = 1000 * n / file.length();
	if (!(n > 255)) { say("Too short"); return; }
	const use = Math.min(n, Math.ceil(20 * sr)), x = new Float32Array(use);     // 20 seconds at most
	for (let c = 1; c <= Math.min(2, ch); c++) for (let i = 0; i < use; i += 8192) {
		const b = [].concat(file.peek(c, i, Math.min(8192, use - i)));
		for (let j = 0; j < b.length; j++) x[i + j] += b[j];
	}
	const r = analyse(x, sr);
	if (!r) { say("No sound"); return; }
	outlet(1, ["spectrum", target].concat(r.levels));
	outlet(0, "root", (r.clear < 0.8 ? "~" : "") + noteName(r.f));
	const pk = [];
	let mx = 1e-9;
	for (let c = 0; c < COLS; c++) {
		let m = 0;
		for (let i = Math.floor(c * use / COLS); i < Math.floor((c + 1) * use / COLS); i++) m = Math.max(m, Math.abs(x[i]));
		pk.push(m); mx = Math.max(mx, m);
	}
	outlet(2, ["peaks"].concat(pk.map(v => v / mx)));
	text = path.split(/[\/\\]/).pop().replace(/\.[^.]+$/, "").slice(0, 12) + " → " + (target ? "B" : "A");
	legend();
	file.send("sizeinsamps", 1, 1);            // the memory is given back
}

// ---------- messages ----------
function buf(n) { file = new Buffer(n); }
function init() { ready = true; legend(); outlet(0, "root", "-"); }
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "edit") slot = a[0] ? 1 : 0;
	else if (messagename === "drop" || messagename === "openfile") load(a.join(" "));
}
function notifydeleted() { sayT.cancel(); late.cancel(); }
