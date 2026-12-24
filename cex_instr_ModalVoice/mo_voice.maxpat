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
			620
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
					"text": "v8 mo_voice.js",
					"numinlets": 1,
					"numoutlets": 6,
					"outlettype": [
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
					"id": "obj-3",
					"maxclass": "newobj",
					"text": "p engine",
					"numinlets": 16,
					"numoutlets": 3,
					"outlettype": [
						"signal",
						"signal",
						""
					],
					"patching_rect": [
						20,
						330,
						400,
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
							760,
							320
						],
						"boxes": [
							{
								"box": {
									"maxclass": "newobj",
									"text": "cex.elmnts~",
									"numinlets": 16,
									"numoutlets": 3,
									"outlettype": [
										"signal",
										"signal",
										""
									],
									"patching_rect": [
										40,
										100,
										680,
										22
									],
									"id": "obj-1"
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										40,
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
										160,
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
										160,
										30,
										30
									]
								}
							},
							{
								"box": {
									"id": "obj-o2",
									"maxclass": "outlet",
									"index": 3,
									"comment": "",
									"numinlets": 1,
									"numoutlets": 0,
									"patching_rect": [
										120,
										160,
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
										"obj-1",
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
										"obj-1",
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
										"obj-1",
										2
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
										"obj-1",
										3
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
										"obj-1",
										4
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
										"obj-1",
										5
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
										"obj-1",
										6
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
										"obj-1",
										7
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
										"obj-1",
										8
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
										"obj-1",
										9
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
										"obj-1",
										10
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
										"obj-1",
										11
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
										"obj-1",
										12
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
										"obj-1",
										13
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
										"obj-1",
										14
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
										"obj-1",
										15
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
										"obj-o0",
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
										"obj-o1",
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
										"obj-o2",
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
					"text": "line 60. 5",
					"numinlets": 3,
					"numoutlets": 3,
					"outlettype": [
						"",
						"",
						""
					],
					"patching_rect": [
						20,
						130,
						82,
						22
					],
					"id": "obj-4"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend note",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						20,
						160,
						96,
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
						160,
						160,
						40,
						22
					],
					"id": "obj-6"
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
						400,
						54,
						22
					],
					"id": "obj-7"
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
						400,
						54,
						22
					],
					"id": "obj-8"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---model",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						460,
						200,
						82,
						22
					],
					"id": "obj-9"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "minimum 2",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						460,
						225,
						75,
						22
					],
					"id": "obj-10"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend model",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						460,
						250,
						103,
						22
					],
					"id": "obj-11"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---model",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						580,
						200,
						82,
						22
					],
					"id": "obj-12"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": ">= 3",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						580,
						225,
						40,
						22
					],
					"id": "obj-13"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend easteregg",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						580,
						250,
						131,
						22
					],
					"id": "obj-14"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bow",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						700,
						200,
						68,
						22
					],
					"id": "obj-15"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend bow",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						700,
						250,
						89,
						22
					],
					"id": "obj-16"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---blow",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						200,
						75,
						22
					],
					"id": "obj-17"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend blow",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						820,
						250,
						96,
						22
					],
					"id": "obj-18"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---strike",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						940,
						200,
						89,
						22
					],
					"id": "obj-19"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend strike",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						940,
						250,
						110,
						22
					],
					"id": "obj-20"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---contour",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1060,
						200,
						96,
						22
					],
					"id": "obj-21"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend contour",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1060,
						250,
						117,
						22
					],
					"id": "obj-22"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---flow",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1180,
						200,
						75,
						22
					],
					"id": "obj-23"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend flow",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1180,
						250,
						96,
						22
					],
					"id": "obj-24"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---mallet",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1300,
						200,
						89,
						22
					],
					"id": "obj-25"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend mallet",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1300,
						250,
						110,
						22
					],
					"id": "obj-26"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---bow_t",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1420,
						200,
						82,
						22
					],
					"id": "obj-27"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend bow_timbre",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1420,
						250,
						138,
						22
					],
					"id": "obj-28"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---blow_t",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1540,
						200,
						89,
						22
					],
					"id": "obj-29"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend blow_timbre",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1540,
						250,
						145,
						22
					],
					"id": "obj-30"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---strike_t",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1660,
						200,
						103,
						22
					],
					"id": "obj-31"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend strike_timbre",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1660,
						250,
						159,
						22
					],
					"id": "obj-32"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---geometry",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1780,
						200,
						103,
						22
					],
					"id": "obj-33"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend geometry",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1780,
						250,
						124,
						22
					],
					"id": "obj-34"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---brightness",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1900,
						200,
						117,
						22
					],
					"id": "obj-35"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend brightness",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						1900,
						250,
						138,
						22
					],
					"id": "obj-36"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---damping",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2020,
						200,
						96,
						22
					],
					"id": "obj-37"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend damping",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2020,
						250,
						117,
						22
					],
					"id": "obj-38"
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
						2140,
						200,
						103,
						22
					],
					"id": "obj-39"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend position",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2140,
						250,
						124,
						22
					],
					"id": "obj-40"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---space",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2260,
						200,
						82,
						22
					],
					"id": "obj-41"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "* 0.98",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2260,
						225,
						54,
						22
					],
					"id": "obj-42"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "prepend space",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						2260,
						250,
						103,
						22
					],
					"id": "obj-43"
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
						2380,
						200,
						75,
						22
					],
					"id": "obj-44"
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
						2380,
						250,
						96,
						22
					],
					"id": "obj-45"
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
						2500,
						200,
						89,
						22
					],
					"id": "obj-46"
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
						2500,
						250,
						110,
						22
					],
					"id": "obj-47"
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
						2620,
						200,
						82,
						22
					],
					"id": "obj-48"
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
						2620,
						250,
						103,
						22
					],
					"id": "obj-49"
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
						2740,
						200,
						75,
						22
					],
					"id": "obj-50"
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
						2740,
						250,
						96,
						22
					],
					"id": "obj-51"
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
						2860,
						200,
						75,
						22
					],
					"id": "obj-52"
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
						2860,
						250,
						96,
						22
					],
					"id": "obj-53"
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
						300,
						68,
						22
					],
					"id": "obj-1001"
				}
			},
			{
				"box": {
					"maxclass": "message",
					"text": "1.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						530,
						300,
						30,
						22
					],
					"id": "obj-1002"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "receive~ ---mogeo",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						620,
						300,
						131,
						22
					],
					"id": "obj-1003"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "receive~ ---mopos",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						780,
						300,
						131,
						22
					],
					"id": "obj-1004"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "receive~ ---mobri",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					],
					"patching_rect": [
						940,
						300,
						131,
						22
					],
					"id": "obj-1005"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "play~ ---mowav",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"bang"
					],
					"patching_rect": [
						260,
						200,
						110,
						22
					],
					"id": "obj-1006"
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
						260,
						230,
						47,
						22
					],
					"id": "obj-1007"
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
						260,
						260,
						47,
						22
					],
					"id": "obj-1008"
				}
			},
			{
				"box": {
					"maxclass": "message",
					"text": "start",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						260,
						170,
						49,
						22
					],
					"id": "obj-1009"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---wavlevel",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						340,
						230,
						103,
						22
					],
					"id": "obj-1010"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---mowset",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						340,
						140,
						89,
						22
					],
					"id": "obj-1011"
				}
			},
			{
				"box": {
					"maxclass": "message",
					"text": "set ---mowav",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						340,
						170,
						98,
						22
					],
					"id": "obj-1012"
				}
			},
			{
				"box": {
					"maxclass": "newobj",
					"text": "r ---material",
					"numinlets": 0,
					"numoutlets": 1,
					"outlettype": [
						""
					],
					"patching_rect": [
						20,
						290,
						103,
						22
					],
					"id": "obj-2001"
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
						290,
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
						290,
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
									"code": "// silence of the voice: a short pulse 4 times a second while the input is at 0\nHistory q(0);\nl = max(abs(in1), abs(in2));\nq = q + 1;\nif (l > 0.00001) { q = 0; }\nh = floor(1 * samplerate);\nout1 = (q > h) * (wrap(q - h, 0, floor(0.25 * samplerate)) < 64);\n",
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
						320,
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
						350,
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
						1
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
						"obj-6",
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
						"obj-3",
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
						"obj-3",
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
						"obj-9",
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
						"obj-11",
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
						"obj-3",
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
						"obj-3",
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
						"obj-3",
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
						"obj-42",
						0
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
						"obj-43",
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
						"obj-3",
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
						"obj-2",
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
						"obj-2",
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
						"obj-49",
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
						"obj-2",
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
						"obj-53",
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
						"obj-1002",
						0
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
						"obj-3",
						11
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
						"obj-3",
						11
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
						"obj-3",
						12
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
						"obj-3",
						12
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
						"obj-3",
						13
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
						"obj-3",
						13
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
						"obj-1007",
						1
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
						"obj-1009",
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
						"obj-1007",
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
						"obj-3",
						1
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
						"obj-1008",
						1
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
						"obj-1006",
						0
					]
				}
			},
			{
				"patchline": {
					"source": [
						"obj-2001",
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
						5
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
						"obj-r2",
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
						"obj-r2",
						1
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
