// pm_engine.js - cex_midi_Permute: melodies as numbered orders of the chosen notes (object [v8]), our own code.
// With n notes there are n! orders. Written from the first (all the notes going up) to the last (all going down), like
// the words of a dictionary, every order has a number: the number and the notes give the melody back.
//   Index   which order the walk starts from (the control; Walk never moves it)
//   Walk    what the cycle c plays: Hold the same order, Next the number after, Swap two neighbours change places (the
//           "plain changes" of bell ringers), Rnd any order. Only the last Change notes move.
// The order of a cycle depends only on Index and on the number of the cycle: with Sync the same place of the song has
// always the same melody. When the user picks an order by hand, Index is moved so that the cycle that plays now has it.
//
// Timing: the patch polls this script every 20 ms or so with the position of the transport (Sync) or of the clock of Max;
// the steps that start soon are sent with their delay in ms and [pipe] plays them.
//
// Inlet 0: <Key> <value> (controls) | ticks, tempo, state, sig <num den> (transport) | cpu <ms> | poll | key <pitch> <velocity>
//          do plus | do minus | do new | do put <note> <step> | do drag <0 this melody, 1 next 8> | tempfolder <path> | init
// Outlets: 0 notes: <pitch> <velocity> <duration ms> <delay ms>
//          1 UI: order <n> <change> <notes>, names <n names>, step <i, -1 none>, number, total, next, info, label <1-8> <name>, keys 0/1, drop 0
//          2 halt (forget the delayed notes, release everything) | off <pitch> (a key that had passed through)
//          3 Index <value> (to the control)
//          4 drag <files> (to cex.dragfile)

autowatch = 1;
inlets = 1;
outlets = 5;

const NOTE = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const SCALES = [null, ["Major", 0, 2, 4, 5, 7, 9, 11], ["Minor", 0, 2, 3, 5, 7, 8, 10], ["Dorian", 0, 2, 3, 5, 7, 9, 10], ["Phrygian", 0, 1, 3, 5, 7, 8, 10],
	["Lydian", 0, 2, 4, 6, 7, 9, 11], ["Mixolydian", 0, 2, 4, 5, 7, 9, 10], ["Harm Minor", 0, 2, 3, 5, 7, 8, 11], ["Penta Maj", 0, 2, 4, 7, 9],
	["Penta Min", 0, 3, 5, 7, 10], ["Blues", 0, 3, 5, 6, 7, 10], ["Hirajoshi", 0, 2, 3, 7, 8], ["Whole Tone", 0, 2, 4, 6, 8, 10], ["Chromatic", 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]];
// pitch sieves (Xenakis): the notes whose distance from the root, divided by a number, leaves a given rest. Written as
// [name, period, notes]; when the period is not 12 the scale does not repeat at the octave
const SIEVES = [["Sieve 7",7,[0,2,3]],
	["Sieve 8",8,[0,1,3,6]],
	["Sieve 3·4",12,[0,3,4,6,8,9]],
	["Sieve 3·5",15,[0,3,5,6,9,10,12]],
	["Sieve 4·5",20,[0,4,5,8,10,12,15,16]],
	["Sieve 4·7",28,[0,4,7,8,12,14,16,20,21,24]],
	["Sieve 5·7",35,[0,5,7,10,14,15,20,21,25,28,30]]];
const NS = SCALES.length;
const RATES = [2, 1, 0.5, 0.25, 0.125, 4 / 3, 2 / 3, 1 / 3, 1 / 6, 3, 1.5, 0.75, 0.375];      // beats of a step
const EVERY = [1, 2, 4, 8];
const HOLD = 0, NEXT = 1, SWAP = 2, RND = 3;
const F = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];

const S = {
	Source: 0, Scale: 0, Note_1: 1, Note_2: 1, Note_3: 1, Note_4: 1, Note_5: 1, Note_6: 1, Note_7: 1, Note_8: 1, Octave: 3, Latch: 0,
	Index: 30.6, Change: 1, Walk: 1, Every: 0,
	Rate: 3, Sync: 1, Gate: 60, Rests: 0, Velocity: 90, Accent: 20
};

let ticks = 0, tempo = 120, tstate = 0, sigNum = 4, sigDen = 4, cpu = 0, lastCpu = -1, freeBeat = 0;
let was = 0, nx = 0, origin = 0;                       // next step to send; the step where cycle 0 starts
let held = {}, latched = [], notes = [];               // notes: what is put in order, low to high (MIDI pitches)
let liveRoot = 0, liveIv = [0, 2, 4, 5, 7, 9, 11], liveName = "Major", obs = [];
let tempDir = "";
const sent = {};

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function mod(a, n) { return ((a % n) + n) % n; }
function put(list) { const k = list[0] === "label" ? "label" + list[1] : list[0], s = list.join(" "); if (sent[k] !== s) { sent[k] = s; outlet(1, list); } }

// ---------- orders and numbers (0 = first) ----------
function unrank(q, n) {
	const left = [], o = [];
	for (let i = 0; i < n; i++) left.push(i);
	for (let i = n - 1; i >= 0; i--) { o.push(left.splice(Math.floor(q / F[i]), 1)[0]); q %= F[i]; }
	return o;
}
function rank(o) {
	let q = 0;
	for (let i = 0; i < o.length; i++) { let c = 0; for (let j = i + 1; j < o.length; j++) if (o[j] < o[i]) c++; q += c * F[o.length - 1 - i]; }
	return q;
}
// plain changes: a list of the same orders where every one differs from the one before by two neighbours, also from the last to the first
function bellOrder(r, n) {
	let o = [];
	for (let j = 1; j <= n; j++) {
		const rj = Math.floor(r / (F[n] / F[j])), p = rj % j, back = Math.floor(rj / j) % 2 === 0;
		o.splice(back ? j - 1 - p : p, 0, j - 1);
	}
	return o;
}
function bellRank(o) {
	let r = 0;
	for (let j = 1; j <= o.length; j++) {
		const p = o.filter(v => v < j).indexOf(j - 1);
		r = r * j + (r % 2 === 0 ? j - 1 - p : p);
	}
	return r;
}
function hash(k) { let x = Math.imul((k + 1) ^ 0x5bd1e995, 0x9e3779b1) >>> 0; x = Math.imul(x ^ (x >>> 15), 0x85ebca6b) >>> 0; x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
// how far Rnd is from Index at change k: one time an even number, one time an odd one, so it never repeats itself
function jump(k, b) { return 2 * Math.floor(hash(k) * b / 2) + mod(k, 2); }

function moving() { return Math.min(notes.length, Math.round(S.Change) + 2); }
function total() { return notes.length ? F[notes.length] : 0; }
function base() { return total() ? clamp(Math.floor(S.Index / 100 * total()), 0, total() - 1) : 0; }
// the place q (inside the orders of the last K notes) after k changes; dir -1 goes back
function walk(q, k, K, dir) {
	const b = F[K], w = Math.round(S.Walk);
	if (w === HOLD || b < 2) return q;
	if (w === NEXT) return mod(q + dir * (k % b), b);
	if (w === SWAP) return rank(bellOrder(mod(bellRank(unrank(q, K)) + dir * (k % b), b), K));
	return mod(q + dir * jump(k, b), b);
}
function changes(cycle) { return Math.floor(cycle / EVERY[clamp(Math.round(S.Every), 0, 3)]); }
function numberAt(k) { const b = F[moving()], i = base(); return Math.floor(i / b) * b + walk(i % b, k, moving(), 1); }
// Index such that the change k plays the number t
function setNumber(t, k) {
	if (!total()) return;
	const b = F[moving()], i = Math.floor(t / b) * b + walk(t % b, k, moving(), -1);
	S.Index = (i + 0.5) / total() * 100;
	outlet(3, "Index", S.Index);
	view();
}

// ---------- the notes ----------
function sieve() { return SIEVES[Math.round(S.Scale) - NS]; }
function scale() { return sieve() ? sieve()[2] : S.Scale > 0 ? SCALES[Math.round(S.Scale)].slice(1) : liveIv; }
function period() { return sieve() ? sieve()[1] : 12; }
function name(p) { return NOTE[mod(p, 12)]; }
function degree(i) { const iv = scale(); return iv[i % iv.length] + period() * Math.floor(i / iv.length); }
function gather() {
	const old = notes.join();
	if (S.Source) notes = (S.Latch ? latched : Object.keys(held).map(Number)).slice().sort((a, b) => a - b).slice(0, 8);
	else {
		notes = [];
		for (let i = 0; i < 8; i++) if (S["Note_" + (i + 1)]) notes.push(12 * (Math.round(S.Octave) + 2) + liveRoot + degree(i));
		notes = notes.filter(p => p >= 0 && p < 128);
	}
	if (old !== notes.join()) view();
}
function labels() {
	for (let i = 0; i < 8; i++) { const d = degree(i); put(["label", i + 1, name(liveRoot + d) + (d >= 24 ? "↑↑" : d >= 12 ? "↑" : "")]); }
	put(["keys", S.Source ? 1 : 0]);
}
function names() {      // an arrow for the second time of the same name
	const c = {};
	return notes.map(p => { const n = name(p); c[n] = (c[n] || 0) + 1; return n + (c[n] > 2 ? "↑↑" : c[n] > 1 ? "↑" : ""); });
}
function onKey(p, v) {
	const before = Object.keys(held).length;
	if (v > 0) { if (!before) latched = []; held[p] = v; if (latched.indexOf(p) < 0) latched.push(p); }
	else delete held[p];
	if (!S.Source) return;
	gather();
	if (v > 0 && !before) {                      // the first key: the cycle starts here, also a moment late
		halt();
		const sb = stepBeats(), t = position();
		nx = Math.ceil((t - 0.06 * tempo / 60) / sb - 1e-6); origin = nx; view();
	} else if (v <= 0 && before && !notes.length) halt();
}

// ---------- messages ----------
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	if (m === "poll") { poll(); return; }
	if (m === "ticks") { ticks = a[0]; return; }
	if (m === "tempo") { tempo = a[0] || 120; return; }
	if (m === "state") { tstate = a[0] ? 1 : 0; return; }
	if (m === "sig") { sigNum = a[0] || 4; sigDen = a[1] || 4; return; }
	if (m === "cpu") { cpu = a[0]; return; }
	if (m === "key") { onKey(a[0], a[1]); return; }
	if (m === "tempfolder") { tempDir = a.join(" "); return; }
	if (m === "do") { act(a[0], a[1], a[2]); return; }
	if (!(m in S) || S[m] === a[0]) return;
	const sb = stepBeats();
	S[m] = a[0];
	if (m === "Rate") { nx = Math.ceil(nx * sb / stepBeats() - 1e-6); origin = 0; }
	else if (m === "Sync") { if (was) halt(); was = 0; }
	else if (m === "Source") {
		halt();
		if (S.Source) for (const p in held) outlet(2, "off", Number(p));     // keys that had passed through
		else origin = 0;
	} else if (m === "Latch" && a[0]) latched = Object.keys(held).map(Number);
	gather();
	if (S.Source && !notes.length) halt();
	labels(); view();
}
function halt() { outlet(2, "halt"); }
function act(what, x, y) {
	const T = total(), k = changes(cycleNow()), t = T ? numberAt(k) : 0;
	if (!T) return;
	if (what === "plus") setNumber((t + 1) % T, k);
	else if (what === "minus") setNumber((t + T - 1) % T, k);
	else if (what === "new") { if (T > 1) setNumber((t + 1 + Math.floor(Math.random() * (T - 1))) % T, k); }
	else if (what === "put") {                      // the note x goes to the step y, and the one that was there takes its place
		const o = unrank(t, notes.length), i = o.indexOf(x);
		if (i < 0 || y < 0 || y >= o.length || i === y) return;
		o[i] = o[y]; o[y] = x;
		setNumber(rank(o), k);
	} else if (what === "drag") dragMidi(x);
}

// ---------- clock ----------
function stepBeats() { return RATES[clamp(Math.round(S.Rate), 0, RATES.length - 1)]; }
function position() { return S.Sync ? ticks / 480 : freeBeat; }
function cycleLen() { return notes.length + Math.round(S.Rests); }
function cycleNow() { const n = cycleLen(); return n ? Math.max(0, Math.floor((Math.floor(position() / stepBeats() + 1e-6) - origin) / n)) : 0; }
function poll() {
	const bps = tempo / 60, sb = stepBeats(), run = S.Sync ? tstate : 1, look = S.Source ? 0.05 : 0.1;
	if (lastCpu >= 0 && !S.Sync) freeBeat += clamp(cpu - lastCpu, 0, 1000) / 1000 * bps;
	lastCpu = cpu;
	if (!run) { if (was) { was = 0; halt(); } origin = 0; view(); return; }
	const now = position();
	if (!was) {
		was = 1;
		nx = Math.floor(now / sb + 1e-6);
		if ((now - nx * sb) / bps > 0.08) nx++;
	} else if (nx * sb < now - 0.25 * bps - 1e-6 || nx * sb > now + look * bps + 2 * sb) {      // the song jumped
		nx = Math.ceil(now / sb - 1e-6);
		if (S.Sync && origin > nx) origin = 0;
	}
	for (; nx * sb < now + look * bps; nx++) step(nx, sb, bps, Math.max(0, (nx * sb - now) / bps));
	view();
}
function step(n, sb, bps, sec) {
	const L = cycleLen(), s = n - origin;
	if (!notes.length || s < 0) return;
	const i = mod(s, L);
	if (i >= notes.length) return;
	const o = unrank(numberAt(changes(Math.floor(s / L))), notes.length);
	outlet(0, notes[o[i]], velocity(i), Math.max(10, sb / bps * 1000 * S.Gate / 100), sec * 1000);
}
function velocity(i) { return clamp(Math.round(S.Velocity + (i === 0 ? S.Accent : 0)), 1, 127); }

// ---------- what the panel shows: the melody that plays now ----------
function spaced(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
function view() {
	const n = notes.length, k = changes(cycleNow());
	const run = (S.Sync ? tstate : 1) && n;
	if (n) {
		const t = numberAt(k), nm = names(), nt = numberAt(k + 1);
		put(["order", n, moving()].concat(unrank(t, n)));
		put(["names"].concat(nm));
		put(["number", spaced(t + 1)]); put(["total", "of " + spaced(total())]);
		put(["next", S.Walk > 0 ? "next: " + unrank(nt, n).map(i => nm[i]).join(" ") : "Hold: always this one"]);
	} else {
		put(["order", 0, 0]); put(["names", "-"]); put(["number", "–"]); put(["total", " "]);
		put(["next", S.Source ? "play some keys" : "choose some notes"]);
	}
	put(["info", n + (n === 1 ? " note" : " notes") + " · " + (S.Source ? "keys" : keyName())]);
	const i = run ? mod(Math.floor(position() / stepBeats() + 1e-6) - origin, cycleLen()) : -1;
	put(["step", i < n ? i : -1]);
}
function keyName() { return name(liveRoot) + " " + (sieve() ? sieve()[0] : S.Scale > 0 ? SCALES[Math.round(S.Scale)][0] : liveName); }

// ---------- drag: a MIDI file that [cex.dragfile] gives to the mouse ----------
// 0 the melody that plays now, 1 this one and the seven after it
function compose(which) {
	const L = cycleLen(), tk = stepBeats() * 480, k = changes(cycleNow()), l = [];
	for (let c = 0; c < (which ? 8 : 1); c++) {
		const o = unrank(numberAt(k + c), notes.length);
		o.forEach((v, i) => { const at = Math.round((c * L + i) * tk); l.push([at, at + Math.max(10, Math.round(tk * S.Gate / 100)), notes[v], velocity(i)]); });
	}
	const end = Math.round((which ? 8 : 1) * L * tk), open = {};
	l.forEach(q => { const p = open[q[2]]; if (p && p[1] > q[0]) p[1] = q[0]; open[q[2]] = q; q[1] = Math.min(q[1], end); });
	return { notes: l, end: end };
}
function text(s) { const b = []; for (let i = 0; i < s.length; i++) b.push(s.charCodeAt(i) & 127); return b; }
function u32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
function vlq(n) { const b = [n & 127]; while ((n >>= 7) > 0) b.unshift((n & 127) | 128); return b; }
function smf(title, list, end) {      // Standard MIDI File, format 0, 480 ticks (as in cex_midi_Conductor)
	const us = Math.round(60000000 / tempo), ev = [];
	list.forEach(q => { ev.push([q[0], 1, 0x90, q[2], q[3]]); ev.push([q[1], 0, 0x80, q[2], 0]); });
	ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	let t = [0, 0xff, 3, title.length].concat(text(title), [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255,
		0, 0xff, 0x58, 4, sigNum, Math.round(Math.log(sigDen) / Math.LN2), 24, 8]), at = 0;
	ev.forEach(e => { vlq(e[0] - at).forEach(b => t.push(b)); t.push(e[2], e[3], e[4]); at = e[0]; });
	t = t.concat(vlq(end - at), [0x80, 0, 0, 0, 0xff, 0x2f, 0]);       // the last note-off belongs to no note: Live cuts the clip at the last event
	return text("MThd").concat(u32(6), [0, 0, 0, 1, 1, 224], text("MTrk"), u32(t.length), t);
}
function dragMidi(which) {
	if (!tempDir) { outlet(1, "drop", 0); return; }                       // not on Windows
	const r = compose(which), title = "Permute " + (numberAt(changes(cycleNow())) + 1) + " of " + total() + (which ? " x8" : ""), path = tempDir + title + ".mid";
	if (writeFile(path, smf(title, r.notes, r.end))) outlet(4, "drag", path); else outlet(1, "drop", 0);
}
function writeFile(path, bytes) {
	const f = new File(path, "write", "Midi");
	if (!f.isopen) return 0;
	f.eof = 0; f.position = 0;
	for (let i = 0; i < bytes.length; i += 4096) f.writebytes(bytes.slice(i, i + 4096));
	f.close();
	return 1;
}

// ---------- Live set: root and scale ----------
function init() {
	const ls = new LiveAPI("live_set");
	if (ls && ls.id != 0) {
		readKey(ls);
		obs = ["root_note", "scale_intervals", "scale_name"].map(function (prop) { const o = new LiveAPI(onLive, "live_set"); o.property = prop; return o; });
	}
	refresh();
}
function onLive(args) {
	const a = [].concat(args);
	if (a[0] !== "root_note" && a[0] !== "scale_intervals" && a[0] !== "scale_name") return;
	readKey(new LiveAPI("live_set"));
	gather(); labels(); view();
}
function readKey(ls) {
	const r = [].concat(ls.get("root_note"));
	if (r.length && !isNaN(r[r.length - 1])) liveRoot = mod(Number(r[r.length - 1]), 12);
	const s = [].concat(ls.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (s.length > 2) liveIv = s;
	const n = [].concat(ls.get("scale_name"));
	if (n.length) liveName = String(n.slice(n[0] === "scale_name" ? 1 : 0).join(" "));
}
function refresh() { for (const k in sent) delete sent[k]; gather(); labels(); view(); }
function loadbang() { refresh(); }
