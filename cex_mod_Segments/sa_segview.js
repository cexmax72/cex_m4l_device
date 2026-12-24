// sa_segview.js - cex_audio_Segments (from cex_audio_Filter/other/templates/segview.js)
// cex_mod_Segments: drawing of the chain of segments (object [v8ui]), with the active segment,
// its phase and the output value. Display only.
// Inlet 0: t <i> <type 0 ramp / 1 step / 2 hold>, l <i> <loop>, m <i> <main>, a <i> <aux>, n <length>
//          v <active> <phase> <value>   (about 30 per second)   fn <name of the single-segment function>
// With Length 1 it draws the last 4 seconds of the output and the name of the function.

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const T = [0, 0, 2, 0, 1, 1], L = [0, 0, 1, 0, 0, 0], M = [0.25, 0.4, 0.6, 0.5, 0.3, 0.7], A = [0.5, 0.5, 0.3, 0.5, 0.2, 0.2];
let N = 4, act = 6, ph = 0, val = 0;
const NAMES = ['Ramp', 'Step', 'Hold'];
const TR = new Array(120).fill(0);
let fname = '', lastT = 0, still = 0, dirty = 0, drawn = 0;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function warp(t, curve) {
	const c = curve - 0.5, flip = c < 0;
	if (flip) t = 1 - t;
	const a = 128 * c * c;
	t = (1 + a) * t / (1 + a * t);
	return flip ? 1 - t : t;
}
function seqMode() {
	if (N < 3 || T[0] === 1 || L[0]) return false;
	for (let i = 1; i < N; i++) if (T[i] !== 1) return false;
	return true;
}
// end level and curve of each segment, with the rules of SegmentGenerator::Configure
function ends() {
	let first = -1;
	for (let i = 0; i < N; i++) if (T[i] === 0) { first = i; break; }
	const e = [], c = [];
	for (let i = 0; i < N; i++) {
		if (T[i] === 0) {
			c.push(A[i]);
			if (i === N - 1) e.push(0);
			else if (T[i + 1] !== 0) e.push(M[i + 1]);
			else if (i === first) e.push(1);
			else { e.push(A[i]); c[i] = 0.5; }
		} else { e.push(M[i]); c.push(0.5); }
	}
	return [e, c];
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	g.select_font_face('Arial');
	g.set_font_size(9);
	const top = 6, bot = h - 16, cw = w / N, Y = v => bot - Math.max(0, Math.min(1, v)) * (bot - top);
	if (N === 1) {
		g.set_source_rgba(0.25, 0.25, 0.25, 1); g.set_line_width(1);
		[0.25, 0.5, 0.75].forEach(q => { g.move_to(0, Y(q)); g.line_to(w, Y(q)); g.stroke(); });
		g.set_source_rgba(0.94, 0.66, 0.12, 1); g.set_line_width(1.6);
		for (let k = 0; k < TR.length; k++) { const x = k / (TR.length - 1) * w, y = Y(TR[k]); if (k === 0) g.move_to(x, y); else g.line_to(x, y); }
		g.stroke();
		g.set_source_rgba(0.24, 0.78, 0.78, 1); g.arc(w - 3, Y(val), 3, 0, Math.PI * 2); g.fill();
		g.set_source_rgba(0.6, 0.6, 0.6, 1); g.move_to(3, h - 4); g.show_text(fname);
		return;
	}
	const sq = seqMode();
	const [e, c] = ends();
	let prev = sq ? 0 : (N === 1 && T[0] === 0 ? 1 : 0);
	for (let i = 0; i < N; i++) {
		const x0 = i * cw;
		if (i === act) { g.set_source_rgba(0.94, 0.66, 0.12, 0.14); g.rectangle(x0, 0, cw, h); g.fill(); }
		if (L[i]) { g.set_source_rgba(0.24, 0.78, 0.78, 0.12); g.rectangle(x0, top, cw, bot - top); g.fill(); }
		g.set_source_rgba(0.25, 0.25, 0.25, 1); g.set_line_width(1);
		g.move_to(x0, 0); g.line_to(x0, h); g.stroke();
		g.set_source_rgba(0.94, 0.66, 0.12, 1); g.set_line_width(1.6);
		if (sq) {
			const v = i === 0 ? 0 : M[i];
			if (i > 0) { g.rectangle(x0 + 3, Y(v), cw - 6, bot - Y(v)); g.fill(); }
		} else if (T[i] === 0) {
			const s0 = prev;
			for (let k = 0; k <= 24; k++) {
				const t = k / 24, y = Y(s0 + (e[i] - s0) * warp(t, c[i]));
				if (k === 0) g.move_to(x0, y); else g.line_to(x0 + t * cw, y);
			}
			g.stroke();
		} else {
			g.move_to(x0, Y(M[i])); g.line_to(x0 + cw, Y(M[i])); g.stroke();
		}
		prev = sq ? 0 : e[i];
		g.set_source_rgba(0.6, 0.6, 0.6, 1);
		g.move_to(x0 + 3, h - 4);
		g.show_text((i + 1) + ' ' + (sq && i === 0 ? 'Seq' : NAMES[T[i]]) + (L[i] ? ' L' : ''));
	}
	if (act < N) {
		const xc = act * cw + (sq ? 0.5 : Math.max(0, Math.min(1, ph))) * cw;
		g.set_source_rgba(0.24, 0.78, 0.78, 1); g.set_line_width(1);
		g.move_to(xc, top); g.line_to(xc, bot); g.stroke();
		g.arc(xc, Y(val), 3, 0, Math.PI * 2); g.fill();
	}
}
function set(arr, i, v) { i = Math.floor(i); if (i >= 0 && i < 6) { arr[i] = v; mgraphics.redraw(); } }
function t(i, v) { set(T, i, Math.round(v)); }
function l(i, v) { set(L, i, v ? 1 : 0); }
function m(i, v) { set(M, i, v); }
function a(i, v) { set(A, i, v); }
function n(v) { N = Math.max(1, Math.min(6, Math.round(v))); mgraphics.redraw(); }
// [pak] sends a message for each of its inputs: the trace takes one point every 30 ms
function v(ac, p, x) {
	const same = Math.round(ac) === act && Math.abs(p - ph) < 0.0001 && Math.abs(x - val) < 0.0001;
	if (!same) { act = Math.round(ac); ph = p; val = x; still = 0; dirty = 1; }
	const now = Date.now();
	if (now - lastT >= 30) {
		lastT = now;
		if (still <= TR.length) { still++; TR.shift(); TR.push(val); if (N === 1) dirty = 1; }   // the trace is not flat yet
	}
	if (dirty && now - drawn >= 15) { dirty = 0; drawn = now; mgraphics.redraw(); }
}
function fn() { fname = arrayfromargs(arguments).join(' '); mgraphics.redraw(); }
