import { n as e, t } from "./chimera-ChLshf5C.js";
// Added in this repo: a Swedish song is sung with Chimera's Finnish. swedish.js says why, and holds the words to correct.
import { isSwedish, asSung } from "../swedish.js";
// \0rolldown/runtime.js
var n = Object.create, r = Object.defineProperty, i = Object.getOwnPropertyDescriptor, a = Object.getOwnPropertyNames, o = Object.getPrototypeOf, s = Object.prototype.hasOwnProperty, c = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), l = (e, t, n, o) => {
	if (t && typeof t == "object" || typeof t == "function") for (var c = a(t), l = 0, u = c.length, d; l < u; l++) d = c[l], !s.call(e, d) && d !== n && r(e, d, {
		get: ((e) => t[e]).bind(null, d),
		enumerable: !(o = i(t, d)) || o.enumerable
	});
	return e;
}, u = (e, t, i) => (i = e == null ? {} : n(o(e)), l(t || !e || !e.__esModule || !s.call(e, "default") ? r(i, "default", {
	value: e,
	enumerable: !0
}) : i, e)), d = (e) => {
	let t, n = /* @__PURE__ */ new Set(), r = (e, r) => {
		let i = typeof e == "function" ? e(t) : e;
		if (!Object.is(i, t)) {
			let e = t;
			t = r ?? (typeof i != "object" || !i) ? i : Object.assign({}, t, i), n.forEach((n) => n(t, e));
		}
	}, i = () => t, a = {
		setState: r,
		getState: i,
		getInitialState: () => o,
		subscribe: (e) => (n.add(e), () => n.delete(e))
	}, o = t = e(r, i, a);
	return a;
}, f = ((e) => e ? d(e) : d), p = /* @__PURE__ */ c(((e) => {
	var t = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, n = Object.assign, r = {};
	function i(e, n, i) {
		this.props = e, this.context = n, this.refs = r, this.updater = i || t;
	}
	i.prototype.isReactComponent = {}, i.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, i.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	};
	function a() {}
	a.prototype = i.prototype;
	function o(e, n, i) {
		this.props = e, this.context = n, this.refs = r, this.updater = i || t;
	}
	var s = o.prototype = new a();
	s.constructor = o, n(s, i.prototype), s.isPureReactComponent = !0, Array.isArray;
	var c = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	e.useCallback = function(e, t) {
		return c.H.useCallback(e, t);
	}, e.useDebugValue = function() {}, e.useSyncExternalStore = function(e, t, n) {
		return c.H.useSyncExternalStore(e, t, n);
	};
})), m = /* @__PURE__ */ u((/* @__PURE__ */ c(((e, t) => {
	t.exports = p();
})))(), 1), h = (e) => e;
function g(e, t = h) {
	let n = m.useSyncExternalStore(e.subscribe, m.useCallback(() => t(e.getState()), [e, t]), () => t(e.getInitialState()));
	return m.useDebugValue(n), n;
}
var _ = (e) => {
	let t = f(e), n = (e) => g(t, e);
	return Object.assign(n, t), n;
}, v = ((e) => e ? _(e) : _), ee = "/karaoke/lab-layer/assets/processor-BYn5Dyg_.js", y = typeof window < "u" && window.ipc !== void 0, b = (e) => ({
	id: e,
	toParam: (e) => e,
	fromParam: (e) => e
}), te = {
	pressure: "breath",
	tension: "pressed",
	brightness: "bright",
	breathiness: "breathy",
	roughness: "rough",
	fry: "fry",
	glide: "glide",
	vibratoRate: "vibrato_rate",
	vibratoDepth: "vibrato"
}, ne = {
	lipWidth: {
		id: "rounding",
		toParam: (e) => 1 - e,
		fromParam: (e) => 1 - e
	},
	lipAp: b("lips_open"),
	lipProt: b("lip_protrude"),
	jaw: b("jaw"),
	tbX: b("tongue_x"),
	tbY: b("tongue_y"),
	ttX: b("tongue_tip_x"),
	ttY: b("tongue_tip_y"),
	root: b("tongue_root"),
	ttCurl: b("tip_curl"),
	labiodental: b("labiodental"),
	lateral: b("lateral"),
	velum: b("soft_palate"),
	larynx: b("larynx"),
	epilarynx: b("ring"),
	ventricular: b("false_folds")
}, re = -30, ie = (e) => re + e * 42, ae = 300, oe = /* @__PURE__ */ new Map(), se = -1;
function x(e) {
	typeof window < "u" && window.ipc?.postMessage(JSON.stringify({
		...e,
		rev: se
	}));
}
function ce(e, t) {
	let n = oe.get(e);
	n !== void 0 && clearTimeout(n), oe.set(e, setTimeout(() => {
		oe.delete(e), x({
			type: "paramEnd",
			id: e
		});
	}, ae)), x({
		type: "param",
		id: e,
		value: typeof t == "boolean" ? +!!t : t
	});
}
function le(e) {
	switch (e.type) {
		case "body":
			x({
				type: "body",
				body: e.body
			});
			break;
		case "source": {
			let t = {};
			for (let [n, r] of Object.entries(e.values)) te[n] ? ce(te[n], r) : t[n] = r;
			Object.keys(t).length && x({
				type: "source",
				values: t
			});
			break;
		}
		case "artic": {
			let t = {};
			for (let [n, r] of Object.entries(e.values)) {
				let e = ne[n];
				e ? ce(e.id, e.toParam(r)) : t[n] = r;
			}
			(Object.keys(t).length || e.tipFree !== void 0) && x({
				type: "artic",
				values: t,
				tipFree: e.tipFree
			});
			break;
		}
		case "stopSpeech":
			x({ type: "stopSpeech" });
			break;
		case "beat":
		case "beatHit": x({ ...e });
	}
}
// src/audio/sampleAnalyser.ts
var ue = class {
	fftSize;
	smoothing;
	frequencyBinCount;
	ring;
	at = 0;
	window;
	re;
	im;
	smoothed;
	constructor(e, t) {
		this.fftSize = e, this.smoothing = t, this.frequencyBinCount = e / 2, this.ring = new Float32Array(e), this.window = new Float64Array(e);
		for (let t = 0; t < e; t++) {
			let n = t / e * 2 * Math.PI;
			this.window[t] = .42 - .5 * Math.cos(n) + .08 * Math.cos(2 * n);
		}
		this.re = new Float64Array(e), this.im = new Float64Array(e), this.smoothed = new Float64Array(this.frequencyBinCount);
	}
	push(e) {
		let t = this.fftSize, n = Math.max(0, e.length - t);
		for (let r = n; r < e.length; r++) this.ring[this.at] = e[r], this.at = (this.at + 1) % t;
	}
	getFloatTimeDomainData(e) {
		let t = this.fftSize, n = Math.min(e.length, t);
		for (let r = 0; r < n; r++) e[r] = this.ring[(this.at + t - n + r) % t];
	}
	getFloatFrequencyData(e) {
		let t = this.fftSize, { re: n, im: r, window: i, ring: a, smoothed: o, smoothing: s } = this;
		for (let e = 0; e < t; e++) n[e] = a[(this.at + e) % t] * i[e], r[e] = 0;
		de(n, r);
		let c = Math.min(e.length, this.frequencyBinCount);
		for (let i = 0; i < c; i++) {
			let a = Math.hypot(n[i], r[i]) / t;
			o[i] = s * o[i] + (1 - s) * a, e[i] = o[i] > 0 ? 20 * Math.log10(o[i]) : -Infinity;
		}
	}
};
function de(e, t) {
	let n = e.length;
	for (let r = 1, i = 0; r < n; r++) {
		let a = n >> 1;
		for (; i & a; a >>= 1) i ^= a;
		i ^= a, r < i && ([e[r], e[i]] = [e[i], e[r]], [t[r], t[i]] = [t[i], t[r]]);
	}
	for (let r = 2; r <= n; r *= 2) {
		let i = -2 * Math.PI / r, a = Math.cos(i), o = Math.sin(i);
		for (let i = 0; i < n; i += r) {
			let n = 1, s = 0;
			for (let c = 0; c < r / 2; c++) {
				let l = i + c, u = l + r / 2, d = e[u] * n - t[u] * s, f = e[u] * s + t[u] * n;
				e[u] = e[l] - d, t[u] = t[l] - f, e[l] += d, t[l] += f;
				let p = n * a - s * o;
				s = n * o + s * a, n = p;
			}
		}
	}
}
// src/audio/session.ts
function fe(e = typeof navigator > "u" ? void 0 : navigator) {
	let t = e?.audioSession;
	if (t && t.type !== "playback") try {
		t.type = "playback";
	} catch {}
}
// src/audio/AudioEngine.ts
var pe = 4096, me = .6, he = 2048, ge = 48e3, _e = 32e3, ve = .9, ye = .6, be = 2, xe = 1.5, Se = 3e3, Ce = 2e3, S = new class {
	ctx = null;
	node = null;
	analyser = null;
	analyserFast = null;
	analyserScope = null;
	master = null;
	micIn = null;
	micOn = !1;
	latest = null;
	latestAt = 0;
	latestCreature = null;
	load = 0;
	sampleRate = ge;
	light = !1;
	overloaded = !1;
	slowLoad = 0;
	loadAt = 0;
	builtAt = 0;
	rebuilding = !1;
	triedLighter = !1;
	statusListeners = /* @__PURE__ */ new Set();
	rebuiltListeners = /* @__PURE__ */ new Set();
	listeners = /* @__PURE__ */ new Set();
	pendingArtic = null;
	pendingTipFree;
	pendingSource = null;
	pendingCParams = null;
	flushScheduled = !1;
	readyListeners = /* @__PURE__ */ new Set();
	plannedListeners = /* @__PURE__ */ new Set();
	lastPlan = null;
	speakId = 0;
	error = null;
	voiceClock() {
		return this.latest ? this.latest.t.clock + Math.min(.25, (performance.now() - this.latestAt) / 1e3) : null;
	}
	tap = null;
	recordStream() {
		return !this.ctx || !this.master ? null : (this.tap || (this.tap = this.ctx.createMediaStreamDestination(), this.master.connect(this.tap)), this.tap.stream);
	}
	get running() {
		return !!this.ctx && this.ctx.state === "running";
	}
	async start() {
		this.ctx ? await this.ctx.resume() : await this.build(ge);
	}
	async build(t) {
		fe();
		let n = new AudioContext({
			latencyHint: "interactive",
			sampleRate: t
		}), r = n.resume().catch(() => {}), i;
		try {
			await n.audioWorklet.addModule(ee), i = new AudioWorkletNode(n, "chimera", {
				numberOfInputs: 0,
				numberOfOutputs: 1,
				outputChannelCount: [2],
				processorOptions: { module: e() }
			});
		} catch (e) {
			throw n.close().catch(() => {}), e;
		}
		let a = this.ctx;
		this.node && (this.node.port.onmessage = null), this.ctx = n, this.sampleRate = n.sampleRate, this.node = i, this.tap = null, this.latest = null, this.latestCreature = null, this.lastPlan = null, this.builtAt = this.loadAt = performance.now(), this.slowLoad = 0, a && a.close().catch(() => {});
		let o = n.createGain();
		o.gain.value = .8, this.master = o;
		let s = n.createAnalyser();
		s.fftSize = pe, s.smoothingTimeConstant = me, this.analyser = s;
		let c = n.createAnalyser();
		c.fftSize = he, c.smoothingTimeConstant = 0, this.analyserFast = c;
		let l = n.createAnalyser();
		l.fftSize = 16384, this.analyserScope = l;
		let u = n.createBiquadFilter();
		u.type = "lowshelf", u.frequency.value = 120, u.gain.value = 9;
		let d = n.createBiquadFilter();
		d.type = "peaking", d.frequency.value = 3500, d.Q.value = .8, d.gain.value = 3;
		let f = n.createDynamicsCompressor();
		f.threshold.value = -28, f.knee.value = 8, f.ratio.value = 5, f.attack.value = .002, f.release.value = .12;
		let p = n.createGain();
		p.gain.value = 2.2, u.connect(d).connect(f).connect(p).connect(o), this.micIn = u, i.connect(this.micOn ? u : o), o.connect(n.destination), o.connect(s), o.connect(c), o.connect(l), i.port.onmessage = (e) => this.receive(e.data);
		let m = () => void n.resume().catch(() => {});
		for (let e of ["pointerdown", "keydown"]) window.addEventListener(e, m, {
			once: !0,
			capture: !0
		});
		await Promise.race([r.then(() => n.resume()), new Promise((e) => setTimeout(e, Se))]);
	}
	watchLoad(e) {
		this.load = e;
		let t = performance.now(), n = Math.min(.1, (t - this.loadAt) / 1e3);
		this.loadAt = t, t - this.builtAt < Ce || this.rebuilding || (this.slowLoad += (Math.min(xe, e) - this.slowLoad) * n / be, this.slowLoad > ve && this.sampleRate > _e && !this.triedLighter ? this.rebuildLighter() : this.slowLoad > ve ? this.setOverloaded(!0) : this.slowLoad < ye && this.setOverloaded(!1));
	}
	setOverloaded(e) {
		if (e !== this.overloaded) {
			this.overloaded = e;
			for (let e of this.statusListeners) e();
		}
	}
	async rebuildLighter() {
		this.rebuilding = this.triedLighter = !0;
		let e = this.load;
		try {
			await this.build(_e);
		} catch (e) {
			console.error("audio: couldn't rebuild at the lighter rate:", e);
			return;
		} finally {
			this.rebuilding = !1;
		}
		console.warn(`audio: this device can't keep up at ${ge} Hz (engine load ${Math.round(e * 100)} %): running at ${this.sampleRate} Hz`), this.light = !0;
		for (let e of this.statusListeners) e();
		for (let e of this.rebuiltListeners) e();
	}
	onStatus(e) {
		return this.statusListeners.add(e), () => this.statusListeners.delete(e);
	}
	onRebuilt(e) {
		return this.rebuiltListeners.add(e), () => this.rebuiltListeners.delete(e);
	}
	pluginAnalysers() {
		let e = new ue(pe, me), t = new ue(he, 0);
		return this.analyser = e, this.analyserFast = t, { feed: (n) => {
			e.push(n), t.push(n);
		} };
	}
	noteLoad(e) {
		y ? this.load = e : this.watchLoad(e);
	}
	receive(e) {
		if (e.type === "telemetry") {
			this.latest = e, this.latestAt = performance.now(), this.latestCreature = null, this.noteLoad(e.load);
			for (let t of this.listeners) t(e);
		} else if (e.type === "ctelemetry") this.latestCreature = e, this.latest = null, this.noteLoad(e.load);
		else if (e.type === "planned") {
			this.lastPlan = e;
			for (let t of this.plannedListeners) t(e);
		} else if (e.type === "ready") for (let e of this.readyListeners) e();
		else e.type === "error" && (this.error = e.message, console.error("worklet:", e.message));
	}
	onTelemetry(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	onPlanned(e) {
		return this.plannedListeners.add(e), () => this.plannedListeners.delete(e);
	}
	schedule(e, t = !0) {
		let n = ++this.speakId;
		return this.send({
			type: "schedule",
			gestures: e.gestures,
			segments: e.segments,
			end: e.end,
			id: n,
			replace: t
		}), n;
	}
	setCreature(e, t) {
		this.pendingCParams = null, this.send({
			type: "creature",
			id: e,
			params: t
		});
	}
	setCreatureParams(e) {
		this.pendingCParams = {
			...this.pendingCParams ?? {},
			...e
		}, this.scheduleFlush();
	}
	playCall(e, t, n) {
		this.send({
			type: "call",
			id: e,
			pitch: t,
			amp: n
		});
	}
	stopCall() {
		this.send({ type: "stopCall" });
	}
	stopSpeech() {
		this.send({ type: "stopSpeech" });
	}
	level() {
		let e = this.analyserFast;
		if (!e) return 0;
		let t = new Float32Array(e.fftSize);
		e.getFloatTimeDomainData(t);
		let n = 0;
		for (let e of t) n += e * e;
		return Math.sqrt(n / t.length);
	}
	async quiet(e = .003, t = .15, n = 2) {
		let r = performance.now(), i = r;
		for (; performance.now() - r < n * 1e3;) {
			let n = performance.now();
			if (this.level() >= e) i = n;
			else if (n - i >= t * 1e3) return;
			await new Promise((e) => setTimeout(e, 20));
		}
	}
	onReady(e) {
		return this.readyListeners.add(e), () => this.readyListeners.delete(e);
	}
	send(e) {
		y ? le(e) : this.node?.port.postMessage(e);
	}
	pluginNote(e, t, n) {
		x({
			type: "note",
			midi: e,
			on: t,
			velocity: n
		});
	}
	pluginLyrics(e) {
		x({
			type: "lyrics",
			text: e
		});
	}
	pluginCursor(e) {
		x({
			type: "cursor",
			index: e
		});
	}
	pluginMode(e) {
		x({
			type: "mode",
			mode: e
		});
	}
	pluginHold(e) {
		x({
			type: "hold",
			on: e
		});
	}
	pluginSpeech(e) {
		x({
			type: "speech",
			...e
		});
	}
	pluginSpeechCursor(e) {
		x({
			type: "speechCursor",
			index: e
		});
	}
	pluginSpeak() {
		x({ type: "speak" });
	}
	pluginSayIpa(e) {
		x({
			type: "sayIpa",
			ipa: e
		});
	}
	pluginFollowHost(e) {
		x({
			type: "followHost",
			on: e
		});
	}
	setMic(e) {
		if (y) return x({
			type: "mic",
			on: e
		});
		e !== this.micOn && (this.micOn = e, this.node && this.master && this.micIn && (this.node.disconnect(), this.node.connect(e ? this.micIn : this.master)));
	}
	setBeat(e) {
		this.send({
			type: "beat",
			...e
		});
	}
	release(e) {
		this.send({
			type: "release",
			tag: e
		});
	}
	setSungVibrato(e) {
		this.send({
			type: "sungVibrato",
			cents: e
		});
	}
	scheduleGestures(e, t = .006) {
		this.send({
			type: "schedule",
			gestures: e,
			segments: [],
			end: 0,
			id: ++this.speakId,
			replace: !1,
			lead: t
		});
	}
	beatHit(e, t, n) {
		this.send({
			type: "beatHit",
			id: e,
			note: t,
			accent: n
		});
	}
	setVolume(e) {
		y ? ce("gain", ie(e)) : this.master && this.ctx && this.master.gain.setTargetAtTime(e, this.ctx.currentTime, .02);
	}
	setBody(e) {
		this.send({
			type: "body",
			body: e
		});
	}
	gate(e) {
		this.send({
			type: "gate",
			level: e
		});
	}
	setArtic(e, t) {
		if (y) return this.send({
			type: "artic",
			values: e,
			tipFree: t
		});
		this.pendingArtic = {
			...this.pendingArtic ?? {},
			...e
		}, t !== void 0 && (this.pendingTipFree = t), this.scheduleFlush();
	}
	setSource(e) {
		if (y) return this.send({
			type: "source",
			values: e
		});
		this.pendingSource = {
			...this.pendingSource ?? {},
			...e
		}, this.scheduleFlush();
	}
	scheduleFlush() {
		if (this.flushScheduled) return;
		this.flushScheduled = !0;
		let e = () => {
			this.flushScheduled = !1, (this.pendingArtic || this.pendingTipFree !== void 0) && (this.send({
				type: "artic",
				values: this.pendingArtic ?? {},
				tipFree: this.pendingTipFree
			}), this.pendingArtic = null, this.pendingTipFree = void 0), this.pendingSource &&= (this.send({
				type: "source",
				values: this.pendingSource
			}), null), this.pendingCParams &&= (this.send({
				type: "cparams",
				values: this.pendingCParams
			}), null);
		};
		typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : setTimeout(e, 16);
	}
}(), we = {
	songbird: {
		view: {
			x0: -4,
			x1: 14,
			y0: -6,
			y1: 8
		},
		silhouette: [
			[-3.2, -1.2],
			[-1.6, -3.4],
			[1.6, -4.6],
			[5.2, -4.4],
			[7.8, -2.6],
			[9, -.4],
			[9.6, 1.8],
			[10.4, 2.4],
			[12.8, 2.6],
			[10.6, 3],
			[9.8, 3.6],
			[9.2, 4.6],
			[7.6, 5.2],
			[6, 4.6],
			[4.2, 2.8],
			[2, 2],
			[-.2, 1.6],
			[-3.6, 1.4],
			[-3.4, .2]
		],
		parts: [{
			shade: .2,
			pts: [
				[8.6, 4],
				[8.95, 4.3],
				[9.2, 4],
				[8.95, 3.7]
			]
		}],
		tubes: [
			{
				tube: "bronchusL",
				path: [[3.4, -1.9], [4.4, -1.4]],
				label: "Left bronchus",
				inView: !1
			},
			{
				tube: "bronchusR",
				path: [[3.4, -.9], [4.4, -1.2]],
				label: "Right bronchus",
				inView: !1
			},
			{
				tube: "trachea",
				path: [
					[4.4, -1.3],
					[5.6, -.4],
					[6.8, .8],
					[7.8, 1.9],
					[8.6, 2.5]
				],
				label: "Trachea"
			},
			{
				tube: "beak",
				path: [
					[9.4, 2.75],
					[10.6, 2.75],
					[12.4, 2.7]
				],
				label: "Beak"
			}
		],
		tubeScale: 1.6,
		sources: [{
			key: "left",
			at: [4.2, -1.6],
			label: "Left voice"
		}, {
			key: "right",
			at: [4.2, -1],
			label: "Right voice"
		}]
	},
	seal: {
		view: {
			x0: -60,
			x1: 60,
			y0: -30,
			y1: 30
		},
		silhouette: [
			[-58, -2],
			[-50, -8],
			[-30, -14],
			[-5, -16],
			[20, -14],
			[38, -10],
			[48, -6],
			[55, -3],
			[58, 1],
			[56, 5],
			[50, 8],
			[42, 10],
			[30, 11],
			[10, 13],
			[-15, 13],
			[-35, 10],
			[-50, 6],
			[-56, 3],
			[-62, 8],
			[-64, 4],
			[-60, 0],
			[-64, -4],
			[-62, -8]
		],
		parts: [{
			shade: .15,
			pts: [
				[47, 4],
				[48.5, 5],
				[50, 4],
				[48.5, 3]
			]
		}],
		tubes: [
			{
				tube: "trachea",
				path: [
					[8, -4],
					[20, -3],
					[30, -2]
				],
				label: "Trachea"
			},
			{
				tube: "pharynx",
				path: [
					[30, -2],
					[38, 0],
					[44, 1.5]
				],
				label: "Pharynx"
			},
			{
				tube: "oral",
				path: [
					[44, 1.5],
					[50, .5],
					[57, -.5]
				],
				label: "Mouth"
			}
		],
		tubeScale: 1.3,
		sources: [{
			key: "glottis",
			at: [30, -2],
			label: "Larynx"
		}]
	},
	alligator: {
		view: {
			x0: -120,
			x1: 120,
			y0: -40,
			y1: 40
		},
		silhouette: [
			[-118, 2],
			[-90, -4],
			[-60, -8],
			[-30, -14],
			[0, -16],
			[30, -14],
			[50, -10],
			[70, -8],
			[95, -5],
			[114, -3],
			[118, 0],
			[115, 3],
			[98, 5],
			[75, 7],
			[52, 9],
			[40, 12],
			[20, 14],
			[-10, 14],
			[-40, 11],
			[-70, 7],
			[-100, 4]
		],
		parts: [{
			shade: .15,
			pts: [
				[54, 9],
				[56, 11],
				[58, 9],
				[56, 8]
			]
		}],
		tubes: [
			{
				tube: "trachea",
				path: [
					[0, -6],
					[18, -5],
					[36, -4]
				],
				label: "Trachea"
			},
			{
				tube: "pharynx",
				path: [
					[36, -4],
					[46, -2],
					[54, 0]
				],
				label: "Pharynx"
			},
			{
				tube: "oral",
				path: [
					[54, 0],
					[80, -1],
					[112, -1]
				],
				label: "Mouth"
			},
			{
				tube: "nasal",
				path: [
					[54, 2],
					[80, 4],
					[113, 2]
				],
				label: "Nostrils"
			}
		],
		tubeScale: 1.05,
		sources: [{
			key: "glottis",
			at: [36, -4],
			label: "Larynx"
		}]
	},
	elephant: {
		view: {
			x0: -170,
			x1: 170,
			y0: -170,
			y1: 130
		},
		silhouette: [
			[-160, 20],
			[-150, 70],
			[-110, 105],
			[-40, 118],
			[30, 115],
			[70, 100],
			[95, 112],
			[120, 108],
			[140, 85],
			[148, 55],
			[146, 25],
			[140, 5],
			[132, -20],
			[128, -60],
			[122, -110],
			[118, -150],
			[108, -152],
			[112, -100],
			[110, -50],
			[104, -20],
			[96, -5],
			[80, 0],
			[70, -10],
			[66, -90],
			[40, -95],
			[44, -30],
			[-90, -30],
			[-95, -95],
			[-125, -95],
			[-122, -10],
			[-150, -5]
		],
		parts: [{
			shade: .15,
			pts: [
				[118, 62],
				[122, 66],
				[126, 62],
				[122, 58]
			]
		}, {
			shade: .62,
			pts: [
				[70, 100],
				[40, 60],
				[55, 25],
				[85, 40],
				[95, 80]
			]
		}],
		tubes: [
			{
				tube: "trachea",
				path: [
					[40, 20],
					[70, 30],
					[95, 38]
				],
				label: "Trachea"
			},
			{
				tube: "pharynx",
				path: [
					[95, 38],
					[112, 50],
					[124, 58]
				],
				label: "Pharynx"
			},
			{
				tube: "oral",
				path: [
					[124, 58],
					[130, 42],
					[134, 30]
				],
				label: "Mouth"
			},
			{
				tube: "trunk",
				path: [
					[136, 70],
					[142, 40],
					[136, 0],
					[128, -50],
					[120, -100],
					[113, -148]
				],
				label: "Trunk"
			}
		],
		tubeScale: 3,
		sources: [{
			key: "glottis",
			at: [95, 38],
			label: "Vocal folds"
		}, {
			key: "lips",
			at: [136, 70],
			label: "Trunk valve"
		}]
	}
}, C = t("catalog"), w = C.neutral;
C.bodies.male, C.bodies.female, C.bodies.child, C.articKeys, C.articSpecs;
var Te = C.defaultSource, Ee = C.exhaleLabel, De = C.bassNote;
C.beatSounds;
var Oe = C.beatPresets;
C.vowelTargets;
var ke = C.demoSongs;
C.vowels;
var Ae = C.creatures.map((e) => ({
	...e,
	visual: we[e.id]
})), je = (e) => Ae.find((t) => t.id === e), Me = class {
	loading = null;
	isLoaded = !1;
	get loaded() {
		return this.isLoaded;
	}
	load(e = "/karaoke/lab-layer/data/cmudict.txt.gz") {
		return this.isLoaded ? Promise.resolve() : (this.loading ||= Ne(e).then((e) => this.setDictionaryText(e), (e) => {
			throw this.loading = null, e;
		}), this.loading);
	}
	setDictionaryText(e) {
		t("g2pLoad", { text: e }), this.isLoaded = !0;
	}
	toPhrases(e) {
		return t("g2pPhrases", { text: e });
	}
	word(e, n = !0) {
		return t("g2pWord", {
			word: e,
			reduce: n
		});
	}
};
async function Ne(e) {
	let t = await fetch(e);
	if (!t.ok) throw Error(`${e}: ${t.status}`);
	let n = new Uint8Array(await t.arrayBuffer());
	if (n[0] === 31 && n[1] === 139) {
		let e = new Blob([n]).stream().pipeThrough(new DecompressionStream("gzip"));
		return new Response(e).text();
	}
	return new TextDecoder().decode(n);
}
var Pe = (e) => /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u.test(e), Fe = class {
	loading = null;
	isLoaded = !1;
	get loaded() {
		return this.isLoaded;
	}
	load(e = "/karaoke/lab-layer/data/mandarin.txt.gz") {
		return this.isLoaded ? Promise.resolve() : (this.loading ||= Ne(e).then((e) => {
			t("zhLoad", { text: e }), this.isLoaded = !0;
		}, (e) => {
			throw this.loading = null, e;
		}), this.loading);
	}
};
function T(e, n = "en") {
	return t("lyricsToSyllables", {
		text: e,
		lang: n
	});
}
function Ie(e, n) {
	return t("planSong", {
		notes: e,
		options: n
	});
}
function Le(e, n, r) {
	return t("planNoteOn", {
		syl: e,
		midi: n,
		options: r
	});
}
function Re(e, n) {
	return t("planMelisma", {
		midi: e,
		options: n
	});
}
function ze(e, n, r) {
	return t("planNoteOff", {
		syl: e,
		midi: n,
		body: r
	});
}
function Be(e) {
	return t("parseBeat", { text: e });
}
function Ve(e) {
	return t("beatReady", { body: e });
}
function He(e, n, r) {
	return t("restTip", {
		jaw: e,
		tbX: n,
		tbY: r
	});
}
// src/ui/body.ts
var E = {
	male: {
		female: 0,
		child: 0
	},
	female: {
		female: 1,
		child: 0
	},
	child: {
		female: 0,
		child: 1
	}
}, Ue = (e) => Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : 0;
function We(e) {
	let t = Ue(e.female), n = Ue(e.child);
	return [
		["male", (1 - n) * (1 - t)],
		["female", (1 - n) * t],
		["child", n]
	];
}
function Ge(e) {
	return We(e).find(([, e]) => e === 1)?.[0] ?? null;
}
function Ke(e) {
	return We(e).reduce((e, t) => t[1] > e[1] ? t : e)[0];
}
function qe(e, t) {
	return !!e && !!t && e.female === t.female && e.child === t.child;
}
function Je(e, t) {
	let n = Ge(e);
	return n ? t[n] : Math.exp(We(e).reduce((e, [n, r]) => e + r * Math.log(t[n]), 0));
}
var Ye = (e) => Je(e, {
	male: 110,
	female: 205,
	child: 260
}), Xe = new Me(), Ze = new Fe();
v((e) => ({
	text: "Hello. Can you hear me?",
	ipa: !1,
	rate: 1,
	lines: [],
	cursor: 0,
	edit: (t) => {
		e(t), y && S.pluginSpeech(t);
	},
	setCursor: (t) => {
		e({ cursor: t }), S.pluginSpeechCursor(t);
	}
}));
var D = null, Qe = /* @__PURE__ */ new Set();
S.onPlanned((e) => {
	if (D && e.id === D.id) {
		D = {
			...D,
			offset: e.t0
		};
		for (let e of Qe) e(D);
	}
});
function $e() {
	S.stopSpeech(), D && D.id;
}
// src/song/tunes.ts
var et = /* @__PURE__ */ new Set();
function tt(e, t, n, r) {
	let i = ke.find((e) => e.name === n);
	et.add(n);
	let a = 0, o = r.map((e) => i.notes.slice(a, a += e).map(([e, t]) => [e, t]));
	return {
		id: e,
		name: t,
		bpm: i.bpm,
		octave: i.octave,
		phrases: o
	};
}
var nt = [
	tt("dreamy", "Dreamy", "Made of air", [9, 10]),
	{
		id: "joyful",
		name: "Joyful",
		bpm: 104,
		octave: {
			male: -1,
			female: 0,
			child: 0
		},
		phrases: [
			[
				[64, 1],
				[64, 1],
				[67, 1],
				[69, 1],
				[67, 1.5],
				[64, .5],
				[62, 2]
			],
			[
				[60, 1],
				[62, 1],
				[64, 1],
				[67, 1],
				[64, 1.5],
				[62, .5],
				[60, 2]
			],
			[
				[69, 1],
				[69, 1],
				[72, 1],
				[69, 1],
				[67, 1.5],
				[64, .5],
				[67, 2]
			],
			[
				[65, 1],
				[64, 1],
				[62, 1],
				[64, 1],
				[62, 1],
				[59, 1],
				[60, 2]
			]
		]
	},
	{
		id: "somber",
		name: "Somber",
		bpm: 76,
		octave: {
			male: -1,
			female: 0,
			child: 0
		},
		phrases: [
			[
				[57, 1],
				[60, 1],
				[64, 1.5],
				[62, .5],
				[60, 1],
				[59, 1],
				[57, 2]
			],
			[
				[57, 1],
				[60, 1],
				[64, 1],
				[67, 1],
				[65, 1.5],
				[64, .5],
				[64, 2]
			],
			[
				[65, 1],
				[64, 1],
				[62, 1],
				[60, 1],
				[62, 1.5],
				[60, .5],
				[59, 2]
			],
			[
				[57, 1],
				[59, 1],
				[60, 1],
				[62, 1],
				[64, 1],
				[59, 1],
				[57, 2]
			]
		]
	},
	{
		id: "playful",
		name: "Playful",
		bpm: 120,
		octave: {
			male: -1,
			female: 0,
			child: 0
		},
		phrases: [
			[
				[67, .5],
				[67, .5],
				[64, .5],
				[67, .5],
				[69, 1],
				[67, 1],
				[64, .5],
				[62, .5],
				[60, 1],
				[62, 2]
			],
			[
				[60, .5],
				[60, .5],
				[62, .5],
				[64, .5],
				[67, 1],
				[64, 1],
				[62, .5],
				[60, .5],
				[62, 1],
				[64, 2]
			],
			[
				[67, .5],
				[67, .5],
				[69, .5],
				[71, .5],
				[72, 1],
				[71, 1],
				[69, .5],
				[67, .5],
				[64, 1],
				[67, 2]
			],
			[
				[69, .5],
				[67, .5],
				[64, .5],
				[62, .5],
				[60, 1],
				[62, 1],
				[64, .5],
				[62, .5],
				[60, 1],
				[60, 2]
			]
		]
	},
	{
		id: "gentle",
		name: "Gentle",
		bpm: 96,
		octave: {
			male: -1,
			female: 0,
			child: 0
		},
		phrases: [
			[
				[65, 2],
				[69, 1],
				[72, 2],
				[69, 1],
				[67, 2],
				[65, 1],
				[67, 3]
			],
			[
				[65, 2],
				[69, 1],
				[72, 2],
				[74, 1],
				[72, 2],
				[69, 1],
				[67, 3]
			],
			[
				[70, 2],
				[69, 1],
				[67, 2],
				[65, 1],
				[64, 2],
				[65, 1],
				[67, 3]
			],
			[
				[65, 2],
				[69, 1],
				[67, 2],
				[64, 1],
				[62, 2],
				[64, 1],
				[65, 3]
			]
		]
	},
	tt("twinkle", "Twinkle, twinkle", "Twinkle, twinkle", [7, 7])
], rt = ke.filter((e) => !et.has(e.name)).map((e) => ({
	id: `song:${e.name}`,
	name: e.name,
	bpm: e.bpm,
	octave: e.octave,
	phrases: [e.notes.map(([e, t]) => [e, t])],
	lyrics: e.lyrics
})), it = [...nt, ...rt], O = { notes: [] }, at = "Hello there, I am a voice made of air.", ot = {
	en: at,
	tr: "Merhaba, ben havadan yapılmış bir sesim.",
	fi: "Hei, olen ilmasta tehty ääni."
}, st = {
	text: "ah",
	onset: [],
	nucleus: {
		ipa: "ɑ",
		stress: 1
	},
	coda: [],
	wordEnd: !0,
	phraseEnd: !1
}, ct = "chimera-sing";
function lt() {
	let e = {
		lyrics: at,
		lang: "en",
		tune: it[0].id,
		tempo: 1,
		key: 0
	};
	if (y) return e;
	try {
		let t = JSON.parse(localStorage.getItem(ct) ?? "null");
		return t ? {
			lyrics: typeof t.lyrics == "string" ? t.lyrics : e.lyrics,
			lang: t.lang === "tr" || t.lang === "fi" ? t.lang : e.lang,
			tune: it.some((e) => e.id === t.tune) ? t.tune : e.tune,
			tempo: typeof t.tempo == "number" && t.tempo >= .5 && t.tempo <= 1.5 ? t.tempo : e.tempo,
			key: typeof t.key == "number" && Math.abs(t.key) <= 12 ? Math.round(t.key) : e.key
		} : e;
	} catch {
		return e;
	}
}
var k = lt(), ut = (() => {
	try {
		return JSON.parse(localStorage.getItem("vis-own-words") ?? "null");
	} catch {
		return null;
	}
})(), dt = (e) => {
	ut = e, e ? localStorage.setItem("vis-own-words", JSON.stringify(e)) : localStorage.removeItem("vis-own-words");
}, A = v((e, t) => ({
	lyrics: k.lyrics,
	lang: k.lang,
	syllables: T(k.lyrics, k.lang),
	cursor: 0,
	vibrato: 14,
	tune: k.tune,
	tempo: k.tempo,
	key: k.key,
	playing: null,
	at: -1,
	setLyrics: (n) => {
		y ? (e({ lyrics: n }), S.pluginLyrics(n)) : (Ft(), e({
			lyrics: n,
			syllables: T(n, t().lang),
			cursor: 0
		}), Pe(n) && !Ze.loaded && ft());
	},
	setLang: (n) => {
		let r = t();
		if (n === r.lang) return;
		Ft();
		let i = r.lyrics === ot[r.lang] ? ot[n] : r.lyrics;
		e({
			lang: n,
			lyrics: i,
			syllables: T(i, n),
			cursor: 0
		});
	},
	setCursor: (n) => {
		let r = Math.max(0, Math.min(n, Math.max(0, t().syllables.length - 1)));
		y ? S.pluginCursor(r) : e({ cursor: r });
	},
	setVibrato: (t) => {
		e({ vibrato: t }), y ? ce("vibrato", t) : S.setSungVibrato(t);
	},
	setTune: (n) => {
		let r = it.find((e) => e.id === n)?.lyrics, { lyrics: i, lang: a } = t(), o = it.some((e) => e.lyrics === i);
		if (r !== void 0) o || dt({
			lyrics: i,
			lang: a
		}), (i !== r || a !== "en") && (e({ lang: "en" }), t().setLyrics(r));
		else if (o) {
			let n = ut ?? {
				lyrics: "Hello there, I am a voice made of air.",
				lang: "en"
			};
			e({ lang: n.lang }), t().setLyrics(n.lyrics), dt(null);
		}
		e({ tune: n });
	},
	setTempo: (t) => e({ tempo: t }),
	setKey: (t) => e({ key: t })
}));
A.subscribe((e, t) => {
	if (!y && (e.lyrics !== t.lyrics || e.lang !== t.lang || e.tune !== t.tune || e.tempo !== t.tempo || e.key !== t.key)) try {
		localStorage.setItem(ct, JSON.stringify({
			lyrics: e.lyrics,
			lang: e.lang,
			tune: e.tune,
			tempo: e.tempo,
			key: e.key
		}));
	} catch {}
});
function ft() {
	if (y) return;
	let e = [];
	Xe.loaded || e.push(Xe.load()), !Ze.loaded && Pe(A.getState().lyrics) && e.push(Ze.load()), e.length && Promise.allSettled(e).then(() => {
		let e = A.getState(), t = T(e.lyrics, e.lang);
		A.setState({
			syllables: t,
			cursor: Math.min(e.cursor, Math.max(0, t.length - 1))
		});
	});
}
var j = null, pt = (e) => e.text + (e.wordEnd ? "" : "-");
function mt() {
	let e = F;
	if (e) {
		if (e.offset === null) return null;
		let t = P() - e.offset, n = e.times.findIndex(([e, n]) => t >= e && t < n);
		return n < 0 ? null : {
			key: `${e.id}:${e.parent[n]}`,
			text: e.shown[n]
		};
	}
	return j ? {
		key: j,
		text: pt(j.syl)
	} : Et?.() ?? null;
}
var M = [], ht = 2, N = [], gt = !1, _t = (e) => .62 + .4 * Math.min(1, Math.max(0, e / 96)) + .12 * Math.max(0, (e - 96) / 31), P = () => S.voiceClock() ?? 0;
function vt(e, t, n, r = !1, i = null) {
	let a = {
		midi: e,
		t0: t,
		t1: i,
		text: n,
		demo: r
	};
	O.notes.push(a);
	let o = t - 60;
	return (O.notes.length > 400 || O.notes[0] && (O.notes[0].t1 ?? t) < o) && (O.notes = O.notes.filter((e) => (e.t1 ?? t) >= o).slice(-400)), a;
}
function yt(e, t) {
	for (let n = t; n >= 0; n--) if (!e[n].melisma) return e[n];
	return st;
}
function bt(e, t, n, r, i) {
	let a = P(), o = ht;
	if (ht += 2, gt) for (let e of N) S.release(e + 1);
	gt = !1;
	let s = j;
	s && (S.release(s.tag), S.release(s.tag + 1), s.note.t1 = a);
	let c = Le(e, t, {
		body: r,
		vibrato: A.getState().vibrato,
		tag: o,
		legatoFrom: s ? {
			syl: s.syl,
			midi: s.midi
		} : void 0
	}), l = _t(n);
	for (let e of c) e.targets.breath !== void 0 && (e.targets = {
		...e.targets,
		breath: e.targets.breath * l
	});
	S.scheduleGestures(c), j = {
		midi: t,
		syl: e,
		tag: o,
		note: vt(t, a, i)
	};
}
function xt(e, t) {
	let n = j, r = P();
	S.release(n.tag + 1), S.scheduleGestures(Re(e, {
		vibrato: A.getState().vibrato,
		tag: n.tag
	})), n.note.t1 = r, n.midi = e, n.note = vt(e, r, t);
}
var St = null;
function Ct(e) {
	St = e;
}
var wt = null;
function Tt(e) {
	wt = e;
}
var Et = null;
function Dt(e) {
	Et = e;
}
function Ot(e) {
	let t = P();
	for (let n of e) vt(n.midi, t + n.from, n.text, !0, t + n.to - .02);
}
function kt() {
	let e = P();
	O.notes = O.notes.filter((t) => !(t.demo && t.t0 > e));
	for (let t of O.notes) t.demo && t.t1 !== null && t.t1 > e && (t.t1 = e);
}
function At() {
	let e = j;
	e && (S.release(e.tag), S.release(e.tag + 1), e.note.t1 = P(), j = null);
}
function jt(e, t, n) {
	Ft();
	let r = St?.(t) ?? !1;
	if (r && j) {
		M = M.filter((t) => t !== e).concat(e), xt(e, "~");
		return;
	}
	M = M.filter((t) => t !== e).concat(e);
	let i = A.getState(), a = i.syllables.length ? i.syllables : [st], o = i.cursor % a.length, s = a[o];
	s.melisma && j ? xt(e, s.text) : bt(s.melisma ? {
		...yt(a, o),
		onset: []
	} : r ? {
		...s,
		onset: []
	} : s, e, t, n, s.text), A.setState({ cursor: (o + 1) % a.length });
}
function Mt(e, t) {
	M = M.filter((t) => t !== e);
	let n = j;
	if (!n || n.midi !== e) return;
	if (M.length) {
		xt(M[M.length - 1], "~");
		return;
	}
	let r = wt?.() ?? 0;
	if (r > 0) {
		setTimeout(() => {
			j === n && !M.length && Mt(e, t);
		}, r);
		return;
	}
	S.release(n.tag), S.release(n.tag + 1), n.note.t1 = P(), j = null;
	let i = A.getState();
	if (i.syllables[i.cursor]?.melisma) return;
	let a = ze(n.syl, e, t);
	if (!a.length) return;
	let o = ht;
	ht += 2, S.scheduleGestures(a.map((e) => ({
		...e,
		tag: e.label === Ee ? o + 1 : o
	}))), N.push(o), N.length > 8 && N.shift(), gt = !0;
}
var F = null, Nt = 0;
function Pt() {
	F = null, A.setState({
		playing: null,
		at: -1
	});
}
S.onPlanned((e) => {
	let t = F;
	t && e.id === t.id && (t.offset = e.t0, t.times.forEach(([n, r], i) => vt(t.midi[i], e.t0 + n, t.text[i], !0, e.t0 + r - .02)));
});
function Ft() {
	Nt++;
	let e = F;
	if (!e) return;
	S.stopSpeech();
	let t = P();
	O.notes = O.notes.filter((e) => !(e.demo && e.t0 > t));
	for (let e of O.notes) e.demo && e.t1 !== null && e.t1 > t && (e.t1 = t);
	Pt(), e.hooks.onStop?.();
}
function It() {
	let e = F;
	if (!e || e.offset === null) return;
	let t = P() - e.offset;
	if (t > e.end + .4) {
		Pt(), e.hooks.onEnd?.();
		return;
	}
	let n = -1;
	for (; n + 1 < e.times.length && e.times[n + 1][0] <= t;) n++;
	let r = n < 0 ? -1 : e.from[n];
	r !== A.getState().at && A.setState({ at: r });
}
function Lt() {
	Ft(), j &&= (S.release(j.tag), S.release(j.tag + 1), j.note.t1 = P(), null);
	for (let e of N) S.release(e), S.release(e + 1);
	N.length = 0, gt = !1, M = [];
}
// src/ui/song.ts
var Rt = "vis-song", zt = (() => {
	try {
		return JSON.parse(localStorage.getItem(Rt) ?? "{}");
	} catch {
		return {};
	}
})(), Bt = () => {
	let e = I.getState();
	localStorage.setItem(Rt, JSON.stringify({
		id: e.id,
		volume: e.volume
	}));
}, I = v(() => ({
	songs: [],
	id: null,
	loading: !1,
	playing: !1,
	error: "",
	low: 48,
	high: 72,
	volume: zt.volume ?? .8
})), L = {
	notes: [],
	audio: new Audio(),
	lead: 0
};
L.audio.preload = "auto", L.audio.volume = I.getState().volume, L.audio.onplay = () => I.setState({ playing: !0 }), L.audio.onpause = () => I.setState({ playing: !1 }), L.audio.onended = () => I.setState({ playing: !1 });
var R = () => L.audio.currentTime;
function Vt(e) {
	let t = [];
	for (let n of e) {
		let e = t[t.length - 1];
		e && e.pitch === n.pitch && Math.abs(e.start + e.len - n.start) < 1e-6 ? e.len += n.len : t.push({ ...n });
	}
	return t;
}
async function Ht(e) {
	z(), I.setState({
		id: e,
		loading: !0,
		error: ""
	}), Bt();
	try {
		let [t, n] = await Promise.all([fetch(`/karaoke/song/${encodeURIComponent(e)}`).then((e) => e.json()), fetch("/karaoke/api/singer").then((e) => e.json()).catch(() => null)]);
		try {
			await Xe.load();
		} catch {}
		if (I.getState().id !== e) return;
		let r = n?.trackStart?.[e] ?? t.trackStart, i = 60 / t.bpm, a = [], o = [], s = [], c = T("ah", "en")[0], l = 0, u = (e) => e.map((e) => e.text.replace(/[-~]+$/, "")).join(""), sv = isSwedish(t.lines), lang = sv ? "fi" : "en", said = (e) => sv ? asSung(u(e)) : u(e), d = (e) => {
			let t = T(e.map(said).join(" "), lang).filter((e) => !e.melisma), n = [[]];
			for (let e of t) n[n.length - 1].push(e), e.wordEnd && n.push([]);
			n[n.length - 1].length || n.pop();
			let r = n.length === e.length ? n : e.map((e) => T(said(e), lang).filter((e) => !e.melisma));
			return r.map((e, t) => e.map((n, i) => ({
				...n,
				wordEnd: i === e.length - 1,
				phraseEnd: t === r.length - 1 && i === e.length - 1
			})));
		}, f = (e, t) => {
			l += 1, s.push(u(e));
			let n = t;
			n.length || (n = [c]);
			let d = e.length, f = n.length, p = (e) => d >= f ? Math.floor(e * f / d) : d === 1 ? 0 : Math.round(e * (f - 1) / (d - 1));
			e.forEach((e, t) => {
				let s = p(t), c = t > 0 && p(t - 1) === s;
				Vt(e.notes).forEach((t, u) => {
					let d = n[s];
					a.push(u === 0 && !c ? sv ? { ...d, text: e.text.replace(/[-~]+$/, "") } : { ...d } : {
						...d,
						text: "~",
						melisma: !0
					}), o.push({
						start: r + t.start * i,
						end: r + (t.start + t.len) * i,
						pitch: t.pitch,
						text: u === 0 ? e.text.replace(/[-~]+$/, "") : "~",
						index: a.length - 1,
						word: l
					});
				});
			});
		};
		for (let e of t.lines) {
			let t = [], n = [];
			for (let r of e.syllables) n.push(r), r.joined || (t.push(n), n = []);
			n.length && t.push(n);
			let r = d(t);
			t.forEach((e, t) => f(e, r[t])), s.push("\n");
		}
		L.notes = o.sort((e, t) => e.start - t.start), L.audio.src = `/karaoke/track/${encodeURIComponent(e)}/music`, L.audio.load(), Z.getState().setMode("sing"), Jt = a.length, a.push({
			...c,
			text: "ah"
		}), V = a, A.setState({
			lyrics: s.join(" ").replace(/ \n /g, "\n").trim(),
			syllables: a,
			cursor: 0
		}), I.setState({
			loading: !1,
			low: t.low,
			high: t.high
		});
	} catch {
		I.setState({
			loading: !1,
			error: "Could not load the song"
		});
	}
}
function Ut() {
	I.getState().id && L.audio.play().catch(() => I.setState({ error: "The browser held the sound back: press Play again" }));
}
function z() {
	L.audio.pause();
}
var Wt = () => L.audio.paused ? Ut() : z();
function Gt() {
	L.audio.currentTime = 0;
}
function Kt(e) {
	L.audio.volume = e, I.setState({ volume: e }), Bt();
}
function B(e) {
	let t = L.notes, n = 0, r = t.length - 1, i = -1;
	for (; n <= r;) {
		let a = n + r >> 1;
		t[a].start <= e ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function qt(e) {
	let t = L.notes;
	if (!t.length) return -1;
	let n = B(e + .15);
	return n >= 0 && e < t[n].end + .1 ? n : -1;
}
var Jt = -1, V = null;
A.subscribe((e) => {
	V && I.getState().id && e.syllables !== V && A.setState({ syllables: V });
}), I.subscribe((e) => document.documentElement.classList.toggle("lab-song", !!e.id && !e.loading && !e.error));
var H = -1;
Ct(() => {
	if (!L.notes.length || !I.getState().id) return !1;
	clearTimeout(an), en();
	let e = qt(R());
	if (e < 0) return Jt < 0 || (H = B(R()), A.setState({ cursor: Jt })), !1;
	let t = e === H && R() < L.notes[e].end;
	return H = e, A.setState({ cursor: L.notes[e].index }), t;
});
// Added in this repo: Chimera can sing a song alone, with nobody at a keyboard. The same runs of syllables are
// used as when one key is held down through a phrase, but every note takes its pitch from the song instead of
// from the key, and a run ends where the song rests, so that Chimera is quiet there too.
var ALONE = !1, REST = .06;
function aloneShift() {
	let e = I.getState();
	return In(Ln[Ke(Z.getState().body)], e.low, e.high);
}
function singAlone(e) {
	en(), ALONE = e, H = e ? B($n()) : -1;
}
function aloneKeys() {
	let e = $n(), t = B(e);
	return ALONE && t >= 0 && e < L.notes[t].end - .02 ? [L.notes[t].pitch + aloneShift()] : [];
}
var Yt = .35, Xt = .12, Zt = 3, Qt = 32, U = null, $t;
function en() {
	clearTimeout($t), U && (U = null, S.stopSpeech(), kt(), At());
}
function tn(e, t) {
	let n = V ?? [], r = n[L.notes[e].index];
	if (!t || !r.melisma) return r;
	for (let t = L.notes[e].index - 1; t >= 0; t--) if (!n[t].melisma) return {
		...n[t],
		onset: []
	};
	return {
		...r,
		melisma: !1
	};
}
function nn(e, t, n) {
	let r = L.notes, i = [e], g = ALONE ? REST : Zt, d = ALONE ? aloneShift() : 0, h = (e) => ALONE ? r[e].pitch + d : t;
	for (; i.length < Qt && i[i.length - 1] + 1 < r.length && r[i[i.length - 1] + 1].start - r[i[i.length - 1]].end <= g;) i.push(i[i.length - 1] + 1);
	let a = i[i.length - 1], o = r[a + 1], s = i.map((e, t) => t + 1 < i.length ? r[i[t + 1]].start : o && o.start - r[e].end <= g ? o.start : r[e].end), c = i.map((e, n) => ({
		midi: h(e),
		beats: Math.max(.05, s[n] - r[e].start),
		syl: tn(e, n === 0)
	})), l = Math.max(.02, r[e].start - n), u = Ie(c, {
		body: Z.getState().body,
		bpm: 60,
		t0: l,
		vibrato: A.getState().vibrato
	});
	S.schedule({
		gestures: u.gestures,
		segments: u.segments,
		end: u.end
	}, !1), U = {
		from: e,
		to: a,
		end: s[s.length - 1]
	}, Ot(i.map((e, i) => ({
		midi: h(e),
		from: r[e].start - n,
		to: s[i] - n,
		text: c[i].syl.text
	}))), clearTimeout($t), $t = setTimeout(At, Math.max(0, l - Xt) * 1e3);
}
function rn() {
	if (H < 0 || L.audio.paused) return 0;
	let e = L.notes[H].end - R();
	return e > .03 ? e : 0;
}
var an;
Dt(() => {
	if (!V || !U && !ALONE) return null;
	let e = ALONE ? $n() : R(), t = ALONE ? B(e) : Math.min(U.to, B(e));
	if (ALONE ? t < 0 || e >= L.notes[t].end : t < U.from || e >= U.end) return null;
	let n = L.notes[t].index;
	for (; n > 0 && V[n].melisma;) n--;
	return {
		key: `run:${n}`,
		text: V[n].text
	};
}), setTimeout(() => Z.subscribe((e, t) => {
	!e.heldNotes.length && t.heldNotes.length && (clearTimeout(an), U && (an = setTimeout(() => {
		Z.getState().heldNotes.length || en();
	}, rn() * 1e3)));
}), 0), Tt(() => I.getState().id ? Math.round(rn() * 1e3) : 0), (function e() {
	if (requestAnimationFrame(e), !L.notes.length) return;
	if (L.audio.paused) {
		en();
		return;
	}
	let t = ALONE ? [0] : Z.getState().heldNotes;
	if (!t.length) return;
	let n = ALONE ? $n() : R();
	if (U) {
		H = Math.max(H, Math.min(U.to, B(n)));
		let e = H < 0 ? 0 : L.notes[H].index + 1;
		if (A.getState().cursor !== e && A.setState({ cursor: e }), n < U.end - Yt) return;
		H = Math.max(H, U.to), U = null;
	}
	let r = H + 1;
	r >= L.notes.length || L.notes[r].start - n > Yt || n >= L.notes[r].end || nn(r, t[t.length - 1], n);
})();
// src/ui/vis.ts
var on = () => Z.getState().source, sn = [
	{
		name: "Vibrato",
		min: 0,
		max: 80,
		step: 1,
		get: () => A.getState().vibrato,
		set: (e) => A.getState().setVibrato(Math.round(e))
	},
	{
		name: "Rate",
		min: 3.5,
		max: 7.5,
		get: () => on().vibratoRate,
		set: (e) => Z.getState().setSource({ vibratoRate: e })
	},
	{
		name: "Breathy",
		min: 0,
		max: 1,
		get: () => on().breathiness,
		set: (e) => Z.getState().setSource({ breathiness: e })
	},
	{
		name: "Ring",
		min: 0,
		max: 1,
		get: () => Z.getState().artic.epilarynx,
		set: (e) => Z.getState().setArtic({ epilarynx: e })
	},
	{
		name: "Tempo",
		min: .5,
		max: 1.5,
		step: .05,
		get: () => A.getState().tempo,
		set: (e) => A.getState().setTempo(Math.round(e * 20) / 20)
	},
	{
		name: "Key",
		min: -12,
		max: 12,
		step: 1,
		get: () => A.getState().key,
		set: (e) => A.getState().setKey(Math.round(e))
	},
	{
		name: "Bright",
		min: 0,
		max: 1,
		get: () => on().brightness,
		set: (e) => Z.getState().setSource({ brightness: e })
	},
	{
		name: "Volume",
		min: 0,
		max: 1,
		get: () => Z.getState().volume,
		set: (e) => Z.getState().setVolume(e)
	}
], W = v(() => ({
	pi: "Pi: looking…",
	here: "",
	turned: null
})), cn = 64, ln = /* @__PURE__ */ new Map(), un;
function dn(e, t) {
	let n = e - 48, r = sn[n];
	if (!r) return;
	let i = t < 64 ? t : t - 128, a = r.max - r.min, o = r.get(), s = ln.get(n), c = s && Math.abs(s.v - o) < 1e-9 ? s.pos : (o - r.min) / a;
	c = Math.min(1, Math.max(0, c + i * Math.max(1 / cn, r.step ? r.step / a / 2 : 0))), r.set(r.min + c * a), ln.set(n, {
		pos: c,
		v: r.get()
	}), W.setState({ turned: n }), clearTimeout(un), un = setTimeout(() => W.setState({ turned: null }), 600);
}
function fn(e) {
	e === 0 ? document.querySelector(".right-sing .act-primary")?.click() : e === 1 ? A.getState().setCursor(0) : e >= 5 && e <= 7 ? Z.getState().setBody(E[[
		"male",
		"female",
		"child"
	][e - 5]]) : e === 91 ? Wt() : e === 81 && Gt();
}
var pn = (e) => /control|port 2|midiin2/i.test(e);
function mn(e) {
	let t = e[0] & 240;
	t === 144 && e[2] > 0 && (e[1] < 40 || e[1] === 81 || e[1] === 91) ? fn(e[1]) : t === 176 && dn(e[1], e[2]);
}
var hn = /* @__PURE__ */ new Set();
function gn(e) {
	if (e.type === "status") {
		W.setState({ pi: e.device ? `${e.device} on the Pi` : "Nothing plugged into the Pi" });
		return;
	}
	if (e.port && e.port === "control") {
		e.type === "on" ? fn(e.note) : e.type === "cc" && dn(e.control, e.value);
		return;
	}
	if (ALONE && e.type === "on") return;
	let t = Z.getState();
	e.type === "on" && !hn.has(e.note) ? (hn.add(e.note), t.noteOn(e.note, e.velocity)) : e.type === "off" && hn.delete(e.note) && t.noteOff(e.note);
}
function _n() {
	let e = new EventSource("/karaoke/api/midi");
	e.onmessage = (e) => gn(JSON.parse(e.data)), e.onerror = () => W.setState({ pi: "Pi: reconnecting…" });
}
// src/ui/midi.ts
var vn = null, G = null, K = null, yn = 0, q = /* @__PURE__ */ new Map(), bn = "\0";
function xn(e, t, n) {
	let r = q.get(t);
	r || q.set(t, r = /* @__PURE__ */ new Set());
	let i = r.size === 0;
	r.add(e), i && vn?.noteOn(t, n);
}
function Sn(e, t) {
	let n = q.get(t);
	n && n.delete(e) && (n.size > 0 || (q.delete(t), vn?.noteOff(t)));
}
function Cn(e) {
	for (let [t, n] of [...q]) for (let r of [...n]) e(r) && Sn(r, t);
}
// Changed in this repo: Chimera sings only what the topline synth plays, which is MIDI channel 1. The chord
// synth (channel 8), the guitar, the bass and the player's own drums and chords have channels of their own,
// and are heard in Logic only. The number is one less than the channel, because MIDI counts from 0.
var TOPLINE = 0;
function wn(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	e.inputs.forEach((e) => {
		e.state !== "disconnected" && (n.add(e.id), t.push(e.name || "MIDI keyboard"), e.onmidimessage = pn(e.name || "") ? (e) => e.data && mn(e.data) : (t) => {
			let n = t.data;
			if (!n || n.length < 2 || (n[0] & 15) !== TOPLINE) return;
			let r = n[0] & 240, i = e.id + bn + (n[0] & 15);
			r === 144 && n.length > 2 && n[2] > 0 ? xn(i, n[1], n[2]) : r === 128 || r === 144 ? Sn(i, n[1]) : r === 176 && (n[1] === 123 || n[1] === 120) && Cn((e) => e === i);
		});
	}), Cn((e) => !n.has(e.slice(0, e.indexOf(bn)))), vn?.inputs(t);
}
function Tn(e) {
	if (vn = e, G) return Promise.resolve();
	if (K) return K;
	let t = yn, n = navigator.requestMIDIAccess({ sysex: !1 }).then((e) => {
		t === yn && (G = e, e.onstatechange = () => wn(e), wn(e));
	});
	K = n;
	let r = () => {
		K === n && (K = null);
	};
	return n.then(r, r), n;
}
function En() {
	yn++, K = null, G &&= (G.inputs.forEach((e) => e.onmidimessage = null), G.onstatechange = null, null), Cn(() => !0);
}
// src/ui/store.ts
var Dn = (e) => 440 * 2 ** ((e - 69) / 12);
function On(e, t) {
	let n = Math.round(Math.log2(Math.sqrt(t.min * t.max) / Dn(60))), r = Dn(e) * 2 ** n;
	for (; r > t.max;) r /= 2;
	for (; r < t.min;) r *= 2;
	return Math.min(t.max, r);
}
function J(e) {
	if (y) {
		S.pluginHold(e.hold);
		return;
	}
	let t = !(e.mode === "bestiary" && e.keyCall) && e.mode !== "sing";
	S.gate(e.hold || t && e.heldNotes.length > 0 ? 1 : 0);
}
function kn(e) {
	S.setVolume(e.volume), qe(e.body, E.male) || S.setBody(e.body), S.setSource(e.source), S.setArtic(e.artic, e.tipFree), e.mode === "bestiary" && S.setCreature(e.creature, e.cparams[e.creature]), e.mode === "beatbox" && (S.setMic(e.mic), S.setBeat({
		steps: e.beat.steps,
		bpm: e.beat.bpm,
		swing: e.beat.swing,
		playing: e.beat.playing
	})), J(e);
}
var An = null, jn = 0, Mn = /* @__PURE__ */ new Map(), Y = 0, Nn = !1, X = null, Pn = Oe[0], Z = v((e, t) => ({
	started: !1,
	starting: !1,
	startError: null,
	lightAudio: !1,
	overloaded: !1,
	body: E.male,
	source: { ...Te },
	artic: (() => {
		let e = He(w.jaw, w.tbX, w.tbY);
		return {
			...w,
			ttX: e.x,
			ttY: e.y
		};
	})(),
	tipFree: !0,
	volume: .8,
	hold: !1,
	heldNotes: [],
	view: {
		pressure: !0,
		particles: !0,
		grid: !1,
		calipers: !0,
		threeD: !1
	},
	mode: "sing",
	setMode: (n) => {
		let r = t().mode;
		if (r !== n) {
			if (y) e({
				mode: n,
				heldNotes: [],
				hold: !1
			}), S.pluginMode(n);
			else {
				if (Y++, e({
					mode: n,
					heldNotes: []
				}), r === "play" && !t().source.voiced && (Nn = !0, t().setSource({ voiced: !0 })), n === "play" && Nn && (Nn = !1, t().setSource({ voiced: !1 })), (r === "speak" || n === "bestiary") && $e(), r === "bestiary" != (n === "bestiary")) {
					e({ hold: !1 });
					let r = t();
					S.setCreature(n === "bestiary" ? r.creature : "human", r.cparams[r.creature]);
				}
				r === "beatbox" && (t().setBeatPlaying(!1), S.setMic(!1), X && t().setArtic(X.artic, X.tipFree), X = null), r === "sing" && Lt(), (n === "speak" || n === "sing") && e({ hold: !1 }), n === "beatbox" && (e({ hold: !1 }), X = {
					artic: t().artic,
					tipFree: t().tipFree
				}, t().setArtic(Ve(t().body)), S.setMic(t().mic)), J(t());
			}
		}
	},
	creature: "songbird",
	cparams: {},
	keyCall: null,
	setKeyCall: (n) => {
		e({
			keyCall: n,
			heldNotes: []
		}), J(t());
	},
	beat: {
		steps: Be(Pn.text),
		bpm: Pn.bpm,
		swing: Pn.swing,
		playing: !1,
		preset: Pn.name,
		follow: !0,
		following: !1,
		hostBpm: 0
	},
	mic: !0,
	bassNote: De,
	setBeatSteps: (t, n = null) => {
		e((e) => ({ beat: {
			...e.beat,
			steps: t,
			preset: n
		} })), S.setBeat({
			steps: t,
			preset: n
		});
	},
	toggleBeatStep: (e, n) => {
		let r = t().beat.steps.slice();
		r[e] = r[e]?.id === n ? null : n === "m" ? {
			id: n,
			note: t().bassNote
		} : { id: n }, t().setBeatSteps(r);
	},
	setBeatTempo: (t) => {
		e((e) => ({ beat: {
			...e.beat,
			...t
		} })), S.setBeat(t);
	},
	setBeatPlaying: (n) => {
		n !== t().beat.playing && (e((e) => ({ beat: {
			...e.beat,
			playing: n
		} })), y ? S.setBeat({ playing: n }) : n ? t().start().then(() => {
			let n = t().beat;
			t().started ? n.playing && S.setBeat({
				steps: n.steps,
				bpm: n.bpm,
				swing: n.swing,
				playing: !0
			}) : e((e) => ({ beat: {
				...e.beat,
				playing: !1
			} }));
		}) : S.setBeat({ playing: !1 }));
	},
	setBeatFollow: (t) => {
		e((e) => ({ beat: {
			...e.beat,
			follow: t
		} })), S.pluginFollowHost(t);
	},
	loadBeatPreset: (e) => {
		let n = Oe.find((t) => t.name === e);
		n && (t().setBeatSteps(Be(n.text), n.name), t().setBeatTempo({
			bpm: n.bpm,
			swing: n.swing
		}));
	},
	beatHit: (e) => {
		t().start().then(() => {
			t().started && S.beatHit(e, e === "m" ? t().bassNote : void 0);
		});
	},
	setMic: (n) => {
		e({ mic: n }), (y || t().mode === "beatbox") && S.setMic(n);
	},
	setCreature: (n) => {
		n !== t().creature && (e({
			creature: n,
			keyCall: null,
			heldNotes: []
		}), t().mode === "bestiary" && S.setCreature(n, t().cparams[n]), J(t()));
	},
	setCParam: (n, r) => {
		let i = t().creature;
		e((e) => ({ cparams: {
			...e.cparams,
			[i]: {
				...e.cparams[i] ?? {},
				[n]: r
			}
		} })), S.setCreatureParams({ [n]: r });
	},
	playCall: (e, n) => {
		t().start().then(() => {
			t().started && S.playCall(e, n);
		});
	},
	start: () => t().started ? Promise.resolve() : An || (e({
		starting: !0,
		startError: null
	}), An = (async () => {
		try {
			await S.start(), kn(t()), e({
				started: !0,
				starting: !1
			});
		} catch (t) {
			e({
				starting: !1,
				startError: t instanceof Error ? t.message : String(t)
			});
		} finally {
			An = null;
		}
	})(), An),
	setBody: (n) => {
		Y++, t().mode === "sing" && Lt();
		let r = Ye(n);
		t().mode === "speak" && $e(), e((e) => ({
			body: n,
			source: {
				...e.source,
				f0: r
			}
		})), S.setBody(n);
	},
	previewBody: (t) => e({ body: t }),
	setSource: (t) => {
		e((e) => ({ source: {
			...e.source,
			...t
		} })), S.setSource(t);
	},
	setArtic: (t, n) => {
		e((e) => ({
			artic: {
				...e.artic,
				...t
			},
			tipFree: n ?? e.tipFree
		})), S.setArtic(t, n);
	},
	setVolume: (t) => {
		e({ volume: t }), S.setVolume(t);
	},
	setHold: (n) => {
		e({ hold: n }), J(t());
	},
	toggleBreath: async () => {
		if (t().hold) return t().setHold(!1);
		t().setHold(!0), await t().start(), t().started || t().setHold(!1);
	},
	noteOn: (n, r = 96) => {
		let i = t().heldNotes.filter((e) => e !== n).concat(n);
		if (e({ heldNotes: i }), y) {
			t().mode === "beatbox" && e({ bassNote: n }), S.pluginNote(n, !0, r);
			return;
		}
		let a = t(), o = ++jn;
		if (Mn.set(n, o), !a.started && (a.mode === "sing" || a.mode === "bestiary" && a.keyCall)) {
			let e = Y;
			a.start().then(() => {
				let i = t();
				i.started && Y === e && Mn.get(n) === o && i.noteOn(n, r);
			});
		} else {
			if (a.mode === "sing") jt(n, r, a.body);
			else if (a.mode === "bestiary") {
				let e = je(a.creature)?.params.find((e) => e.role === "pitch"), t = e ? On(n, e) : void 0;
				a.keyCall ? a.playCall(a.keyCall, t) : e && t && a.setCParam(e.key, t);
			} else a.mode === "beatbox" && (e({ bassNote: n }), i.length === 1 && a.setArtic({
				lipAp: -.25,
				velum: .9
			})), a.setSource({ f0: Dn(n) });
			J(t());
		}
	},
	noteOff: (n) => {
		Mn.delete(n);
		let r = t().heldNotes.filter((e) => e !== n);
		if (e({ heldNotes: r }), y) {
			S.pluginNote(n, !1);
			return;
		}
		let i = t();
		if (i.mode === "sing") Mt(n, i.body);
		else {
			if (i.mode === "beatbox" && !r.length && i.setArtic({
				lipAp: Ve(i.body).lipAp,
				velum: w.velum
			}), r.length) {
				let e = r[r.length - 1];
				if (i.mode !== "bestiary") i.setSource({ f0: Dn(e) });
				else if (!i.keyCall) {
					let t = je(i.creature)?.params.find((e) => e.role === "pitch");
					t && i.setCParam(t.key, On(e, t));
				}
			}
			J(t());
		}
	},
	setView: (t) => e((e) => ({ view: {
		...e.view,
		...t
	} })),
	midi: {
		status: "off",
		inputs: []
	},
	setMidi: (n) => {
		n ? (e({ midi: {
			status: "connecting",
			inputs: []
		} }), t().start(), Tn({
			noteOn: (e, n) => {
				t().start(), t().noteOn(e, n);
			},
			noteOff: (e) => t().noteOff(e),
			inputs: (t) => e({ midi: {
				status: "on",
				inputs: t
			} })
		}).catch(() => {
			t().midi.status === "connecting" && e({ midi: {
				status: "denied",
				inputs: []
			} });
		})) : (En(), e({ midi: {
			status: "off",
			inputs: []
		} }));
	}
}));
S.onStatus(() => Z.setState({
	lightAudio: S.light,
	overloaded: S.overloaded
})), S.onRebuilt(() => {
	Y++, Lt(), $e(), Z.setState({ heldNotes: [] }), kn(Z.getState());
});
// node_modules/react/cjs/react-jsx-runtime.production.js
var Fn = /* @__PURE__ */ c(((e) => {}));
(/* @__PURE__ */ c(((e, t) => {
	t.exports = Fn();
})))();
function In(e, t, n) {
	let r = Math.ceil((e - t) / 12);
	return n + 12 * r > e + 24 && t + 12 * (r - 1) >= e - 6 && --r, 12 * r;
}
// src/layer/core.ts
var Ln = {
	male: 48,
	female: 57,
	child: 60
}, Rn = 3, zn = .3, Bn = "#5be381", Q = "#ffb340", Vn = "#1f5f8c", Hn = "#a9dcf8", Un = null;
function Wn() {
	return Un ??= (async () => {
		_n(), await Z.getState().start(), (function e() {
			requestAnimationFrame(e), It();
		})();
	})(), Un;
}
async function Gn(e) {
	(I.getState().id !== e || I.getState().error) && await Ht(e);
}
function Kn(e) {
	let t = Z.getState();
	Ke(t.body) !== e && (t.setBody(E[e]), br = null);
}
function qn(e, t) {
	Z.getState().setVolume(Math.max(0, Math.min(1.5, e)) * .8), Kt(t === null ? 0 : Math.max(0, Math.min(1, t)));
}
function Jn(e) {
	e && Gt(), Ut();
}
function Yn() {
	z();
}
function Xn() {
	z(), Gt();
}
var Zn = () => !L.audio.paused, Qn = () => L.audio.ended, $n = () => cr ? cr() : R(), er = () => S.running, tr = () => I.getState().id;
function nr() {
	Xn(), S.ctx?.suspend();
}
async function rr() {
	await Wn(), await S.start();
}
function ir() {
	let e = I.getState();
	return e.error ? {
		text: e.error,
		bad: !0
	} : S.error ? {
		text: S.error,
		bad: !0
	} : S.overloaded ? {
		text: "The Pi can't keep up: the voice breaks up",
		bad: !0
	} : e.loading ? {
		text: "Loading the song…",
		bad: !1
	} : Z.getState().started ? {
		text: `Live · ${W.getState().pi}${S.light ? " · lighter sound (32 kHz)" : ""}`,
		bad: !1
	} : {
		text: "Starting the voice…",
		bad: !1
	};
}
var ar = {
	message: () => S.latest,
	indexAt: () => 0
}, or = () => S.latest ? ar : null;
function sr() {
	let e = mt();
	return e && {
		key: e.key,
		text: e.text.replace(/[^\p{L}\p{N}'’]/gu, "")
	};
}
var cr = null, lr = () => [];
function ur(e, t = () => []) {
	cr = e, lr = t;
}
var dr = /* @__PURE__ */ new Set(), $ = null;
function fr(e) {
	e ? $ || ($ = new EventSource("/karaoke/api/midi"), $.onmessage = (e) => {
		let t = JSON.parse(e.data);
		t.port !== "control" && t.note !== void 0 && (t.type === "on" ? dr.add(t.note) : t.type === "off" && dr.delete(t.note));
	}) : ($?.close(), $ = null, dr.clear());
}
var pr = () => cr ? [.../* @__PURE__ */ new Set([...dr, ...lr()])] : Z.getState().heldNotes;
function mr() {
	let e = S.latest;
	if (!e) return null;
	let t = {};
	for (let [n, r] of Object.entries(e.t)) n !== "glottalFlow" && n !== "glottalArea" && (t[n] = r instanceof Float32Array ? Array.from(r, (e) => Math.round(e * 1e4) / 1e4) : r);
	let n = sr();
	return {
		msg: {
			...e,
			t
		},
		syl: n && {
			key: _r(n.key),
			text: n.text
		}
	};
}
var hr = /* @__PURE__ */ new WeakMap(), gr = 0;
function _r(e) {
	return typeof e != "object" || !e ? String(e) : (hr.has(e) || hr.set(e, ++gr), "k" + hr.get(e));
}
function vr() {
	Z.getState().setMidi(!0);
}
var yr = () => Z.getState().heldNotes, br = null;
function xr() {
let SONG = I.getState();
if (SONG.id && !SONG.loading) {
let sh = aloneShift(), lo = SONG.low + sh, hi = SONG.high + sh, mid = (lo + hi) >> 1, best = null;
for (let b = hi - 30; b <= lo + 6; b++) {
if (Sr(b)) continue;
let miss = Math.max(0, b - lo) + Math.max(0, hi - (b + 24)), slack = Math.abs(b + 12 - mid);
if (!best || miss < best[0] || miss === best[0] && slack < best[1]) best = [miss, slack, b];
}
if (best) return best[2];
}
	let e = pr(), t = br ?? Ln[Ke(Z.getState().body)];
	if (!e.length) return t;
	let n = Math.min(...e), r = Math.max(...e);
	return n >= t && r <= t + 24 ? t : (br = n < t ? 12 * Math.floor(n / 12) : 12 * Math.ceil((r - 24) / 12), br);
}
var Sr = (e) => [
	1,
	3,
	6,
	8,
	10
].includes((e % 12 + 12) % 12);
function Cr(e, t) {
	let n = e.getBoundingClientRect(), r = window.devicePixelRatio || 1;
	(e.width !== Math.round(n.width * r) || e.height !== Math.round(n.height * r)) && (e.width = Math.round(n.width * r), e.height = Math.round(n.height * r));
	let i = e.getContext("2d"), a = n.width, o = n.height;
	if (i.setTransform(r, 0, 0, r, 0, 0), i.clearRect(0, 0, a, o), !a || !o) return;
	let s = xr(), c = pr(), l = Math.round(o * .228), u = o - l, d = Array.from({ length: 25 }, (e, t) => s + t), f = d.filter((e) => !Sr(e)), p = a / f.length, m = p * .62, h = /* @__PURE__ */ new Map();
	f.forEach((e, t) => h.set(e, {
		x: t * p,
		w: p,
		black: !1
	})), d.forEach((e) => {
		if (Sr(e)) {
			let t = h.get(e - 1);
			h.set(e, {
				x: t.x + p - m / 2,
				w: m,
				black: !0
			});
		}
	}), i.strokeStyle = Vn, i.globalAlpha = .7, i.lineWidth = 1;
	for (let [e, t] of h) e % 12 == 0 && (i.beginPath(), i.moveTo(Math.round(t.x) + .5, 0), i.lineTo(Math.round(t.x) + .5, u), i.stroke());
	i.globalAlpha = 1;
	let g = I.getState();
	if (g.id && !g.loading) {
		let e = aloneShift(), n = $n() + t, r = u / Rn;
		i.font = `600 ${Math.round(Math.max(13, o * .055))}px system-ui, sans-serif`, i.textBaseline = "bottom";
		let a = L.notes;
		for (let t = 0; t < a.length; t++) {
			let o = a[t];
			if (o.end < n - .05) continue;
			if (o.start > n + Rn) break;
			let s = h.get(o.pitch + e);
			if (!s) continue;
			let c = a[t + 1], l = c && c.pitch === o.pitch && c.start - o.end < zn ? c.start : o.end, d = u - (o.start - n) * r, f = u - (l - n) * r, p = Math.max(0, f), m = Math.min(u, d);
			if (m <= p) continue;
			let g = o.start <= n && n < l, _ = s.black ? 0 : 3;
			i.fillStyle = g ? Q : Bn, i.globalAlpha = g ? 1 : s.black ? .8 : .65, i.shadowColor = g ? Q : "transparent", i.shadowBlur = g ? 14 : 0, i.fillRect(s.x + _, p, s.w - 2 * _, m - p), i.shadowBlur = 0, i.globalAlpha = 1, o.text !== "~" && d > 16 && d < u + 2 && (i.fillStyle = Hn, i.shadowColor = "#000", i.shadowBlur = 4, i.fillText(o.text, s.x + s.w + 4, Math.min(d, u) - 2), i.shadowBlur = 0);
		}
	}
	let _ = u, v = Math.min(6, p * .08);
	for (let e of f) {
		let t = h.get(e), n = c.includes(e);
		i.fillStyle = n ? Q : "#e9edf0", i.globalAlpha = n ? 1 : .9, i.beginPath(), i.roundRect(t.x + 1.5, _, t.w - 3, l - 2, [
			0,
			0,
			v,
			v
		]), i.fill(), i.globalAlpha = 1, e % 12 == 0 && (i.fillStyle = "#33414d", i.font = `600 ${Math.round(Math.max(11, l * .16))}px system-ui, sans-serif`, i.textAlign = "center", i.textBaseline = "bottom", i.fillText(`C${e / 12 - 1}`, t.x + t.w / 2, _ + l - 8), i.textAlign = "start");
	}
	for (let e of d) {
		if (!Sr(e)) continue;
		let t = h.get(e), n = c.includes(e);
		i.fillStyle = n ? Q : "#10161b", i.beginPath(), i.roundRect(t.x, _, t.w, l * .62, [
			0,
			0,
			v * .7,
			v * .7
		]), i.fill(), n || (i.strokeStyle = "#ffffff30", i.lineWidth = 1, i.stroke());
	}
}
export { singAlone, aloneKeys, Wn as begin, vr as computerKeys, Cr as drawKeys, Qn as ended, ur as follow, yr as heldKeys, Yn as pause, Jn as play, Zn as playing, er as running, qn as setLevels, Gn as setSong, Kn as setVoice, nr as sleep, tr as songId, ir as status, Xn as stop, sr as syllable, or as tele, mr as teleFrame, $n as time, rr as wake, fr as watchKeys };
