// cy_view.js - cex_midi_Cycles (generated from other/templates/view.js: edit the template)
// All the displays (object [v8ui]); the first argument says which one: rings, grid, strip, drums, mod, rows, snaps, save.
// Inlet 0: the messages of cy_engine.js      Outlet 0: do <...> (to cy_engine.js)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const MODE = String(jsarguments[1]), RATES = ["1/1","1/2","1/4","1/4T","1/8","1/8T","1/16","1/16T","1/32"], ROLES = ["Notes", "Drums", "Mod", "Echo"], DR = ["-", "K", "S", "H", "O"];
const RC = [[0.18,0.7,0.55],[0.37,0.69,0.86],[0.56,0.53,0.91],[0.9,0.54,0.66]], HUE = [[0.47, 0.47, 0.47], RC[0], RC[1], RC[2], RC[3], [0.94, 0.62, 0.25], [0.4, 0.78, 0.4], [0.88, 0.38, 0.35], [0.3, 0.76, 0.85], [0.9, 0.84, 0.35], [0.85, 0.42, 0.85], [0.42, 0.6, 0.95]];
const D = { sel: [0], r0: [], r1: [], r2: [], r3: [], p0: [], p1: [], p2: [], p3: [], m0: [], m1: [], m2: [], m3: [], pos: [-1, -1, -1, -1], cells: [], on: [], at: [-1, 0], map: [], modv: [0], snaps: [-1, 0] };
const USES = { rings: /^(sel|r\d)$/, grid: /^(cells|on|at)$/, strip: /^(sel|r\d|p\d|m\d|pos)$/, drums: /^(sel|map)$/, mod: /^(sel|modv)$/, rows: /^(sel|r\d|p\d|m\d|pos)$/, snaps: /^snaps$/, save: /^snaps$/ }[MODE];
const g = mgraphics, HIT = [];
let W = 0, H = 0;

const col = (c, a) => g.set_source_rgba(c[0], c[1], c[2], a === undefined ? 1 : a), GREY = [0.27, 0.27, 0.28], TX = [0.77, 0.77, 0.77], DIM = [0.55, 0.55, 0.55], WH = [0.95, 0.95, 0.95], INK = [0.08, 0.08, 0.08], AMB = [0.94, 0.66, 0.12], BG = [0.11, 0.11, 0.11];
const rect = (x, y, w, h, c, a) => { col(c, a); g.rectangle(x, y, w, h); g.fill(); };
const pill = (x, y, w, h, c, a) => { col(c, a); g.rectangle_rounded(x, y, w, h, 4, 4); g.fill(); };
function text(s, x, y, size, c, align) { g.select_font_face("Arial"); g.set_font_size(size); col(c || TX); const m = align ? g.text_measure(String(s))[0] * align : 0; g.move_to(x - m, y); g.show_text(String(s)); }
const hit = (x, y, w, h, ...m) => HIT.push([x, y, w, h, m]);
function button(x, y, w, h, s, on, c, ...m) { pill(x, y, w, h, on ? c : GREY); text(s, x + w / 2, y + h / 2 + 3, 9, on ? INK : TX, 0.5); if (m.length) hit(x, y, w, h, ...m); }
const lenText = r => (r[6] ? `intro ${r[6]} + loop ${r[7]}` : `loop ${r[7]}`);
function bars(x, y, w, h, i) {
	const r = D["r" + i], v = D["p" + i], m = D["m" + i], n = v.length, cw = Math.min(w / Math.max(1, n), 22), c = RC[i], cur = D.pos[i];
	rect(x, y, w, h, BG);
	v.forEach((b, j) => { const hh = (h - 2) * (b + 0.5) / r[2]; rect(x + j * cw + 0.5, y + h - hh, Math.max(1, cw - 1), hh, j === cur ? WH : m[j] ? [0.3, 0.3, 0.3] : c, j < r[6] && j !== cur ? 0.45 : r[0] ? 1 : 0.4); });
	if (r[6]) rect(x + r[6] * cw - 0.5, y, 1, h, AMB);
}
const DRAW = {
	rings() {
		const h = H / 4;
		for (let i = 0; i < 4; i++) {
			const r = D["r" + i], y = i * h, s = D.sel[0] === i;
			pill(0, y, W, h - 2, s ? [0.31, 0.31, 0.32] : [0.23, 0.23, 0.24]); hit(0, y, W, h, "sel", i);
			pill(3, y + 3, 21, h - 8, r[0] ? RC[i] : GREY); text(i + 1, 13.5, y + h / 2 + 2.5, 10, r[0] ? INK : TX, 0.5); hit(0, y, 26, h, "on", i);
			text(ROLES[r[1]], 30, y + h / 2 - 2, 9.5, s ? WH : TX); text(lenText(r), 30, y + h - 6, 8, DIM); text(RATES[r[5]], W - 5, y + h / 2 - 2, 9, TX, 1);
		}
	},
	grid() {
		const s = W / 8;
		for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
			const k = a * 8 + b, x = a * s, y = (7 - b) * s, id = D.cells[k];
			if (id === undefined || id < 0) { pill(x, y, s - 1.5, s - 1.5, [0.15, 0.15, 0.15]); continue; }
			if (k === D.at[0]) pill(x, y, s - 1.5, s - 1.5, WH); else pill(x, y, s - 1.5, s - 1.5, HUE[id % HUE.length], D.on[k] ? 1 : 0.3);
			if (k === D.at[1]) { col(k === D.at[0] ? INK : WH); g.set_line_width(1.4); g.rectangle(x + 1.7, y + 1.7, s - 4.9, s - 4.9); g.stroke(); }
			hit(x, y, s, s, "cell", a, b);
		}
	},
	strip() {
		const i = D.sel[0], r = D["r" + i];
		text(`next = ${r[3]}·a + ${r[4]}·b, modulo ${r[2]}`, 0, 9, 9, DIM);
		button(0, 14, 54, 14, "New rule", 0, AMB, "rule", -1, 1); text(lenText(r), W, 25, 9, TX, 1);
		bars(0, 32, W, H - 32, i);
	},
	drums() {
		const n = D.map[0] || 8, w = W / 8, c = RC[D.sel[0]];
		text("What each number plays", 0, 8, 9, DIM);
		for (let b = 0; b < 8; b++) { const d = D.map[b + 1] || 0; if (b < n) { button(b * w, 13, w - 1.5, 23, DR[d], d, c, "drum", b); text(b, b * w + w / 2, 46, 8, DIM, 0.5); } else pill(b * w, 13, w - 1.5, 23, [0.15, 0.15, 0.15]); }
		text("Kick · Snare · Hat · Open · - rest", 0, 59, 8.5, DIM);
	},
	mod() { rect(0, 0, W, H, BG); rect(0, 0, W * D.modv[0], H, RC[D.sel[0]]); text(Math.round(D.modv[0] * 100) + " %", W - 5, H / 2 + 3.5, 10, WH, 1); },
	rows() {
		const h = H / 4;
		for (let i = 0; i < 4; i++) {
			const r = D["r" + i], y = i * h, t = lenText(r).split(" + "), c = RC[i];
			pill(0, y, W, h - 2.5, D.sel[0] === i ? [0.27, 0.27, 0.28] : [0.22, 0.22, 0.23]); hit(0, y, W, h, "sel", i);
			pill(4, y + 4, 28, h - 11, r[0] ? c : GREY); text(i + 1, 18, y + h / 2 + 3, 12, r[0] ? INK : TX, 0.5); hit(0, y, 34, h, "on", i);
			ROLES.forEach((s, j) => button(38 + (j % 2) * 38, y + 4 + (j >> 1) * 15, 36, 13.5, s, r[1] === j, c, "role", i, j));
			button(119, y + 4, 16, h - 11, "‹", 0, c, "rate", i, -1); text(RATES[r[5]], 155, y + h / 2 + 2, 10, TX, 0.5); button(175, y + 4, 16, h - 11, "›", 0, c, "rate", i, 1);
			text(`${r[3]}·a + ${r[4]}·b`, 199, y + 14, 9, TX); text("modulo " + r[2], 199, y + 28, 8.5, DIM);
			button(251, y + 4, 34, h - 11, "Rule", 0, c, "rule", i, 1); bars(291, y + 3, 196, h - 9, i);
			text(t[0], 492, y + 14, 9, TX); if (t[1]) text(t[1], 492, y + 28, 9, TX);
		}
	},
	snaps() { const w = W / 8, h = H / 4; for (let k = 0; k < 32; k++) button((k % 8) * w, (k >> 3) * h, w - 2, h - 2, k + 1, k === D.snaps[0] || D.snaps[k + 2], k === D.snaps[0] ? WH : [0.37, 0.56, 0.82], "snap", k); },
	save() { button(0, 0, W, H, "Save", D.snaps[1], AMB, "save"); }
};
function anything() {
	const k = messagename; if (!(k in D)) return;
	D[k] = arrayfromargs(arguments); if (USES.test(k)) mgraphics.redraw();
}
function paint() {
	[W, H] = mgraphics.size; HIT.length = 0;
	if (!D.r0.length || !D.r3.length) return;
	DRAW[MODE]();
}
function onclick(x, y, but, cmd, shift) {
	for (let i = HIT.length - 1; i >= 0; i--) { const [a, b, w, h, m] = HIT[i]; if (x >= a && x < a + w && y >= b && y < b + h) { outlet(0, "do", ...(m[0] === "snap" && shift ? ["unsnap", m[1]] : m)); return; } }
}
