// genera_device.js - cex_midi_TetraNet. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_TetraNet', p: 'tn', type: 'midi', title: 'Four-note chords, one voice at a time',
	ctl: [
		K.tog('Sync', 1), K.tog('Lock', 0), K.menu('Play', ['Chord', 'Arp', 'Moved', 'Bass+'], 0), K.menu('Way', ['Free', 'Down', 'Up', 'Home'], 0), K.menu('Arp', ['Up', 'Down', 'Up Dn', 'Random'], 0), K.tog('Open', 1), K.tog('Restart', 0),
		K.enum('Chord', ['1/8', '1/4', '1/2', '1 bar', '2 bars', '4 bars'], 3, { color: 'p' }), K.int('Step', 1, 2, 2, { color: 'p' }), K.pct('Colour', 0.3, { color: 'p' }), K.pct('New', 0.8, { color: 'p' }),
		K.enum('Rate', ['1/4', '1/8', '1/16'], 1, { color: 't' }), K.dial('Gate', 0.05, 1.2, 0.95, { color: 't' }), K.dial('Strum', 0, 200, 15, { unit: 2, exp: 2, color: 't' }), K.int('Base', 0, 6, 3, { short: 'Octave', color: 'b' }), K.int('Velocity', 1, 127, 90, { short: 'Vel', color: 'g' }), K.pct('Human', 0.2, { color: 'g' })
	],
	groups: [
		{ t: 'Net', c: 'p', view: 356, head: [['Play', 50], ['Way', 46], ['Lock', 34], ['Sync', 34]], rows: [['Chord', 'Step', 'Colour', 'New', 'Rate', 'Gate', 'Strum', 'Human']] },
		{ t: 'Voices', c: 'b', out: 1, small: ['Arp', 'Open', 'Restart'], rows: [['Base', 'Velocity']] }
	],
	B: { fad: ['Colour', 'New', 'Gate'], buttons: ['Next', 'Home', 'Lock'], title: 'Tetra net' },
	actions: [['Next', 'next'], ['Home', 'home']],
	banks: [['Net', ['Chord', 'Step', 'Colour', 'New', 'Play', 'Way', 'Lock', 'Rate']], ['Voices', ['Gate', 'Strum', 'Base', 'Velocity', 'Human', 'Arp', 'Open', 'Restart']]],
	lp: { top: 'Play', fad: [['Colour', 'New'], ['Gate', 'Strum']], side: [{ toggle: 'Sync' }, { toggle: 'Lock' }, { press: 'home' }, { press: 'next' }], grid: 'rows 1-4 = the chords one step away (green = in the scale); row 6 the last ones; row 8 Play' }
});
