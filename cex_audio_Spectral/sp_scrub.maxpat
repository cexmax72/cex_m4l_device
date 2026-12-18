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
			760,
			520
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
					"text": "fftin~ 1",
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						20,
						20,
						60,
						22
					],
					"id": "obj-1"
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
						200,
						20,
						40,
						22
					],
					"id": "obj-2"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "gen~",
					"numinlets": 3,
					"numoutlets": 3,
					"outlettype": [
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						20,
						80,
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
									"code": "// cex_audio_Spectral - Scrub: spectral scrubbing with phase correction, after scrubber~ by Eric Lyon\n// (\"Designing Audio Objects for Max/MSP and Pd\", ch. 8). Runs inside pfft~ sp_scrub 2048 4 (half spectrum:\n// 1024 bins per frame, one frame every 512 samples). One instance per channel.\n//\n// While Scrub is off it keeps recording the last FR frames in a ring (about 4.3 s at 48 kHz): for each bin\n// the magnitude and the phase difference from the previous frame. With Scrub on, recording stops and the\n// frames are read at Speed (frames per hop, negative = backwards), from the point set by Scan; the output\n// phase is rebuilt by adding the stored phase differences (\"running phase\"), so stretched sounds stay clean.\n//\n// in1: real   in2: imaginary   in3: bin index (from fftin~)\n// out1: real  out2: imaginary  out3: position in what was recorded, 0 = oldest, 1 = newest (for the display)\n\nParam scrub(0, min=0, max=1);\nParam speed(1, min=-2, max=2);\nParam scan(1, min=0, max=1);\n\nData mag(409600);       // FR * NB\nData dph(409600);\nData aph(409600);      // absolute phase, to restart the running phase coherently after a jump\nData lastin(1024);      // last analysed phase of each bin\nData acc(1024);         // running output phase of each bin\n\nHistory wf(0);          // frame being written\nHistory rel(0);         // read position from the oldest recorded frame (fractional)\nHistory filled(0);      // frames recorded so far (up to FR): scrubbing stays inside what was recorded\nHistory lastscan(-1);\nHistory lastscrub(0);\nHistory pos(1);\nHistory jump(0);\n\nFR = 400;\nNB = 1024;\nbin = in3;\n\n// once per frame, at bin 0: move the heads\nif (bin < 0.5) {\n\tif (scrub < 0.5) {\n\t\twf = wrap(wf + 1, 0, FR);\n\t\tfilled = min(filled + 1, FR);\n\t\tpos = 1;\n\t} else {\n\t\tNL = max(filled, 2);\n\t\tjump = 0;\n\t\tif (lastscrub < 0.5 || scan != lastscan) {\n\t\t\tjump = 1;\n\t\t\t// start (or jump) at Scan: 0 = oldest recorded frame, 1 = the newest\n\t\t\trel = scan * (NL - 1);\n\t\t} else {\n\t\t\tnr = rel + speed;\n\t\t\tif (nr >= NL || nr < 0) jump = 1;   // crossing the loop point (newest <-> oldest): restart the phases there\n\t\t\trel = wrap(nr, 0, NL);\n\t\t}\n\t\tpos = rel / (NL - 1);\n\t}\n\tlastscan = scan;\n\tlastscrub = scrub;\n}\n\nre = in1;\nim = in2;\nm = sqrt(re * re + im * im);\nph = atan2(im, re);\nd = wrap(ph - peek(lastin, bin), -PI, PI);\npoke(lastin, ph, bin);\n\nore = re;\noim = im;\nif (scrub < 0.5) {\n\tidx = wf * NB + bin;\n\tpoke(mag, m, idx);\n\tpoke(dph, d, idx);\n\tpoke(aph, ph, idx);\n} else {\n\tNL2 = max(filled, 2);\n\tr0 = floor(rel);\n\tfr = rel - r0;\n\toldest = wf - NL2 + 1;\n\tf0 = wrap(oldest + r0, 0, FR);\n\tf1 = wrap(oldest + wrap(r0 + 1, 0, NL2), 0, FR);\n\tm0 = peek(mag, f0 * NB + bin);\n\tm1 = peek(mag, f1 * NB + bin);\n\td0 = peek(dph, f0 * NB + bin);\n\td1 = peek(dph, f1 * NB + bin);\n\tom = m0 + (m1 - m0) * fr;\n\ta = wrap(peek(acc, bin) + d0 + (d1 - d0) * fr, -PI, PI);\n\tif (jump > 0.5) a = peek(aph, f0 * NB + bin);   // after a start or a jump: the phases of that frame\n\tpoke(acc, a, bin);\n\tore = om * cos(a);\n\toim = om * sin(a);\n}\n\nout1 = ore;\nout2 = oim;\nout3 = pos;\n",
									"fontface": 0,
									"fontname": "<Monospaced>",
									"fontsize": 12,
									"numinlets": 3,
									"numoutlets": 3,
									"outlettype": [
										"",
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
									"text": "out 1",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										20,
										580,
										37,
										22
									],
									"id": "obj-5"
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
									"id": "obj-6"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "out 3",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										180,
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
										"obj-1",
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
										"obj-1",
										1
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
										2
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
					"text": "fftout~ 1",
					"numinlets": 2,
					"numoutlets": 0,
					"patching_rect": [
						20,
						140,
						60,
						22
					],
					"id": "obj-4"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftout~ 2 nofft",
					"numinlets": 2,
					"numoutlets": 0,
					"patching_rect": [
						200,
						140,
						90,
						22
					],
					"id": "obj-5"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftout~ 3 nofft",
					"numinlets": 2,
					"numoutlets": 0,
					"patching_rect": [
						320,
						140,
						90,
						22
					],
					"id": "obj-6"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "sig~ 1.",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						320,
						100,
						50,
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
						"obj-7",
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
						"obj-1",
						1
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
						"obj-1",
						2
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
						"obj-2",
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
						"obj-3",
						0
					],
					"destination": [
						"obj-4",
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
						"obj-4",
						1
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-3",
						2
					],
					"destination": [
						"obj-5",
						0
					]
				}
			}
		]
	}
}
