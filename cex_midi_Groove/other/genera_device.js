// genera_device.js - cex_midi_Groove. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_Groove', p: 'gm', type: 'midi', input: 'take', title: 'Measures the syncopation and changes it',
	ctl: [
		K.tog('Shape', 1), K.tog('Learn', 0), K.tog('Sync', 1), K.menu('Lanes', ['All', 'Keep 1', 'Only 1', 'Keep 1-2'], 1), K.menu('Listen', ['Result', 'Given', 'Mute'], 0),
		K.pct('Target', 0.5, { color: 'o' }), K.pct('Reach', 0.5, { color: 'o' }), K.int('Seed', 0, 999, 1, { color: 'o' }), K.enum('Vary', ['Off', '1 bar', '2 bars', '3 bars', '4 bars'], 0, { color: 'o' }),
		K.enum('Rate', ['1/8', '1/8T', '1/16', '1/16T', '1/32'], 2, { color: 't' }), K.dial('Swing', 0.5, 0.75, 0.5, { color: 't' }), K.pct('Accent', 0.5, { color: 't' }), K.pct('Human', 0.1, { color: 't' }), K.int('Velocity', 1, 127, 100, { short: 'Vel', color: 'g' }),
		...[36, 38, 42, 46].map((n, i) => K.int('Note ' + (i + 1), 0, 127, n, { unit: 8, color: ['t', 'p', 'b', 'o'][i] }))
	],
	groups: [
		{ t: 'Groove', c: 'o', view: 300, head: [['Shape', 40], ['Learn', 38], ['Listen', 50]], rows: [['Target', 'Reach', 'Seed', 'Vary', 'Accent', 'Human']] },
		{ t: 'Time', c: 't', head: [['Sync', 34]], rows: [['Rate'], ['Swing'], ['Velocity']] },
		{ t: 'Lanes', c: 'p', out: 1, small: ['Lanes'], rows: [['Note 1', 'Note 2'], ['Note 3', 'Note 4']] }
	],
	B: { fad: ['Target', 'Reach', 'Swing', 'Accent', 'Human'], buttons: ['Rhythm', 'Take', 'Shuffle', 'Shape', 'Learn'], title: 'Groove meter' },
	actions: [['Rhythm', 'next'], ['Take', 'take'], ['Shuffle', 'shuffle']],
	banks: [['Groove', ['Target', 'Reach', 'Seed', 'Vary', 'Swing', 'Accent', 'Human', 'Rate']], ['Lanes', ['Note 1', 'Note 2', 'Note 3', 'Note 4', 'Velocity', 'Lanes', 'Listen', 'Shape']]],
	lp: { fad: [['Target', 'Reach'], ['Swing', 'Accent']], side: [{ toggle: 'Shape' }, { toggle: 'Learn' }, { press: 'next' }, { press: 'shuffle' }], grid: 'four lanes of 16 steps, two rows each' }
});
