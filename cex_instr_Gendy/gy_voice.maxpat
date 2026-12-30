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
					"text": "v8 gy_voice.js",
					"numinlets": 1,
					"numoutlets": 4,
					"outlettype": [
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
					"id": "obj-4"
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
					"id": "obj-6"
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
					"id": "obj-7"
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
					"id": "obj-8"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---reset",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						600,
						300,
						82,
						22
					],
					"id": "obj-11"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---points",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						710,
						300,
						89,
						22
					],
					"id": "obj-12"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend points",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						710,
						325,
						110,
						22
					],
					"id": "obj-13"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---amp_step",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						300,
						103,
						22
					],
					"id": "obj-14"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend astep",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						325,
						103,
						22
					],
					"id": "obj-15"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---dur_step",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						300,
						103,
						22
					],
					"id": "obj-16"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend dstep",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						930,
						325,
						103,
						22
					],
					"id": "obj-17"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---spread",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1040,
						300,
						89,
						22
					],
					"id": "obj-18"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend spread",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1040,
						325,
						110,
						22
					],
					"id": "obj-19"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---dist",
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
					"id": "obj-20"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend dist",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1150,
						325,
						96,
						22
					],
					"id": "obj-21"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---order",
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
					"id": "obj-22"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend order",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1260,
						325,
						103,
						22
					],
					"id": "obj-23"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---dur_law",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1370,
						300,
						96,
						22
					],
					"id": "obj-24"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend ddist",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1370,
						325,
						103,
						22
					],
					"id": "obj-25"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---mirror",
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
					"id": "obj-26"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend wall",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1480,
						325,
						96,
						22
					],
					"id": "obj-27"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---low",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1590,
						300,
						68,
						22
					],
					"id": "obj-28"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend low",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1590,
						325,
						89,
						22
					],
					"id": "obj-29"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---saw_sync",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1700,
						300,
						103,
						22
					],
					"id": "obj-30"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend sawsync",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1700,
						325,
						117,
						22
					],
					"id": "obj-31"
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
					"id": "obj-32"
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
					"id": "obj-33"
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
					"id": "obj-34"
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
					"id": "obj-35"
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
					"id": "obj-36"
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
						1810,
						300,
						82,
						22
					],
					"id": "obj-37"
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
						1810,
						325,
						47,
						22
					],
					"id": "obj-38"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---env_amp",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1920,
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
					"text": "r ---env_dur",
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
					"id": "obj-44"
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
					"id": "obj-46"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---line",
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
					"id": "obj-48"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---curve",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2250,
						300,
						82,
						22
					],
					"id": "obj-50"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---step",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2360,
						300,
						75,
						22
					],
					"id": "obj-52"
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
					"id": "obj-54"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---saw",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2580,
						300,
						68,
						22
					],
					"id": "obj-56"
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
						2690,
						300,
						89,
						22
					],
					"id": "obj-57"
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
						2800,
						300,
						82,
						22
					],
					"id": "obj-58"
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
						2910,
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
					"text": "r ---release",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3020,
						300,
						96,
						22
					],
					"id": "obj-60"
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
						3130,
						300,
						117,
						22
					],
					"id": "obj-61"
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
						3240,
						300,
						110,
						22
					],
					"id": "obj-62"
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
						3350,
						300,
						75,
						22
					],
					"id": "obj-63"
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
						3350,
						325,
						96,
						22
					],
					"id": "obj-64"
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
						3460,
						300,
						89,
						22
					],
					"id": "obj-65"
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
						3460,
						325,
						110,
						22
					],
					"id": "obj-66"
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
						3570,
						300,
						82,
						22
					],
					"id": "obj-67"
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
						3570,
						325,
						103,
						22
					],
					"id": "obj-68"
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
					"text": "prepend velo",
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
					"maxclass": "newobj",
					"text": "r ---bend",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						3790,
						300,
						75,
						22
					],
					"id": "obj-71"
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
						3790,
						325,
						96,
						22
					],
					"id": "obj-72"
				}
			},
			{
				"box": {
					"id": "obj-r0",
					"maxclass": "newobj",
					"text": "p engine",
					"numinlets": 25,
					"numoutlets": 1,
					"outlettype": [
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
									"text": "gen~",
									"numinlets": 4,
									"numoutlets": 5,
									"outlettype": [
										"signal",
										"signal",
										"signal",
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
													"code": "// gendy.genexpr - cex_instr_Gendy: dynamic stochastic synthesis (GENDYN, Xenakis,\r\n// Formalized Music ch. XIII-XIV). One period = a polygon of N vertices joined by lines;\r\n// on every cycle each vertex amplitude and each segment duration take a random step\r\n// (chosen distribution), kept inside elastic mirrors. 2nd order: the random step moves\r\n// a \"velocity\" that moves the value (Xenakis's original procedure).\r\n// in1 frequency (Hz, signal)  in2 trigger (rise = new polygon)  in3 amp step mod  in4 dur step mod\r\n// out1 Line (linear interpolation)  out2 Curve (cosine)  out3 Step (held vertex)  out4 Sub (square, octave down)\r\n// out5 Saw: band-limited sawtooth (Wakefield and Taylor ch. 10: only the samples around a jump are\r\n// corrected). Free: at the pitch of the note. With sawsync: restarted at every cycle of the polygon,\r\n// its pitch (1-4 times the note) follows the first vertex.\r\n// v2: ddist = law of the durations (0 = same as dist, else law ddist - 1); dist 6 = Poisson;\r\n// wall 0.1..1 = size of the mirrors (smaller: the steps are larger against the walls, the pitch drifts less);\r\n// low = the durations can grow until the cycle is at 3 Hz, as in Xenakis's program\r\n// Params: points 2..32, dist 0..6, astep 0..1, dstep 0..1, spread (semitones), order 0/1\r\n\r\n// functions first: gen~ wants them before every other statement\r\nmirror(x, lo, hi) {\r\n\ty = x;\r\n\tif (y > hi) { y = hi + hi - y; }\r\n\tif (y < lo) { y = lo + lo - y; }\r\n\treturn clamp(y, lo, hi);\r\n}\r\n\r\ndraw(d) {\r\n\tu = clamp(noise() * 0.5 + 0.5, 0.0001, 0.9999);\r\n\tr = 0;\r\n\tif (d < 0.5) { r = u * 2 - 1; }\r\n\telse if (d < 1.5) { r = 0.1 * tan(pi * (u - 0.5)); }\r\n\telse if (d < 2.5) { r = 0.25 * log(u / (1 - u)); }\r\n\telse if (d < 3.5) { r = 0.4 * log(tan(pi * u * 0.5)); }\r\n\telse if (d < 4.5) { r = sin(pi * (u - 0.5)); }\r\n\telse if (d < 5.5) {\r\n\t\tif (u < 0.5) { r = 0.3 * log(u * 2); }\r\n\t\telse { r = -0.3 * log(2 - u * 2); }\r\n\t}\r\n\telse {\r\n\t\t// Poisson, mean 2: the number of events, centred on the mean\r\n\t\tr = (u > 0.1353) + (u > 0.4060) + (u > 0.6767) + (u > 0.8571) + (u > 0.9473) + (u > 0.9834);\r\n\t\tr = (r - 2) * 0.25;\r\n\t}\r\n\treturn clamp(r, -1, 1);\r\n}\r\n\r\nParam points(12, min=2, max=32);\r\nParam dist(1, min=0, max=6);\r\nParam ddist(0, min=0, max=7);\r\nParam wall(1, min=0.1, max=1);\r\nParam low(0, min=0, max=1);\r\nParam sawsync(1, min=0, max=1);\r\nParam astep(0.15, min=0, max=1);\r\nParam dstep(0.1, min=0, max=1);\r\nParam spread(2, min=0, max=48);\r\nParam order(1, min=0, max=1);\r\n\r\nData amp(33);\r\nData dur(33);\r\nData av(33);\r\nData dv(33);\r\n\r\nHistory si(0);\r\nHistory ph(0);\r\nHistory inc(0.01);\r\nHistory subsq(1);\r\nHistory lastt(0);\r\nHistory started(0);\r\nHistory sph(0);       // sawtooth: phase, last value, correction of the last value\r\nHistory sdt(0.01);\r\nHistory slast(0);\r\n\r\nn = floor(clamp(points, 2, 32));\r\nt = in2;\r\nas = clamp(astep + in3, 0, 1);\r\nds = clamp(dstep + in4, 0, 1);\r\nwl = clamp(wall, 0.1, 1);\r\nld = dist;\r\nif (ddist > 0.5) { ld = ddist - 1; }\r\nwrapped = 0;          // 1 on the first sample of a new cycle; late = how long ago it began (samples, 0-1)\r\nlate = 0;\r\n\r\n// new polygon on a trigger rise (note on, Reset) or at the very start\r\nif ((t > lastt + 0.5) || (started == 0)) {\r\n\t// no stateful operator (noise) inside the loop: a hash of j and one random seed\r\n\tr0 = noise();\r\n\tfor (j = 0; j < 33; j += 1) {\r\n\t\t// wrap, not fract: in gen~ the fract of a negative number is negative, and the first heights would leave the mirrors\r\n\t\thv = wrap(sin((j + 1) * 12.9898 + r0 * 78.233) * 43758.5453, 0, 1);\r\n\t\tpoke(amp, (hv * 2 - 1) * 0.8, j);\r\n\t\tpoke(dur, 0, j);\r\n\t\tpoke(av, 0, j);\r\n\t\tpoke(dv, 0, j);\r\n\t}\r\n\tsi = 0;\r\n\tph = 1;           // start a segment on this sample\r\n\tstarted = 1;\r\n}\r\nlastt = t;\r\n\r\ni = si;\r\np = ph;\r\nif (p >= 1) {\r\n\tp = p - floor(p);\r\n\tlate = clamp(p / inc, 0, 0.999);\r\n\ti = i + 1;\r\n\tif (i >= n) { i = 0; subsq = 0 - subsq; wrapped = 1; }\r\n\t// move the vertex at the end of this segment and the duration of this segment\r\n\tk = i + 1;\r\n\tif (k >= n) { k = 0; }\r\n\tra = draw(dist) * as;\r\n\trd = draw(ld) * ds;\r\n\tif (order > 0.5) {\r\n\t\tva = mirror(peek(av, k) + ra * 0.5, 0 - as, as);\r\n\t\tvd = mirror(peek(dv, i) + rd * 0.5, 0 - ds, ds);\r\n\t\tpoke(av, va, k);\r\n\t\tpoke(dv, vd, i);\r\n\t\tpoke(amp, fold(peek(amp, k) + va / wl, -1, 1), k);\r\n\t\tpoke(dur, fold(peek(dur, i) + vd / wl, -1, 1), i);\r\n\t} else {\r\n\t\tpoke(amp, fold(peek(amp, k) + ra / wl, -1, 1), k);\r\n\t\tpoke(dur, fold(peek(dur, i) + rd / wl, -1, 1), i);\r\n\t}\r\n\tf = clamp(in1, 1, samplerate * 0.25);\r\n\tdu = peek(dur, i) * wl;\r\n\toct = du * spread / 12;\r\n\tif ((low > 0.5) && (du > 0)) { oct = du * max(log2(f / 3), 0); }\r\n\tlen = (samplerate / f) / n * pow(2, oct);\r\n\tinc = 1 / max(len, 1);\r\n}\r\nsi = i;\r\n\r\nk2 = i + 1;\r\nif (k2 >= n) { k2 = 0; }\r\na0 = peek(amp, i);\r\na1 = peek(amp, k2);\r\nlin = a0 + (a1 - a0) * p;\r\ncur = a0 + (a1 - a0) * (0.5 - 0.5 * cos(pi * p));\r\nheld = a0;\r\nph = p + inc;\r\n\r\n// sawtooth, one sample late: b0 corrects this sample, b1 the one before it\r\nsp = sph;\r\nst = sdt;\r\nb0 = 0;\r\nb1 = 0;\r\nsf = clamp(in1, 1, samplerate * 0.25) / samplerate;\r\nif (sawsync > 0.5) {\r\n\tif (wrapped > 0.5) {\r\n\t\tsp = sp + st * (1 - late);\r\n\t\tif (sp >= 1) {             // its own jump, just before the restart\r\n\t\t\tsp = sp - 1;\r\n\t\t\tw1 = clamp(late + sp / st, 0, 1);\r\n\t\t\tb1 = b1 - w1 * w1;\r\n\t\t\tb0 = b0 + (1 - w1) * (1 - w1);\r\n\t\t}\r\n\t\tb1 = b1 - sp * late * late;\r\n\t\tb0 = b0 + sp * (1 - late) * (1 - late);\r\n\t\tst = min(sf * pow(2, 1 + a0), 0.4);\r\n\t\tsp = late * st;\r\n\t} else {\r\n\t\tsp = sp + st;\r\n\t\tif (sp >= 1) {\r\n\t\t\tsp = sp - 1;\r\n\t\t\tw2 = clamp(sp / st, 0, 1);\r\n\t\t\tb1 = b1 - w2 * w2;\r\n\t\t\tb0 = b0 + (1 - w2) * (1 - w2);\r\n\t\t}\r\n\t}\r\n} else {\r\n\tst = sf;\r\n\tsp = sp + st;\r\n\tif (sp >= 1) {\r\n\t\tsp = sp - 1;\r\n\t\tw3 = clamp(sp / st, 0, 1);\r\n\t\tb1 = b1 - w3 * w3;\r\n\t\tb0 = b0 + (1 - w3) * (1 - w3);\r\n\t}\r\n}\r\nsawout = slast + b1;\r\nslast = sp * 2 - 1 + b0;\r\nsph = sp;\r\nsdt = st;\r\n\r\nout1 = dcblock(lin) * 0.6;\r\nout2 = dcblock(cur) * 0.6;\r\nout3 = dcblock(held) * 0.6;\r\nout4 = subsq * 0.4;\r\nout5 = dcblock(sawout) * 0.4;\r\n",
													"fontface": 0,
													"fontname": "<Monospaced>",
													"fontsize": 12,
													"numinlets": 4,
													"numoutlets": 5,
													"outlettype": [
														"",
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
													"id": "obj-8"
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
													"id": "obj-9"
												}
											},
											{
												"box": {
													"maxclass": "newobj",
													"text": "out 5",
													"numinlets": 1,
													"numoutlets": 0,
													"patching_rect": [
														340,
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
														"obj-9",
														0
													]
												}
											},
											{
												"patchline": {
													"source": [
														"obj-1",
														4
													],
													"destination": [
														"obj-10",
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
									"id": "obj-5"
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
									"id": "obj-9"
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
										280,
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
									"id": "obj-39"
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
									"id": "obj-40"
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
										440,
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
									"id": "obj-45"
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
										120,
										500,
										47,
										22
									],
									"id": "obj-49"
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
										320,
										500,
										47,
										22
									],
									"id": "obj-53"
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
										420,
										500,
										47,
										22
									],
									"id": "obj-55"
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
										"obj-i1",
										0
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
										"obj-9",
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
										1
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
										0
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
										0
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
										0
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
										"obj-3",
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
										"obj-3",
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
										"obj-3",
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
										"obj-3",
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
										"obj-3",
										0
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
										"obj-39",
										0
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
										"obj-40",
										0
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
										"obj-39",
										1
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
										"obj-40",
										1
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
										"obj-41",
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
										"obj-42",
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
										"obj-41",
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
										"obj-42",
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
										"obj-3",
										2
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
										"obj-3",
										2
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
										3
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
										"obj-3",
										3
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
										"obj-47",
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
										"obj-47",
										1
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
										"obj-45",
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
										"obj-49",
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
										"obj-49",
										1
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
										"obj-45",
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
										"obj-51",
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
										"obj-51",
										1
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
										"obj-45",
										0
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
										"obj-53",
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
										"obj-53",
										1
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
										"obj-45",
										0
									]
								}
							},
							{
								"patchline": {
									"source": [
										"obj-3",
										4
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
										"obj-i23",
										0
									],
									"destination": [
										"obj-55",
										1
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
										"obj-45",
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
										"obj-o0",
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
						"obj-2",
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
						"obj-2",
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
						"obj-2",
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
						"obj-2",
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
						"obj-12",
						0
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
						"obj-14",
						0
					],
					"destination": [
						"obj-15",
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
						"obj-20",
						0
					],
					"destination": [
						"obj-21",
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
						"obj-23",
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
						"obj-26",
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
						"obj-28",
						0
					],
					"destination": [
						"obj-29",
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
						"obj-31",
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
						"obj-33",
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
						"obj-35",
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
						1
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
						"obj-r0",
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
						"obj-57",
						0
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
						"obj-58",
						0
					],
					"destination": [
						"obj-6",
						2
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
						"obj-6",
						3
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
						"obj-6",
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
						"obj-7",
						1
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
						"obj-7",
						2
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
						"obj-7",
						4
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
						"obj-71",
						0
					],
					"destination": [
						"obj-72",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-72",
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
						"obj-r0",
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
						"obj-r0",
						1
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
						"obj-r0",
						2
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
						"obj-r0",
						3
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
						"obj-19",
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
						"obj-23",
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
						"obj-25",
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
						"obj-27",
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
						"obj-29",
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
						"obj-31",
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
						"obj-34",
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
						"obj-36",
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
						"obj-38",
						0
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
						"obj-7",
						0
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
						"obj-43",
						0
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
						"obj-44",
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
						"obj-48",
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
						"obj-50",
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
						"obj-52",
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
						"obj-54",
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
						"obj-56",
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
						"obj-6",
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
						"obj-2",
						3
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
						"obj-6",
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
			}
		]
	}
}
