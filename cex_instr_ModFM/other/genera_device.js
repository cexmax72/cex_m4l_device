// genera_device.js - cex_instr_ModFM. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_instr_ModFM', p: 'mf', type: 'instr', engine: 'modfm.genexpr', live: 3, title: 'FM made of moving formants',
	ctl: [
		...[500, 1500, 3000].map((f, i) => K.hz('Freq ' + (i + 1), 80, 12000, f, { color: 'p', to: 'f' + (i + 1) })), ...[1, 0.7, 0.3].map((f, i) => K.pct('Level ' + (i + 1), f, { color: 'p', to: 'l' + (i + 1) })),
		K.dial('Wide 1', 0.03, 1.5, 0.35, { exp: 2, color: 'p', to: 'b1' }), K.dial('Wide 2', 0.03, 1.5, 0.3, { exp: 2, color: 'p', to: 'b2' }), K.st('Shift', -36, 36, 0, { color: 't', to: 'shf' }), K.pct('Track', 0.15, { color: 't', to: 'trk' }), K.pct('Sub', 0.2, { color: 't', to: 'sub' }), K.pct('Breath', 0, { color: 't', to: 'bre' }),
		K.ms('E Decay', 10, 20000, 500, { short: 'E Dec', color: 'o', to: 'edc' }), K.dial('E Freq', -1, 1, 0.3, { short: 'E>Freq', color: 'o', to: 'efr' }), K.dial('E Wide', -1, 1, 0, { short: 'E>Wide', color: 'o', to: 'ebw' }), K.hz('L Rate', 0.02, 20, 0.3, { short: 'LFO', color: 'o', to: 'lra' }), K.dial('L Freq', -1, 1, 0.1, { short: 'L>Freq', color: 'o', to: 'lfr' }),
		K.pct('Detune', 0.1, { color: 'g', to: 'dtn' }), K.pct('Width', 0.5, { color: 'g', to: 'wid' }), ...K.amp(5, 700, 0.7, 400), ...K.play(), K.level()
	],
	groups: [
		{ t: 'Formants', c: 'p', view: 280, rows: [['Shift', 'Track', 'Sub', 'Breath', 'Wide 1', 'Wide 2']] },
		{ t: 'Freq · Level', c: 'p', rows: [['Freq 1', 'Level 1'], ['Freq 2', 'Level 2'], ['Freq 3', 'Level 3']] },
		{ t: 'Motion', c: 'o', rows: [['E Decay', 'E Freq'], ['E Wide', 'L Rate'], ['L Freq', 'Detune']] },
		{ t: 'Amp', c: 'b', rows: [['Attack', 'Decay'], ['Sustain', 'Release'], ['Coarse', 'Fine']] },
		{ t: 'Out', out: 1, small: ['Voices'], w: 146, rows: [['Width', 'Glide', 'Level']] }
	],
	B: { fad: ['Shift', 'Wide 1', 'Wide 2', 'E Freq', 'L Freq', 'Breath'], buttons: ['Shuffle'], title: 'Modified FM' },
	random: { 'Freq 1': [120, 1500], 'Freq 2': [400, 5000], 'Freq 3': [1200, 9000], 'Level 1': [0.5, 1], 'Level 2': [0.1, 1], 'Level 3': [0, 0.8], 'Wide 1': [0.05, 0.9], 'Wide 2': [0.05, 0.8], 'E Freq': [-0.5, 0.7], 'L Freq': [-0.4, 0.4], Breath: [0, 0.4] },
	banks: [['Formants', ['Freq 1', 'Freq 2', 'Freq 3', 'Shift', 'Level 1', 'Level 2', 'Level 3', 'Track']], ['Shape', ['Wide 1', 'Wide 2', 'Sub', 'Breath', 'E Decay', 'E Freq', 'E Wide', 'Detune']], ['Motion · Out', ['L Rate', 'L Freq', 'Width', 'Glide', 'Voices', 'Coarse', 'Fine', 'Level']], ['Amp', ['Attack', 'Decay', 'Sustain', 'Release']]],
	lp: { fad: [['Shift', 'Wide 1'], ['E Freq', 'L Freq']], side: [null, null, null, { press: 'scatter' }] }
});
