// mv_map.js - cex_instr_MacroVoice
// Map of the 24 engines in layout B (object [v8ui]): 3 rows of 8, one row per group,
// colours of the groups (purple pitched, coral noise and drums, teal bank 2), current engine in amber.
// Inlet 0: set n (display only)
// Outlet 0: map n (click on a cell)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const COL = [[0.56, 0.53, 0.91], [0.85, 0.4, 0.23], [0.18, 0.7, 0.55]];
const AMBER = [0.94, 0.66, 0.12];
let cur = 0;

function cell(w, h) { return [(w - 7 * 3) / 8, (h - 2 * 3) / 3]; }

function paint() {
	const g = mgraphics;
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	const [cw, ch] = cell(w, h);
	for (let n = 0; n < 24; n++) {
		const r = Math.floor(n / 8), c = n % 8;
		const col = n === cur ? AMBER : COL[r];
		g.set_source_rgba(col[0], col[1], col[2], n === cur ? 1 : 0.45);
		g.rectangle(c * (cw + 3), r * (ch + 3), cw, ch);
		g.fill();
	}
}
function onclick(x, y) {
	const w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	const [cw, ch] = cell(w, h);
	const c = Math.min(7, Math.floor(x / (cw + 3))), r = Math.min(2, Math.floor(y / (ch + 3)));
	outlet(0, "map", r * 8 + c);
}
function set(n) { cur = Math.round(n); mgraphics.redraw(); }
