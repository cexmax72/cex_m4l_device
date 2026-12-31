// genera_device.js - cex_instr_Glisson. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_instr_Glisson', p: 'gs', type: 'instr', engine: 'glisson.genexpr', live: 3, title: 'Clouds of sliding grains',
	ctl: [
		K.menu('Way', ['Up', 'Down', 'Random', 'In', 'Out'], 3, { to: 'way' }), K.menu('Shape', ['Bell', 'Strike', 'Swell'], 0, { to: 'shp' }),
		K.dial('Density', 0.5, 400, 24, { exp: 3, color: 'p', units: '%.1f /s', to: 'dens' }), K.ms('Duration', 4, 2000, 120, { color: 'p', to: 'dur' }), K.pct('Jitter', 0.6, { color: 'p', to: 'jit' }),
		K.dial('Depth', 0, 4, 1, { exp: 1.5, color: 'p', units: '%.2f oct', to: 'dep' }), K.dial('Scatter', 0, 3, 0.3, { exp: 2, color: 'p', units: '%.2f oct', to: 'sct' }), K.pct('Bright', 0.3, { color: 'p', to: 'bri' }), K.pct('Width', 0.7, { color: 'g', to: 'wid' }),
		K.tog('Octaves', 0, { to: 'qnt' }),
		K.ms('E Decay', 10, 20000, 600, { short: 'E Dec', color: 'o', to: 'edc' }), K.dial('E Density', -1, 1, 0, { short: 'E>Dens', color: 'o', to: 'den' }), K.dial('E Depth', -1, 1, 0, { short: 'E>Depth', color: 'o', to: 'ded' }),
		...K.amp(60, 800, 0.8, 900), ...K.play(), K.level()
	],
	groups: [
		{ t: 'Cloud', c: 'p', view: 230, head: [['Octaves', 52]], rows: [[[84, 'Way', 'Shape'], 'Density', 'Duration', 'Jitter']] },
		{ t: 'Slide', c: 'p', rows: [['Depth', 'Scatter'], ['Bright', 'Width'], []] },
		{ t: 'Envelope', c: 'o', rows: [['E Decay'], ['E Density'], ['E Depth']] },
		{ t: 'Amp', c: 'b', rows: [['Attack', 'Decay'], ['Sustain', 'Release'], ['Coarse', 'Fine']] },
		{ t: 'Out', out: 1, small: ['Voices'], rows: [['Glide', 'Level']] }
	],
	B: { pick: 'Way', fad: ['Density', 'Depth', 'Duration', 'Scatter', 'Bright'], buttons: ['Shuffle', 'Octaves'], title: 'Glisson cloud' },
	random: { Way: [0, 4], Shape: [0, 2], Density: [2, 200], Duration: [15, 700], Depth: [0.1, 3], Scatter: [0, 1.5], Bright: [0, 1], Jitter: [0, 1], 'E Depth': [-0.6, 0.8] },
	banks: [['Cloud', ['Way', 'Density', 'Duration', 'Jitter', 'Depth', 'Scatter', 'Bright', 'Width']], ['Env · Amp', ['E Decay', 'E Density', 'E Depth', 'Shape', 'Attack', 'Decay', 'Sustain', 'Release']], ['Out', ['Voices', 'Coarse', 'Fine', 'Glide', 'Octaves', 'Level']]],
	lp: { top: 'Way', fad: [['Density', 'Depth'], ['Duration', 'Scatter']], side: [{ toggle: 'Octaves', it: 'Octaves' }, null, null, { press: 'scatter' }] }
});
