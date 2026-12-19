// gr_buffer.js - cex_audio_Granular v2
// The Clouds buffer to and from a WAV file (Save, Open, drop), with the copyTo / copyFrom messages of vb.mi.clds~.
// The Clouds buffer is a ring of SIZE samples: other/granular.genexpr counts its write head. Here the ring is
// turned so that a file goes from the oldest sample to the newest; after copyFrom the head is 0, so it plays as it did.
// Position 0 = the newest sample = the end of the file.
// The file is kept with the set ([pattr] gr_file) and read again when the set opens, as long as Freeze stays on.
// copyTo / copyFrom do not exist in Lo-fi, and Spectral does not play from this buffer: there Save and Open are off.
//
// Inlet 0: buf <raw> <file> <out> | init | mode n | lofi n | frz n | peak n | scale n | rndpos v | rndpit v
//          run n | head n | gate n (from the gen~, every 50 ms) | drop <path> | openfile <path> ("open" would open the editor) | save | saveas <path>
//          filesr v | fileloaded | file <path> (from pattr)
// Outlets: 0 to vb.mi.clds~ | 1 to the gen~ | 2 freeze n, legend <text>, active n, route n (to the patch)
//          3 replace <path>, writewave <path>, savedialog (files) | 4 to pattr | 5 to the displays

autowatch = 1;
inlets = 1;
outlets = 6;

const MAXN = 800000, COLS = 104, NONE = "none";
let raw = null, file = null, out = null;
let ready = false, size = 0, setn = 0, busy = false, need = true, fresh = true;
let mode = 0, lofi = 0, frz = 0, scale = 0, rndpos = 0, rndpit = 0;
let run = -1, head = 0, keptHead = -1, gate = 0, gateT = 0, blink = -1;
let path = NONE, fileSr = 0, loading = false;

const valid = () => mode !== 3 && !lofi;
function gen(k, v) { outlet(1, k, v); }
function setHead(h) { gen("sethead", h); gen("setn", ++setn); }
function base(p) { return String(p).split(/[\/\\]/).pop(); }
function legend() { outlet(2, "legend", path === NONE ? "Drop WAV" : base(path)); }
let sayT = new Task(legend);
function say(s) { outlet(2, "legend", s); sayT.cancel(); sayT.schedule(2000); }
function remember(p) { path = p; outlet(4, "set", p); sayT.cancel(); legend(); }

// ---------- one step after the other, with the buffer held frozen ----------
let next = null;
const step = new Task(() => { const f = next; next = null; if (f) f(); });
function after(ms, f) { next = f; step.cancel(); step.schedule(ms); }

// after the start, and whenever Clouds empties its buffer (Spectral, Lo-fi) or the audio restarts
function sync() {
	need = false;
	if (!valid()) { loading = false; return; }
	busy = true;
	gen("hold", 1);                            // the write head stops
	after(80, () => {
		if (!size && !probe()) { busy = false; need = true; gen("hold", 0); return; }
		gen("size", size);
		if (path !== NONE && frz) { readFile(); return; }
		if (path !== NONE) remember(NONE);
		if (!fresh && keptHead >= 0 && frz) setHead(keptHead);   // only the audio restarted: the sound is still there
		else { clearOut(); outlet(0, "copyFrom", out.name_); setHead(0); }
		release();
	});
}
function release() { loading = false; fresh = false; after(80, () => { gen("hold", 0); busy = false; if (need) sync(); }); }
// length of the Clouds buffer: copyTo writes only that many samples
function probe() {
	raw.send("sizeinsamps", MAXN, 2);
	raw.send("fill", 5);
	outlet(0, "copyTo", raw.name_);
	let lo = 0, hi = MAXN;
	if (at(raw, 0) > 2 || at(raw, MAXN - 1) < 2) return false;
	while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at(raw, m) > 2) hi = m; else lo = m; }
	size = hi;
	raw.send("sizeinsamps", size, 2);
	out.send("sizeinsamps", size, 2);
	return true;
}
function at(b, i) { return Number(b.peek(1, i, 1)); }
function clearOut() { out.send("clear"); }
function read(b, ch, n) {
	const x = new Float32Array(n);
	for (let i = 0; i < n; i += 8192) x.set([].concat(b.peek(ch, i, Math.min(8192, n - i))), i);
	return x;
}
function write(ch, x) { for (let i = 0; i < x.length; i += 8192) out.poke(ch, i, Array.from(x.subarray(i, i + 8192))); }

// ---------- file -> Clouds ----------
function load(p) {
	path = p;
	loading = true;
	if (!ready) return;
	if (!valid()) { say(lofi ? "Not in Lo-fi" : "Not in Spectral"); return; }   // read when the mode is right again
	outlet(2, "freeze", 1);
	frz = 1;
	if (!busy && run > 40) sync(); else need = true;
}
function readFile() {
	fileSr = 0;
	outlet(2, "legend", "Reading...");
	after(4000, () => fail("Cannot read"));    // first: the buffer~ may answer at once
	outlet(3, "replace", path);                // answers "filesr" and "fileloaded"
}
function fail(s) { path = NONE; outlet(4, "set", NONE); release(); say(s); }
function fileloaded() {
	if (!next || !fileSr) return;
	step.cancel(); next = null;
	const n = file.framecount(), chans = file.channelcount(), ratio = fileSr / ((size - 56) / 4);
	const len = Math.min(size, Math.floor(n / ratio));
	if (!(len >= 256)) { fail("Too short"); return; }
	const need1 = Math.min(n, Math.ceil(len * ratio) + 4), edge = len < size ? Math.min(96, len >> 2) : 0;
	const shift = (len - size % len) % len;    // a shorter file repeats, and its end is the newest sample
	const res = [];
	for (let c = 1; c <= 2; c++) {
		if (c === 2 && chans < 2) { res.push(res[0]); break; }
		const s = read(file, c, need1), y = new Float32Array(len);
		for (let i = 0; i < len; i++) {
			const p = i * ratio, k = Math.floor(p), f = p - k;
			let v = s[k] || 0;
			if (f > 1e-9) {                      // cubic interpolation when the sample rates differ
				const a = s[k - 1] || 0, b = v, d = s[k + 1] || 0, e = s[k + 2] || 0;
				v = b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)));
			}
			const q = Math.min(i, len - 1 - i);
			if (q < edge) v *= q / edge;
			y[i] = Math.max(-1, Math.min(0.9999, v));
		}
		const x = new Float32Array(size);
		for (let i = 0; i < size; i++) x[i] = y[(i + shift) % len];
		res.push(x);
	}
	write(1, res[0]); write(2, res[1]);
	outlet(0, "copyFrom", out.name_);
	setHead(0);
	file.send("sizeinsamps", 1, 1);
	remember(path);
	showPeaks(res[0], res[1]);
	release();
}
function showPeaks(a, b) {                     // left = the newest sample, like Position
	const pk = [];
	for (let c = 0; c < COLS; c++) {
		let m = 0;
		for (let i = Math.floor(c * size / COLS); i < Math.floor((c + 1) * size / COLS); i++) m = Math.max(m, Math.abs(a[size - 1 - i]), Math.abs(b[size - 1 - i]));
		pk.push(m);
	}
	outlet(5, "peaks", pk);
}

// ---------- Clouds -> file ----------
function save() {
	if (!valid()) { say(lofi ? "Not in Lo-fi" : "Not in Spectral"); return; }
	if (!gate || !frz) { say("Freeze first"); return; }
	if (busy || !size || Date.now() - gateT < 150) { say("Try again"); return; }
	outlet(0, "copyTo", raw.name_);
	for (let c = 1; c <= 2; c++) {
		const r = read(raw, c, size), x = new Float32Array(size), h = Math.round(head) % size;
		x.set(r.subarray(h), 0);
		x.set(r.subarray(0, h), size - h);
		write(c, x);
	}
	outlet(3, "savedialog");
}
function saveas() {
	let p = arrayfromargs(arguments).join(" ");
	if (!/\.wav$/i.test(p)) p += ".wav";
	outlet(3, "writewave", p);
	remember(p);
}

// ---------- Live's scale, as 12 bits ----------
let obs = null;
function sendScale() {
	let m = 4095;
	if (scale) {
		let s = [];
		try { s = [].concat(new LiveAPI("live_set").get("scale_intervals")).filter(x => !isNaN(x)).map(Number); } catch (e) {}
		if (s.length > 1) { m = 1; s.forEach(i => { m |= 1 << (((i % 12) + 12) % 12); }); }
	}
	gen("mask", m);
}
function sendRandom() {
	gen("rndpos", rndpos); gen("rndpit", rndpit);
	outlet(2, "route", rndpos > 0 || rndpit > 0 ? 2 : 1);      // random grains start 10 ms later
	outlet(5, "rnd", rndpos);
}

// ---------- messages ----------
function named(n) { const b = new Buffer(n); b.name_ = n; return b; }
function buf(a, b, c) { raw = named(a); file = named(b); out = named(c); }
function init() {
	ready = true;
	legend(); sendScale(); sendRandom();
	try { obs = new LiveAPI(sendScale, "live_set"); obs.property = "scale_intervals"; } catch (e) {}
}
function anything() {
	const a = arrayfromargs(arguments), v = a[0];
	switch (messagename) {
		case "run":
			if (v < run - 1 && run > 40) { need = true; if (!fresh && frz && gate) keptHead = Math.round(head); }   // the audio restarted
			run = v;
			if (ready && need && !busy && run > 40) sync();
			break;
		case "head": if (!busy && !need) head = v; break;
		case "gate":
			if (v !== gate) { gate = v; gateT = Date.now(); }
			break;
		case "mode": case "lofi": {
			const was = (mode === 3) + 2 * lofi;
			if (messagename === "mode") mode = Math.round(v); else lofi = v ? 1 : 0;
			outlet(2, "active", valid() ? 1 : 0);
			if ((mode === 3) + 2 * lofi !== was) { fresh = true; keptHead = -1; if (!busy && ready && run > 40) sync(); else need = true; }
			break;
		}
		case "frz":
			frz = v ? 1 : 0;
			if (!frz && ready && !loading && path !== NONE) remember(NONE);   // the file will be recorded over
			break;
		case "scale": scale = v ? 1 : 0; sendScale(); break;
		case "rndpos": rndpos = v; sendRandom(); break;
		case "rndpit": rndpit = Math.round(v); sendRandom(); break;
		case "drop": case "openfile": if (ready) load(a.join(" ")); break;   // live.drop also sends its old path when the set opens
		case "filesr": fileSr = v; break;
		case "file": {
			const p = a.join(" ");
			if (p && p !== "0" && p !== path && !loading) { path = p; legend(); if (p !== NONE) need = true; }
			break;
		}
	}
	const w = frz && !gate ? 2 : gate ? 1 : 0;   // 0 recording, 1 frozen, 2 waiting for the attack
	if (w !== blink) { blink = w; outlet(5, "state", w); }
}
function notifydeleted() { step.cancel(); sayT.cancel(); if (obs) obs.property = ""; }
