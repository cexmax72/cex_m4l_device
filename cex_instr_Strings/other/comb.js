// comb.js - the Comb model of cex_audio_Resonator v3: the GenExpr code of its gen~ (written out unrolled, 2 voices x 4 strings)
// Port of the Resonestor of the Parasites firmware for Clouds (code by Emilie Gillet, MIT licence: see the note below),
// at the sample rate of Live instead of 32 kHz. Two voices of 4 comb filters ("strings") tuned on a chord; every
// trigger moves to the other voice, which starts with a noise burst, while the first one rings on with the
// settings it had. Each comb: 2 taps (period and period x harmonicity), low-pass, band-pass, high-pass, soft limit.
'use strict';

const NOTE = `// Comb model of cex_audio_Resonator: port of the Resonestor (Parasites firmware for Clouds).
// Copyright 2014 Emilie Gillet. Permission is hereby granted, free of charge, to any person obtaining a copy of this
// software and associated documentation files (the "Software"), to deal in the Software without restriction,
// including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following
// conditions: The above copyright notice and this permission notice shall be included in all copies or substantial
// portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND (MIT licence).
// Inputs: 1 L, 2 R. Outputs: 1 L, 2 R. Messages: hz, s1 s2 s3 (semitones of strings 2-4), trig (any new value),
// auto (onsets of the input), decay, tone, burst, scatter, harm (-1..1), drive, stereo, freeze (all 0..1).
`;

function code() {
	const L = [];
	const V = [0, 1], S = [0, 1, 2, 3];
	L.push(NOTE);
	L.push('softlim(x) { x2 = x * x; return x * (27 + x2) / (27 + 9 * x2); }');
	L.push('Param hz(130.81); Param s1(4); Param s2(7); Param s3(12); Param trig(0); Param auto(1);');
	L.push('Param decay(0.7); Param tone(0.5); Param burst(0.25); Param scatter(0); Param harm(0); Param drive(0); Param stereo(0.5); Param freeze(0);');
	L.push('Delay bd0(16384); Delay bd1(16384); Delay bc(512);');
	V.forEach(v => S.forEach(p => L.push(`Delay c${p}${v}(16384);`)));
	const H = n => L.push(`History ${n}(0);`);
	['lasttrig', 'av', 'btime', 'sp1', 'sp2', 'sp3', 'ef', 'es', 'hold', 'bl1', 'bl2', 'rl1', 'rl2', 'rhp'].forEach(H);
	V.forEach(v => {
		['hm', 'nw'].forEach(k => H(k + v));
		S.forEach(p => ['per', 'fb', 'lg', 'lr', 'lh', 'bg', 'br', 'bh', 'la', 'lb', 'ba', 'bb', 'hp'].forEach(k => H(k + p + v)));
	});
	L.push('sr = samplerate; k32 = 32000 / sr;');
	// onsets of the input (Strum Auto): a fast envelope that jumps over the slow one
	L.push('x = abs(in1) + abs(in2);');
	L.push('ca = 1 - exp(-1 / (0.001 * sr)); cr = 1 - exp(-1 / (0.05 * sr)); cs = 1 - exp(-1 / (0.3 * sr));');
	L.push('ef = ef + (x - ef) * ca * (x > ef) + (x - ef) * cr * (x <= ef);');
	L.push('es = es + (x - es) * cs;');
	L.push('hold = max(0, hold - 1);');
	L.push('onset = auto * (ef > 2 * es + 0.003) * (hold <= 0);');
	L.push('if (onset > 0) { hold = 0.08 * sr; }');
	L.push('tr = (trig != lasttrig) + onset > 0; lasttrig = trig;');
	L.push('if (tr * (1 - freeze) > 0) { av = 1 - av; }');
	// the settings of the active voice
	L.push('per0 = clamp(sr / hz, 4, 8000);');
	L.push('t60 = 0.05 * pow(400, decay);');
	L.push('ta = tone < 0.5;');
	L.push('ll = (1 - (0.5 - tone) / 0.5) * 0.92 + 0.08;');
	L.push('nn = (tone - 0.5) / 0.5 * 1.35; nn = nn * nn * nn * nn;');
	L.push('damp = ta * ll * ll + (1 - ta);');
	L.push('narrow = ta * 0.001 + (1 - ta) * (0.001 + nn * nn * 0.6);');
	L.push('hmc = pow(2, harm);');
	S.forEach(p => {
		L.push(p ? `cp${p} = clamp(per0 / pow(2, s${p} / 12), 4, 8000);` : 'cp0 = per0;');
		// Freeze: a little more than 1, to make up for the losses of the filters (the soft limit keeps it bounded)
		L.push(`cf${p} = freeze * 1.004 + (1 - freeze) * pow(10, -3 * cp${p} / (t60 * sr));`);
		// low-pass at (2 f + 1) x damp (normalized at 32 kHz in the original), band-pass at f with resonance narrow
		L.push(`lf${p} = clamp((2 * sr / cp${p} + 32000) * damp / sr, 0, 0.49); g = tan(pi * lf${p}); r = 1 / 0.4;`);
		L.push(`clg${p} = g; clr${p} = r; clh${p} = 1 / (1 + r * g + g * g);`);
		L.push(`g = tan(pi * clamp(1 / cp${p}, 0, 0.49)); r = 1 / narrow;`);
		L.push(`cbg${p} = g; cbr${p} = r; cbh${p} = 1 / (1 + r * g + g * g);`);
	});
	// the active voice takes the settings, the other one keeps its own
	V.forEach(v => {
		L.push(`a${v} = av == ${v};`);
		L.push(`hm${v} = a${v} * hmc + (1 - a${v}) * hm${v}; nw${v} = a${v} * narrow + (1 - a${v}) * nw${v};`);
		S.forEach(p => {
			const m = (k, c) => `${k}${p}${v} = a${v} * ${c}${p} + (1 - a${v}) * ${k}${p}${v};`;
			L.push([m('per', 'cp'), m('fb', 'cf'), m('lg', 'clg'), m('lr', 'clr'), m('lh', 'clh'), m('bg', 'cbg'), m('br', 'cbr'), m('bh', 'cbh')].join(' '));
		});
	});
	// the noise burst: length 2 x period x (1 - Position), through a short comb and a low-pass
	L.push('if (tr > 0) { btime = per0 * 2 * (1 - burst); sp1 = (noise() + 1) * 0.5; sp2 = (noise() + 1) * 0.5; sp3 = (noise() + 1) * 0.5; }');
	L.push('btime = btime - 1;');
	L.push('rnd = noise();');
	L.push('bx = rnd * (btime > 0);');
	L.push('bcomb = 1 - burst; cd = max(1, bcomb * 200 / k32); bfb = 0.6 - bcomb * 0.4;');
	L.push('bx = bx + bc.read(cd, interp="spline") * bfb; bc.write(bx);');
	L.push('g = tan(pi * clamp(burst * burst * 0.5 * k32, 0.0001, 0.49)); r = 1 / 0.8; h = 1 / (1 + r * g + g * g);');
	L.push('hp = (bx - r * bl1 - g * bl1 - bl2) * h; bp = g * hp + bl1; bl1 = g * hp + bp; lp = g * bp + bl2; bl2 = g * bp + lp; bo = lp;');
	L.push('bd0.write(bo + in1); bd1.write(bo + in2);');
	// Drive: the length of the combs moves at random (filtered noise)
	L.push('dd = drive * drive * drive; amp = (1 - dd) * 0.3; amp = amp * amp;');
	L.push('g = tan(pi * clamp(dd * 0.4 * k32, 0.00001, 0.49)); r = 1; h = 1 / (1 + r * g + g * g);');
	L.push('xr = rnd * amp; hp = (xr - r * rl1 - g * rl1 - rl2) * h; bp = g * hp + rl1; rl1 = g * hp + bp; lp = g * bp + rl2; rl2 = g * bp + lp;');
	L.push('rhp = rhp + (lp - rhp) * (pi / sr); jit = lp - rhp;');
	// the 8 combs
	const spd = ['0', 'sp1', 'sp2', 'sp3'];
	V.forEach(v => S.forEach(p => {
		const s = `${p}${v}`, vol = `a${v} * (1 - freeze)`;
		L.push(`ex = bd${v}.read(max(1, ${spd[p]} * scatter * 4000 / k32), interp="linear") * ${vol};`);
		L.push(`tap = per${s} * (1 + jit);`);
		L.push(`y = ex + c${s}.read(tap, interp="spline") * fb${s} * 0.7 + c${s}.read(min(tap * hm${v}, 16000), interp="spline") * fb${s} * 0.3;`);
		L.push(`hp = (y - lr${s} * la${s} - lg${s} * la${s} - lb${s}) * lh${s}; bp = lg${s} * hp + la${s}; la${s} = lg${s} * hp + bp; lp = lg${s} * bp + lb${s}; lb${s} = lg${s} * bp + lp; y = lp;`);
		L.push(`hp = (y - br${s} * ba${s} - bg${s} * ba${s} - bb${s}) * bh${s}; bp = bg${s} * hp + ba${s}; ba${s} = bg${s} * hp + bp; lp = bg${s} * bp + bb${s}; bb${s} = bg${s} * bp + lp; y = bp * br${s};`);
		L.push(`hp${s} = hp${s} + (y - hp${s}) * (10 / sr); y = y - hp${s};`);
		L.push(`y = softlim(y * 0.5) * 2; c${s}.write(y); o${s} = y;`);
	}));
	// mix: Stereo above 0.5 spreads the strings, below 0.5 puts the two voices on the two sides
	L.push('st = max(0, stereo - 0.5) * 2; sep = max(0, 0.5 - stereo) * 2;');
	L.push('n0 = 1 + 0.5 * nw0; n1 = 1 + 0.5 * nw1; lo = 0.25 * (1 - st); hi = 0.25 + 0.25 * st;');
	L.push('out1 = n0 * (lo * o00 + hi * o10 + lo * o20 + hi * o30) * (1 - sep) + n1 * (hi * o01 + lo * o11 + hi * o21 + lo * o31);');
	L.push('out2 = n0 * (hi * o00 + lo * o10 + hi * o20 + lo * o30) + n1 * (lo * o01 + hi * o11 + lo * o21 + hi * o31) * (1 - sep);');
	return L.join('\n');
}

// the 18 chords (semitones of strings 2, 3 and 4 over the first), from the Resonestor
const CHORDS = [
	[0, 4 / 128, 16 / 128, 4 / 128, 4 / 128, 12, 12, 4, 4, 3, 3, 2, 4, 3, 4, 3, 4, 4],
	[0, 8 / 128, 32 / 128, 7, 12, 24, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7],
	[0, 12 / 128, 48 / 128, 7 + 4 / 128, 12 + 4 / 128, 36, 19, 12, 11, 10, 12, 12, 12, 14, 14, 16, 16, 16]
];

module.exports = { code, CHORDS };
