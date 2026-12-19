// gr_wave.js - cex_audio_Granular v2
// The last 4 seconds, or the frozen buffer ([v8ui] of the Buffer panel): left = the newest sample, like Position.
// Inlet 0: peaks <104 values> | add v (one more column, every 38.5 ms) | state 0 recording, 1 frozen, 2 waiting for the attack
//          setpos v | setsize v | rnd v

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 104;
let pk = new Array(N).fill(0), state = 0, pos = 0.3, size = 0.5, rnd = 0;

function paint() {
	const g = mgraphics, w = box.rect[2] - box.rect[0], h = box.rect[3] - box.rect[1];
	g.set_source_rgba(0.1, 0.1, 0.1, 1); g.rectangle(0, 0, w, h); g.fill();
	if (state === 1) g.set_source_rgba(0.35, 0.66, 0.9, 1); else g.set_source_rgba(0.36, 0.36, 0.37, 1);
	const s = (w - 4) / N;
	for (let i = 0; i < N; i++) {
		const a = Math.max(0.5, Math.min(1, Math.sqrt(pk[i])) * (h - 4) / 2);
		g.rectangle(2 + i * s, h / 2 - a, s * 0.7, 2 * a);
	}
	g.fill();
	if (state === 2) {
		g.set_source_rgba(0.94, 0.66, 0.12, 1); g.select_font_face("Arial"); g.set_font_size(10);
		g.move_to(6, h / 2 + 4); g.show_text("Waiting for attack");
		return;
	}
	const a = Math.max(0, pos - rnd), b = Math.min(1, pos + rnd + 0.03 + 0.12 * size);
	g.set_source_rgba(0.56, 0.53, 0.91, 0.3); g.rectangle(2 + a * (w - 4), 0, (b - a) * (w - 4), h); g.fill();
	g.set_source_rgba(0.56, 0.53, 0.91, 1); g.rectangle(2 + pos * (w - 5), 0, 1.5, h); g.fill();
}
function peaks() { pk = arrayfromargs(arguments); mgraphics.redraw(); }
function add(v) { if (state === 1) return; pk.unshift(v); pk.length = N; mgraphics.redraw(); }
function anything() {
	const v = arguments[0];
	if (messagename === "state") state = v;
	else if (messagename === "setpos") pos = v;
	else if (messagename === "setsize") size = v;
	else if (messagename === "rnd") rnd = v;
	else return;
	mgraphics.redraw();
}
