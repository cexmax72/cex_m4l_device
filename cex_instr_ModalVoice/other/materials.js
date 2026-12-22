// materials.js - the materials of cex_instr_ModalVoice v3 and cex_audio_Resonator v4 (used by both generators).
// modes: [ratio to the note, level, length]; length 1 = the first mode of the original resonator at the same Damping.
// The ratios are measured or calculated (see src); levels and lengths are ours, set by ear and by calculation.
const list = (ratios, level, length) => ratios.map((r, i) => [r, level(i, r), length(i, r)]);
const CSOUND = "Csound, Modal Frequency Ratios";

const HAND = [1, 1.0019, 1.7937, 1.801, 2.5202, 2.5224, 2.9907, 2.9941, 3.7855, 3.8062, 4.5689, 4.5755, 5.0296, 5.0455, 5.9095, 6.076, 6.4124, 6.443, 7.0826, 7.0924, 7.3188, 7.5552];
const HLEV = [0.8, 0.5, 0.4, 0.3, 0.45, 0.3, 0.6, 0.4, 0.3, 0.25, 0.3, 0.2, 0.25, 0.2, 0.2, 0.15, 0.15, 0.12, 0.12, 0.1, 0.1, 0.08];

// level: brings every material near the volume of Off (measured offline with strike, bow, blow and noise)
module.exports = [
	{ name: "Off", hint: "", modes: [] },
	{ name: "Hand bell", level: 2.2, hint: "long, beating pairs", src: CSOUND, modes: list(HAND, i => HLEV[i], (i, r) => 3 / Math.pow(r, 0.7)) },
	{ name: "Lead bell", level: 3.2, hint: "dull, very short", src: CSOUND, modes: list(HAND, i => HLEV[i], (i, r) => 0.09 / Math.pow(r, 0.9)) },
	{ name: "Church bell", level: 2.4, hint: "long, deep hum", src: "Fletcher 1993",
		modes: [[0.5, 0.6, 5], [1, 0.8, 2.5], [1.2, 0.9, 2], [1.5, 0.35, 1.4], [2, 0.9, 1.6], [2.5, 0.4, 0.9], [2.667, 0.3, 0.8], [3, 0.4, 0.8], [4, 0.3, 0.5], [5.333, 0.2, 0.35], [6, 0.15, 0.3], [8, 0.1, 0.2]] },
	{ name: "Singing bowl", level: 2, hint: "very long, few modes", src: CSOUND,
		modes: list([1, 2.7783, 5.181, 8.1629, 11.6606, 15.638, 19.995], i => [1, 0.8, 0.45, 0.25, 0.14, 0.08, 0.05][i], (i, r) => 7 / Math.pow(r, 0.8)) },
	{ name: "Glass", level: 2.5, hint: "clear, medium", src: CSOUND,
		modes: list([1, 2.32, 4.25, 6.63, 9.38], i => [1, 0.6, 0.4, 0.25, 0.15][i], (i, r) => 1.2 / Math.pow(r, 0.5)) },
	{ name: "Wood block", level: 4, hint: "dry, very short", src: CSOUND,
		modes: list([1, 2.572, 4.644, 6.984, 9.723, 12], i => [1, 0.55, 0.35, 0.22, 0.15, 0.1][i], (i, r) => 0.05 / Math.pow(r, 0.6)) },
	{ name: "Cedar plate", level: 3.2, hint: "short, dark", src: CSOUND,
		modes: list([1, 1.47, 2.09, 2.56], i => [1, 0.7, 0.6, 0.45][i], (i, r) => 0.14 / Math.pow(r, 0.8)) },
	{ name: "Trumpet marine", level: 3.2, hint: "string, loose bridge", src: "harmonic series", buzz: true,
		modes: list(Array.from({ length: 20 }, (_, i) => i + 1), i => [0.45, 0.6, 0.75, 0.9, 1, 0.95, 0.85, 0.8, 0.7, 0.6, 0.5, 0.45, 0.38, 0.32, 0.26, 0.2, 0.17, 0.14, 0.12, 0.1][i], (i, r) => 0.9 / Math.pow(r, 0.3)) }
];
