// violet = this track, amber = the other one, white line = the result. Drag across: Mutate
let S = [], sm = new Array(192).fill(-100), q3 = [];
function keyLive() {
	if (!data) return ""; S = data.peek(1, 0, 256); let q = "";
	for (let i = 1; i < 64; i++) for (const o of [0, 64, 128, 192]) if (S[i + o] === 0) S[i + o] = S[i - 1 + o];
	for (let i = 0; i < 192; i++) { sm[i] = Math.max(S[i], sm[i] - 2.5); if (i % 4 === 0) q += Math.round(lim(sm[i], -100, 0) / 2) + ";"; }
	return q;
}
function draw() {
	const w = W / 64, base = H - 14, h = d => lim((d + 90) / 90, 0, 1) * (H - 20);
	for (let i = 0; i < 64; i++) { col("p", 0.55); rect(i * w, base - h(sm[i]), w / 2, h(sm[i])); col("o", 0.55); rect(i * w + w / 2, base - h(sm[i + 64]), w / 2 - 0.5, h(sm[i + 64])); }
	col("w"); curve(63, u => { const i = Math.round(u * 63); return [(i + 0.5) * w, base - h(sm[i + 128])]; }, 1.5);
	col("p"); text("this", 4, H - 3); col("o"); text("other", W - 4, H - 3, 9.5, 1); const x = 30 + P.Mutate * (W - 64); col("d"); rect(30, H - 9, W - 64, 4); col("w"); dot(x, H - 7, 4);
}
function press() { return "x"; }
function move(x) { send("Mutate", (x - 30) / (W - 64)); }
