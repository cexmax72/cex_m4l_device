// ka_kfview.js - cex_audio_Keyframer (from cex_audio_Filter/other/templates/kfview.js)
// cex_mod_Keyframer: the keyframes (object [v8ui]). Keeps the list, writes it into the buffer~ read by
// the gen~ engine, draws keyframes, curves and position, and is saved with the Live set (pattr, blob).
// Inlet 0:  buf <name>      buffer~ to write (channel 1 position, 2-5 values)
//           f <frame>        current Frame        c <ch 1-4> <value>   channel dial (edits the keyframe under Frame)
//           e <ch 1-4> <0-5> easing (drawing)     p <pos>              position from the engine
//           r <ch 1-4> <0-100> response (drawing)  hit <i> keyframe i was reached (red mark)
//           add | del | clear
// Outlet 0: nk <n> (to gen~), frame <v> (click on the display), set <ch> <value> (dials follow the keyframe)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const TOL = 0.01, MAXK = 64;
let keys = [];              // [{t, v: [4]}] sorted by t
let bufname = null, frame = 0, pos = 0;
const chv = [0.5, 0.5, 0.5, 0.5], eas = [1, 1, 1, 1], rsp = [0, 0, 0, 0];
let lit = -1;
const off = new Task(() => { lit = -1; mgraphics.redraw(); });
function resp(v, r) { return r > 0 ? v + ((Math.pow(1000, v) - 1) / 999 - v) * r / 100 : v; }   // as in keyframer.genexpr
const COLS = [[0.94, 0.66, 0.12], [0.36, 0.79, 0.65], [0.69, 0.66, 0.93], [0.37, 0.72, 0.85]];

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function bounce(t) {
	if (t < 1 / 2.75) return 7.5625 * t * t;
	if (t < 2 / 2.75) { t -= 1.5 / 2.75; return 7.5625 * t * t + 0.75; }
	if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; return 7.5625 * t * t + 0.9375; }
	t -= 2.625 / 2.75; return 7.5625 * t * t + 0.984375;
}
function ease(x, c) {
	switch (c) {
		case 0: return x < 0.5 ? 0 : 1;
		case 2: return x * x * x * x;
		case 3: return 1 - Math.pow(1 - x, 4);
		case 4: return (1 - Math.cos(x * Math.PI)) / 2;
		case 5: return bounce(x);
		default: return x;
	}
}
function evalAt(p, ch) {
	if (!keys.length) return chv[ch];
	let k = keys.findIndex(q => q.t > p);
	if (k === -1) return keys[keys.length - 1].v[ch];
	if (k === 0) return keys[0].v[ch];
	const a = keys[k - 1], b = keys[k], x = (p - a.t) / Math.max(b.t - a.t, 1e-6);
	return a.v[ch] + (b.v[ch] - a.v[ch]) * ease(Math.max(0, Math.min(1, x)), eas[ch]);
}
function under() { return keys.findIndex(q => Math.abs(q.t - frame) <= TOL); }

function write() {
	if (bufname) {
		try {
			const b = new Buffer(bufname);
			keys.forEach((q, i) => { b.poke(1, i, q.t); for (let c = 0; c < 4; c++) b.poke(c + 2, i, q.v[c]); });
		} catch (e) { post('kfview: buffer ' + bufname + ' ' + e + '\n'); }
	}
	outlet(0, 'nk', keys.length);
	mgraphics.redraw();
}
function changed() { write(); notifyclients(); }

function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const top = 4, bot = h - 4, Y = v => bot - v * (bot - top);
	// keyframe lines
	const u = under();
	keys.forEach((q, i) => {
		g.set_source_rgba(1, 1, 1, i === u ? 0.6 : 0.22); g.set_line_width(1);
		g.move_to(q.t * w, 0); g.line_to(q.t * w, h); g.stroke();
	});
	// curves
	for (let c = 0; c < 4; c++) {
		g.set_source_rgba(COLS[c][0], COLS[c][1], COLS[c][2], 0.95); g.set_line_width(1.4);
		const N = Math.max(40, Math.floor(w));
		for (let s = 0; s <= N; s++) { const x = s / N, y = Y(resp(evalAt(x, c), rsp[c])); if (s === 0) g.move_to(0, y); else g.line_to(x * w, y); }
		g.stroke();
	}
	keys.forEach((q, i) => {
		if (i === lit) g.set_source_rgba(1, 0.33, 0.25, 1); else g.set_source_rgba(0.85, 0.31, 0.25, 0.4);
		g.rectangle(Math.max(0, Math.min(w - 6, q.t * w - 3)), 0, 6, i === lit ? 6 : 3); g.fill();
	});
	// frame (dashed) and position
	g.set_source_rgba(0.6, 0.6, 0.6, 1); g.set_line_width(1);
	for (let y = 0; y < h; y += 6) { g.move_to(frame * w, y); g.line_to(frame * w, Math.min(h, y + 3)); }
	g.stroke();
	g.set_source_rgba(1, 1, 1, 1); g.set_line_width(1.5);
	g.move_to(pos * w, 0); g.line_to(pos * w, h); g.stroke();
	g.set_source_rgba(0.6, 0.6, 0.6, 1);
	g.select_font_face('Arial'); g.set_font_size(9);
	g.move_to(4, 11); g.show_text(keys.length ? keys.length + ' keys' : 'no keys: Add');
}

// ---- messages ----
function buf(name) { bufname = String(name); write(); }
function f(v) { frame = Math.max(0, Math.min(1, v)); followFrame(); mgraphics.redraw(); }
// when Frame sits on a keyframe the channel dials show its values (as the knobs edit it)
let following = false;
function followFrame() {
	const i = under();
	if (i < 0) return;
	following = true;
	for (let c = 0; c < 4; c++) outlet(0, 'set', c + 1, keys[i].v[c]);
	following = false;
}
function c(ch, v) {
	ch = Math.floor(ch) - 1; if (ch < 0 || ch > 3) return;
	chv[ch] = v;
	if (following) return;
	const i = under();
	if (i >= 0 && Math.abs(keys[i].v[ch] - v) > 1e-6) { keys[i].v[ch] = v; changed(); }
	else mgraphics.redraw();
}
function e(ch, v) { ch = Math.floor(ch) - 1; if (ch >= 0 && ch < 4) { eas[ch] = Math.round(v); mgraphics.redraw(); } }
function r(ch, v) { ch = Math.floor(ch) - 1; if (ch >= 0 && ch < 4) { rsp[ch] = v; mgraphics.redraw(); } }
function hit(i) { lit = i | 0; off.cancel(); off.schedule(200); mgraphics.redraw(); }
function p(v) { if (v === pos) return; pos = v; mgraphics.redraw(); }
function add() {
	const i = under();
	if (i >= 0) keys[i].v = chv.slice();
	else {
		if (keys.length >= MAXK) return;
		keys.push({ t: frame, v: chv.slice() });
		keys.sort((a, b) => a.t - b.t);
	}
	changed();
}
function del() {
	if (!keys.length) return;
	let best = 0;
	keys.forEach((q, i) => { if (Math.abs(q.t - frame) < Math.abs(keys[best].t - frame)) best = i; });
	keys.splice(best, 1);
	changed();
}
function clear() { keys = []; changed(); }

function onclick(x, y) { const [w] = dims(); outlet(0, 'frame', Math.max(0, Math.min(1, x / w))); }
function ondrag(x, y, but) { if (but) onclick(x, y); }

// ---- persistence (pattr, parameter type blob) ----
function getvalueof() {
	const a = [];
	keys.forEach(q => { a.push(q.t, q.v[0], q.v[1], q.v[2], q.v[3]); });
	return a.length ? a : [-1];
}
function setvalueof() {
	const a = arrayfromargs(arguments);
	keys = [];
	for (let i = 0; i + 4 < a.length && keys.length < MAXK; i += 5) {
		if (a[i] >= 0) keys.push({ t: a[i], v: [a[i + 1], a[i + 2], a[i + 3], a[i + 4]] });
	}
	keys.sort((a2, b) => a2.t - b.t);
	write();
}
