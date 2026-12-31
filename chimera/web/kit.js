// The Chimera stage inside the karaoke player (pc/karaoke/player.html), opened as /karaoke/singer?kit. The player picks the song, keeps
// the time and sends the MIDI to Logic; this page draws and, in Key Chimera, makes the voice. Loaded before everything else: it hands the
// page the player's song in place of the library, and keeps hold of the sound and the keyboards.
(() => {
  if (!new URLSearchParams(location.search).has("kit")) return;
  document.documentElement.classList.add("kit");
  const K = window.Kit = {song: null, count: 0, mode: "", keyboard: "", keyboards: [], midi: "", contexts: [], audio: null, silent: ""};

  // the player's song, answered as the server would
  const real = window.fetch.bind(window), answer = d => Promise.resolve(new Response(JSON.stringify(d), {headers: {"Content-Type": "application/json"}}));
  window.fetch = (u, o) => {
    const path = typeof u === "string" ? u.split("?")[0] : "", s = K.song;
    if (path === "/karaoke/api/songs") return answer({songs: s ? [{id: s.id, title: s.title, artist: s.artist, tracks: ["music"]}] : []});
    if (path === "/karaoke/api/singer") return answer({state: {}, voices: {male: "Man", female: "Woman"}, shift: {}, trackStart: s ? {[s.id]: s.trackStart} : {}});
    if (path.startsWith("/karaoke/song/")) return answer(s);
    if (path.startsWith("/karaoke/sheet/kit")) return Promise.resolve(new Response("", {status: 404}));
    return real(u, o);
  };

  // The voice reads the time from a backing track. Here that is a silent recording as long as the song, kept in step with the player
  const Sound = window.Audio, source = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  window.Audio = function (...a) {
    const el = new Sound(...a); K.audio = el;
    Object.defineProperty(el, "src", {get: () => source.get.call(el), set: v => source.set.call(el, String(v).startsWith("/karaoke/track/kit") ? K.silent : v)});
    return el;
  };
  function silence(seconds) {
    const rate = 8000, n = Math.ceil(seconds * rate), b = new Uint8Array(44 + n).fill(128), d = new DataView(b.buffer), text = (at, t) => [...t].forEach((c, i) => b[at + i] = c.charCodeAt(0));
    text(0, "RIFF"); d.setUint32(4, 36 + n, true); text(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, rate, true); d.setUint32(28, rate, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); text(36, "data"); d.setUint32(40, n, true);
    return URL.createObjectURL(new Blob([b], {type: "audio/wav"}));
  }
  K.load = song => { if (K.silent) URL.revokeObjectURL(K.silent); K.song = {...song, id: "kit" + ++K.count}; K.silent = silence(song.trackStart + song.beats * 60 / song.bpm + 5); return K.song.id; };
  let clock = null, keeper = 0;
  K.follow = get => {                                 // get: the song's time by the player, in seconds of the silent recording
    clock = get; clearInterval(keeper); if (!get) return;
    const put = () => {
      const a = K.audio, off = a.currentTime - clock(); if (a.paused || a.seeking || clock() < 0) return;
      if (Math.abs(off) > .12) { a.currentTime = clock() + .02; a.playbackRate = 1; } else a.playbackRate = Math.abs(off) > .015 ? 1 - Math.max(-.08, Math.min(.08, off * 2)) : 1;
    };
    keeper = setInterval(put, 100);
  };
  K.off = () => (K.audio && clock ? K.audio.currentTime - clock() : 0);

  // where the voice is heard: the Mac's own output, or a virtual one such as BlackHole that Logic listens to
  const Context = window.AudioContext; let sink = "";
  window.AudioContext = class extends Context { constructor(...a) { super(...a); K.contexts.push(this); if (sink) this.setSinkId?.(sink).catch(() => {}); } };
  K.outputs = async ask => {
    if (ask) (await navigator.mediaDevices.getUserMedia({audio: true})).getTracks().forEach(t => t.stop());      // Chrome only names the outputs after this
    return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "audiooutput" && d.label && d.deviceId !== "default");
  };
  K.output = async id => { sink = id; for (const c of K.contexts) await c.setSinkId(id); };
  K.wake = () => K.contexts.forEach(c => c.resume());

  // Keyboards: the real ones only (the player's own drums and chords go out on the virtual ports), and only in Key Chimera. One more,
  // which isn't there, plays the melody by itself in Tuned, and passes on the computer's own keys
  const VIRTUAL = /\biac\b|loopmidi/i, ask = navigator.requestMIDIAccess?.bind(navigator);
  const auto = {id: "auto", name: "auto", state: "connected", onmidimessage: null}, ports = new Map();
  K.press = (on, note) => auto.onmidimessage?.({data: new Uint8Array([on ? 0x90 : 0x80, note, on ? 100 : 0])});
  K.release = () => { K.hand.clear(); for (const p of [auto, ...ports.values()]) for (let ch = 0; ch < 16; ch++) p.onmidimessage?.({data: new Uint8Array([0xb0 | ch, 123, 0])}); };
  // Which keyboards are listened to. In Key Chimera, the real ones. While Chimera sings the song to
  // itself they are listened to as well, so a hand on the keys can take the song over at any moment:
  // K.hand is which notes that hand is holding, and the page stops playing to itself while it holds
  // any. A note arriving from the song itself comes through the port called "auto" and is not a hand.
  const hears = p => (K.mode === "key" || K.mode === "solo") && (!K.keyboard || K.keyboard === p.name);
  const hand = K.hand = new Set();
  const mark = d => {
    if (!d || d.length < 2) return;
    const kind = d[0] & 0xf0;
    if (kind === 0x90 && d.length > 2 && d[2] > 0) hand.add(d[1]);
    else if (kind === 0x80 || kind === 0x90) hand.delete(d[1]);
    else if (kind === 0xb0 && (d[1] === 123 || d[1] === 120)) hand.clear();
  };
  navigator.requestMIDIAccess = async o => {
    let access = null; try { access = await ask(o); K.midi = ""; } catch { K.midi = "Chrome blocks MIDI on this page. Allow it at the left of the address bar, then reload."; }
    const mine = () => {
      const all = new Map([["auto", auto]]);
      for (const [id, p] of access?.inputs ?? []) {
        if (VIRTUAL.test(p.name || "") || p.state === "disconnected") { ports.delete(id); continue; }
        if (!ports.has(id)) { const q = {id, name: p.name || "MIDI keyboard", state: "connected", onmidimessage: null}; p.onmidimessage = e => {
            const d = e.data, k = d && d.length >= 2 ? d[0] & 0xf0 : 0;
            const letGo = k === 0x80 || (k === 0x90 && (d.length < 3 || d[2] === 0))
                       || (k === 0xb0 && (d[1] === 123 || d[1] === 120));
            if (!hears(q) && !letGo) return;
            mark(d);
            if (hears(q)) q.onmidimessage?.(e);
          }; ports.set(id, q); }
        all.set(id, ports.get(id));
      }
      K.keyboards = [...ports.values()].map(p => p.name); K.changed?.(); return all;
    };
    return {get inputs() { return mine(); }, set onstatechange(f) { if (access) access.onstatechange = e => { mine(); f?.(e); }; }};
  };
})();
