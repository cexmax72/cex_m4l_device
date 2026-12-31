// genera_device.js - cex_instr_Transient. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_instr_Transient', p: 'tr', type: 'instr', engine: 'transient.genexpr', live: 3, title: 'A drawn click, cloned until it is a tone',
	table: { n: 64, size: 2048 }, buffers: [['tab', 100]],
	ctl: [
		K.ms('Duration', 0.3, 500, 12, { color: 'p', to: 'dur' }), K.pct('Dur Track', 0.3, { short: 'Track', color: 'p', to: 'dtr' }), K.pct('Vary', 0.1, { color: 'p', to: 'var' }), K.tog('Flip', 0, { to: 'alt' }),
		K.tog('Tone', 1, { to: 'toneon' }), K.tog('Sync', 0, { to: 'syn' }), K.hz('Rate', 0.2, 200, 8, { color: 'o', to: 'rat', swap: ['Sync', 0] }), K.div('Div', 3, { short: 'Rate', color: 'o', to: 'dvb', swap: ['Sync', 1] }),
		K.ms('Rise', 1, 20000, 600, { color: 'o', to: 'ris' }), K.pct('Curve', 0.5, { color: 'o', to: 'crv' }), K.int('Clones', 0, 128, 0, { color: 'o', to: 'clo', exp: 2 }), K.pct('Jitter', 0, { color: 'o', to: 'jit' }),
		K.dial('Step', -2, 2, 0, { color: 'o', units: '%.2f st', to: 'psp' }), K.pct('Width', 0.5, { color: 'g', to: 'wid' }), ...K.amp(1, 900, 0.8, 300), ...K.play(), K.level()
	],
	groups: [
		{ t: 'Click', c: 'p', view: 260, head: [['Flip', 32]], rows: [['Duration', 'Dur Track', 'Vary', 'Width']] },
		{ t: 'Clones', c: 'o', head: [['Tone', 34], ['Sync', 34]], rows: [['Rate|Div', 'Rise', 'Curve'], ['Clones', 'Jitter', 'Step'], []] },
		{ t: 'Amp', c: 'b', rows: [['Attack', 'Decay'], ['Sustain', 'Release'], ['Coarse', 'Fine']] },
		{ t: 'Out', out: 1, small: ['Voices'], rows: [['Glide', 'Level']] }
	],
	B: { fad: ['Rate', 'Rise', 'Duration', 'Vary', 'Jitter'], buttons: ['Shuffle', 'Tone', 'Flip'], title: 'Draw the click' },
	random: { Duration: [1, 80], Rate: [2, 40], Rise: [20, 4000], Curve: [0, 1], Vary: [0, 0.5], Jitter: [0, 0.4] },
	banks: [['Click', ['Duration', 'Dur Track', 'Vary', 'Rate', 'Rise', 'Curve', 'Clones', 'Jitter']], ['Clones', ['Step', 'Width', 'Tone', 'Flip', 'Sync', 'Div', 'Glide', 'Voices']], ['Amp · Out', ['Attack', 'Decay', 'Sustain', 'Release', 'Coarse', 'Fine', 'Level']]],
	lp: { fad: [['Rate', 'Rise'], ['Duration', 'Vary']], side: [{ toggle: 'Tone' }, null, null, { press: 'scatter' }] }
});
