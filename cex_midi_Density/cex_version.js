// cex_version.js - written by versioni.js (in the root of the repository): do not edit this copy
// Shows the version in the title bar of the device in Live: "<name>" becomes "<name> v<version>".
// A device renamed by the user keeps that name; a title with an older version is updated.
// Arguments: <device name> <version>      Inlet 0: bang (from live.thisdevice)

autowatch = 0;
inlets = 1;
outlets = 0;

const BASE = String(jsarguments[1]), TITLE = BASE + " v" + jsarguments[2];

function apply() {
	const dev = new LiveAPI("this_device");
	if (!dev || dev.id == 0) return;         // in Max without Live
	const now = [].concat(dev.get("name")).join(" ").replace(/^"|"$/g, "");
	if (now === TITLE) return;               // already right: the set is not touched
	if (now !== BASE && !(now.indexOf(BASE + " v") === 0 && /^[0-9.]+$/.test(now.slice(BASE.length + 2)))) return;
	dev.set("name", TITLE);
}
const later = new Task(apply, this);        // Live does not accept changes while the device is loading
function bang() { later.schedule(500); }
function notifydeleted() { later.cancel(); }
