// gr_mode.js - cex_audio_Granular
// Mode name and hints (what Size, Density and Texture do in each Clouds mode), ◀ ▶ of layout B,
// and the tempo-synced grain trigger (object [v8]).
// Inlet 0: mode n (from the Mode tab) | prev | next | sync n (0 Off, 1 1/4, 2 1/8, 3 1/16, 4 1/32) | window 0/1 (v3)
// Outlets: 0 mode n (to the Mode tab) | 1 UI texts (name, hint1-3: "set ..."; gactive 0/1 = Grain panel, v3) | 2 messages for [metro]

autowatch = 1;
inlets = 1;
outlets = 3;

const MODES = [
	["Granular", "Size · grain length", "Density · even ← → random", "Texture · shape → diffusion"],
	["Stretch", "Size · window size", "Density · diffusion", "Texture · LP ← → HP filter"],
	["Looping", "Size · pitch-shift window", "Density · diffusion", "Texture · LP ← → HP filter"],
	["Spectral", "Size · spectral warp", "Density · refresh, random", "Texture · quantization"]
];
const SYNC = [null, "4n", "8n", "16n", "32n"];
let cur = 0, win = 0;
const RAMPS = "Texture · box→rise→fall→tri";   // v3: Window Ramps (Parasites)

function mode(n) {
	cur = Math.max(0, Math.min(3, Math.round(n)));
	const m = MODES[cur];
	outlet(1, "name", "set", (cur + 1) + " · " + m[0]);
	outlet(1, "hint1", "set", m[1]);
	outlet(1, "hint2", "set", m[2]);
	outlet(1, "hint3", "set", cur === 0 && win ? RAMPS : m[3]);
	outlet(1, "gactive", cur === 0 ? 1 : 0);
}
function window(v) { win = v ? 1 : 0; mode(cur); }
function prev() { outlet(0, (cur + 3) % 4); }
function next() { outlet(0, (cur + 1) % 4); }
function sync(n) {
	const v = SYNC[Math.round(n)];
	if (!v) { outlet(2, "active", 0); return; }
	outlet(2, "interval", v);
	outlet(2, "active", 1);
}
function loadbang() { mode(cur); }
