// genera_device.js - cex_audio_SpecDyn. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_audio_SpecDyn', p: 'sd', type: 'audio', engine: 'specdyn.genexpr', fft: 2048, side: true, buffers: [['disp', 10]], title: 'Gate and compressor for every band',
	ctl: [
		K.menu('Mode', ['Gate', 'Comp', 'Lift', 'Under'], 0, { to: 'mode' }), K.menu('Source', ['Line', 'Average', 'Side'], 0, { to: 'src' }),
		K.db('Threshold', -90, 0, -48, { short: 'Thresh', color: 'o', to: 'thr' }), K.db('Offset', -36, 36, 0, { color: 'o', to: 'ofs' }), K.dial('Tilt', -12, 12, -3, { color: 'o', units: '%.1f dB/o', to: 'tlt' }),
		K.dial('Ratio', 1, 20, 4, { exp: 2.5, color: 'p', units: '%.1f', to: 'rto' }), K.dial('Range', 0, 90, 40, { color: 'p', units: '%.0f dB', to: 'rng' }), K.pct('Smooth', 0.3, { color: 'p', to: 'smo' }),
		K.ms('Attack', 1, 2000, 10, { color: 'b', to: 'atk' }), K.ms('Release', 5, 10000, 150, { color: 'b', to: 'rls' }), K.ms('Average T', 20, 20000, 1000, { short: 'Avg', color: 'b', to: 'avt' }),
		K.tog('Hold', 0, { to: 'hld' }), K.tog('Delta', 0, { to: 'dlt' }), K.db('Makeup', -12, 24, 0, { color: 'g', to: 'mak' }), K.pct('Mix', 1, { color: 'g', to: 'mix' }), K.level()
	],
	groups: [
		{ t: 'Spectrum', c: 't', view: 280, head: [['Mode', 54], ['Source', 62]], rows: [['Threshold', 'Offset', 'Tilt', 'Ratio', 'Range', 'Smooth']] },
		{ t: 'Time', c: 'b', head: [['Hold', 34]], rows: [['Attack'], ['Release'], ['Average T']] },
		{ t: 'Side in', c: 'g', w: 96, small: ['rtype', 'rchan', 'Delta'], rows: [] },
		{ t: 'Out', out: 1, rows: [['Makeup', 'Mix'], ['Level']] }
	],
	B: { pick: 'Mode', fad: ['Threshold', 'Offset', 'Ratio', 'Range', 'Release', 'Mix'], buttons: ['Hold', 'Delta'], title: 'Spectral dynamics' },
	banks: [['Dynamics', ['Threshold', 'Offset', 'Tilt', 'Ratio', 'Range', 'Smooth', 'Mode', 'Source']], ['Time · Out', ['Attack', 'Release', 'Average T', 'Hold', 'Delta', 'Makeup', 'Mix', 'Level']]],
	lp: { top: 'Mode', fad: [['Threshold', 'Ratio'], ['Release', 'Mix']], side: [{ toggle: 'Hold' }, { toggle: 'Delta' }] }
});
