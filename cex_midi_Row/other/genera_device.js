// genera_device.js - cex_midi_Row. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_Row', p: 'rw', type: 'midi', title: 'Twelve notes and their 48 forms',
	ctl: [
		K.tog('Sync', 1), K.tog('Learn', 0), K.menu('Order', ['Hold', 'Chain', 'P I R RI', 'Fifths', 'Random'], 1), K.menu('Kind', ['Free', 'Mirror', 'All int'], 0), K.menu('Rhythm', ['Even', 'Series', 'Notes', 'Random'], 1),
		K.enum('Unit', ['1/4', '1/8', '1/8T', '1/16', '1/16T', '1/32'], 3, { color: 't' }), K.dial('Gate', 0.05, 2, 0.8, { color: 't' }), K.pct('Rests', 0, { color: 't' }), K.int('Chord', 1, 6, 1, { color: 'p' }), K.ms('Strum', 0, 200, 0, { color: 'p' }),
		K.int('Base', 0, 6, 3, { short: 'Octave', color: 'b' }), K.int('Octaves', 1, 5, 2, { color: 'b' }), K.tog('Register', 1, { text: 'Oct ser' }), K.int('Velocity', 1, 127, 100, { short: 'Vel', color: 'g' }), K.pct('Dynamics', 0.5, { short: 'Dyn', color: 'g' })
	],
	groups: [
		{ t: 'Row', c: 'p', view: 270, head: [['Order', 58], ['Sync', 34], ['Learn', 36]], rows: [] },
		{ t: 'Time', c: 't', rows: [['Unit', 'Gate'], ['Rests', 'Chord'], ['Strum']] },
		{ t: 'Series', c: 't', w: 74, small: ['Kind', 'Rhythm', 'Register'], rows: [['Dynamics']] },
		{ t: 'Pitch', c: 'b', out: 1, rows: [['Base', 'Octaves'], ['Velocity']] }
	],
	B: { fad: ['Gate', 'Rests', 'Dynamics', 'Strum'], buttons: ['New row', 'Learn', 'Register'], title: 'Twelve-tone row' },
	actions: [['New row', 'shuffle']],
	banks: [['Row', ['Unit', 'Gate', 'Rests', 'Chord', 'Strum', 'Order', 'Rhythm', 'Kind']], ['Pitch', ['Base', 'Octaves', 'Register', 'Velocity', 'Dynamics', 'Learn', 'Sync']]],
	lp: { top: 'Order', fad: [['Gate', 'Rests'], ['Dynamics', 'Strum']], side: [{ toggle: 'Sync' }, { toggle: 'Learn' }, { toggle: 'Register' }, { press: 'shuffle' }], grid: '6 columns = the 48 forms (P, I, R, RI, two rows each); column 7 Order, column 8 Rhythm' }
});
