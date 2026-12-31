// launchpad_mappe.js - the Launchpad Mini MK3 maps of all the devices, used by launchpad_schemi.js
// Labels are in English (drawings), descriptions in Italian (tables of the README).
//
// row = { n: how many rows, l: label, s: [small text of each row], p: labels of the pads, t: description }
//   p: array or function (index, run) -> text; '' = a pad without text, null = a pad that does nothing
// views: two drawings side by side; each has its own rows after the common ones
// side: the 8 buttons on the right: [label, description], null = not used, a third item true = always labelled
'use strict';
const pads = n => new Array(n).fill('');
const ends = (n, a, b) => i => (i === 0 ? a : i === n - 1 ? b : '');
const fader = (l, a, b, t) => ({ n: 1, l, s: [`${a} to ${b}`], p: ends(8, a, b), t });
const fader16 = (l, a, b, t) => ({ n: 2, l, s: [`${a} to ${b}`, ''], p: ends(16, a, b), t });
const names = (l, p, t, s) => ({ n: Math.ceil(p.length / 8), l, s: s || [], p, t });
const snaps = n => ({ n: n / 8, l: 'Snapshots', s: [`1-${n}`], p: i => String(i + 1), snap: true,
	t: `${n} snapshot: premi per richiamare; con **Save** tenuto si salva, con **Clear** tenuto si cancella` });
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const keys = (n, what = 'tastiera') => ({ n, l: 'Keyboard', s: ['scale of the set'], keyboard: true,
	p: (i, run) => { const k = run(`noteAt(${i % 8},${8 - n + (i >> 3)})`); return NOTE[k % 12] + (Math.floor(k / 12) - 2); },
	t: `${what} nella tonalità e scala del set di Live (nello schema: do maggiore); blu = tonica. Ogni riga sale di tre gradi` });
const xy = (n, x, y, t) => ({ n, l: 'XY pad', s: ['x ' + x, 'y ' + y], p: pads(n * 8), t: t || `pad XY: **${x}** in orizzontale, **${y}** in verticale` });

const LAY = ['Layout', 'cambia layout, anche sul device'], LAYK = ['Layout', 'cambia il layout del device; sul Launchpad i pad restano uguali'];
const CLEAR = ['Clear', 'tenuto: il pad premuto cancella lo snapshot'], SAVE = ['Save', 'tenuto: il pad premuto salva lo snapshot'];
const UP = ['Oct\n+', 'tastiera un\'ottava più su'], DOWN = ['Oct\n-', 'tastiera un\'ottava più giù'];
const SWAP = ['Keys\nSnaps', 'scambia tastiera e snapshot'];
const synth = (two, five, first = LAYK) => [first, two || null, UP, DOWN, five || null, SWAP, CLEAR, SAVE];
const effect = (...mid) => { const s = [LAY, null, null, null, null, null, CLEAR, SAVE]; mid.forEach((m, i) => { s[i + 1] = m; }); return s; };
const VOICES = ['Voices\n1', 'Voices\n2', 'Voices\n3', 'Voices\n4'];
// two lower halves changed by button 6 (synths) or by button 1 (effects and modulators)
const KS = (n, what) => [{ title: 'Keyboard', where: 'tastiera', rows: [keys(n, what)] }, { title: 'Snapshots', where: 'snapshot', set: 'onScene(["value",127,0,5,1])', rows: [snaps(n * 8)] }];
const AB = (a, b, ta = '', tb = '') => [{ title: 'Layout A', where: 'layout A', sub: ta, rows: a }, { title: 'Layout B', where: 'layout B', sub: tb, set: 'msg("layout",1)', rows: b }];
const pct = (l, t) => fader(l, '0', '100%', t), bi = (l, t) => fader(l, '-', '+', t);
const mod = (file, map) => Object.assign({ file, twin: true }, map);

const SHAPES = ['CSAW', 'Morph', 'Saw/Sq', 'Sine/Tri', 'Buzz', 'Sq Sub', 'Saw Sub', 'Sq Sync', 'Saw Sync', '3 Saw', '3 Square', '3 Tri', '3 Sine', '3 Ring', 'Swarm', 'Comb', 'Toy', 'LP', 'Peak', 'BP', 'HP',
	'VOSIM', 'Vowel', 'FOF', 'Harmonics', 'FM', 'Fdbk FM', 'Chaos FM', 'Plucked', 'Bowed', 'Blown', 'Fluted', 'Bell', 'Drum', 'Kick', 'Cymbal', 'Snare', 'Tables', 'Map', 'Line', 'Paraphon', 'Filt Noise', 'Twin Peaks', 'Clocked', 'Granular', 'Particles', 'Dig Mod', '?'];
const VOX = ['Kick', 'Snare', 'Tom', 'Metal', 'Noise', 'Click', 'Zap', 'Bass'], TRACKS = ['Kick', 'Snare', 'Hat', 'Open', 'Clap', 'Tom', 'Rim', 'Perc'];
const nums = (n, from = 1) => Array.from({ length: n }, (_, i) => String(i + from));
const each = (names, f) => names.map(f);

// ---------- the devices built by kit/: the map comes from other/device.json, only the words are here ----------
const fs = require('fs'), path = require('path'), vm = require('vm');
const PRESS = { scatter: ['Shuffle', '**Shuffle**: valori a caso'], shuffle: ['Shuffle', '**Shuffle**: un altro Seed'], fill: ['Fill', '**Fill**: riempie la matrice a caso'], table: ['Table', '**Table**: una tabella nuova'], next: ['Next', 'passo seguente'], home: ['Home', '**Home**: torna all\'accordo di partenza'] };
// lights of a grid: the script of the device draws them
function gridLeds(dir, p) {
	let leds = null;
	const w = { post() { }, inlet: 0, messagename: '', arrayfromargs: a => Array.from(a), outlet: (n, ...a) => { const m = a.flat(9); if (m[0] === 'leds') leds = m.slice(1); },
		LiveAPI: function () { this.id = 1; this.get = k => (k === 'root_note' ? [0] : [0, 2, 4, 5, 7, 9, 11]); }, Task: function () { this.schedule = this.cancel = this.repeat = () => { }; }, Date, Math: Object.assign(Object.create(Math), { random: () => 0.37 }) };
	const c = vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(dir, p + '_engine.js'), 'utf8'), c);
	vm.runInContext('init();show()', c);
	return leds;
}
// lights of cex_midi_Cycles: its engine decides them, one set for each layout
function cycleLights(lay) {
	const got = {}, w = { post() { }, inlet: 0, messagename: '', arrayfromargs: a => Array.from(a), outlet: (n, ...a) => { const m = a.flat(9); got[m[0]] = m.slice(1); }, LiveAPI: function () { this.id = 1; this.get = k => (k === 'root_note' ? [0] : [0, 2, 4, 5, 7, 9, 11]); }, Date };
	const c = vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(__dirname, 'cex_midi_Cycles/cy_engine.js'), 'utf8'), c);
	vm.runInContext(`init();[0,1,2].forEach(i=>{action('save');snap(i)});cur=1;lay=${lay};show()`, c);
	return ['leds', 'side'].map(k => `msg("${k}",${got[k].join()})`).join(';');
}
function kit(dev, o = {}) {
	const dir = path.join(__dirname, dev), I = JSON.parse(fs.readFileSync(path.join(dir, 'other/device.json'), 'utf8')), words = o.words || {};
	const fill = I.top ? I.top[1].concat(new Array(8 - I.top[1].length).fill(null)) : new Array(8).fill(null);
	const top = { n: 1, l: I.top ? I.top[0] : '', s: [], p: fill, t: I.top ? `**${I.top[0]}** (ambra = in uso)` : 'non usata' };
	const act = s => s && (s.toggle ? [s.toggle, `**${s.toggle}** acceso o spento`] : words[s.press] || PRESS[s.press]), a = I.side.map(act).concat([null, null, null, null]);
	const fad = (k, w) => I.fads[k].map(f => Object.assign(fader(f, 'min', 'max', `**${f}**`), { where: w })), both = I.fads[0].map((f, i) => fader(f, 'min', 'max', `**${f}**; nel layout B **${I.fads[1][i]}**`));
	const BL = 'msg("layout",1)', PG = 'onScene(["value",127,0,5,1])', file = I.p + '_launchpad.js';
	if (I.kind === 'keys') return { file, rows: [top], side: synth(a[0], a[3], ['Layout', 'cambia layout, anche sul device: cambiano i due fader']),
		views: [{ title: 'Keyboard', sub: 'faders of layout A', where: 'tastiera', rows: [...fad(0, 'layout A'), keys(5)] }, { title: 'Snapshots', sub: 'faders of layout B', where: 'snapshot', set: BL + ';' + PG, rows: [...fad(1, 'layout B'), snaps(40)] }] };
	if (I.kind === 'fx') return { file, rows: [top], views: AB(fad(0), fad(1)), after: [snaps(40)], side: effect(a[0], a[1], a[2], a[3]) };
	return { file, rows: [], setup: `msg("leds",${gridLeds(dir, I.p).join()})`, side: [LAY, a[0], a[1], a[2], a[3], ['Grid\nFaders', 'scambia griglia e fader con snapshot'], CLEAR, SAVE],
		views: [{ title: 'Grid', where: 'griglia', sub: o.sub || '', rows: o.grid }, { title: 'Faders and snapshots', where: 'fader', set: PG, rows: [top, ...both, snaps(40)] }] };
}
const gridRow = (n, l, p, t, s = []) => ({ n, l, s, p, t }), six = (l, last) => l.concat(new Array(7 - l.length).fill(''), last === undefined ? '' : last);

module.exports = {
	// ---------------------------------------------------------------- instruments
	cex_instr_MacroVoice: { file: 'mv_launchpad.js',
		rows: [names('Engines', ['Virtual analog', 'Wave shaping', '2-op FM', 'Formant', 'Harmonic', 'Wave table', 'Chord', 'Speech', 'Swarm', 'Filtered noise', 'Particle', 'Inharm. string', 'Modal reson.', 'Bass drum', 'Snare drum', 'Hi-hat', 'VA + filter', 'Phase dist.', '6-op FM 1', '6-op FM 2', '6-op FM 3', 'Wave terrain', 'String machine', 'Chip tune'],
			'i 24 motori, un gruppo per riga (bianco = in uso)', ['pitched', 'noise, drums', 'bank 2'])],
		views: KS(5), side: synth() },
	cex_instr_ShapeOsc: { file: 'so_launchpad.js', setup: 'msg("param","Timbre",0.5);msg("param","Color",0.3)',
		rows: [names('Models', SHAPES, 'i 48 modelli, colorati per famiglia (bianco = in uso)', ['1-8', '9-16', '17-24', '25-32', '33-40', '41-48'])],
		views: [{ title: 'Faders', where: 'fader', rows: [pct('Timbre', '**Timbre**; pagina 2: **Chord Type**; pagina 3: **LFO Rate**'), pct('Color', '**Color**; pagina 2: **Width**; pagina 3: **Pitch Env Amount**')] },
			{ title: 'Snapshots', where: 'snapshot', set: 'onScene(["value",127,0,5,1])', rows: [snaps(16)] }],
		side: [LAYK, ['Chord', '**Chord** acceso o spento'], null, null, ['Fader\npage', 'pagina seguente dei fader (tre pagine)'], ['Faders\nSnaps', 'scambia fader e snapshot'], CLEAR, SAVE] },
	cex_instr_ModalVoice: { file: 'mo_launchpad.js',
		rows: [names('Model, Voices', ['Modal', 'String', 'Strings', 'Ominous'].concat(VOICES), 'modello e numero di voci. **Modal**, premuto quando è già in uso, passa al materiale seguente (ambra)'),
			pct('Bow', '**Bow** (arco)'), pct('Blow', '**Blow** (soffio)'), pct('Strike', '**Strike** (colpo)')],
		views: KS(4), side: synth(['Freeze', '**Freeze** acceso o spento']) },
	cex_instr_Strings: { file: 'st_launchpad.js',
		rows: [names('Model', ['Modal', 'Sympa', 'Inharm', 'FM', 'Chords', 'Verb', 'Synth', 'Poly'], 'i sei modelli, **Synth** acceso o spento, **Poly** (1, 2 o 4 voci)'),
			fader16('Structure', '0', '100%', '**Structure** in 16 passi; con il modello Chords sono gli accordi')],
		views: KS(5), side: synth(['Exciter', 'eccitatore seguente: Pluck, Mallet, Bow, Blow']) },
	cex_instr_TideOsc: { file: 'to_launchpad.js',
		rows: [names('Wave, Voices', ['Saw', 'Tri', 'Pulse', 'Fold'].concat(VOICES), 'le quattro onde di partenza e il numero di voci'),
			pct('Shape', '**Shape**; pagina 2: **Shift**; pagina 3: **LFO Rate**'), pct('Slope', '**Slope**; pagina 2: **Detune**; pagina 3: **LFO > Shape**'), pct('Smooth', '**Smooth**; pagina 2: **Width**; pagina 3: **LFO > Shift**')],
		views: KS(4), side: synth(['Chord\nPhase', 'passa da Off a Chord a Phase'], ['Fader\npage', 'pagina seguente dei fader (tre pagine)']) },
	cex_instr_Wavetable: { file: 'wt_launchpad.js',
		rows: [names('Bank, Voices', ['Harmonic', 'PWM', 'Wave map', 'Path'].concat(VOICES), 'i tre banchi; **Path** passa al percorso seguente (Circle, Line, Square, Eight, Walk: il colore dice quale); numero di voci'),
			pct('X', '**X**; pagina 2: **Detune**; pagina 3: **LFO Rate**'), pct('Y', '**Y**; pagina 2: **Width**; pagina 3: **Orbit**'), bi('Smooth', '**Smooth**; pagina 2: **Offset**; pagina 3: **Env > X**')],
		views: KS(4), side: synth(['Unison', '1 o 2 copie'], ['Fader\npage', 'pagina seguente dei fader (tre pagine)']) },
	cex_instr_HarmOsc: { file: 'ho_launchpad.js',
		rows: [names('Harm., Voices', ['Odd', 'All', 'Oct', 'Shuffle'].concat(VOICES), 'serie delle armoniche, **Shuffle** (le rimescola) e numero di voci'),
			pct('Bump 1', '**Bump 1**; pagina 2: **Width**'), pct('Bump 2', '**Bump 2**; pagina 2: **Walk**'), bi('Shape', '**Shape**; pagina 2: **Detune**')],
		views: KS(4), side: synth(['Auto\nShuffle', 'scelta seguente di **Auto Shuffle**: Off, Note, 1/1 … 1/16'], ['Fader\npage', 'altra pagina dei fader (due pagine)']) },
	cex_instr_TableOsc: { file: 'to_launchpad.js',
		rows: [names('Bank, Warp', ['Basic', 'Harmonic', 'Formant', 'PWM', 'User', 'Warp', null, null], 'i cinque banchi; **Warp** passa al tipo seguente (Off, FM, PW, Sync, Fold: il colore dice quale)'),
			pct('Position', '**Position**; pagina 2: **Detune**; pagina 3: **Warp Amount**'), bi('Env > Pos', '**Env > Pos**; pagina 2: **Width**; pagina 3: **Stretch**'), pct('LFO > Pos', '**LFO > Pos**; pagina 2: **Offset**; pagina 3: **Smear**')],
		views: KS(4), side: synth(['Unison', '1, 2 o 4 copie'], ['Fader\npage', 'pagina seguente dei fader (tre pagine)']) },
	cex_instr_Additive: { file: 'ad_launchpad.js',
		rows: [names('Shape, Edit', ['Saw', 'Sqr', 'Tri', 'Organ', 'Bell', 'Rand', 'Edit B', 'A > B'], 'le sei forme per lo spettro che stai modificando; **Edit B** sceglie quale dei due (acceso = B); **A > B** copia A in B'),
			pct('Morph', '**Morph**; pagina 2: **Damp**'), bi('Tilt', '**Tilt**; pagina 2: **Width**'), bi('Odd/Even', '**Odd/Even**; pagina 2: **Drift**')],
		views: KS(4), side: synth(['Fader\npage', 'altra pagina dei fader (due pagine)']) },
	cex_instr_Gendy: { file: 'gy_launchpad.js',
		rows: [names('Amp. law', ['Uni', 'Cau', 'Log', 'Hyp', 'Asn', 'Exp\nPoi', 'Order', 'Reset'], 'distribuzione delle altezze (**Exp**, premuto di nuovo, diventa Poisson: ambra); **Order**; **Reset**, tenuto'),
			pct('Amp Step', '**Amp Step**'), pct('Dur Step', '**Dur Step**'), fader('Spread', '0', '24', '**Spread**')],
		views: KS(4), side: synth(['Saw\nSync', '**Sync** del Saw acceso o spento'], ['Low\n3 Hz', '**Low 3 Hz** acceso o spento']) },
	cex_instr_Terrain: { file: 'tr_launchpad.js',
		rows: [names('Surface', ['Waves', 'Ripples', 'Hills', 'Cells', 'Ridges', 'Facets', 'Folds', 'User'], 'le otto superfici')],
		views: [{ title: 'Layout A', sub: 'keyboard', where: 'layout A', rows: [pct('Morph', '**Morph**'), pct('Radius', '**Radius**'), Object.assign(keys(5), { where: 'tastiera' })] },
			{ title: 'Layout B', sub: 'snapshots', where: 'layout B', set: 'msg("layout",1);onScene(["value",127,0,5,1])', rows: [bi('X', '**X**, il centro dell\'orbita'), bi('Y', '**Y**, il centro dell\'orbita'), Object.assign(snaps(40), { where: 'snapshot' })] }],
		side: synth(['Freeze', '**Freeze** acceso o spento'], ['Scatter', '**Scatter**: valori a caso'], ['Layout', 'cambia layout, anche sul device: cambiano i due fader']) },
	cex_instr_Pulsar: { file: 'pl_launchpad.js',
		rows: [names('Wave', ['Sine', 'Triangle', 'Saw', 'Square', 'Sinc', 'Fold', 'Noise', 'User'], 'le otto onde')],
		views: [{ title: 'Layout A', sub: 'keyboard', where: 'layout A', rows: [fader('Shift', '-36', '+48', '**Shift**, in semitoni'), fader('Cycles', '0.5', '64', '**Cycles**'), Object.assign(keys(5), { where: 'tastiera' })] },
			{ title: 'Layout B', sub: 'snapshots', where: 'layout B', set: 'msg("layout",1);onScene(["value",127,0,5,1])', rows: [fader('Burst', '1', '8', '**Burst**'), fader('Rest', '0', '7', '**Rest**'), Object.assign(snaps(40), { where: 'snapshot' })] }],
		side: synth(['Freeze', '**Freeze** acceso o spento'], ['Scatter', '**Scatter**: valori a caso'], ['Layout', 'cambia layout, anche sul device: cambiano i due fader']) },
	cex_instr_Ambient: { file: 'am_launchpad.js',
		rows: [names('Engines, modes', ['Grains', 'Strings', 'Rhythm', 'Freeze', 'Pluck\nModal', 'Euclid\nNotes', 'Scatter', 'New rhythm'], '**Grains**, **Strings** e **Rhythm** accesi o spenti; **Freeze**; modo di Strings (Pluck o Modal) e di Rhythm (Euclid o Notes); **Scatter**; **New rhythm**')],
		views: [{ title: 'Layout A', sub: 'keyboard', where: 'layout A', rows: [pct('Wave', '**Wave**'), fader('Size', '50', '8000 ms', '**Size**'), Object.assign(keys(5), { where: 'tastiera' })] },
			{ title: 'Layout B', sub: 'snapshots', where: 'layout B', set: 'msg("layout",1);onScene(["value",127,0,5,1])', rows: [pct('Evolve', '**Evolve**'), pct('Delay Mix', '**Mix** del delay'), Object.assign(snaps(40), { where: 'snapshot' })] }],
		side: synth(null, null, ['Layout', 'cambia layout, anche sul device: cambiano i due fader']) },
	cex_instr_OrbitDrum: { file: 'od_launchpad.js',
		prep: b => { for (let p = 0; p < 16; p++) for (let t = 0; t < 8; t++) b.p[(p * 8 + t) * 8] = 32; b.p[1024 + 3] = 1; [0, 4, 8, 11, 16, 20, 24, 27, 30].forEach(i => { b.d[i * 8] = 1; }); b.s[0] = 13; b.s[9] = 1; },
		setup: 'bufs("d","p","s")',
		rows: [names('Tracks', TRACKS, 'sceglie la traccia (bianco = scelta)'), names('Steps', nums(32), 'passi della traccia scelta, 32 per pagina: premi per accendere o spegnere (bianco = passo che suona)', ['1-8', '9-16', '17-24', '25-32']), names('Patterns', nums(16), 'i 16 pattern (ambra = in uso)', ['1-8', '9-16'])],
		views: [{ title: 'Pads: Mute', where: 'Pads su Mute', rows: [names('Mute', TRACKS, 'mute delle otto tracce (rosso scuro = in mute)')] },
			{ title: 'Pads: Play', where: 'Pads su Play', set: 'msg("pads",1)', rows: [names('Play', TRACKS, 'suona le otto tracce; con Rec acceso vengono registrate')] }],
		side: [['Layout', 'passa da A a B a C, solo sul device'], ['Page', 'passi 1–32 o 33–64, solo se la traccia ha più di 32 passi', true], ['Fill', '**Fill**, finché tieni premuto'], ['Meter\nDivide', 'passa da **Meter** a **Divide**'], ['Pads', 'la riga 8 passa da Mute a Play'], ['Rec', '**Rec** acceso o spento'], ['Clear', 'svuota la traccia scelta'], ['Random', 'pattern a caso per la traccia scelta']] },
	cex_instr_MorphDrum: { note: 'Bianco = posizione attuale: passo che suona, Morph, snapshot in uso, Burst premuto.\n\n**Per cambiare il numero di step** premi le frecce gialle **◄** e **►** in alto: uno step per volta. Per un secondo la griglia mostra la lunghezza in verde, con l\'ultimo step bianco; in quel momento, o finché tieni premuto uno dei due tasti gialli, puoi anche premere direttamente il pad dell\'ultimo step. Finché **Launchpad** è acceso nel device, le due frecce non spostano la griglia delle clip di Live.\n\n**Altro modo:** nel layout A tieni premuto **Length**, il tasto rotondo giallo nella colonna a destra (il terzo dall\'alto), e premi il pad dell\'ultimo step.', file: 'md_launchpad.js', engine: 'md_engine.js',
		prep: b => { b.s[0] = 13; b.s[2] = b.s[6] = 0.4; b.s[3] = 1; },
		setup: 'bufs("d","p","s");Object.assign(C,{Morph:40,Mutate:30,Slack:45,Steps:48,Seed:217,Edit:2,Motion:1,Accel:1});mute[3]=1;burst[1]=1;snaps[0]=snaps[1]=snaps[2]=1;cur=1',
		press: 'Object.assign(C,{Edit:0,Steps:64})', rows: [],
		top: [null, null, ['Steps\n-', 'freccia ◄, gialla: **Steps -**, uno step in meno; di continuo se tieni premuto'], ['Steps\n+', 'freccia ►, gialla: **Steps +**, uno step in più; di continuo se tieni premuto'], null, null, null, null],
		views: [{ title: 'Layout A', where: 'layout A', sub: 'steps of the selected voice', rows: [names('Steps', nums(48), 'passi della voce scelta, 48 per pagina: premi per accendere o spegnere. In Live si guardano soltanto', ['1-8', '9-16', '17-24', '25-32', '33-40', '41-48']),
			names('Voices', VOX, 'sceglie la voce. Con i tasti 4 e 5 a destra diventa la riga dei mute o dei Burst', ['or Mute, Burst']), fader('Morph', 'A', 'B', '**Morph** da A a B, in 8 posizioni')] },
			{ title: 'Layout B', where: 'layout B', sub: 'performance', set: 'msg("layout",1)', rows: [{ n: 2, l: 'Morph', s: ['A to B', ''], p: ends(16, 'A', 'B'), t: '**Morph** da A a B, in 16 posizioni' }, pct('Mutate', '**Mutate**'), pct('Slack', '**Slack**'), names('Mute', VOX, 'mute delle otto voci (rosso scuro = in mute)'), names('Burst', VOX, '**Burst** delle otto voci, finché tieni premuto', ['hold']),
				{ n: 2, l: 'Snapshots', s: ['1-8', '9-16'], p: nums(16), t: '16 snapshot: richiama, oppure salva se **Save** è acceso' }] },
			{ title: 'Layout A, hold Length', where: 'layout A tenendo premuto **Length**', sub: 'yellow button', hold: 2, set: 'C.Steps=28;onScene(["value",127,0,2,1])', side: 'side', rows: [{ n: 8, l: 'Length', s: ['1-8', '9-16', '17-24', '25-32', '33-40', '41-48', '49-56', '57-64'], p: nums(64), t: 'numero di step, da 1 a 64, uguale per tutte le voci: il pad che premi è l\'ultimo (bianco). Se accorci, gli step oltre la fine restano in memoria' }] }],
		side: [LAY, ['A / B\nLive', '**A / B / Live** (viola = A, verde = B, bianco = Live)'], ['Length\nPage', '**Length** (giallo; bianco mentre lo tieni). Tenuto: la griglia sceglie il numero di step. Tocco breve: altra pagina, solo se gli step sono più di 48 (blu = seconda pagina)'], ['Row 7\nMute', 'riga 7 = mute; di nuovo = voci'], ['Row 7\nBurst', 'riga 7 = Burst, finché tieni premuto; di nuovo = voci'], ['New\nseed', '**New seed**'], ['Run\nHold', '**Run** / **Hold**'], ['Clear', 'svuota la voce scelta in A o B']],
		sideB: [LAY, ['Hold', '**Hold**: ferma Morph'], ['Back', '**Back**: Morph torna verso A'], ['Bars', '**Bars**: valore seguente'], ['Accel', '**Accel** dei Burst'], ['New\nseed', '**New seed**'], ['Run', '**Run**: Morph va verso B'], ['Save', '**Save**: il prossimo snapshot premuto viene salvato']] },
	cex_instr_amenbreak: { file: 'am_launchpad.js',
		prep: b => { const put = (r, a, v = 2) => a.forEach(i => { b.p[r * 64 + i] = v; }); put(1, [0, 2, 4, 6, 8, 10, 12, 14]); put(2, [4, 12]); put(2, [7, 9, 15], 1); put(3, [0, 2, 10, 11]); b.s[0] = 5; b.s[1] = 1; },
		setup: 'bufs("d","p","s")', rows: [],
		views: [{ title: 'Layout A', where: 'layout A', sub: 'one bar of the pattern', rows: each(['Crash', 'Ride', 'Snare', 'Kick'], d => names(d, nums(16), `passi di **${d}** nella battuta scelta: colpo, colpo leggero, vuoto`, ['1-8', '9-16'])) },
			{ title: 'Layout B', where: 'layout B', sub: 'performance', set: 'msg("param","UI",1)', rows: [names('Patterns', [...'ABCDEFGH'], 'gli otto pattern (ambra = in uso)'), names('Kits', ['Internal', "Funk '69", "Jungle '94", 'Modern DnB', 'User', null, null, null], 'i cinque kit'),
				names('Beats', nums(16), 'i 16 quarti del break, finché tieni premuto', ['1-8, hold', '9-16']), names('Sounds', ['Kick', 'Snare', 'Ghost', 'Ride', 'Crash', null, null, null], 'suona i cinque suoni'),
				names('Mute', ['Crash', 'Ride', 'Snare', 'Kick', null, null, null, null], 'mute dei quattro strumenti (rosso scuro = in mute)'), pct('Chop', '**Chop**'), pct('Roll', '**Roll**')] }],
		side: [LAY, ['Bar', 'battuta seguente, da 1 a 4 (il colore dice quale)'], ['Chop\non', '**Chop** acceso o spento'], ['New', '**New**: altre variazioni'], ['Fill', '**Fill**, finché tieni premuto'], ['Next\npattern', 'pattern seguente'], ['Clear', 'svuota il pattern'], ['Save', 'salva quello che senti nel primo pattern vuoto']] },
	// ---------------------------------------------------------------- audio effects
	cex_audio_Granular: { file: 'gr_launchpad.js',
		rows: [names('Modes, switches', ['Granular', 'Stretch', 'Looping', 'Spectral', 'Freeze', 'Trig', 'Lo-fi', 'Sync'], 'i quattro modi; **Freeze**; **Trig**; **Lo-fi**; **Sync** passa al valore seguente (Off, 1/4, 1/8, 1/16, 1/32)'),
			fader16('Position', '0', '100%', '**Position** in 16 punti'), snaps(40)],
		views: [{ title: 'Layout A and B', where: '', rows: [] }],
		side: [LAYK, ['Peak\nFreeze', '**Peak Freeze** acceso o spento'], ['Window', 'finestra dei grani: Clouds o Ramps'], null, null, null, CLEAR, SAVE] },
	cex_audio_GrainDelay: { file: 'gd_launchpad.js',
		rows: [names('Switches, Media', ['Seed', 'Freeze', 'Latch', 'Sync', 'Dirty tape', 'Clean tape', 'Vintage', 'Digital'], '**Seed**, tenuto; **Freeze**, **Latch** e **Sync** accesi o spenti; i quattro **Media**'),
			fader16('Density', '0', '100%', '**Density** in 16 passi'), names('Buffer', ['Delay', 'Reverse', 'Normalize', 'Fade', 'Shuffle', 'Undo', null, null], 'modo **Delay** acceso o spento; **Reverse**, **Normalize**, **Fade**, **Shuffle** e **Undo** sul buffer')],
		views: AB([xy(4, 'Time', 'Size')], [snaps(32)]), side: effect() },
	cex_audio_Spectral: { file: 'sp_launchpad.js',
		rows: [names('Freeze, Pitch', ['Freeze', 'Latch\nMom', 'Glitch', 'Pitch\n-12', 'Pitch\n-5', 'Pitch\n0', 'Pitch\n+7', 'Pitch\n+12'], '**Freeze** e il suo modo (Latch o Momentary); **Glitch**; cinque valori di **Pitch**'),
			fader16('Dry/Wet', '0', '100%', '**Dry/Wet** in 16 passi'), names('Scrub, Speed', ['Scrub', 'Speed\n-1', 'Speed\n-1/2', 'Speed\n0', 'Speed\n1/4', 'Speed\n1/2', 'Speed\n1', 'Speed\n2'], '**Scrub** e sette valori di **Speed**')],
		views: AB([xy(4, 'Warp', 'Quant')], [snaps(32)]), side: effect() },
	cex_audio_Reverb: { file: 'rv_launchpad.js',
		rows: [names('Freeze, Time', ['Freeze', 'Latch\nMom', 'Time\n0.3', 'Time\n0.55', 'Time\n0.8', 'Time\n1', null, null], '**Freeze** e il suo modo (Latch o Momentary); quattro valori di **Time**'), fader16('Dry/Wet', '0', '100%', '**Dry/Wet** in 16 passi')],
		views: AB([xy(5, 'Time', 'Damping', 'pad XY: **Time** in orizzontale, **Damping** in verticale; con il modello Space, **Size** e **Pitch**')], [snaps(40)]), side: effect(['Classic\nSpace', 'modello **Classic** o **Space**']) },
	cex_audio_Resonator: { file: 'rs_launchpad.js',
		rows: [names('Model', ['Modal', 'Sympa', 'Inharm', 'FM', 'Chords', 'Verb\nComb', 'Synth', 'Poly'], 'i modelli; **Modal**, premuto quando è già in uso, passa al materiale seguente (ambra); **Verb**, premuto di nuovo, diventa Comb (ambra); **Synth** acceso o spento; **Poly** (1, 2 o 4 voci)'),
			fader16('Structure', '0', '100%', '**Structure** in 16 passi; con il modello Chords sono gli accordi, con un materiale regolano **Inharm** (0 al centro)')],
		views: KS(5, 'imposta **Freq** e fa uno strum; con **MIDI From** acceso suona le note, anche accordi. Tastiera'), side: synth(['MIDI\nFrom', '**MIDI From** acceso o spento'], ['Gate', '**Gate** acceso o spento']) },
	cex_audio_ModalFx: { file: 'mf_launchpad.js',
		rows: [names('Mode, Freq', ['Both', 'Modal', 'Bowed', 'Sync', 'Freq\nC0', 'Freq\nC1', 'Freq\nC2', 'Freq\nC3'], 'i tre modi; **Sync** acceso o spento; quattro note per **Freq**'), fader16('Dry/Wet', '0', '100%', '**Dry/Wet** in 16 passi')],
		views: AB([xy(5, 'Geometry', 'Position')], [snaps(40)]), side: effect(['MIDI\nFrom', '**MIDI From** acceso o spento'], ['Material', 'materiale seguente (bianco quando non è Elements)']) },
	cex_audio_CrossMod: { file: 'cm_launchpad.js',
		rows: [names('Source, Mode', ['Side', 'Sine', 'Tri', 'Saw', 'Mode', 'Swap', 'Algo\n0.3', 'Algo\n0.76'], 'le quattro sorgenti; **Mode** passa al modo seguente (X-Mod, Shift, Doppler, Cheby, Bits: il colore dice quale); **Swap** acceso o spento; due valori di **Algo** (0.76 = vocoder)'), fader16('Dry/Wet', '0', '100%', '**Dry/Wet** in 16 passi')],
		views: AB([xy(5, 'Algo', 'Timbre')], [snaps(40)]), side: effect() },
	cex_audio_Filter: { file: 'fl_launchpad.js',
		rows: [names('Mode, LFO', ['BP2', 'LP2', 'LP4', 'Sync', 'LFO\nSine', 'LFO\nTri', 'LFO\nS&H', 'Moog'], 'i modi **BP2**, **LP2**, **LP4** e **Moog** (pad 8); **Sync** acceso o spento; le tre forme dell\'LFO'), fader16('Dry/Wet', '0', '100%', '**Dry/Wet** in 16 passi')],
		views: AB([xy(5, 'Cutoff', 'Res')], [snaps(40)]), side: effect() },
	cex_audio_Dynamics: { file: 'dy_launchpad.js',
		rows: [names('Function', ['Env', 'Vactrol', 'Follow', 'Comp', 'Filter', 'Lorenz', 'Alt', 'Trig'], 'le sei funzioni; **Alt** acceso o spento; **Trig**, tenuto'),
			fader16('Shape', '0', '100%', '**Shape** in 16 passi; con il carattere Half-life e la funzione Vactrol, **Half**'),
			names('Channel 2', ['Single', 'Linked', 'L/R', 'Series', 'Alt 2', 'Side', 'Ch. 2\nEnv', 'Ch. 2\nComp'], 'uso del canale 2; **Alt 2** acceso o spento; sorgente **Side**; **Function 2** su Env o su Comp')],
		views: AB([xy(4, 'Shape', 'Mod', 'pad XY: **Shape** in orizzontale, **Mod** in verticale; con Half-life e Vactrol, **Attack** e **Half**')], [snaps(32)]), side: effect(['Half-life', 'carattere **Streams** o **Half-life**']) },
	cex_audio_Shatter: { file: 'sh_launchpad.js',
		setup: 'const g=new Array(176).fill(0);[0,1,20,21,36,55,70].forEach(i=>{g[i]=1});msg("grid",...g);msg("full",1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0)', rows: [],
		views: [{ title: 'Grid', where: 'griglia', rows: [{ n: 5, l: 'Grid', s: ['Retrig', 'Shuffle', 'Stretch', 'Reverse', 'Tape'], p: i => String(i % 8 + 1), t: 'cinque corsie per otto passi: premi per accendere o spegnere. Il tasto 3 a destra cambia le corsie' }] },
			{ title: 'Scenes page', where: 'pagina Scenes', set: 'onScene(["value",127,0,3,1])', rows: [names('Scenes', nums(16), 'le 16 scene (bianco = in uso, chiare = piene)', ['1-8', '9-16']), { n: 3, l: '', s: [], p: new Array(24).fill(null), t: '' }] }],
		after: [names('Punch', ['Retrig', 'Shuffle', 'Stretch', 'Reverse', 'Tape', 'Gate', 'Delay', 'Drive', 'Crush', 'Ring', null, null, null, null, null, null], 'i dieci **Punch**, finché tieni premuto', ['hold']), names('Scenes', nums(8), 'scene 1–8', ['1-8'])],
		side: [LAYK, ['Steps', 'passi 1–8 o 9–16'], ['Lanes', 'corsie: Retrig–Tape (ambra), Gate–Ring (azzurro), Delay–Random (viola)'], ['Scenes', 'pagina **Scenes** aperta o chiusa'], ['Pattern', '**Pattern** acceso o spento; spento = solo i Punch'], ['Rand', '**Rand** su tutta la scena'], ['Mutate', '**Mutate** su tutta la scena'], ['Clear', 'svuota la scena']] },
	// ---------------------------------------------------------------- MIDI effects
	cex_midi_RandomSeq: { file: 'rq_launchpad.js',
		rows: [names('T Model, Range', ['Coin', 'Divide', 'Pattern', 'Range\n/4', 'Range\nx1', 'Range\nx4', 'Déjà vu\nT', 'Déjà vu\nX'], 'modello di T; **T Range**; Déjà vu su T e su X, accesi o spenti'),
			names('Length', ['1', '2', '3', '4', '5', '6', '8', '16'], 'lunghezza del loop; con Composition le durate permesse, da 1 a 8')],
		views: AB([pct('Déjà vu', '**Déjà vu**'), pct('T Bias', '**T Bias**; con i modelli a pattern, **Fill**'), pct('Spread', '**Spread**'), pct('X Bias', '**X Bias**'), pct('Steps', '**Steps**'),
			names('Voices, options', ['Voice\n1', 'Voice\n2', 'Voice\n3', 'Lock', 'Melody\nDrums', 'Sync', 'Oct -', 'Oct +'], 'le tre voci accese o spente; **Lock**; **Melody** o **Drums**; **Sync**; un\'ottava giù o su')],
			[pct('Déjà vu', '**Déjà vu**'), snaps(40)]),
		side: effect(['Next\nmodel', 'modello a pattern seguente, da Euclid a Composition'], ['New', '**New**: altro pattern dello stesso tipo', true], ['Rotate\n-', '**Rotate** indietro di un passo', true], ['Rotate\n+', '**Rotate** avanti di un passo', true], ['Walk', '**Walk** seguente (Hold, Next, Rnd), solo con Composition', true]) },
	cex_midi_DrumMap: { file: 'dm_launchpad.js',
		rows: [names('Mode, switches', ['Map', 'Euclid', 'Sync', 'Reset', 'BD on', 'SD on', 'HH on', 'Accents'], 'modo **Map** o **Euclid**; **Sync**; **Reset**; BD, SD e HH accesi o spenti; **Accents**')],
		views: AB([pct('BD', '**BD**: densità, o Fill in Euclid'), pct('SD', '**SD**: densità, o Fill in Euclid'), pct('HH', '**HH**: densità, o Fill in Euclid'), pct('X', '**X**; in Euclid e Sieve, **Rotate** di BD'), pct('Y', '**Y**; in Euclid e Sieve, **Rotate** di SD'), pct('Chaos', '**Chaos**; in Euclid e Sieve, **Rotate** di HH'), pct('Swing', '**Swing**')],
			[pct('X', '**X**; in Euclid e Sieve, **Rotate** di BD'), pct('Y', '**Y**; in Euclid e Sieve, **Rotate** di SD'), snaps(40)]),
		side: effect(['Sieve', 'modo **Sieve** acceso o spento'], ['Drift', '**Drift** acceso o spento'], ['New', '**New**: un Drift nuovo']) },
	cex_midi_Conductor: { file: 'cd_launchpad.js', heading: 'cex_midi_Conductor e cex_midi_Part', note: 'Vale per `cex_midi_Conductor`: `cex_midi_Part` non usa il Launchpad.',
		rows: [names('Chords, Melody', ['Chord\n1', 'Chord\n2', 'Chord\n3', 'Chord\n4', 'Free', 'Up', 'Down', 'Up·Dn'], 'i quattro accordi; quattro dei 12 tipi di **Melody**'),
			names('Parts, key', ['Melody', 'Bass', 'Chords', 'Ghost', 'Perc', 'Auto Key', 'Key Path', 'Next 4\nmelodies'], 'le cinque parti accese o spente; **Auto Key**; **Key Path** seguente (il colore dice quale, spento = Direct); altri quattro tipi di Melody')],
		views: AB(['Melody', 'Bass', 'Chords', 'Ghost', 'Perc'].map(p => pct(p, `densità di **${p}**`)).concat([pct('Density', '**Density** di tutto')]).map(r => Object.assign(r, { s: ['density'] })),
			['Density', 'Evolve', 'Breath', 'Drift'].map(p => pct(p, `**${p}**`)).concat([snaps(16)])),
		side: effect(['Run', '**Run** acceso o spento'], ['Next\nchord', 'accordo seguente'], ['New\nkey', 'tonalità nuova, con il Key Path scelto'], ['Breathe', '**Breathe**: una pausa']) },
	cex_midi_Cycles: { file: 'cy_launchpad.js', heading: 'cex_midi_Cycles e cex_midi_CyclePart', rows: [],
		note: 'Vale per `cex_midi_Cycles`: `cex_midi_CyclePart` non usa il Launchpad. Nel layout A le luci mostrano la griglia dell\'anello scelto: colore acceso = anello in uso, spento = gli altri anelli, bianco = numero che suona. Con **Size** sotto 8 la griglia è più piccola, in basso a sinistra.',
		views: [{ title: 'Layout A', where: 'layout A', sub: 'the ring you play', set: cycleLights(0), rows: [{ n: 8, l: 'Number b', s: ['7', '6', '5', '4', '3', '2', '1', '0'], p: i => `${i % 8}, ${7 - (i >> 3)}`, t: 'la griglia dell\'anello scelto: colonna = primo numero, riga = secondo (0 in basso). Un pad fa ripartire l\'anello da lì' }] },
			{ title: 'Layout B', where: 'layout B', sub: 'the four rings', set: cycleLights(1), side: 'sideB', rows: [1, 2, 3, 4].map(i => names('Ring ' + i, ['On', 'Notes', 'Drums', 'Mod', 'Echo', 'Rate\nslower', 'Rate\nfaster', 'New\nrule'], `anello ${i}: acceso o spento; i quattro ruoli; **Rate** più lento o più veloce; **New rule**`)).concat([snaps(32)]) }],
		side: [LAY, ...[1, 2, 3, 4].map(i => ['Ring\n' + i, `sceglie l'anello ${i}`]), ['Run', '**Run** acceso o spento'], ['Rule\nback', 'regola precedente'], ['New\nrule', 'regola seguente']],
		sideB: [LAY, ...[1, 2, 3, 4].map(i => ['Ring\n' + i, `sceglie l'anello ${i}`]), ['Run', '**Run** acceso o spento'], CLEAR, SAVE] },
	cex_midi_Permute: { file: 'pm_launchpad.js', setup: 'msg("order",8,4,3,0,5,2,7,4,1,6);msg("step",2)', rows: [],
		views: AB([{ n: 8, l: 'Notes', s: ['8 (high)', '7', '6', '5', '4', '3', '2', '1 (low)'], p: i => (i > 55 ? String(i - 55) : ''), t: 'la melodia: le colonne sono i passi, le righe le note (grave in basso). Un pad porta la sua nota su quel passo, scambiandola con quella che c\'era; blu = passi che possono cambiare, ambra = passo che suona' }],
			[names('Notes on', nums(8), 'le otto note accese o spente'), fader16('Index', '0', '100%', '**Index** in 16 parti'), names('Walk, Every', ['Hold', 'Next', 'Swap', 'Rnd', 'Every\n1', 'Every\n2', 'Every\n4', 'Every\n8'], '**Walk**; **Every**, ogni quanti cicli'), snaps(32)], 'the melody'),
		side: effect(['Number\n+ 1', 'permutazione seguente'], ['Number\n- 1', 'permutazione precedente'], ['Walk', '**Walk** seguente (il colore dice quale)'], ['New', '**New**: una permutazione a caso'], ['Latch', '**Latch** acceso o spento']) },
	// ---------------------------------------------------------------- devices of kit/
	...Object.fromEntries(['cex_instr_Glisson', 'cex_instr_Trainlet', 'cex_instr_MeshDrum', 'cex_instr_Banded', 'cex_instr_CrossFM', 'cex_instr_ModFM', 'cex_instr_Transient',
		'cex_audio_SpecDyn', 'cex_audio_StableTrans', 'cex_audio_CloudConv', 'cex_audio_Mutation', 'cex_audio_ChaosIn'].map(d => [d, kit(d)])),
	cex_midi_Groove: kit('cex_midi_Groove', { sub: 'four lanes of 16 steps', words: { next: ['Rhythm', '**Rhythm**: ritmo pronto seguente'] },
		grid: [1, 2, 3, 4].map(i => gridRow(2, 'Lane ' + i, nums(16), `corsia ${i}: i 16 passi, accesi o spenti`, ['1-8', '9-16'])) }),
	cex_midi_Density: kit('cex_midi_Density', { sub: 'voices x cells', grid: [gridRow(8, 'Voice', pads(64), 'la matrice: righe = voci, colonne = celle di tempo. Ogni pressione aggiunge un livello di densità, da 0 a 4', nums(8))] }),
	cex_midi_Screens: kit('cex_midi_Screens', { sub: 'from row to column', grid: [gridRow(8, 'From', pads(64), 'la tabella: riga = schermo di partenza, colonna = schermo di arrivo. Ogni pressione rende il passaggio più probabile, da 0 a 3', nums(8))] }),
	cex_midi_Duel: kit('cex_midi_Duel', { sub: 'table of points', grid: [
		gridRow(6, 'A', i => (i % 8 < 6 ? '' : i === 7 ? 'A + B' : i === 15 ? 'Only A' : i === 23 ? 'Only B' : ''), 'le prime sei colonne sono la tabella dei punti (righe = tattiche di A, colonne = di B): ogni pressione aggiunge un punto, da -3 a +3. L\'ultimo pad delle righe 1, 2 e 3 sceglie **Play**: A + B, Only A, Only B', nums(6)),
		gridRow(1, 'Next B', six(nums(6)), 'la prossima tattica di B'), gridRow(1, 'Next A', six(nums(6)), 'la prossima tattica di A')] }),
	cex_midi_Row: kit('cex_midi_Row', { sub: 'the 48 forms', grid: [['P', 'originale', ['Hold', 'Chain'], ['Even', 'Series']], ['I', 'inversa', ['P I R', 'Fifths'], ['Notes', 'Random']], ['R', 'retrograda', ['Random', ''], ['', '']], ['RI', 'retrograda inversa', ['', ''], ['', '']]].map(([l, t, a, b]) =>
		gridRow(2, l, [...nums(6, 0), a[0], b[0], ...nums(6, 6), a[1], b[1]], `forma **${l}** (${t}) nelle 12 trasposizioni${b[0] ? '; colonna 7 = **Order**, colonna 8 = **Rhythm**' : a[0] ? '; colonna 7, riga 5 = **Order** Random' : ''}`)) }),
	cex_midi_Windows: kit('cex_midi_Windows', { sub: 'voices x time', grid: [gridRow(8, 'Voice', pads(64), 'righe = voci, colonne = il ciclo diviso in otto: un pad sposta lì la finestra della voce', nums(8))] }),
	cex_midi_TetraNet: kit('cex_midi_TetraNet', { sub: 'chords one step away', words: { next: ['Next', 'accordo seguente, scelto dal device'] }, grid: [
		gridRow(4, 'Go to', pads(32), 'gli accordi a un passo: premi per andarci. Verde = tutto nella scala, poi sempre più fuori'), gridRow(1, '', pads(8), 'non usata'), gridRow(1, 'History', pads(8), 'quanti accordi sono passati (solo luci)'),
		gridRow(1, '', pads(8), 'non usata'), gridRow(1, 'Play', ['Chord', 'Arp', 'Moved', 'Bass+', '', '', '', ''], '**Play** (ambra = in uso)')] }),
	// ---------------------------------------------------------------- modulators (MIDI and Audio versions)
	cex_mod_TideMod: mod('tm_launchpad.js', {
		rows: [names('Ramp, Output', ['AD', 'Loop', 'AR', 'Gates', 'Ampl', 'Phase', 'Freq', 'Trig'], 'i tre modi di **Ramp**, i quattro di **Output** e **Trig**, tenuto'), fader16('Rate', '0.02', '40 Hz', '**Rate** in 16 passi')],
		views: AB([xy(5, 'Shape', 'Slope')], [snaps(40)]), side: effect(...[1, 2, 3, 4].map(i => ['Q ' + i, `**Quantize** dell'uscita ${i} acceso o spento`])) }),
	cex_mod_RandomMod: mod('rm_launchpad.js', {
		rows: [names('Ramp, Model', ['AD', 'Loop', 'AR', 'Model', 'Sync', 'Macro', 'Freeze', 'Trig'], 'i tre modi di **Ramp**; **Model** passa al modello seguente (Drunks, Bernoulli, Urn, Lorenz: il colore dice quale); **Sync** e **Macro** accesi o spenti; **Freeze** e **Trig**, tenuti'), fader16('Rate', '0.02', '40 Hz', '**Rate** in 16 passi')],
		views: AB([xy(5, 'Interp', 'Random')], [snaps(40)]), side: effect(...[1, 2, 3, 4].map(i => ['Q ' + i, `**Quantize** dell'uscita ${i} acceso o spento`]), ['Breathe', '**Breathe**: un silenzio subito; di nuovo lo interrompe']) }),
	cex_mod_Segments: mod('sm_launchpad.js', {
		rows: [names('Length', ['1', '2', '3', '4', '5', '6', 'Sync', 'Trig'], 'numero di segmenti; **Sync** acceso o spento; **Trig**, tenuto'), fader16('Amount', '0', '100%', '**Amount** in 16 passi')],
		views: AB([xy(5, 'Main 1', 'Main 2')], [snaps(40)]), side: effect() }),
	cex_mod_Keyframer: mod('km_launchpad.js', {
		rows: [names('Drive, frames', ['Manual', 'Loop', 'Step', 'Sync', null, 'Add', 'Delete', 'Trig'], 'i tre modi di **Drive**; **Sync** acceso o spento; **Add** e **Delete** per i fotogrammi; **Trig**, tenuto'), fader16('Frame', '0', '100%', '**Frame** in 16 passi; in Poly, **Rate**')],
		views: AB([xy(5, 'Ch 1', 'Ch 2', 'pad XY: **Ch 1** in orizzontale, **Ch 2** in verticale; in Poly, **Shape** e **Ph Spr**')], [snaps(40)]), side: effect(['Frames\nPoly', 'modo **Frames** o **Poly**'], ['Freeze', '**Freeze** acceso o spento']) }),
	cex_mod_Euclid: mod('em_launchpad.js', {
		setup: '[16,12,8,7].forEach((v,i)=>msg("param","Steps_"+(i+1),v));[4,5,3,2].forEach((v,i)=>{msg("param","Fill_"+(i+1),v);msg("param","Rotate_"+(i+1),0);msg("param","Rate_"+(i+1),2);msg("param","On_"+(i+1),1)})',
		rows: [names('Rhythms, actions', ['On 1', 'On 2', 'On 3', 'On 4', 'Freeze', 'Reset', 'Scatter', 'Restart'], 'i quattro ritmi accesi o spenti; **Freeze**; **Reset**; **Scatter** (ritmi a caso); **Restart** passa da Bar a Note a Off')],
		views: AB([1, 2, 3, 4].map(i => fader('Fill ' + i, 'few', 'all', `**Fill** del ritmo ${i}: da pochi colpi a tutti i passi`)).concat(['Rotate', 'Steps', 'Rate'].map(k => ({ n: 1, l: k, s: ['rhythms 1-4'], p: i => `${(i >> 1) + 1}  ${i & 1 ? '+' : '-'}`, t: `**${k}** un passo giù o su, due pad per ogni ritmo` }))),
			[fader16('Amount', '0', '100%', '**Amount** in 16 passi'), snaps(40)]), side: effect() })
};
