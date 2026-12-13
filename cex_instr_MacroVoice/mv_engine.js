// mv_engine.js - cex_instr_MacroVoice
// Keeps the engine controls in sync (object [v8] in the main patch). The only engine parameter is the
// live.menu "Engine" (0-23, automatable, mapped on controllers); tabs, map and texts follow it.
//
// Inlet 0: engine n (from the Engine menu) | bank b | pick b i (from the engine selector mv_engsel.js)
//          | map n (click on the engine map) | prev | next | ready
// Outlet 0: int for the Engine menu (sets it and outputs it as a parameter change)
// Outlet 1: UI messages: engsel, map (both "set n"), name, group, count, hint1-3 (text)

autowatch = 1;
inlets = 1;
outlets = 2;

const BANKS = ["Pitched", "Noise and drums", "Bank 2"];
// [name, Harmonics, Timbre, Morph] from the Plaits manual
const ENG = [
	["Virtual analog", "detune", "pulse width", "saw shape"],
	["Waveshaping", "waveshaper", "fold", "asymmetry"],
	["2-op FM", "ratio", "FM index", "feedback"],
	["Formant", "formant ratio", "formant freq", "formant width"],
	["Harmonic", "bumps", "main harmonic", "bump shape"],
	["Wavetable", "bank", "row", "column"],
	["Chord", "chord type", "inversion", "waveform"],
	["Speech", "synthesis mode", "species", "phoneme / word"],
	["Swarm", "pitch spread", "density", "grain size"],
	["Filtered noise", "filter type", "clock freq", "resonance"],
	["Particle", "freq spread", "density", "filter type"],
	["Inharmonic string", "material", "brightness", "decay"],
	["Modal resonator", "material", "brightness", "decay"],
	["Bass drum", "attack / drive", "brightness", "decay"],
	["Snare drum", "tone / noise", "drum modes", "decay"],
	["Hi-hat", "metal / noise", "high-pass", "decay"],
	["VA + filter", "resonance", "cutoff", "wave / sub"],
	["Phase distortion", "dist. freq", "dist. amount", "asymmetry"],
	["6-op FM bank 1", "preset", "mod level", "env stretch"],
	["6-op FM bank 2", "preset", "mod level", "env stretch"],
	["6-op FM bank 3", "preset", "mod level", "env stretch"],
	["Wave terrain", "terrain", "path radius", "path offset"],
	["String machine", "chord", "chorus / filter", "wave / colour"],
	["Chiptune", "chord", "arpeggio", "PW / sync"]
];

let cur = 0, isReady = 0;   // UI clicks are ignored until "ready" (end of loading)

function show() {
	const b = Math.floor(cur / 8), e = ENG[cur];
	outlet(1, "engsel", "set", cur);
	outlet(1, "map", "set", cur);
	outlet(1, "name", "set", (cur + 1) + " · " + e[0]);
	outlet(1, "group", "set", BANKS[b]);
	outlet(1, "count", "set", (cur + 1) + " / 24");
	outlet(1, "hint1", "set", "Harmonics · " + e[1]);
	outlet(1, "hint2", "set", "Timbre · " + e[2]);
	outlet(1, "hint3", "set", "Morph · " + e[3]);
}
function choose(n) {
	if (!isReady) return;
	n = ((Math.round(n) % 24) + 24) % 24;
	outlet(0, n);            // the menu outputs it again, then comes back here as "engine"
}
function engine(n) { cur = Math.max(0, Math.min(23, Math.round(n))); show(); }
function bank(b) { choose(Math.round(b) * 8 + cur % 8); }
function pick(b, i) { choose(Math.round(b) * 8 + Math.round(i)); }
function map(n) { choose(n); }
function prev() { choose(cur - 1); }
function next() { choose(cur + 1); }
function ready() { isReady = 1; show(); }
function loadbang() { show(); }
