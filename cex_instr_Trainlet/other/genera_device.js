// genera_device.js - cex_instr_Trainlet. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_instr_Trainlet', p: 'tl', type: 'instr', engine: 'trainlet.genexpr', live: 3, title: 'Particles made of impulses',
	ctl: [
		K.menu('Shape', ['Strike', 'Bell', 'Swell'], 0, { to: 'shp' }), K.tog('Sync', 0, { to: 'syn' }),
		K.hz('Rate', 0.1, 200, 14, { color: 'o', to: 'rat', swap: ['Sync', 0] }), K.div('Div', 3, { short: 'Rate', color: 'o', to: 'dvb', swap: ['Sync', 1] }),
		K.ms('Duration', 4, 2000, 80, { color: 'o', to: 'dur' }), K.pct('Jitter', 0.3, { color: 'o', to: 'jit' }),
		K.int('Harmonics', 1, 64, 16, { short: 'Harm', color: 'p', to: 'hrm', exp: 2 }), K.int('Low', 1, 16, 1, { color: 'p', to: 'lowh' }), K.dial('Chroma', 0, 1.5, 0.85, { color: 'p', to: 'chr' }), K.dial('E Chroma', -1, 1, 0.1, { short: 'E>Chr', color: 'o', to: 'ech' }),
		K.pct('Scatter', 0.3, { color: 't', to: 'sct' }), K.dial('Link', -1, 1, 0, { color: 't', to: 'lnk' }), K.pct('Link Pan', 0.5, { color: 't', to: 'lsp' }), K.pct('Width', 0.6, { color: 'g', to: 'wid' }),
		K.ms('E Decay', 10, 20000, 700, { short: 'E Dec', color: 'o', to: 'edc' }), K.dial('E Rate', -1, 1, 0, { short: 'E>Rate', color: 'o', to: 'erh' }),
		...K.amp(5, 900, 0.8, 700), ...K.play(), K.level()
	],
	groups: [
		{ t: 'Trainlet', c: 'p', view: 230, head: [['Shape', 56]], rows: [['Harmonics', 'Low', 'Chroma', 'E Chroma']] },
		{ t: 'Cloud', c: 'o', head: [['Sync', 34]], rows: [['Rate|Div', 'Duration'], ['Jitter', 'E Rate'], ['E Decay']] },
		{ t: 'Link', c: 't', rows: [['Scatter', 'Link'], ['Link Pan', 'Width'], []] },
		{ t: 'Amp', c: 'b', rows: [['Attack', 'Decay'], ['Sustain', 'Release'], ['Coarse', 'Fine']] },
		{ t: 'Out', out: 1, small: ['Voices'], rows: [['Glide', 'Level']] }
	],
	B: { pick: 'Shape', fad: ['Rate', 'Duration', 'Chroma', 'Scatter', 'Link'], buttons: ['Shuffle', 'Sync'], title: 'Trainlet' },
	random: { Shape: [0, 2], Rate: [2, 80], Duration: [10, 600], Harmonics: [2, 48], Low: [1, 8], Chroma: [0.5, 1.2], Scatter: [0, 1], Link: [-1, 1], 'E Chroma': [-0.5, 0.5], Jitter: [0, 0.8] },
	banks: [['Trainlet', ['Harmonics', 'Low', 'Chroma', 'E Chroma', 'Rate', 'Duration', 'Jitter', 'Shape']], ['Link', ['Scatter', 'Link', 'Link Pan', 'Width', 'E Decay', 'E Rate', 'Sync', 'Div']], ['Amp · Out', ['Attack', 'Decay', 'Sustain', 'Release', 'Coarse', 'Fine', 'Glide', 'Level']]],
	lp: { top: 'Shape', fad: [['Harmonics', 'Chroma'], ['Rate', 'Scatter']], side: [{ toggle: 'Sync' }, null, null, { press: 'scatter' }] }
});
