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
			900,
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
					"text": "gen~",
					"numinlets": 9,
					"numoutlets": 4,
					"outlettype": [
						"signal",
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						20,
						120,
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
									"code": "// specdyn.genexpr - cex_audio_SpecDyn: a gate or a compressor for each of the 1024 bands of the spectrum (Roads, Microsound,\n// chapter 6), our own code. Runs inside pfft~ 2048 4: one tick = one band, one frame = 1024 ticks.\n// The threshold is a line with a slope, or it comes from a sound: the slow average of this track, or the side input.\nBuffer disp(\"cex_sd_disp\");\nParam srt(44100);\nParam mode(0);\nParam src(0);\nParam thr(-48);\nParam ofs(0);\nParam tlt(-3);\nParam rto(4);\nParam rng(40);\nParam atk(0.01);\nParam rls(0.15);\nParam avt(1);\nParam hld(0);\nParam smo(0.3);\nParam mak(0);\nParam dlt(0);\nData st(1024, 3);\nHistory gs(0);\nHistory acc(0);\nHistory acg(0);\nHistory act(0);\nHistory cnt(0);\nb = 0;\nfr = 0;\nhz = 0;\noc = 0;\nm = 0;\nsd = 0;\ndb = 0;\nq = 0;\nav = 0;\nkt = 0;\nt = 0;\nov = 0;\ng = 0;\no = 0;\na = 0;\ni = 0;\n// st: 0 gain in dB 1 slow average of the source 2 energy of the side, quickly smoothed\nb = in9;\nif (b < 0.5) { gs = 0; acc = 0; acg = 0; act = 0; cnt = 0; }\nfr = 512 / srt;\nhz = max(1, b) * srt / 2048;\noc = log2(hz / 1000);\nm = sqrt((in1 * in1 + in2 * in2 + in3 * in3 + in4 * in4) * 0.5) / 512;\nsd = sqrt((in5 * in5 + in6 * in6 + in7 * in7 + in8 * in8) * 0.5) / 512;\ndb = 20 * log10(max(m, 0.0000001));\nq = src > 1.5 ? sd : m;\nav = peek(st, b, 1);\nkt = 1 - exp(-fr / max(0.01, src > 1.5 ? min(avt, 0.05 + avt * 0.2) : avt));\nif (hld < 0.5) { av = fixdenorm(av + (q - av) * kt); }\npoke(st, av, b, 1);\nt = thr + tlt * oc;\nif (src > 0.5) { t = 20 * log10(max(av, 0.0000001)) + ofs; }\nov = db - t;\ng = 0;\nif (mode < 0.5) { if (ov < 0) { g = max(-rng, ov * (rto - 1)); } }\nelse if (mode < 1.5) { if (ov > 0) { g = max(-rng, -ov * (1 - 1 / rto)); } }\nelse if (mode < 2.5) { if (ov < 0 && db > -90) { g = min(min(rng, 36), -ov * (1 - 1 / rto)); g = g * clamp((db + 90) / 20, 0, 1); } }\nelse { if (ov > 0) { g = max(-rng, -ov * (rto - 1)); } }\n// neighbours together: fewer lonely bands that whistle\ngs = gs + (g - gs) * (1 - 0.92 * smo);\ng = b < 0.5 ? g : gs;\no = peek(st, b, 0);\nkt = 1 - exp(-fr / (g > o ? (mode < 0.5 ? atk : rls) : (mode < 0.5 ? rls : atk)));\no = fixdenorm(o + (g - o) * kt);\npoke(st, o, b, 0);\na = pow(10, (o + mak) * 0.05);\n// Delta: what is taken away\nif (dlt > 0.5) { a = 1 - pow(10, o * 0.05); }\nout1 = in1 * a;\nout2 = in2 * a;\nout3 = in3 * a;\nout4 = in4 * a;\n// 64 bands for the display: level, gain, threshold\ni = floor(clamp((log2(hz) - 4.8) / 9.6, 0, 0.999) * 64);\nif (b > 0.5) {\n\tpoke(disp, db, i, 0);\n\tpoke(disp, o, i + 64, 0);\n\tpoke(disp, t, i + 128, 0);\n}\n",
									"fontface": 0,
									"fontname": "<Monospaced>",
									"fontsize": 12,
									"numinlets": 9,
									"numoutlets": 4,
									"outlettype": [
										"",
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
									"text": "in 5",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										340,
										20,
										30,
										22
									],
									"id": "obj-6"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 6",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										420,
										20,
										30,
										22
									],
									"id": "obj-7"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 7",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										500,
										20,
										30,
										22
									],
									"id": "obj-8"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 8",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										580,
										20,
										30,
										22
									],
									"id": "obj-9"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "in 9",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										660,
										20,
										30,
										22
									],
									"id": "obj-10"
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
									"id": "obj-11"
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
									"id": "obj-12"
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
									"id": "obj-13"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "out 4",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										260,
										580,
										37,
										22
									],
									"id": "obj-14"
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
										"obj-6",
										0
									],
									"destination": [
										"obj-1",
										4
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
										"obj-1",
										5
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
										"obj-1",
										6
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
										"obj-1",
										7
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
										"obj-1",
										8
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
										"obj-11",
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
										"obj-12",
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
										"obj-13",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1",
										3
									],
									"destination": [
										"obj-14",
										0
									]
								}
							}
						]
					},
					"id": "obj-1"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "in 5",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						700,
						20,
						70,
						22
					],
					"id": "obj-2"
				}
			},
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
						70,
						22
					],
					"id": "obj-3"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftin~ 2",
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						180,
						20,
						70,
						22
					],
					"id": "obj-4"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftin~ 3",
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						340,
						20,
						70,
						22
					],
					"id": "obj-5"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftin~ 4",
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						500,
						20,
						70,
						22
					],
					"id": "obj-6"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftout~ 1",
					"numinlets": 2,
					"numoutlets": 0,
					"outlettype": [],
					"patching_rect": [
						20,
						200,
						70,
						22
					],
					"id": "obj-7"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "fftout~ 2",
					"numinlets": 2,
					"numoutlets": 0,
					"outlettype": [],
					"patching_rect": [
						180,
						200,
						70,
						22
					],
					"id": "obj-8"
				}
			}
		],
		"lines": [
			{
				"patchline": {
					"source": [
						"obj-3",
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
						1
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
						"obj-3",
						2
					],
					"destination": [
						"obj-1",
						8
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
						"obj-4",
						1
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
						"obj-5",
						0
					],
					"destination": [
						"obj-1",
						4
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-5",
						1
					],
					"destination": [
						"obj-1",
						5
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
						"obj-1",
						6
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-6",
						1
					],
					"destination": [
						"obj-1",
						7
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
						"obj-7",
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
						"obj-8",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1",
						3
					],
					"destination": [
						"obj-8",
						1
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
						"obj-1",
						0
					]
				}
			}
		]
	}
}
