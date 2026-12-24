{
	"patcher": {
		"fileversion": 1,
		"appversion": {
			"major": 9,
			"minor": 0,
			"revision": 0,
			"architecture": "x64",
			"modernui": 1
		},
		"classnamespace": "box",
		"rect": [
			100,
			100,
			1300,
			700
		],
		"default_fontsize": 10,
		"default_fontname": "Arial",
		"gridsize": [
			15,
			15
		],
		"boxes": [
			{
				"box": {
					"maxclass": "newobj",
					"text": "in 1",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						20,
						20,
						40,
						22
					],
					"id": "obj-1"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "v8 to_voice.js",
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [
						"",
						"",
						""
					],
					"patching_rect": [
						20,
						70,
						110,
						22
					],
					"id": "obj-2"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "gen~",
					"numinlets": 4,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"signal"
					],
					"patching_rect": [
						20,
						420,
						300,
						22
					],
					"patcher": {
						"fileversion": 1,
						"appversion": {
							"major": 9,
							"minor": 0,
							"revision": 0,
							"architecture": "x64",
							"modernui": 1
						},
						"classnamespace": "dsp.gen",
						"rect": [
							100,
							100,
							760,
							640
						],
						"default_fontsize": 12,
						"default_fontname": "Arial",
						"gridsize": [
							15,
							15
						],
						"boxes": [
							{
								"box": {
									"maxclass": "codebox",
									"code": "// cex_instr_TableOsc - gen~ engine of one voice: band-limited wavetable oscillator.\n// From Wakefield and Taylor, \"Generating Sound & Organizing Time\" (ch. 9: wavetables, morphing,\n// mipmapping) and E. Lyon, \"Designing Audio Objects for Max/MSP and Pd\"\n// (ch. 5: build the new table while the old one plays, equal-power crossfade, no crossfade the first time).\n//\n// The tables are written by the main script (to_tables.js) in buffer~ ---to:\n//   2 sets (the one playing and the one being built) x 11 mipmap levels x 64 frames x 2048 samples.\n//   Level L keeps the harmonics up to 1024 / 2^L (computed with an FFT, not decimated on the fly).\n// in1: frequency (Hz)   in2: Position modulation (envelope, LFO)   in3: Warp modulation (the same two)\n// in4: amplitude envelope of the voice. When it is at 0 the tables are not read (less CPU): only the phases go on.\n// out1, out2: audio left and right (the same signal with one copy)\n// Unison (v2): uni = 1, 2 or 4 copies, det = detune of the outer copies (cents), wid = stereo width 0..1,\n// uoff = Position offset of the outer copies (0..1). With uni 1 the output is sample by sample that of v1.\n// Warp (v3): wmod = 0 Off, 1 FM, 2 PW, 3 Sync, 4 Fold; wamt = amount 0..1 (plus in3), wrat = ratio of the FM sine.\n//   Every mode with amount 0 is the plain table, so a change of mode goes down to 0 and up again (about 10 ms, no click).\n//   FM and PW bend the phase, Sync runs it faster and starts it again at every cycle (the jump is rounded over 4 samples\n//   with the integral of a cubic B-spline), Fold mirrors the wave at +-1 (antiderivative anti-aliasing, first order).\n//   The mipmap level follows the speed at which the table is read in that point: faster = darker.\n//   With wmod 0 the output is sample by sample that of v2.\n// Messages: \"tab <buffer name>\" (the buffer), pos, nf (frames in the bank), sel (set to play: a change\n// starts the crossfade), fade (ms), wlev and slev (wave and sub levels; wave and sub are gen~ operators).\n// Reading is linear: every mipmap level keeps 2048 samples, so a level is oversampled at least 2x and\n// linear interpolation is already at the level of an ideal additive saw (about -90 dB of aliasing,\n// measured). An 8-point windowed sinc (the book's choice for decimated levels) measured worse here\n// (-75 dB, the ripple of the window) at 8 times the cost, so it is not used.\n\n// ---- functions (before every statement) ----------------------------------------------------\n// one frame of one level: sample i0 + fr, linear\nreadf(b, base, i0, fr) {\n\ta = peek(b, base + i0, 0);\n\tc = peek(b, base + wrap(i0 + 1, 0, 2048), 0);\n\treturn a + (c - a) * fr;\n}\n// one set: two frames (Position) of one or two levels (mipmap crossfade)\nreadset(b, s, la, wd, f0, f1, pf, i0, fr) {\n\tSETL = 1441792;      // 11 x 64 x 2048\n\tFRL = 131072;        // 64 x 2048\n\tba = s * SETL + la * FRL;\n\tva = readf(b, ba + f0 * 2048, i0, fr);\n\tif (pf > 0) va = va + (readf(b, ba + f1 * 2048, i0, fr) - va) * pf;\n\tif (wd > 0) {\n\t\tbd = ba + FRL;\n\t\tvd = readf(b, bd + f0 * 2048, i0, fr);\n\t\tif (pf > 0) vd = vd + (readf(b, bd + f1 * 2048, i0, fr) - vd) * pf;\n\t\tva = va + (vd - va) * wd;\n\t}\n\treturn va;\n}\n\n// triangle folder: the integral, period 4\n// c ? a : b without the operator: gen~ turns some ?: inside loops and ifs into C++ that does not compile\n// (undeclared max_50, iffalse_32...). With c 1 the result is exactly a, with c 0 exactly b.\npick(c, a, b) {\n\tt = c != 0;\n\treturn t * a + (1 - t) * b;\n}\nfoldi(x) {\n\ty = wrap(x + 1, 0, 4);\n\treturn pick(y < 2, y * y * 0.5 - y, 3 * y - y * y * 0.5 - 4);\n}\n// rounded step minus step, d = samples from the jump (-2..2)\nbrnd(d) {\n\ta = abs(d);\n\tu = 2 - a;\n\tw = 1 - a;\n\tq = pick(a >= 2, 0, pick(a >= 1, u * u * u * u / 24, (1 + w * (4 + w * (6 + w * (4 - 3 * w)))) / 24));\n\treturn pick(d < 0, q, 0 - q);\n}\n// rounded corner minus corner (slope from 0 to 1), d = samples from it\nbcor(d) {\n\ta = abs(d);\n\tu = 2 - a;\n\treturn pick(a >= 2, 0, pick(a >= 1, u * u * u * u * u / 120, a * a * a * a * (a / 40 - 0.0833333333) + a * a / 3 - a * 0.5 + 0.2333333333));\n}\n\nParam pos(0, min=0, max=1);\nParam nf(64, min=1, max=64);\nParam sel(0, min=0, max=1);\nParam fade(50, min=0, max=5000);\nParam wlev(1, min=0, max=1);\nParam slev(0, min=0, max=1);\nParam uni(1, min=1, max=4);\nParam det(10, min=0, max=100);\nParam wid(0.7, min=0, max=1);\nParam uoff(0, min=0, max=1);\nParam wmod(0, min=0, max=4);\nParam wamt(0, min=0, max=1);\nParam wrat(1, min=1, max=8);\nBuffer tab(\"cex_to_tab\");\nData cp(4, 5);      // per copy: phase, gain left, gain right, last input of Fold, step of the phase\nData rg(16, 4);     // Fold: the last 16 points at four times the rate, per copy\nData lo(16);        // its low pass\nHistory rp(0);\nHistory ini(0);\nHistory ph2(0);\nHistory cur(0);\nHistory old(0);\nHistory xf(1);\nHistory lastsel(-1);\nHistory spos(0);\nHistory swave(1);\nHistory ssub(0);\nHistory wm(0);       // Warp mode in use\nHistory wg(0);       // its gate: 0 while the mode changes\nHistory swa(0);\nHistory dcl(0);\nHistory dcr(0);\nHistory quiet(0);    // samples since the envelope went to 0\nHistory slept(0);\n\n// ---- table set: a new \"sel\" starts the crossfade (not the first time) ---------------------------\n// Linear, not equal-power as in Lyon: the two tables are read at the same phase, so the signals are\n// correlated and an equal-power fade would rise up to +3 dB in the middle (measured: peak 0.9 -> 1.2).\nsl = floor(sel + 0.5);\nif (sl != lastsel) {\n\tif (lastsel >= 0) { old = cur; xf = 0; }\n\tcur = sl;\n\tlastsel = sl;\n}\nif (xf < 1) xf = min(xf + 1000 / (max(fade, 1) * samplerate), 1);\n\n// ---- parameter smoothing (about 10 ms) --------------------------------------------------------\nspos = spos + 0.002 * (pos - spos);\nswave = swave + 0.002 * (wlev - swave);\nssub = ssub + 0.002 * (slev - ssub);\n\n// ---- warp: mode, amount -------------------------------------------------------------------------\nwn = floor(wmod + 0.5);\nif (wn != wm && wg < 0.001) { wm = wn; }\ngup = min(wg + 200 / samplerate, 1);\ngdn = max(wg - 200 / samplerate, 0);\nwg = pick((wn == wm) * (wm > 0), gup, gdn);\nswa = swa + 0.002 * (wamt - swa);\nwa = clamp(swa + in3, 0, 1) * wg;\nfmd = wa * wa * 0.5 / sqrt(wrat);          // FM: cycles of phase\npww = 1 - 0.9 * wa;                        // PW: the part of the cycle that plays\nsyr = 1 + 7 * wa * wa;                     // Sync: how much faster\nfog = 1 + 5 * wa * wa;                     // Fold: gain before the folder\n\n// ---- start: the copies begin at different phases, only the first one sounds ------------------------\nif (ini < 1) {\n\tpoke(cp, 0.37, 1, 0);\n\tpoke(cp, 0.61, 2, 0);\n\tpoke(cp, 0.83, 3, 0);\n\tpoke(cp, 1, 0, 1);\n\tpoke(cp, 1, 0, 2);\n\tls = 0;\n\tfor (j = 0; j < 16; j += 1) {\n\t\tz = (j - 7.5) * 0.21;\n\t\tq = sin(PI * z) / (PI * z) * (0.42 + 0.5 * cos(PI * (j - 7.5) / 8.5) + 0.08 * cos(TWOPI * (j - 7.5) / 8.5));\n\t\tpoke(lo, q, j, 0);\n\t\tls = ls + q;\n\t}\n\tfor (j = 0; j < 16; j += 1) { poke(lo, peek(lo, j, 0) / ls, j, 0); }\n\tini = 1;\n}\n\n// ---- pitch, sub -------------------------------------------------------------------------------\nf = clamp(in1, 0.01, samplerate * 0.45);\nph2 = wrap(ph2 + f / samplerate * 0.5, 0, 1);\nnfi = max(floor(nf + 0.5), 1);\nnc = 1 + (uni > 1.5) + 2 * (uni > 2.5);\nlvl = 1 / sqrt(nc);\n\nrp = wrap(rp + 1, 0, 4);\n\n// ---- at rest: the envelope has been at 0 for 64 samples (the output is silent anyway) -------------\nif (in4 > 0.000001) quiet = 0;\nquiet = min(quiet + 1, 100000);\nout1 = 0;\nout2 = 0;\nif (quiet > 64) {\n\tslept = 1;\n\tfor (k = 0; k < 4; k += 1) {\n\t\tif (k < nc) { poke(cp, wrap(peek(cp, k, 0) + peek(cp, k, 4), 0, 1), k, 0); }\n\t}\n}\nelse {\n\twake = slept;                          // awake: the gains of the copies are already in place\n\tslept = 0;\n\t// ---- the copies ---------------------------------------------------------------------------------\n\tsumL = 0;\n\tsumR = 0;\n\tfor (k = 0; k < 4; k += 1) {\n\t\t// detuning (sd) and place (sp) of the copy, -1..1: the sums are 0 and each side is balanced\n\t\tsp = 0;\n\t\tsd = 0;\n\t\tif (nc == 2) {\n\t\t\tsp = k * 2 - 1;\n\t\t\tsd = sp;\n\t\t}\n\t\tif (nc == 4) {\n\t\t\tsp = pick(k < 2, 0.3333333333, 1) * pick((k == 0) + (k == 2), -1, 1);\n\t\t\tsd = pick(k < 2, 0 - sp, sp);\n\t\t}\n\t\t// the gains glide (about 10 ms): no step when the number of copies changes\n\t\ttl = 0;\n\t\ttr = 0;\n\t\tif (k < nc) {\n\t\t\tw = sp * wid;\n\t\t\ttl = pick(w == 0, lvl, lvl * sqrt(1 - w));\n\t\t\ttr = pick(w == 0, lvl, lvl * sqrt(1 + w));\n\t\t}\n\t\tgl = peek(cp, k, 1);\n\t\tgr = peek(cp, k, 2);\n\t\tgl = pick(wake, tl, gl + 0.002 * (tl - gl));\n\t\tgr = pick(wake, tr, gr + 0.002 * (tr - gr));\n\t\tpoke(cp, gl, k, 1);\n\t\tpoke(cp, gr, k, 2);\n\t\tif (k < nc || gl + gr > 0.0001) {\n\t\t\tfmx = min(f * exp2(sd * det / 1200), samplerate * 0.45);\n\t\t\tfc = pick(sd == 0, f, fmx);\n\t\t\tph = wrap(peek(cp, k, 0) + fc / samplerate, 0, 1);\n\t\t\tpoke(cp, ph, k, 0);\n\t\t\tpoke(cp, fc / samplerate, k, 4);\n\t\t\trd = ph;\n\t\t\tsp1 = 1;          // speed of reading\n\t\t\tpw = 1;\n\t\t\tif (wm == 1) {\n\t\t\t\trd = wrap(ph + fmd * sin(TWOPI * wrat * ph), 0, 1);\n\t\t\t\tsp1 = 1 + 2 * TWOPI * fmd * wrat;\n\t\t\t}\n\t\t\tif (wm == 2) {\n\t\t\t\tpw = max(pww, min(16 * fc / samplerate, 1));       // never shorter than a few samples\n\t\t\t\trd = pick(ph < pw, ph / pw, 0);\n\t\t\t\tsp1 = 1 + (1 / pw - 1) * 2;\n\t\t\t}\n\t\t\tif (wm == 3) {\n\t\t\t\trd = wrap(ph * syr, 0, 1);\n\t\t\t\tsp1 = 1 + (syr - 1) * 1.5 + min(wa * 4, 1) * 1;\n\t\t\t}\n\t\t\tif (wm == 4) { sp1 = 1 + (fog - 1) * 0.5; }\n\t\t\tx = rd * 2048;\n\t\t\ti0 = floor(x);\n\t\t\tfr = x - i0;\n\n\t\t\t// mipmap level: the first level whose harmonics all stay under Nyquist\n\t\t\t// level L keeps 1024 / 2^L harmonics; just after a switch it fades in from the darker level (no step)\n\t\t\tL = log2(1024 * fc * sp1 / (0.5 * samplerate));\n\t\t\tla = clamp(ceil(L), 0, 10);\n\t\t\tfrl = la - L;\n\t\t\twd = pick(la < 10, 1 - clamp(frl * 4, 0, 1), 0);\n\n\t\t\t// frames (Position)\n\t\t\tp = clamp(spos + in2 + sp * uoff * 0.5, 0, 1) * (nfi - 1);\n\t\t\tf0 = floor(p);\n\t\t\tpf = p - f0;\n\t\t\tf1 = min(f0 + 1, nfi - 1);\n\n\t\t\tv = readset(tab, cur, la, wd, f0, f1, pf, i0, fr);\n\t\t\tif (xf < 1) {\n\t\t\t\tvo = readset(tab, old, la, wd, f0, f1, pf, i0, fr);\n\t\t\t\tv = vo + (v - vo) * xf;\n\t\t\t}\n\t\t\tif (wm == 2 || wm == 3) {\n\t\t\t\t// PW: corners where the wave stops and starts; Sync: jump and corner at the end of the cycle\n\t\t\t\tstp = fc / samplerate;\n\t\t\t\tdj = pick(ph > 0.5, (ph - 1) / stp, ph / stp);\n\t\t\t\tdk = pick(wm == 2, (ph - pw) / stp, 10);\n\t\t\t\tif (abs(dj) < 2 || abs(dk) < 2) {\n\t\t\t\t\tsr = stp * pick(wm == 2, 1 / pw, syr) * 2048;          // table samples read in one sample\n\t\t\t\t\ts0 = (readset(tab, cur, la, wd, f0, f1, pf, 2, 0) - readset(tab, cur, la, wd, f0, f1, pf, 2046, 0)) * 0.25 * sr;\n\t\t\t\t\tif (wm == 2) {\n\t\t\t\t\t\tv = v + (bcor(dj) - bcor(dk)) * s0;\n\t\t\t\t\t} else {\n\t\t\t\t\t\txe = wrap(syr, 0, 1) * 2048;\n\t\t\t\t\t\tie = floor(xe);\n\t\t\t\t\t\tve = readset(tab, cur, la, wd, f0, f1, pf, ie, xe - ie);\n\t\t\t\t\t\tvs = readset(tab, cur, la, wd, f0, f1, pf, 0, 0);\n\t\t\t\t\t\tse = (readset(tab, cur, la, wd, f0, f1, pf, wrap(ie + 2, 0, 2048), 0) - readset(tab, cur, la, wd, f0, f1, pf, wrap(ie - 2, 0, 2048), 0)) * 0.25 * sr;\n\t\t\t\t\t\tv = v + (vs - ve) * brnd(dj) + (s0 - se) * bcor(dj);\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t\tif (wm == 4) {\n\t\t\t\t// four points for every sample, then a low pass of 16 points (Data lo) back to the normal rate\n\t\t\t\tvf = 0;\n\t\t\t\txo = peek(cp, k, 3);\n\t\t\t\tfor (j = 0; j < 4; j += 1) {\n\t\t\t\t\txe = wrap(ph - (3 - j) * 0.25 * fc / samplerate, 0, 1) * 2048;\n\t\t\t\t\tie = floor(xe);\n\t\t\t\t\tve = readset(tab, cur, la, wd, f0, f1, pf, ie, xe - ie);\n\t\t\t\t\tif (xf < 1) {\n\t\t\t\t\t\tvs = readset(tab, old, la, wd, f0, f1, pf, ie, xe - ie);\n\t\t\t\t\t\tve = vs + (ve - vs) * xf;\n\t\t\t\t\t}\n\t\t\t\t\txn = ve * fog;\n\t\t\t\t\tdx = xn - xo;\n\t\t\t\t\t// the difference of the integrals, or the folder itself in the middle when the two are too close\n\t\t\t\t\ty4 = wrap((xn + xo) * 0.5 + 1, 0, 4);\n\t\t\t\t\tyf = pick(y4 < 2, y4 - 1, 3 - y4);\n\t\t\t\t\tif (abs(dx) > 0.0001) { yf = (foldi(xn) - foldi(xo)) / dx; }\n\t\t\t\t\tpoke(rg, yf, rp * 4 + j, k);\n\t\t\t\t\txo = xn;\n\t\t\t\t}\n\t\t\t\tpoke(cp, xo, k, 3);\n\t\t\t\tfor (j = 0; j < 16; j += 1) { vf = vf + peek(rg, wrap(rp * 4 + 3 - j, 0, 16), k) * peek(lo, j, 0); }\n\t\t\t\tv = v + (vf - v) * min(wa * 20, 1);\n\t\t\t}\n\t\t\tsumL = sumL + v * gl;\n\t\t\tsumR = sumR + v * gr;\n\t\t}\n\t}\n\t// a warped wave can have a constant part: removed (about 5 Hz), only while Warp is on\n\tdcl = dcl + (sumL - dcl) * 31 / samplerate;\n\tdcr = dcr + (sumR - dcr) * 31 / samplerate;\n\tdcg = min(wa * 20, 1);\n\tsumL = sumL - dcl * dcg;\n\tsumR = sumR - dcr * dcg;\n\tsb = sin(ph2 * TWOPI) * ssub * 0.8;\n\tout1 = sumL * swave + sb;\n\tout2 = sumR * swave + sb;\n}\n",
									"fontface": 0,
									"fontname": "<Monospaced>",
									"fontsize": 12,
									"numinlets": 4,
									"numoutlets": 2,
									"outlettype": [
										"",
										""
									],
									"patching_rect": [
										20,
										60,
										700,
										500
									],
									"id": "obj-1"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 1",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										20,
										20,
										30,
										22
									],
									"id": "obj-2"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 2",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										100,
										20,
										30,
										22
									],
									"id": "obj-3"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 3",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										180,
										20,
										30,
										22
									],
									"id": "obj-4"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 4",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										260,
										20,
										30,
										22
									],
									"id": "obj-5"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "out 1",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										20,
										580,
										37,
										22
									],
									"id": "obj-6"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "out 2",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										100,
										580,
										37,
										22
									],
									"id": "obj-7"
								}
							}
						],
						"lines": [
							{
								"patchline": {
									"source": [
										"obj-2",
										0
									],
									"destination": [
										"obj-1",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-3",
										0
									],
									"destination": [
										"obj-1",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-4",
										0
									],
									"destination": [
										"obj-1",
										2
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-5",
										0
									],
									"destination": [
										"obj-1",
										3
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1",
										0
									],
									"destination": [
										"obj-6",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1",
										1
									],
									"destination": [
										"obj-7",
										0
									]
								}
							}
						]
					},
					"id": "obj-3"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "loadbang",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						460,
						330,
						68,
						22
					],
					"id": "obj-4"
				}
			},
			{
				"box": {
					"maxclass": "message",
					"text": "tab ---totab",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						460,
						360,
						98,
						22
					],
					"id": "obj-5"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---toset",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						560,
						330,
						82,
						22
					],
					"id": "obj-6"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "line~",
					"numinlets": 2,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"bang"
					],
					"patching_rect": [
						20,
						130,
						47,
						22
					],
					"id": "obj-7"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "mtof~",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						20,
						160,
						47,
						22
					],
					"id": "obj-8"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "adsr~ 2 300 0.7 400",
					"numinlets": 5,
					"numoutlets": 4,
					"outlettype": [
						"signal",
						"signal",
						"",
						""
					],
					"patching_rect": [
						200,
						130,
						145,
						22
					],
					"id": "obj-9"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "adsr~ 2 300 0 300",
					"numinlets": 5,
					"numoutlets": 4,
					"outlettype": [
						"signal",
						"signal",
						"",
						""
					],
					"patching_rect": [
						360,
						130,
						131,
						22
					],
					"id": "obj-10"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---position",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						600,
						300,
						103,
						22
					],
					"id": "obj-11"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend pos",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						600,
						325,
						89,
						22
					],
					"id": "obj-12"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---fade",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						710,
						300,
						75,
						22
					],
					"id": "obj-13"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend fade",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						710,
						325,
						96,
						22
					],
					"id": "obj-14"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---wave",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						300,
						75,
						22
					],
					"id": "obj-15"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend wlev",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						325,
						96,
						22
					],
					"id": "obj-16"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---sub",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						300,
						68,
						22
					],
					"id": "obj-17"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend slev",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						325,
						96,
						22
					],
					"id": "obj-18"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---tosel",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1040,
						300,
						82,
						22
					],
					"id": "obj-19"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend sel",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1040,
						325,
						89,
						22
					],
					"id": "obj-20"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---tonf",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1150,
						300,
						75,
						22
					],
					"id": "obj-21"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend nf",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1150,
						325,
						82,
						22
					],
					"id": "obj-22"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---unison",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1260,
						300,
						89,
						22
					],
					"id": "obj-23"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend uni",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1260,
						325,
						89,
						22
					],
					"id": "obj-24"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---detune",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1370,
						300,
						89,
						22
					],
					"id": "obj-25"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend det",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1370,
						325,
						89,
						22
					],
					"id": "obj-26"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---width",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1480,
						300,
						82,
						22
					],
					"id": "obj-27"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend wid",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1480,
						325,
						89,
						22
					],
					"id": "obj-28"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---offset",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1590,
						300,
						89,
						22
					],
					"id": "obj-29"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend uoff",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1590,
						325,
						96,
						22
					],
					"id": "obj-30"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---warp",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1700,
						300,
						75,
						22
					],
					"id": "obj-31"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend wmod",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1700,
						325,
						96,
						22
					],
					"id": "obj-32"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---warp_amount",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1810,
						300,
						124,
						22
					],
					"id": "obj-33"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend wamt",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1810,
						325,
						96,
						22
					],
					"id": "obj-34"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---warp_ratio",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1920,
						300,
						117,
						22
					],
					"id": "obj-35"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend wrat",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1920,
						325,
						96,
						22
					],
					"id": "obj-36"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---lfor",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						600,
						70,
						75,
						22
					],
					"id": "obj-37"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "phasor~ 0.3 @lock 1",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						600,
						100,
						145,
						22
					],
					"id": "obj-38"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "cycle~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						600,
						160,
						75,
						22
					],
					"id": "obj-39"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "+~ 0.25",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						680,
						130,
						61,
						22
					],
					"id": "obj-40"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "cycle~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						680,
						160,
						75,
						22
					],
					"id": "obj-41"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "*~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						600,
						190,
						47,
						22
					],
					"id": "obj-42"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---lfo_pos",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2030,
						300,
						96,
						22
					],
					"id": "obj-43"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "* 0.5",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2030,
						325,
						47,
						22
					],
					"id": "obj-44"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "*~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						360,
						190,
						47,
						22
					],
					"id": "obj-45"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_pos",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2140,
						300,
						96,
						22
					],
					"id": "obj-46"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "*~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						600,
						220,
						47,
						22
					],
					"id": "obj-47"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "*~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						360,
						220,
						47,
						22
					],
					"id": "obj-48"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---lfo_warp",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2250,
						300,
						103,
						22
					],
					"id": "obj-49"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "* 0.5",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2250,
						325,
						47,
						22
					],
					"id": "obj-50"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_warp",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2360,
						300,
						103,
						22
					],
					"id": "obj-51"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "*~",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						20,
						560,
						40,
						22
					],
					"id": "obj-52"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "out~ 1",
					"numinlets": 1,
					"numoutlets": 0,
					"outlettype": [],
					"patching_rect": [
						20,
						600,
						54,
						22
					],
					"id": "obj-53"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "*~",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						120,
						560,
						40,
						22
					],
					"id": "obj-54"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "out~ 2",
					"numinlets": 1,
					"numoutlets": 0,
					"outlettype": [],
					"patching_rect": [
						120,
						600,
						54,
						22
					],
					"id": "obj-55"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---attack",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2470,
						300,
						89,
						22
					],
					"id": "obj-56"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---decay",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2580,
						300,
						82,
						22
					],
					"id": "obj-57"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---sustain",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2690,
						300,
						96,
						22
					],
					"id": "obj-58"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---release",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2800,
						300,
						96,
						22
					],
					"id": "obj-59"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_attack",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2910,
						300,
						117,
						22
					],
					"id": "obj-60"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_decay",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3020,
						300,
						110,
						22
					],
					"id": "obj-61"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---fine",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3130,
						300,
						75,
						22
					],
					"id": "obj-62"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend fine",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3130,
						325,
						96,
						22
					],
					"id": "obj-63"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---transp",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3240,
						300,
						89,
						22
					],
					"id": "obj-64"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend transp",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3240,
						325,
						110,
						22
					],
					"id": "obj-65"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---glide",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3350,
						300,
						82,
						22
					],
					"id": "obj-66"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend glide",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3350,
						325,
						103,
						22
					],
					"id": "obj-67"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---velo",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3460,
						300,
						75,
						22
					],
					"id": "obj-68"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend velo",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3460,
						325,
						96,
						22
					],
					"id": "obj-69"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bend",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3570,
						300,
						75,
						22
					],
					"id": "obj-70"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend bend",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3570,
						325,
						96,
						22
					],
					"id": "obj-71"
				}
			}
		],
		"lines": [
			{
				"patchline": {
					"source": [
						"obj-1",
						0
					],
					"destination": [
						"obj-2",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-4",
						0
					],
					"destination": [
						"obj-5",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-6",
						0
					],
					"destination": [
						"obj-5",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-5",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						0
					],
					"destination": [
						"obj-7",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-7",
						0
					],
					"destination": [
						"obj-8",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-8",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						1
					],
					"destination": [
						"obj-9",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						2
					],
					"destination": [
						"obj-10",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-9",
						0
					],
					"destination": [
						"obj-3",
						3
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-11",
						0
					],
					"destination": [
						"obj-12",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-12",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-13",
						0
					],
					"destination": [
						"obj-14",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-14",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-15",
						0
					],
					"destination": [
						"obj-16",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-16",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-17",
						0
					],
					"destination": [
						"obj-18",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-18",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-19",
						0
					],
					"destination": [
						"obj-20",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-20",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-21",
						0
					],
					"destination": [
						"obj-22",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-22",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-23",
						0
					],
					"destination": [
						"obj-24",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-24",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-25",
						0
					],
					"destination": [
						"obj-26",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-26",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-27",
						0
					],
					"destination": [
						"obj-28",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-28",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-29",
						0
					],
					"destination": [
						"obj-30",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-30",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-31",
						0
					],
					"destination": [
						"obj-32",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-32",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-33",
						0
					],
					"destination": [
						"obj-34",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-34",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-35",
						0
					],
					"destination": [
						"obj-36",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-36",
						0
					],
					"destination": [
						"obj-3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-37",
						0
					],
					"destination": [
						"obj-38",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-38",
						0
					],
					"destination": [
						"obj-39",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-38",
						0
					],
					"destination": [
						"obj-40",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-40",
						0
					],
					"destination": [
						"obj-41",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-39",
						0
					],
					"destination": [
						"obj-42",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-43",
						0
					],
					"destination": [
						"obj-44",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-44",
						0
					],
					"destination": [
						"obj-42",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-10",
						0
					],
					"destination": [
						"obj-45",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-46",
						0
					],
					"destination": [
						"obj-45",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-45",
						0
					],
					"destination": [
						"obj-3",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-42",
						0
					],
					"destination": [
						"obj-3",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-39",
						0
					],
					"destination": [
						"obj-47",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-49",
						0
					],
					"destination": [
						"obj-50",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-50",
						0
					],
					"destination": [
						"obj-47",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-10",
						0
					],
					"destination": [
						"obj-48",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-51",
						0
					],
					"destination": [
						"obj-48",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-48",
						0
					],
					"destination": [
						"obj-3",
						2
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-47",
						0
					],
					"destination": [
						"obj-3",
						2
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-3",
						0
					],
					"destination": [
						"obj-52",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-9",
						0
					],
					"destination": [
						"obj-52",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-52",
						0
					],
					"destination": [
						"obj-53",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-3",
						1
					],
					"destination": [
						"obj-54",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-9",
						0
					],
					"destination": [
						"obj-54",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-54",
						0
					],
					"destination": [
						"obj-55",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-56",
						0
					],
					"destination": [
						"obj-9",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-57",
						0
					],
					"destination": [
						"obj-9",
						2
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-58",
						0
					],
					"destination": [
						"obj-9",
						3
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-59",
						0
					],
					"destination": [
						"obj-9",
						4
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-60",
						0
					],
					"destination": [
						"obj-10",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-61",
						0
					],
					"destination": [
						"obj-10",
						2
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-61",
						0
					],
					"destination": [
						"obj-10",
						4
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-62",
						0
					],
					"destination": [
						"obj-63",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-63",
						0
					],
					"destination": [
						"obj-2",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-64",
						0
					],
					"destination": [
						"obj-65",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-65",
						0
					],
					"destination": [
						"obj-2",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-66",
						0
					],
					"destination": [
						"obj-67",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-67",
						0
					],
					"destination": [
						"obj-2",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-68",
						0
					],
					"destination": [
						"obj-69",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-69",
						0
					],
					"destination": [
						"obj-2",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-70",
						0
					],
					"destination": [
						"obj-71",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-71",
						0
					],
					"destination": [
						"obj-2",
						0
					]
				}
			}
		]
	}
}
