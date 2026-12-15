// cex_audio_GrainDelay: operations on the frozen buffer (object [v8]), after Eric Lyon's "bed" (Designing Audio Objects, ch. 7).
// The gen~ engine records into buffer~ ---gd (a ring: the newest sample is at write position - 1, the usable
// length goes back from there). Every operation works on that usable length, measured backwards in time.
// Inlet 0:  buf <name>        buffer~ to edit
//           freeze <0/1>      state of Freeze (an operation turns Freeze on first, then waits 80 ms)
//           w <n> / len <n>   write position and usable length from the engine (asked with outlet 1)
//           reverse | normalize | fade | shuffle | undo
// Outlet 0: 1 to the Freeze button
// Outlet 1: bang = ask the engine for "w" then "len" (the operation runs when "len" arrives)
autowatch = 1;
inlets = 1;
outlets = 2;

let bufname = null, frozen = 0, wpos = 0, pending = null;
let undoData = null;   // copy of both channels before the last operation (Undo swaps it with the buffer)

function buf(name) { bufname = String(name); }
function freeze(v) { frozen = v ? 1 : 0; }
function w(v) { wpos = Math.floor(v); }
function len(v) {
	const op = pending;
	pending = null;
	if (op) run(op, Math.floor(v));
}
function request(op) {
	if (!bufname) return;
	if (pending) return;
	pending = op;
	if (!frozen) {
		outlet(0, 1);
		const t = new Task(() => outlet(1, "bang"));
		t.schedule(80);
	} else outlet(1, "bang");
}
function reverse() { request("reverse"); }
function normalize() { request("normalize"); }
function fade() { request("fade"); }
function shuffle() { request("shuffle"); }
function undo() { request("undo"); }

function run(op, L) {
	let b;
	try { b = new Buffer(bufname); } catch (e) { post("bufops: " + e + "\n"); return; }
	const N = b.framecount();
	if (!N || L < 64 || L > N) return;
	const chans = [b.peek(1, 0, N), b.peek(2, 0, N)];
	if (op === "undo") {
		if (!undoData || undoData[0].length !== N) return;
		const keep = chans;
		undoData.forEach((a, c) => b.poke(c + 1, 0, a));
		undoData = keep;
		return;
	}
	undoData = [chans[0].slice(), chans[1].slice()];
	const head = wpos - 1;
	const at = d => (((head - d) % N) + N) % N;          // d = 0 is the newest sample
	const region = chans.map(a => { const r = new Array(L); for (let d = 0; d < L; d++) r[d] = a[at(d)]; return r; });
	let out;
	if (op === "reverse") out = region.map(r => r.map((_, d) => r[L - 1 - d]));
	else if (op === "normalize") {
		let pk = 0;
		region.forEach(r => r.forEach(v => { pk = Math.max(pk, Math.abs(v)); }));
		const g = pk > 1e-6 ? Math.min(0.891 / pk, 32) : 1;
		out = region.map(r => r.map(v => v * g));
	} else if (op === "fade") out = region.map(r => r.map((v, d) => v * (1 - d / L)));
	else if (op === "shuffle") out = shuffled(region, L);
	else return;
	chans.forEach((a, c) => { for (let d = 0; d < L; d++) a[at(d)] = out[c][d]; b.poke(c + 1, 0, a); });
}

// 16 slices in a random order, with 5 ms raised-cosine fades at every joint
function shuffled(region, L) {
	const S = 16, sl = Math.floor(L / S);
	const perm = [];
	for (let i = 0; i < S; i++) perm.push(i);
	for (let i = S - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
	const nf = Math.max(8, Math.min(Math.round(L / 4 * 0.005), Math.floor(sl / 4)));
	return region.map(r => {
		const o = r.slice();
		for (let k = 0; k < S; k++) for (let j = 0; j < sl; j++) {
			let g = 1;
			if (j < nf) g = 0.5 - 0.5 * Math.cos(Math.PI * j / nf);
			else if (j >= sl - nf) g = 0.5 - 0.5 * Math.cos(Math.PI * (sl - 1 - j) / nf);
			o[k * sl + j] = r[perm[k] * sl + j] * g;
		}
		return o;
	});
}
