// pl_tools.js - cex_instr_Pulsar: Scatter (object [v8])
// Inlet 0: scatter      Outlet 0: <control> v

autowatch = 1;
inlets = 1;
outlets = 1;

const rnd = (a, b) => a + (b - a) * Math.random(), pick = (p, a, b) => (Math.random() < p ? a : b());
function scatter() {
	const f = [rnd(7.5, 10), rnd(9, 11.5), rnd(10.5, 13)].map(x => Math.pow(2, x));
	f.forEach((v, i) => outlet(0, "Freq_" + (i + 1), v));
	outlet(0, "Level_1", rnd(0.6, 1)); outlet(0, "Level_2", rnd(0.2, 1)); outlet(0, "Level_3", rnd(0, 0.8));
	outlet(0, "Pan_2", rnd(-0.7, 0.7)); outlet(0, "Pan_3", rnd(-0.7, 0.7));
	outlet(0, "Wave", Math.floor(rnd(0, 7))); outlet(0, "Envelope", Math.floor(rnd(0, 6)));
	outlet(0, "Cycles", Math.pow(2, rnd(-0.5, 4)));
	outlet(0, "Skew", pick(0.6, 0, () => rnd(-0.8, 0.8))); outlet(0, "Bend", pick(0.6, 0, () => rnd(-0.8, 0.8)));
	outlet(0, "Vowel", pick(0.7, 0, () => rnd(0.5, 5)));
	outlet(0, "Burst", Math.floor(rnd(1, 9))); outlet(0, "Rest", pick(0.65, 0, () => Math.floor(rnd(1, 5))));
	outlet(0, "Random", pick(0.7, 0, () => rnd(0, 0.4))); outlet(0, "Channel", pick(0.5, 0, () => rnd(0.2, 1)));
}
