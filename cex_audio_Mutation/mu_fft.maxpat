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
									"code": "// mutation.genexpr - cex_audio_Mutation: from the spectrum of this track to the one of another (Roads, Microsound, chapter 6; Creasey;\n// the mutations are an idea of Larry Polansky), our own code. Inside pfft~ 2048 4. A = this track, B = the side input.\n// Blend mixes the two strengths; Signed and Unsigned mix the changes from one frame to the next; Irregular takes some bands\n// from B and the others from A; Swap trades whole bands; Max and Min keep the stronger or the weaker one.\nBuffer disp(\"cex_mu_disp\");\nParam srt(44100);\nParam mode(0);\nParam amt(0.5);\nParam clm(4);\nParam rte(0.3);\nParam prs(0.9);\nParam gnb(0);\nParam phs(0.5);\nParam tlt(0);\nParam lnk(0);\nData st(1024, 4);\nData rn(1024);\nHistory ea(0.001);\nHistory eb(0.001);\nHistory sa(0);\nHistory sb(0);\nHistory cr(0);\nb = 0;\nfr = 0;\nma = 0;\nmb = 0;\ngb = 0;\nu = 0;\nc_0 = 0;\nw = 0;\nhit = 0;\nda = 0;\ndd = 0;\nlst = 0;\nmid = 0;\nm = 0;\np = 0;\nx = 0;\nq = 0;\nka = 0;\nkb = 0;\ni = 0;\n// st: 0 last strength of A 1 of B 2 last strength of the result 3 -\nb = in9;\nfr = 512 / srt;\nif (b < 0.5) {\n\t// Match: B as loud as A\n\tea = ea + (sqrt(sa) - ea) * 0.05;\n\teb = eb + (sqrt(sb) - eb) * 0.05;\n\tsa = 0;\n\tsb = 0;\n}\nma = sqrt((in1 * in1 + in2 * in2 + in3 * in3 + in4 * in4) * 0.5);\nmb = sqrt((in5 * in5 + in6 * in6 + in7 * in7 + in8 * in8) * 0.5);\nsa = sa + ma * ma;\nsb = sb + mb * mb;\ngb = dbtoa(gnb) * (lnk > 0.5 ? clamp(ea / max(eb, 0.01), 0, 16) : 1);\nmb = mb * gb;\n// one chance for every clump of bands, new now and then\nu = floor(b / clm);\nif (b - u * clm < 0.5) {\n\tcr = peek(rn, u);\n\tc_0 = cr == 0 || 0.5 + 0.5 * noise() < fr * 40 * rte * rte;\n\tif (c_0) { cr = 0.0001 + 0.4999 * (1 + noise()); poke(rn, cr, u); }\n}\n// Tilt: more of B up or down in the spectrum\nw = clamp(amt + tlt * (log2(max(1, b) / 40) / 5) * (1 - abs(2 * amt - 1)), 0, 1);\nhit = cr < w ? 1 : 0;\nda = ma - peek(st, b, 0);\ndd = mb - peek(st, b, 1);\npoke(st, ma, b, 0);\npoke(st, mb, b, 1);\nlst = peek(st, b, 2);\nmid = ma * (1 - w) + mb * w;\nm = mid;\np = w;\nif (mode < 0.5) { m = pow(max(ma, 0.00001), 1 - w) * pow(max(mb, 0.00001), w); m = 0.5 * (m + mid); }\nelse if (mode < 1.5) { m = lst + da + w * (dd - da); }\nelse if (mode < 2.5) { m = lst + (abs(da) + w * (abs(dd) - abs(da))) * (da < 0 ? -1 : 1); }\nelse if (mode < 3.5) { m = lst + (hit > 0.5 ? dd : da); p = hit; }\nelse if (mode < 4.5) { m = lst + (hit > 0.5 ? abs(dd) : abs(da)) * (da < 0 ? -1 : 1); }\nelse if (mode < 5.5) { m = hit > 0.5 ? mb : ma; p = hit; }\nelse if (mode < 6.5) { m = max(ma * min(1, 2 - 2 * w), mb * min(1, 2 * w)); p = mb * w > ma * (1 - w) ? 1 : 0; }\nelse { x = min(ma, mb) * 1.5; m = ma + (x - ma) * min(1, 2 * w); if (w > 0.5) { m = x + (mb - x) * (2 * w - 1); } }\n// Hold: how much the result keeps of its own past before it goes back to the middle of the two\nif (mode > 0.5 && mode < 4.5) { m = max(0, m); m = mid + (m - mid) * pow(prs, fr * 60); m = min(m, 4 * max(ma, mb) + 2 * mid + 0.98 * lst); }\npoke(st, fixdenorm(m), b, 2);\n// Phase: 0 from A, 1 from B, in the middle from the one that wins in the band\nq = p;\nif (phs < 0.5) { q = p * 2 * phs; } else { q = p + (1 - p) * (2 * phs - 1); }\nka = (1 - q) * m / max(ma, 0.0001);\nkb = q * m / max(mb, 0.0001) * gb;\nka = min(ka, 1000);\nkb = min(kb, 1000);\n// strength per side: each side keeps its own share\nout1 = in1 * ka + in5 * kb;\nout2 = in2 * ka + in6 * kb;\nout3 = in3 * ka + in7 * kb;\nout4 = in4 * ka + in8 * kb;\ni = floor(clamp((log2(max(1, b) * srt / 2048) - 4.8) / 9.6, 0, 0.999) * 64);\nif (b > 0.5) {\n\tpoke(disp, 20 * log10(max(ma / 512, 0.00001)), i, 0);\n\tpoke(disp, 20 * log10(max(mb / 512, 0.00001)), i + 64, 0);\n\tpoke(disp, 20 * log10(max(m / 512, 0.00001)), i + 128, 0);\n\tpoke(disp, 0.001 + q, i + 192, 0);\n}\n",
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
