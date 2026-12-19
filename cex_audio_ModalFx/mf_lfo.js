// mf_lfo.js - cex_audio_ModalFx (from cex_audio_Filter/other/templates/lfo.js)
// LFO rate (object [v8]): free rate in Hz, or a note value locked to Live's transport.
// [phasor~] accepts a float (Hz) or a tempo-relative symbol such as 4n. With "lock 1" it follows the position of
// the transport, but it stands still when it gets Hz: so the lock is on only with Sync.
// Inlet 0: rate <Hz> | div <index> | sync 0/1
// Outlet 0: to the left inlet of [phasor~] (lock 0/1, then float or symbol)

autowatch = 1;
inlets = 1;
outlets = 1;

const DIVS = ["1n", "2n", "4n", "8n", "16n", "32n", "2nt", "4nt", "8nt", "16nt", "2nd", "4nd", "8nd"];
let hz = 1, div = 2, sync = 0;

function out() {
	outlet(0, "lock", sync);
	if (sync) outlet(0, DIVS[Math.max(0, Math.min(DIVS.length - 1, div))]);
	else outlet(0, hz);
}
function rate(v) { hz = v; if (!sync) out(); }
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "div") { div = a[0] | 0; if (sync) out(); }
	else if (messagename === "sync") { sync = a[0] ? 1 : 0; out(); }
}
