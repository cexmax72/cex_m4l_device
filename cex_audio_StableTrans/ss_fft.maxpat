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
					"numinlets": 5,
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
									"code": "// stabletrans.genexpr - cex_audio_StableTrans: what stays and what changes, on two faders (Roads, Microsound, chapter 6: stable\n// and transient extraction), our own code. Runs inside pfft~ 2048 4. A band is stable when it is near its own average in time, a\n// transient when it is near the average of its neighbours: the two are compared band by band. One frame late (see `dry`).\nBuffer disp(\"cex_ss_disp\");\nParam srt(44100);\nParam stb(0);\nParam trs(0);\nParam son(1);\nParam ton(1);\nParam tim(0.12);\nParam wdt(12);\nParam shr(2);\nParam bal(0);\nParam swl(0);\nParam dcy(0);\nData pv(1024, 4);\nData mg(1025, 3);\nData st(1024, 3);\nHistory run(0);\nHistory tog(0);\nb = 0;\nfr = 0;\nm = 0;\np1 = 0;\nh = 0;\nw = 0;\ni = 0;\nj = 0;\nv = 0;\nhh = 0;\nx = 0;\ny = 0;\nk = 0;\nga = 0;\ngc = 0;\ng = 0;\no = 0;\n// pv: re im of the last frame (L, R)  mg: 0 1 running sums of this and of the last frame 2 root of the magnitude of the last frame\n// st: 0 average in time 1 mask 2 gain kept by Swell\nb = in5;\nif (b < 0.5) { run = 0; tog = 1 - tog; }\nfr = 512 / srt;\nm = sqrt(sqrt((in1 * in1 + in2 * in2 + in3 * in3 + in4 * in4) * 0.5) / 512);\nrun = run + m;\npoke(mg, run, b + 1, tog);\nif (b < 0.5) { poke(mg, 0, 0, tog); }\n// the average in time takes in the new frame too: it stands around the frame that goes out\np1 = peek(mg, b, 2);\npoke(mg, m, b, 2);\nh = peek(st, b, 0);\nh = h + (m - h) * (1 - exp(-fr / tim));\npoke(st, fixdenorm(h), b, 0);\nw = max(1, floor(wdt * (0.4 + b / 400)));\ni = max(0, b - w);\nj = min(1024, b + w + 1);\nv = (peek(mg, j, 1 - tog) - peek(mg, i, 1 - tog)) / (j - i);\nhh = min(h, max(p1, m) * 2) * pow(2, bal * 2);\nx = pow(hh / max(hh, max(v, 0.0000001)), 2 * shr);\ny = pow(v / max(hh, max(v, 0.0000001)), 2 * shr);\nk = x / max(0.0000001, x + y);\nga = son > 0.5 ? dbtoa(stb) : 0;\ngc = ton > 0.5 ? dbtoa(trs) : 0;\ng = ga * k + gc * (1 - k);\n// Swell: the stable part enters slowly after a transient. Tail: the transients fade slowly\no = peek(st, b, 2);\nif (g > o) { o = o + (g - o) * (1 - exp(-fr / (0.002 + swl))); }\nelse { o = o + (g - o) * (1 - exp(-fr / (0.002 + dcy))); }\npoke(st, fixdenorm(o), b, 2);\nout1 = peek(pv, b, 0) * o;\nout2 = peek(pv, b, 1) * o;\nout3 = peek(pv, b, 2) * o;\nout4 = peek(pv, b, 3) * o;\npoke(pv, in1, b, 0);\npoke(pv, in2, b, 1);\npoke(pv, in3, b, 2);\npoke(pv, in4, b, 3);\ni = floor(clamp((log2(max(1, b) * srt / 2048) - 4.8) / 9.6, 0, 0.999) * 64);\nif (b > 0.5) {\n\tpoke(disp, 40 * log10(max(p1, 0.0001)), i, 0);\n\tpoke(disp, k, i + 64, 0);\n}\n",
									"fontface": 0,
									"fontname": "<Monospaced>",
									"fontsize": 12,
									"numinlets": 5,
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
									"text": "out 1",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										20,
										580,
										37,
										22
									],
									"id": "obj-7"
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
									"id": "obj-8"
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
									"id": "obj-9"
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
									"id": "obj-10"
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
										"obj-8",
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
										"obj-9",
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
										"obj-10",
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
					"text": "in 3",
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
					"id": "obj-5"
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
					"id": "obj-6"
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
						4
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
						"obj-5",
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
						"obj-6",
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
						"obj-6",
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
