// congela_device.js - writes "frozen" copies of every cex_ device into dist/ (excluded from git).
// A frozen .amxd carries inside it every file it needs: the voice patches (poly~, pfft~), the v8/v8ui
// scripts and the vb.mi externals (.mxe64), so it also works on a computer without them.
// It does what Max's Freeze Device button does: the format was read from a device frozen by Live
// (cex_audio_Spectral, 15/12/2026):
//   'ampf' 4 type ('aaaa' audio effect, 'iiii' instrument, 'mmmm' MIDI effect: copied from the device) | 'meta' 4 = 7 (frozen) | 'ptch' n = 'mx@c' container, big-endian:
//     'mx@c', 16 (header), 0, offset of 'dlst' | the files one after the other (the device first)
//     'dlst' size, then per file 'dire' size: type (JSON/TEXT/mx64), fnam (name, nul, padded to 4),
//     sz32, of32, vers 0, flag (0x11 for the device, 0 for the others), mdat (seconds since 1904).
// Usage: node congela_device.js            all the devices
//        node congela_device.js Spectral   only the devices whose name contains "Spectral"
// Regenerate the devices first (genera_device.js), then freeze.

'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const EXTERNALS = path.join(ROOT, 'vb.mi-win64', 'externals');
const TYPES = { '.js': 'TEXT', '.maxpat': 'JSON', '.amxd': 'JSON', '.mxe64': 'mx64' };

const be32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
const le32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };
const field = (tag, val) => Buffer.concat([Buffer.from(tag, 'latin1'), be32(8 + val.length), val]);
const mdat = file => be32(Math.floor(fs.statSync(file).mtimeMs / 1000) + 2082844800);

// the JSON patch inside a (not frozen) .amxd
function readDevice(file) {
	const b = fs.readFileSync(file);
	let o = 0;
	while (o < b.length) {
		const t = b.toString('latin1', o, o + 4), n = b.readUInt32LE(o + 4);
		if (t === 'ptch') {
			const p = b.slice(o + 8, o + 8 + n);
			if (p.toString('latin1', 0, 4) === 'mx@c') throw new Error(file + ' is already frozen');
			return p;
		}
		o += 8 + n;
	}
	throw new Error(file + ': no ptch chunk');
}

// device type: 'aaaa' audio effect, 'iiii' instrument, 'mmmm' MIDI effect
function deviceType(file) {
	const b = fs.readFileSync(file), t = b.toString('latin1', 8, 12);
	if (b.toString('latin1', 0, 4) !== 'ampf' || !['aaaa', 'iiii', 'mmmm'].includes(t)) throw new Error(file + ': unknown device type');
	return t;
}

// files a patch needs: scripts, voice patches (recursively) and vb.mi externals
function dependencies(json, dir, found) {
	const add = (name, file) => {
		if (found.has(name)) return false;
		if (!fs.existsSync(file)) throw new Error('missing dependency ' + name + ' (' + file + ')');
		found.set(name, file);
		return true;
	};
	const walk = patcher => {
		for (const { box } of patcher.boxes || []) {
			if (box.patcher && box.patcher.classnamespace !== 'dsp.gen') walk(box.patcher);
			if ((box.maxclass === 'v8ui' || box.maxclass === 'jsui') && box.filename) add(box.filename, path.join(dir, box.filename));
			if (box.maxclass !== 'newobj' || !box.text) continue;
			const w = box.text.split(/\s+/);
			if ((w[0] === 'v8' || w[0] === 'js') && w[1]) add(w[1], path.join(dir, w[1]));
			else if (w[0].startsWith('cex.')) add(w[0] + '.mxe64', path.join(dir, w[0] + '.mxe64'));   // our externals stay beside the device
			else if (w[0].startsWith('vb.mi.')) add(w[0] + '.mxe64', path.join(EXTERNALS, w[0] + '.mxe64'));
			else {
				const abs = (w[0] === 'poly~' || w[0] === 'bpatcher' || w[0] === 'pfft~') ? w[1] : w[0];
				const f = abs && path.join(dir, abs + '.maxpat');
				if (abs && fs.existsSync(f) && add(abs + '.maxpat', f)) walk(JSON.parse(fs.readFileSync(f, 'utf8')).patcher);
			}
		}
	};
	walk(json.patcher);
	return found;
}

function freeze(file) {
	const dir = path.dirname(file), name = path.basename(file);
	const main = readDevice(file);
	const json = JSON.parse(main.toString('utf8').replace(/\0+$/, ''));
	const deps = dependencies(json, dir, new Map());
	const entries = [{ name, data: main, type: 'JSON', flag: 0x11, mdat: mdat(file) }];
	for (const [n, f] of deps) entries.push({ name: n, data: fs.readFileSync(f), type: TYPES[path.extname(n)], flag: 0, mdat: mdat(f) });
	let off = 16;
	const dires = entries.map(e => {
		const nm = Buffer.alloc(Math.ceil((Buffer.byteLength(e.name) + 1) / 4) * 4);
		nm.write(e.name, 'utf8');
		const d = Buffer.concat([field('type', Buffer.from(e.type, 'latin1')), field('fnam', nm), field('sz32', be32(e.data.length)),
			field('of32', be32(off)), field('vers', be32(0)), field('flag', be32(e.flag)), field('mdat', e.mdat)]);
		off += e.data.length;
		return field('dire', d);
	});
	const dlst = field('dlst', Buffer.concat(dires));
	const ptch = Buffer.concat([Buffer.from('mx@c', 'latin1'), be32(16), be32(0), be32(off), ...entries.map(e => e.data), dlst]);
	const out = Buffer.concat([Buffer.from('ampf', 'latin1'), le32(4), Buffer.from(deviceType(file), 'latin1'),
		Buffer.from('meta', 'latin1'), le32(4), le32(7), Buffer.from('ptch', 'latin1'), le32(ptch.length), ptch]);
	fs.mkdirSync(DIST, { recursive: true });
	fs.writeFileSync(path.join(DIST, name), out);
	console.log(name.padEnd(28) + (out.length / 1024).toFixed(0).padStart(6) + ' KB  ' + [...deps.keys()].join(' '));
}

const filter = process.argv[2] || '';
const devices = fs.readdirSync(ROOT).filter(d => d.startsWith('cex_') && fs.statSync(path.join(ROOT, d)).isDirectory())
	.flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.amxd') && f.includes(filter)).map(f => path.join(ROOT, d, f)));
devices.forEach(freeze);
console.log(devices.length + ' devices frozen into dist/');
require('./conta_device.js').update(ROOT);      // keeps the device count in README.md current
