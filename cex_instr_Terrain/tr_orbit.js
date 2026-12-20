// tr_orbit.js - cex_instr_Terrain (generated from other/templates/view.js)
// map   = the surface seen from above (it is drawn again only when it changes)
// orbit = the path of the voices on the map, transparent, above it; it is also a pad: drag to move X and Y
// wave  = two cycles of the sound made by that path
// Inlet 0: buf <buffer~> | surface <n> (written again) | <parameter> v | live <x> <y> <radius> <turns> <morph> (from gen~)
// Outlet 0 (orbit): X v, Y v (to the dials)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const KIND = "orbit", M = 257, P = {"Surface":0,"Morph_To":1,"Morph":0.3,"Detail":1,"Warp":0.2,"Smooth":0,"Sides":5,"Star":0.35,"Radius":0.42,"X":-0.12,"Y":0.08,"Petals":0,"Stretch":0,"Shear":0};
const MAPKEYS = ["Surface", "Morph_To", "Morph", "Detail", "Warp", "Smooth", "X"];
let buf = null, cache = {}, live = [P.X, P.Y, P.Radius, 0, P.Morph], drag = 0, cur = "";

function dims() { const s = mgraphics.size; return s && s[0] > 0 ? s : [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]]; }
function anything() {
	const a = arrayfromargs(arguments), m = messagename;
	if (m === "buf") { buf = new Buffer(a[0]); cache = {}; }
	else if (m === "surface") { if (a[0] !== P.Surface && a[0] !== P.Morph_To) { delete cache[a[0]]; return; } cache = {}; }
	else if (m === "live") {
		if (KIND === "map") return;
		const k = a.map(v => v.toFixed(3)).join();
		if (k === cur) return;
		cur = k; live = a;
	}
	else if (m in P) { if (P[m] === a[0]) return; P[m] = a[0]; if (KIND === "map" && MAPKEYS.indexOf(m) < 0) return; }
	else return;
	mgraphics.redraw();
}
function surf(s) {
	const l = Math.max(1, Math.min(5, Math.round(P.Smooth * 5))), k = s + ":" + l;
	if (!cache[k] && buf && buf.framecount() >= (s * 6 + l + 1) * M * M) cache[k] = buf.peek(1, (s * 6 + l) * M * M, M * M);
	return cache[k];
}
const bend = x => { x -= Math.floor(x); return x < 0.5 ? 16 * x * (0.5 - x) : -16 * (x - 0.5) * (1 - x); };
// height at x, y (from -1 to 1 = the whole map with Detail 1)
function height(x, y, mr) {
	const A = surf(P.Surface), B = surf(P.Morph_To);
	let u = 0.5 * x * P.Detail + 0.5, v = 0.5 * y * P.Detail + 0.5;
	const a = u + 0.12 * P.Warp * bend(v + 0.13), b = v + 0.12 * P.Warp * bend(u + 0.4);
	u = (a - Math.floor(a)) * 256; v = (b - Math.floor(b)) * 256;
	const i = Math.min(255, Math.floor(u)), j = Math.min(255, Math.floor(v)), fu = u - i, fv = v - j, q = j * M + i;
	const rd = t => t ? (t[q] * (1 - fu) + t[q + 1] * fu) * (1 - fv) + (t[q + M] * (1 - fu) + t[q + M + 1] * fu) * fv : 0;
	return rd(A) * (1 - mr) + (mr > 0 ? rd(B) * mr : 0);
}
// point of the orbit, t in cycles: the same shape as terrain.genexpr
function orbit(t) {
	const a = 2 * Math.PI * (t - Math.floor(t)), n0 = Math.floor(Math.min(11.999, P.Sides)), nf = Math.min(12, P.Sides) - n0;
	const side = (n, round) => { const q = 2 * Math.PI / n, m = a - q * Math.floor(a / q + 0.5); return (round ? 1 : Math.cos(q / 2) / Math.cos(m)) * (1 - 0.7 * P.Star * (1 - Math.abs(m) / (q / 2))); };
	const k = side(n0, false) * (1 - nf) + side(n0 + 1, n0 > 10) * nf, pe = P.Petals;
	let x = (k * Math.cos(a) + pe * Math.cos(5 * a)) / (1 + 0.6 * pe) * Math.pow(2, P.Stretch), y = (k * Math.sin(a) - pe * Math.sin(5 * a)) / (1 + 0.6 * pe) * Math.pow(2, -P.Stretch);
	x += P.Shear * y;
	const c = Math.cos(2 * Math.PI * live[3]), s = Math.sin(2 * Math.PI * live[3]), r = live[2];
	return [live[0] + r * (x * c - y * s), live[1] + r * (x * s + y * c)];
}
// the small map of layout A follows X, so the orbit stays in sight
function middle(w, h) { return w / h > 2 ? 0 : Math.sign(P.X) * Math.max(0, Math.abs(P.X) - 0.5); }

function paint() {
	const g = mgraphics, [w, h] = dims();
	if (KIND === "map") {
		const c = w > 200 ? 4 : 3, x0 = middle(w, h), mr = P.Morph;
		g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
		if (!surf(P.Surface)) return;
		for (let y = 0; y < h; y += c) {
			let last = -1, from = 0;
			for (let x = 0; x <= w; x += c) {
				const q = x + c > w + c ? -2 : Math.round(9 * Math.max(0, Math.min(1, 0.5 + 0.8 * height(((x + c / 2) * 2 - w) / h + x0, ((y + c / 2) * 2 - h) / h, mr))));
				if (q !== last || x + c > w) {
					if (last >= 0) { const z = last / 9; g.set_source_rgba(0.085 + 0.27 * z, 0.1 + 0.47 * z, 0.13 + 0.43 * z, 1); g.rectangle(from, y, Math.min(w, x + (x + c > w ? c : 0)) - from, c); g.fill(); }
					last = q; from = x;
				}
			}
		}
	} else if (KIND === "orbit") {
		const x0 = middle(w, h), px = x => (x - x0) * h / 2 + w / 2, py = y => (y + 1) * h / 2, n = P.Petals > 0.02 ? 240 : 144;
		g.set_line_width(w > 200 ? 1.8 : 1.4); g.set_source_rgba(1, 1, 1, 1);
		for (let i = 0; i <= n; i++) { const [x, y] = orbit(i / n); if (i) g.line_to(px(x), py(y)); else g.move_to(px(x), py(y)); }
		g.stroke();
		g.set_source_rgba(0.94, 0.66, 0.12, 1);
		const r = w > 200 ? 4.5 : 3;
		g.ellipse(px(P.X) - r, py(P.Y) - r, 2 * r, 2 * r); g.stroke();
	} else {
		g.set_source_rgba(0.11, 0.11, 0.11, 1); g.rectangle(0, 0, w, h); g.fill();
		if (!surf(P.Surface)) return;
		const n = 220, v = [];
		for (let i = 0; i < n / 2; i++) { const [x, y] = orbit(2 * i / n); v.push(height(x, y, live[4])); }
		const lo = Math.min(...v), hi = Math.max(...v), k = (h - 6) / Math.max(0.5, hi - lo), c = (lo + hi) / 2;
		g.set_source_rgba(0.56, 0.53, 0.91, 1); g.set_line_width(1.4);
		for (let i = 0; i <= n; i++) { const x = i / n * w, y = h / 2 - (v[i % (n / 2)] - c) * k; if (i) g.line_to(x, y); else g.move_to(x, y); }
		g.stroke();
	}
}
function put(x, y) {
	const [w, h] = dims(), c = (v, m) => Math.max(-m, Math.min(m, v));
	outlet(0, "X", c((x - w / 2) * 2 / h + drag - 10, 2)); outlet(0, "Y", c(y * 2 / h - 1, 1));
}
function onclick(x, y) { if (KIND !== "orbit") return; const [w, h] = dims(); drag = 10 + middle(w, h); put(x, y); }
function ondrag(x, y, b) { if (KIND !== "orbit" || !drag) return; put(x, y); if (!b) drag = 0; }
