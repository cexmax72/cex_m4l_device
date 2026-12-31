// launchpad_schemi.js - draws the Launchpad map of every device (docs/img/<device>_launchpad.svg) and writes its
// tables in the README, between the marks <!-- launchpad:<device> --> and <!-- /launchpad -->.
// The lights come from the script of the device, run here with false objects. Every pad and button is also pressed:
// one that does something without a description, or the opposite, is an error. The maps are in launchpad_mappe.js.
// Usage: node launchpad_schemi.js          drawings, README and check
//        node launchpad_schemi.js --check  check only, with what every row and button sends
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const MAPS = require('./launchpad_mappe.js'), CHECK = process.argv.includes('--check');
let errors = 0;
const error = s => { errors++; console.log('ERROR ' + s); };

// ---------- the script of a device, with a false Live and false buffers ----------
function start(dev, map, view) {
	const bufs = { d: new Float32Array(65536), p: new Float32Array(8192), s: new Float32Array(256) }, grid = new Array(64).fill(0), right = new Array(8).fill(0), top = new Array(8).fill(0), out = [];
	class LiveAPI {
		constructor(a, b) { this.path = typeof a === 'function' ? b : a; const m = /^id (\d+)/.exec(this.path); this.id = m ? +m[1] : 1; }
		call(f, ...a) {
			if (f === 'get_control_names') return ['Clip_Launch_Matrix', 'Scene_Launch_Buttons'];
			if (f === 'get_control') return ['id', { Clip_Launch_Matrix: 10, Left_Button: 12, Right_Button: 13 }[a[0]] || 11];
			if (f === 'send_value') { if (this.id === 10) grid[a[1] * 8 + a[0]] = a[2]; else if (this.id > 11) top[this.id - 10] = a[0]; else right[a[0]] = a[2]; }
			return 0;
		}
		get(k) { return k === 'root_note' ? [k, 0] : [k, 0, 2, 4, 5, 7, 9, 11]; }
	}
	function Buffer(n) { const b = bufs[n]; this.peek = (c, i, k) => (k === 1 ? b[i] : Array.from(b.subarray(i, i + k))); this.poke = (c, i, v) => [].concat(v).forEach((x, j) => { b[i + j] = x; }); this.send = () => { }; }
	const load = (file, send) => {
		const w = { post: s => error(dev + ': ' + s), outlet: send, inlet: 0, messagename: '', LiveAPI, Buffer, patcher: { getnamed: () => null }, arrayfromargs: a => Array.from(a), Task: function () { this.schedule = this.cancel = this.repeat = () => { }; } };
		const c = vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(__dirname, dev, file), 'utf8'), c);
		w.msg = (n, ...a) => { w.messagename = n; w.__a = a; return vm.runInContext(`typeof ${n}==='function'?${n}(...__a):anything(...__a)`, c); };
		return s => vm.runInContext(s, c);
	};
	if (map.engine) load(map.engine, () => { })('bufs("d","p","s");init()');
	if (map.prep) map.prep(bufs);
	const run = load(map.file, (...a) => { const m = a.flat(); if (a[0] !== 3 || m[1] !== 'state') out.push(m.slice(1).join(' ')); });
	run('init()');
	if (map.setup) run(`{${map.setup}}`);
	run('msg("enable",1)');
	if (view.set) run(view.set);
	// three snapshots stored, the second in use
	run('if(typeof KEYS!=="undefined"){snaps[0]=snaps[1]=snaps[2]=KEYS.map(()=>0);curSnap=1;["drawLower","drawGrid","drawSnaps"].forEach(f=>{if(typeof globalThis[f]==="function")globalThis[f]()})} if(typeof draw==="function")draw();');
	return { run, grid, right, top, out };
}

// ---------- drawing ----------
const HEX = { 0: '#232326', 1: '#55555b', 2: '#a9a9b0', 3: '#f4f4f4', 5: '#ff4c4c', 7: '#7a2020', 9: '#ff9a3c', 11: '#7a4a1c', 13: '#ffe14a', 15: '#6f6420', 21: '#3fd45a', 23: '#1f6b30', 33: '#2fd0a0', 35: '#1d6a55', 37: '#35c3e8', 39: '#1f5f72', 41: '#4aa8ff', 43: '#254f7a',
	45: '#4b7dff', 47: '#24397a', 49: '#8f6bff', 51: '#43337c', 53: '#ff5cf0', 55: '#7a2c73', 57: '#ff5fae', 59: '#7a2d53' };
const DARKTEXT = new Set([2, 3, 9, 13, 21, 33, 37, 41, 53, 57]), P = 44, G = 6, S = P + G, LX = 112;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wrap(t) {
	if (t.includes('\n')) return t.split('\n');
	if (t.length <= 8) return [t];
	return t.replace('- ', '-\n').split(/[ \n]/).reduce((a, w) => { const l = a[a.length - 1]; if (l !== undefined && (l + ' ' + w).length <= 7) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);
}
function cell(x, y, c, t, round) {
	if (!(c in HEX)) throw new Error('colour ' + c + ' without a hex value');
	const L = t ? wrap(t) : [], w = Math.max(0, ...L.map(l => l.length)), fs = w > 9 ? 7.5 : w > 7 ? 8.5 : 10;
	return `<rect x="${x}" y="${y}" width="${P}" height="${P}" rx="${round ? P / 2 : 6}" fill="${HEX[c]}"/>` +
		L.map((l, i) => `<text x="${x + P / 2}" y="${y + P / 2 + 3.5 + (i - (L.length - 1) / 2) * 11}" class="b${DARKTEXT.has(c) ? ' k' : ''}"${fs < 10 ? ` font-size="${fs}"` : ''}>${esc(l)}</text>`).join('');
}
const flatRows = (map, v) => { const a = []; map.rows.concat(v.rows, map.after || []).forEach(r => { for (let i = 0; i < r.n; i++) a.push([r, i]); }); return a; };
const padText = (r, i, run) => (typeof r.p === 'function' ? r.p(i, run) : r.p[i]);
const sideOf = (map, k) => map[map.views[k].side] || (k && map.sideB) || map.side;
function draw(dev, map) {
	const n = map.views.length, PANE = LX + 9 * S + 34, W = n * PANE + 10, T = map.top ? S : 0, H = 66 + T + 8 * S + 18;
	let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="10">
<title>${dev}, Launchpad Mini MK3</title>
<style>.b{fill:#f2f2f2;text-anchor:middle}.k{fill:#111}.l{font-size:13px;fill:#eee;text-anchor:end}.n{font-size:11px;fill:#a5a5ab;text-anchor:end}.t{font-size:18px;fill:#fff;font-weight:600}.s{font-size:13px;fill:#a5a5ab;font-weight:400}</style>
<rect width="${W}" height="${H}" rx="14" fill="#18181a"/>
`;
	map.views.forEach((v, k) => {
		const D = start(dev, map, v), x0 = 14 + k * PANE + LX, y0 = 66 + T, rows = flatRows(map, v), side = sideOf(map, k);
		if (rows.length !== 8) error(`${dev}, ${v.title}: ${rows.length} rows`);
		s += `<text x="${x0}" y="32" class="t">${v.title}${v.sub ? ` <tspan class="s" dx="8">${v.sub}</tspan>` : ''}</text><rect x="${x0 - 8}" y="${y0 - 8 - T}" width="${9 * S + 10}" height="${8 * S + 10 + T}" rx="12" fill="#0d0d0f"/>\n`;
		if (T) for (let x = 0; x < 8; x++) { if (!!D.top[x] !== !!map.top[x]) error(`${dev}, ${v.title}: light of the top button ${x + 1} and its description do not agree`); s += cell(x0 + x * S, y0 - T, D.top[x], map.top[x] ? map.top[x][0] : '', true); }
		rows.forEach(([r, j], y) => {
			for (let x = 0; x < 8; x++) if (D.grid[y * 8 + x] === undefined) error(`${dev}, ${v.title}: light ${x + 1} of row ${y + 1} is undefined`); else s += cell(x0 + x * S, y0 + y * S, D.grid[y * 8 + x], padText(r, j * 8 + x, D.run) || '');
			const a = j ? '' : r.l, b = r.s[j] || '', yy = y0 + y * S + P / 2;
			if (a) s += `<text x="${x0 - 16}" y="${yy + (b ? -2 : 4)}" class="l">${esc(a)}</text>`;
			if (b) s += `<text x="${x0 - 16}" y="${yy + (a ? 13 : 4)}" class="n">${esc(b)}</text>`;
		});
		for (let i = 0; i < 8; i++) { const b = side[i], c = D.right[i]; if (c && !b) error(`${dev}, ${v.title}: button ${i + 1} is lit but has no description`); if (c === undefined && !k) console.log(`note: ${dev}, the script sends no colour to button ${i + 1} (${b[0]}) when it is off`); s += cell(x0 + 8 * S, y0 + i * S, c || 0, v.hold === i ? 'HOLD' : b && (c || c === undefined || b[2]) ? b[0] : '', true); if (v.hold === i) s += `<circle cx="${x0 + 8 * S + P / 2}" cy="${y0 + i * S + P / 2}" r="${P / 2 + 4}" fill="none" stroke="#ffe14a" stroke-width="4"/>`; }
		s += '\n';
	});
	return s + '</svg>\n';
}

// ---------- every pad and button is pressed ----------
function check(dev, map) {
	map.views.forEach((v, k) => {
		const rows = flatRows(map, v), side = sideOf(map, k);
		const press = (kind, a, before) => {
			const D = start(dev, map, v); if (map.press) D.run(map.press); if (before) D.run(before); D.out.length = 0;
			const see = () => D.grid.concat(D.right, D.run('typeof noteAt==="function"?noteAt(0,7):0')).join(), g = see(); D.run(`${kind}(["value",127,${a},1])`); const lit = see() !== g; D.run(`${kind}(["value",0,${a},1])`);
			return { sent: D.out.map(m => m.length > 60 ? m.slice(0, 40) + '...' : m), lit };
		};
		if (CHECK) console.log(`\n${dev} - ${v.title}`);
		rows.forEach(([r, j], y) => {
			const told = [];
			for (let x = 0; x < 8; x++) {
				const t = padText(r, j * 8 + x, () => 60), q = press('onPad', `${x},${y}`), does = q.sent.length > 0 || q.lit;
				if (does && t === null) error(`${dev}, ${v.title}: pad ${x + 1} of row ${y + 1} does something (${q.sent}) but has no description`);
				if (!does && t !== null && !r.snap) error(`${dev}, ${v.title}: pad ${x + 1} of row ${y + 1} (${t}) does nothing`);
				told.push(q.sent[0] || (q.lit ? '(lights)' : '-'));
			}
			if (CHECK) console.log(`  row ${y + 1} ${r.l}: ` + told.join(' | '));
		});
		if (map.top) [[2, -1], [3, 1]].forEach(([i, d]) => {
			const D = start(dev, map, v); D.out.length = 0; D.run(`onArrow(${d},["value",127]);onArrow(${d},["value",0])`);
			if (D.out.length !== 1) error(`${dev}, ${v.title}: top button ${i + 1} sends ${D.out.length} messages`); else if (CHECK) console.log(`  top ${i + 1} ${map.top[i][0].replace('\n', ' ')}: ${D.out[0]}`);
		});
		for (let i = 0; i < 8; i++) {
			const q = press('onScene', `0,${i}`), does = q.sent.length > 0 || q.lit;
			if (CHECK) console.log(`  button ${i + 1} ${side[i] ? side[i][0].replace('\n', ' ') : '-'}: ${q.sent.join(' ; ') || (q.lit ? '(lights or octave)' : '-')}`);
			if (does && !side[i]) error(`${dev}, ${v.title}: button ${i + 1} does something (${q.sent}) but has no description`);
			if (!does && side[i]) start.quiet.push([dev, k, i]);
		}
	});
	// a button may do nothing in one drawing (Save with the keyboard open), not in all of them
	map.side.forEach((b, i) => { if (b && start.quiet.filter(q => q[0] === dev && q[2] === i).length === map.views.length) console.log(`note: ${dev}, button ${i + 1} (${b[0].replace('\n', ' ')}) does nothing in the state of the drawings`); });
}
start.quiet = [];

// ---------- tables ----------
function tables(dev, map) {
	const span = (a, n) => (n > 1 ? `${a}–${a + n - 1}` : String(a)), one = map.views.length === 1;
	let s = '**Launchpad Mini MK3**\n\n' + (map.note ? map.note + '\n\n' : '') + `![${dev}, mappa del Launchpad](docs/img/${dev}_launchpad.svg)\n\n| Riga | Funzione |\n|---|---|\n`, y = 1;
	map.rows.forEach(r => { s += `| ${span(y, r.n)} | ${r.t} |\n`; y += r.n; });
	let end = y;
	map.views.forEach(v => { let z = y; v.rows.forEach(r => { if (r.t) s += `| ${span(z, r.n)}${one ? '' : ', ' + (r.where || v.where)} | ${r.t} |\n`; z += r.n; }); end = z; });
	(map.after || []).forEach(r => { s += `| ${span(end, r.n)} | ${r.t} |\n`; end += r.n; });
	if (map.top) { s += '\n| Tasto in alto | Funzione |\n|---|---|\n'; map.top.forEach((b, i) => { if (b) s += `| ${i + 1} | ${b[1]} |\n`; }); }
	if (map.sideB) { s += '\n| Tasto a destra | Layout A | Layout B |\n|---|---|---|\n'; map.side.forEach((b, i) => { s += `| ${i + 1} | ${b[1]} | ${map.sideB[i][1]} |\n`; }); }
	else { s += '\n| Tasto a destra | Funzione |\n|---|---|\n'; map.side.forEach((b, i) => { if (b) s += `| ${i + 1} | ${b[1]} |\n`; }); }
	return s;
}

const devs = Object.keys(MAPS);
fs.readdirSync(__dirname).filter(d => /^cex_/.test(d) && fs.readdirSync(path.join(__dirname, d)).some(f => /_launchpad\.js$/.test(f))).forEach(d => { if (!MAPS[d]) error(d + ' has a Launchpad script but no map'); });
devs.forEach(d => {
	const map = MAPS[d]; check(d, map);
	if (map.twin) {   // MIDI and Audio versions: the same script, but for the parameters kept in the snapshots
		const a = map.file, b = a.replace('m_', 'a_'), body = f => fs.readFileSync(path.join(__dirname, d, f), 'utf8').replace(/^\/\/ .*$/m, '').replace(/cex_(midi|audio)_/g, '').replace(/"(keys|oldKeys|newInit|v2Keys)":(\[[^\]]*\]|\d+)/g, '');
		if (body(a) !== body(b)) error(`${d}: ${a} and ${b} are different`);
	}
});
if (!CHECK) {
	const f = path.join(__dirname, 'README.md'); let md = fs.readFileSync(f, 'utf8'); const crlf = md.includes('\r\n'); md = md.replace(/\r\n/g, '\n');
	devs.forEach(d => {
		const map = MAPS[d]; fs.writeFileSync(path.join(__dirname, 'docs/img', d + '_launchpad.svg'), draw(d, map));
		const block = `<!-- launchpad:${d} -->\n${tables(d, map)}<!-- /launchpad -->`, a = md.indexOf(`<!-- launchpad:${d} -->`);
		if (a >= 0) { const e = md.indexOf('<!-- /launchpad -->', a) + '<!-- /launchpad -->'.length; md = md.slice(0, a) + block + md.slice(e); return; }
		const h = md.indexOf(`\n### ${map.heading || d}\n`), e = md.indexOf('\n</details>', h);
		if (h < 0 || e < 0 || md.slice(h + 5, e).includes('\n### ')) return error(d + ': no place in the README');
		md = md.slice(0, e) + '\n' + block + '\n' + md.slice(e);
	});
	fs.writeFileSync(f, crlf ? md.replace(/\n/g, '\r\n') : md);
}
console.log(`${devs.length} devices, ${errors} errors`);
process.exit(errors ? 1 : 0);
