// versioni.js - version of every device, and the part of the patch that shows it in Live's title bar.
// The .amxd files keep their names (a new name would break the saved sets): when the device loads,
// cex_version.js renames it in Live, for example "cex_instr_Gendy" -> "cex_instr_Gendy v2".
//
// New version of a device: change the number here, run its genera_device.js, then congela_device.js.
// Used by every other/genera_device.js:  stamp(P, name, dir)   P = main patch, dir = folder of the device
'use strict';
const fs = require('fs');
const path = require('path');

const VERSIONS = {
	cex_instr_MacroVoice: '2', cex_instr_Strings: '2', cex_instr_ShapeOsc: '4', cex_instr_ModalVoice: '3',
	cex_instr_TideOsc: '4', cex_instr_Wavetable: '4', cex_instr_HarmOsc: '3', cex_instr_Gendy: '2',
	cex_instr_Additive: '3', cex_instr_TableOsc: '3', cex_instr_OrbitDrum: '3', cex_instr_MorphDrum: '2', cex_instr_Ambient: '1', cex_instr_Terrain: '2', cex_instr_Pulsar: '1',
	cex_audio_Granular: '3', cex_audio_Resonator: '4', cex_audio_Filter: '2', cex_audio_Reverb: '2',
	cex_audio_ModalFx: '3', cex_audio_CrossMod: '2', cex_audio_Spectral: '2', cex_audio_GrainDelay: '4',
	cex_audio_Dynamics: '3', cex_audio_Shatter: '1',
	cex_midi_RandomSeq: '4', cex_midi_DrumMap: '3', cex_midi_Conductor: '3', cex_midi_Permute: '2', cex_midi_Part: '2',
	cex_midi_TideMod: '2', cex_audio_TideMod: '2', cex_midi_RandomMod: '3', cex_audio_RandomMod: '3',
	cex_midi_Segments: '2', cex_audio_Segments: '2', cex_midi_Keyframer: '3', cex_audio_Keyframer: '3',
	cex_midi_Euclid: '1', cex_audio_Euclid: '1',
	cex_instr_amenbreak: '1',
	// made with kit/kit.js
	cex_instr_Glisson: '1', cex_instr_Trainlet: '1', cex_instr_MeshDrum: '1', cex_instr_Banded: '1', cex_instr_CrossFM: '1', cex_instr_ModFM: '1', cex_instr_Transient: '1',
	cex_audio_SpecDyn: '1', cex_audio_StableTrans: '1', cex_audio_CloudConv: '1', cex_audio_Mutation: '1', cex_audio_ChaosIn: '1',
	cex_midi_Groove: '1', cex_midi_Density: '1', cex_midi_Screens: '1', cex_midi_Duel: '1', cex_midi_Row: '1', cex_midi_Windows: '1', cex_midi_TetraNet: '1',
	cex_midi_Cycles: '1', cex_midi_CyclePart: '1'
};

// the same script in every device folder; name and version are its arguments
const SCRIPT = `// cex_version.js - written by versioni.js (in the root of the repository): do not edit this copy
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
`;

function stamp(P, name, dir) {
	const v = VERSIONS[name];
	if (!v) throw new Error('versioni.js: no version for ' + name);
	const box = (id, text, no, types, y) => P.boxes.push({ box: { id, maxclass: 'newobj', text, numinlets: 1, numoutlets: no,
		outlettype: types, patching_rect: [20, y, text.length * 7 + 12, 22] } });
	box('obj-9001', 'live.thisdevice', 3, ['bang', 'int', 'int'], 900);
	box('obj-9002', 'v8 cex_version.js ' + name + ' ' + v, 0, [], 930);
	P.lines.push({ patchline: { source: ['obj-9001', 0], destination: ['obj-9002', 0] } });
	fs.writeFileSync(path.join(dir, 'cex_version.js'), SCRIPT, 'utf8');
}

module.exports = { VERSIONS, stamp };
