// The APC's eight knobs, drawn on screen so you can see where each one stands without looking down
// at the controller. Both players use this: the karaoke player and the Chimera tab.
//
// The panel is not there until a knob is turned. Then it comes up clearly, and goes away again once
// the knobs have been still for a few seconds, so nothing sits over the words or the singer while
// the song is playing.
//
// The APC Key 25 mk2's eight knobs are the controllers 48 to 55, which docs/apc/ settles: the dump
// of what the mk2 actually sends has knobs one to eight on those numbers, left to right and top to
// bottom, each sending where it stands, 0 to 127.
//
// The dial is Chimera's own, the shape its Encoder draws upstream in src/ui/components/Encoder.tsx
// (jamesondh/chimera-vocal-synth, MIT): a 270-degree sweep starting at the lower left, ten ticks
// outside the ring, a filled arc for how far round the knob is, and a pointer. The four colours are
// Chimera's own control-slot colours, one per column, so a column keeps its colour down both rows
// the way the APC's knobs sit in two rows of four.
(function () {
  "use strict";

  var SLOTS = ["#5be381", "#ff5d40", "#ff73cf", "#eef6f8"];
  function pct(v) { return [String(Math.round(v * 100)), "%"]; }

  // What each knob moves. Read off Chimera's own table in lab-layer rather than guessed, so the
  // names and the ranges here are the ones the engine really uses.
  var KNOBS = [
    {name: "Vibrato", min: 0, max: 80, step: 1, start: 14, show: function (v) { return [v.toFixed(0), "cents"]; }},
    {name: "Rate", min: 3.5, max: 7.5, start: 5.5, show: function (v) { return [v.toFixed(1), "Hz"]; }},
    {name: "Breathy", min: 0, max: 1, start: .5, show: pct},
    {name: "Ring", min: 0, max: 1, start: .5, show: pct},
    {name: "Tempo", min: .5, max: 1.5, step: .05, start: 1, show: function (v) { return [v.toFixed(2), "\u00d7"]; }},
    // the sign follows the rounded number, so a hair above nothing still reads "0" and not "+0"
    {name: "Key", min: -12, max: 12, step: 1, start: 0, show: function (v) {
      var n = Math.round(v);
      return [(n > 0 ? "+" : "") + n, "semitones"];
    }},
    {name: "Bright", min: 0, max: 1, start: .5, show: pct},
    {name: "Volume", min: 0, max: 1, start: 1, show: pct}
  ];

  var TURN = 270 * Math.PI / 180, FROM = 225 * Math.PI / 180, STILL = 2200;
  // where a point sits on the dial: u is how far round, 0 to 1, and r how far out from the middle
  function at(u, r) { return [Math.cos(FROM - u * TURN) * r, -Math.sin(FROM - u * TURN) * r]; }

  var CSS = [
    // One place, always the same one: below the back arrow in the same corner. Only the knobs
    // actually being turned are in the row, and the first of them always lands on the same spot,
    // so the eye knows where to look without reading. Turn two at once and they sit side by side.
    "#knobs{position:fixed;top:60px;left:12px;z-index:60;display:flex;align-items:flex-start;",
    "gap:18px;padding:0;pointer-events:none;",
    // No panel behind them: the dials sit straight on whatever is there. They stay readable over a
    // bright picture because every mark carries its own shadow.
    "text-shadow:0 1px 4px rgb(0 0 0/.9);",
    "font:13px/1.25 system-ui,-apple-system,'Segoe UI',sans-serif}",
    // A knob is in the row only while it is being turned, and leaves again when it goes still.
    "#knobs .k{display:none;justify-items:center;gap:2px;color:var(--slot);",
    "opacity:0;transition:opacity .15s ease}",
    "#knobs .k.turned{display:grid;opacity:1}",
    "#knobs .k-name{font-size:11px;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap}",
    "#knobs svg{display:block;width:92px;height:92px;overflow:visible;",
    "filter:drop-shadow(0 1px 4px rgb(0 0 0/.9))}",
    // Clear outlines: the ring and the ticks are drawn properly rather than hinted at.
    "#knobs .tick{stroke:var(--slot);stroke-width:1.6;opacity:.45}",
    "#knobs .ring{fill:none;stroke:var(--slot);stroke-width:2;opacity:.7}",
    "#knobs .arc{fill:none;stroke:var(--slot);stroke-width:4.5;stroke-linecap:round}",
    "#knobs .point{stroke:var(--slot);stroke-width:3;stroke-linecap:round}",
    "#knobs .hub{fill:var(--slot)}",
    "#knobs .k-read{font-size:22px;font-weight:600;white-space:nowrap}",
    "#knobs .k-unit{font-size:10px;letter-spacing:.07em;text-transform:uppercase;opacity:.8}",
    "body.projector #knobs{display:none}"
  ].join("");

  function build(host) {
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    return KNOBS.map(function (k, i) {
      var cell = document.createElement("div");
      cell.className = "k";
      cell.style.setProperty("--slot", SLOTS[i % 4]);
      var ticks = "";
      for (var n = 0; n <= 10; n++) {
        var A = at(n / 10, 35), B = at(n / 10, 39);
        ticks += '<line class="tick" x1="' + A[0].toFixed(2) + '" y1="' + A[1].toFixed(2) +
                 '" x2="' + B[0].toFixed(2) + '" y2="' + B[1].toFixed(2) + '"/>';
      }
      cell.innerHTML = '<span class="k-name">' + k.name + "</span>" +
        '<svg viewBox="-42 -42 84 84" aria-hidden="true">' + ticks +
        '<circle class="ring" r="30"/><path class="arc" d=""/>' +
        '<line class="point" x1="0" y1="0" x2="0" y2="0"/><circle class="hub" r="2.5"/></svg>' +
        '<span class="k-read">\u2013</span><span class="k-unit"></span>';
      host.appendChild(cell);
      return {
        spec: k, cell: cell,
        arc: cell.querySelector(".arc"), point: cell.querySelector(".point"),
        read: cell.querySelector(".k-read"), unit: cell.querySelector(".k-unit")
      };
    });
  }

  // host: the element to draw into (it is given the id "knobs"). Returns a turn(which, value)
  // for anything that already has the knob messages and would rather pass them straight in.
  window.chimeraKnobs = function (host) {
    if (!host) return null;
    host.id = "knobs";
    var dials = build(host);

    // Where each knob stands, 0 to 1. The APC's knobs turn for ever, so a message does not say
    // where the knob is - it says how far it has just moved, and which way. Chimera's engine reads
    // them that way (a value under 64 is that many steps up, 64 or over is that many steps down),
    // so this adds them up the same way and by the same amount. Read as positions instead, 127
    // meant "one step down" but looked like "all the way up", which is why the dials leapt from
    // nothing to full on the smallest touch.
    // Where each dial stands when nothing has been turned: the engine's own value, worked back into
    // how far round the dial that is, so the picture and the voice agree from the first moment.
    var pos = dials.map(function (d) {
      var k = d.spec;
      if (k.start === undefined) return 0.5;
      return Math.min(1, Math.max(0, (k.start - k.min) / (k.max - k.min)));
    });

    function turn(i, value) {
      var d = dials[i];
      if (!d) return;
      var by = value < 64 ? value : value - 128;              // how far, and which way
      var span = d.spec.max - d.spec.min;
      var step = Math.max(1 / 64, d.spec.step ? d.spec.step / span / 2 : 0);
      pos[i] = Math.min(1, Math.max(0, pos[i] + by * step));
      var u = pos[i];
      var A = at(0, 30), B = at(u, 30), P = at(u, 23);
      d.arc.setAttribute("d", u > .002
        ? "M" + A[0].toFixed(2) + " " + A[1].toFixed(2) + "A30 30 0 " +
          (u * 270 > 180 ? 1 : 0) + " 1 " + B[0].toFixed(2) + " " + B[1].toFixed(2)
        : "");
      d.point.setAttribute("x2", P[0].toFixed(2));
      d.point.setAttribute("y2", P[1].toFixed(2));
      var out = d.spec.show(d.spec.min + u * span);
      d.read.textContent = out[0];
      d.unit.textContent = out[1];

      d.cell.classList.add("turned");
      clearTimeout(d.going);
      d.going = setTimeout(function () { d.cell.classList.remove("turned"); }, STILL);
    }

    // Its own connection to the knobs, so that watching them never disturbs what anything else is
    // doing with them. A controller plugged in later is picked up.
    if (navigator.requestMIDIAccess) {
      navigator.requestMIDIAccess().then(function (midi) {
        function listen() {
          midi.inputs.forEach(function (port) {
            port.onmidimessage = function (e) {
              var status = e.data[0], control = e.data[1], value = e.data[2];
              if ((status & 0xf0) === 0xb0 && control >= 48 && control <= 55) turn(control - 48, value);
            };
          });
        }
        listen();
        midi.onstatechange = listen;
      }, function () { /* MIDI not allowed here; the panel simply never comes up */ });
    }
    return {turn: turn};
  };

  // ---------- one knob you can turn yourself ----------
  // The APC's eight above only show where its knobs stand. This is a real one, for Chimera's own
  // voice: it is always there, and it is turned with the mouse, dragged up or to the right to raise
  // it. Same dial as the rest so the screen reads as one thing.
  //
  // host: where to put it. opts: {name, min, max, value, show, onChange}.
  window.chimeraKnob = function (host, opts) {
    if (!host) return null;
    if (!document.getElementById("knobs")) {        // the dial's look, if nothing else added it yet
      var style = document.createElement("style");
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    var extra = document.createElement("style");
    extra.textContent =
      "#one-knob{position:fixed;left:12px;bottom:12px;z-index:60;" +
      "font:12px/1.25 system-ui,-apple-system,'Segoe UI',sans-serif;opacity:.5;" +
      "transition:opacity .2s;touch-action:none;cursor:ns-resize}" +
      "#one-knob:hover,#one-knob.turning{opacity:1}" +
      "#one-knob .k{display:grid;justify-items:center;gap:1px;color:var(--slot)}" +
      "#one-knob{text-shadow:0 1px 3px rgb(0 0 0/.85)}" +
      "#one-knob .k-name{font-size:9.5px;letter-spacing:.09em;text-transform:uppercase}" +
      "#one-knob svg{display:block;width:48px;height:48px;overflow:visible;" +
      "filter:drop-shadow(0 0 2px var(--slot))}" +
      "#one-knob .tick{stroke:var(--slot);stroke-width:1;opacity:.35}" +
      "#one-knob .ring{fill:none;stroke:var(--slot);stroke-width:1.1;opacity:.55}" +
      "#one-knob .arc{fill:none;stroke:var(--slot);stroke-width:2.3;stroke-linecap:round}" +
      "#one-knob .point{stroke:var(--slot);stroke-width:1.6;stroke-linecap:round}" +
      "#one-knob .hub{fill:var(--slot)}" +
      "#one-knob .k-read{font-size:13px;font-weight:600;text-shadow:0 0 3px var(--slot)}" +
      "body.projector #one-knob{display:none}";
    document.head.appendChild(extra);

    host.id = "one-knob";
    host.style.setProperty("--slot", opts.colour || SLOTS[3]);
    var ticks = "";
    for (var n = 0; n <= 10; n++) {
      var A = at(n / 10, 35), B = at(n / 10, 39);
      ticks += '<line class="tick" x1="' + A[0].toFixed(2) + '" y1="' + A[1].toFixed(2) +
               '" x2="' + B[0].toFixed(2) + '" y2="' + B[1].toFixed(2) + '"/>';
    }
    host.innerHTML = '<div class="k"><span class="k-name">' + opts.name + "</span>" +
      '<svg viewBox="-42 -42 84 84" aria-hidden="true">' + ticks +
      '<circle class="ring" r="30"/><path class="arc" d=""/>' +
      '<line class="point" x1="0" y1="0" x2="0" y2="0"/><circle class="hub" r="2.5"/></svg>' +
      '<span class="k-read"></span></div>';
    var arc = host.querySelector(".arc"), point = host.querySelector(".point"),
        read = host.querySelector(".k-read");
    var value = opts.value;

    function draw() {
      var u = Math.min(1, Math.max(0, (value - opts.min) / (opts.max - opts.min)));
      var A = at(0, 30), B = at(u, 30), P = at(u, 23);
      arc.setAttribute("d", u > .002
        ? "M" + A[0].toFixed(2) + " " + A[1].toFixed(2) + "A30 30 0 " +
          (u * 270 > 180 ? 1 : 0) + " 1 " + B[0].toFixed(2) + " " + B[1].toFixed(2)
        : "");
      point.setAttribute("x2", P[0].toFixed(2));
      point.setAttribute("y2", P[1].toFixed(2));
      read.textContent = opts.show(value);
    }
    function set(v) {
      value = Math.min(opts.max, Math.max(opts.min, v));
      draw();
      if (opts.onChange) opts.onChange(value);
    }
    draw();

    // Dragging is relative, as Chimera's own encoder does it: up or to the right raises the value,
    // and holding Shift makes it finer.
    var drag = null;
    host.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      host.setPointerCapture(e.pointerId);
      host.classList.add("turning");
      drag = {x: e.clientX, y: e.clientY, from: value, id: e.pointerId};
      e.preventDefault();
    });
    host.addEventListener("pointermove", function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var moved = (e.clientX - drag.x) - (e.clientY - drag.y);
      // a full sweep takes most of the screen's height, not a flick: 220 pixels end to end,
      // and four times finer with Shift held
      set(drag.from + moved / (e.shiftKey ? 880 : 220) * (opts.max - opts.min));
    });
    function done() { drag = null; host.classList.remove("turning"); }
    host.addEventListener("pointerup", done);
    host.addEventListener("pointercancel", done);
    host.addEventListener("lostpointercapture", done);
    // the wheel, for anyone who would rather scroll it
    host.addEventListener("wheel", function (e) {
      e.preventDefault();
      set(value - Math.sign(e.deltaY) * (opts.max - opts.min) / 50);
    }, {passive: false});

    return {set: set, get: function () { return value; }};
  };
})();
