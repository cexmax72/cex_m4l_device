// od_view.js - cex_instr_OrbitDrum: the circular displays and the value lane ([v8ui]).
// mode one: ring of the selected track | eight: one ring per track | big: concentric rings (window) |
// lane: values per step | outs: output pair of each track | pats: the 16 patterns (full, playing, waiting for the next bar). The views read patterns and playheads from the buffers and only send edits
// (toggle, edit, select, setmute, choose) to od_engine.js.

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const NT = 8, NS = 64, NF = 8, TP = 2 * Math.PI;
const NAMES = ["Kick", "Snare", "Hat", "Open", "Clap", "Tom", "Rim", "Perc"];
const COL = [[0.36, 0.79, 0.65], [0.94, 0.66, 0.12], [0.69, 0.66, 0.93], [0.94, 0.6, 0.48], [0.52, 0.72, 0.92], [0.59, 0.77, 0.35], [0.93, 0.58, 0.69], [0.75, 0.75, 0.75]];
const LANES = [[0, 1], [0, 1], [-0.5, 0.5], [1, 8], [-24, 24], [-1, 1], [-1, 1], [0, 21]];
const CONDS = ["-", "1st", "!1st", "Pre", "!Pre", "1:2", "2:2", "1:3", "2:3", "3:3", "1:4", "2:4", "3:4", "4:4", "1:8", "2:8", "3:8", "4:8", "5:8", "6:8", "7:8", "8:8"];
let md = "", side = -1, layoutNow = 0, bd = null, bp = null, bs = null, sel = 0, pat = 0, fil = 0, lane = 0;
let dat = [], len = new Array(NT).fill(16), mute = new Array(NT).fill(0), st = new Array(64).fill(0), last = "", hover = null, full = null, pair = new Array(NT).fill(0), rec = 0, note = "";
const quiet = new Task(() => { note = ""; mgraphics.redraw(); });

function bufs(a, b, c) { bd = new Buffer(a); bp = new Buffer(b); bs = new Buffer(c); read(); }
function view(m, s) { md = m; side = s; }              // s = layout where it is visible (-1 always)
function anything() {
	const v = arguments[0];
	switch (messagename) {
		case "sel": sel = v; break;
		case "pat": pat = v; read(); break;
		case "fill": fil = v; read(); break;
		case "lane": lane = v; hover = null; break;
		case "layout": layoutNow = v; break;
		case "dirty": read(); break;
		case "rec": rec = v; break;
		case "say": note = String(v); quiet.cancel(); quiet.schedule(2500); break;
		default: return;
	}
	mgraphics.redraw();
}
function read() {
	if (!bd) return;
	const base = (pat * 2 + fil) * NT * NS * NF;
	for (let t = 0; t < NT; t++) {
		dat[t] = [].concat(bd.peek(1, base + t * NS * NF, NS * NF));
		len[t] = Math.max(1, Number(bp.peek(1, (pat * NT + t) * 8, 1)) || 1);
	}
	mute = [].concat(bp.peek(1, 1024, NT));
	pair = [].concat(bp.peek(1, 1032, NT));
	if (md === "pats") {                                   // all the patterns once, then only the edited one
		if (!full || pat !== fullAt) { full = []; for (let p = 0; p < 16; p++) full.push(hasNotes(p)); fullAt = pat; }
		else full[pat] = hasNotes(pat);
	}
	st = [].concat(bs.peek(1, 0, 64));
}
let fullAt = -1;
function hasNotes(p) {
	const a = [].concat(bd.peek(1, p * 2 * NT * NS * NF, NT * NS * NF));
	for (let i = 0; i < a.length; i += NF) if (a[i] > 0.5) return true;
	return false;
}
const timer = new Task(() => {
	if (!bs || (side >= 0 && side !== layoutNow)) return;
	st = [].concat(bs.peek(1, 0, 64));
	const k = st.slice(0, 10).concat(st.slice(48, 56)).join(" ");
	if (k !== last) { last = k; mgraphics.redraw(); }
});
timer.interval = 40;
timer.repeat();
function notifydeleted() { timer.cancel(); }

function rings() {                                     // [track, cx, cy, radius, dot]
	const [W, H] = mgraphics.size;
	if (md === "one") return [[sel, W / 2, H / 2, Math.min(W, H) / 2 - 12, 8]];
	if (md === "eight") return NAMES.map((n, t) => [t, W / 8 * (2 * (t % 4) + 1), H / 4 * (t > 3 ? 3 : 1), Math.min(W / 8, H / 4) - 6, 4]);
	const R = Math.min(W - 150, H) / 2 - 14;
	return NAMES.map((n, t) => [t, R + 14, H / 2, R * (1 - t * 0.115), R * 0.045]);
}
function ang(t, i) { return ((i + (st[48 + t] || 0)) / len[t]) * TP - Math.PI / 2; }
function rgb(t, k, a) { const c = COL[t]; mgraphics.set_source_rgba(Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k), a === undefined ? 1 : a); }
function grey(g) { mgraphics.set_source_rgba(g, g, g, 1); }
function disc(x, y, r) { mgraphics.ellipse(x - r, y - r, 2 * r, 2 * r); mgraphics.fill(); }
function circle(x, y, r) { mgraphics.ellipse(x - r, y - r, 2 * r, 2 * r); mgraphics.stroke(); }
function text(s, x, y, size, g) {
	mgraphics.select_font_face("Arial"); mgraphics.set_font_size(size); grey(g);
	const w = mgraphics.text_measure(s)[0]; mgraphics.move_to(x - w / 2, y); mgraphics.show_text(s);
}
function paint() {
	const [W, H] = mgraphics.size;
	grey(0.1); mgraphics.rectangle(0, 0, W, H); mgraphics.fill();
	if (!dat.length) return;
	if (md === "lane") { paintLane(W, H); return; }
	if (md === "pats") { paintPats(W, H); return; }
	if (md === "outs") { paintOuts(W, H); return; }
	const playing = st[9] > 0.5 && st[8] === pat;
	rings().forEach(([t, cx, cy, r, d]) => {
		const n = len[t], dim = mute[t] ? 0.35 : 1, s = Math.min(d, Math.PI * r / n * 0.85);
		mgraphics.set_line_width(t === sel ? 1.5 : 1);
		grey(t === sel ? 0.45 : 0.25); circle(cx, cy, r);
		for (let i = 0; i < n; i++) {
			const a = ang(t, i), x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), b = i * NF;
			if (dat[t][b] > 0.5) {
				grey(0.1); disc(x, y, s);
				rgb(t, dim, 0.35 + 0.65 * dat[t][b + 2]);       // opacity = probability, size = velocity
				disc(x, y, s * (0.45 + 0.55 * dat[t][b + 1]));
			} else { grey(0.4); disc(x, y, Math.max(1, s * 0.4)); }
			if (playing && st[t] === i) { grey(1); mgraphics.set_line_width(1.5); circle(x, y, s); }
		}
		if (md === "eight") { text(NAMES[t], cx, cy + 2, 10, mute[t] ? 0.4 : 0.8); text(mute[t] ? "mute" : String(n), cx, cy + 13, 9, 0.5); }
	});
	if (md === "one") {
		text(NAMES[sel], W / 2, H / 2 - 4, 13, 0.85);
		text(len[sel] + " steps", W / 2, H / 2 + 10, 10, 0.6);
		text("P" + (pat + 1) + (fil ? " Fill" : "") + (mute[sel] ? " mute" : ""), W / 2, H / 2 + 23, 10, 0.6);
		if (note) text(note, W / 2, H / 2 - 24, 10, 1);
		else if (rec) { mgraphics.set_source_rgba(0.9, 0.25, 0.2, 1); disc(W / 2, H / 2 - 26, 4); }
	}
	if (md === "big") NAMES.forEach((nm, t) => {
		const y = 40 + t * 34;
		rgb(t, mute[t] ? 0.35 : 1); disc(W - 120, y, 7);
		mgraphics.select_font_face("Arial"); mgraphics.set_font_size(13); grey(t === sel ? 1 : 0.65);
		mgraphics.move_to(W - 106, y + 5); mgraphics.show_text(nm + " " + len[t] + (mute[t] ? " mute" : ""));
	});
}
function paintLane(W, H) {
	if (lane === 7) { paintConds(W, H); return; }
	const n = len[sel], w = W / n, [a, b] = LANES[lane], zero = a < 0 ? H / 2 : H, f = lane + 1, playing = st[9] > 0.5 && st[8] === pat;
	for (let i = 0; i < n; i++) {
		const o = i * NF, y = H - (dat[sel][o + f] - a) / (b - a) * H;
		if (i % 4 === 0) { grey(0.14); mgraphics.rectangle(i * w, 0, w, H); mgraphics.fill(); }
		if (dat[sel][o] > 0.5) rgb(sel, playing && st[sel] === i ? 1.3 : 0.85); else grey(0.25);
		mgraphics.rectangle(i * w + 0.5, Math.min(y, zero) - (a < 0 ? 1 : 2), Math.max(1, w - 1), Math.abs(zero - y) + 2); mgraphics.fill();
	}
	if (hover) { const v = hover[1]; text("step " + (hover[0] + 1) + "  " + (f === 4 || f === 5 ? Math.round(v) : v.toFixed(2)), 40, 10, 9, 0.9); }
}

function condAt(i) { return Math.max(0, Math.round(dat[sel][i * NF]) - 1); }
function paintConds(W, H) {
	const n = len[sel], w = W / n, playing = st[9] > 0.5 && st[8] === pat;
	for (let i = 0; i < n; i++) {
		const c = condAt(i);
		grey(i % 4 === 0 ? 0.2 : 0.16); mgraphics.rectangle(i * w + 0.5, 0, Math.max(1, w - 1), H); mgraphics.fill();
		if (dat[sel][i * NF] < 0.5) continue;
		rgb(sel, playing && st[sel] === i ? 1.3 : 0.85, c ? 1 : 0.4);
		const h = 3 + (H - 3) * c / 21;
		mgraphics.rectangle(i * w + 0.5, H - h, Math.max(1, w - 1), h); mgraphics.fill();
		if (c && w >= 13) { const y = Math.max(22, H - h - 3); text(CONDS[c], (i + 0.5) * w, y, w >= 18 ? 9 : 7, 0.95); }
	}
	if (hover) text("step " + (hover[0] + 1) + "  " + CONDS[Math.round(hover[1])], 40, 10, 9, 0.9);
}
function paintOuts(W, H) {
	const h = H / 9, w = (W - 36) / 4;
	["1/2", "3/4", "5/6", "7/8"].forEach((s, k) => text(s, 36 + (k + 0.5) * w, h - 3, 9, 0.6));
	for (let t = 0; t < NT; t++) {
		mgraphics.select_font_face("Arial"); mgraphics.set_font_size(9); grey(t === sel ? 0.95 : 0.65);
		mgraphics.move_to(2, (t + 2) * h - 3); mgraphics.show_text(NAMES[t]);
		for (let k = 0; k < 4; k++) {
			if (pair[t] === k) rgb(t, mute[t] ? 0.4 : 1); else grey(0.25);
			mgraphics.rectangle(36 + k * w + 1, (t + 1) * h + 1, w - 2, h - 2); mgraphics.fill();
		}
	}
}
function paintPats(W, H) {
	const w = W / 4, h = H / 4;
	for (let p = 0; p < 16; p++) {
		const x = (p % 4) * w, y = (p >> 2) * h, on = p === pat;
		if (on) mgraphics.set_source_rgba(0.94, 0.66, 0.12, 1); else grey(0.27);
		mgraphics.rectangle(x + 1, y + 1, w - 2, h - 2); mgraphics.fill();
		text(String(p + 1), x + w / 2, y + h / 2 + 4, 11, on ? 0.1 : full && full[p] ? 0.9 : 0.5);
		if (st[9] > 0.5 && st[8] === p) { rgb(0, 1); mgraphics.rectangle(x + 3, y + h - 5, w - 6, 2); mgraphics.fill(); }
	}
}

// ---------- mouse ----------
function laneAt(x, y) {
	const [W, H] = mgraphics.size, i = Math.max(0, Math.min(len[sel] - 1, Math.floor(x / W * len[sel]))), [a, b] = LANES[lane];
	let v = a + (b - a) * Math.max(0, Math.min(1, 1 - y / H));
	if (lane === 7) v = Math.round(v);
	if (a < 0 && Math.abs(v) < (b - a) * 0.025) v = 0;       // snaps to the centre
	hover = [i, v];
	outlet(0, "edit", sel, i, lane + 1, v);
}
function onclick(x, y) {
	if (md === "lane") { laneAt(x, y); return; }
	const W = mgraphics.size[0];
	if (md === "pats") { outlet(0, "choose", Math.min(3, Math.floor(y / mgraphics.size[1] * 4)) * 4 + Math.min(3, Math.floor(x / W * 4))); return; }
	if (md === "outs") {
		const t = Math.floor(y / mgraphics.size[1] * 9) - 1, k = Math.min(3, Math.floor((x - 36) / (W - 36) * 4));
		if (t >= 0 && t < NT) { if (k < 0) outlet(0, "select", t); else outlet(0, "setpair", t, k); }
		return;
	}
	if (md === "big" && x > W - 135) {                   // legend: the dot mutes, the name selects
		const t = Math.round((y - 40) / 34);
		if (t >= 0 && t < NT) outlet(0, x < W - 110 ? "setmute" : "select", t);
		return;
	}
	let best = null, near = 12;
	for (const [t, cx, cy, r] of rings()) {
		if (md === "eight" && Math.hypot(x - cx, y - cy) < r * 0.6) {   // centre: first selects, then mutes
			outlet(0, t === sel ? "setmute" : "select", t);
			return;
		}
		for (let i = 0; i < len[t]; i++) {
			const a = ang(t, i), e = Math.hypot(x - cx - r * Math.cos(a), y - cy - r * Math.sin(a));
			if (e < near) { near = e; best = [t, i]; }
		}
	}
	if (!best) return;
	if (best[0] !== sel) outlet(0, "select", best[0]);
	outlet(0, "toggle", best[0], best[1]);
}
function ondrag(x, y, but) {
	if (md !== "lane") return;
	if (but) laneAt(x, y); else { hover = null; mgraphics.redraw(); }
}
