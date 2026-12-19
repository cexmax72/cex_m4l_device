// ka_polywaves.js - cex_audio_Keyframer (from cex_audio_Filter/other/templates/polywaves.js)
// cex_mod_Keyframer, Poly LFO: the 17 waves of the Poly LFO of Mutable Instruments Frames, written into the
// buffer~ read by the gen~ engine (object [v8]): 17 x 257 samples, 0..1, the last of each = the first.
// Waves rebuilt from frames/resources/waveforms.py (MIT license, (c) Emilie Gillet); the 16th, random,
// keeps the values of the module.
// Inlet 0: buf <name>

autowatch = 1;
inlets = 1;
outlets = 0;

const RANDOM = [205,134,30,163,23,84,109,141,160,178,202,33,87,51,180,8,232,103,194,121,73,192,24,105,72,99,222,20,142,140,84,248,73,130,37,50,215,1,200,213,239,248,212,16,103,95,129,250,209,48,178,174,255,123,186,203,66,41,178,230,234,79,244,185,5,185,148,244,189,50,242,219,114,210,255,144,150,108,229,113,147,168,77,5,214,81,96,46,212,47,247,178,154,126,181,66,166,159,213,91,244,16,221,141,227,191,53,124,151,222,204,244,44,27,160,95,166,175,121,170,243,46,179,114,134,23,171,233,84,247,44,14,15,199,144,34,123,168,238,138,72,55,189,127,42,245,91,102,175,238,98,89,95,43,45,164,249,18,33,209,199,250,53,239,31,178,233,133,102,197,210,243,17,49,200,172,69,0,151,209,117,168,132,244,210,102,228,68,138,64,135,124,250,131,77,56,142,98,218,15,22,128,93,190,26,245,174,10,21,162,198,73,76,69,71,19,138,1,189,215,27,68,41,143,244,48,239,131,66,198,87,82,212,57,37,61,46,68,89,209,80,214,9,148,151,151,166,228,51,10,86,144,186,209,212,28];

function waves() {
	const N = 256, gen = f => Array.from({ length: N }, (_, i) => f(i / N)), sin = x => Math.sin(2 * Math.PI * x);
	const tri = t => (t < 0.5 ? 2 * t : 2 - 2 * t), rev = a => a.slice().reverse();
	const ramp = gen(t => t), ramp4 = gen(t => t * t * t * t);
	const two = k => gen(t => sin(t) + 0.7 * sin(k * t));
	const s3 = two(3), tri3 = [0];
	for (let i = 1; i < N; i++) tri3.push(tri3[i - 1] + Math.sign(s3[i] - s3[i - 1]));
	const fold = a => gen(t => {
		let v = (1 + a) * (2 * tri((t + 0.5) % 1) - 1);
		if (v > 1) v = 2 - v;
		if (v < -1) v = -2 - v;
		return -v;
	});
	const list = [ramp4, ramp, gen(tri), rev(ramp), rev(ramp4),
		gen(t => Math.max(sin(t), 0) * (1 - Math.cos(4 * Math.PI * t)) / 2), gen(t => (t < 0.5 ? 1 : 0)),
		gen(t => Math.pow(sin(t), 3)), gen(sin), two(2), s3, two(5), tri3, fold(1), fold(0.5),
		gen(t => Math.pow(2, 4 * tri(t)) - 1), RANDOM];
	return list.map(a => { const lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); return a.map(v => (v - lo) / (hi - lo)); });
}
function buf(name) {
	try {
		const b = new Buffer(String(name));
		waves().forEach((w, k) => { for (let i = 0; i <= 256; i++) b.poke(1, k * 257 + i, w[i % 256]); });
	} catch (e) { post("polywaves: " + e + "\n"); }
}
