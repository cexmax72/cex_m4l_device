// wt_lfosync.js - cex_instr_Wavetable (from cex_instr_TideOsc/other/templates/lfosync.js)
// LFO of the voices: free rate in Hz, or a note value locked to Live's transport.
// The [phasor~] of the voices accepts a float (Hz) or a tempo-relative symbol such as 8nt. With "lock 1" it follows
// the position of the transport, but it stands still when it gets Hz: so the lock is on only with Sync.
// Inlet 0: rate <Hz> | div <index> | sync 0/1 | bang (send again, when the voices are ready)
// Outlet 0: to [s ---lfor] (lock 0/1, then float or symbol)   Outlet 1: "active" for the Rate dial
// Outlet 2: "active" for the Div menu

autowatch = 1;
inlets = 1;
outlets = 3;

const DIVS = ["1n", "2n", "4n", "8n", "16n", "32n", "2nt", "4nt", "8nt", "16nt", "2nd", "4nd", "8nd"];
let hz = 0.3, div = 3, sync = 0;

function out() {
	outlet(0, "lock", sync);
	if (sync) outlet(0, DIVS[Math.max(0, Math.min(DIVS.length - 1, div))]);
	else outlet(0, hz);
	outlet(2, "active", sync);
	outlet(1, "active", sync ? 0 : 1);
}
function bang() { out(); }
function rate(v) { hz = v; if (!sync) out(); }
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "div") { div = a[0] | 0; if (sync) out(); }
	else if (messagename === "sync") { sync = a[0] ? 1 : 0; out(); }
}
