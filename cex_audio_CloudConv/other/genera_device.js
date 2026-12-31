// genera_device.js - cex_audio_CloudConv. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_audio_CloudConv', p: 'cc', type: 'audio', engine: 'cloudconv.genexpr', live: 1, title: 'The track inside a cloud of grains',
	ctl: [
		K.menu('Envelope', ['Flat', 'Fall', 'Rise', 'Arch'], 1, { to: 'env' }), K.ms('Size', 20, 9000, 1500, { color: 't', to: 'siz' }), K.int('Grains', 2, 64, 32, { color: 't', to: 'num', exp: 1.5 }), K.ms('Pre Delay', 0, 1000, 0, { short: 'Pre', color: 't', to: 'prd' }), K.pct('Evolve', 0.2, { color: 't', to: 'evo' }),
		K.ms('Grain', 2, 1500, 50, { color: 'p', to: 'grn' }), K.hz('Centre', 60, 8000, 900, { color: 'p', to: 'cnt' }), K.dial('Spread', 0, 8, 3, { color: 'p', units: '%.1f oct', to: 'spr' }), K.tog('Harmonic', 0, { to: 'har' }),
		K.pct('Feedback', 0, { short: 'Feedb', color: 'o', to: 'fbk' }), K.pct('Dark', 0, { color: 'o', to: 'cub' }), K.tog('Freeze', 0, { text: 'Stop In', to: 'frz' }), K.pct('Width', 0.9, { color: 'g', to: 'wid' }), K.pct('Mix', 0.4, { color: 'g', to: 'mix' }), K.level()
	],
	groups: [
		{ t: 'Cloud', c: 't', view: 270, head: [['Envelope', 50], ['Harmonic', 54]], rows: [['Size', 'Grains', 'Pre Delay', 'Evolve']] },
		{ t: 'Grains', c: 'p', rows: [['Grain'], ['Centre'], ['Spread']] },
		{ t: 'Loop', c: 'o', head: [['Freeze', 46]], rows: [['Feedback'], ['Dark'], []] },
		{ t: 'Out', out: 1, rows: [['Width', 'Mix'], ['Level']] }
	],
	B: { pick: 'Envelope', fad: ['Size', 'Grains', 'Grain', 'Spread', 'Feedback', 'Mix'], buttons: ['Shuffle', 'Harmonic', 'Freeze'], title: 'Cloud convolver' },
	random: { Envelope: [0, 3], Size: [60, 6000], Grains: [4, 64], Grain: [4, 700], Centre: [150, 4000], Spread: [0.5, 7], Evolve: [0, 0.8], Feedback: [0, 0.6], Dark: [0, 0.6] },
	banks: [['Cloud', ['Size', 'Grains', 'Pre Delay', 'Evolve', 'Grain', 'Centre', 'Spread', 'Envelope']], ['Loop · Out', ['Feedback', 'Dark', 'Harmonic', 'Freeze', 'Width', 'Mix', 'Level']]],
	lp: { top: 'Envelope', fad: [['Size', 'Grains'], ['Grain', 'Mix']], side: [{ toggle: 'Harmonic' }, { toggle: 'Freeze' }, null, { press: 'scatter' }] }
});
