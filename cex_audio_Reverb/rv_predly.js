// rv_predly.js - cex_audio_Reverb (from cex_audio_Filter/other/templates/predly.js)
// Pre-delay (object [v8]): milliseconds from the dial, or with Sync a note value in time with Live.
// [translate notevalues ms] does the conversion and sends a new value when the tempo changes.
// Inlet 0: time <ms> | div <index> | sync 0/1 | beat <ms> (from translate)
// Outlet 0: pd <ms> (to gen~)    Outlet 1: note value (to translate)

autowatch = 1;
inlets = 1;
outlets = 2;

const DIVS = ["32n", "16nt", "16n", "16nd", "8nt", "8n", "8nd", "4nt", "4n", "4nd", "2n"];
let ms = 0, div = 2, on = 0, note = 0;

function out() { outlet(0, "pd", on ? note : ms); }
function ask() { outlet(1, DIVS[Math.max(0, Math.min(DIVS.length - 1, div))]); }
function anything() {
	const v = arrayfromargs(arguments)[0];
	if (messagename === "time") { ms = v; if (!on) out(); }
	else if (messagename === "div") { div = v | 0; ask(); }
	else if (messagename === "sync") { on = v ? 1 : 0; ask(); out(); }
	else if (messagename === "beat") { note = v; if (on) out(); }
}
