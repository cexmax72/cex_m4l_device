// to_tableview.js - cex_instr_TableOsc (from cex_instr_TideOsc/other/templates/tableview.js)
// Display of cex_instr_TableOsc: reads the frames of the set that is playing from buffer~ ---totab
// (level 0, all the harmonics). Small (layout A): the frame at Position. Wide (layout B): the stack of
// frames, the one at Position highlighted, and a Position fader at the bottom: dragging anywhere in the
// display moves Position (the dial is the real parameter).
// Inlet 0: buf <name> | show <set> <frames> | pos 0..1 | user 0/1 ("Drop WAV") | status <text> (user file)
// Outlet 0: Position 0..1 (layout B only)

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const N = 2048, FRL = 64 * N, SETL = 11 * FRL, PTS = 128;
let tab = null, frames = [], nf = 1, pos = 0, empty = 0, stat = "";

function buf(a) { tab = new Buffer(a); }
function show(set, n) {
	nf = Math.max(1, n);
	frames = [];
	if (tab) for (let k = 0; k < nf; k++) {
		const x = tab.peek(1, set * SETL + k * N, N), p = [];
		for (let i = 0; i < PTS; i++) p.push(x[Math.floor(i * N / PTS)] || 0);
		frames.push(p);
	}
	mgraphics.redraw();
}
function anything() {
	const v = arguments[0];
	if (messagename === "pos") pos = Math.max(0, Math.min(1, v));
	else if (messagename === "user") empty = v ? 1 : 0;
	else if (messagename === "status") stat = arrayfromargs(arguments).join(" ");
	mgraphics.redraw();
}

function trace(p, x0, y0, w, h) {
	for (let i = 0; i < PTS; i++) {
		const x = x0 + i * w / (PTS - 1), y = y0 + h / 2 - p[i] * h / 2;
		if (i) mgraphics.line_to(x, y); else mgraphics.move_to(x, y);
	}
	mgraphics.stroke();
}
function paint() {
	const [W, H] = mgraphics.size;   // presentation size (box.rect is the patching rect)
	mgraphics.set_source_rgba(0.1, 0.1, 0.1, 1); mgraphics.rectangle(0, 0, W, H); mgraphics.fill();
	if (!frames.length) { drawStatus(W, H); return; }
	const p = pos * (nf - 1), f0 = Math.floor(p), fr = p - f0, f1 = Math.min(f0 + 1, nf - 1);
	const cur = frames[f0].map((v, i) => v + (frames[f1][i] - v) * fr);
	mgraphics.set_line_width(1);
	if (W > 250) {
		// stack: up to 16 frames, the far ones up and to the right
		const show = Math.min(nf, 16), w = W * 0.62, h = H * 0.42, dx = (W - w - 8) / 16, dy = (H - h - 16) / 16;
		for (let j = show - 1; j >= 0; j--) {
			const k = Math.round(j * (nf - 1) / Math.max(show - 1, 1)), near = Math.abs(k - p) < (nf - 1) / Math.max(show - 1, 1) / 2;
			const g = 0.25 + 0.35 * (1 - j / show);
			mgraphics.set_source_rgba(0.36 * g + 0.05, 0.79 * g, 0.65 * g, 1);
			trace(frames[k], 4 + j * dx, H - h - 14 - j * dy, w, h);
		}
		mgraphics.set_line_width(1.8);
		mgraphics.set_source_rgba(0.36, 0.79, 0.65, 1);
		trace(cur, 4, H - h - 14, w, h);
		// Position fader
		const fx = W * 0.42, fw = W - fx - 6;
		mgraphics.set_source_rgba(0.27, 0.27, 0.28, 1); mgraphics.rectangle(fx, H - 12, fw, 8); mgraphics.fill();
		mgraphics.set_source_rgba(0.36, 0.79, 0.65, 1); mgraphics.rectangle(fx + pos * (fw - 8), H - 13, 8, 10); mgraphics.fill();
	} else {
		mgraphics.set_source_rgba(0.25, 0.25, 0.26, 1);
		mgraphics.move_to(0, H / 2 - 6); mgraphics.line_to(W, H / 2 - 6); mgraphics.stroke();
		mgraphics.set_line_width(1.6);
		mgraphics.set_source_rgba(0.36, 0.79, 0.65, 1);
		trace(cur, 2, 4, W - 4, H - 22);
	}
	mgraphics.select_font_face("Arial");
	mgraphics.set_font_size(9);
	mgraphics.set_source_rgba(0.55, 0.55, 0.55, 1);
	mgraphics.move_to(4, H - 4);
	mgraphics.show_text(empty ? "Drop a WAV file" : "frame " + (Math.round(p) + 1) + " / " + nf);
	drawStatus(W, H);
}
// what happened to the user file, at the top left (amber for errors)
function drawStatus(W, H) {
	if (!stat) return;
	mgraphics.select_font_face("Arial");
	mgraphics.set_font_size(9);
	if (/^error/.test(stat)) mgraphics.set_source_rgba(0.94, 0.66, 0.12, 1); else mgraphics.set_source_rgba(0.55, 0.55, 0.55, 1);
	mgraphics.move_to(4, 11);
	mgraphics.show_text(stat);
}

// layout B: drag to move Position
function drag(x) {
	const [W] = mgraphics.size;
	if (W <= 250) return;
	const fx = W * 0.42, fw = W - fx - 6;
	pos = Math.max(0, Math.min(1, (x - fx - 4) / (fw - 8)));
	outlet(0, pos);
	mgraphics.redraw();
}
function onclick(x) { drag(x); }
function ondrag(x) { drag(x); }
