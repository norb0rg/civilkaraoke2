# chimera-mac

Two things in one page: the **karaoke player**, where the audience plays along without being able
to hit a wrong note, and **Chimera**, which sings a prepared song's own words as you play its
notes. Switch between them with the buttons at the top, or <kbd>k</kbd> and <kbd>c</kbd>.
<kbd>Esc</kbd> goes full screen and <kbd>Esc</kbd> again comes back; the back arrow
<kbd>&larr;</kbd> goes back a step, from a playing song to its own screen and from there to the
song list.

The karaoke night: the audience plays a synth, a guitar and an autotuned mic, and nobody
can play a wrong note. One MacBook runs it all — this player in Chrome, and Logic Pro for the
sound. The full description is in **[docs/How the karaoke setup works.pdf](docs/How%20the%20karaoke%20setup%20works.pdf)**;
this README only says how to start it and what works where.

## Start it

    python server/serve.py        # Windows
    python3 server/serve.py       # macOS

It opens http://localhost:8060 in your browser. Ctrl-C stops it. On Windows,
double-clicking `server/start.cmd` does the same thing.
Use **Chrome** — Safari cannot send MIDI without an add-on.

Double-clicking `pages/KaraokePlayer.html` opens the karaoke player on its own, which is fine for a
quick look. Everything else needs the server: Chimera reads the prepared songs over http, and the
player's songbook then belongs to one address instead of two.

## The Chimera tab

Pick one of the prepared songs, press **Play**, and its notes fall towards the line near the
bottom — play each one as it arrives. The word under each note is printed on it, so you can see
the syllable coming. The strip along the bottom is the APC Key 25's own 25 keys: the note you are
meant to be playing lights up dim green, the ones you are holding light up bright.

Press **Sound off** to turn Chimera's voice on. It then sings the song's syllables, one per key,
through this computer — no Logic and no audio interface needed, because the engine runs in the
browser. The head on the right moves with the voice. Without Sound the guide still works in full;
it just stays silent.

Plug the APC Key 25 into the computer and it is found on its own. Chimera listens to **MIDI channel 1**
only, so a keyboard set to another channel, such as the chord synth on 8, never makes it sing. The computer keyboard works too:
`a w s e d f t g y h u j k` is one octave from C4, `z` and `x` shift the octave, `space` plays and
stops. **Lead** sets how many beats ahead you can see.

The prepared songs are in the song store: `songs/<id>/output/vocals.song` — words split into
syllables with a note and a length for each, taken from the song's sheets. They are a different
songbook from the karaoke player's: that one holds chords and lyrics, this one holds a melody to
sing. Six more, brought over from the `vision` repo as examples to write by, are in
`docs/from-vision/`; the server does not offer those, because this repo has no sheets or
recordings for them.

## What you get without Logic

The player makes its own sound, so the whole thing can be tried on a laptop with nothing else
installed. In **Settings**, turn on **Sound**: the drums and the chord pads then come out of the
page itself (a synthesised kick, snare, hats and a soft triangle pad).

Working with no Logic, no MIDI and no audio interface:

- picking a song, changing key and tempo, the count-in
- lyrics colouring in one word at a time, chords above them
- the bar-by-bar chord strip the synth players read
- the drum beat and the chord pads, as sound from the page
- adding songs: *Add song* → paste a chord sheet → *Convert pasted chord sheet*
- *Tap lyric timing*: hold space on each syllable
- *Save songbook* / *Open songbook* (songs otherwise live only in the browser that added them)

Needing Logic, and therefore a Mac:

- the real instruments, and note correction on the audience synth and guitar
- the autotuned mic
- anything the Scripter script does — it only runs inside Logic

## MIDI out

The player sends the key, the chords and the drum beat to Logic over a virtual MIDI port.

| | Mac | Windows |
|---|---|---|
| Virtual port | IAC Driver, switched on in **Audio MIDI Setup** | [loopMIDI](https://www.tobias-erichsen.de/software/loopmidi.html), a named port |
| Picked in | Settings → the port list | the same list |

Pick it under Settings, then press **Send test** — a kick and a snare should reach Logic once
the drum track is armed. With no port at all the player still runs; only the MIDI goes nowhere.

Channels, so nothing collides: **1** topline synth (the only one that plays Chimera), **2–7** guitar (one per string), **8** chord
synth, **9** bass and rhythm, **10** drums, **15** chords and **16** key for the script. Keep
instruments off 15 and 16.

## Setting up Logic

In short, from the PDF:

1. Switch on the IAC Driver in Audio MIDI Setup.
2. Open the player in Chrome, allow MIDI, choose IAC Driver under Settings.
3. On the topline, guitar and mic tracks: add **Scripter**, paste in `pages/KaraokeKeyFollow.js`,
   click **Run Script**, and set *Track role* and *Play channel* per the PDF's table.
   Leave MIDI In Channel on **All** for those three.
4. Chord, bass and drum tracks: no script, MIDI In Channel 8, 9 and 10.
5. Arm (**R**) every track that should sound.

The mic track also needs Logic's **Pitch Correction** with Scale set to Major — even for minor
songs — linked to the script with *Learn Plug-in Parameter*.

## The files

| File | What it is | Runs where |
|---|---|---|
| `pages/index.html` | the two tabs | Chrome |
| `pages/KaraokePlayer.html` | the karaoke player | Chrome, Mac or Windows |
| `pages/KaraokePlayer2.html` | the Chimera tab: the 3D singer, the words, the notes over a piano | Chrome |
| `pages/KaraokeKeyFollow.js` | the note-correcting script | Logic's Scripter, Mac only |
| `server/serve.py` | serves the pages, opens the page | Python 3, either system |
| `songs/<id>/` | one folder per song: what came in, and what was made | the song store |
| `shelf/<id>/` | songs taken out of the songbook, kept in case they are wanted again | moved here from `songs/` |
| `chimera/song.py` | reads a `.song`, checks its bars, and knows the store | Python 3 |
| `chimera/web/` | Chimera's engine for the browser (wasm) and the head | served under `/karaoke/` |
| `tools/listen-radio.py` | turns recordings into songs | needs [uv](https://docs.astral.sh/uv/); `uv run tools/listen-radio.py song.mp3` |
| `pages/karaoke-form.js` | the web form bands enter songs in | the civilpolis.org server |
| `tools/karaoke-radio-setup.sh` | runs a server through Civil Radio at night | a Linux server; untested |

## The song store

Every song is one folder in `songs/`, named by the song's **id**, with two halves:

    songs/dare/input/    what came from outside: info.txt, the sheets as PDFs, the recording
    songs/dare/output/   what was made from them, and what the players read:
                         vocals.song, chords.txt, songbook.txt, sheet/

Nothing inside a song's folder repeats its id — the folder's name *is* the id. The karaoke player
reads one file, `songs/karaoke-songs.txt`, which is every song's `output/songbook.txt` one after
another; `python tools/songbook.py` makes it again from the songs themselves, so it never has to be
edited and can be thrown away at any time.

**Everything a song's folder holds is kept in Git** — what was written by hand and what was made from it,
the chart, the library and the sheet pictures alike — with one exception: the recordings, which are far
too big for it. The pictures are drawn in a few greys rather than full colour, which is a third of the
size and reads the same.

`tools/listen-radio.py` downloads a few gigabytes of models the first time (demucs, beat-this,
faster-whisper). Always check what it produces: on three English songs it got 40–88 % of the
words right on its own, and much better when given the lyrics as a text file beside the mp3.

## Changed from the kit as delivered

Only the player, only its MIDI messages, so Windows is covered as well as the Mac:

- the port is auto-picked by `/iac|loopmidi/i`, not `/iac/i` alone
- the three "no port" messages name loopMIDI and Audio MIDI Setup, and point at Settings → Sound
  as the way to hear the drums with no MIDI at all

Nothing else was touched — no timing, no note handling, no layout.

`chimera/web/` is Chimera's browser build, copied from the `vision` repo and cut down to what the
Chimera tab imports: the engine, the head, and the pronunciation dictionary. The Voice lab, the
layer app, the Pi's own stage styles and their fonts were left out — 20 MB down to 6.8 MB. There
is **no build step and no Rust**: the browser engine carries its own dictionary, so a clone of this
repo plays as it stands. (Rendering a song to an mp3 ahead of time does need the Rust singer, which
lives in the other repo.)
