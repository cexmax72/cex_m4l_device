// genera_device.js - cex_audio_ChaosIn. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_audio_ChaosIn', p: 'ci', type: 'audio', engine: 'chaosin.genexpr', live: 3, title: 'The track inside a Lorenz attractor',
	ctl: [
		K.menu('Mode', ['Ring', 'Voice', 'Filter', 'Delay'], 2, { to: 'mode' }), K.menu('Push To', ['X', 'Y', 'Z'], 0, { to: 'pto' }),
		K.hz('Speed', 0.05, 2000, 3, { color: 'p', to: 'spd' }), K.pct('Push', 0.3, { color: 'p', to: 'psh' }), K.dial('Follow', -1, 1, 0, { color: 'p', to: 'flw' }), K.dial('Rho', 5, 90, 28, { color: 'p', units: '%.1f', to: 'rho' }), K.dial('Sigma', 1, 30, 10, { color: 'p', units: '%.1f', to: 'sig' }), K.dial('Beta', 0.3, 8, 2.667, { color: 'p', units: '%.2f', to: 'bta' }),
		K.pct('Depth', 0.6, { color: 'o', to: 'dpt' }), K.pct('Smooth', 0.1, { color: 'o', to: 'smo' }), K.hz('Freq', 40, 12000, 900, { color: 'b', to: 'frq' }), K.pct('Reso', 0.4, { color: 'b', to: 'res' }), K.ms('Time', 1, 1500, 80, { color: 'b', to: 'dly' }), K.dial('Feedback', 0, 0.98, 0.2, { short: 'Feedb', color: 'b', to: 'fbk' }),
		K.pct('Width', 0.7, { color: 'g', to: 'wid' }), K.pct('Mix', 0.7, { color: 'g', to: 'mix' }), K.level()
	],
	groups: [
		{ t: 'Attractor', c: 'p', view: 270, head: [['Mode', 50], ['Push To', 34]], rows: [['Speed', 'Push', 'Follow', 'Rho', 'Sigma', 'Beta']] },
		{ t: 'Amount', c: 'o', rows: [['Depth'], ['Smooth'], []] },
		{ t: 'Filter · Delay', c: 'b', rows: [['Freq', 'Reso'], ['Time', 'Feedback'], []] },
		{ t: 'Out', out: 1, rows: [['Width', 'Mix'], ['Level']] }
	],
	B: { pick: 'Mode', fad: ['Speed', 'Push', 'Rho', 'Depth', 'Feedback', 'Mix'], buttons: ['Shuffle'], title: 'Chaos input' },
	random: { Mode: [0, 3], Speed: [0.2, 400], Push: [0, 0.9], Rho: [14, 60], Sigma: [5, 20], Beta: [1, 5], Depth: [0.3, 1], Freq: [200, 4000], Reso: [0, 0.8], Time: [2, 500], Feedback: [0, 0.8] },
	banks: [['Attractor', ['Speed', 'Push', 'Follow', 'Rho', 'Sigma', 'Beta', 'Depth', 'Mode']], ['Filter · Delay', ['Freq', 'Reso', 'Time', 'Feedback', 'Smooth', 'Width', 'Mix', 'Level']]],
	lp: { top: 'Mode', fad: [['Speed', 'Push'], ['Rho', 'Depth']], side: [null, null, null, { press: 'scatter' }] }
});
