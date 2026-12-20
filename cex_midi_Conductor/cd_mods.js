// cd_mods.js - cex_midi_Part: Rate in Hz or in note values (object [v8])
// With Sync on, the dial of the note values takes the place of the dial in Hz.
// Inlet 0: lsync 0/1 | ldiv <index> | rsync 0/1 | rdiv <index> | loadbang
// Outlet 0: to gen~: lbt / rbt <beats per cycle> (negative = bars)

autowatch = 1;
inlets = 1;
outlets = 1;

// <DIVS>
const BEATS = [0.25,0.333333,0.5,0.666667,0.75,1,1.5,2,-1,-2,-4,-8,-16];
// </DIVS>
const PATCHER = this.patcher;

function show(name, on) { const o = PATCHER.getnamed(name); if (o) o.setboxattr("hidden", on ? 0 : 1); }
function lsync(v) { show("LFO Rate", !v); show("LFO Div", v); }
function rsync(v) { show("Rnd Rate", !v); show("Rnd Div", v); }
function ldiv(i) { outlet(0, "lbt", BEATS[Math.round(i)]); }
function rdiv(i) { outlet(0, "rbt", BEATS[Math.round(i)]); }
