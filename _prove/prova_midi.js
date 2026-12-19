// prova_midi.js - cex_prova_MidiFrom: how many MIDI inputs does Live give to this audio effect?
// Inlet 0: bang. Outlet 0: text for the label.
autowatch = 1;
inlets = 1;
outlets = 1;
function bang() {
	let n = 0, t = 0, name = '-';
	try {
		const d = new LiveAPI(null, 'this_device');
		n = Number(d.getcount('midi_inputs'));
		if (n > 0) {
			const p = new LiveAPI(null, 'this_device midi_inputs 0');
			const j = JSON.parse(String(p.get('available_routing_types')));
			t = (j.available_routing_types || []).length;
			name = String((JSON.parse(String(p.get('routing_type'))).routing_type || {}).display_name);
		}
		outlet(0, 'set', 'Live API: midi_inputs ' + n + ' - types ' + t + ' - now ' + name);
	} catch (e) { outlet(0, 'set', 'Live API: midi_inputs ' + n + ' - ' + e.message); }
}
