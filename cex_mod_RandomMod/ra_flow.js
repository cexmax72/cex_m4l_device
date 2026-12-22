// ra_flow.js - cex_audio_RandomMod (from cex_audio_Filter/other/templates/flow.js; own code)
// Flow (v3), object [v8]: when the controls wander (Evolve) and when the outputs rest (Breath).
//
// Evolve: every chosen control has a position u (0..1) that glides to a new random place in about Time seconds.
//   The patch places the control at lo + u * (hi - lo), where lo..hi is the reach of Evolve around its dial
//   (cut at the ends of the dial): the dials do not turn, and with a reach of 0 the control is exactly its dial.
// Breath: a rest now and then; between two of them about 75 - 60 * Breath seconds. A rest lasts Fade + Length.
//
// Inlet 0: bang (metro) | from <control> <value> (the control before Evolve) | set <name> <value> | breathe
// Outlets: 0 <control> <reach> <u> | 1 on / hold / fade (to breath.genexpr) | 2 bars <5 values -1..1, or 9 = off>
//          3 time <0 off, 1 waiting, 2 breathing> <seconds> | 4 breathing 0/1 | 5 ghost <show> <x> <y> (XY pad) | 6 active 0/1 (Ev Rate)

autowatch = 1;
inlets = 1;
outlets = 7;

const NAMES = ["Rate", "Interp", "Random", "Step", "Width"];
const OCT = 3, RMIN = 0.02, RMAX = 40;      // Rate: up to 3 octaves up and down
const base = { Rate: 1, Interp: 0.5, Random: 0.5, Step: 0.5, Width: 0.5 };
const S = { Evolve: 0, Time: 12000, Breath: 0, Length: 6000, Fade: 1000, Hold: 0, Sync: 0, Rate: 0, Interp: 1, Random: 1, Step: 1, Width: 0 };
const W = NAMES.map(() => ({ from: 0.5, to: 0.5, p: 1, k: 1, u: 0.5, reach: 0 }));
let left = 1, spread = 1;                   // part of the wait still to go, and its random length
let rest = 0;                               // seconds left in this breath
let before = 0;
const sent = {};

function rnd() { return Math.random(); }
function put(o, id, list) {                 // only what changed
	const s = list.join(" ");
	if (sent[id] === s) return;
	sent[id] = s;
	outlet(o, list);
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function period() { return (75 - 60 * S.Breath / 100) * spread; }
function wait() { left = 1; spread = 0.7 + 0.6 * rnd(); }
function start() { rest = (S.Fade + S.Length) / 1000; show(); }
function stop() { rest = 0; wait(); show(); }

function set(name, v) {
	if (S[name] === undefined) return;
	S[name] = Number(v);
	if (name === "Sync") put(6, "active", ["active", S.Sync ? 0 : 1]);
	show();
}
function from(name, v) { if (base[name] !== undefined) { base[name] = Number(v); view(); } }
function breathe() { if (rest > 0) stop(); else start(); }

// where Evolve has taken the control i
function value(i) {
	const n = NAMES[i], d = base[n], r = W[i].reach, u = W[i].u;
	if (i === 0) {
		const lo = Math.max(RMIN, d * Math.pow(2, -OCT * r)), hi = Math.min(RMAX, d * Math.pow(2, OCT * r));
		return lo * Math.pow(hi / lo, u);
	}
	const lo = Math.max(0, d - r), hi = Math.min(1, d + r);
	return lo + u * (hi - lo);
}
function wanted(i) { return S[NAMES[i]] && !(i === 0 && S.Sync) ? S.Evolve / 100 : 0; }

function bang() {
	const now = Date.now(), dt = before ? clamp((now - before) / 1000, 0, 0.5) : 0;
	before = now;
	W.forEach((w, i) => {
		w.p += dt * 1000 / (S.Time * w.k);
		if (w.p >= 1) { w.from = w.u = w.to; w.to = rnd(); w.k = 0.6 + 0.8 * rnd(); w.p = 0; }
		w.u = w.from + (w.to - w.from) * w.p * w.p * (3 - 2 * w.p);
		const t = wanted(i);                 // the reach follows its dial in about half a second, so nothing jumps
		w.reach = Math.abs(t - w.reach) <= dt * 2 ? t : w.reach + Math.sign(t - w.reach) * dt * 2;
		put(0, "w" + i, [NAMES[i], w.reach, w.reach > 0 ? w.u : 0.5]);
	});
	if (rest > 0) { rest -= dt; if (rest <= 0) stop(); }
	else if (S.Breath > 0) { left -= dt / period(); if (left <= 0) start(); }
	show(); view();
}
function show() {
	put(1, "hold", ["hold", S.Hold ? 1 : 0]);
	put(1, "fade", ["fade", S.Fade / 1000]);
	put(1, "on", ["on", rest > 0 ? 1 : 0]);
	put(4, "on4", ["breathing", rest > 0 ? 1 : 0]);
	put(3, "time", rest > 0 ? ["time", 2, Math.ceil(rest)] : S.Breath > 0 ? ["time", 1, Math.ceil(left * period())] : ["time", 0, 0]);
}
function view() {
	put(2, "bars", ["bars"].concat(NAMES.map((n, i) => {
		if (W[i].reach <= 0) return 9;
		const v = value(i), d = base[n];
		return Math.round((i ? v - d : Math.log(v / d) / Math.LN2 / OCT) * 100) / 100;
	})));
	const g = W[1].reach > 0 || W[2].reach > 0;
	put(5, "ghost", g ? ["ghost", 1, Math.round(value(1) * 500) / 500, Math.round(value(2) * 500) / 500] : ["ghost", 0, 0, 0]);
}
// a script that is loaded again tells the patch everything
function loadbang() { for (const k in sent) delete sent[k]; show(); view(); }
