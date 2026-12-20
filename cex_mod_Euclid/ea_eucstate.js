// ea_eucstate.js - cex_audio_Euclid (from cex_audio_Filter/other/templates/eucstate.js)
// Keeps the four patterns for the displays, and does Reset and Scatter (object [v8]).
// Inlet 0: n|k|r|d <row 0-3> <v> (Steps, Fill, Rotate, Rate)   on <row> <v>   link <v>   now <a> <b> <c> <d> (steps being played)
//          reset | scatter | Reset 1 | Scatter 1 (from the Launchpad)
// Outlets: 0-3 the strips of layout A, 4 the rings of layout B: pat <row> <on> <bits...>, now <row> <step>
//          5 rsc <count> (to gen~: the patterns start again)      6 <key> <value> (Scatter, to the dials)

autowatch = 1;
inlets = 1;
outlets = 7;

const BEATS = [0.125, 1 / 6, 0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1, 2, 4];
const S = { n: [16, 12, 8, 13], k: [5, 7, 3, 4], r: [0, 2, 1, 0], d: [2, 2, 4, 3], on: [1, 1, 1, 1] };
let lnk = 0, count = 0;
const at = [-2, -2, -2, -2];
const md = (x, n) => ((x % n) + n) % n;

function bits(i) {
	const n = S.n[i], k = Math.min(S.k[i], n), o = [];
	for (let j = 0; j < n; j++) o.push(md(md(j - S.r[i], n) * k, n) < k ? 1 : 0);
	return o;
}
// rhythm 4 made of 1 and 2, drawn on the steps of rhythm 1
function linked() {
	const a = bits(0), b = bits(1), q = BEATS[S.d[0]] / BEATS[S.d[1]];
	return a.map((v, j) => {
		const p = j * q, w = Math.abs(p - Math.round(p)) < 1e-6 ? b[md(Math.round(p), b.length)] : 0;
		return lnk === 1 ? v | w : lnk === 2 ? v & (1 - w) : v & w;
	});
}
function send(i) {
	const b = i === 3 && lnk ? linked() : bits(i);
	outlet(4, ["pat", i, S.on[i]].concat(b));
	outlet(i, ["pat", i, S.on[i]].concat(b));
}
function anything(i, v) {
	const k = messagename;
	if (k === "Reset") reset();
	else if (k === "Scatter") scatter();
	else if (S[k]) { S[k][i] = v | 0; send(i); if (lnk && i < 2) send(3); }
}
function link(v) { lnk = v | 0; send(3); }
function now() {
	for (let i = 0; i < 4; i++) {
		const v = Math.round(arguments[i]);
		if (v === at[i]) continue;
		at[i] = v;
		outlet(4, "now", i, v);
		outlet(i, "now", i, v);
	}
}
function reset() { count = (count + 1) % 1000; outlet(5, "rsc", count + 1); }
function scatter() {
	const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
	for (let i = 1; i <= 4; i++) {
		const n = [5, 6, 7, 8, 8, 9, 10, 11, 12, 12, 13, 14, 15, 16, 16, 16][R(0, 15)];
		outlet(6, "Rate_" + i, [2, 2, 2, 3, 4, 4, 5][R(0, 6)]);
		outlet(6, "Steps_" + i, n);
		outlet(6, "Fill_" + i, R(2, Math.max(2, Math.round(n * 0.6))));
		outlet(6, "Rotate_" + i, R(0, n - 1));
	}
}
function loadbang() { for (let i = 0; i < 4; i++) send(i); }
