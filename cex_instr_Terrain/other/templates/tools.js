// tr_tools.js - cex_instr_Terrain: Scatter (object [v8])
// Inlet 0: scatter      Outlet 0: <control> v

autowatch = 1;
inlets = 1;
outlets = 1;

const rnd = (a, b) => a + (b - a) * Math.random();
function scatter() {
	outlet(0, "Sides", Math.random() < 0.3 ? 12 : Math.round(rnd(3, 9)));
	outlet(0, "Star", Math.random() < 0.4 ? 0 : rnd(0, 0.9));
	outlet(0, "Radius", rnd(0.12, 0.8));
	outlet(0, "X", rnd(-1.6, 1.6));
	outlet(0, "Y", rnd(-0.8, 0.8));
	outlet(0, "Petals", Math.random() < 0.65 ? 0 : rnd(0.1, 0.8));
	outlet(0, "Stretch", Math.random() < 0.5 ? 0 : rnd(-1, 1));
	outlet(0, "Rotate", Math.random() < 0.4 ? 0 : rnd(-0.4, 0.4));
}
