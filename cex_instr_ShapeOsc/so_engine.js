// so_engine.js - cex_instr_ShapeOsc
// Keeps the model controls in sync (object [v8] in the main patch). The only model parameter is the
// live.menu "Model" (0-47, automatable, mapped on controllers); selector, name and hints follow it.
//
// Inlet 0: model n (from the Model menu) | fam f | pick n (from so_modsel.js or the Launchpad)
//          | prev | next | ready
// Outlet 0: int for the Model menu (sets it and outputs it as a parameter change)
// Outlet 1: UI messages: modsel "set n", name, hint1, hint2 (text)

autowatch = 1;
inlets = 1;
outlets = 2;

// families: [name, first model, number of models]
const FAM = [["Analog", 0, 9], ["Triple", 9, 5], ["Digital", 14, 7], ["Formant", 21, 3], ["FM", 24, 4],
	["Physical", 28, 6], ["Drum", 34, 3], ["Wave", 37, 4], ["Noise", 41, 7]];
// [name, Timbre, Color] (from the Braids manual, short)
const MOD = [
	["CSAW", "notch width", "wave shape"], ["Morph", "tri › saw › square", "filter / drive"],
	["Saw / Square", "pulse width", "saw › square"], ["Sine / Tri", "wavefolding", "sine › triangle"],
	["Buzz", "harmonics", "detune"], ["Square Sub", "pulse width", "sub octave"],
	["Saw Sub", "saw shape", "sub octave"], ["Square Sync", "slave ratio", "master › slave"],
	["Saw Sync", "slave ratio", "master › slave"],
	["Triple Saw", "osc 2 interval", "osc 3 interval"], ["Triple Square", "osc 2 interval", "osc 3 interval"],
	["Triple Tri", "osc 2 interval", "osc 3 interval"], ["Triple Sine", "osc 2 interval", "osc 3 interval"],
	["Triple Ring", "osc 2 freq", "osc 3 freq"],
	["Saw Swarm", "detune", "high-pass"], ["Saw Comb", "comb delay", "feedback"], ["Toy", "decimation", "bit pattern"],
	["Filter LP", "cutoff", "resonance"], ["Filter Peak", "cutoff", "resonance"], ["Filter BP", "cutoff", "resonance"],
	["Filter HP", "cutoff", "resonance"],
	["VOSIM", "formant 1", "formant 2"], ["Vowel", "vowel", "voice type"], ["Vowel FOF", "vowel", "voice type"],
	["Harmonics", "spectral centre", "harmonics"], ["FM", "mod index", "ratio"], ["Feedback FM", "mod index", "ratio"],
	["Chaotic FM", "mod index", "ratio"],
	["Plucked", "damping", "pluck position"], ["Bowed", "friction", "bow position"], ["Blown", "breath noise", "tone"],
	["Fluted", "breath pressure", "tone"], ["Bell", "damping", "inharmonicity"], ["Drum", "damping", "brightness"],
	["Kick", "decay", "tone"], ["Cymbal", "metal / noise", "filter"], ["Snare", "tone / noise", "decay"],
	["Wavetables", "position", "bank"], ["Wave Map", "X", "Y"], ["Wave Line", "position", "smoothing"],
	["Paraphonic", "position", "chord"],
	["Filtered Noise", "filter freq", "resonance"], ["Twin Peaks", "peak 1 freq", "peak 2 freq"],
	["Clocked Noise", "clock rate", "pattern"], ["Granular", "density", "freq spread"],
	["Particles", "density", "freq spread"], ["Digital Mod", "data rate", "data pattern"], ["Question Mark", "?", "?"]
];

let cur = 0, isReady = 0;   // UI clicks are ignored until "ready" (end of loading)

function famOf(n) { for (let f = FAM.length - 1; f >= 0; f--) if (n >= FAM[f][1]) return f; return 0; }
function show() {
	const m = MOD[cur], f = FAM[famOf(cur)];
	outlet(1, "modsel", "set", cur);
	outlet(1, "name", "set", (cur + 1) + " · " + m[0] + "  (" + f[0] + ")");
	outlet(1, "hint1", "set", "Timbre · " + m[1]);
	outlet(1, "hint2", "set", "Color · " + m[2]);
}
function choose(n) {
	if (!isReady) return;
	n = ((Math.round(n) % 48) + 48) % 48;
	outlet(0, n);            // the menu outputs it again, then comes back here as "model"
}
function model(n) { cur = Math.max(0, Math.min(47, Math.round(n))); show(); }
function fam(f) {
	f = Math.max(0, Math.min(FAM.length - 1, Math.round(f)));
	if (famOf(cur) !== f) choose(FAM[f][1]);
}
function pick(n) { choose(n); }
function prev() { choose(cur - 1); }
function next() { choose(cur + 1); }
function ready() { isReady = 1; show(); }
function loadbang() { show(); }
