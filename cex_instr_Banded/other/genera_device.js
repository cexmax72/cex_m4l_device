// genera_device.js - cex_instr_Banded. Usage: node genera_device.js (see kit/kit.js)
'use strict';
const { build, K } = require('../../kit/kit.js');
const M = ['Bar', 'Marimba', 'Glass', 'Bowl', 'String'];
build({
	name: 'cex_instr_Banded', p: 'bd', type: 'instr', engine: 'banded.genexpr', live: 3, title: 'Bars, glasses and bowls, struck or bowed',
	ctl: [
		K.menu('Material', M, 0, { to: 'mat' }), K.menu('To', M, 3, { to: 'mt2' }), K.pct('Morph', 0, { color: 'b', to: 'mor' }), K.dial('Inharm', -0.5, 1, 0, { color: 'b', to: 'inh' }),
		K.ms('Decay T', 50, 20000, 3000, { short: 'Decay', color: 'b', to: 'dcy' }), K.pct('Damp', 0.4, { color: 'b', to: 'dmp' }), K.tog('Choke', 1, { to: 'chk' }),
		K.pct('Strike', 0.8, { color: 'o', to: 'stk' }), K.pct('Hard', 0.5, { color: 'o', to: 'hrd' }), K.pct('Position', 0.3, { short: 'Pos', color: 'o', to: 'pos' }),
		K.pct('Bow', 0, { color: 'p', to: 'bow' }), K.pct('Pressure', 0.4, { short: 'Press', color: 'p', to: 'prs' }), K.pct('Speed', 0.5, { color: 'p', to: 'bsp' }),
		K.ms('Attack', 1, 10000, 1, { to: 'att', color: 'b', exp: 4 }), K.ms('Release', 5, 20000, 1500, { to: 'rel', color: 'b' }), K.pct('Width', 0.6, { color: 'g', to: 'wid' }), ...K.play(), K.level()
	],
	groups: [
		{ t: 'Modes', c: 'b', view: 240, head: [['Choke', 42]], rows: [[[62, 'Material', 'To'], 'Morph', 'Inharm', 'Decay T', 'Damp']] },
		{ t: 'Strike', c: 'o', rows: [['Strike'], ['Hard'], ['Position']] },
		{ t: 'Bow', c: 'p', rows: [['Bow'], ['Pressure'], ['Speed']] },
		{ t: 'Amp', c: 'b', rows: [['Attack', 'Release'], ['Coarse', 'Fine'], ['Width']] },
		{ t: 'Out', out: 1, small: ['Voices'], rows: [['Glide', 'Level']] }
	],
	B: { pick: 'Material', fad: ['Strike', 'Hard', 'Bow', 'Pressure', 'Damp'], buttons: ['Shuffle', 'Choke'], title: 'Banded waveguides' },
	random: { Material: [0, 4], To: [0, 4], Morph: [0, 1], 'Decay T': [200, 12000], Damp: [0, 1], Strike: [0.4, 1], Hard: [0.1, 0.9], Position: [0, 1], Bow: [0, 0.8], Pressure: [0.1, 0.8] },
	banks: [['Modes', ['Material', 'To', 'Morph', 'Inharm', 'Decay T', 'Damp', 'Choke', 'Width']], ['Exciter', ['Strike', 'Hard', 'Position', 'Bow', 'Pressure', 'Speed', 'Attack', 'Release']], ['Out', ['Voices', 'Coarse', 'Fine', 'Glide', 'Level']]],
	lp: { top: 'Material', fad: [['Strike', 'Hard'], ['Bow', 'Morph']], side: [{ toggle: 'Choke' }, null, null, { press: 'scatter' }] }
});
