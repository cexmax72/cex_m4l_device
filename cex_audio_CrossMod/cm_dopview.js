// cm_dopview.js - cex_audio_CrossMod (from cex_audio_Filter/other/templates/dopview.js)
// Doppler display (object [v8ui]): the head seen from above (front = up), the circle of the LFO and the source.
// Drag to move the centre of the circle (the dials X and Y). Grey while the mode is not Doppler.
// Inlet 0: cx <0..1> | cy <0..1> | rad <0..1> | px <-1..1> | py <-1..1> | on <0/1>
// Outlet 0: x <0..1> | y <0..1>

autowatch = 1;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

const S = { cx: 0.25, cy: 0.5, rad: 0.4, px: -0.5, py: 0, on: 0 };

function dims() {
	const s = mgraphics.size;
	if (s && s[0] > 0) return [s[0], s[1]];
	return [box.rect[2] - box.rect[0], box.rect[3] - box.rect[1]];
}
function paint() {
	const g = mgraphics, [w, h] = dims(), X = v => w / 2 + v * (w / 2 - 5), Y = v => h / 2 - v * (h / 2 - 5);
	g.set_source_rgba(0.11, 0.11, 0.11, 1);
	g.rectangle(0, 0, w, h); g.fill();
	g.set_line_width(1);
	g.set_source_rgba(0.2, 0.2, 0.2, 1);
	g.move_to(0, h / 2); g.line_to(w, h / 2); g.stroke();
	g.move_to(w / 2, 0); g.line_to(w / 2, h); g.stroke();
	// head, with the nose to the front
	const c = S.on ? 0.65 : 0.35;
	g.set_source_rgba(c, c, c, 1);
	g.ellipse(w / 2 - 6, h / 2 - 6, 12, 12); g.stroke();
	g.move_to(w / 2 - 3, h / 2 - 5); g.line_to(w / 2, h / 2 - 10); g.line_to(w / 2 + 3, h / 2 - 5); g.stroke();
	// circle, kept inside the space like the source
	if (S.on && S.rad > 0.005) {
		g.set_source_rgba(0.4, 0.4, 0.42, 1);
		for (let i = 0; i <= 48; i++) {
			const a = i / 48 * 2 * Math.PI, lim = v => Math.max(-1, Math.min(1, v));
			const x = X(lim(S.cx * 2 - 1 + Math.sin(a) * S.rad)), y = Y(lim(S.cy * 2 - 1 + Math.cos(a) * S.rad));
			if (i) g.line_to(x, y); else g.move_to(x, y);
		}
		g.stroke();
	}
	if (S.on) g.set_source_rgba(0.94, 0.66, 0.12, 1); else g.set_source_rgba(0.4, 0.4, 0.42, 1);
	g.ellipse(X(S.px) - 4, Y(S.py) - 4, 8, 8); g.fill();
}
function anything() {
	const v = +arrayfromargs(arguments)[0];
	if (!(messagename in S)) return;
	if (Math.abs(S[messagename] - v) < 0.002 && messagename !== "on") return;
	S[messagename] = v;
	mgraphics.redraw();
}
function drag(x, y) {
	if (!S.on) return;
	const [w, h] = dims(), lim = v => Math.max(0, Math.min(1, v));
	outlet(0, "x", lim((x - 5) / (w - 10)));
	outlet(0, "y", lim((h - 5 - y) / (h - 10)));
}
function onclick(x, y) { drag(x, y); }
function ondrag(x, y) { drag(x, y); }
