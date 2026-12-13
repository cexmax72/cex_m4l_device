// gr_mode.js - cex_audio_Granular
// Mode name and hints (what Size, Density and Texture do in each Clouds mode), ◀ ▶ of layout B,
// and the tempo-synced grain trigger (object [v8]).
// Inlet 0: mode n (from the Mode tab) | prev | next | sync n (0 Off, 1 1/4, 2 1/8, 3 1/16, 4 1/32)
// Outlets: 0 mode n (to the Mode tab) | 1 UI texts (name, hint1-3: "set ...") | 2 messages for [metro]

autowatch = 1;
inlets = 1;
outlets = 3;

const MODES = [
	["Granular", "Size · grain length", "Density · even ← → random", "Texture · shape → diffusion"],
	["Stretch", "Size · window size", "Density · diffusion", "Texture · LP ← → HP filter"],
	["Looping delay", "Size · pitch-shift window", "Density · diffusion", "Texture · LP ← → HP filter"],
	["Spectral", "Size · spectral warp", "Density · refresh, random", "Texture · quantization"]
];
const SYNC = [null, "4n", "8n", "16n", "32n"];
let cur = 0;

function mode(n) {
	cur = Math.max(0, Math.min(3, Math.round(n)));
	const m = MODES[cur];
	outlet(1, "name", "set", (cur + 1) + " · " + m[0]);
	outlet(1, "hint1", "set", m[1]);
	outlet(1, "hint2", "set", m[2]);
	outlet(1, "hint3", "set", m[3]);
}
function prev() { outlet(0, (cur + 3) % 4); }
function next() { outlet(0, (cur + 1) % 4); }
function sync(n) {
	const v = SYNC[Math.round(n)];
	if (!v) { outlet(2, "active", 0); return; }
	outlet(2, "interval", v);
	outlet(2, "active", 1);
}
function loadbang() { mode(cur); }
