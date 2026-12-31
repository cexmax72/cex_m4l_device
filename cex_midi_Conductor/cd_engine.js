// cd_engine.js - cex_midi_Conductor: composes five parts (object [v8])
// Parts: 0 Melody, 1 Bass, 2 Chords, 3 Ghost, 4 Perc. Our own rules; the idea of an ambient "conductor" (chord
// progressions on Japanese scales, changing keys, silences, drifting percussion) comes from AMBIENTWS, whose code
// was neither read nor used.
//
// Timing: the patch polls this script about every 20 ms with the position of the transport (Sync) or of the clock
// of Max (free). Every step that starts within LOOK seconds is composed now and sent with its delay in ms: [pipe]
// plays it, so the notes do not depend on when the (low priority) script runs.
//
// Inlet 0: <Key> <value> (controls) | ticks, tempo, state, sig <num den> (transport) | cpu <ms> | poll
//          do next | do newkey | do breathe | do chord <0-3> | do key <0-11> (Key Path: go to that root)
//          do export | do drag <0-4 part, 5 all> | tempfolder <path> | folder <path> (chosen) | Bars, Take (export)
// Outlets: 0 events: <part> <pitch> <velocity> <duration ms> <delay ms>   (pitch -1 = release the part)
//          1 UI: names, chord <cur> <progress>, notes, timer, title, breath, flow (title of the Flow panel), ev <part pitch vel dur delay>, state,
//            keys <root> <next root | -1> <in the bridge 0/1> <12 x reachable 0/1>, way <text of the next change>
//          2 halt (forget the delayed events, release everything)
//          3 mod <evolve -1..1> <breath 0/1> <chord 0..1> <side -1..1>: modulation sources for cex_midi_Part
//          4 export: ask (choose a folder), path <folder>, text1, text2, take <n>, on <5 x 0/1>, drag <files>

autowatch = 1;
inlets = 1;
outlets = 5;

const LOOK = 0.15;
const NOISE = 1, SIDE = 2, BOTH = 3;                                     // Cadence
const PARTS = ["Melody", "Bass", "Chords", "Ghost", "Perc"];
const NOTE = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const SCALE_NAMES = ["Hirajoshi", "Miyako", "Ryukyu", "Maj7", "Live", "Iwato", "In Sen", "Yo", "Pelog", "Dorian", "Phrygian", "Lydian",
	"Mixolydian", "Aeolian", "Harm Minor", "Whole Tone"];
// Auto Key moves inside the group of the chosen scale
const GROUPS = [[0, 1, 2, 3], [5, 6, 7, 8], [9, 10, 11, 12, 13, 14, 15]];
const LIVE = 4;
// four chords for every scale: r = root, b = always played, x = added by Color (semitones above the key note)
const SCALES = [
	{ iv: [0, 2, 3, 7, 8], ch: [{ r: 0, b: [0, 3, 7], x: [12, 14] }, { r: 8, b: [8, 12, 15], x: [19, 24] },
		{ r: 7, b: [7, 12, 14], x: [19, 24] }, { r: 0, b: [3, 7, 12], x: [14, 20] }] },
	{ iv: [0, 1, 5, 7, 8], ch: [{ r: 0, b: [0, 5, 7], x: [12, 13] }, { r: 5, b: [5, 8, 12], x: [17, 19] },
		{ r: 1, b: [1, 5, 8], x: [12, 19] }, { r: 5, b: [8, 12, 17], x: [19, 24] }] },
	{ iv: [0, 4, 5, 7, 11], ch: [{ r: 0, b: [0, 4, 7], x: [11, 16] }, { r: 5, b: [5, 7, 12], x: [17, 16] },
		{ r: 4, b: [4, 7, 11], x: [16, 12] }, { r: 7, b: [7, 11, 17], x: [19, 24] }] },
	{ iv: [0, 2, 4, 5, 7, 9, 11], ch: [{ r: 0, b: [0, 4, 7, 11], x: [12, 14] }, { r: 9, b: [9, 12, 16], x: [19, 23] },
		{ r: 5, b: [5, 9, 12, 16], x: [17, 19] }, { r: 7, b: [7, 11, 14], x: [19, 21] }] },
	null,                                                                       // Live: from the set
	{ iv: [0, 1, 5, 6, 10], ch: [{ r: 0, b: [0, 5, 10], x: [13, 18] }, { r: 6, b: [6, 10, 13], x: [17, 24] },
		{ r: 10, b: [10, 13, 17], x: [24, 18] }, { r: 5, b: [5, 10, 12], x: [18, 25] }] },
	{ iv: [0, 1, 5, 7, 10], ch: [{ r: 0, b: [0, 5, 7], x: [10, 13] }, { r: 1, b: [1, 5, 10], x: [12, 19] },
		{ r: 10, b: [10, 13, 17], x: [24, 19] }, { r: 5, b: [5, 10, 12], x: [19, 25] }] },
	{ iv: [0, 2, 5, 7, 9], ch: [{ r: 0, b: [0, 5, 7], x: [14, 21] }, { r: 5, b: [5, 9, 12], x: [14, 19] },
		{ r: 2, b: [2, 5, 9], x: [12, 19] }, { r: 7, b: [7, 12, 14], x: [17, 21] }] },
	{ iv: [0, 1, 3, 7, 8], ch: [{ r: 0, b: [0, 3, 7], x: [13, 20] }, { r: 8, b: [8, 12, 15], x: [19, 25] },
		{ r: 1, b: [1, 8, 12], x: [15, 19] }, { r: 3, b: [3, 7, 12], x: [13, 20] }] },
	// modes: thirds stacked on four degrees (deg)
	{ iv: [0, 2, 3, 5, 7, 9, 10], deg: [0, 3, 6, 4] }, { iv: [0, 1, 3, 5, 7, 8, 10], deg: [0, 1, 6, 5] },
	{ iv: [0, 2, 4, 6, 7, 9, 11], deg: [0, 1, 4, 2] }, { iv: [0, 2, 4, 5, 7, 9, 10], deg: [0, 6, 3, 4] },
	{ iv: [0, 2, 3, 5, 7, 8, 10], deg: [0, 5, 2, 6] }, { iv: [0, 2, 3, 5, 7, 8, 11], deg: [0, 5, 3, 4] },
	{ iv: [0, 2, 4, 6, 8, 10], deg: [0, 1, 3, 4] }
];
const CLASSIC = 0, PEDAL = 1, FALLING = 2, RISING = 3, WANDER = 4;                                        // Progression
const COLOR = 0, TRIAD = 1, SEVENTH = 2, SUS = 3, QUARTAL = 4, FIFTHS = 5, CLUSTER = 6, DRONE = 7;       // Chord type
const TYPE_TAG = ["+", "+", "7", "sus", " 4ths", "5", " clus", " drone"];
// names of the chords, from the semitones above the root
const NAMES = { "0,7": "5", "0,7,11": "maj7", "0,7,10": "7", "0,3,11": "m(maj7)", "0,3,10": "m7", "0,4,11": "maj7", "0,4,8,10": "7♯5", "0,2,4,8,10": "9♯5", "0,4,7,11": "maj7",
	"0,2,3,5,7,10": "m11", "0,2,6": "sus2♭5", "0,5,6": "sus4♭5", "0,6": "(♭5)", "0,1,5,10": "7sus4♭9", "0,3,7,8": "m♭6", "0,4,8,11": "maj7♯5", "0,4,9": "6", "0,4,7,9": "6", "0,3,6,9": "dim7", "0,3,7,9": "m6", "0,3,7": "m", "0,4,7": "", "0,2,3,7": "m add9", "0,2,4,7": " add9", "0,2,4,7,11": "maj9",
	"0,3,7,10": "m7", "0,2,3,7,10": "m9", "0,4,7,10": "7", "0,2,4,7,9,10": "13", "0,2,4,7,10": "9", "0,4,10": "7", "0,5,7": "sus4", "0,2,7": "sus2",
	"0,1,5,7": "sus4♭9", "0,2,7,11": "maj7sus2", "0,3,7,8": "m♭6", "0,2,3,7,8": "m9♭6", "0,3,6": "dim", "0,3,6,10": "m7♭5", "0,4,8": "aug",
	"0,4,6,7,11": "maj7♯11", "0,1,3,7,10": "m7♭9", "0,1,3,6,10": "m7♭5♭9", "0,3,7,11": "m(maj7)", "0,5,10": "7sus4", "0,4,9": "6", "0,4,7,9": "6", "0,2,4,7,9": "6/9", "0,2,4,9": "6/9", "0,3,8": "m♭6", "0,3,5,7,10": "m11", "0,2,5,7,10": "9sus4", "0,2,5,7": "sus2/4", "0,5,7,10": "7sus4" };
const CHORD_BARS = [0.5, 1, 2, 4, 8, 16];
const STEPS = [1, 0.5, 0.25];
const DRUMS = [36, 38, 42, 46];          // kick, snare, closed and open hat of a Drum Rack

const S = {
	Scale: 0, Root: 0, Chord_Time: 3, Color: 0.5, Auto_Key: 1,
	Melody: 1, Bass: 1, Chords: 1, Ghost: 1, Perc: 1,
	Melody_Density: 0.5, Bass_Density: 0.35, Chords_Density: 0.6, Ghost_Density: 0.25, Perc_Density: 0.4,
	Melody_Velocity: 90, Bass_Velocity: 95, Chords_Velocity: 65, Ghost_Velocity: 40, Perc_Velocity: 80,
	Melody_Oct: 1, Bass_Oct: -2, Chords_Oct: 0, Ghost_Oct: 2, Perc_Oct: 0,
	Density: 0.7, Evolve: 0.3, Breath: 0.4, Drift: 0.2, Length: 1, Human: 12, Melody_Mode: 0,
	Run: 1, Sync: 1, Step: 1, Tempo: 90, Progression: 0, Chord_Type: 0, Key_Path: 0, Bridge: 1, Cadence: 0
};
const X = { Bars: 2, Take: 1 }, BARS = [4, 8, 16, 32, 64, 128];      // export
let folder = "", sink = null;                                          // sink: where the events go while exporting

// ---------- state ----------
let ticks = 0, tempo = 120, tstate = 0, sigNum = 4, sigDen = 4, cpu = 0, lastCpu = -1, freeBeat = 0;
let was = 0, nx = 0, lastBeat = -1, polls = 0;
let key = 0, scl = 0, keyDirty = 0;                 // the key now (Auto Key moves it, not the menus)
let rootIn = 30, scaleIn = 100;                     // seconds to the next change
let block = null, offset = 0, cur = 0, chosen = 0, chord = null, names = "", again = 1;
let breathIn = 40, breathLeft = 0;
let melFree = 0, melPitch = 0, arpI = 0, arpDir = 1, bassFree = 0, prevVoicing = null;
let perc = [], liveRoot = 0, liveIv = [0, 2, 4, 5, 7, 9, 11], liveName = "Major", hasLive = 0, obs = [];
let walk = {}, wander = [0, 2, 4, 3], motif = null, phrase = null, canon = [], waveI = -1;
let rnd = Math.random;
let side = -1, closed = 0;                                             // Cadence: where Side is, the phrase has just been closed
let plan = null, bridge = null, due = null, go = 0, prevKey = -1;   // Key Path: the next change, the one that plays, its place, asked by hand, the root before

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function mod(a, n) { return ((a % n) + n) % n; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function clock(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }

// ---------- messages ----------
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	if (m === "poll") { poll(); return; }
	if (m === "ticks") { ticks = a[0]; return; }
	if (m === "tempo") { tempo = a[0] || 120; return; }
	if (m === "state") { tstate = a[0] ? 1 : 0; return; }
	if (m === "sig") { sigNum = a[0] || 4; sigDen = a[1] || 4; return; }
	if (m === "cpu") { cpu = a[0]; return; }
	if (m === "do") { if (a[0] === "export") exportMidi(); else if (a[0] === "drag") dragMidi(a[1]); else act(a[0], a[1]); return; }
	if (m === "folder" || m === "savedfolder") {              // chosen in the dialog | stored with the set
		const f = a.join(" ");
		if (f && f !== "0") { folder = f.replace(/\\/g, "/").replace(/\/?$/, "/"); outlet(4, "text1", "To: " + folder.split("/").slice(-2)[0]); }
		if (m === "folder") { outlet(4, "path", folder); if (asked) { asked = 0; exportMidi(); } }
		return;
	}
	if (m === "tempfolder") { tempDir = a.join(" "); return; }
	if (m === "nofolder") { asked = 0; return; }
	if (m in X) { X[m] = a[0]; return; }
	if (!(m in S)) return;
	const old = S[m];
	S[m] = a[0];
	partsOn();
	if (old === a[0]) return;
	if (m === "Root" || m === "Scale") { key = S.Root; scl = S.Scale; prevKey = -1; resetKeyTimers(); again = 1; replan(); refresh(); }
	else if (m === "Key_Path") { if (bridge) again = 1; replan(); refresh(); }
	else if (m === "Color" || m === "Progression") refresh();
	else if (m === "Chord_Type") { again = 1; refresh(); }
	else if (m === "Melody_Mode") { motif = phrase = null; canon = []; waveI = -1; melFree = 0; }
	else if (m === "Auto_Key") { if (S.Auto_Key) resetKeyTimers(); else if (key !== S.Root || scl !== S.Scale) keyDirty = 1; info(); }
	else if (m === "Chord_Time") { block = null; }
	else if (m === "Step") nx = Math.floor(lastBeat / stepBeats() + 1e-6) + 1;
	else if (m === "Breath") { breathIn = nextBreath(); info(); }
	else if (m === "Sync") { if (was) halt(); was = 0; info(); }
	else if (PARTS.indexOf(m) >= 0 && !S[m]) outlet(0, PARTS.indexOf(m), -1, 0, 0, 0);
}
function act(what, v) {
	if (what === "key") { goTo(mod(Math.round(v), 12)); refresh(); return; }
	if (bridge && what !== "breathe") { bridge.skip = 1; return; }          // in the bridge, any of the others: arrive now
	if (what === "newkey" && pathOn()) { if (was) go = 2; else arrive(2); refresh(); return; }
	if (what === "next") { offset++; again = 1; }
	else if (what === "chord") { offset += mod(Math.round(v) - cur, 4); again = 1; }
	else if (what === "newkey") { newRoot(); newScale(); again = 1; refresh(); }
	else if (what === "breathe") {
		if (breathLeft > 0) { breathLeft = 0; breathIn = nextBreath(); again = 1; }   // a second press ends the silence
		else { breathLeft = 5 + 3 * rnd(); outlet(2, "halt"); }
	}
	if (!was && (what === "next" || what === "chord")) { cur = what === "next" ? mod(cur + 1, 4) : mod(Math.round(v), 4); chosen = 1; }
	refresh();
}

// ---------- key and chords ----------
function resetKeyTimers() { rootIn = 20 + 20 * rnd(); scaleIn = 80 + 40 * rnd(); }
function autoKey() { return S.Auto_Key && scl !== LIVE; }
function newRoot() { if (scl !== LIVE) key = mod(key + pick([5, 7, 5, 7, 3, 9, 2, 10, 4, 8]), 12); rootIn = 20 + 20 * rnd(); }
function newScale() { if (scl !== LIVE) { const g = GROUPS.filter(x => x.indexOf(scl) >= 0)[0]; scl = pick(g.filter(x => x !== scl)); } scaleIn = 80 + 40 * rnd(); newPerc(); }
function setScale(v) { scl = v; scaleIn = 80 + 40 * rnd(); newPerc(); }

// ---------- Key Path: a change of key prepared by a bridge ----------
// The bridge is made of chords of its own, also outside the scale; there every part plays only their notes.
// Direct (0) is the change of the first version: a random root, nothing before it.
const DIM = 1, COMMON = 2, MEDIANT = 3, BORROWED = 4, WALK = 5, MIXED = 6, FRACTION = [0.25, 0.5, 1];
function pathOn() { return Math.round(S.Key_Path) > 0 && scl !== LIVE; }
function isMinor() { const iv = intervals(); return iv.indexOf(4) < 0 && (iv.indexOf(3) >= 0 || iv.indexOf(1) >= 0); }
function tonic(sc) { return SCALES[sc].ch ? SCALES[sc].ch[0].b : [0, 2, 4].map(d => SCALES[sc].iv[d]); }
function triad(r, minor) { return [r, r + (minor ? 3 : 4), r + 7]; }
function link(name, notes, low) { return { root: low === null ? 0 : mod(low, 12), mute: low === null, notes: notes, wide: 0, name: name }; }
// every way out of the key: { to: new root, br: chords of the bridge, held: note that must be in the new chord }
function ways(kind) {
	const l = [], k = key, minor = isMinor(), add = (d, br, held) => l.push({ to: mod(k + d, 12), br: br, held: held });
	const maj = r => link(NOTE[mod(r, 12)], triad(r, 0), r), min = r => link(NOTE[mod(r, 12)] + "m", triad(r, 1), r);
	if (kind === DIM) [3, 6, 9].forEach(d => { const r = k + d + 11; add(d, [link(NOTE[mod(r, 12)] + "°7", [r, r + 3, r + 6, r + 9], r)]); });
	else if (kind === COMMON) {
		const t = tonic(scl).map(v => mod(v, 12));
		t.forEach(h => t.forEach(q => { if (h !== q) add(h - q, [link(NOTE[mod(k + h, 12)] + " held", [k + h], null)], mod(k + h, 12)); }));
	} else if (kind === MEDIANT) [3, 4, 8, 9].forEach(d => add(d, []));
	else if (kind === BORROWED) {
		if (minor) { add(10, [maj(k + 5)]); add(2, [maj(k + 5)]); add(9, [min(k + 2)]); }          // IV of the major, V or III there; ii, iv there
		else { add(8, [min(k + 5)]); add(3, [min(k + 5), maj(k + 10)]); add(5, [maj(k + 10)]); }   // iv, vi there; iv bVII, ii V there; bVII, IV there
	} else if (kind === WALK) {
		const t = tonic(scl), name = nameOf(0, t, [], k, COLOR);
		[2, 3, 4, 5].forEach(n => { const br = []; for (let i = 1; i < n; i++) br.push(link(name + "/" + NOTE[mod(k - i, 12)], t.map(v => v + k), k - i)); add(-n, br); });
	}
	return l;
}
function allWays() {
	const p = Math.round(S.Key_Path);
	return p < MIXED ? ways(p) : [].concat(ways(DIM), ways(COMMON), ways(MEDIANT), ways(BORROWED), ways(WALK));
}
function replan() {                                     // the next change is chosen early: the panel shows it
	bridge = due = null; go = 0; plan = null;
	if (!pathOn()) return;
	const p = Math.round(S.Key_Path), l = ways(p < MIXED ? p : 1 + Math.floor(rnd() * 5)), other = l.filter(w => w.to !== prevKey);
	plan = pick(other.length ? other : l);
}
function goTo(k) {                                      // a click on the keyboard of the panel
	if (scl === LIVE || k === key || bridge) return;
	if (!pathOn()) { key = k; rootIn = 20 + 20 * rnd(); again = 1; return; }
	const l = allWays().filter(w => w.to === k);
	if (!l.length) return;
	plan = pick(l); due = null;
	if (was) go = 1; else arrive(1);
}
function fits(w, sc) { return w.held === undefined || tonic(sc).some(v => mod(v + w.to, 12) === w.held); }
function arrive(how) {                                  // how: 0 by itself, 1 chosen root, 2 New key (new scale too)
	const w = plan;
	if (!w) return;
	prevKey = key; key = w.to; rootIn = 20 + 20 * rnd();
	if (how === 2 || (how === 0 && autoKey() && scaleIn <= 0)) {
		const l = GROUPS.filter(x => x.indexOf(scl) >= 0)[0].filter(x => x !== scl && fits(w, x));
		if (l.length) setScale(pick(l));
	}
	keyDirty = 0; replan();
}
function openBridge(from, to, how) {
	bridge = { from: from, to: to, how: how, i: -1, skip: 0 }; due = null; go = 0;
}
// the part of the bridge inside a chord of cb beats: at least a beat for each of its chords
function bridgeBeats(cb, sb) { return plan.br.length ? Math.min(cb, Math.max(sb, Math.round(Math.max(cb * FRACTION[clamp(Math.round(S.Bridge), 0, 2)], plan.br.length) / sb) * sb)) : 0; }
function pathStep(beat, cb, sb, bps) {                  // 0 nothing, 1 arrived in the new key, 2 a chord of the bridge
	if (!pathOn() || !plan) { bridge = due = null; go = 0; return 0; }
	if (bridge && beat < bridge.from - 1e-6) bridge = null;                       // the song went back
	if (!bridge) {
		if (go && mod(beat, 1) < 1e-6) {                                              // by hand: from this beat, two bars at most
			const len = Math.min(bridgeBeats(cb, sb), Math.max(plan.br.length, 2 * barBeats())), edge = (Math.floor(beat / cb + 1e-6) + 1) * cb;
			openBridge(beat, len && edge - beat >= plan.br.length && Math.abs(beat + len - edge) <= len / 2 ? edge : beat + len, go);
		} else if (due && !autoKey()) due = null;
		else if (due && beat >= due[0] - 1e-6) openBridge(due[0], due[1], 0);
		if (bridge) breathIn = Math.max(breathIn, (bridge.to - beat) / bps + 4);      // no silence before the new key is heard
	}
	if (!bridge) return 0;
	if (bridge.skip || beat >= bridge.to - 1e-6) { arrive(bridge.how); return 1; }
	const i = clamp(Math.floor((beat - bridge.from) / (bridge.to - bridge.from) * plan.br.length + 1e-6), 0, plan.br.length - 1);
	if (i === bridge.i) return 0;
	bridge.i = i;
	return 2;
}
function bridgeEnd(sb) { return Math.ceil((bridge.from + (bridge.i + 1) * (bridge.to - bridge.from) / plan.br.length) / sb - 1e-6) * sb; }
function showPath() {
	const f = new Array(12).fill(0);
	if (scl !== LIVE) (pathOn() ? allWays().map(w => w.to) : [2, 3, 4, 5, 7, 8, 9, 10].map(d => mod(key + d, 12))).forEach(k => { f[k] = 1; });
	outlet(1, ["keys", keyNote(), plan ? plan.to : -1, bridge ? 1 : 0].concat(f));
	const mid = plan ? plan.br.map(b => b.name) : [];
	outlet(1, "way", scl === LIVE ? "Key of the Live set" : !plan ? "Any key, no bridge" : bridge ? mid[Math.max(0, bridge.i)] + " → " + NOTE[plan.to]
		: NOTE[key] + (mid.length ? " · " + mid[0] + (mid.length > 1 ? "…" : "") : "") + " → " + NOTE[plan.to]);
}
function keyNote() { return scl === LIVE ? liveRoot : key; }
function intervals() { return scl === LIVE ? liveIv : SCALES[scl].iv; }
function degreeNote(k) { const iv = intervals(), n = iv.length; return iv[mod(k, n)] + 12 * Math.floor(k / n); }
function thirds(d) { const at = degreeNote; return { r: at(d), b: [at(d), at(d + 2), at(d + 4)], x: [at(d + 6), at(d + 8)] }; }
function classic(i) {            // the progression of the scale
	if (scl !== LIVE) return SCALES[scl].ch ? SCALES[scl].ch[i] : thirds(SCALES[scl].deg[i]);
	const n = liveIv.length, h = Math.floor(n / 2), d = [0, n - 2, h, h + 1];      // scale of the set: thirds on four degrees
	if (d[1] <= h + 1) { d[1] = h; d[2] = Math.max(1, h - 1); d[3] = n - 1; }
	return thirds(d[i]);
}
// the notes of the scale closest to the given distances from r
function nearest(r, list) {
	const iv = intervals(), out = [];
	list.forEach(t => {
		for (let k = 0; k < 7; k++) {
			const q = [r + t - k, r + t + k].filter(v => iv.indexOf(mod(v, 12)) >= 0 && out.indexOf(v) < 0);
			if (q.length) { out.push(q[0]); break; }
		}
	});
	return out;
}
function chordAt(i) {
	const pr = Math.round(S.Progression), ty = Math.round(S.Chord_Type), n = intervals().length, k = keyNote();
	let c = pr === FALLING ? thirds([0, n - 1, n - 2, n - 3][i]) : pr === RISING ? thirds(i) : pr === WANDER ? thirds(wander[i] % n) : classic(i);
	let b = c.b, x = c.x, wide = 0, r = c.r;
	const extra = Math.min(2, Math.floor(clamp(S.Color + ev("color", 0.4), 0, 1) * 3));
	let shown = Math.min(2, Math.floor(S.Color * 3)), played = extra;
	if (ty === TRIAD) shown = played = 0;
	else if (ty === SEVENTH) shown = played = 1;
	else if (ty !== COLOR) {
		shown = played = 0;
		if (ty === SUS) b = nearest(r, [0, 5, 7]);
		else if (ty === QUARTAL) { b = nearest(r, [0, 5, 10, 15]); wide = 1; }
		else if (ty === FIFTHS) { b = nearest(r, [0, 7, 12, 19]); wide = 1; }
		else if (ty === CLUSTER) { const iv = intervals(), d = iv.indexOf(mod(r, 12)); b = [0, 1, 2].map(q => degreeNote(d + q)); }
		else { r = 0; b = nearest(0, [0, 7, 12, 19]); wide = 1; }                  // Drone: root and fifth of the key
	}
	const notes = b.concat(x.slice(0, played)).map(v => v + k);
	return { root: mod((pr === PEDAL ? 0 : r) + k, 12), notes: notes, wide: wide, name: nameOf(r, b, x.slice(0, shown), k, ty) + (pr === PEDAL && mod(r, 12) ? "/" + NOTE[mod(k, 12)] : "") };
}
function rel(r, list) { const s = {}; list.forEach(v => { s[mod(v - r, 12)] = 1; }); return Object.keys(s).map(Number).sort((a, b) => a - b).join(","); }
function nameOf(r, b, x, k, ty) {
	const full = NAMES[rel(r, b.concat(x))], root = NOTE[mod(r + k, 12)];
	if (ty === DRONE) return root + TYPE_TAG[ty];
	if (full !== undefined) return root + full;
	const base = ty > SEVENTH ? undefined : NAMES[rel(r, b)];
	return root + (base === undefined ? "" : base) + (ty === SEVENTH && /7/.test(base || "") ? "+" : TYPE_TAG[ty]);
}
function refresh() {
	if (sink) return;
	const l = [0, 1, 2, 3].map(i => (bridge && i === cur && chord ? chord.name : chordAt(i).name)), s = l.join("|") + key + "/" + scl + "/" + cur;
	if (s !== names) { names = s; outlet(1, ["names"].concat(l)); }
	const k = keyNote();
	outlet(1, "notes", intervals().map(v => NOTE[mod(v + k, 12)]).join(" "));
	outlet(1, "title", "Harmony · " + NOTE[k] + " " + (scl === LIVE ? liveName : SCALE_NAMES[scl]));
	showPath();
	info();
}
function info() {
	let t;
	if (scl === LIVE) t = "Key and scale of the Live set";
	else if (keyDirty) t = "Chosen key at next chord";
	else if (bridge) t = "Bridge to " + NOTE[plan.to];
	else if (!S.Auto_Key) t = "Key: " + NOTE[key] + " " + SCALE_NAMES[scl];
	else if (rootIn <= 0 && scaleIn <= 0) t = "New root, scale at next chord";
	else t = "New root " + (rootIn > 0 ? "in " + clock(rootIn) : "next") + " · scale " + (scaleIn > 0 ? "in " + clock(scaleIn) : "next");
	outlet(1, "timer", t);
	const br = breathLeft > 0 ? "Breathing " + clock(breathLeft) : !was ? (S.Run ? "Waiting for Live" : "Stopped") : S.Breath > 0 ? "Breath in " + clock(breathIn) : "";
	outlet(1, "breath", br);
	outlet(1, "flow", br ? "Flow · " + br : "Flow");
	outlet(1, "state", cur, breathLeft > 0 ? 1 : 0, was);
}

// ---------- slow movements (Evolve): every value walks towards a new random target every 8-20 s ----------
function ev(name, amount) {
	const w = walk[name] || (walk[name] = { v: 0, to: 2 * rnd() - 1, t: 8 + 12 * rnd() });
	return w.v * S.Evolve * amount;
}
function walkAll(dt) {
	for (const n in walk) {
		const w = walk[n];
		w.v += (w.to - w.v) * (1 - Math.exp(-dt / 4));
		if ((w.t -= dt) <= 0) { w.to = 2 * rnd() - 1; w.t = 8 + 12 * rnd(); }
	}
}
function dens(p) {
	const d = S[PARTS[p] + "_Density"];
	return d <= 0 || !S[PARTS[p]] ? 0 : clamp(d + ev("d" + p, 0.5), 0.02, 1) * S.Density / 0.7;
}
function length() { return S.Length * Math.pow(2, ev("len", 1)); }

// ---------- output ----------
// sec, dur: seconds; tight: never before its time (it follows a release)
function play(p, pitch, acc, dur, sec, tight) {
	pitch = Math.round(pitch);
	if (!S[PARTS[p]] || pitch < 0 || pitch > 127) return;
	const h = S.Human / 1000, late = Math.max(0, sec + (tight ? rnd() * h : (2 * rnd() - 1) * h / 2));
	const vel = clamp(Math.round(S[PARTS[p] + "_Velocity"] * acc * (0.88 + 0.24 * rnd()) * (1 + ev("vel", 0.3))), 1, 127);
	if (S.Breath > 0 && breathLeft <= 0) dur = Math.min(dur, Math.max(0.1, breathIn));
	const a = [p, pitch, vel, Math.max(20, Math.round(dur * 1000)), Math.round(late * 1000)];
	if (sink) { sink.push(a); return; }
	outlet(0, a);
	outlet(1, ["ev"].concat(a));
}
function release(p, sec) { if (sink) { sink.push([p, -1, 0, 0, Math.max(0, Math.round(sec * 1000) - 1)]); return; } outlet(0, p, -1, 0, 0, Math.max(0, Math.round(sec * 1000) - 1)); }
function halt() { outlet(2, "halt"); outlet(1, "state", cur, 0, 0); }

// ---------- clock ----------
function stepBeats() { return STEPS[clamp(Math.round(S.Step), 0, 2)]; }
function barBeats() { return S.Sync ? sigNum * 4 / sigDen : 4; }
function chordBeats() { return CHORD_BARS[clamp(Math.round(S.Chord_Time), 0, 5)] * barBeats(); }
function poll() {
	const bps = (S.Sync ? tempo : S.Tempo) / 60, sb = stepBeats();
	const run = S.Run && (S.Sync ? tstate : 1);
	if (lastCpu >= 0 && run && !S.Sync) freeBeat += Math.min(1000, Math.max(0, cpu - lastCpu)) / 1000 * bps;
	lastCpu = cpu;
	if (!run) { if (was) { was = 0; halt(); info(); outlet(3, "mod", 0, 0, cur / 3, 0); } return; }
	const now = S.Sync ? ticks / 480 : freeBeat;
	if (!was) {
		was = 1; block = null; again = 1; if (!chosen) chord = null; melFree = bassFree = 0; canon = []; breathLeft = 0; breathIn = nextBreath(); bridge = due = null; go = 0;
		nx = Math.floor(now / sb + 1e-6);
		if ((now - nx * sb) / bps > 0.08) nx++;
	} else if (nx * sb < now - 0.25 * bps || nx * sb > now + LOOK * bps + 2 * sb) {   // the song jumped (loop, click in the timeline)
		nx = Math.ceil(now / sb - 1e-6); melFree = bassFree = 0; canon = [];
	}
	while (nx * sb < now + LOOK * bps) { lastBeat = nx * sb; step(nx, sb, bps, Math.max(0, (nx * sb - now) / bps)); nx++; }
	if (++polls % 5 === 0) outlet(1, "chord", cur, mod(now, chordBeats()) / chordBeats());
	if (polls % 25 === 0) info();
	if (polls % 3 === 0) outlet(3, "mod", clamp(ev("mod", 1) * 2, -1, 1), breathLeft > 0 ? 1 : 0, cur / 3, S.Cadence >= SIDE ? side : 0);
}
function nextBreath() { return (75 - 60 * S.Breath) * (0.7 + 0.6 * rnd()); }

// ---------- one step of the grid ----------
function step(n, sb, bps, sec) {
	const beat = n * sb, dt = sb / bps, cb = chordBeats(), bar = barBeats();
	walkAll(dt);
	if (autoKey()) { rootIn -= dt; scaleIn -= dt; }
	const b = Math.floor(beat / cb + 1e-6);
	let change = 0, at = pathStep(beat, cb, sb, bps);
	if (b !== block) {
		if (block === null) offset = chosen || chord ? mod(cur - b, 4) : 0;     // start: the chord follows the position in the song
		chosen = 0;
		block = b; change = 1;
		if (keyDirty) { key = S.Root; scl = S.Scale; keyDirty = 0; replan(); }
		if (!pathOn()) {
			if (autoKey() && rootIn <= 0) newRoot();
			if (autoKey() && scaleIn <= 0) newScale();
		} else if (!at && !bridge) {
			if (autoKey() && scaleIn <= 0) { newScale(); replan(); }
			due = null;
			if (autoKey() && !go && rootIn <= cb / bps) {                              // the change comes at the end of this chord: it is the tonic
				due = [(b + 1) * cb - bridgeBeats(cb, sb), (b + 1) * cb];
				if (due[0] > beat + 1e-6) offset = mod(-b, 4);
				else at = pathStep(beat, cb, sb, bps);
			}
		}
		if (rnd() < S.Evolve * 0.4) newPerc();
	}
	if (at === 1) offset = mod(-b, 4);                                              // the new key starts from its first chord
	if (at) { again = 1; canon = []; melFree = Math.min(melFree, beat); if (breathLeft <= 0) { release(0, sec); release(3, sec); } }
	else if (bridge && !again) change = 0;                                          // a bridge can cross the end of a chord
	// silences
	if (breathLeft > 0) {
		if ((breathLeft -= dt) > 0) { cur = mod(block + offset, 4); if (change || at) { again = 1; refresh(); } return; }
		breathIn = nextBreath(); again = 1;
	} else if (S.Breath > 0 && (breathIn -= dt) <= 0 && !bridge) { breathLeft = 5 + 3 * rnd(); release(1, sec); release(2, sec); return; }
	if (change || again) {
		again = 0; change = 1;
		cur = mod(block + offset, 4);
		if (bridge) chord = plan.br[bridge.i];
		else {
			if (cur === 0 && Math.round(S.Progression) === WANDER) newWander();
			chord = chordAt(cur);
		}
		refresh();
	}
	if (!perc.length) newPerc();
	const toNext = (bridge ? bridgeEnd(sb) - beat : due ? due[0] - beat : cb - mod(beat, cb)) / bps;      // seconds to the next chord
	const ctx = { beat: beat, sb: sb, dt: dt, sec: sec, change: change, toNext: toNext, bps: bps,
		strong: mod(beat, 1) < 1e-6, down: mod(beat, bar) < 1e-6, n: n };
	const end = cadence(ctx);
	chords(ctx); bass(ctx);
	if (!end) { melody(ctx); ghost(ctx); }
	if (end !== NOISE && end !== BOTH) percussion(ctx);
}
// ---------- Cadence: how a round of four chords ends (experiments on closure in electroacoustic music find that noise and
// a jump in space both sound like an ending) ----------
// Noise: the drums grow into a roll while melody and ghost rest, then one hit; Side: the source Side of cex_midi_Part jumps
// from one end to the other at the first note of the next round. Returns the kind while the ending is being played.
function cadence(c) {
	const kind = Math.round(S.Cadence);
	if (!kind) { closed = 0; return 0; }
	const cb = chordBeats(), len = Math.min(2, cb / 2), left = c.toNext * c.bps;
	if (cur === 3 && !bridge && left <= len + 1e-6) {
		closed = 1;
		if (kind !== SIDE && dens(4) > 0) {
			const n = Math.max(1, Math.round(c.sb / (left > len / 2 + 1e-6 ? 0.25 : 0.125)));
			for (let i = 0; i < n; i++) {
				const up = 1 - (left - i * c.sb / n) / len;
				play(4, DRUMS[up < 0.5 ? 2 : i % 2 ? 2 : 1] + 12 * Math.round(S.Perc_Oct), 0.3 + 0.7 * up, 0.08, c.sec + i * c.dt / n);
			}
		}
		return kind;
	}
	if (closed && c.change) {
		closed = 0; side = -side;
		if (kind !== SIDE && dens(4) > 0) play(4, DRUMS[3] + 12 * Math.round(S.Perc_Oct), 1, 0.3, c.sec);
	}
	return 0;
}

function newWander() {          // the first chord is the tonic, then three different degrees
	const n = intervals().length, l = [];
	for (let k = 1; k < n; k++) l.push(k);
	wander = [0];
	for (let k = 0; k < 3; k++) wander.push(l.splice(Math.floor(rnd() * l.length), 1)[0]);
	names = "";
}

// notes of the pitch classes pcs between lo and hi
function pool(pcs, lo, hi) { const r = []; for (let p = lo; p <= hi; p++) if (pcs.indexOf(mod(p, 12)) >= 0) r.push(p); return r; }
function pcsOf(list) { return list.map(v => mod(v, 12)); }
function centre(p) { return 60 + 12 * Math.round(S[PARTS[p] + "_Oct"]); }

function chords(c) {
	const d = dens(2);
	if (c.change) {
		release(2, c.sec);
		if (d <= 0) { prevVoicing = null; return; }
		// closest inversion to the chord before, around the middle of the register
		const mid = centre(2) + 3, seen = {}, pcs = pcsOf(chord.notes).filter(v => (seen[v] ? 0 : (seen[v] = 1)));
		let best = null, cost = 1e9;
		if (chord.wide) {
			const m = chord.notes.reduce((a, x) => a + x, 0) / chord.notes.length;
			best = chord.notes.map(x => x + 12 * Math.round((mid + 3 - m) / 12));
		} else for (let lo = mid - 9; lo <= mid + 2; lo++) {
			const v = pool(pcs, lo, lo + 11);
			const m = v.reduce((a, x) => a + x, 0) / v.length;
			let q = Math.abs(m - mid) * 1.2;
			if (prevVoicing) q += v.reduce((a, x) => a + Math.min.apply(null, prevVoicing.map(y => Math.abs(x - y))), 0);
			if (q < cost) { cost = q; best = v; }
		}
		prevVoicing = best;
		const dur = Math.min(c.toNext, c.toNext * (0.55 + 0.45 * Math.min(1, d)) * length());
		best.forEach((p, i) => play(2, p, 1 - 0.04 * i, dur, c.sec + i * S.Human / 2000, 1));
	} else if (c.strong && prevVoicing && rnd() < d * 0.22) {       // now and then two notes answer an octave above
		const v = prevVoicing.slice(-2);
		v.forEach(p => play(2, p + 12, 0.7, Math.min(c.toNext, (1 + rnd()) / c.bps * length()), c.sec));
	}
}
function bass(c) {
	const d = dens(1);
	if (c.change) release(1, c.sec);
	if (d <= 0 || chord.mute || !(c.change || (c.strong && c.beat >= bassFree - 1e-6 && rnd() < d * 0.7))) return;
	const lo = centre(1) - 5, root = pool([chord.root], lo, lo + 11)[0];
	const tones = pool(pcsOf(chord.notes), lo, lo + 14);
	const p = c.change || bridge || rnd() < 0.5 ? root : pick(tones);
	const beats = pick([1, 2, 2, 3, 4]) * length();
	bassFree = c.beat + Math.max(1, beats);
	play(1, p, c.change ? 1 : 0.85, Math.min(beats / c.bps, c.toNext), c.sec, 1);
}
// Melody: 0 Free, 1 Up, 2 Down, 3 Up-Down, 4 Converge, 5 Random, 6 Pedal, 7 Wave, 8 Motif, 9 Answer, 10 Long, 11 Canon
function scaleNotes(lo, hi) { return bridge ? pool(pcsOf(chord.notes), lo, hi) : pool(intervals().map(v => mod(v + keyNote(), 12)), lo, hi); }
function nearIndex(all, p) { return all.reduce((a, q, k) => (Math.abs(q - p) < Math.abs(all[a] - p) ? k : a), 0); }
function chordIndex(all, i) {                    // closest note of the chord
	const good = pcsOf(chord.notes);
	for (let k = 0; k < all.length; k++) {
		const near = [i + k, i - k].filter(q => all[q] !== undefined && good.indexOf(mod(all[q], 12)) >= 0);
		if (near.length) return pick(near);
	}
	return i;
}
// one note of the free walk: small steps, pulled back towards the middle, a note of the chord on the beat
function freeNote(all, strong) {
	let i = nearIndex(all, melPitch);
	const jump = rnd() < 0.2 ? 3 : rnd() < 0.5 ? 2 : 1, up = rnd() < 0.5 + 0.4 * (0.5 - i / Math.max(1, all.length - 1));
	i = clamp(i + (up ? jump : -jump), 0, all.length - 1);
	return strong ? chordIndex(all, i) : i;
}
function melody(c) {
	const d = dens(0), mode = Math.round(S.Melody_Mode);
	if (d <= 0) { canon = []; return; }
	const lo = centre(0) - 5, hi = lo + 21;
	if (mode === 11 && canon.length && canon[0].beat <= c.beat + 1e-6) {            // the second voice, two beats later, below
		const q = canon.shift(), all = scaleNotes(lo - 12, hi - 12), p = all[nearIndex(all, q.p - 12)];
		if (c.beat - q.beat < 1) play(0, p, 0.7, q.len * c.dt * length(), c.sec);
	}
	if (c.beat < melFree - 1e-6) return;
	if (mode === 0 || mode === 11) {
		if (rnd() > Math.min(0.95, d * (c.strong ? 1.15 : 0.7))) return;
		const all = scaleNotes(lo, hi);
		if (melPitch < lo || melPitch > hi) melPitch = lo + 10;
		melPitch = all[freeNote(all, c.strong)];
		const st = pick([1, 1, 2, 2, 3, 4, 6]);
		melFree = c.beat + st * c.sb;
		if (mode === 11) { canon.push({ beat: c.beat + 2, p: melPitch, len: st * 0.95 }); if (canon.length > 32) canon.shift(); }
		play(0, melPitch, c.strong ? 1 : 0.85, st * c.dt * 0.95 * length(), c.sec);
		return;
	}
	if (mode === 7) { wave(c, d, lo, hi); return; }
	if (mode === 8) { motifNotes(c, d, lo, hi); return; }
	if (mode === 9) { answer(c, d, lo, hi); return; }
	if (mode === 10) {                               // Long: one held note of the chord every one or two bars
		if (!c.strong || rnd() > 0.25 + 0.75 * Math.min(1, d * 1.5)) return;
		const all = pool(pcsOf(chord.notes), lo, hi), k = nearIndex(all, melPitch || lo + 10);
		melPitch = pick([-2, -1, -1, 1, 1, 2].map(q => all[k + q]).filter(q => q !== undefined).concat(all.length < 2 ? all : []));
		const beats = pick([2, 4, 4, 6, 8]);
		melFree = c.beat + beats;
		play(0, melPitch, 0.9, Math.min(beats * 0.95 * length(), beats + 1) / c.bps, c.sec);
		return;
	}
	// arpeggios: the notes of the chord over two octaves
	if (rnd() > Math.min(1, d * 1.7)) return;
	const a = pool(pcsOf(chord.notes), lo, lo + 23), n = a.length;
	if (mode === 2) arpI = mod(arpI - 1, n);
	else if (mode === 3) {
		if (arpI + arpDir < 0 || arpI + arpDir >= n) arpDir = -arpDir;
		arpI = clamp(arpI + arpDir, 0, n - 1);
	} else if (mode === 5) { if (n > 1) arpI = mod(arpI + 1 + Math.floor(rnd() * (n - 1)), n); }
	else arpI = mod(arpI + 1, mode === 6 ? 2 * Math.max(1, n - 1) : n);
	// Converge: lowest, highest, second, last but one...; Pedal: the lowest note between the others
	const k = mode === 4 ? (arpI % 2 ? n - 1 - (arpI >> 1) : arpI >> 1) : mode === 6 ? (arpI % 2 ? 1 + (arpI >> 1) : 0) : arpI;
	melPitch = a[clamp(k, 0, n - 1)];
	melFree = c.beat + c.sb;
	play(0, melPitch, c.strong ? 1 : 0.82, c.dt * 0.9 * length(), c.sec);
}
// Wave: the scale up and down in two bars, a longer note every time a step is skipped
function wave(c, d, lo, hi) {
	const all = scaleNotes(lo, hi), ph = mod(c.beat, 2 * barBeats()) / (2 * barBeats()), m = (all.length - 1) / 2;
	let i = Math.round(m - m * Math.cos(2 * Math.PI * ph) * (0.75 + ev("wave", 0.5)));
	i = clamp(i, 0, all.length - 1);
	if (c.strong) i = chordIndex(all, i);
	if (i === waveI || rnd() > Math.min(1, d * 1.6)) return;
	waveI = i; melPitch = all[i];
	play(0, melPitch, c.strong ? 1 : 0.8, c.dt * 1.1 * length(), c.sec);
}
// a bar of notes: [step in the bar, distance from the first note in degrees, length in steps]
function newPhrase(c, d) {
	const n = Math.max(2, Math.round(barBeats() / c.sb)), l = [];
	let g = 0, s = rnd() < 0.7 ? 0 : 1;
	while (s < n) {
		const len = pick([1, 1, 2, 2, 3, 4]);
		l.push([s, g, Math.min(len, n - s)]);
		g = clamp(g + pick([-2, -1, -1, 1, 1, 2, 3]), -5, 6);
		s += len + (rnd() < 0.6 - 0.5 * Math.min(1, d) ? pick([1, 2]) : 0);
	}
	return l;
}
function barPos(c) { return Math.round(mod(c.beat, barBeats()) / c.sb); }
function phraseNote(c, list, flip, lo, hi, base) {
	const q = list.filter(e => e[0] === barPos(c))[0];
	if (!q) return 0;
	const all = scaleNotes(lo, hi), last = q === list[list.length - 1];
	let i = clamp(base(all) + (flip ? -q[1] : q[1]), 0, all.length - 1);
	if (c.strong || (flip && last)) i = chordIndex(all, i);
	melPitch = all[i];
	play(0, melPitch, c.strong ? 1 : 0.85, q[2] * c.dt * 0.95 * length(), c.sec);
	return 1;
}
// Motif: the same bar comes back, moved on the chord, now and then with a change
function motifNotes(c, d, lo, hi) {
	const p = barPos(c);
	if (!motif || (p === 0 && c.change && cur === 0 && rnd() < 0.35 + 0.4 * S.Evolve)) motif = newPhrase(c, d);
	else if (p === 0 && motif.length > 1 && rnd() < 0.2 + 0.5 * S.Evolve) motif[1 + Math.floor(rnd() * (motif.length - 1))][1] += pick([-2, -1, 1, 2]);
	phraseNote(c, motif, 0, lo, hi, all => chordIndexOf(all, lo + 8));
}
function chordIndexOf(all, p) { const t = pool([chord.root], p - 6, p + 6)[0]; return nearIndex(all, t === undefined ? p : t); }
// Answer: a bar asks, the next one answers with the same rhythm upside down and ends on the chord
function answer(c, d, lo, hi) {
	const second = Math.floor(c.beat / barBeats() + 1e-6) % 2;
	if (!phrase || (!second && barPos(c) === 0)) phrase = newPhrase(c, d);
	phraseNote(c, phrase, second, lo, hi, all => chordIndexOf(all, lo + 9));
}
function ghost(c) {
	const d = dens(3);
	if (d <= 0 || rnd() > d * 0.5) return;
	const lo = centre(3) - 5, tones = pool(pcsOf(chord.notes), lo, lo + 17);
	let p = pick(tones);
	if (melPitch && rnd() < 0.3 && !bridge && intervals().some(v => mod(v + keyNote() - melPitch, 12) === 0)) { p = melPitch + 12; while (p > lo + 17) p -= 12; }     // an echo of the melody
	play(3, p, 0.8 + 0.3 * rnd(), c.dt * (0.4 + rnd()) * length(), c.sec + (rnd() < 0.5 ? c.dt / 2 : 0));
}

// ---------- percussion: euclidean patterns of different lengths, changed by Drift ----------
function euclid(k, n, r) { const p = []; for (let i = 0; i < n; i++) p.push(mod((i + r) * k, n) < k ? 1 : 0); return p; }
function newPerc() {
	// [drum, steps, hits at full density, rotation, accent]
	perc = [[0, pick([16, 16, 12]), pick([4, 5]), 0, 1], [1, pick([16, 12, 10]), pick([2, 3]), pick([4, 5, 6]), 0.9],
		[2, pick([7, 9, 11, 13]), pick([5, 6]), 0, 0.65], [3, pick([15, 14]), 1, pick([3, 7, 11]), 0.6]];
}
function percussion(c) {
	const d = dens(4), dr = S.Drift;
	if (d <= 0) return;
	perc.forEach(v => {
		const k = Math.round(v[2] * Math.min(1.6, d * 1.6)), hit = k > 0 && mod((c.n + v[3]) * Math.min(k, v[1]), v[1]) < k;
		const p = DRUMS[v[0]] + 12 * Math.round(S.Perc_Oct);
		if (!hit) {
			if (v[0] > 0 && rnd() < dr * d * 0.18) play(4, p, v[4] * 0.4, 0.1, c.sec + (rnd() < 0.5 ? c.dt / 2 : 0));   // ghost hit
			return;
		}
		if (rnd() < dr * (v[0] === 0 && c.down ? 0.1 : 0.35)) return;                       // missing hit
		const late = rnd() < dr ? rnd() * dr * 0.3 * c.dt : 0;
		if (v[0] > 0 && rnd() < dr * 0.12) {                                               // roll
			const m = pick([2, 3, 4]);
			for (let i = 0; i < m; i++) play(4, p, v[4] * (0.5 + 0.5 * (i + 1) / m), 0.06, c.sec + i * c.dt / m);
		} else play(4, p, v[4] * (c.strong ? 1 : 0.85), 0.1, c.sec + late);
	});
}

// ---------- export: the same rules, played at once without the transport ----------
const FILE_NOTE = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
let asked = 0, tempDir = "", lastOn = "";
function seeded(s) {            // same Take and same settings = same files
	let a = (s * 7919 + 17) >>> 0;
	return function () { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
// composes <bars> bars; returns, for every part, the list [start, end, pitch, velocity] in ticks (480 per quarter note)
function compose(bars, take) {
	const keep = [key, scl, keyDirty, rootIn, scaleIn, block, offset, cur, chosen, chord, names, again, breathIn, breathLeft, melFree, melPitch, arpI, arpDir,
		bassFree, prevVoicing, perc, walk, wander, motif, phrase, canon, waveI, rnd, was, lastBeat, plan, bridge, due, go, prevKey, side, closed];
	const bps = (S.Sync ? tempo : S.Tempo) / 60, sb = stepBeats(), total = bars * barBeats(), end = Math.round(total * 480);
	const tk = s => Math.round(s * bps * 480), parts = PARTS.map(() => []);
	rnd = seeded(take); sink = [];
	try {
		key = S.Root; scl = S.Scale; keyDirty = 0; resetKeyTimers(); block = null; offset = 0; cur = 0; chosen = 0; chord = null; again = 1; was = 1;
		breathLeft = 0; breathIn = nextBreath(); melFree = bassFree = 0; melPitch = 0; arpI = 0; arpDir = 1; prevVoicing = null; perc = []; walk = {};
		wander = [0, 2, 4, 3]; motif = phrase = null; canon = []; waveI = -1; prevKey = -1; side = -1; closed = 0; replan();
		for (let n = 0; n * sb < total - 1e-6; n++) {
			sink = [];
			step(n, sb, bps, 1);                                          // one second of room, so Human can also play early
			const t0 = n * sb / bps - 1;
			sink.forEach(e => {
				const at = Math.max(0, tk(t0 + e[4] / 1000)), l = parts[e[0]];
				if (e[1] < 0) { l.forEach(q => { if (q[1] > at) q[1] = Math.max(q[0] + 1, at); }); return; }
				if (at >= end) return;
				l.forEach(q => { if (q[2] === e[1] && q[0] < at && q[1] > at) q[1] = at; });        // same note again: end the one before
				if (l.some(q => q[2] === e[1] && q[0] === at)) return;
				l.push([at, Math.min(end, Math.max(at + 10, tk(t0 + (e[4] + e[3]) / 1000))), e[1], e[2]]);
			});
		}
	} finally {
		sink = null;
		[key, scl, keyDirty, rootIn, scaleIn, block, offset, cur, chosen, chord, names, again, breathIn, breathLeft, melFree, melPitch, arpI, arpDir,
			bassFree, prevVoicing, perc, walk, wander, motif, phrase, canon, waveI, rnd, was, lastBeat, plan, bridge, due, go, prevKey, side, closed] = keep;
	}
	parts.forEach(l => {            // delayed hits can arrive after the next ones: sort and clean the overlaps
		l.sort((a, b) => a[0] - b[0]);
		const open = {};
		l.forEach(q => { const o = open[q[2]]; if (o && o[1] > q[0]) o[1] = q[0]; open[q[2]] = q; });
	});
	return { parts: parts.map(l => l.filter(q => q[1] > q[0])), end: end, seconds: total / bps };
}
function text(s) { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 127); return b; }
function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
function vlq(n) { const b = [n & 127]; while ((n >>= 7) > 0) b.unshift((n & 127) | 128); return b; }
// Standard MIDI File, format 0, 480 ticks: name, tempo, time signature, notes, end at the exact length
function smf(name, notes, end, channel) {
	const us = Math.round(60000000 / (S.Sync ? tempo : S.Tempo)), num = S.Sync ? sigNum : 4, den = S.Sync ? sigDen : 4, ev = [];
	notes.forEach(q => { ev.push([q[0], 1, 0x90 | channel, q[2], q[3]]); ev.push([q[1], 0, 0x80 | channel, q[2], 0]); });
	ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	let t = [0, 0xff, 3, name.length].concat(text(name), [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255,
		0, 0xff, 0x58, 4, num, Math.round(Math.log(den) / Math.LN2), 24, 8]), at = 0;
	ev.forEach(e => { vlq(e[0] - at).forEach(b => t.push(b)); t.push(e[2], e[3], e[4]); at = e[0]; });
	t = t.concat(vlq(end - at), [0x80 | channel, 0, 0, 0, 0xff, 0x2f, 0]);   // the last note-off belongs to no note: Live cuts the clip at the last event, not at the end of the track
	return text("MThd").concat(u32(6), [0, 0, 0, 1, 1, 224], text("MTrk"), u32(t.length), t);
}
function keyText() { return S.Scale === LIVE ? FILE_NOTE[liveRoot] + " " + liveName : FILE_NOTE[S.Root] + " " + SCALE_NAMES[S.Scale]; }
// Drag: the same notes Export would write with this Take, in the temporary folder; [cex.dragfile] gives the files to the mouse
function dragMidi(which) {
	if (!tempDir) { outlet(4, "text1", "Drag: Windows only"); outlet(4, "text2", "use Export"); return; }
	const bars = BARS[clamp(Math.round(X.Bars), 0, 5)], take = Math.round(X.Take), r = compose(bars, take), files = [];
	PARTS.forEach((n, i) => {
		if ((which !== 5 && which !== i) || !r.parts[i].length) return;
		const path = tempDir + n + " " + keyText().replace(/[^A-Za-z0-9 ]+/g, "") + " " + bars + " bars take " + take + ".mid";
		if (writeFile(path, smf(n, r.parts[i], r.end, i === 4 ? 9 : 0))) files.push(path);
	});
	if (!files.length) { outlet(4, "text1", "No notes here"); outlet(4, "text2", "other take or bars"); return; }
	outlet(4, "text1", (which === 5 ? files.length + " parts" : PARTS[which]) + " · take " + take);
	outlet(4, "text2", bars + " bars · " + clock(r.seconds));
	outlet(4, ["drag"].concat(files));
}
function partsOn() { const a = PARTS.map(n => (S[n] && S[n + "_Density"] > 0 && S.Density > 0 ? 1 : 0)); if (a.join() !== lastOn) { lastOn = a.join(); outlet(4, ["on"].concat(a)); } }
function exists(path) { const f = new File(path, "read"); const r = f.isopen; if (r) f.close(); return r; }
function writeFile(path, bytes) {
	const f = new File(path, "write", "Midi");
	if (!f.isopen) return 0;
	f.eof = 0; f.position = 0;
	for (let i = 0; i < bytes.length; i += 4096) f.writebytes(bytes.slice(i, i + 4096));
	f.close();
	return 1;
}
function exportMidi() {
	if (!folder) { asked = 1; outlet(4, "ask"); return; }
	const bars = BARS[clamp(Math.round(X.Bars), 0, 5)], take = Math.round(X.Take), r = compose(bars, take), bpm = Math.round(S.Sync ? tempo : S.Tempo);
	const base = "Conductor_" + keyText().replace(" ", "_").replace(/[^A-Za-z0-9_]+/g, "") + "_" + bars + "bars_" + bpm + "bpm_take" + take;
	const on = PARTS.map((n, i) => (r.parts[i].length ? i : -1)).filter(i => i >= 0);
	if (!on.length) { outlet(4, "text1", "No notes: parts off?"); outlet(4, "text2", ""); return; }
	let tag = "", k = 2;                                             // never over files that are already there
	while (k < 100 && on.some(i => exists(folder + base + tag + "_" + (i + 1) + PARTS[i] + ".mid"))) tag = "-" + k++;
	const done = PARTS.map((n, i) => (on.indexOf(i) >= 0 && writeFile(folder + base + tag + "_" + (i + 1) + n + ".mid", smf(n, r.parts[i], r.end, i === 4 ? 9 : 0)) ? 1 : 0));
	const count = done.reduce((a, b) => a + b, 0);
	if (count < on.length) { outlet(4, "text1", "Can't write there"); outlet(4, "text2", "choose a folder"); return; }
	outlet(4, "text1", count + (count === 1 ? " file" : " files") + " · take " + take);
	outlet(4, "text2", bars + " bars · " + clock(r.seconds));
	outlet(4, "take", take >= 999 ? 1 : take + 1);                   // the next Export is another version
}

// ---------- Live set: root and scale ----------
function init() {
	const ls = new LiveAPI("live_set");
	hasLive = ls && ls.id != 0;
	if (hasLive) {
		readKey(ls);
		obs = ["root_note", "scale_intervals", "scale_name"].map(function (prop) { const o = new LiveAPI(onLive, "live_set"); o.property = prop; return o; });
	}
	refresh();
}
function onLive(args) {
	const a = [].concat(args);
	if (a[0] !== "root_note" && a[0] !== "scale_intervals" && a[0] !== "scale_name") return;
	readKey(new LiveAPI("live_set"));
	if (scl === LIVE) { again = 1; refresh(); }
}
function readKey(ls) {
	const r = [].concat(ls.get("root_note"));
	if (r.length && !isNaN(r[r.length - 1])) liveRoot = mod(Number(r[r.length - 1]), 12);
	const s = [].concat(ls.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (s.length > 2) liveIv = s;
	const n = [].concat(ls.get("scale_name"));
	if (n.length) liveName = String(n.slice(n[0] === "scale_name" ? 1 : 0).join(" "));
}
function loadbang() { refresh(); }
