// ra_quantmap.js - cex_audio_RandomMod (from cex_audio_Filter/other/templates/quantmap.js)
// Feeds the scale quantizer (quantmod.genexpr, object [v8]): the notes of the scale and, for each Map slot,
// how many semitones the whole mapped parameter covers, so that a modulation step is a real interval.
// Inlet 0:
//   init               from live.thisdevice: reads and follows the scale of the Live set
//   scale <i>          0 = Live scale, 1... = SCALES
//   target <n> id <x>  slot n (1-4) is mapped to this parameter (0 = none)
// Outlet 0: mask <bits> | sp<n> <semitones> (0 = unknown: the octaves fill the whole parameter)

autowatch = 1;
inlets = 1;
outlets = 1;

// semitones from the root, same order as the Scale menu
const SCALES = [null, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10],
	[0, 2, 3, 5, 7, 9, 10], [0, 2, 3, 5, 7, 8, 11], [0, 2, 4, 7, 9], [0, 3, 5, 7, 10], [0, 3, 5, 6, 7, 10],
	[0, 2, 4, 6, 8, 10], [0, 4, 7], [0, 3, 7], [0, 7], [0]];
let idx = 0, live = [0, 2, 4, 5, 7, 9, 11], obs = null, ready = 0;

function sendMask() {
	const s = SCALES[idx] || live;
	let m = 1;
	s.forEach(n => { m |= 1 << (((Math.round(n) % 12) + 12) % 12); });
	outlet(0, "mask", m);
}
function readLive() {
	const ls = new LiveAPI("live_set");
	if (!ls || ls.id == 0) return;
	const s = [].concat(ls.get("scale_intervals")).filter(x => !isNaN(x)).map(Number);
	if (s.length) live = s;
}
function init() {
	ready = 1;
	try {
		readLive();
		obs = new LiveAPI(function () { readLive(); sendMask(); }, "live_set");
		obs.property = "scale_intervals";
	} catch (e) { obs = null; }
	sendMask();
}
function scale(i) { idx = Math.max(0, Math.min(SCALES.length - 1, i | 0)); sendMask(); }

function hz(s) {
	const m = /(-?[\d.]+)\s*(k?)hz/i.exec(s);
	return m ? parseFloat(m[1]) * (m[2] ? 1000 : 1) : 0;
}
// width of the parameter in semitones, from the way Live writes its values
function width(x) {
	const p = new LiveAPI("id " + x);
	if (!p || p.id == 0) return 0;
	const a = Number(p.get("min")), b = Number(p.get("max"));
	const str = v => String([].concat(p.call("str_for_value", v)).join(" "));
	const sa = str(a), sb = str(b), sm = str((a + b) / 2);
	if (/hz/i.test(sa) && /hz/i.test(sb)) {
		const fa = hz(sa), fb = hz(sb), fm = hz(sm);
		// only if the knob is logarithmic (the middle is the geometric mean)
		return fa > 0 && fb > fa && Math.abs(Math.log(fm / Math.sqrt(fa * fb))) < 0.1 ? 12 * Math.log(fb / fa) / Math.LN2 : 0;
	}
	const na = parseFloat(sa), nb = parseFloat(sb);
	if (/\d\s*(st|semi)/i.test(sb) && !isNaN(na) && !isNaN(nb)) return Math.abs(nb - na);
	if (/^[A-G][#b♯♭]?-?\d+$/.test(sb.trim())) return b - a;      // note names
	return 0;
}
function target(n, word, x) {
	if (word !== "id") return;
	let w = 0;
	try { if (x) w = width(x | 0); } catch (e) { w = 0; }
	outlet(0, "sp" + (n | 0), w > 0.5 ? w : 0);
}
