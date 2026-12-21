
// ---------- Comb (v3, written only for cex_audio_Resonator) ----------
// The 7th model is not Rings: a gen~ with two voices of 4 combs (Resonestor). Rings keeps its last model and gets
// no input. The note is the one of Freq + Fine, or the last MIDI note; Structure picks one of 17 chords.
const CHORDS = __CHORDS__;
let cstruct = 0.25, trigN = 0;
function plateau(tb, c) {                      // InterpolatePlateau of the Resonestor: a quick glide, then the chord
	const x = clamp(c, 0, 1) * 16, i = Math.min(16, Math.floor(x)), f = x - i, a = tb[i], b = tb[i + 1];
	return f < 0.5 ? a + (b - a) * f * 2 : b;
}
function combNote() { return midi && lastNote >= 0 ? lastNote + mtransp : freq; }
function combPitch() {
	const n = combNote() + fine / 100;
	outlet(6, "hz", 440 * Math.pow(2, (n - 69) / 12));
	combShow();
}
function combChord() {
	CHORDS.forEach((tb, k) => outlet(6, "s" + (k + 1), plateau(tb, cstruct)));
	combShow();
}
function combShow() {
	const n = Math.round(combNote()), st = [0].concat(CHORDS.map(tb => plateau(tb, cstruct)));
	const nm = p => NAMES[((p % 12) + 12) % 12] + (Math.floor(p / 12) - 2);
	outlet(6, "chord", "set", st.map(x => nm(n + Math.round(x))).join(" · "));
	outlet(6, "cinfo", "set", "chord " + (Math.min(16, Math.round(clamp(cstruct, 0, 1) * 16)) + 1) + "/17 · " + st.map(x => "+" + Math.round(x)).join(" "));
}
function combSetup() { outlet(6, "on", model === 6 ? 1 : 0); combChord(); combPitch(); }
