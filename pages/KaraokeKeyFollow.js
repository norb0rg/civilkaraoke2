/*
  KARAOKE KEY FOLLOW  -  Logic Pro Scripter (MIDI FX)
  Paste the SAME script on every track and set "Track role" and "Play channel".

  MIDI channels
    1   topline synth            role: Play in key
    2-7 hex guitar (one channel per string)   role: Play in key, Play channel "2-7 (hex guitar)"
    8   chord synth              no script; MIDI In Channel 8
    9   bass + rhythm synth      no script; MIDI In Channel 9
   10   drums, from the player   role: Play as is
   15   chords, from the player  (steers the scale; silent)
        some songs send a bass line here instead, one note at a time: it does not steer, only the key does
   16   song key, from the player (steers the scale; silent)

  Channel 16 also accepts a normal MIDI keyboard as a manual backup:
    a note below middle C (MIDI 60) = that major key
    middle C or above               = that minor key
*/

var KEY_CH = 16, PLAYER_CHORD_CH = 15;

var NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
var KEYS = [], CHANNELS = [];
for (var k = 0; k < 24; k++) KEYS.push(NAMES[k % 12] + (k < 12 ? " major" : " minor"));
for (var c = 1; c <= 15; c++) CHANNELS.push(String(c));
var PLAY_CHANNELS = CHANNELS.concat(["2-7 (hex guitar)"]), HEX = 16;

var PluginParameters = [
  { name: "Track role", type: "menu", valueStrings: ["Play in key", "Mic", "Play as is"], defaultValue: 0 },
  { name: "Play channel", type: "menu", valueStrings: PLAY_CHANNELS, defaultValue: 0 },
  { name: "Song key", type: "menu", valueStrings: KEYS, defaultValue: 0 },
  { name: "Follow chords from", type: "menu", valueStrings: ["Karaoke player", "Chord synth", "Nothing (key only)"], defaultValue: 0 },
  { name: "Chord synth channel", type: "menu", valueStrings: CHANNELS, defaultValue: 7 },
  { name: "Allowed notes", type: "menu", valueStrings: ["Key, bent to the chord", "Chord notes only"], defaultValue: 0 },
  { name: "Block pitch bend", type: "checkbox", defaultValue: 1 },
  { name: "Pitch Correction Root", type: "target" },
  { name: "Root menu offset", type: "lin", minValue: 0, maxValue: 11, numberOfSteps: 11, defaultValue: 0 },
  { name: "Held notes", type: "menu", valueStrings: ["Move to the new chord", "Move only if they clash", "Stay"], defaultValue: 0 },
  { name: "In Key Chimera", type: "menu", valueStrings: ["Play", "Silent"], defaultValue: 0 }
];

// ---------- state ----------
var IN_KEY = 0, MIC = 1, AS_IS = 2;
var role = IN_KEY, playCh = 1, source = 0, synthCh = 8, chordOnly = false;
var blockBend = true, rootOffset = 0;
var songKey = 0;          // 0-11 major, 12-23 minor
var rootDirty = true;     // mic: Root must be sent to Pitch Correction
var showDirty = false;    // "Song key" menu must be refreshed
var chordHeld = {};       // pitches held right now -> time pressed
var stale = false;        // some notes of the current chord have been let go
var chord = {};           // pitch classes of the current chord; kept after release
var playing = {};         // played key (channel and pitch) -> { pitch, out, velocity, channel }
var heldMode = 0;         // 0 move to the new chord, 1 move only if they clash, 2 stay
var muteInKey = false;    // silent while the karaoke player is in Key Chimera (the keyboard then plays Chimera)
var inKeyMode = false;
var chordAt = 0;          // when the last chord note came in; 0 = nothing to do
var lastChord = "";       // the chord that held notes were last moved to
var sounding = {};        // sounding pitch -> number of keys holding it

var MAJOR = [0, 2, 4, 5, 7, 9, 11];

// ---------- key ----------
// Natural minor uses the notes of the major key three semitones up.
function parentMajor(key) { return key < 12 ? key : (key - 12 + 3) % 12; }

function clearChord() { chordHeld = {}; chord = {}; stale = false; }

function setKey(key) {
  if (key === songKey) return;
  songKey = key;
  clearChord();
  chordAt = Date.now();
  rootDirty = true;
  showDirty = true;
}

// ---------- chord ----------
function isEmpty(o) { for (var x in o) return false; return true; }

function chordChannel() { return source === 0 ? PLAYER_CHORD_CH : source === 1 ? synthCh : 0; }

function fromHeld() {
  chord = {};
  for (var p in chordHeld) chord[p % 12] = true;
}

// A chord lasts until the next one starts, so gaps between chords don't matter.
// If chords overlap, the old one goes when it is let go: its notes were
// pressed clearly earlier (over 120 ms) than the ones still held.
function chordNote(pitch, on) {
  var now = Date.now();
  if (on) {
    chordHeld[pitch] = now;
    if (stale) { fromHeld(); stale = false; }
    chord[pitch % 12] = true;
    chordAt = now;
    return;
  }
  var since = chordHeld[pitch];
  if (since === undefined) return;
  delete chordHeld[pitch];
  stale = true;
  for (var p in chordHeld) if (chordHeld[p] - since > 120) { fromHeld(); stale = false; return; }
}

// One note on its own is a bass line and not a chord. It must not steer: held notes would jump after the bass.
function harmony() {
  var n = 0;
  for (var x in chord) n++;
  return n > 1 ? chord : {};
}

// ---------- allowed notes ----------
function allowedNotes() {
  var ok = [], i, chord = harmony();
  for (i = 0; i < 12; i++) ok.push(false);
  if (!(chordOnly && !isEmpty(chord))) {
    for (i = 0; i < 7; i++) ok[(MAJOR[i] + parentMajor(songKey)) % 12] = true;
    // A chord note outside the key is added, and the scale notes a semitone
    // either side are dropped: G# replaces G and A over E major in A minor.
    for (i = 0; i < 12; i++) {
      if (chord[i] && !ok[i]) {
        if (!chord[(i + 11) % 12]) ok[(i + 11) % 12] = false;
        if (!chord[(i + 1) % 12]) ok[(i + 1) % 12] = false;
      }
    }
  }
  for (i = 0; i < 12; i++) if (chord[i]) ok[i] = true;
  return ok;
}

function snap(pitch) { return nearest(pitch, allowedNotes()); }

function nearest(pitch, ok) {
  for (var d = 0; d < 12; d++) {
    if (pitch - d >= 1 && ok[(pitch - d) % 12]) return pitch - d;
    if (pitch + d <= 127 && ok[(pitch + d) % 12]) return pitch + d;
  }
  return pitch;
}

// ---------- notes ----------
function sendOff(pitch, channel) {
  var off = new NoteOff();
  off.pitch = pitch;
  off.velocity = 0;
  off.channel = channel;
  off.send();
}

// The six strings can hold the same pitch, so keys are told apart by channel too.
function keyId(event) { return event.channel * 128 + event.pitch; }
function outChannel(event) { return playCh === HEX ? 2 : event.channel; }
function isMine(channel) { return playCh === HEX ? channel >= 2 && channel <= 7 : channel === playCh; }

function release(played, channel) {
  if (playing[played] === undefined) return;
  var out = playing[played].out;
  delete playing[played];
  sounding[out]--;
  if (sounding[out] <= 0) { delete sounding[out]; sendOff(out, channel); }
}

function press(event) {
  var played = keyId(event), out = snap(event.pitch), channel = outChannel(event);
  release(played, channel);
  if (sounding[out]) sendOff(out, channel);   // retrigger cleanly
  sounding[out] = (sounding[out] || 0) + 1;
  playing[played] = { pitch: event.pitch, out: out, velocity: event.velocity, channel: channel };
  event.pitch = out;
  event.channel = channel;
  event.send();
}

// When the chord changes, notes still held move with it. The new note starts
// just before the old one stops, so a mono synth with glide slides between them.
function moveHeld() {
  var name = songKey + ":", ok = [], i, p, n, to, offs = [], stillOn = {}, chord = harmony();
  for (i = 0; i < 12; i++) { ok.push(!!chord[i]); if (chord[i]) name += i + ","; }
  if (name === lastChord) return;
  lastChord = name;
  if (heldMode === 2 || role !== IN_KEY) return;
  if (heldMode === 1 || isEmpty(chord)) ok = allowedNotes();
  for (p in playing) {
    n = playing[p];
    to = nearest(n.pitch, ok);
    if (to === n.out) continue;
    if (--sounding[n.out] <= 0) { delete sounding[n.out]; offs.push(n); offs.push(n.out); stillOn[n.out] = true; }
    if (!sounding[to] && !stillOn[to]) {
      var on = new NoteOn();
      on.pitch = to;
      on.velocity = n.velocity;
      on.channel = n.channel;
      on.send();
    }
    sounding[to] = (sounding[to] || 0) + 1;
    n.out = to;
  }
  // a pitch another held note has just moved to must keep sounding
  for (i = 0; i < offs.length; i += 2) if (!sounding[offs[i + 1]]) sendOff(offs[i + 1], offs[i].channel);
}

// ---------- Logic callbacks ----------
function allOff() {
  for (var p in playing) release(p, playing[p].channel);
}

function HandleMIDI(event) {
  var isOn = event instanceof NoteOn && event.velocity > 0;
  var isOff = event instanceof NoteOff || (event instanceof NoteOn && event.velocity === 0);

  if (event.channel === KEY_CH) {
    if (isOn) setKey(event.pitch % 12 + (event.pitch >= 60 ? 12 : 0));
    // controller 20: how the song is sung. 0 Regular, 1 Tuned, 2 Key Chimera, 3 Chimera
    else if (event instanceof ControlChange && event.number === 20) { inKeyMode = event.value === 2; if (inKeyMode && muteInKey) allOff(); }
    return;
  }

  if (event.channel === chordChannel() && (isOn || isOff)) chordNote(event.pitch, isOn);

  if (role === MIC || !isMine(event.channel)) return;
  if (inKeyMode && muteInKey && isOn) return;
  if (role === AS_IS) { event.send(); return; }

  if (isOn) press(event);
  else if (isOff) release(keyId(event), outChannel(event));
  else if (event instanceof PitchBend && blockBend) return;
  else if (event instanceof PolyPressure || playCh === HEX) return;
  else event.send();
}

function ProcessMIDI() {
  // wait until all notes of the chord are in
  if (chordAt && Date.now() - chordAt >= 25) { chordAt = 0; moveHeld(); }
  if (showDirty) { showDirty = false; SetParameter("Song key", songKey); }
  if (rootDirty) {
    rootDirty = false;
    if (role === MIC) {
      var t = new TargetEvent();
      t.target = "Pitch Correction Root";
      // a hair above the exact step, so Logic can't round it down to the note below
      t.value = Math.min(1, ((parentMajor(songKey) + rootOffset) % 12 + 0.05) / 11);
      t.send();
    }
  }
}

function ParameterChanged(index, value) {
  switch (index) {
    case 0: role = value; rootDirty = true; break;
    case 1: playCh = value + 1; break;
    case 2: setKey(value); break;
    case 3: source = value; clearChord(); break;
    case 4: synthCh = value + 1; clearChord(); break;
    case 5: chordOnly = value === 1; break;
    case 6: blockBend = value === 1; break;
    case 8: rootOffset = Math.round(value); rootDirty = true; break;
    case 9: heldMode = value; break;
    case 10: muteInKey = value === 1; if (inKeyMode && muteInKey) allOff(); break;
  }
}
