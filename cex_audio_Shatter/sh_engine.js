// sh_engine.js - cex_audio_Shatter: scenes, blocks and values of the effects (object [v8]).
// The sequencer and the effects run in gen~ and read what this script writes into two buffers
// (see other/engine_src.js), so the timing does not depend on the interface.
//
// Outlets: 0 gen~ | 1 values of the selected effect, shown without output (n value) | 2 displays and Launchpad
//          3 storage for [pattr] | 4 controls to change for real (name value) | 5 layout script

autowatch = 1;
inlets = 1;
outlets = 6;

// <CONFIG> (written by other/genera_device.js)
const DIVB = [2,1.5,1,0.75,0.6666666666666666,0.5,0.375,0.3333333333333333,0.25,0.16666666666666666,0.125,0.08333333333333333,0.0625,0.03125];
// </CONFIG>
const NS = 16, NL = 11, ST = 16, NV = 10, RND = 10, VERSION = 1;
// start values: Retrig Shuffle Stretch Reverse Tape Gate Delay Drive Crush Ring (4 of the effect), then Random (weights)
const D4 = [[8, 0.2, 0.5, 0.5], [8, 0.7, 0.2, 0.2], [0.3, 0.5, 0.15, 0.5], [5, 1, 0.4, 0.5], [1, 0.6, 0, 0], [10, 0.5, 0.2, 0], [6, 0.5, 0.6, 0.5],
	[0.5, 0, 0.75, 0], [0.55, 0.45, 0, 0], [0.6, 1, 0.5, 0]].map((a, e) => a.map((v, i) => i === 0 && [0, 1, 3, 5, 6].includes(e) ? v / (DIVB.length - 1) : v));
const def = l => l === RND ? new Array(NV).fill(0.5) : D4[l].concat([0.5, 0.5, 2 / 3, 1, 0, 0]);

let G = [], V = [], sc = 0, sel = 0, solo = -1, rev = 0, trg = 0, ready = false, restored = false;
let bd = null, bp = null, held = new Set();

function blank() {
	G = []; V = [];
	for (let s = 0; s < NS; s++) { G.push([]); V.push([]); for (let l = 0; l < NL; l++) { G[s].push(new Array(ST).fill(0)); V[s].push(def(l)); } }
}
blank();
// first scene of a new device: the pattern of the first drawing
function demo() {
	[[0, 4, 2], [0, 12, 3], [1, 8, 2], [2, 2, 1], [3, 6, 1], [4, 14, 2], [5, 10, 2], [6, 6, 2], [7, 0, 2], [8, 9, 2], [10, 3, 1]]
		.forEach(([l, a, n]) => { for (let i = 0; i < n; i++) G[0][l][a + i] = i ? 2 : 1; });
}

// ---------- writing to the buffers. G: 0 empty, 1 start of a block, 2 the block goes on ----------
function pokeLane(s, l) {
	const g = G[s][l], a = [];
	for (let i = 0; i < ST; i++) {
		let from = i, to = i;
		if (g[i]) { while (from > 0 && g[from] === 2) from--; while (to + 1 < ST && g[to + 1] === 2) to++; }
		a.push(g[i] ? 1 : 0, i - from, to - from + 1, 0);
	}
	if (bd) bd.poke(1, (s * NL + l) * ST * 4, a);
}
function pokeVals(s, l) { if (bp) bp.poke(1, (s * NL + l) * NV, V[s][l]); }
function pokeAll() { for (let s = 0; s < NS; s++) for (let l = 0; l < NL; l++) { pokeLane(s, l); pokeVals(s, l); } }
function changed() { rev = (rev + 1) % 1000; outlet(0, "rev", rev); show(); store(); }
function show() {
	outlet(2, ["grid"].concat(...G[sc]));
	outlet(2, ["full"].concat(G.map(s => s.some(l => l.some(v => v)) ? 1 : 0)));
}
function showVals() {
	const v = V[sc][sel];
	outlet(2, ["vals", sel].concat(v));
	for (let i = 0; i < 8; i++) outlet(1, i, v[i]);
}
function fix(g) { for (let i = 0; i < ST; i++) if (g[i] === 2 && (i === 0 || !g[i - 1])) g[i] = 1; }

// ---------- edits ----------
function cell(l, i, v) {                               // v: 0 off, 1 new block, 2 longer block
	const g = G[sc][l];
	if (l < 0 || l >= NL || i < 0 || i >= ST || g[i] === v) return;
	g[i] = v; fix(g); pokeLane(sc, l); changed();
}
function toggle(l, i) { cell(l, i, G[sc][l][i] ? 0 : 1); lane(l); }
function lane(l) { if (l === sel) return; sel = l; showVals(); }
function setval(i, v) {                                // from the display (n of the selected effect)
	V[sc][sel][i] = Math.max(0, Math.min(1, v)); pokeVals(sc, sel); showVals(); store();
}
function defval(i) { setval(i, def(sel)[i]); }
function dial(i, v) {                                  // from the eight parameters of Live
	if (!ready || Math.abs(V[sc][sel][i] - v) < 1e-6) return;
	V[sc][sel][i] = v; pokeVals(sc, sel); outlet(2, ["vals", sel].concat(V[sc][sel])); store();
}
function soloing(l) { solo = l === solo || l > 9 ? -1 : l; outlet(0, "solo", solo); outlet(2, "solo", solo); }

// ---------- random ----------
const U = Math.random;
function randVals(l) {
	const v = V[sc][l];
	if (l === RND) { for (let i = 0; i < NV; i++) v[i] = U() < 0.25 ? 0 : U(); return; }
	for (let i = 0; i < 4; i++) v[i] = U();
	v[4] = U() < 0.3 ? 0.2 + 0.6 * U() : 0.5; v[5] = U() < 0.3 ? 0.2 + 0.6 * U() : 0.5; v[6] = def(l)[6]; v[7] = U() < 0.7 ? 1 : 0.4 + 0.6 * U();
	if (l === 7) v[0] = 0.2 + 0.6 * v[0];
}
function mutVals(l) {
	const v = V[sc][l], n = l === RND ? NV : 4;
	for (let i = 0; i < n; i++) v[i] = Math.max(0, Math.min(1, v[i] + (U() - 0.5) * 0.25));
}
function put(l, a, n) { for (let i = 0; i < n && a + i < ST; i++) G[sc][l][a + i] = i ? 2 : 1; fix(G[sc][l]); }
function rand() {
	G[sc].forEach(g => g.fill(0));
	for (let k = 0; k < 10; k++) put(Math.floor(U() * NL), Math.floor(U() * ST), 1 + Math.floor(U() * 3.5));
	for (let l = 0; l < NL; l++) randVals(l);
	whole();
}
function mutate() {
	for (let k = 0; k < 3; k++) {
		const l = Math.floor(U() * NL), i = Math.floor(U() * ST), g = G[sc][l];
		if (g[i]) { g[i] = 0; fix(g); } else put(l, i, 1 + Math.floor(U() * 2));
	}
	for (let l = 0; l < NL; l++) mutVals(l);
	whole();
}
function wipe() { G[sc].forEach(g => g.fill(0)); whole(); }
function randone() { randVals(sel); pokeVals(sc, sel); showVals(); store(); }
function mutone() { mutVals(sel); pokeVals(sc, sel); showVals(); store(); }
function whole() { for (let l = 0; l < NL; l++) { pokeLane(sc, l); pokeVals(sc, l); } changed(); showVals(); }

// ---------- scenes ----------
function scene(v) {
	sc = Math.max(0, Math.min(NS - 1, v));
	if (!ready) return;
	outlet(2, "scene", sc); show(); showVals();
}
function pick(v) { outlet(4, "Scene", (v + NS) % NS); }
// Quantize: the engine wants beats
let qi = 2, barLen = 4;
function quant(v) { qi = v; outlet(0, "qz", [0, 1, barLen, 2 * barLen, 4 * barLen][v]); }
function timesig(a, b) { if (a > 0 && b > 0) { barLen = a * 4 / b; quant(qi); } }
// notes of the other track (MIDI From): C1 = scene 1 ... D#2 = scene 16
function mnote(p, v) {
	const s = p - 36;
	if (s < 0 || s >= NS) return;
	if (v > 0) {
		held.add(p);
		outlet(4, "Scene", s);
		trg = (trg + 1) % 100000; outlet(0, "trg", trg);
	} else held.delete(p);
	outlet(0, "held", held.size ? 1 : 0);
}

// ---------- saving with the Live set: per lane, steps on and starts of the blocks; then the values, two per number ----------
function pack() {
	const a = [VERSION], v = [];
	G.forEach(s => s.forEach(g => { let on = 0, go = 0; g.forEach((x, i) => { if (x) on |= 1 << i; if (x === 1) go |= 1 << i; }); a.push(on, go); }));
	V.forEach(s => s.forEach(l => l.forEach(x => v.push(Math.round(x * 4000)))));
	for (let i = 0; i < v.length; i += 2) a.push(v[i] + v[i + 1] * 4096);
	return a;
}
const saver = new Task(() => outlet(3, ["set"].concat(pack())));
function store() { if (ready) { saver.cancel(); saver.schedule(200); } }
function restore() {
	const a = arrayfromargs(arguments), n = NS * NL;
	if (a[0] === "set") a.shift();                       // [pattr] keeps the word too
	if (a[0] !== VERSION || a.length !== 1 + 2 * n + n * NV / 2) return;
	blank();
	for (let k = 0; k < n; k++) for (let i = 0; i < ST; i++) G[Math.floor(k / NL)][k % NL][i] = a[1 + 2 * k] >> i & 1 ? (a[2 + 2 * k] >> i & 1 ? 1 : 2) : 0;
	for (let k = 0; k < n * NV; k++) { const x = a[1 + 2 * n + (k >> 1)]; V[Math.floor(k / NV / NL)][Math.floor(k / NV) % NL][k % NV] = (k & 1 ? x >> 12 : x & 4095) / 4000; }
	restored = true;
	if (ready) { pokeAll(); changed(); showVals(); }
}

// ---------- start ----------
function bufs(a, b) { bd = new Buffer(a); bp = new Buffer(b); }
function init() {
	if (!bd) return;
	bd.send("sizeinsamps", NS * NL * ST * 4, 1); bp.send("sizeinsamps", 1800, 1);
	if (!restored) demo();
	ready = true;
	pokeAll(); bp.poke(1, 1760, DIVB);
	outlet(2, "rebind");
	outlet(0, "solo", -1); outlet(0, "held", 0);
	watchLoop();
	scene(sc); changed();
}
// the loop of the arrangement: the sequencer must know where Live jumps back
let obs = [];
function watchLoop() {
	const names = { loop: "lon", loop_start: "ls", loop_length: "ll0" };
	obs = Object.keys(names).map(k => {
		const o = new LiveAPI(function (a) { const v = [].concat(a); if (v[0] === k && !isNaN(v[1])) outlet(0, names[k], Number(v[1])); }, "live_set");
		if (o && o.id != 0) o.property = k;
		return o;
	});
}
