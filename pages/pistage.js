// The Raspberry Pi's picture, as the projector throws it.
//
// The Pi publishes several streams, and not one of them is the picture on the projector. An effect's
// stream is twice as wide as its picture: the left half is the picture and the right half is how much
// it covers, so shown on its own it looks like a person beside a white silhouette. The projector's
// picture is those pieces composited - a Source video underneath, the effect over it as
//   shown = layer + (1 - cover) * video , and Chimera over that - and the compositing is done in
// WebGL by the Pi's own /stage page. There is no stream to point a <video> at: a page that wants what
// the projector is showing has to put /stage in a frame, which is what this file is for.
//
// The rule for which streams go where is the dashboard's own renderPreview(), kept here once so that
// every page of ours agrees with the dashboard and with each other. The dashboard's preview-only
// states - a preview of an effect that is not on the projector, and the moment while one effect gives
// way to another - are left out: these pages follow what is actually running.

// The Pi's sound comes through unless a page says otherwise. A browser will not start a video with
// sound in a tab nobody has touched, so a page that opens cold asks for sound after the first click.
var piStageSound = true;
window.piStage = (function () {
  var DASH = 8080, WEBRTC = 8889, EVERY = 2000;

  // Which effect is on the projector: the last one running that is not the plain camera feed.
  function effectNow(running) {
    return running.filter(function (t) { return t !== "feed"; }).pop() ||
           (running.indexOf("feed") >= 0 ? "feed" : null);
  }

  // What the Pi is showing, as an address to put in a frame. Also returns something to call it, and
  // the publisher's process id: that last one is why a restarted effect gets a fresh frame rather
  // than a dead one, because the address alone does not change when a publisher stops and starts.
  function picture(host, state, config, layout) {
    var running = state.running || [], up = state.up || {}, source = state.source;
    var tasks = (config && config.tasks) || [];
    var find = function (id) { return tasks.filter(function (t) { return t.id === id; })[0]; };
    var effect = effectNow(running);
    var base = source ? {id: "source", stream: "aw-source",
                         label: source.kind === "youtube" ? "YouTube" : "Video"} : null;
    var t = (effect === "feed" && base) ? base : find(effect);
    if (!t) return {src: "", label: effect ? "starting " + effect + "\u2026" : "nothing running", pid: ""};

    // A look or the singer takes the effect's place, but only once its stream is really there.
    var wanted = [state.lookOn === t.id && "aw-vhs", state.singerOn === t.id && "aw-singer", t.stream];
    var stream = wanted.filter(Boolean).filter(function (s) { return up[s]; })[0];
    if (!stream) return {src: "", label: (t.label || t.id) + ", but its stream is not up yet", pid: ""};

    // The projector is the stage whenever what we are looking at is what it is throwing: a Source
    // video underneath when there is one, the effect over it, and Chimera over that as its own layer
    // while it sings. With no video the effect is laid on black, which is still the stage and still
    // needs compositing, so /stage is right then too.
    var staged = !!stream && (!!source || t.id === effect);
    var chimera = staged && source && state.singerOn === t.id && up["aw-singer"] ? "aw-singer" : "";
    var below = !staged ? stream : (chimera ? t.stream : stream);
    var src = staged
      ? "http://" + host + ":" + DASH + "/stage?video=" + (source ? "aw-source" : "") +
        "&layer=" + (below === "aw-source" ? "" : below) +
        "&chimera=" + chimera + "&layout=" + (layout || "full")
      : "http://" + host + ":" + WEBRTC + "/" + stream + "/?controls=false&muted=" +
        (piStageSound ? "false" : "true");
    return {src: src, label: (t.label || t.id) + (source ? " over the video" : ""), pid: up[stream] || ""};
  }

  // Keep asking the Pi what it is showing, and say so whenever the answer changes. The process id is
  // part of what counts as a change, so a restarted effect is opened anew rather than left dead.
  // Returns a function that stops the asking.
  function follow(getHost, getLayout, onChange) {
    var stopped = false, was = null, config = null, host = "";

    function tell(got) {
      var key = got.src + " " + got.pid;
      if (key === was) return;
      was = key;
      onChange(got);
    }

    (function again() {
      if (stopped) return;
      var now = getHost();
      var fresh = now !== host;
      host = now;
      if (fresh) config = null;
      var ask = function (p) {
        return fetch("http://" + host + ":" + DASH + p, {cache: "no-store"}).then(function (r) {
          if (!r.ok) throw new Error("the Pi answered " + r.status + " for " + p);
          return r.json();
        });
      };
      (config ? Promise.resolve(config) : ask("/api/config")).then(function (c) {
        config = c;
        return ask("/api/state");
      }).then(function (state) {
        if (!stopped) tell(picture(host, state, config, getLayout()));
      }).catch(function (e) {
        if (!stopped) tell({src: "", label: "no answer from " + host + " (" + e.message + ")", pid: ""});
      }).then(function () {
        if (!stopped) setTimeout(again, EVERY);
      });
    })();

    return function () { stopped = true; };
  }

  return {picture: picture, follow: follow, effectNow: effectNow, DASH: DASH, WEBRTC: WEBRTC,
          // Whether the Pi's sound is wanted. A browser will not start a video with sound in a tab
          // nobody has touched yet, so a page asks for sound once someone has clicked in it.
          sound: function (on) { piStageSound = !!on; }};
})();
