// ad_alloc.js - cex_instr_Additive (copied from cex_instr_MacroVoice/mv_alloc.js via cex_instr_ModalVoice)
// Voice allocation for [poly~ ad_voice 4] (object [v8] in the main patch).
// Poly: free voice first, then the oldest one (steal). Mono: voice 1 only, last-note priority,
// legato (a new note while another is held slides with "glide" and does not retrigger).
//
// Inlet 0: note <pitch> <velocity> (velocity 0 = note off) | voices <1..4> | mono <0|1> | panic
// Outlet 0: messages for poly~: "target <n>" followed by "play p v", "legato p" or "off"
// (not "note": poly~ has its own "note" message, which strips the word and picks a voice by itself)

autowatch = 1;
inlets = 1;
outlets = 1;

const MAXV = 4;
let nVoices = 4, monoMode = 0, clock = 0;
let vList = [];          // vList: { note, on, age } (not named "voices": v8 would try to call it on the "voices" message)
let held = [];            // held notes in mono mode (last = current)

function reset() {
	vList = [];
	for (let i = 0; i < MAXV; i++) vList.push({ note: -1, on: 0, age: 0 });
	held = [];
}
reset();

function send(v, msg) {
	outlet(0, "target", v + 1);
	outlet(0, msg);
}

// Octave: cents added to every octave, up and down from C3 (note 60). The held notes follow.
let octCt = 0;
function tune(x) { return octCt ? 60 + (x - 60) * (1 + octCt / 1200) : x; }
function setOctave(x) {
	const c = Math.max(-20, Math.min(20, Number(x) || 0));
	if (c === octCt) return;
	octCt = c;
	for (let i = 0; i < MAXV; i++) if (vList[i].on) send(i, ["legato", tune(vList[i].note)]);
}

function noteOn(p, vel) {
	if (monoMode) {
		const legato = held.length > 0;
		held = held.filter(n => n !== p);
		held.push(p);
		vList[0] = { note: p, on: 1, age: ++clock };
		send(0, legato ? ["legato", tune(p)] : ["play", tune(p), vel]);
		return;
	}
	let v = vList.findIndex((o, i) => i < nVoices && o.on && o.note === p);
	if (v < 0) {
		let best = -1;
		for (let i = 0; i < nVoices; i++) if (!vList[i].on && (best < 0 || vList[i].age < vList[best].age)) best = i;
		if (best < 0) for (let i = 0; i < nVoices; i++) if (best < 0 || vList[i].age < vList[best].age) best = i;
		v = best;
	}
	vList[v] = { note: p, on: 1, age: ++clock };
	send(v, ["play", tune(p), vel]);
}

function noteOff(p) {
	if (monoMode) {
		const wasTop = held.length && held[held.length - 1] === p;
		held = held.filter(n => n !== p);
		if (!wasTop) return;
		if (held.length) {
			const q = held[held.length - 1];
			vList[0].note = q;
			send(0, ["legato", tune(q)]);
		} else {
			vList[0].on = 0;
			send(0, ["off"]);
		}
		return;
	}
	for (let i = 0; i < MAXV; i++) {
		if (vList[i].on && vList[i].note === p) {
			vList[i].on = 0;
			send(i, ["off"]);
		}
	}
}

function allOff() {
	for (let i = 0; i < MAXV; i++) if (vList[i].on) send(i, ["off"]);
	reset();
}

function note(p, vel) {
	if (vel > 0) noteOn(p, vel); else noteOff(p);
}
function voices_(n) {
	nVoices = Math.max(1, Math.min(MAXV, Math.round(n)));
	for (let i = nVoices; i < MAXV; i++) if (vList[i].on) { vList[i].on = 0; send(i, ["off"]); }
}
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "voices") voices_(a[0]);
	else if (messagename === "mono") { allOff(); monoMode = a[0] ? 1 : 0; }
	else if (messagename === "octave") setOctave(a[0]);
	else if (messagename === "panic") allOff();
}
