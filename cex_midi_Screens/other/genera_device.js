// genera_device.js - cex_midi_Screens. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_Screens', p: 'sk', type: 'midi', title: 'Chains of register, strength and density',
	ctl: [
		K.tog('Sync', 1), K.tog('Chromatic', 0, { text: 'Chrom' }),
		K.enum('Time', ['1/16', '1/8', '1/4', '1/2', '1 bar', '2 bars'], 3, { color: 'o' }), K.pct('Inertia', 0.2, { color: 'o' }), K.pct('Return', 0, { color: 'o' }), K.dial('Density', 0.2, 60, 10, { exp: 2.5, color: 'p', units: '%.1f /s' }), K.pct('Contrast', 0.6, { color: 'p' }), K.pct('Spread', 0.4, { color: 'p' }), K.int('Seed', 0, 999, 7, { color: 'p' }),
		K.dial('Length', 15, 8000, 250, { unit: 2, exp: 3, color: 't' }), K.int('Base', 0, 6, 2, { short: 'Octave', color: 'b' }), K.dial('Span', 1, 8, 5, { color: 'b', units: '%.1f oct' })
	],
	groups: [
		{ t: 'Screens', c: 'p', view: 300, head: [['Sync', 34], ['Chromatic', 42]], rows: [['Time', 'Inertia', 'Return', 'Density', 'Length']] },
		{ t: 'Shape', c: 'p', rows: [['Contrast'], ['Spread'], ['Seed']] },
		{ t: 'Pitch', c: 'b', out: 1, rows: [['Base'], ['Span']] }
	],
	B: { dials: ['Base', 'Span'], fad: ['Density', 'Inertia', 'Return', 'Contrast', 'Length'], buttons: ['Table', 'Shuffle', 'Chromatic'], title: 'Screens' },
	actions: [['Table', 'table'], ['Shuffle', 'shuffle']],
	banks: [['Screens', ['Time', 'Inertia', 'Return', 'Density', 'Contrast', 'Spread', 'Seed', 'Length']], ['Pitch', ['Base', 'Span', 'Chromatic', 'Sync']]],
	lp: { fad: [['Density', 'Inertia'], ['Length', 'Return']], side: [{ toggle: 'Sync' }, { toggle: 'Chromatic' }, { press: 'table' }, { press: 'shuffle' }], grid: 'the table: rows = from, columns = to, each press more likely' }
});
