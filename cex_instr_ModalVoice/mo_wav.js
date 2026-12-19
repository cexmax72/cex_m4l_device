// mo_wav.js - cex_instr_ModalVoice v2 (object [v8] in the main patch)
// A short WAV used as a strike: every voice plays it into the external strike input of the resonator.
// The file is read in buffer~ ---mowav, then prepared in place: mono, silence before the sound removed,
// peak at 1, 4 seconds at most (with a short fade out).
// Its path is saved with the set ([pattr] mo_file) and the file is read again when the set opens.
// Inlet 0: buf <name> | init | drop <path> | openfile <path> ("open" would open the editor) | file <path> (from pattr) | fileloaded
// Outlets: 0 legend <text> | replace <path> (to the buffer~, which answers "fileloaded") | 1 to pattr | 2 peaks <values>

autowatch = 1;
inlets = 1;
outlets = 3;

const COLS = 36, MAXS = 4, NONE = "none";
let file = null, ready = false, path = NONE, waiting = false;

function base(p) { return String(p).split(/[\/\\]/).pop().replace(/\.[^.]+$/, ""); }
function legend() { outlet(0, "legend", path === NONE ? "Drop WAV" : base(path).slice(0, 14)); }
const sayT = new Task(legend);
function say(s) { outlet(0, "legend", s); sayT.cancel(); sayT.schedule(2500); }
const late = new Task(() => { if (waiting) fail("Cannot read"); });
function fail(s) { waiting = false; path = NONE; outlet(1, "set", NONE); outlet(2, "peaks"); say(s); }

function load(p) {
	path = p;
	if (!ready || !file) return;
	waiting = true;
	sayT.cancel();
	outlet(0, "legend", "Reading...");
	late.cancel(); late.schedule(4000);
	outlet(0, "replace", path);
}
function fileloaded() {
	if (!waiting) return;
	waiting = false;
	late.cancel();
	const n = file.framecount(), ch = file.channelcount(), sr = 1000 * n / file.length();
	if (!(n > 32)) { fail("Too short"); return; }
	const use = Math.min(n, Math.ceil(30 * sr)), x = new Float32Array(use);   // the sound starts in the first 30 s
	for (let c = 1; c <= Math.min(2, ch); c++) for (let i = 0; i < use; i += 8192) {
		const b = [].concat(file.peek(c, i, Math.min(8192, use - i)));
		for (let j = 0; j < b.length; j++) x[i + j] += b[j];
	}
	let top = 0, on = 0;
	for (let i = 0; i < use; i++) top = Math.max(top, Math.abs(x[i]));
	if (!(top > 1e-4)) { fail("No sound"); return; }
	while (Math.abs(x[on]) < 0.02 * top) on++;
	on = Math.max(0, on - 32);
	const len = Math.min(use - on, Math.floor(MAXS * sr)), y = new Array(len), f = Math.min(Math.floor(0.005 * sr), len >> 2);
	top = 0;
	for (let i = 0; i < len; i++) top = Math.max(top, Math.abs(x[on + i]));
	for (let i = 0; i < len; i++) y[i] = x[on + i] / top * Math.min(1, (len - 1 - i) / f, (i + 1) / 16);
	file.send("sizeinsamps", len, 1);
	for (let i = 0; i < len; i += 8192) file.poke(1, i, y.slice(i, i + 8192));
	const pk = [];
	for (let c = 0; c < COLS; c++) {
		let m = 0;
		for (let i = Math.floor(c * len / COLS); i < Math.floor((c + 1) * len / COLS); i++) m = Math.max(m, Math.abs(y[i]));
		pk.push(m);
	}
	outlet(2, ["peaks"].concat(pk));
	outlet(1, "set", path);
	legend();
}

function buf(n) { file = new Buffer(n); }
function init() { ready = true; if (path !== NONE) load(path); else legend(); }
function anything() {
	const a = arrayfromargs(arguments), p = a.join(" ");
	if (messagename === "drop" || messagename === "openfile") { if (ready && p) load(p); }   // live.drop also sends its old path when the set opens
	else if (messagename === "file") { if (p && p !== "0" && p !== path && !waiting) { if (p === NONE) path = p; else load(p); } }
}
function notifydeleted() { sayT.cancel(); late.cancel(); }
