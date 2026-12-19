// mf_midi.js - cex_audio_ModalFx v2
// MIDI From: the notes of another track set the frequency of the modes (object [v8]). One note at a time: the last
// one played; when it is released, the one before it if it is still held, otherwise the pitch stays.
// Inlet 0: midi 0/1 | mnote p v | transp st | glide ms | freq n | fine ct | hz f (frequency from Freq and Fine)
// Outlets: 0 frequency in Hz with MIDI off (as in v1) | 1 "<note> <ms>" for [line], with MIDI on | 2 "set <note name>"

autowatch = 1;
inlets = 1;
outlets = 3;

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
let midi = 0, transp = 0, glide = 20, freq = 36, fine = 0, hz = 65.406391, note = -1, held = [];

function send(ms) { outlet(1, Math.max(0, Math.min(127, (note < 0 ? freq : note + transp) + fine / 100)), ms); }   // before the first note: Freq
function show() {
	const p = note + transp;
	outlet(2, "set", midi && note >= 0 ? NAMES[((p % 12) + 12) % 12] + (Math.floor(p / 12) - 2) : "–");
}
function anything() {
	const a = arrayfromargs(arguments), v = Number(a[0]);
	switch (messagename) {
		case "midi":
			midi = v ? 1 : 0; held = []; note = -1;
			if (midi) send(0); else outlet(0, hz);
			break;
		case "mnote": {
			if (!midi) return;
			held = held.filter(p => p !== v);
			if (Number(a[1]) > 0) held.push(v);
			const p = held.length ? held[held.length - 1] : note;
			if (p === note) return;
			note = p; send(glide);
			break;
		}
		case "transp": transp = v; if (midi) send(0); break;
		case "glide": glide = v; return;
		case "freq": freq = v; if (midi && note < 0) send(0); return;
		case "fine": fine = v; if (midi) send(0); return;
		case "hz": hz = v; if (!midi) outlet(0, hz); return;
		default: return;
	}
	show();
}
