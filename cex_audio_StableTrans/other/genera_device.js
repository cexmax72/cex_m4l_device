// genera_device.js - cex_audio_StableTrans. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_audio_StableTrans', p: 'ss', type: 'audio', engine: 'stabletrans.genexpr', fft: 2048, dry: 2560, buffers: [['disp', 10]], title: 'What stays and what changes',
	ctl: [
		K.db('Stable', -70, 12, 0, { color: 't', exp: 0.6, to: 'stb' }), K.tog('Stable On', 1, { text: 'Stable', to: 'son' }), K.db('Transient', -70, 12, 0, { short: 'Trans', color: 'o', exp: 0.6, to: 'trs' }), K.tog('Transient On', 1, { text: 'Trans', to: 'ton' }),
		K.ms('Time', 20, 1000, 120, { color: 'p', to: 'tim' }), K.int('Bands', 2, 80, 12, { color: 'p', to: 'wdt', exp: 2 }), K.dial('Sharp', 0.5, 6, 2, { color: 'p', exp: 1.5, to: 'shr' }), K.dial('Balance', -1, 1, 0, { color: 'p', to: 'bal' }),
		K.ms('Swell', 0, 3000, 0, { color: 'b', to: 'swl' }), K.ms('Tail', 0, 3000, 0, { color: 'b', to: 'dcy' }), K.pct('Mix', 1, { color: 'g', to: 'mix' }), K.level()
	],
	groups: [
		{ t: 'Split', c: 'p', view: 270, head: [['Stable On', 44], ['Transient On', 40]], rows: [['Stable', 'Transient', 'Time', 'Bands', 'Sharp', 'Balance']] },
		{ t: 'Shape', c: 'b', rows: [['Swell'], ['Tail'], []] },
		{ t: 'Out', out: 1, rows: [['Mix'], ['Level']] }
	],
	B: { fad: ['Stable', 'Transient', 'Balance', 'Time', 'Swell', 'Tail'], buttons: ['Stable On', 'Transient On'], title: 'Stable / Transient' },
	banks: [['Split', ['Stable', 'Transient', 'Time', 'Bands', 'Sharp', 'Balance', 'Swell', 'Tail']], ['Out', ['Stable On', 'Transient On', 'Mix', 'Level']]],
	lp: { fad: [['Stable', 'Transient'], ['Balance', 'Mix']], side: [{ toggle: 'Stable On' }, { toggle: 'Transient On' }] }
});
