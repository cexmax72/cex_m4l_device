// gy_gendyview.js - cex_instr_Gendy (from cex_instr_TideOsc/other/templates/gendyview.js)
// Display of cex_instr_Gendy: a simulation of the GENDYN polygon with the same parameters as the
// engine (gendy.genexpr): every frame is one cycle of the random walk. It is not the signal of a voice.
// Inlet 0: points n | dist d | ddist d (0 = same) | wall v | low 0/1 |  astep v | dstep v | spread st | order 0/1 | reset

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let points = 12, dist = 1, astep = 0.15, dstep = 0.1, spread = 2, order = 1;
let ddist = 0, wall = 1, low = 0;
let amp = [], dur = [], av = [], dv = [];
function reset() {
	amp = []; dur = []; av = []; dv = [];
	for (let j = 0; j < 33; j++) { amp.push((Math.random() * 2 - 1) * 0.8); dur.push(0); av.push(0); dv.push(0); }
}
reset();

function anything() {
	const v = arguments[0];
	switch (messagename) {
		case "points": points = Math.max(2, Math.min(32, Math.round(v))); break;
		case "dist": dist = Math.round(v); break;
		case "ddist": ddist = Math.round(v); break;
		case "wall": wall = Math.max(0.1, Math.min(1, v)); break;
		case "low": low = v ? 1 : 0; break;
		case "astep": astep = v; break;
		case "dstep": dstep = v; break;
		case "spread": spread = v; break;
		case "order": order = v ? 1 : 0; break;
		case "reset": reset(); break;
	}
	mgraphics.redraw();
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function mirror(x, lo, hi) { if (x > hi) x = 2 * hi - x; if (x < lo) x = 2 * lo - x; return clamp(x, lo, hi); }
function fold(x) { x = (((x + 1) % 4) + 4) % 4; return x > 2 ? 3 - x : x - 1; }   // between -1 and 1
function draw(law) {
	const u = clamp(Math.random(), 0.0001, 0.9999);
	let r;
	switch (law) {
		case 0: r = u * 2 - 1; break;
		case 1: r = 0.1 * Math.tan(Math.PI * (u - 0.5)); break;
		case 2: r = 0.25 * Math.log(u / (1 - u)); break;
		case 3: r = 0.4 * Math.log(Math.tan(Math.PI * u * 0.5)); break;
		case 4: r = Math.sin(Math.PI * (u - 0.5)); break;
		case 6: r = ([0.1353, 0.406, 0.6767, 0.8571, 0.9473, 0.9834].filter(c => u > c).length - 2) * 0.25; break;
		default: r = u < 0.5 ? 0.3 * Math.log(u * 2) : -0.3 * Math.log(2 - u * 2);
	}
	return clamp(r, -1, 1);
}
function cycle() {
	for (let i = 0; i < points; i++) {
		const ra = draw(dist) * astep, rd = draw(ddist ? ddist - 1 : dist) * dstep;
		if (order) {
			av[i] = mirror(av[i] + ra * 0.5, -astep, astep); dv[i] = mirror(dv[i] + rd * 0.5, -dstep, dstep);
			amp[i] = fold(amp[i] + av[i] / wall); dur[i] = fold(dur[i] + dv[i] / wall);
		} else {
			amp[i] = fold(amp[i] + ra / wall); dur[i] = fold(dur[i] + rd / wall);
		}
	}
}

const tsk = new Task(function () { cycle(); mgraphics.redraw(); }, this);
tsk.interval = 50;
tsk.repeat();

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h);
	g.fill();
	const lens = [];
	let tot = 0;     // low: drawn as for a note at 260 Hz (6.4 octaves above 3 Hz)
	for (let i = 0; i < points; i++) { const du = dur[i] * wall, l = Math.pow(2, low && du > 0 ? du * 6.4 : du * spread / 12); lens.push(l); tot += l; }
	const pts = [];
	let x = 3;
	for (let i = 0; i <= points; i++) {
		pts.push([x, h / 2 - amp[i % points] * (h / 2 - 4)]);
		if (i < points) x += lens[i] / tot * (w - 6);
	}
	g.set_source_rgba(0.36, 0.79, 0.65, 1);
	g.set_line_width(1.5);
	g.move_to(pts[0][0], pts[0][1]);
	pts.forEach(p => g.line_to(p[0], p[1]));
	g.stroke();
	g.set_source_rgba(0.9, 0.9, 0.9, 1);
	pts.forEach(p => { g.rectangle(p[0] - 1.5, p[1] - 1.5, 3, 3); g.fill(); });
}

function notifydeleted() { tsk.cancel(); }
