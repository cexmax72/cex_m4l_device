// genera_device.js - cex_midi_Duel. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_Duel', p: 'du', type: 'midi', title: 'Two players and a table of points',
	ctl: [
		K.menu('Play', ['A + B', 'Only A', 'Only B'], 0), K.tog('Sync', 1),
		K.enum('Turn', ['1/4', '1/2', '1 bar', '2 bars'], 1, { color: 't' }), K.pct('Skill', 0.6, { color: 't' }), K.pct('Overlap', 0.2, { color: 't' }), K.int('Seed', 0, 999, 3, { color: 't' }), K.dial('Gate', 0.05, 1.5, 0.6, { color: 't' }), K.pct('Contrast', 0.5, { color: 't' }),
		K.int('Oct A', 0, 6, 4, { color: 'p' }), K.int('Vel A', 1, 127, 100, { color: 'p' }), K.int('Oct B', 0, 6, 2, { color: 'o' }), K.int('Vel B', 1, 127, 100, { color: 'o' })
	],
	groups: [
		{ t: 'Duel', c: 't', view: 310, head: [['Play', 54], ['Sync', 34]], rows: [['Turn', 'Skill', 'Overlap', 'Seed', 'Gate', 'Contrast']] },
		{ t: 'Players', c: 'p', out: 1, rows: [['Oct A', 'Vel A'], ['Oct B', 'Vel B']] }
	],
	B: { dials: ['Oct A', 'Oct B'], fad: ['Skill', 'Overlap', 'Gate'], buttons: ['Shuffle'], title: 'Duel' },
	actions: [['Shuffle', 'shuffle']],
	banks: [['Duel', ['Turn', 'Skill', 'Overlap', 'Seed', 'Gate', 'Contrast', 'Play', 'Sync']], ['Players', ['Oct A', 'Vel A', 'Oct B', 'Vel B']]],
	lp: { top: 'Play', fad: [['Skill', 'Overlap'], ['Gate', 'Contrast']], side: [{ toggle: 'Sync' }, null, null, { press: 'shuffle' }], grid: '6 x 6 = the table; row 7 next tactic of B, row 8 of A; column 8 who plays' }
});
