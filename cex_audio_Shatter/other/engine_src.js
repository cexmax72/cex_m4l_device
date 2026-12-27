// engine_src.js - cex_audio_Shatter: writes the GenExpr code of the engine (shatter.genexpr).
// One gen~ does everything: sequencer, ten effects in series, dry/wet. The parts that are the same for every
// effect (block, filter, pan, volume, mix) are written once here. Edit this file, not shatter.genexpr.
//
// in1 in2 = sound, in3 = phase of the beat ([phasor~ 4n @lock 1])
// dat: ((scene*11 + lane)*16 + step)*4: on, steps since the start of the block, length of the block. Lane 10 = Random
// par: (scene*11 + lane)*10 + n: values 0..1 (n 0-3 of the effect, 4 filter, 5 pan, 6 volume, 7 mix; Random: 10 weights)
//      1760...: beats of the divisions
// st (for the displays): 0 step, 1 scene, 2 pattern on, 4-13 effects, 32-159 input peaks, 160-287 output peaks (8 per step)
'use strict';
const FX = ['Retrig', 'Shuffle', 'Stretch', 'Reverse', 'Tape', 'Gate', 'Delay', 'Drive', 'Crush', 'Ring'];
const DIVS = [['1/2', 2], ['1/4D', 1.5], ['1/4', 1], ['1/8D', 0.75], ['1/4T', 2 / 3], ['1/8', 0.5], ['1/16D', 0.375], ['1/8T', 1 / 3], ['1/16', 0.25],
	['1/16T', 1 / 6], ['1/32', 0.125], ['1/32T', 1 / 12], ['1/64', 0.0625], ['1/128', 0.03125]];
const N = 262144, NDIV = DIVS.length;

const decl = [], H = (n, v = 0) => { decl.push(`History ${n}(${v});`); };
// linear read of buffer b at the absolute sample p -> l, r
const read = (b, p, l, r) => `
	qi = floor(${p}); qf = ${p} - qi; q0 = qi - ${N} * floor(qi / ${N}); q1 = q0 + 1; if (q1 >= ${N}) { q1 = 0; }
	ya = peek(${b}, q0, 0); yb = peek(${b}, q1, 0); ${l} = ya + qf * (yb - ya);
	ya = peek(${b}, q0, 1); yb = peek(${b}, q1, 1); ${r} = ya + qf * (yb - ya);`;
const write = (b, l, r) => `poke(${b}, ${l}, wi, 0); poke(${b}, ${r}, wi, 1);`;
// reading head with crossfade: jump() moves it, the old position goes on while it fades out
const heads = k => { ['hA', 'sA', 'hB', 'sB', 'xf', 'xd'].forEach(n => H(n + k)); };
const jump = (k, pos, rate, fade) => `hB${k} = hA${k}; sB${k} = sA${k}; hA${k} = ${pos}; sA${k} = ${rate}; xf${k} = 1; xd${k} = 1 / max(1, ${fade});`;
const play = (k, b) => `
	hA${k} = clamp(hA${k}, now - ${N - 16}, now);${read(b, 'hA' + k, 'wl', 'wr')}
	hA${k} = hA${k} + sA${k};
	if (xf${k} > 0) {
		hB${k} = clamp(hB${k}, now - ${N - 16}, now);${read(b, 'hB' + k, 'vl', 'vr')}
		hB${k} = hB${k} + sB${k};
		wl = wl + xf${k} * (vl - wl); wr = wr + xf${k} * (vr - wr);
		xf${k} = max(0, xf${k} - xd${k});
	}`;
const div = v => `peek(par, 1760 + floor(${v} * ${NDIV - 1} + 0.5), 0)`;

// gen~: never call a function inside the condition of an if (the compiler stops with an internal error).
// every effect: hist = its variables, always = done even when it is off, ctl = its values (v0-v3 are 0..1), on = start of a block, run = sound
const E = [
	{   // Retrig: division, decay, pitch per repeat, acceleration
		buf: 1, heads: 1, hist: ['rt', 'rd', 'rk', 'rg', 'rs', 'rdec', 'rpit', 'racc', 'rgs'],
		ctl: `dv = ${div('v0')}; rbase = dv * spb; rdec = 1 - v1 * 0.6; rpit = floor((v2 - 0.5) * 24 + 0.5); racc = pow(2, (0.5 - v3) * 1.2);`,
		on: `rt = 0; rd = rbase; rk = 0; rg = 1; rgs = 1; rs = now; ${jump(0, 'now', '1', 'fd')}`,
		run: `if (age0 < ${N - 64}) { ${write('b0', 'xl', 'xr')} }
	if (rt >= rd) {
		rt = rt - rd; rk = rk + 1; rd = clamp(rd * racc, 0.002 * samplerate, ${N / 2}); rg = rg * rdec;
		ra = pow(2, clamp(rpit * rk, -48, 36) / 12);
		${jump(0, 'rs', 'ra', 'fd')}
	}
	rt = rt + 1;${play(0, 'b0')}
	rgs = rgs + (rg - rgs) * ksm; wl = wl * rgs; wr = wr * rgs;`, extra: ['rbase']
	},
	{   // Shuffle: slice, amount, range, reverse
		buf: 1, heads: 1, hist: ['ut', 'ud', 'uam', 'urg', 'urv', 'uk'], always: write('b1', 'xl', 'xr'),
		ctl: `dv = ${div('v0')}; ud = dv * spb; uam = v1; urg = 1 + floor(v2 * 15 + 0.5); urv = v3;`,
		on: `ut = ud; uk = 0; hA1 = now; sA1 = 1; xf1 = 0;`,
		run: `if (ut >= ud) {
		ut = ut - ud; if (ut >= ud) { ut = 0; }
		uk = uk + 1; h1 = hash(key1 + uk * 3.1); h2 = hash(key1 + uk * 5.3 + 7); h3 = hash(key1 + uk * 7.7 + 13);
		un = 1 + floor(h2 * urg * 0.9999);
		up = now; ur = 1;
		if (h1 < uam) { up = now - min(floor(un * ud), ${N - 4096}); if (h3 < urv) { up = min(now, up + floor(ud)); ur = -1; } }
		${jump(1, 'up', 'ur', 'fd')}
	}
	ut = ut + 1;${play(1, 'b1')}`
	},
	{   // Stretch: speed, grain, jitter, pitch
		buf: 1, hist: ['tv', 'ta', 'tb', 'tpa', 'tpb', 'tsp', 'tgr', 'tji', 'trt'], always: write('b2', 'xl', 'xr'),
		ctl: `tsp = v0; tgr = 0.01 * pow(20, v1) * samplerate; tji = v2; trt = pow(2, floor((v3 - 0.5) * 24 + 0.5) / 12);`,
		on: `tv = now; tpa = 0.5; tpb = 0; ta = now - max(0, trt - 1) * tgr * 0.5; tb = now - max(0, trt - 1) * tgr;`,
		run: `tn = abs(noise());
	if (tpa >= 1) { tpa = tpa - 1; ta = tv - max(0, trt - 1) * tgr - tji * tn * tgr * 2; }
	if (tpb >= 1) { tpb = tpb - 1; tb = tv - max(0, trt - 1) * tgr - tji * tn * tgr * 2; }
	ta = clamp(ta, now - ${N - 16}, now); tb = clamp(tb, now - ${N - 16}, now);${read('b2', 'ta', 'wl', 'wr')}${read('b2', 'tb', 'vl', 'vr')}
	tw = 0.5 - 0.5 * cos(twopi * tpa); tz = 0.5 - 0.5 * cos(twopi * tpb); tq = 1 / max(0.5, tw + tz);
	wl = (wl * tw + vl * tz) * tq; wr = (wr * tw + vr * tz) * tq;
	ta = ta + trt; tb = tb + trt; tpa = tpa + 1 / tgr; tpb = tpb + 1 / tgr;
	tv = max(tv + tsp, now - ${N - 65536});`
	},
	{   // Reverse: length, chance, fade, pitch
		buf: 1, heads: 1, hist: ['vt', 'vd', 'vch', 'vfd', 'vrt', 'vk'], always: write('b3', 'xl', 'xr'),
		ctl: `dv = ${div('v0')}; vd = dv * spb; vch = v1; vfd = 0.001 * pow(50, v2) * samplerate; vrt = pow(2, floor((v3 - 0.5) * 24 + 0.5) / 12);`,
		on: `vt = vd; vk = 0; hA3 = now; sA3 = 1; xf3 = 0;`,
		run: `if (vt >= vd) {
		vt = vt - vd; if (vt >= vd) { vt = 0; }
		vk = vk + 1; h1 = hash(key3 + vk * 3.7); vr1 = 1; if (h1 < vch) { vr1 = -vrt; }
		${jump(3, 'now', 'vr1', 'min(vfd, vd * 0.5)')}
	}
	vt = vt + 1;${play(3, 'b3')}`
	},
	{   // Tape: time, curve, mode (stop, start, stop and start), wow
		buf: 1, hist: ['pp', 'ptm', 'pcv', 'pmo', 'pww', 'pgs'],
		ctl: `ptm = 0.05 + 0.95 * v0; pcv = pow(4, v1 * 2 - 1); pmo = floor(v2 * 2 + 0.5); pww = v3 * 0.12;`,
		on: `pp = now; pgs = 1; if (pmo > 0.5 && pmo < 1.5) { pgs = 0; }`,
		run: `${write('b4', 'xl', 'xr')}
	puu = clamp(age4 / max(1, ptm * len4), 0, 1); pr = 0;
	if (pmo < 0.5) { pr = 1 - pow(puu, pcv); }
	else {
		if (pmo < 1.5) { pr = pow(puu, pcv); }
		else { if (puu < 0.5) { pr = 1 - pow(puu * 2, pcv); } else { pr = pow(puu * 2 - 1, pcv); } }
	}
	pr = pr * (1 + pww * sin(twopi * 3.1 * age4 / samplerate));
	pp = clamp(pp, now - ${N - 16}, now);${read('b4', 'pp', 'wl', 'wr')}
	pp = pp + pr; pgs = pgs + (min(1, pr * 8) - pgs) * ksm; wl = wl * pgs; wr = wr * pgs;`
	},
	{   // Gate: division, width, shape, swing
		hist: ['gtm', 'gd', 'gwi', 'gsh', 'gsw', 'gk', 'gev'],
		ctl: `dv = ${div('v0')}; gd = dv * spb; gwi = 0.05 + 0.95 * v1; gsh = v2; gsw = v3 * 0.5;`,
		on: `gtm = 0; gk = 0; gev = 1;`,
		run: `if (gtm >= gd) { gtm = gtm - gd; if (gtm >= gd) { gtm = 0; } gk = 1 - gk; }
	gp = gtm / gd - gk * gsw; go = 0;
	if (gp >= 0 && gp < gwi) { go = 1 - gsh * gp / gwi; }
	gev = gev + (go - gev) * ksm; gtm = gtm + 1; wl = xl * gev; wr = xr * gev;`
	},
	{   // Delay: time, feedback, width (ping-pong), tail. It adds to the sound; the repeats can go on after the block
		buf: 1, hist: ['dt', 'dtt', 'dfb', 'dwi', 'dta', 'dst', 'dql', 'dmax'], tail: 1,
		ctl: `dv = ${div('v0')}; dtt = min(dv * spb, ${N - 4096}); dfb = v1 * 0.95; dwi = v2; dta = v3;
		dmax = min(12 * samplerate, dtt * (1 + 7 / max(0.05, -log(max(0.001, dfb)))));  if (dta < 0.005) { dmax = 0; }`,
		on: `if (dql >= dmax) { dst = now; dt = dtt; } dql = 0;`,
		run: `dt = dt + (dtt - dt) * 0.0005; dp = now - dt; yl = 0; yr = 0;
	if (dp >= dst + 1) {${read('b6', 'dp', 'yl', 'yr')}
	}
	dl = xl * (1 - dwi) + (xl + xr) * 0.5 * dwi; dr = xr * (1 - dwi);
	dl = dl * a6 + dfb * (yl * (1 - dwi) + yr * dwi); dr = dr * a6 + dfb * (yr * (1 - dwi) + yl * dwi);
	dl = clamp(dl, -3, 3); dr = clamp(dr, -3, 3);
	${write('b6', 'dl', 'dr')}
	dql = dql + 1; if (a6 > 0) { dql = 0; }
	wl = yl; wr = yr;`
	},
	{   // Drive: amount, type (soft, hard, fold, rectify), tone, bias
		hist: ['oa', 'oc', 'oty', 'oto', 'obi', 'o1', 'o2', 'oz', 'oy', 'ozr', 'oyr'],
		ctl: `oa = pow(10, v0 * 42 / 20); oc = pow(oa, -0.55); oty = floor(v1 * 3 + 0.5); oto = 1 - exp(-twopi * min(0.45 * samplerate, 400 * pow(50, v2)) / samplerate); obi = v3 * 0.8;`,
		on: `o1 = 0; o2 = 0;`,
		run: `wl = shape(xl * oa + obi, oty); wr = shape(xr * oa + obi, oty);
	oy = wl - oz + 0.9995 * oy; oz = wl; oyr = wr - ozr + 0.9995 * oyr; ozr = wr;
	o1 = o1 + (oy - o1) * oto; o2 = o2 + (oyr - o2) * oto; wl = o1 * oc; wr = o2 * oc;`
	},
	{   // Crush: rate, bits, jitter, smooth
		hist: ['cp', 'cr', 'cq', 'cj', 'cs1', 'cl', 'cz', 'cl0', 'cz0'],
		ctl: `cr = min(1, 200 * pow(240, v0) / samplerate); cq = pow(2, v1 * 15); cj = v2; cs1 = v3;`,
		on: `cp = 1; cl = xl; cz = xr;`,
		run: `cn = noise(); cp = cp + cr * (1 + cj * cn * 0.95);
	if (cp >= 1) { cp = cp - floor(cp); cl0 = cl; cz0 = cz; cl = floor(xl * cq + 0.5) / cq; cz = floor(xr * cq + 0.5) / cq; }
	wl = cl + cs1 * (1 - cp) * (cl0 - cl); wr = cz + cs1 * (1 - cp) * (cz0 - cz);`
	},
	{   // Ring: frequency, depth, sweep over the block, stereo
		hist: ['np', 'nf', 'nde', 'nsw', 'nst'],
		ctl: `nf = pow(5000, v0); nde = v1; nsw = (v2 - 0.5) * 6; nst = v3 * 0.5;`,
		on: `np = 0.25;`,
		run: `np = np + nf * pow(2, nsw * min(1, age9 / len9)) / samplerate; np = np - floor(np);
	wl = xl * (1 - nde + nde * sin(twopi * np)); wr = xr * (1 - nde + nde * sin(twopi * (np + nst)));`
	}
];

function code() {
	decl.length = 0;
	['now', 'lph', 'cs', 'pend', 'ltrg', 'lqz -1', 'p0', 'lpl', 'lkey -1', 'free', 'lbin -1', 'pin', 'pout', 'mxs 1', 'lvs 1', 'mfs 1', 'mg', 'm1', 'm2', 'm3', 'm4', 'evs', 'rsel -1']
		.forEach(s => { const [n, v] = s.split(' '); H(n, v || 0); });
	for (const [k, e] of E.entries()) {
		['on', 'id', 'a', 'tg0', 'age', 'len', 'key', 'c0', 'c1', 'c2', 'c3', 'fg', 'fm', 'f1', 'f2', 'f3', 'f4', 'gl', 'gr', 'mx', 'tl', 'tr', 'tm', 'nl'].forEach(n => H(n + k, n === 'id' ? -1 : n === 'len' || n === 'nl' ? 1 : 0));
		e.hist.concat(e.extra || []).forEach(n => H(n, n === 'dql' ? 1e9 : ['rd', 'rbase', 'ud', 'vd', 'gd', 'tgr', 'dtt', 'dt', 'cq'].includes(n) ? 4800 : 0));
		if (e.heads) heads(k);
	}
	const fx = E.map((e, k) => {
		const run = e.tail ? `a${k} > 0 || tg > 0 || dql < dmax` : `a${k} > 0 || tg > 0`;
		return `
// ---------- ${FX[k]}
${e.always || ''}
tg = max(on${k} * po, pu${k}); if (solo >= 0 && solo != ${k}) { tg = 0; }
st1 = 0;
if (tg > 0.5 && (tg0${k} < 0.5 || (nw${k} > 0.5 && pu${k} < 0.5))) { st1 = 1; }
tg0${k} = tg;
if (${run}) {
	if (st1 > 0.5) {
		age${k} = 0; key${k} = id${k} * 1.37 + seed * 0.713 + ${k * 11}; len${k} = max(1, nl${k} * spst);
		if (pu${k} > 0.5) { len${k} = 2 * spb; key${k} = now * 0.0137; }
		c0${k} = hash(key${k} + 1) - 0.5; c1${k} = hash(key${k} + 2) - 0.5; c2${k} = hash(key${k} + 3) - 0.5; c3${k} = hash(key${k} + 4) - 0.5;
	}
	if (tick > 0.5 || st1 > 0.5) {
		pb = (cs * 11 + ${k}) * 10;
		v0 = clamp(peek(par, pb, 0) + chaos * c0${k}, 0, 1); v1 = clamp(peek(par, pb + 1, 0) + chaos * c1${k}, 0, 1);
		v2 = clamp(peek(par, pb + 2, 0) + chaos * c2${k}, 0, 1); v3 = clamp(peek(par, pb + 3, 0) + chaos * c3${k}, 0, 1);
		v4 = peek(par, pb + 4, 0) * 2 - 1; v5 = peek(par, pb + 5, 0); v6 = peek(par, pb + 6, 0); v7 = peek(par, pb + 7, 0);
		${e.ctl}
		fm${k} = 0; fc = 1000;
		if (v4 < -0.02) { fm${k} = 1; fc = 60 * pow(333, 1 + v4); }
		if (v4 > 0.02) { fm${k} = 2; fc = 20 * pow(500, v4); }
		fg${k} = tan(pi * min(0.45, fc / samplerate));
		vg = pow(10, (v6 * 36 - 24) / 20); tl${k} = vg * min(1, 2 - 2 * v5); tr${k} = vg * min(1, 2 * v5); tm${k} = v7;
	}
	if (st1 > 0.5) {
		if (a${k} <= 0) { gl${k} = tl${k}; gr${k} = tr${k}; mx${k} = tm${k}; ${e.tail ? '' : `f1${k} = 0; f2${k} = 0; f3${k} = 0; f4${k} = 0;`} }
		${e.on}
	}
	wl = xl; wr = xr;
	${e.run}
	if (fm${k} > 0.5) {
		fk = 1 / (1 + fg${k} * (fg${k} + 1.2));
		h0 = (wl - (1.2 + fg${k}) * f1${k} - f2${k}) * fk; bb = fg${k} * h0 + f1${k}; f1${k} = fg${k} * h0 + bb; lw = fg${k} * bb + f2${k}; f2${k} = fg${k} * bb + lw;
		if (fm${k} > 1.5) { wl = h0; } else { wl = lw; }
		h0 = (wr - (1.2 + fg${k}) * f3${k} - f4${k}) * fk; bb = fg${k} * h0 + f3${k}; f3${k} = fg${k} * h0 + bb; lw = fg${k} * bb + f4${k}; f4${k} = fg${k} * bb + lw;
		if (fm${k} > 1.5) { wr = h0; } else { wr = lw; }
	}
	gl${k} = gl${k} + (tl${k} - gl${k}) * 0.005; gr${k} = gr${k} + (tr${k} - gr${k}) * 0.005; mx${k} = mx${k} + (tm${k} - mx${k}) * 0.005;
	if (tg > 0.5) { a${k} = min(1, a${k} + kfd); } else { a${k} = max(0, a${k} - kfd); }
	${e.tail ? `ma = (a${k} + (1 - a${k}) * dta) * mx${k}; xl = xl + ma * wl * gl${k}; xr = xr + ma * wr * gr${k};`
		: `ma = a${k} * mx${k}; xl = xl + ma * (wl * gl${k} - xl); xr = xr + ma * (wr * gr${k} - xr);`}
	age${k} = age${k} + 1;
}`;
	}).join('\n');
	// the lanes at a new step: which effects play, and which block they are in (a new number = the effect starts again)
	const lane = (k) => `
	b = ((cs * 11 + ${k}) * 16 + stp) * 4; lo = peek(dat, b, 0); lf = peek(dat, b + 1, 0); ll = peek(dat, b + 2, 0);
	bid = cyc * 16 + stp - lf; hh = hash(bid * 0.917 + seed * 0.311 + ${k * 23 + 5}); if (lo > 0.5 && hh >= chance) { lo = 0; }`;
	const lanes = `${lane(10)}
	rsel = -1;
	if (lo > 0.5) {
		wt = 0; pb = (cs * 11 + 10) * 10;
		for (i = 0; i < 10; i += 1) { wv = peek(par, pb + i, 0); wt = wt + wv; }
		wh = hash(bid * 0.613 + seed * 0.177 + 99) * wt; wa = 0;
		for (i = 0; i < 10; i += 1) { wv = peek(par, pb + i, 0); wb = wa + wv; if (wv > 0 && wh >= wa && wh < wb) { rsel = i; } wa = wb; }
	}
	rbid = bid; rlen = ll;
	${E.map((e, k) => `${lane(k)}
	if (lo < 0.5 && rsel == ${k}) { lo = 1; bid = rbid + 0.5; ll = rlen; }
	if (lo > 0.5) { if (on${k} < 0.5 || bid != id${k}) { nw${k} = 1; id${k} = bid; nl${k} = ll; } }
	on${k} = lo;`).join('')}`;
	return `// shatter.genexpr - cex_audio_Shatter. WRITTEN BY engine_src.js: do not edit this file.
hash(x) { h = sin(x * 12.9898 + 78.233) * 43758.5453; return h - floor(h); }
shape(x, ty) {
	y = tanh(x);
	if (ty > 0.5 && ty < 1.5) { y = clamp(x, -1, 1); }
	if (ty > 1.5 && ty < 2.5) { y = sin(clamp(x, -50, 50) * 1.5707963); }
	if (ty > 2.5) { y = tanh(abs(x)) * 1.4 - 0.4 * tanh(x); }
	return y;
}
Buffer dat("cex_sh_dat");
Buffer par("cex_sh_par");
Buffer st("cex_sh_st");
Param bt(0); Param play(0); Param tempo(120); Param lon(0); Param ls(0); Param ll0(4);
Param steps(16); Param stb(0.25); Param loop(1); Param sc(0); Param qz(0); Param trg(0); Param gated(0); Param held(0);
Param pat(1); Param seed(1); Param chance(1); Param chaos(0); Param mfil(1); Param mixp(1); Param lev(1); Param solo(-1); Param rev(0);
${FX.map((n, k) => `Param pu${k}(0);`).join(' ')}
${E.map((e, k) => e.buf ? `Data b${k}(${N}, 2);` : '').filter(Boolean).join(' ')}
${decl.join('\n')}

now = now + 1; wi = now - ${N} * floor(now / ${N});
xl = in1; xr = in2; inl = in1; inr = in2;
tick = 0; if (now - 32 * floor(now / 32) < 0.5) { tick = 1; }
fd = 0.002 * samplerate; kfd = 1 / fd; ksm = 1 - exp(-1500 / samplerate);
spb = samplerate * 60 / clamp(tempo, 20, 999); spst = spb * stb;

// ---------- position: the phase gives the precision, bt only the number of the beat
ph = in3;
beats = floor(bt - ph + 0.5) + ph;
if (lon > 0.5 && beats >= ls + ll0 - 0.0000001 && bt < ls + ll0) { beats = beats - ll0; }
ps = beats / stb + 0.0000001;
if (trg != ltrg) { pend = 1; ltrg = trg; }
rdy = 1;
if (play > 0.5 && qz > 0) { qn = floor(beats / qz + 0.0000001); rdy = 0; if (qn != lqz) { rdy = 1; } lqz = qn; } else { lqz = -1; }
if (play > 0.5 && lpl < 0.5) { pend = 1; rdy = 1; }
lpl = play;
if (rdy > 0.5 && (pend > 0.5 || cs != sc)) { cs = sc; pend = 0; p0 = floor(ps + 0.02); }
org = 0; if (loop < 0.5) { org = p0; }
rel = ps - org; cyc = floor(rel / steps); stp = clamp(floor(rel - cyc * steps), 0, 15); pos = rel - cyc * steps;
po = 0; if (play > 0.5 && pat > 0.5) { po = 1; }
if (loop < 0.5 && (cyc > 0.5 || cyc < -0.5)) { po = 0; }
if (gated > 0.5 && held < 0.5) { po = 0; }
if (play < 0.5) { free = free + 1 / spst; if (free >= steps) { free = 0; } pos = free; stp = -1; }

// ---------- new step (or an edit): the lanes
${E.map((e, k) => `nw${k} = 0;`).join(' ')}
skey = (cyc * 16 + stp) * 16 + cs + rev * 0.0001;
if (skey != lkey && stp >= 0) {
${lanes}
}
lkey = skey;
${fx}

// ---------- output: filter of all the effects, dry/wet, level
mfs = mfs + (mfil - mfs) * 0.002;
if (mfs < 0.995) {
	if (tick > 0.5) { mg = tan(pi * min(0.45, 80 * pow(250, mfs) / samplerate)); }
	fk = 1 / (1 + mg * (mg + 1));
	h0 = (xl - (1 + mg) * m1 - m2) * fk; bb = mg * h0 + m1; m1 = mg * h0 + bb; lw = mg * bb + m2; m2 = mg * bb + lw; xl = lw;
	h0 = (xr - (1 + mg) * m3 - m4) * fk; bb = mg * h0 + m3; m3 = mg * h0 + bb; lw = mg * bb + m4; m4 = mg * bb + lw; xr = lw;
}
mxs = mxs + (mixp - mxs) * 0.002; lvs = lvs + (lev - lvs) * 0.002;
outl = (inl + mxs * (xl - inl)) * lvs; outr = (inr + mxs * (xr - inr)) * lvs;

// ---------- displays
pin = max(pin, max(abs(inl), abs(inr))); pout = max(pout, max(abs(outl), abs(outr)));
bin = clamp(floor(pos * 8), 0, 127);
if (bin != lbin) { if (lbin >= 0) { poke(st, pin, 32 + lbin, 0); poke(st, pout, 160 + lbin, 0); } lbin = bin; pin = 0; pout = 0; }
if (tick > 0.5) {
	poke(st, stp, 0, 0); poke(st, cs, 1, 0); poke(st, po, 2, 0);
	${E.map((e, k) => `poke(st, a${k}, ${4 + k}, 0);`).join(' ')}
}
out1 = outl; out2 = outr;
`;
}
module.exports = { code, FX, DIVS };
