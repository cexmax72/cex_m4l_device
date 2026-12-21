// to_tables.js - cex_instr_TableOsc (from cex_instr_TideOsc/other/templates/tables.js)
// Builds the wavetable banks of cex_instr_TableOsc in buffer~ ---totab, read by the gen~ engine
// (cex_instr_TableOsc/other/tableosc.genexpr) of every voice.
// Layout of the buffer: 2 sets x 11 mipmap levels x 64 frames x 2048 samples (mono).
//   Level L keeps the harmonics 1 .. 1024 / 2^L of the frame (FFT, the others set to 0, inverse FFT):
//   the engine picks the level whose highest harmonic stays under Nyquist (Wakefield and Taylor, ch. 9).
// A new bank is written in the set that is not playing; then "sel" tells the voices to cross-fade to it
// (E. Lyon, ch. 5: the old table keeps playing while the new one is built; no fade the first time).
// Spectral (v3): Stretch moves the harmonics apart (or closer), Smear spreads each one over its neighbours. They change
// the whole bank, which is then rebuilt; with both at 0 the bank is exactly that of v2.
// A bank is never written while the voices still fade out of that set: the script waits for the end of Fade.
// Inlet 0: buf <table> <user> | init | bank 0..4 | load <path> (a dropped WAV) | userloaded | stretch -1..1 | smear 0..1 | fade <ms>
// Outlet 0: sel n | nf n | rebind (the voices bind the buffer again) | bank n (to the Bank tab, after a drop)
//           | readuser <path> (to buffer~ ---touser as "replace": its right outlet answers "userloaded")
// Outlet 1: to the display: buf <name> | show <set> <frames> | user 0/1 | status <text> (reading the user file)
// The path of the user file is saved with the set by the live.drop parameter, which sends "load" again
// when the set is opened.

autowatch = 1;
inlets = 1;
outlets = 2;

const N = 2048, LV = 11, NF = 64, FRL = NF * N, SETL = LV * FRL, TOTAL = 2 * SETL;
let tab = null, user = null, ready = false, built = false, cur = 0, bank = 0, path = "", userFrames = null, pending = false;
let stretch = 0, smear = 0, fadeMs = 50, busy = 0;
// if the buffer~ does not bang when the file is read, read it anyway after 1.5 s
const poll = new Task(() => { if (pending) { post("cex_instr_TableOsc: no bang from buffer~, reading it anyway\n"); userloaded(); } });
function status(s) { outlet(1, "status", s); }

// ---------- FFT (radix 2, in place) ----------
const RV = new Uint16Array(N);
for (let i = 0, j = 0; i < N; i++) {
	RV[i] = j;
	let b = N >> 1;
	while (j & b) { j ^= b; b >>= 1; }
	j |= b;
}
const CS = new Float64Array(N / 2), SN = new Float64Array(N / 2);
for (let i = 0; i < N / 2; i++) { CS[i] = Math.cos(2 * Math.PI * i / N); SN[i] = -Math.sin(2 * Math.PI * i / N); }
function fft(re, im) {
	for (let i = 0; i < N; i++) {
		const j = RV[i];
		if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
	}
	for (let size = 2; size <= N; size <<= 1) {
		const half = size >> 1, step = N / size;
		for (let s = 0; s < N; s += size) {
			for (let k = 0; k < half; k++) {
				const c = CS[k * step], sn = SN[k * step], a = s + k, b = a + half;
				const tr = re[b] * c - im[b] * sn, ti = re[b] * sn + im[b] * c;
				re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
			}
		}
	}
}

// ---------- spectra ----------
function spec() { return { re: new Float64Array(N), im: new Float64Array(N) }; }
// harmonic n of a(cos) + b(sin)
function harm(S, n, a, b) {
	if (n < 1 || n > 1023) return;
	S.re[n] = N / 2 * a; S.im[n] = -N / 2 * b;
	S.re[N - n] = N / 2 * a; S.im[N - n] = N / 2 * b;
}
function fromTime(x) {
	const S = spec();
	for (let i = 0; i < N; i++) S.re[i] = x[i];
	fft(S.re, S.im);
	return S;
}
const SHAPES = [
	n => n === 1 ? 1 : 0,                                                            // sine
	n => n % 2 ? 8 / (Math.PI * Math.PI) * (((n - 1) / 2) % 2 ? -1 : 1) / (n * n) : 0, // triangle
	n => 2 / (Math.PI * n),                                                          // saw
	n => n % 2 ? 4 / (Math.PI * n) : 0                                               // square
];
// the 64 frames of a built-in bank
function bankFrames(b) {
	const out = [];
	for (let k = 0; k < NF; k++) {
		const S = spec(), u = k / (NF - 1);
		if (b === 0) {                         // Basic: sine -> triangle -> saw -> square
			const p = u * 3, s = Math.min(Math.floor(p), 2), f = p - s;
			for (let n = 1; n < 1024; n++) harm(S, n, 0, SHAPES[s](n) * (1 - f) + SHAPES[s + 1](n) * f);
		} else if (b === 1) {                  // Harmonic: 1 to 64 partials, 1/sqrt(n)
			for (let n = 1; n <= k + 1; n++) harm(S, n, 0, 1 / Math.sqrt(n));
		} else if (b === 2) {                  // Formant: a resonance moving from harmonic 2 to 60
			const c = 2 * Math.pow(30, u), w = 1 + c * 0.15;
			for (let n = 1; n < 400; n++) harm(S, n, 0, Math.exp(-Math.pow((n - c) / w, 2)) + 0.25 / n);
		} else {                               // PWM: pulse width 50% -> 2%
			const d = 0.5 - 0.48 * u;
			for (let n = 1; n < 1024; n++) {
				const g = 2 / (n * Math.PI);
				harm(S, n, g * Math.sin(2 * Math.PI * n * d), g * (1 - Math.cos(2 * Math.PI * n * d)));
			}
		}
		out.push(S);
	}
	return out;
}

// ---------- Stretch and Smear on one spectrum ----------
function shape(S) {
	if (stretch === 0 && smear === 0) return S;
	const T = spec(), k = Math.pow(4, stretch);
	// Stretch: harmonic n goes to 1 + (n - 1) k, shared between the two nearest harmonics
	if (stretch === 0) { T.re.set(S.re); T.im.set(S.im); }
	else for (let n = 1; n < 1024; n++) {
		const p = 1 + (n - 1) * k, i = Math.floor(p), f = p - i;
		if (i > 1023) break;
		T.re[i] += S.re[n] * (1 - f); T.im[i] += S.im[n] * (1 - f);
		if (f > 0 && i < 1023) { T.re[i + 1] += S.re[n] * f; T.im[i + 1] += S.im[n] * f; }
	}
	// Smear: the amplitudes leave a tail on both sides; an empty harmonic takes the phase of a sine
	if (smear > 0) {
		const d = 0.97 * Math.sqrt(smear), g = (1 - d) / (1 + d), m = new Float64Array(1024), y = new Float64Array(1024);
		for (let n = 1; n < 1024; n++) m[n] = Math.sqrt(T.re[n] * T.re[n] + T.im[n] * T.im[n]);
		for (let n = 1, a = 0; n < 1024; n++) { a = a * d + m[n]; y[n] = a; }
		for (let n = 1023, a = 0; n > 0; n--) { y[n] = (y[n] + a) * g; a = (a + m[n]) * d; }
		for (let n = 1; n < 1024; n++) {
			if (m[n] > 1e-6) { T.re[n] *= y[n] / m[n]; T.im[n] *= y[n] / m[n]; } else { T.re[n] = 0; T.im[n] = -y[n]; }
		}
	}
	for (let n = 1; n < 1024; n++) { T.re[N - n] = T.re[n]; T.im[N - n] = -T.im[n]; }
	T.re[0] = T.im[0] = T.re[N / 2] = T.im[N / 2] = 0;
	return T;
}

// ---------- writing a bank: 11 levels of every frame ----------
function level(S, L) {
	const K = Math.min(1023, 1024 >> L), re = new Float64Array(N), im = new Float64Array(N);
	for (let n = 1; n <= K; n++) { re[n] = S.re[n]; im[n] = -S.im[n]; re[N - n] = S.re[N - n]; im[N - n] = -S.im[N - n]; }
	fft(re, im);                               // inverse FFT = conj(fft(conj(X))) / N
	for (let i = 0; i < N; i++) re[i] /= N;
	return re;
}
function write(frames) {
	if (!tab) return;
	const nf = frames.length, set = built ? 1 - cur : 0;
	for (let k = 0; k < nf; k++) {
		const S = shape(frames[k]), l0 = level(S, 0);
		let pk = 0;
		for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(l0[i]));
		const g = pk > 1e-9 ? 0.9 / pk : 0;
		for (let L = 0; L < LV; L++) {
			const x = L ? level(S, L) : l0, a = new Array(N);
			for (let i = 0; i < N; i++) a[i] = x[i] * g;
			tab.poke(1, set * SETL + L * FRL + k * N, a);
		}
	}
	cur = set;
	built = true;
	busy = Date.now() + fadeMs + 30;          // until then the other set still sounds
	outlet(0, "nf", nf);
	outlet(0, "sel", set);
	outlet(1, "user", bank === 4 && !userFrames ? 1 : 0);
	outlet(1, "show", set, nf);
}
const later = new Task(() => { if (ready) rebuild(); });
function request(ms) { if (ready) later.schedule(Math.max(ms, busy - Date.now(), 1)); }
function rebuild() {
	if (!ready) return;
	if (bank < 4) { status(""); write(bankFrames(bank)); return; }
	if (userFrames) { write(userFrames); return; }
	if (path) {                                // read by the patch: its buffer~ then bangs "userloaded"
		pending = true;
		status("reading the file...");
		outlet(0, "readuser", path);
		poll.schedule(1500);
		return;
	}
	const S = spec(); harm(S, 1, 0, 1);         // User with no file yet: a sine, and "Drop WAV" on the display
	write([S]);
}

// ---------- messages ----------
function buf(a, b) {
	tab = new Buffer(a); user = new Buffer(b);
	outlet(1, "buf", a);
}
function init() {
	if (!tab) return;
	tab.send("sizeinsamps", TOTAL, 1);
	ready = true;
	outlet(0, "rebind");
	rebuild();
}
function msg_int(v) { bank = v; }
function anything() {
	const a = arrayfromargs(arguments);
	switch (messagename) {
		case "bank": bank = Math.max(0, Math.min(4, Math.round(a[0]))); request(0); break;
		case "stretch": if (a[0] !== stretch) { stretch = a[0]; request(120); } break;
		case "smear": if (a[0] !== smear) { smear = a[0]; request(120); } break;
		case "fade": fadeMs = a[0]; break;
		case "load":
			post("cex_instr_TableOsc: load " + a.join(" ") + "\n");
			path = String(a.join(" "));
			userFrames = null;
			if (!ready) break;                     // the path restored with the set: the stored Bank decides
			if (bank !== 4) { bank = 4; outlet(0, "bank", 4); }   // the tab answers with "bank 4" -> rebuild
			else request(0);
			break;
	}
}
// the file has been read into buffer~ ---touser: 64 frames at most of 2048 samples
function userloaded() {
	pending = false;
	if (!user) { status("error: no buffer"); return; }
	const n = user.framecount();
	post("cex_instr_TableOsc: user file " + n + " samples\n");
	if (!(n > 0)) { status("error: the file is empty or unreadable"); return; }
	const frames = [];
	if (n < 2 * N) {                           // one cycle of any length: resampled to 2048
		const x = user.peek(1, 0, n), f = new Float64Array(N);
		for (let i = 0; i < N; i++) {
			const p = i * n / N, i0 = Math.floor(p), fr = p - i0;
			f[i] = x[i0 % n] * (1 - fr) + x[(i0 + 1) % n] * fr;
		}
		frames.push(fromTime(f));
	} else {                                   // read one frame at a time (a 256-frame table is 524288 samples)
		const cnt = Math.floor(n / N), use = Math.min(cnt, NF);
		for (let k = 0; k < use; k++) frames.push(fromTime(user.peek(1, Math.floor(k * cnt / use) * N, N)));
	}
	userFrames = frames;
	status(frames.length + " frames from " + n + " samples");
	if (bank === 4) write(userFrames);
}
