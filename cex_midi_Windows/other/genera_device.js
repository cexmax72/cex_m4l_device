// genera_device.js - cex_midi_Windows. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_Windows', p: 'tw', type: 'midi', title: 'Free notes inside windows of seconds',
	ctl: [
		K.tog('Sync', 1, { text: 'Play' }), K.menu('Notes', ['Scale', 'Fifths', 'Harmon', 'Chrom'], 0),
		K.dial('Cycle', 4, 600, 40, { exp: 3, color: 'p', units: '%.0f s' }), K.int('Voices', 1, 8, 5, { color: 'p' }), K.pct('Window', 0.25, { color: 'p' }), K.dial('Hold', 0.02, 0.95, 0.3, { short: 'Length', color: 'p' }), K.pct('Rests', 0.1, { color: 'p' }),
		K.pct('Change', 0.5, { color: 'o' }), K.int('Seed', 0, 999, 2, { color: 'o' }), K.int('Base', 0, 6, 3, { short: 'Octave', color: 'b' }), K.dial('Span', 0.5, 6, 2.5, { color: 'b', units: '%.1f oct' }), K.int('Velocity', 1, 127, 80, { short: 'Vel', color: 'g' }), K.pct('Vel Rnd', 0.4, { color: 'g' })
	],
	groups: [
		{ t: 'Windows', c: 'p', view: 310, head: [['Notes', 56], ['Sync', 34]], rows: [['Cycle', 'Voices', 'Window', 'Hold', 'Rests']] },
		{ t: 'Chance', c: 'o', rows: [['Change'], ['Seed'], ['Vel Rnd']] },
		{ t: 'Pitch', c: 'b', out: 1, rows: [['Base', 'Span'], ['Velocity']] }
	],
	B: { pick: 'Notes', fad: ['Cycle', 'Window', 'Hold', 'Rests', 'Change'], buttons: ['Shuffle'], title: 'Time windows' },
	actions: [['Shuffle', 'shuffle']],
	banks: [['Windows', ['Cycle', 'Voices', 'Window', 'Hold', 'Rests', 'Change', 'Seed', 'Notes']], ['Pitch', ['Base', 'Span', 'Velocity', 'Vel Rnd', 'Sync']]],
	lp: { top: 'Notes', fad: [['Cycle', 'Hold'], ['Window', 'Rests']], side: [{ toggle: 'Sync' }, null, null, { press: 'shuffle' }], grid: 'rows = voices, columns = time: a pad moves the window there' }
});
