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
					"text": "v8 ho_voice.js",
					"numinlets": 1,
					"numoutlets": 8,
					"outlettype": [
						"",
						"",
						"",
						"",
						"",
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
					"text": "0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						460,
						360,
						30,
						22
					],
					"id": "obj-5"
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
					"id": "obj-6"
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
					"id": "obj-7"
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
					"id": "obj-8"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "> 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						200,
						330,
						40,
						22
					],
					"id": "obj-9"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---harmonics",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						600,
						300,
						110,
						22
					],
					"id": "obj-11"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend output_mode",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						600,
						325,
						145,
						22
					],
					"id": "obj-12"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---quality",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						710,
						300,
						96,
						22
					],
					"id": "obj-13"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend quality",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						710,
						325,
						117,
						22
					],
					"id": "obj-14"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bump1",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						300,
						82,
						22
					],
					"id": "obj-15"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "* 2.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						250,
						40,
						22
					],
					"id": "obj-16"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "- 1.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						275,
						40,
						22
					],
					"id": "obj-17"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bump2",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						300,
						82,
						22
					],
					"id": "obj-18"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "* 2.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						250,
						40,
						22
					],
					"id": "obj-19"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "- 1.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						275,
						40,
						22
					],
					"id": "obj-20"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---shape",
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
					"id": "obj-21"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "sig~",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						300,
						360,
						40,
						22
					],
					"id": "obj-22"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---shuffle",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1150,
						300,
						96,
						22
					],
					"id": "obj-23"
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
					"id": "obj-24"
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
					"id": "obj-25"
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
					"id": "obj-26"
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
					"id": "obj-27"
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
					"id": "obj-28"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---orbit",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1260,
						300,
						82,
						22
					],
					"id": "obj-29"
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
						1260,
						325,
						47,
						22
					],
					"id": "obj-30"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_b1",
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
					"id": "obj-35"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_b2",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1480,
						300,
						89,
						22
					],
					"id": "obj-36"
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
						680,
						54,
						22
					],
					"id": "obj-40"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "gen~",
					"numinlets": 3,
					"numoutlets": 4,
					"outlettype": [
						"signal",
						"signal",
						"signal",
						"signal"
					],
					"patching_rect": [
						300,
						390,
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
									"code": "// voice.genexpr - cex_instr_HarmOsc v2 (gen~ codebox inside every voice)\n// Shuffle without clicks: the Perm output goes to 0 in 3 ms, the harmonics are drawn again, Perm comes back in 3 ms.\n// Walk: at every cycle of the LFO each bump takes a new random target and moves to it.\n// in1 = Shuffle button (pulse), in2 = Auto Shuffle in time with Live (pulse), in3 = phase of the LFO\n// req: a count sent by the voice script at every note (Auto Shuffle = Note)\n// out1 = to the freeze inlet of the oscillator, out2 = gain of Perm, out3 and out4 = offsets of the bumps (dial units)\nParam req(0), walk(0, min=0, max=1), b1(0.25, min=0, max=1), b2(0.6, min=0, max=1);\nHistory lm(0), la(0), lr(0), c(-1), lp(0), a1(0), z1(0), a2(0), z2(0);\nd = floor(0.003 * samplerate);\nt = (in1 >= 0.1) * (lm < 0.1) + (in2 >= 0.1) * (la < 0.1) + (req != lr);\nlm = in1;\nla = in2;\nlr = req;\nk = c;\nif (k >= 0) {\n\tk = k + 1;\n}\nif (k > 2 * d + 64) {\n\tk = -1;\n}\nif (t > 0 && k < 0) {\n\tk = 0;\n}\nc = k;\ng = max(1 - k / d, 0) + clamp((k - d - 64) / d, 0, 1);\nout1 = (k >= d) * (k < d + 32);\nout2 = (k < 0) ? 1 : g;\n// walk\nif (in3 < lp - 0.5) {\n\ta1 = z1;\n\ta2 = z2;\n\tz1 = noise();\n\tz2 = noise();\n}\nlp = in3;\nw = 0.5 - 0.5 * cos(in3 * pi);\nout3 = clamp(b1 + (a1 + (z1 - a1) * w) * 0.5 * walk, 0, 1) - b1;\nout4 = clamp(b2 + (a2 + (z2 - a2) * w) * 0.5 * walk, 0, 1) - b2;\n",
									"fontface": 0,
									"fontname": "<Monospaced>",
									"fontsize": 12,
									"numinlets": 3,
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
									"id": "obj-8"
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
							},
							{
								"patchline": {
									"source": [
										"obj-1",
										3
									],
									"destination": [
										"obj-8",
										0
									]
								}
							}
						]
					},
					"id": "obj-1001"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "receive~ ---hoauto",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						420,
						360,
						138,
						22
					],
					"id": "obj-1002"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---walk",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1590,
						300,
						75,
						22
					],
					"id": "obj-1003"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend walk",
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
					"id": "obj-1004"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bump1",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1700,
						300,
						82,
						22
					],
					"id": "obj-1005"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend b1",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1700,
						325,
						82,
						22
					],
					"id": "obj-1006"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bump2",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1810,
						300,
						82,
						22
					],
					"id": "obj-1007"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend b2",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1810,
						325,
						82,
						22
					],
					"id": "obj-1008"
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
						1920,
						300,
						82,
						22
					],
					"id": "obj-1009"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend width",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1920,
						325,
						103,
						22
					],
					"id": "obj-1010"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---autonote",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2030,
						300,
						103,
						22
					],
					"id": "obj-1011"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend autonote",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2030,
						325,
						124,
						22
					],
					"id": "obj-1012"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "line~ 1.",
					"numinlets": 2,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"bang"
					],
					"patching_rect": [
						420,
						500,
						68,
						22
					],
					"id": "obj-1013"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "line~ 1.",
					"numinlets": 2,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"bang"
					],
					"patching_rect": [
						520,
						500,
						68,
						22
					],
					"id": "obj-1014"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "line~ 1.",
					"numinlets": 2,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"bang"
					],
					"patching_rect": [
						620,
						500,
						68,
						22
					],
					"id": "obj-1015"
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
						680,
						54,
						22
					],
					"id": "obj-1017"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---main",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2140,
						300,
						75,
						22
					],
					"id": "obj-42"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---perm",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2250,
						300,
						75,
						22
					],
					"id": "obj-44"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bit",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2360,
						300,
						68,
						22
					],
					"id": "obj-48"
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
						2360,
						325,
						47,
						22
					],
					"id": "obj-49"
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
						2470,
						300,
						68,
						22
					],
					"id": "obj-53"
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
						2470,
						325,
						47,
						22
					],
					"id": "obj-54"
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
						2580,
						300,
						89,
						22
					],
					"id": "obj-55"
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
						2690,
						300,
						82,
						22
					],
					"id": "obj-56"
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
						2800,
						300,
						96,
						22
					],
					"id": "obj-57"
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
						2910,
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
					"text": "r ---env_attack",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3020,
						300,
						117,
						22
					],
					"id": "obj-59"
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
						3130,
						300,
						110,
						22
					],
					"id": "obj-60"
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
						3240,
						300,
						75,
						22
					],
					"id": "obj-61"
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
						3240,
						325,
						96,
						22
					],
					"id": "obj-62"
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
						3350,
						300,
						89,
						22
					],
					"id": "obj-63"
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
						3350,
						325,
						110,
						22
					],
					"id": "obj-64"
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
						3460,
						300,
						82,
						22
					],
					"id": "obj-65"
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
						3460,
						325,
						103,
						22
					],
					"id": "obj-66"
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
						3570,
						300,
						75,
						22
					],
					"id": "obj-67"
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
						3570,
						325,
						96,
						22
					],
					"id": "obj-68"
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
						3680,
						300,
						75,
						22
					],
					"id": "obj-69"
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
						3680,
						325,
						96,
						22
					],
					"id": "obj-70"
				}
			},
			{
				"box": {
					"id": "obj-r0",
					"maxclass": "newobj",
					"text": "p engine",
					"numinlets": 26,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"signal"
					],
					"patching_rect": [
						20,
						420,
						200,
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
						"classnamespace": "box",
						"rect": [
							100,
							100,
							900,
							820
						],
						"boxes": [
							{
								"box": {
									"maxclass": "newobj",
									"text": "vb.mi.twobumps~",
									"numinlets": 7,
									"numoutlets": 4,
									"outlettype": [
										"signal",
										"signal",
										"signal",
										"signal"
									],
									"patching_rect": [
										20,
										420,
										420,
										22
									],
									"id": "obj-3"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "sig~",
									"numinlets": 1,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										200,
										360,
										40,
										22
									],
									"id": "obj-10"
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
									"id": "obj-31"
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
										680,
										190,
										47,
										22
									],
									"id": "obj-32"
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
									"id": "obj-33"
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
										440,
										190,
										47,
										22
									],
									"id": "obj-34"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "*~ 2.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										360,
										230,
										47,
										22
									],
									"id": "obj-37"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "*~ 2.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										440,
										230,
										47,
										22
									],
									"id": "obj-38"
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
										640,
										40,
										22
									],
									"id": "obj-39"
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
										640,
										40,
										22
									],
									"id": "obj-1016"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "*~ 1.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										120,
										470,
										47,
										22
									],
									"id": "obj-1018"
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
										20,
										500,
										47,
										22
									],
									"id": "obj-41"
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
										580,
										40,
										22
									],
									"id": "obj-1019"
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
										580,
										40,
										22
									],
									"id": "obj-1020"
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
										120,
										500,
										47,
										22
									],
									"id": "obj-43"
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
										580,
										40,
										22
									],
									"id": "obj-1021"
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
										580,
										40,
										22
									],
									"id": "obj-1022"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "*~ 2.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										220,
										460,
										47,
										22
									],
									"id": "obj-45"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "-~ 1.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										220,
										480,
										47,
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
										220,
										500,
										47,
										22
									],
									"id": "obj-47"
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
										580,
										40,
										22
									],
									"id": "obj-1023"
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
										580,
										40,
										22
									],
									"id": "obj-1024"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "*~ 2.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										340,
										460,
										47,
										22
									],
									"id": "obj-50"
								}
							},
							{
								"box": {
									"maxclass": "newobj",
									"text": "-~ 1.",
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										"signal"
									],
									"patching_rect": [
										340,
										480,
										47,
										22
									],
									"id": "obj-51"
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
										340,
										500,
										47,
										22
									],
									"id": "obj-52"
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
										580,
										40,
										22
									],
									"id": "obj-1025"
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
										580,
										40,
										22
									],
									"id": "obj-1026"
								}
							},
							{
								"box": {
									"id": "obj-i0",
									"maxclass": "inlet",
									"index": 1,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										40,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i1",
									"maxclass": "inlet",
									"index": 2,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										80,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i2",
									"maxclass": "inlet",
									"index": 3,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										120,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i3",
									"maxclass": "inlet",
									"index": 4,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										160,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i4",
									"maxclass": "inlet",
									"index": 5,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										200,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i5",
									"maxclass": "inlet",
									"index": 6,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										240,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i6",
									"maxclass": "inlet",
									"index": 7,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										280,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i7",
									"maxclass": "inlet",
									"index": 8,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										320,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i8",
									"maxclass": "inlet",
									"index": 9,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										360,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i9",
									"maxclass": "inlet",
									"index": 10,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										400,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i10",
									"maxclass": "inlet",
									"index": 11,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										440,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i11",
									"maxclass": "inlet",
									"index": 12,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										480,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i12",
									"maxclass": "inlet",
									"index": 13,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										520,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i13",
									"maxclass": "inlet",
									"index": 14,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										560,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i14",
									"maxclass": "inlet",
									"index": 15,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										600,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i15",
									"maxclass": "inlet",
									"index": 16,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										640,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i16",
									"maxclass": "inlet",
									"index": 17,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										680,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i17",
									"maxclass": "inlet",
									"index": 18,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										720,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i18",
									"maxclass": "inlet",
									"index": 19,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										760,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i19",
									"maxclass": "inlet",
									"index": 20,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										800,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i20",
									"maxclass": "inlet",
									"index": 21,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										840,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i21",
									"maxclass": "inlet",
									"index": 22,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										880,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i22",
									"maxclass": "inlet",
									"index": 23,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										920,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i23",
									"maxclass": "inlet",
									"index": 24,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										960,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i24",
									"maxclass": "inlet",
									"index": 25,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										1000,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-i25",
									"maxclass": "inlet",
									"index": 26,
									"comment": "",
									"numinlets": 0,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										1040,
										10,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-o0",
									"maxclass": "outlet",
									"index": 1,
									"comment": "",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										40,
										760,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-o1",
									"maxclass": "outlet",
									"index": 2,
									"comment": "",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										80,
										760,
										30,
										30
									]
								}
							}
						],
						"lines": [
							{
								"patchline": {
									"source": [
										"obj-i0",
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
										"obj-i1",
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
										"obj-i2",
										0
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
										"obj-10",
										0
									],
									"destination": [
										"obj-3",
										5
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i3",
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
										"obj-i4",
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
										"obj-i5",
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
										"obj-i6",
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
										"obj-i7",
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
										"obj-i8",
										0
									],
									"destination": [
										"obj-31",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i9",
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
										"obj-i10",
										0
									],
									"destination": [
										"obj-31",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i10",
										0
									],
									"destination": [
										"obj-32",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i11",
										0
									],
									"destination": [
										"obj-33",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i11",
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
										"obj-i12",
										0
									],
									"destination": [
										"obj-33",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i13",
										0
									],
									"destination": [
										"obj-34",
										1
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
										"obj-37",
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
										"obj-37",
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
										"obj-38",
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
										"obj-38",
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
										"obj-3",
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
										"obj-3",
										2
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i14",
										0
									],
									"destination": [
										"obj-3",
										4
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i15",
										0
									],
									"destination": [
										"obj-37",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i16",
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
										"obj-i17",
										0
									],
									"destination": [
										"obj-1018",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i18",
										0
									],
									"destination": [
										"obj-1016",
										1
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
										"obj-41",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i19",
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
										"obj-41",
										0
									],
									"destination": [
										"obj-1019",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i20",
										0
									],
									"destination": [
										"obj-1019",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1019",
										0
									],
									"destination": [
										"obj-39",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-41",
										0
									],
									"destination": [
										"obj-1020",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i21",
										0
									],
									"destination": [
										"obj-1020",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1020",
										0
									],
									"destination": [
										"obj-1016",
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
										"obj-1018",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1018",
										0
									],
									"destination": [
										"obj-43",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i22",
										0
									],
									"destination": [
										"obj-43",
										1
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
										"obj-1021",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i21",
										0
									],
									"destination": [
										"obj-1021",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1021",
										0
									],
									"destination": [
										"obj-39",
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
										"obj-1022",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i20",
										0
									],
									"destination": [
										"obj-1022",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1022",
										0
									],
									"destination": [
										"obj-1016",
										0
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
										"obj-45",
										0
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
										"obj-46",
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
										"obj-47",
										0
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
										"obj-1023",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i23",
										0
									],
									"destination": [
										"obj-1023",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1023",
										0
									],
									"destination": [
										"obj-39",
										0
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
										"obj-1024",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i23",
										0
									],
									"destination": [
										"obj-1024",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1024",
										0
									],
									"destination": [
										"obj-1016",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i24",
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
										"obj-3",
										3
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
										"obj-51",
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
										"obj-52",
										0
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
										"obj-1025",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i23",
										0
									],
									"destination": [
										"obj-1025",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1025",
										0
									],
									"destination": [
										"obj-39",
										0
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
										"obj-1026",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i23",
										0
									],
									"destination": [
										"obj-1026",
										1
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-1026",
										0
									],
									"destination": [
										"obj-1016",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-i25",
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
										"obj-i18",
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
										"obj-1016",
										0
									],
									"destination": [
										"obj-o0",
										0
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
										"obj-o1",
										0
									]
								}
							}
						]
					}
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "mute~",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						340,
						380,
						45,
						22
					],
					"id": "obj-r1"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "gen~",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						400,
						380,
						60,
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
							620,
							380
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
									"id": "obj-1",
									"maxclass": "codebox",
									"code": "// silence of the voice: a short pulse 4 times a second while the input is at 0\nHistory q(0);\nl = max(abs(in1), abs(in2));\nq = q + 1;\nif (l > 0.000001) { q = 0; }\nh = floor(0.3 * samplerate);\nout1 = (q > h) * (wrap(q - h, 0, floor(0.25 * samplerate)) < 64);\n",
									"fontface": 0,
									"fontname": "<Monospaced>",
									"fontsize": 12,
									"numinlets": 2,
									"numoutlets": 1,
									"outlettype": [
										""
									],
									"patching_rect": [
										20,
										60,
										560,
										220
									]
								}
							},
							{
								"box": {
									"id": "obj-2",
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
									]
								}
							},
							{
								"box": {
									"id": "obj-3",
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
									]
								}
							},
							{
								"box": {
									"id": "obj-4",
									"maxclass": "newobj",
									"text": "out 1",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										20,
										300,
										37,
										22
									]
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
										"obj-1",
										0
									],
									"destination": [
										"obj-4",
										0
									]
								}
							}
						]
					},
					"id": "obj-r2"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "edge~",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"bang",
						"bang"
					],
					"patching_rect": [
						400,
						410,
						45,
						22
					],
					"id": "obj-r3"
				}
			},
			{
				"box": {
					"maxclass": "message",
					"text": "silent",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						400,
						440,
						50,
						22
					],
					"id": "obj-r4"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "edge~",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"bang",
						"bang"
					],
					"patching_rect": [
						480,
						410,
						45,
						22
					],
					"id": "obj-r5"
				}
			},
			{
				"box": {
					"maxclass": "message",
					"text": "missed",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						480,
						440,
						50,
						22
					],
					"id": "obj-r6"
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
						"obj-2",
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
						"obj-2",
						1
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
						"obj-2",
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
						"obj-17",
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
						"obj-19",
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
						"obj-23",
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
						"obj-24",
						0
					],
					"destination": [
						"obj-25",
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
						1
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
						"obj-27",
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
						1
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
						"obj-22",
						0
					],
					"destination": [
						"obj-1001",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1002",
						0
					],
					"destination": [
						"obj-1001",
						1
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
						"obj-1001",
						2
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1003",
						0
					],
					"destination": [
						"obj-1004",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1004",
						0
					],
					"destination": [
						"obj-1001",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1005",
						0
					],
					"destination": [
						"obj-1006",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1006",
						0
					],
					"destination": [
						"obj-1001",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1007",
						0
					],
					"destination": [
						"obj-1008",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1008",
						0
					],
					"destination": [
						"obj-1001",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						6
					],
					"destination": [
						"obj-1001",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1009",
						0
					],
					"destination": [
						"obj-1010",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1010",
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
						"obj-1011",
						0
					],
					"destination": [
						"obj-1012",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1012",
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
						"obj-2",
						3
					],
					"destination": [
						"obj-1013",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						4
					],
					"destination": [
						"obj-1014",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						5
					],
					"destination": [
						"obj-1015",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r0",
						0
					],
					"destination": [
						"obj-1017",
						0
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
						"obj-49",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-53",
						0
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
						"obj-r0",
						1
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
						"obj-55",
						0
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
						"obj-56",
						0
					],
					"destination": [
						"obj-7",
						2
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
						"obj-7",
						3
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
						"obj-7",
						4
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
						"obj-8",
						1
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
						"obj-8",
						2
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
						"obj-8",
						4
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
						"obj-62",
						0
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
						"obj-2",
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
						"obj-64",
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
						"obj-2",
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
						"obj-66",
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
						"obj-2",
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
						"obj-68",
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
						"obj-2",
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
						"obj-70",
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
						"obj-2",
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
						"obj-r0",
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
						"obj-r0",
						1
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
						"obj-r0",
						2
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
						"obj-r0",
						3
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
						"obj-r0",
						4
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
						"obj-r0",
						5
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
						"obj-r0",
						6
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
						"obj-r0",
						7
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
						"obj-r0",
						8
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
						"obj-r0",
						9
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
						"obj-r0",
						10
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
						"obj-r0",
						11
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
						"obj-r0",
						12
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
						"obj-r0",
						13
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1001",
						0
					],
					"destination": [
						"obj-r0",
						14
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1001",
						2
					],
					"destination": [
						"obj-r0",
						15
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1001",
						3
					],
					"destination": [
						"obj-r0",
						16
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1001",
						1
					],
					"destination": [
						"obj-r0",
						17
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
						"obj-r0",
						18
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
						"obj-r0",
						19
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1013",
						0
					],
					"destination": [
						"obj-r0",
						20
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1014",
						0
					],
					"destination": [
						"obj-r0",
						21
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
						"obj-r0",
						22
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-1015",
						0
					],
					"destination": [
						"obj-r0",
						23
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
						"obj-r0",
						24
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
						"obj-r0",
						25
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2",
						7
					],
					"destination": [
						"obj-r1",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r1",
						0
					],
					"destination": [
						"obj-r0",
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
						"obj-r2",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r2",
						0
					],
					"destination": [
						"obj-r3",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r3",
						0
					],
					"destination": [
						"obj-r4",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r4",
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
						"obj-1001",
						0
					],
					"destination": [
						"obj-r5",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r5",
						0
					],
					"destination": [
						"obj-r6",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-r6",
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
