// genera_device.js - cex_instr_MeshDrum. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
build({
	name: 'cex_instr_MeshDrum', p: 'ms', type: 'instr', engine: 'mesh.genexpr', live: 3, title: 'Skin made of a net of points',
	ctl: [
		K.menu('Shape', ['Square', 'Round', 'Long'], 1, { to: 'frm' }),
		K.pct('Position X', 0.35, { short: 'Pos X', color: 'o', to: 'psx' }), K.pct('Position Y', 0.4, { short: 'Pos Y', color: 'o', to: 'psy' }), K.pct('Hard', 0.5, { color: 'o', to: 'hrd' }), K.pct('Random', 0.1, { color: 'o', to: 'rnd' }),
		K.ms('Decay', 30, 12000, 900, { color: 'b', to: 'dcy' }), K.pct('Damp', 0.3, { color: 'b', to: 'dmp' }), K.pct('Tension', 0.3, { color: 'b', to: 'ten' }), K.tog('Choke', 0, { to: 'cho' }),
		K.pct('Skin', 0.25, { color: 'p', to: 'ski' }), K.ms('Skin Dec', 3, 1000, 60, { color: 'p', to: 'skd' }), K.pct('Skin Tone', 0.5, { short: 'S Tone', color: 'p', to: 'skt' }), K.pct('Wires', 0, { color: 'p', to: 'snr' }),
		K.pct('Width', 0.6, { color: 'g', to: 'wid' }), K.pct('Drive', 0, { color: 'g', to: 'drv' }), K.int('Coarse', -24, 24, 0, { unit: 7, color: 't' }), K.int('Fine', -100, 100, 0, { color: 't' }), K.level()
	],
	groups: [
		{ t: 'Skin', c: 'b', view: 290, head: [['Shape', 60], ['Choke', 42]], rows: [['Decay', 'Damp', 'Tension', 'Coarse', 'Fine']] },
		{ t: 'Hit', c: 'o', rows: [['Position X', 'Position Y'], ['Hard', 'Random'], []] },
		{ t: 'Noise', c: 'p', rows: [['Skin', 'Skin Dec'], ['Skin Tone', 'Wires'], []] },
		{ t: 'Out', out: 1, rows: [['Width', 'Drive'], ['Level']] }
	],
	B: { pick: 'Shape', fad: ['Hard', 'Decay', 'Damp', 'Tension', 'Skin', 'Wires'], buttons: ['Shuffle', 'Choke'], title: 'Mesh drum' },
	random: { Shape: [0, 2], 'Position X': [0.05, 0.95], 'Position Y': [0.05, 0.95], Hard: [0, 1], Decay: [80, 5000], Damp: [0, 0.9], Tension: [0, 1], Skin: [0, 0.8], 'Skin Dec': [5, 300], 'Skin Tone': [0, 1], Wires: [0, 0.6] },
	banks: [['Hit', ['Position X', 'Position Y', 'Hard', 'Random', 'Decay', 'Damp', 'Tension', 'Shape']], ['Noise · Out', ['Skin', 'Skin Dec', 'Skin Tone', 'Wires', 'Width', 'Drive', 'Choke', 'Level']], ['Pitch', ['Coarse', 'Fine']]],
	lp: { top: 'Shape', fad: [['Position X', 'Hard'], ['Decay', 'Tension']], side: [{ toggle: 'Choke' }, null, null, { press: 'scatter' }] }
});
