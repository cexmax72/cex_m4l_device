// genera_device.js - cex_midi_Density. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_midi_Density', p: 'dm', type: 'midi', title: 'Voices x time, with chance densities',
	ctl: [
		K.tog('Sync', 1), K.menu('Pitch', ['Scale', 'Chrom', 'Drums'], 0), K.tog('Grid', 0, { text: 'Grid' }),
		K.dial('Mean', 0.1, 2.5, 0.6, { color: 'p' }), K.dial('Events', 0.25, 8, 2, { exp: 2, color: 'p' }), K.pct('Evolve', 0.1, { color: 'p' }), K.int('Seed', 0, 999, 1, { color: 'p' }),
		K.enum('Cell', ['1/8', '1/4', '1/2', '1 bar', '2 bars', '4 bars'], 3, { color: 't' }), K.dial('Length', 0.02, 4, 0.4, { exp: 3, color: 't' }),
		K.int('Base', 0, 6, 2, { short: 'Octave', color: 'b' }), K.dial('Span', 1, 7, 4, { color: 'b', units: '%.1f oct' }), K.pct('Mix', 0.2, { short: 'Overlap', color: 'b' }), K.int('Velocity', 1, 127, 95, { short: 'Vel', color: 'g' }), K.pct('Vel Rnd', 0.5, { color: 'g' })
	],
	groups: [
		{ t: 'Density', c: 'p', view: 280, head: [['Sync', 34], ['Grid', 34]], rows: [['Mean', 'Events', 'Evolve', 'Seed', 'Cell', 'Length']] },
		{ t: 'Velocity', c: 'g', rows: [['Velocity'], ['Vel Rnd'], []] },
		{ t: 'Pitch', c: 'b', out: 1, small: ['Pitch'], rows: [['Base', 'Span'], ['Mix']] }
	],
	B: { pick: 'Pitch', fad: ['Mean', 'Events', 'Length', 'Evolve', 'Span'], buttons: ['New', 'Shuffle', 'Clear'], title: 'Density matrix' },
	actions: [['New', 'fill'], ['Shuffle', 'shuffle'], ['Clear', 'clear']],
	banks: [['Density', ['Mean', 'Events', 'Evolve', 'Seed', 'Cell', 'Length', 'Velocity', 'Vel Rnd']], ['Pitch', ['Base', 'Span', 'Mix', 'Pitch', 'Grid', 'Sync']]],
	lp: { top: 'Pitch', fad: [['Mean', 'Events'], ['Length', 'Evolve']], side: [{ toggle: 'Sync' }, { toggle: 'Grid' }, { press: 'fill' }, { press: 'shuffle' }], grid: 'the matrix: voices x cells, each press one event more' }
});
