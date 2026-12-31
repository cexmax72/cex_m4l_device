// rq_engine.js - cex_midi_RandomSeq (Marbles as a MIDI sequencer), object [v8]
// Receives the controls (one message per control: <Key> <value>) and the gate events of the patch
// (trig <voice 0-2> <X volts> <Y volts>), drives vb.mi.mrbls~ and turns the events into MIDI notes.
//
// On every t2 the patch also sends, before "trig 1": ticks <transport ticks>, xs <X1> <X3>.
//
// Outlets: 0 messages to vb.mi.mrbls~ | 1 notes (note p v dur, stop) | 2 clock (clk 0/1, clock 0-4, xyclk 0/1)
//          3 UI (status, scalename, ev v p, dist spread bias steps, pat <bits>, pos <step>;
//          v3: comp <rotate> <durations>, compinfo <text>, comphint <text>, compon 0/1)
//
// T models: 0-2 Coin, Divide, Pattern (Marbles); 3-9 Euclid, Sieve, Necklace, De Bruijn, Partition, Markov, Composition (v3) are patterns
// computed here: t2 of Marbles is the clock, a hit plays voice 1, a rest voice 3, voice 2 plays every step (as in Coin).
// With these models X1-X3 are clocked by t2 (xyclk 1), so there is a new value at every step.
// The patterns are our own code (ideas from Hollos, Creating Rhythms; nothing is taken from their GPL programs).
//
// Notes about vb.mi.mrbls~ (from its source):
// - the float inlets have a bug (inlet 3 also sets deja vu): everything is sent as messages on inlet 0
// - its gates last 5% of a step: the note length is decided here (Gate, percent of the t2 period)
// - X and Y come out as volts / 10 (0.1 = 1 V = 12 semitones, see the vb.mi help patch);
//   set_scale <semitones> replaces the current x_scale slot (a repeated degree weighs more)

autowatch = 1;
inlets = 1;
outlets = 4;

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const SCALES = ["Live", "Major", "Minor", "Penta", "Gamelan", "Bhairav", "Shree"];
// pitch sieves (Xenakis): the notes whose distance from the root, divided by a number, leaves a given rest. Written as
// [name, period, notes]; when the period is not 12 the scale does not repeat at the octave
const SIEVES = [["Sieve 7",7,[0,2,3]],
	["Sieve 8",8,[0,1,3,6]],
	["Sieve 3·4",12,[0,3,4,6,8,9]],
	["Sieve 3·5",15,[0,3,5,6,9,10,12]],
	["Sieve 4·5",20,[0,4,5,8,10,12,15,16]],
	["Sieve 4·7",28,[0,4,7,8,12,14,16,20,21,24]],
	["Sieve 5·7",35,[0,5,7,10,14,15,20,21,25,28,30]]];
const NS = SCALES.length;                              // from here on the menu Scale holds the sieves
const CLOCKS = ["1/4", "1/8", "1/16", "1/32"];
const DRUMS = [36, 38, 42];

const S = {
	T_Model: 0, T_Range: 1, Sync: 1, Clock: 2, Rate: 120, T_Bias: 0.5, Jitter: 0, Gate: 50,
	Deja_T: 0, Deja_X: 0, Lock: 0, Deja_vu: 0, Length: 8, Scale: 0, X_Range: 0, Spread: 0.5,
	X_Bias: 0.5, Steps: 0.7, X_Mode: 0, Output: 0, Octave: 3, Y_Vel: 0.3, V1: 1, V2: 1, V3: 1,
	Fill: 0.4, P_Length: 12, P_Rotate: 0, Seed: 1,
	Part_1: 0, Part_2: 1, Part_3: 1, Part_4: 0, Part_5: 0, Part_6: 0, Part_7: 0, Part_8: 0, Hits: 0, Walk: 1   // v3: Composition
};
let count = -1, songTicks = 0, stepTicks = 0, x13 = [0, 0], cycle = 0, pattern = null, info = "";
let playing = 1, root = 0, liveIntervals = [0, 2, 4, 5, 7, 9, 11], liveName = "Major";
let slot0Live = 0, period = 125, lastT2 = 0, hasLive = 0;
let obs = [];

function toMarbles() {
	const a = [];
	for (let i = 0; i < arguments.length; i++) a.push.apply(a, [].concat(arguments[i]));
	outlet(0, a);
}

// ---------- controls ----------
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "trig") { trig(a[0], a[1], a[2]); return; }
	if (messagename === "xs") { x13 = a; return; }
	if (messagename === "ticks") { songTicks = a[0]; return; }
	if (messagename === "newseed") {
		let s = Math.floor(Math.random() * 1000);
		for (let i = 0; i < 50 && isComp() && comp && comp.total > 1 && firstOrder(s, comp.total) === firstOrder(Math.round(S.Seed), comp.total); i++)
			s = Math.floor(Math.random() * 1000);   // with few orders, a new number could give the same one
		outlet(3, "seed", s); return;
	}
	if (!(messagename in S)) return;
	S[messagename] = a[0];
	apply(messagename);
}
function apply(k) {
	const v = S[k];
	switch (k) {
		case "Rate": toMarbles("bpm", v); break;
		case "T_Bias": toMarbles("t_bias", v); break;
		case "Jitter": toMarbles("jitter", isPattern() ? 0 : v); break;
		case "Deja_vu": toMarbles("dejavu", v); break;
		case "Length": toMarbles("length", Math.round(v)); break;
		case "Spread": toMarbles("spread", v); dist(); break;
		case "X_Bias": toMarbles("xbias", v); dist(); break;
		case "Steps": toMarbles("steps", v); dist(); break;
		case "T_Model":
			toMarbles("t_model", isPattern() ? 0 : Math.round(v));
			outlet(2, "xyclk", isPattern() ? 1 : 0);
			outlet(3, "compon", isComp() ? 1 : 0);
			apply("Jitter"); renew(); break;
		case "Fill": case "P_Length": case "P_Rotate": case "Seed": renew(); break;
		case "Part_1": case "Part_2": case "Part_3": case "Part_4": case "Part_5": case "Part_6": case "Part_7": case "Part_8":
		case "Hits": case "Walk": if (isComp()) renew(); break;
		case "T_Range": toMarbles("t_range", Math.round(v)); break;
		case "X_Mode": toMarbles("x_mode", Math.round(v)); break;
		case "X_Range": toMarbles("x_range", Math.round(v)); break;
		case "Scale": scale(); break;
		case "Deja_T": case "Deja_X": case "Lock": deja(); break;
		case "Sync": case "Clock": clock(); break;
	}
}
function deja() {
	const lock = S.Lock ? 2 : 1;
	toMarbles("t", S.Deja_T ? lock : 0);
	toMarbles("x", S.Deja_X ? lock : 0);
	if (Math.round(S.T_Model) >= 8) renew();
}

// ---------- pattern models ----------
function isPattern() { return Math.round(S.T_Model) > 2; }
function mod(a, n) { return ((a % n) + n) % n; }
function patLen() { return Math.max(2, Math.min(32, Math.round(S.P_Length))); }
function random(seed) {   // small seeded generator (mulberry32): the same Seed always gives the same pattern
	let a = (seed * 2654435761) >>> 0;
	return function () {
		a = (a + 0x6D2B79F5) >>> 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
function euclid(k, n) {
	let a = [], b = [];
	for (let i = 0; i < n; i++) (i < k ? a : b).push([i < k ? 1 : 0]);
	while (a.length && b.length) {
		const m = Math.min(a.length, b.length), c = [];
		for (let i = 0; i < m; i++) c.push(a[i].concat(b[i]));
		b = a.length > m ? a.slice(m) : b.slice(m);
		a = c;
	}
	return [].concat.apply([], a.concat(b));
}
// the two grids whose density is nearest to Fill, among random ones
function sieve(fill, n, rnd) {
	let best = null, err = 9;
	for (let i = 0; i < 60; i++) {
		const pick = function () { return 2 + Math.floor(rnd() * Math.max(1, Math.min(n, 13) - 2)); };
		const m1 = pick(), m2 = pick(), s1 = Math.floor(rnd() * m1), s2 = Math.floor(rnd() * m2), both = rnd() < 0.3;
		const p = [];
		for (let s = 0; s < n; s++) { const a = s % m1 === s1, b = s % m2 === s2; p.push((both ? a && b : a || b) ? 1 : 0); }
		const e = Math.abs(ones(p) / n - fill);
		if (m1 !== m2 && ones(p) && e < err - 0.02) { err = e; best = [p, m1 + "·" + s1 + (both ? " ∩ " : " ∪ ") + m2 + "·" + s2]; }
	}
	return best || [euclid(Math.round(fill * n), n), "no sieve"];
}
function ones(p) { return p.reduce(function (a, c) { return a + c; }, 0); }
// the rotation that comes first when hits are sorted before rests: the same necklace always starts in the same way
function canonical(p) {
	let best = p.join("");
	for (let i = 1; i < p.length; i++) { const r = p.slice(i).concat(p.slice(0, i)).join(""); if (r > best) best = r; }
	return best.split("").map(Number);
}
function necklace(k, n, rnd) {
	const p = new Array(n).fill(0);
	for (let left = k, i = 0; i < n; i++) if (rnd() * (n - i) < left) { p[i] = 1; left--; }
	return canonical(p);
}
// de Bruijn cycle of the given order: a random Eulerian circuit on the words of order - 1 bits
function deBruijn(order, rnd) {
	const N = 1 << (order - 1), out = [];
	for (let i = 0; i < N; i++) out.push(rnd() < 0.5 ? [0, 1] : [1, 0]);
	const stack = [[0, -1]], path = [];
	while (stack.length) {
		const v = stack[stack.length - 1][0];
		if (out[v].length) { const b = out[v].pop(); stack.push([((v << 1) | b) & (N - 1), b]); }
		else path.push(stack.pop()[1]);
	}
	return canonical(path.reverse().slice(1));
}
// all the ways to write n as a sum of k parts, largest part first
let partCache = {};
function partitions(n, k) {
	const key = n + "/" + k;
	if (partCache[key]) return partCache[key];
	const res = [];
	(function go(left, parts, max, acc) {
		if (!parts) { if (!left) res.push(acc); return; }
		for (let p = Math.min(max, left - parts + 1); p * parts >= left && p > 0; p--) go(left - p, parts - 1, p, acc.concat(p));
	})(n, k, n, []);
	return (partCache[key] = res);
}
// two states (hit, rest) that tend to repeat themselves; on average Fill of the steps are hits
function markov(fill, n, rnd) {
	const p = [];
	let s = rnd() < fill ? 1 : 0;
	for (let i = 0; i < n; i++) { p.push(s); s = rnd() < (s ? fill + 0.4 * (1 - fill) : 0.6 * fill) ? 1 : 0; }
	return p;
}
// ---------- Composition (v3) ----------
// A composition writes the length of the cycle as an ordered sum of durations, all taken from the allowed ones:
// 3+3+2 and 3+2+3 are two of them. They are not listed: ways() counts them and pickOrder() builds the one with a given
// number (longest durations first), so also 32 steps with thousands of millions of orders cost nothing.
let comp = null;
function isComp() { return Math.round(S.T_Model) === 9; }
let waysCache = {};
function ways(parts, l, k) {            // orders that sum to l with k durations (k < 0: any number)
	if (l < 0 || k === 0) return l === 0 && k <= 0 ? 1 : 0;
	if (l === 0) return k < 0 ? 1 : 0;
	const key = parts.join("") + "/" + l + "/" + k;
	if (waysCache[key] === undefined) {
		let c = 0;
		for (let i = 0; i < parts.length; i++) c += ways(parts, l - parts[i], k < 0 ? -1 : k - 1);
		waysCache[key] = c;
	}
	return waysCache[key];
}
function pickOrder(parts, l, k, i) {
	const q = [];
	while (l > 0) {
		for (let j = 0; j < parts.length; j++) {
			const c = ways(parts, l - parts[j], k < 0 ? -1 : k - 1);
			if (i < c) { q.push(parts[j]); l -= parts[j]; if (k > 0) k--; break; }
			i -= c;
		}
	}
	return q;
}
function firstOrder(seed, total) { return total <= 1000 ? seed % total : Math.floor(random(seed + 1)() * total); }
function composition(n, hits, c) {
	let parts = [8, 7, 6, 5, 4, 3, 2, 1].filter(function (p) { return S["Part_" + p]; }), note = "";
	if (!parts.length) { parts = [8, 7, 6, 5, 4, 3, 2, 1]; note = "none chosen: all allowed"; }
	// when no sum gives n, one last duration is cut short, by as little as possible
	let len = n, tail = 0;
	for (let d = 1; !ways(parts, n, -1) && !tail && d < 8; d++)
		for (let j = 0; j < parts.length && !tail; j++)
			if (parts[j] > d && n >= parts[j] - d && ways(parts, n - parts[j] + d, -1)) { tail = parts[j] - d; len = n - tail; note = "last one cut to " + tail; }
	// the number of hits asked by Fill, or the nearest one that is possible
	let k = -1;
	if (Math.round(S.Hits) === 0) {
		const want = hits - (tail ? 1 : 0);
		for (let d = 0; d <= n && k < 0; d++) {
			if (want - d >= 0 && ways(parts, len, want - d)) k = want - d;
			else if (want + d >= 0 && ways(parts, len, want + d)) k = want + d;
		}
		if (k !== want && !note) note = hits + " hits not possible: " + (k + (tail ? 1 : 0));
	}
	const total = ways(parts, len, k), walk = Math.round(S.Walk), first = firstOrder(Math.round(S.Seed), total);
	const at = walk === 0 ? first : walk === 1 ? mod(first + c, total) : Math.floor(random(Math.round(S.Seed) + 1 + c * 1009)() * total);
	const q = pickOrder(parts, len, k, at);
	if (tail) q.push(tail);
	return { q: q, at: at, total: total, note: note };
}
function build(c) {
	const m = Math.round(S.T_Model), n = patLen(), k = Math.max(0, Math.min(n, Math.round(S.Fill * n)));
	const seed = Math.round(S.Seed), rnd = random(seed + 1 + (m === 8 ? c * 1009 : 0));
	let p;
	if (m === 3) { p = euclid(k, n); info = k + " in " + n; }
	else if (m === 4) { const r = sieve(S.Fill, n, rnd); p = r[0]; info = r[1]; }
	else if (m === 5) { p = necklace(k, n, rnd); info = k + " in " + n; }
	else if (m === 6) { const o = Math.ceil(Math.log(n) / Math.LN2 - 1e-9); p = deBruijn(o, rnd).slice(0, n); info = "order " + o + (n === 1 << o ? "" : ", cut"); }
	else if (m === 7) {
		const all = k ? partitions(n, k) : [], q = all.length ? all[seed % all.length] : [];
		p = new Array(n).fill(0);
		q.reduce(function (at, w) { p[at] = 1; return at + w; }, 0);
		info = q.length > 9 ? q.slice(0, 8).join("+") + "+…" : q.join("+");
	}
	else if (m === 9) {
		comp = composition(n, k, c);
		p = new Array(n).fill(0);
		comp.q.reduce(function (at, w) { p[at] = 1; return at + w; }, 0);
		info = comp.q.length > 9 ? comp.q.slice(0, 8).join("+") + "+…" : comp.q.join("+");
	}
	else { p = markov(S.Fill, n, rnd); info = S.Lock ? "locked" : "new every cycle"; }
	const r = Math.round(S.P_Rotate);
	return p.map(function (_, i) { return p[mod(i - r, n)]; });
}
function renew() {
	if (!isPattern()) { pattern = null; outlet(3, ["pat"]); showComp(); status(); return; }
	pattern = build(cycle);
	outlet(3, ["pat"].concat(pattern));
	showComp();
	status();
}
let compShown = 1;
function showComp() {
	if (!isComp()) {
		if (compShown) { compShown = 0; outlet(3, "comp", 0); outlet(3, "compinfo", "T Model: Composition"); outlet(3, "comphint", ""); }
		return;
	}
	compShown = 1;
	outlet(3, ["comp", Math.round(S.P_Rotate)].concat(comp.q));
	outlet(3, "compinfo", (comp.q.length > 7 ? comp.q.length + " hits" : comp.q.join("+")) + " · " + (comp.at + 1) + " of " + comp.total);
	outlet(3, "comphint", comp.note || (S.Lock ? "locked" : ["Hold · always the same", "Next · one order per cycle", "Rnd · a new one per cycle"][Math.round(S.Walk)]));
}
function step(x2, y) {
	if (S.Sync) {
		const n = Math.round(songTicks / (480 * [1, 0.5, 0.25, 0.125][Math.round(S.Clock)] * [4, 1, 0.25][Math.round(S.T_Range)]));
		const again = n === count && songTicks > stepTicks;   // while Marbles locks to the clock, t2 may come twice in a step
		stepTicks = songTicks;
		if (again) return;
		count = n;
	} else count++;
	const n = patLen(), c = Math.floor(count / n), s = mod(count, n);
	// Markov and Composition go on at every cycle; Lock holds the cycle it is in
	if (Math.round(S.T_Model) >= 8 && c !== cycle && !S.Lock) { cycle = c; if (!isComp() || Math.round(S.Walk)) renew(); }
	if (!pattern || pattern.length !== n) renew();
	outlet(3, "pos", s);
	play(1, x2, y);
	if (pattern[s]) play(0, x13[0], y); else play(2, x13[1], y);
}
function clock() {
	if (S.Sync) { outlet(2, "clock", Math.round(S.Clock) + 1); outlet(2, "clk", 1); }
	else { outlet(2, "clk", 0); outlet(2, "clock", 0); }
	status();
}
function scale() {
	const i = Math.round(S.Scale), sv = SIEVES[i - NS];
	if (sv) {                                            // Marbles gives every semitone, play() moves it to the sieve
		toMarbles("x_scale", 0); toMarbles(["set_scale", 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); slot0Live = 1;
		outlet(3, "scalename", sv[0] + " in " + NOTE_NAMES[root]);
		return;
	}
	if (i === 0) {
		toMarbles("x_scale", 0);
		toMarbles(["set_scale"].concat(liveIntervals));
		slot0Live = 1;
	} else {
		toMarbles("x_scale", i - 1);
		if (i === 1 && slot0Live) { toMarbles("set_scale"); slot0Live = 0; }
	}
	const name = i === 0 ? "Live: " + NOTE_NAMES[root] + " " + liveName : SCALES[i] + " in " + NOTE_NAMES[root];
	outlet(3, "scalename", name);
}
function dist() { outlet(3, "dist", S.Spread, S.X_Bias, S.Steps); }
function status() {
	let s = S.Sync ? "Sync " + CLOCKS[Math.round(S.Clock)] : "Free " + Math.round(S.Rate) + " BPM";
	if (isPattern()) s += " · " + info;
	if (!playing) s += " · stopped";
	outlet(3, "status", s);
}

// ---------- events from the gates ----------
function trig(v, x, y) {
	const now = Date.now();
	if (v === 1) {
		if (lastT2 && now - lastT2 < 4000) period = 0.7 * period + 0.3 * (now - lastT2);
		lastT2 = now;
	}
	if (!playing) return;
	if (!isPattern()) play(v, x, y);
	else if (v === 1) step(x, y);
}
function play(v, x, y) {
	if (!S["V" + (v + 1)]) return;
	let p, vel;
	if (Math.round(S.Output) === 1) {
		p = DRUMS[v];
		const xmax = Math.round(S.X_Range) ? 0.5 : 0.2;
		vel = 30 + 97 * clamp(x / xmax);
	} else {
		p = 60 + (Math.round(S.Octave) - 3) * 12 + root + Math.round(x * 120);
		const sv = SIEVES[Math.round(S.Scale) - NS];
		if (sv) p = root + toSieve(p - root, sv);
		const yn = clamp(y + 0.5);
		vel = 100 * (1 - S.Y_Vel) + S.Y_Vel * (20 + 107 * yn);
	}
	if (p < 0 || p > 127) return;
	const dur = Math.max(10, S.Gate / 100 * period);
	outlet(1, "note", p, Math.max(1, Math.min(127, Math.round(vel))), Math.round(dur));
	outlet(3, "ev", v, p);
}
// the closest note of a sieve that starts from the root of octave 3 (C3 = 60)
function toSieve(p, sv) {
	const at = q => sv[2].indexOf((((q - 60) % sv[1]) + sv[1]) % sv[1]) >= 0;
	for (let d = 0; d < sv[1]; d++) { if (at(p - d)) return p - d; if (at(p + d)) return p + d; }
	return p;
}
function clamp(n) { return Math.max(0, Math.min(1, n)); }

// ---------- Live set: transport, key and scale ----------
function init() {
	const ls = new LiveAPI("live_set");
	hasLive = ls && ls.id != 0;
	if (hasLive) {
		readKey(ls);
		const p = [].concat(ls.get("is_playing"));
		playing = Number(p[p.length - 1]) ? 1 : 0;
		obs = ["is_playing", "root_note", "scale_intervals", "scale_name"].map(function (prop) {
			const o = new LiveAPI(onLive, "live_set");
			o.property = prop;
			return o;
		});
	}
	for (const k in S) apply(k);
	dist(); status();
}
function onLive(args) {
	const a = [].concat(args);
	if (a[0] === "is_playing") {
		const was = playing;
		playing = Number(a[1]) ? 1 : 0;
		if (was && !playing) { outlet(1, "stop"); outlet(3, "pos", -1); }
		if (!was && playing) count = -1;
		status();
		return;
	}
	if (a[0] === "root_note" || a[0] === "scale_intervals" || a[0] === "scale_name") {
		readKey(new LiveAPI("live_set"));
		scale();
	}
}
function readKey(ls) {
	const r = [].concat(ls.get("root_note"));
	if (r.length && !isNaN(r[r.length - 1])) root = Number(r[r.length - 1]) % 12;
	const s = [].concat(ls.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (s.length) liveIntervals = s;
	const n = [].concat(ls.get("scale_name"));
	if (n.length) liveName = String(n.slice(n[0] === "scale_name" ? 1 : 0).join(" "));
}
function loadbang() { if (!hasLive) { for (const k in S) apply(k); dist(); status(); } }
