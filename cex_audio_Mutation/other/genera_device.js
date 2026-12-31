// genera_device.js - cex_audio_Mutation. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_audio_Mutation', p: 'mu', type: 'audio', engine: 'mutation.genexpr', fft: 2048, side: true, buffers: [['disp', 10]], title: 'From one spectrum to another',
	ctl: [
		K.menu('Mode', ['Blend', 'Signed', 'Unsign', 'Irreg', 'Irr Uns', 'Swap', 'Max', 'Min'], 0, { to: 'mode' }), K.pct('Mutate', 0.5, { color: 'o', to: 'amt' }), K.dial('Tilt', -1, 1, 0, { color: 'o', to: 'tlt' }), K.pct('Phase', 0.5, { color: 'o', to: 'phs' }),
		K.int('Clump', 1, 128, 4, { color: 'p', to: 'clm', exp: 2.5 }), K.pct('Change', 0.3, { color: 'p', to: 'rte' }), K.pct('Hold', 0.9, { color: 'p', to: 'prs' }),
		K.db('Side Gain', -24, 24, 0, { short: 'Side', color: 'g', to: 'gnb' }), K.tog('Match', 1, { to: 'lnk' }), K.pct('Mix', 1, { color: 'g', to: 'mix' }), K.level()
	],
	groups: [
		{ t: 'Mutation', c: 'o', view: 280, head: [['Mode', 58]], rows: [['Mutate', 'Tilt', 'Phase', 'Clump', 'Change', 'Hold']] },
		{ t: 'Other track', c: 'p', w: 100, small: ['rtype', 'rchan', 'Match'], rows: [['Side Gain']] },
		{ t: 'Out', out: 1, rows: [['Mix'], ['Level']] }
	],
	B: { pick: 'Mode', fad: ['Mutate', 'Tilt', 'Clump', 'Change', 'Hold', 'Mix'], buttons: ['Shuffle', 'Match'], title: 'Spectral mutation' },
	random: { Mode: [0, 7], Mutate: [0.2, 0.8], Tilt: [-1, 1], Clump: [1, 64], Change: [0, 1], Hold: [0.3, 1], Phase: [0, 1] },
	banks: [['Mutation', ['Mutate', 'Tilt', 'Phase', 'Clump', 'Change', 'Hold', 'Mode', 'Side Gain']], ['Out', ['Match', 'Mix', 'Level']]],
	lp: { top: 'Mode', fad: [['Mutate', 'Tilt'], ['Clump', 'Mix']], side: [{ toggle: 'Match' }, null, null, { press: 'scatter' }] }
});
