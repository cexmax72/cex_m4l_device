// genera_device.js - cex_instr_CrossFM. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_instr_CrossFM', p: 'xf', type: 'instr', engine: 'crossfm.genexpr', live: 3, title: 'Two sines that modulate each other',
	ctl: [
		K.dial('Ratio A', 0.25, 16, 1, { exp: 3, color: 'p', units: '%.2f', to: 'ra1' }), K.dial('Ratio B', 0.25, 16, 2, { exp: 3, color: 'p', units: '%.2f', to: 'ra2' }), K.int('Detune', -100, 100, 0, { color: 'p', units: '%.0f ct', to: 'fin' }), K.tog('Whole', 1, { text: 'Whole' }),
		K.pct('A>B', 0.45, { color: 'o', to: 'iab' }), K.pct('B>A', 0.15, { color: 'o', to: 'iba' }), K.pct('A>A', 0, { color: 'o', to: 'iaa' }), K.pct('B>B', 0, { color: 'o', to: 'ibb' }),
		K.pct('Smooth', 0.3, { color: 'g', to: 'smo' }), K.pct('Key Track', 0.4, { short: 'Track', color: 'g', to: 'trk' }), K.pct('Mix', 0.6, { short: 'A / B', color: 't', to: 'mix' }), K.pct('Width', 0.4, { color: 'g', to: 'wid' }),
		K.ms('E Decay', 10, 20000, 700, { short: 'E Dec', color: 'o', to: 'edc' }), K.dial('E Index', -1, 1, 0.4, { short: 'E>Ind', color: 'o', to: 'eid' }), K.hz('L Rate', 0.02, 20, 0.2, { short: 'LFO', color: 'o', to: 'lra' }), K.pct('L Index', 0, { short: 'L>Ind', color: 'o', to: 'ldp' }),
		...K.amp(4, 900, 0.7, 500), ...K.play(), K.level()
	].filter(c => c[0] !== 'Whole'),
	groups: [
		{ t: 'Cross FM', c: 'p', view: 236, rows: [['Ratio A', 'Ratio B', 'Detune', 'Mix', 'Width']] },
		{ t: 'Arrows', c: 'o', rows: [['A>B', 'B>A'], ['A>A', 'B>B'], ['Smooth', 'Key Track']] },
		{ t: 'Motion', c: 'o', rows: [['E Decay', 'E Index'], ['L Rate', 'L Index'], []] },
		{ t: 'Amp', c: 'b', rows: [['Attack', 'Decay'], ['Sustain', 'Release'], ['Coarse', 'Fine']] },
		{ t: 'Out', out: 1, small: ['Voices'], rows: [['Glide', 'Level']] }
	],
	B: { fad: ['A>B', 'B>A', 'A>A', 'B>B', 'Mix', 'E Index'], buttons: ['Shuffle'], title: 'Cross FM' },
	random: { 'Ratio A': [0.5, 6], 'Ratio B': [0.5, 9], 'A>B': [0, 0.9], 'B>A': [0, 0.8], 'A>A': [0, 0.6], 'B>B': [0, 0.6], 'E Index': [-0.5, 0.8], Mix: [0.1, 0.9] },
	banks: [['Arrows', ['A>B', 'B>A', 'A>A', 'B>B', 'Ratio A', 'Ratio B', 'Detune', 'Mix']], ['Motion', ['E Decay', 'E Index', 'L Rate', 'L Index', 'Smooth', 'Key Track', 'Width', 'Glide']], ['Amp · Out', ['Attack', 'Decay', 'Sustain', 'Release', 'Voices', 'Coarse', 'Fine', 'Level']]],
	lp: { fad: [['A>B', 'B>A'], ['A>A', 'B>B']], side: [null, null, null, { press: 'scatter' }] }
});
