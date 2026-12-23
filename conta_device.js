// Conta i device del repository e aggiorna il riquadro nel README.
// Uso: node conta_device.js   (lo lancia anche congela_device.js, a ogni copia congelata)
// Un modulatore ha due file (versione MIDI e audio) ma conta come un device solo.
const fs = require('fs'), path = require('path');
const START = '<!-- conteggio:inizio -->', END = '<!-- conteggio:fine -->';
const TYPES = { instr: 'Instrument', audio: 'Audio effect', midi: 'MIDI effect', mod: 'Modulatori (versione MIDI e audio)' };

function count(root) {
	const names = { instr: new Set(), audio: new Set(), midi: new Set(), mod: new Set() };
	let files = 0;
	for (const d of fs.readdirSync(root)) {
		const m = d.match(/^cex_(instr|audio|midi|mod)_/);
		if (!m) continue;
		for (const f of fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.amxd'))) {
			files++;
			names[m[1]].add(m[1] === 'mod' ? d : f);
		}
	}
	const total = Object.values(names).reduce((a, s) => a + s.size, 0);
	return { names, files, total };
}

function update(root) {
	const { names, files, total } = count(root), file = path.join(root, 'README.md');
	const raw = fs.readFileSync(file, 'utf8'), eol = raw.includes('\r\n') ? '\r\n' : '\n';
	const block = [START, `**Device creati: ${total}** (${files} file \`.amxd\`)`, '', '| Tipo | Quanti |', '|---|---|',
		...Object.keys(TYPES).map(t => `| ${TYPES[t]} | ${names[t].size} |`), `| **Totale** | **${total}** |`, END].join(eol);
	const a = raw.indexOf(START), b = raw.indexOf(END);
	if (a < 0 || b < a) throw new Error('README.md: mancano i segni del conteggio');
	const out = raw.slice(0, a) + block + raw.slice(b + END.length);
	if (out !== raw) fs.writeFileSync(file, out);
	console.log(`${total} device, ${files} file .amxd` + (out !== raw ? ' - README aggiornato' : ' - README gia\' aggiornato'));
}

module.exports = { count, update };
if (require.main === module) update(__dirname);
