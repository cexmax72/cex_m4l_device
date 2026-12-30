// am_engine.js - cex_instr_amenbreak: patterns, variations (Chop), kits and drag as MIDI (object [v8]).
// All the variations are written in advance into a buffer that gen~ plays (other/sequencer.genexpr),
// so the timing does not depend on the interface and the same bar of the song always sounds the same.
//
// Outlets: 0 values for the controls, shown without output (name value) | 1 voices (sound name value) | 2 sequencer gen~
//          3 files (sound path) | 4 displays and Launchpad | 5 storage for [pattr] | 6 controls to change for real (name value) | 7 cex.dragfile

autowatch = 1;
inlets = 1;
outlets = 8;

const NP = 8, NR = 4, NS = 64, NV = 18, VERSION = 1;
const SOUNDS = ["Kick", "Snare", "Ghost", "Ride", "Crash"], EDITED = 7;
// rows: Crash Ride Snare Kick, 4 bars of 16 steps; x hit, g ghost note
const S16 = "x.x.x.x.x.x.x.x.", O16 = "................", E16 = "x...x...x...x...";
const BREAKS = [
	// Amen, Brother (1969): transcription published in Wikipedia, "Amen break"
	[[O16, O16, O16, "..........x....."], [S16, S16, S16, "x.x.x.x.x...x.x."], ["....x..g.g..x..g", "....x..g.g..x..g", "....x..g.g....x.", ".g..x..g.g....x."], ["x.x.......xx....", "x.x.......xx....", "x.x.......x.....", "..xx......x....."]],
	// the table of the screenshot
	[[O16, O16, O16, O16], [".x.x.x.x.x.x.x.x", ".x.x.x.x.x.x.x.x", ".x.x.x.x.x.x.x.x", ".x.x.x.x.x.x.x.x"], ["..x....x..x.....", "x......x..x.....", ".x.....x..x.....", "x......x..x....."], ["x...x.x..x...x.x", "....x.x..x...x..", "....x.x..x...x.x", "....x.x..x...x.."]],
	// Jungle
	[["x...............", O16, O16, O16], [S16, S16, S16, "x.x.x.x.x.x....."], ["....x..g.g..x..g", ".g..x..g.g..x.g.", "....x..x.g..x..g", ".g..x..g.gx.x.xx"], ["x.x.......xx....", "x.x...x...x.....", "x.x.......xx....", "..x...x...x....."]],
	// Half-time
	[["x...............", O16, O16, O16], [S16, S16, S16, S16], [".......gx......g", ".......gx....g..", ".......gx......g", "...g...gx...g.gx"], ["x.........x.....", "x..x......x.....", "x.........xx....", "x..x......x....."]],
	// Drum & Bass
	[["x...............", O16, O16, O16], [S16, S16, S16, S16], ["....x..g.g..x...", "....x..g.g..x..g", "....x..g.g..x...", "....x..g.g..x.gx"], ["x.........x.....", "x.........x.....", "x.........x.....", "x..x......x....."]],
	// Two-step
	[[O16, O16, O16, O16], [E16, S16, E16, S16], ["....x.......x...", "....x.......x..g", "....x.......x...", "....x..g....x..g"], ["x.........x.....", "x.....x...x.....", "x.........x.....", "x..x......x....."]],
	[[O16, O16, O16, O16], [O16, O16, O16, O16], [O16, O16, O16, O16], [O16, O16, O16, O16]]
];
// how late the drummer is on each sixteenth (part of a step), scaled by Feel. Values chosen by us, not measured
const FEEL = [0, 0.08, 0.02, 0.1, 0, 0.08, 0.02, 0.14, 0.03, 0.1, 0.04, 0.08, 0, 0.09, 0.02, 0.11];
const BANKS = [null,
	["Funk69", "DSC_HWD_kick_one_shot_lud_hard_close", "DSC_RTF_snare_fat", "DSC_RTS_snare_ghost_dry", "SO_VS_ride_shoobie_motown_acoustic", "TS_AB_cymbal_18in_breakbeat_crash"],
	["Jungle94", "cj_kick_one_shot_live_mid_peac", "cj_snare_one_shot_live_heah", "TSP_KOAN_snare_ghost", "cj_cymbal_one_shot_live_eqd", "cj_cymbal_one_shot_live_ahman"],
	["ModernDnB", "TSP_SL_kick_system", "TSP_SL_snare_killa", "TSP_KOAN_snare_ghost_brush_lower", "SS_CABJ_ride_sharp_turismo", "MO_YFBOB_crash_textured_softer"]];
const USER = 4;
const HOME = "D:/Musica Elettronica/Progetti/M4L/cex_m4l_device/cex_instr_amenbreak/samples/";
const SLICES = [2, 4, 8], REPEATS = [1, 2, 4, 8, 0], SPEEDS = [2, 4, 8];

const A = { Chop: 0.35, Ghost: 0.2, Roll: 0.15, Drop: 0, Feel: 1, Swing: 50, Chop_On: 1, Slice: 1, Repeat: 2, Speed: 1, Notes: 0 };
let D = new Uint8Array(NP * NR * NS), brk = [0, 2, 4, 5, 3, 1, 6, 6], snd = [];
let pat = 0, sel = 1, bank = 1, seed = 1, mute = [0, 0, 0, 0], side = 0, clip = null, ready = false, restored = false;
let bd = null, bp = null, bs = null, smp = [], hitN = 0, held = [], tempo = 120, tempDir = "", saveMsg = "";
const files = ["", "", "", "", ""], pending = [0, 0, 0, 0, 0], kit = [0, 0, 0, 0, 0], names = ["", "", "", "", ""];

const PATCHER = this.patcher;
const at = (p, r, s) => (p * NR + r) * NS + s;
function loadBreak(p, b) {
	const src = BREAKS[b];
	for (let r = 0; r < NR; r++) for (let s = 0; s < NS; s++) { const c = src[r][s >> 4][s & 15]; D[at(p, r, s)] = c === "x" ? 2 : c === "g" ? 1 : 0; }
	brk[p] = b;
}
function blank() { [0, 2, 4, 5, 3, 1, 6, 6].forEach((b, p) => loadBreak(p, b)); snd = SOUNDS.map(() => [0, 100, 0]); seed = 1; }
blank();

// ---------- variations ----------
function rnd(kind, v, i, r) {                          // always the same number for the same arguments
	let h = Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(kind + 1, 0x85ebca6b) ^ Math.imul(v + 1, 0xc2b2ae35) ^ Math.imul(i + 1, 0x27d4eb2f) ^ Math.imul((r || 0) + 1, 0x165667b1);
	h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39);
	return ((h ^ h >>> 15) >>> 0) / 4294967296;
}
function velocity(r, g, s) {
	if (g) return r === 2 ? -0.8 : 0.5;
	return r === 1 ? (s % 4 === 0 ? 0.85 : 0.72) : r === 0 ? 0.9 : s % 4 === 0 ? 1 : 0.94;
}
// one variation: for every step the source step and, for the four rows, [velocity, hits, delay]
function variation(v) {
	const on = A.Chop_On && v < 17, fill = v === 16;
	const chop = fill ? Math.max(0.9, A.Chop) : on ? A.Chop : 0, ghost = on ? A.Ghost : 0, roll = fill ? Math.max(0.5, A.Roll) : on ? A.Roll : 0, drop = on ? A.Drop : 0;
	const L = fill ? 2 : SLICES[A.Slice], out = [];
	for (let s = 0; s < NS; s++) {
		const j = Math.floor(s / L), move = rnd(1, v, j) < chop * (s < L && !fill ? 0.5 : 1);
		const src = (move ? Math.floor(rnd(2, v, j) * NS / L) : j) * L + s % L;
		const late = Math.min(0.9, FEEL[src & 15] * A.Feel + (s & 1 ? A.Swing / 50 - 1 : 0));
		const rows = [];
		for (let r = 0; r < NR; r++) {
			let c = D[at(pat, r, src)];
			if (r === 2 && !c && rnd(3, v, s) < ghost * (s & 1 ? 0.6 : 0.12)) c = 1;
			if (c && rnd(4, v, s, r) < drop) c = 0;
			if (!c || mute[r]) { rows.push([0, 1, late]); continue; }
			const n = r > 0 && rnd(5, v, s, r) < roll * (r === 1 ? 0.12 : 0.6) ? 2 + Math.floor(rnd(6, v, s, r) * 3) : 1;
			rows.push([velocity(r, c === 1, src), n, late]);
		}
		out.push({ src: src, rows: rows });
	}
	return out;
}
function write() {
	if (!ready) return;
	const x = [];
	for (let v = 0; v < NV; v++) variation(v).forEach(q => q.rows.forEach(w => x.push(w[0], w[1], w[2], q.src)));
	bd.poke(1, side * NV * NS * NR * 4, x);
}
const writer = new Task(write);
function later() { if (ready) { writer.cancel(); writer.schedule(15); } }
function show() {                                     // the pattern as written, for the grid and the Launchpad
	if (!bp) return;
	bp.poke(1, 0, Array.from(D.subarray(at(pat, 0, 0), at(pat, 0, 0) + NR * NS)));
	outlet(4, "dirty");
	outlet(0, "Break", brk[pat]);
}
function changed() { later(); show(); store(); }

// ---------- saving with the Live set ----------
function pack() {
	const a = [VERSION, seed].concat(brk);
	snd.forEach(s => a.push(...s));
	for (let i = 0; i < D.length; i += 8) { let n = 0; for (let k = 0; k < 8; k++) n |= D[i + k] << 2 * k; a.push(n); }
	return a;
}
const saver = new Task(() => outlet(5, ["set"].concat(pack())));
function store() { if (ready) { saver.cancel(); saver.schedule(150); } }
function restore() {
	const a = arrayfromargs(arguments), n = 2 + NP + 15;
	if (a[0] !== VERSION || a.length !== n + D.length / 8) return;
	seed = a[1]; brk = a.slice(2, 2 + NP);
	for (let i = 0; i < 5; i++) snd[i] = a.slice(2 + NP + i * 3, 5 + NP + i * 3);
	for (let i = 0; i < D.length; i++) D[i] = a[n + (i >> 3)] >> 2 * (i & 7) & 3;
	restored = true;
	if (ready) { write(); show(); sendSounds(); showSound(); }
}

// ---------- start ----------
function bufs() {
	const a = arrayfromargs(arguments);
	bd = new Buffer(a[0]); bp = new Buffer(a[1]); bs = new Buffer(a[2]);
	smp = a.slice(3).map(n => new Buffer(n));
}
function init() {
	if (!bd) return;
	bd.send("sizeinsamps", 2 * NV * NS * NR * 4, 1); bp.send("sizeinsamps", NR * NS, 1); bs.send("sizeinsamps", 16, 1);
	ready = true;
	outlet(4, "rebind");
	write(); show();
	outlet(2, "bank", side); outlet(2, "nsl", 0);
	outlet(2, "sl", SLICES[A.Slice]); outlet(2, "rp", REPEATS[A.Repeat]); outlet(2, "spb", SPEEDS[A.Speed]);
	outlet(6, "Fill", 0); outlet(6, "Stutter", 0);     // never left on by a saved set
	loadBank(); sendSounds(); showSound();
	watchLoop();
}
let obs = [];
function watchLoop() {                                 // the sequencer must know where Live jumps back
	const n = { loop: "lon", loop_start: "ls", loop_length: "ll" };
	obs = Object.keys(n).map(k => {
		const o = new LiveAPI(function (a) { const v = [].concat(a); if (v[0] === k && !isNaN(v[1])) outlet(2, n[k], Number(v[1])); }, "live_set");
		if (o && o.id != 0) o.property = k;
		return o;
	});
}

// ---------- kits ----------
function folder() {                                   // the Splice samples stay on this computer: beside the device or in HOME
	const p = String(PATCHER ? PATCHER.filepath || "" : "").replace(/\\/g, "/"), d = p.slice(0, p.lastIndexOf("/") + 1);
	return d ? [d + "samples/", d + "../cex_instr_amenbreak/samples/", HOME] : [HOME];
}
function exists(path) { const f = new File(path, "read"), ok = f.isopen; f.close(); return ok; }
function loadBank() {
	if (!ready) return;
	const b = BANKS[bank], dirs = b ? folder() : [];
	const dir = b ? dirs.find(d => exists(d + b[0] + "/" + b[1] + ".wav")) : null;
	for (let t = 0; t < 5; t++) {
		if (bank === USER) { if (files[t]) read(t, files[t]); else builtin(t); }
		else if (dir) read(t, dir + b[0] + "/" + b[t + 1] + ".wav");
		else builtin(t);
	}
	if (b && !dir) post("cex_instr_amenbreak: samples of this kit not found, internal sounds used\n");
	showNames();
}
const short = f => f.slice(f.lastIndexOf("/") + 1).replace(/\.[a-z0-9]+$/i, "").replace(/^(DSC_HWD|DSC_RTF|DSC_RTS|SO_VS|TS_AB|cj|TSP_KOAN|TSP_SL|SS_CABJ|MO_YFBOB)_/, "").replace(/_?one_shot|cymbal_(?=18in)/, "").replace(/_/g, " ").trim();
function showNames() { outlet(4, ["names"].concat(names)); }
function read(t, f) {
	pending[t] = f; kit[t] = 0; names[t] = short(f.replace(/\\/g, "/"));
	smp[t].send("sizeinsamps", 1, 1);                   // so a file that cannot be read is recognised
	outlet(3, t, f);
	poll.schedule(3000);
}
const poll = new Task(() => {
	for (let t = 0; t < 5; t++) if (pending[t]) {
		loaded(t);
		if (pending[t]) { post("cex_instr_amenbreak: cannot read " + pending[t] + ", internal sound used\n"); builtin(t); showNames(); }
	}
});
function loaded(t) {
	if (!smp[t]) return;
	const n = smp[t].framecount(), ms = smp[t].length();
	if (!(n > 1 && ms > 0) || n === kit[t]) return;
	pending[t] = 0;
	outlet(1, t, "fsr", n / ms * 1000);
}
// a file dropped on a sound goes into the User kit. An empty live.drop sends "none" when the device loads
function load(t) {
	let f = arrayfromargs(arguments).slice(1).join(" ");
	if (f === "none") f = "";
	const same = files[t] === f;
	files[t] = f;
	if (!ready || !f || same) return;
	if (bank !== USER) outlet(6, "Kit", USER); else { read(t, f); showNames(); }
}
function builtin(t) {                                 // internal kit, computed here at 48 kHz
	if (!smp[t]) return;
	pending[t] = 0; names[t] = "internal";
	const R = 48000, TP = 2 * Math.PI, n = Math.floor(R * [0.4, 0.35, 0.16, 1.1, 2.2][t]), x = new Array(n);
	const M = [2768, 4145, 4982, 6102, 7331, 10814];
	let ph = 0, l1 = 0, l2 = 0, pk = 0;
	for (let i = 0; i < n; i++) {
		const s = i / R, w = Math.random() * 2 - 1;
		l1 += (w - l1) * 0.35;
		const hi = w - l1;
		let y;
		if (t === 0) { ph += (58 + 120 * Math.exp(-s * 45)) / R; y = Math.sin(TP * ph) * Math.exp(-s * 13) + hi * 0.2 * Math.exp(-s * 300); }
		else if (t < 3) { ph += (205 + 70 * Math.exp(-s * 70)) / R; y = Math.sin(TP * ph) * 0.5 * Math.exp(-s * (t === 1 ? 26 : 45)) + (hi * 0.6 + l1 * 0.3) * Math.exp(-s * (t === 1 ? 15 : 38)); }
		else {
			let m = 0; for (let k = 0; k < 6; k++) m += Math.sin(TP * M[k] * (t === 3 ? 1 : 0.83) * s);
			const v = m / 6 * (t === 3 ? 0.7 : 0.35) + hi * (t === 3 ? 0.35 : 0.8);
			l2 += (v - l2) * 0.5; y = (v - l2) * (Math.exp(-s * (t === 3 ? 5 : 2.4)) + (t === 3 ? 0.8 * Math.exp(-s * 60) : 0));
		}
		x[i] = y * Math.min(1, (n - i) / 400);
		pk = Math.max(pk, Math.abs(x[i]));
	}
	for (let i = 0; i < n; i++) x[i] *= 0.88 / pk;
	kit[t] = n;
	smp[t].send("sizeinsamps", n, 1);
	smp[t].poke(1, 0, x);
	outlet(1, t, "fsr", R);
}
function sendSounds() { for (let t = 0; t < 5; t++) sound(t); }
function sound(t) { outlet(1, t, "tune", snd[t][0]); outlet(1, t, "decay", snd[t][1] / 100); outlet(1, t, "lev", snd[t][2] <= -69.9 ? -200 : snd[t][2]); }
function showSound() { ["Tune", "Decay", "Level"].forEach((n, i) => outlet(0, n, snd[sel][i])); outlet(4, "sel", sel); }

// ---------- controls ----------
function set(name, v) {
	switch (name) {
		case "Kit": if (v === bank && ready) return; bank = v; loadBank(); return;
		case "Sound": sel = v; if (ready) showSound(); return;
		case "Tune": case "Decay": case "Level": {
			if (!ready) return;
			const i = ["Tune", "Decay", "Level"].indexOf(name);
			if (snd[sel][i] === v) return;
			snd[sel][i] = v; sound(sel); store(); return;
		}
		case "Break": if (!ready || v === brk[pat] || v === EDITED) { if (ready) outlet(0, "Break", brk[pat]); return; } loadBreak(pat, v); changed(); return;
		case "Pattern": pattern(v); return;
		case "Notes": A.Notes = v; held = []; if (ready) outlet(2, "nsl", 0); return;
	}
	if (name.indexOf("Mute_") === 0) mute[["Crash", "Ride", "Snare", "Kick"].indexOf(name.slice(5))] = v;
	else if (A[name] !== undefined) A[name] = v;
	else return;
	if (!ready) return;
	if (name === "Slice") outlet(2, "sl", SLICES[v]);
	if (name === "Repeat") { outlet(2, "rp", REPEATS[v]); return; }
	if (name === "Speed") { outlet(2, "spb", SPEEDS[v]); return; }
	later();
}
// the new pattern is written on the side that is not playing; gen~ changes side at the next bar
function pattern(v) {
	const now = pat;
	pat = v;
	if (!ready || v === now) return;
	writer.cancel();
	side = bs.peek(1, 3, 1) > 0.5 ? 0 : 1;
	write(); outlet(2, "bank", side); show();
}
function put(r, s, v) {                               // v missing: off -> hit -> ghost -> off
	const i = at(pat, r, s);
	D[i] = v === undefined ? [2, 0, 1][D[i]] : v;
	brk[pat] = EDITED; changed();
}
function clear() { loadBreak(pat, 6); changed(); }
function copy() { clip = [D.slice(at(pat, 0, 0), at(pat + 1, 0, 0)), brk[pat]]; }
function paste() { if (!clip) return; D.set(clip[0], at(pat, 0, 0)); brk[pat] = clip[1]; changed(); }
function renew() { seed = 1 + Math.floor(Math.random() * 1000000); later(); store(); }
// the four bars you hear now, with their variations
function heard() {
	const st = bs ? [].concat(bs.peek(1, 0, 6)) : [0, 0, 0, 0, 0, 0], rp = REPEATS[A.Repeat], b0 = st[1] > 0.5 ? Math.floor(st[5] / 4) * 4 : 0, out = [];
	for (let b = 0; b < 4; b++) out.push(...variation(rp ? ((Math.floor((b0 + b) / rp) % 16) + 16) % 16 : 0).slice(b * 16, b * 16 + 16));
	return out;
}
function save() {                                     // what you hear now goes into the first empty pattern
	let p = 0;
	while (p < NP && D.subarray(at(p, 0, 0), at(p + 1, 0, 0)).some(v => v)) p++;
	if (p === NP) { post("cex_instr_amenbreak: no empty pattern, Clear one first\n"); return; }
	heard().forEach((q, s) => q.rows.forEach((w, r) => { D[at(p, r, s)] = !w[0] ? 0 : w[0] < 0 || w[0] === 0.5 ? 1 : 2; }));
	brk[p] = EDITED; store();
	outlet(6, "Pattern", p);
}

// ---------- notes: C1-E1 play the sounds, or C1-D#2 the 16 beats of the break ----------
function note(p, v) {
	const i = p - 36;
	if (A.Notes) { if (i >= 0 && i < 16) slice(i, v); return; }
	if (i >= 0 && i < 5 && v) hit(i, v / 127);
}
function hit(t, v) { hitN = hitN % 1000 + 1; outlet(1, t, "hit", hitN * 2 + Math.max(0.05, Math.min(0.999, v))); }
function slice(i, v) {
	held = held.filter(x => x !== i);
	if (v) held.push(i);
	if (ready) outlet(2, "nsl", held.length ? held[held.length - 1] + 1 : 0);
}

// ---------- drag: a MIDI file that [cex.dragfile] gives to the mouse (as in cex_midi_Permute) ----------
function settempo(v) { tempo = v || 120; outlet(2, "bpm", tempo); }
function tempfolder() { tempDir = arrayfromargs(arguments).join(" "); }
function drag() {
	if (!tempDir) { outlet(4, "drop", 0); return; }     // not on Windows
	const title = "Amen Break " + "ABCDEFGH"[pat], path = tempDir + title + ".mid", c = clipNotes();
	if (writeFile(path, smf(title, c.notes, c.end))) outlet(7, "drag", path); else outlet(4, "drop", 0);
}
function clipNotes() {
	const tk = 480 / SPEEDS[A.Speed], l = [];
	heard().forEach((q, s) => q.rows.forEach((w, r) => {
		if (!w[0]) return;
		const key = 36 + (r === 3 ? 0 : r === 2 ? (w[0] < 0 ? 2 : 1) : r === 1 ? 3 : 4), len = (1 - w[2]) / w[1];
		for (let h = 0; h < w[1]; h++) { const t = Math.round((s + w[2] + h * len) * tk); l.push([t, t + Math.max(5, Math.round(len * tk * 0.8)), key, Math.max(1, Math.min(127, Math.round(Math.abs(w[0]) * (1 - 0.12 * h) * 127)))]); }
	}));
	return { notes: l, end: NS * tk };
}
function text(s) { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 127); return b; }
function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
function vlq(n) { const b = [n & 127]; while ((n >>= 7) > 0) b.unshift((n & 127) | 128); return b; }
function smf(title, list, end) {                      // Standard MIDI File, format 0, 480 ticks
	const us = Math.round(60000000 / tempo), ev = [];
	list.forEach(q => { ev.push([q[0], 1, 0x90, q[2], q[3]]); ev.push([q[1], 0, 0x80, q[2], 0]); });
	ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	let t = [0, 0xff, 3, title.length].concat(text(title), [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255, 0, 0xff, 0x58, 4, 4, 2, 24, 8]), now = 0;
	ev.forEach(q => { vlq(q[0] - now).forEach(b => t.push(b)); t.push(q[2], q[3], q[4]); now = q[0]; });
	t = t.concat(vlq(end - now), [0x80, 0, 0, 0, 0xff, 0x2f, 0]);    // the last note-off belongs to no note: Live cuts the clip at the last event
	return text("MThd").concat(u32(6), [0, 0, 0, 1, 1, 224], text("MTrk"), u32(t.length), t);
}
function writeFile(path, bytes) {
	const f = new File(path, "write", "Midi");
	if (!f.isopen) return 0;
	f.eof = 0; f.position = 0;
	for (let i = 0; i < bytes.length; i += 4096) f.writebytes(bytes.slice(i, i + 4096));
	f.close();
	return 1;
}
