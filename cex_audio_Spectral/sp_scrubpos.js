// sp_scrubpos.js - cex_audio_Spectral (from cex_audio_Filter/other/templates/scrubpos.js)
// Scrub position display (object [v8ui]): the recorded 4 s as a bar, oldest on the left, newest on the
// right; the marker is the read position while scrubbing (teal) or the write head (grey). Display only.
// Inlet 0: pos <0..1> | on <0/1>

autowatch = 1;
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let pos = 1, on = 0;

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function paint() {
	const g = mgraphics, [w, h] = dims();
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	const x = Math.max(0, Math.min(1, pos)) * (w - 3);
	if (on) g.set_source_rgba(0.36, 0.79, 0.65, 1); else g.set_source_rgba(0.45, 0.45, 0.47, 1);
	g.rectangle(x, 0, 3, h); g.fill();
}
function anything() {
	const a = arrayfromargs(arguments);
	if (messagename === "pos") { const p = +a[0]; if (Math.abs(p - pos) < 0.002) return; pos = p; }
	else if (messagename === "on") on = a[0] ? 1 : 0;
	else return;
	mgraphics.redraw();
}
