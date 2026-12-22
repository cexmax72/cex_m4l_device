// wt_alloc.js - cex_instr_Wavetable (shared template cex_instr_TideOsc/other/templates/chordalloc.js)
// Voice allocation for [poly~ wt_voice <total>] with chords or unison: one note plays 1 to 4 voices.
// Arguments: <total> voices of the poly~ | <base> voices never muted (those of v1) | <table> et, ji or uni.
// With "chord 0" it sends exactly the messages of the v1 allocator. Otherwise the voices go in fixed groups
// of <size> consecutive voices, one group per note: free group first, then the oldest one (steal).
// Mono: group 0 only, last-note priority, legato.
//
// Tables:  et  = 14 equal-tempered types (CHORDS); with a scale on, the notes are taken on its degrees
//          ji  = the 21 just-intonation ratio sets of Tides 2 (4 voices)
//          uni = copies of the same note (Detune, Offset)
//
// Inlet 0: note <pitch> <velocity> | voices <notes> | mono 0/1 | panic
//          chord 0/1 | type <index> | size 2..4 | detune <cents> | spread 0..1 | offset 0..1
//          octave <-20..20>: cents added to every octave, up and down from C3 (note 60)
//          scale <0..48> | root <0..11> | coarse <semitones>   (et only: same tables as vb.mi.brds~)
// Outlet 0: for poly~: "target <n>" followed by "play p v", "legato p", "off" or
//           "place <pan -1..1> <gain> <offset -1..1>" (only when it changes); "mute <n> 0/1"

autowatch = 1;
inlets = 1;
outlets = 1;

const ARG = typeof jsarguments === "undefined" ? [] : jsarguments;
const MAXV = Number(ARG[1]) || 8, BASE = Number(ARG[2]) || MAXV, TABLE = ARG[3] || "et";

// semitones, and degrees of the scale when one is on ("o" = one octave, whatever the scale)
const CHORDS = [
	["Unison", [0, 0, 0, 0], [0, 0, 0, 0]],
	["Octaves", [0, 12, -12, 24], [0, "o", "-o", "oo"]],
	["4ths", [0, 5, 10, 15], [0, 3, 6, 9]],
	["5ths", [0, 7, 14, 21], [0, 4, 8, 12]],
	["Major", [0, 4, 7, 12], [0, 2, 4, "o"]],
	["Minor", [0, 3, 7, 12], [0, 2, 4, "o"]],
	["Sus4", [0, 5, 7, 12], [0, 3, 4, "o"]],
	["Maj7", [0, 4, 7, 11], [0, 2, 4, 6]],
	["Min7", [0, 3, 7, 10], [0, 2, 4, 6]],
	["Dom7", [0, 4, 7, 10], [0, 2, 4, 6]],
	["Maj9", [0, 4, 11, 14], [0, 2, 6, 8]],
	["Min9", [0, 3, 10, 14], [0, 2, 6, 8]],
	["6/9", [0, 4, 9, 14], [0, 2, 5, 8]],
	["Min11", [0, 3, 10, 17], [0, 2, 6, 10]]
];
// tides2/poly_slope_generator.cc, audio_ratio_table_ (Copyright 2017 Emilie Gillet, MIT licence)
const RATIOS = [
	[1, 1 / 2, 1 / 4, 1 / 8], [1, 1 / 2, 1 / 3, 1 / 5], [1, 1 / 2, 1 / 3, 1 / 4], [1, 2 / 3, 4 / 9, 8 / 27],
	[1, 2 / 3, 1 / 2, 1 / 3], [1, 3 / 4, 2 / 3, 1 / 2], [1, 64 / 81, 2 / 3, 1 / 2], [1, 64 / 81, 3 / 4, 2 / 3],
	[1, 8 / 9, 64 / 81, 2 / 3], [1, 108 / 109, 78 / 79, 52 / 53], [1, 1, 1, 1], [1, 110 / 109, 80 / 79, 54 / 53],
	[1, 9 / 8, 81 / 64, 3 / 2], [1, 81 / 64, 4 / 3, 3 / 2], [1, 81 / 64, 3 / 2, 2], [1, 4 / 3, 3 / 2, 2],
	[1, 3 / 2, 2, 3], [1, 3 / 2, 9 / 4, 27 / 8], [1, 2, 3, 4], [1, 2, 3, 5], [1, 2, 4, 8]
];
// braids/quantizer_scales.h (Copyright 2015 Emilie Gillet, MIT licence), 128 = one semitone
const SCALES = [
	[],
	[0, 128, 256, 384, 512, 640, 768, 896, 1024, 1152, 1280, 1408],
	[0, 256, 512, 640, 896, 1152, 1408],
	[0, 256, 384, 640, 896, 1152, 1280],
	[0, 128, 384, 640, 896, 1024, 1280],
	[0, 256, 512, 768, 896, 1152, 1408],
	[0, 256, 512, 640, 896, 1152, 1280],
	[0, 256, 384, 640, 896, 1024, 1280],
	[0, 128, 384, 640, 768, 1024, 1280],
	[0, 384, 512, 896, 1152, 1280],
	[0, 384, 640, 768, 896, 1280],
	[0, 256, 512, 896, 1152],
	[0, 384, 640, 896, 1280],
	[0, 128, 384, 512, 640, 896, 1024, 1280],
	[0, 128, 640, 896, 1024],
	[0, 128, 384, 896, 1024],
	[0, 256, 384, 768, 896, 1024, 1408],
	[0, 128, 512, 640, 896, 1024, 1408],
	[0, 128, 512, 640, 896, 1024, 1280],
	[0, 256, 512, 768, 1024, 1280],
	[0, 115, 261, 376, 522, 637, 783, 899, 1014, 1160, 1275, 1421],
	[0, 128, 256, 384, 448, 640, 768, 896, 1024, 1152, 1280, 1344],
	[0, 128, 256, 384, 448, 640, 768, 896, 1024, 1152, 1280, 1408],
	[0, 128, 256, 384, 448, 640, 768, 896, 1024, 1088, 1280, 1408],
	[0, 115, 494, 637, 899, 1014, 1393],
	[0, 143, 637, 899, 1042],
	[0, 143, 494, 755, 1132, 1393],
	[0, 115, 494, 755, 899, 1014, 1393],
	[0, 143, 494, 755, 899, 1042, 1393],
	[0, 261, 494, 637, 899, 1160, 1393],
	[0, 261, 522, 783, 899, 1160, 1421],
	[0, 233, 376, 637, 899, 1132, 1275],
	[0, 261, 404, 637, 899, 1160, 1303],
	[0, 261, 376, 637, 899, 1014, 1275],
	[0, 261, 494, 637, 899, 1132, 1275],
	[0, 261, 494, 637, 899, 1160, 1275, 1421],
	[0, 261, 376, 637, 899, 1132, 1275, 1393],
	[0, 115, 376, 637, 1132, 1275],
	[0, 261, 376, 637, 899, 1393],
	[0, 494, 637, 899, 1014, 1275],
	[0, 261, 755, 899, 1132, 1275],
	[0, 261, 376, 637, 899, 1160, 1275],
	[0, 261, 494, 637, 899, 1014, 1393],
	[0, 261, 522, 637, 1014, 1275],
	[0, 115, 637, 899, 1275],
	[0, 115, 376, 899, 1275],
	[0, 376, 637, 899, 1275],
	[0, 376, 637, 755, 1014],
	[0, 376, 494, 637, 1132, 1275]
];
// position of the copies in the stereo field and in the detuning (sum 0, each side balanced)
const PAN = [[0], [0], [-1, 1], [0, -1, 1], [-1 / 3, 1 / 3, -1, 1]];
const DET = [[0], [0], [-1, 1], [0, -1, 1], [1 / 3, -1 / 3, -1, 1]];

let nVoices = BASE, monoMode = 0, clock = 0;
let chordOn = 0, typeIx = 0, sizeN = TABLE === "uni" ? 2 : 4, detCt = 0, spreadAmt = 0, offsetAmt = 0, scaleIx = 0, rootPc = 0, coarseSt = 0, octCt = 0;
let gList = [];          // gList: { note, on, age } of every group
let held = [];           // held notes in mono mode (last = current)
let placed = [];         // last "place" sent to each voice
let muted = [], silent = [];   // voices beyond BASE: muted in the poly~, and gain already at 0

const clampi = (x, a, b) => Math.max(a, Math.min(b, Math.round(Number(x) || 0)));
function groupSize() { return chordOn ? sizeN : 1; }
function groups() { return Math.max(1, Math.min(nVoices, Math.floor(MAXV / groupSize()))); }
function reset() {
	gList = [];
	for (let i = 0; i < MAXV; i++) gList.push({ note: -1, on: 0, age: 0 });
	held = [];
}
reset();
for (let i = 0; i < MAXV; i++) { placed.push("0 1 0"); muted.push(0); silent.push(0); }

function send(v, msg) {
	outlet(0, "target", v + 1);
	outlet(0, msg);
}

// ---- pitches of one note ------------------------------------------------------------------------
function degreeValue(k) {
	const s = SCALES[scaleIx], o = Math.floor(k / s.length);
	return 60 + rootPc + o * 12 + s[k - o * s.length] / 128;
}
function nearestDegree(p) {
	const s = SCALES[scaleIx], k0 = Math.floor((p - 60 - rootPc) / 12) * s.length;
	let best = k0;
	for (let k = k0 - 1; k <= k0 + s.length; k++)          // a tie goes to the lower note, as in Braids
		if (Math.abs(degreeValue(k) - p) < Math.abs(degreeValue(best) - p) - 1e-9 || (k < best && Math.abs(degreeValue(k) - p) <= Math.abs(degreeValue(best) - p) + 1e-9)) best = k;
	return best;
}
// Octave: the notes move away from C3 in proportion. Not with a scale on (et): the engine puts every pitch back on it.
function tune(x) { return !octCt || (TABLE === "et" && scaleIx > 0) ? x : 60 + (x - 60) * (1 + octCt / 1200); }
function pitches(p) {
	const n = groupSize();
	if (n === 1 && !chordOn) return [tune(p)];
	let out;
	if (TABLE === "ji") out = RATIOS[clampi(typeIx, 0, RATIOS.length - 1)].slice(0, n).map(r => p + 12 * Math.log2(r));
	else if (TABLE === "uni") out = new Array(n).fill(p);
	else {
		const c = CHORDS[clampi(typeIx, 0, CHORDS.length - 1)];
		if (scaleIx > 0 && typeIx > 0) {
			const k = nearestDegree(p + coarseSt), len = SCALES[scaleIx].length;
			const oct = { "o": 1, "-o": -1, "oo": 2 };
			out = c[2].slice(0, n).map(d => degreeValue(k + (typeof d === "string" ? oct[d] * len : d)) - coarseSt);
		} else out = c[1].slice(0, n).map(s => p + s);
	}
	return out.map((x, i) => tune(x) + DET[n][i] * detCt / 100);
}

// ---- pan, level and offset of the voices ----------------------------------------------------------
function place(v) {
	const n = groupSize(), i = chordOn ? v % n : 0;
	const a = chordOn ? [PAN[n][i] * spreadAmt, 1 / Math.sqrt(n), PAN[n][i] * offsetAmt] : [0, 1, 0];
	const s = a.join(" ");
	if (placed[v] === s) return;
	placed[v] = s;
	silent[v] = 0;
	send(v, ["place", ...a]);
}
function placeAll() { for (let v = 0; v < groups() * groupSize(); v++) if (!silent[v]) place(v); }
// only the voices beyond those of v1 are muted, when no group can use them: first the gain goes to 0
// (a release still sounding would come back when the voice wakes up), then the voice stops.
// The gain comes back with the next note of the voice.
const spare = v => v >= groups() * groupSize();
function muteNow() {
	for (let v = BASE; v < MAXV; v++) if (spare(v) && !muted[v]) { muted[v] = 1; outlet(0, "mute", v + 1, 1); }
}
const muteLater = typeof Task === "undefined" ? null : new Task(muteNow, this);
function mutes() {
	for (let v = BASE; v < MAXV; v++) {
		if (spare(v) && !silent[v]) { silent[v] = 1; placed[v] = "0 0 0"; send(v, ["place", 0, 0, 0]); }
		if (!spare(v) && muted[v]) { muted[v] = 0; outlet(0, "mute", v + 1, 0); }
	}
	if (muteLater) muteLater.schedule(60); else muteNow();
}

function playGroup(g, p, vel) {
	const n = groupSize();
	pitches(p).forEach((x, i) => { place(g * n + i); send(g * n + i, ["play", x, vel]); });
}
function legatoGroup(g, p) { const n = groupSize(); pitches(p).forEach((x, i) => send(g * n + i, ["legato", x])); }
function offGroup(g) { const n = groupSize(); for (let i = 0; i < n; i++) send(g * n + i, ["off"]); }

// ---- notes --------------------------------------------------------------------------------------
function noteOn(p, vel) {
	if (monoMode) {
		const legato = held.length > 0;
		held = held.filter(n => n !== p);
		held.push(p);
		gList[0] = { note: p, on: 1, age: ++clock };
		if (legato) legatoGroup(0, p); else playGroup(0, p, vel);
		return;
	}
	const ng = groups();
	let v = gList.findIndex((o, i) => i < ng && o.on && o.note === p);
	if (v < 0) {
		let best = -1;
		for (let i = 0; i < ng; i++) if (!gList[i].on && (best < 0 || gList[i].age < gList[best].age)) best = i;
		if (best < 0) for (let i = 0; i < ng; i++) if (best < 0 || gList[i].age < gList[best].age) best = i;
		v = best;
	}
	gList[v] = { note: p, on: 1, age: ++clock };
	playGroup(v, p, vel);
}
function noteOff(p) {
	if (monoMode) {
		const wasTop = held.length && held[held.length - 1] === p;
		held = held.filter(n => n !== p);
		if (!wasTop) return;
		if (held.length) {
			const q = held[held.length - 1];
			gList[0].note = q;
			legatoGroup(0, q);
		} else {
			gList[0].on = 0;
			offGroup(0);
		}
		return;
	}
	for (let i = 0; i < MAXV; i++) if (gList[i].on && gList[i].note === p) { gList[i].on = 0; offGroup(i); }
}
function allOff() {
	for (let i = 0; i < MAXV; i++) if (gList[i].on) offGroup(i);
	reset();
}
function note(p, vel) { if (vel > 0) noteOn(p, vel); else noteOff(p); }

// a held chord follows its controls: new pitches without a new attack
function refresh() { if (chordOn) retune(); }
function retune() {
	for (let g = 0; g < groups(); g++) if (gList[g].on) legatoGroup(g, gList[g].note);
}
// the grouping changes: the sounding notes stop, then the new groups
function regroup(f) {
	allOff();
	f();
	mutes();
	placeAll();
}
function setVoices(n) {
	nVoices = clampi(n, 1, MAXV);
	for (let i = groups(); i < MAXV; i++) if (gList[i].on) { gList[i].on = 0; offGroup(i); }
	mutes();
	if (chordOn) placeAll();
}
function anything() {
	const x = Number(arguments[0]) || 0;
	switch (messagename) {
	case "voices": setVoices(x); break;
	case "mono": allOff(); monoMode = x ? 1 : 0; break;
	case "panic": allOff(); break;
	case "chord": if ((x ? 1 : 0) !== chordOn) regroup(() => { chordOn = x ? 1 : 0; }); break;
	case "size": { const n = clampi(x, 2, 4); if (n !== sizeN) { if (chordOn) regroup(() => { sizeN = n; }); else sizeN = n; } break; }
	case "type": typeIx = clampi(x, 0, 99); refresh(); break;
	case "detune": detCt = x; refresh(); break;
	case "spread": spreadAmt = Math.max(0, Math.min(1, x)); if (chordOn) placeAll(); break;
	case "offset": offsetAmt = Math.max(0, Math.min(1, x)); if (chordOn) placeAll(); break;
	case "scale": scaleIx = clampi(x, 0, SCALES.length - 1); if (octCt) retune(); else refresh(); break;
	case "octave": { const c = Math.max(-20, Math.min(20, x)); if (c !== octCt) { octCt = c; retune(); } break; }
	case "root": rootPc = clampi(x, 0, 11); refresh(); break;
	case "coarse": coarseSt = x; refresh(); break;
	}
}
function loadbang() { mutes(); }
function notifydeleted() { if (muteLater) muteLater.cancel(); }
