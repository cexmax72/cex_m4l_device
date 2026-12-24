
// ---------- MIDI From (v2, written only for cex_audio_Resonator) ----------
// With the MIDI switch on, the notes of another track tune the resonator and strum it. Rings feeds its input to
// one voice at a time, so a held chord would not resonate: every note has a Rings of its own (outlet 5):
//   gate g (input of the main Rings) | v1..v3 <message> (the three [poly~ rs_voice 1]) | show set <note>
// Poly = number of notes. Gate on: the input is open only while the notes are held.
// Gate off: the last notes stay; a new note replaces the ones already released.
// Before the first note the main Rings stays on Freq (Gate off) or is silent (Gate on).
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
let midi = 0, mgate = 0, mtransp = 0, clock = 0, lastNote = -1, held = [];
const vox = [0, 1, 2, 3].map(() => ({ note: -1, on: 0, stamp: 0 }));
const open = [1, 0, 0, 0];                     // voices in use (the others are muted)
const sleep = new Task(function () { for (let i = 1; i < 4; i++) if (!open[i]) outlet(5, "v" + i, "mute", 1, 1); }, this);

function toVoice(i, m, v) { outlet(5, "v" + i, m, v); }
function tune(i) {
	const n = vox[i].note < 0 ? freq : vox[i].note + mtransp;      // the note is split between pot and FM inlet, as in pitch()
	const pot = clamp((n - 12) / 60, 0, 1), fm = clamp(n - 12 - 60 * pot + fine / 100, -48, 48);
	if (i === 0) { outlet(0, "frequency", pot); outlet(2, "fm", fm); }
	else { toVoice(i, "frequency", pot); toVoice(i, "fm", fm); }
}
function gates() {
	let n = 0;
	vox.forEach(v => { n += v.on; });
	const g = 1 / Math.sqrt(Math.max(1, n));
	vox.forEach((v, i) => { if (i === 0) outlet(5, "gate", v.on ? g : 0); else if (open[i]) toVoice(i, "gate", v.on ? g : 0); });
}
function openVoices(n) {                       // n Rings in use: a voice that wakes up starts clean
	for (let i = 1; i < 4; i++) {
		if (i < n && !open[i]) {
			toVoice(i, "polyphony", 2); toVoice(i, "polyphony", 1);      // clears what was still ringing
			outlet(5, "v" + i, "mute", 1, 0); toVoice(i, "out", 1);
			open[i] = 1;
		} else if (i >= n && open[i]) { toVoice(i, "gate", 0); toVoice(i, "out", 0); open[i] = 0; }
	}
	sleep.schedule(80);                        // always: at load the three voices are on and must be muted too
}
function hit(i) { if (i === 0) outlet(3, "bang"); else toVoice(i, "strum", 1); }
function start(i, p, strike) {
	const v = vox[i];
	v.note = p; v.on = 1; v.stamp = ++clock; lastNote = p; active = i;
	tune(i);
	if (strike) hit(i);
}
function key(p, vel) {
	const n = POLY[poly];
	held = held.filter(x => x !== p);
	let i = -1;
	for (let k = 0; k < n; k++) if (vox[k].on && vox[k].note === p) i = k;
	if (vel > 0) {
		held.push(p);
		if (i < 0) {                           // a released voice (the oldest), or the oldest held one
			const age = k => (vox[k].on && held.indexOf(vox[k].note) >= 0 ? 1e9 : 0) + vox[k].stamp;
			i = 0;
			for (let k = 1; k < n; k++) if (age(k) < age(i)) i = k;
		}
		for (let k = 0; k < n; k++) if (k !== i && held.indexOf(vox[k].note) < 0) vox[k].on = 0;
		start(i, p, 1);
	} else {
		if (i < 0) return;
		const wait = held.filter(x => !vox.some(v => v.on && v.note === x));   // held, but its voice was taken
		if (wait.length) start(i, wait[wait.length - 1], 0);
		else if (mgate) vox[i].on = 0;
	}
	gates(); voices(); show();
}
function midiSetup() {                         // after MIDI, Gate or Poly: rebuilds the voices from the held notes
	outlet(0, "polyphony", midi ? 1 : POLY[poly]);
	openVoices(midi ? POLY[poly] : 1);
	vox.forEach(v => { v.on = 0; v.note = -1; });
	active = 0;
	if (!midi) { held = []; lastNote = -1; vox[0].on = 1; pitch(); }
	else {
		const list = held.slice(-POLY[poly]);
		if (list.length) list.forEach((p, i) => start(i, p, 0));
		else if (!mgate) { vox[0].note = lastNote; vox[0].on = 1; tune(0); }
	}
	gates(); strumSetup(); voices(); show();
}
function tuneAll() { for (let i = 0; i < POLY[poly]; i++) if (vox[i].on || i === 0 || vox[i].note >= 0) tune(i); show(); }
function show() {
	const p = lastNote + mtransp;
	outlet(5, "show", "set", midi && lastNote >= 0 ? NAMES[((p % 12) + 12) % 12] + (Math.floor(p / 12) - 2) : "–");
}
