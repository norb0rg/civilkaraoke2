# chimera-mac

One page with two tabs: the **karaoke player** (chords and lyrics for the audience to play along to)
and **Chimera** (a voice that sings a prepared song's own syllables as you play its notes). `README.md`
says how to start it and what works where; this file is for working on it.

    python server/serve.py        # Windows, http://localhost:8060
    python3 server/serve.py       # macOS

## Transcribing a song

**Always follow [`TRANSCRIBE-SONGS.md`](TRANSCRIBE-SONGS.md) for every song transcription** — the user's
rule, and it replaces any other way of doing it, also where the skill or another file here says otherwise.
Here the notes go in `songs/<id>/output/notes.txt`, and `python3 tools/transcribe.py <id>` runs its script
(`tools/make_song.py`) on them and writes `vocals.song` and `chords.txt`. For a song that has a `notes.txt`,
make corrections there: the other two files are made from it.

## Skills

| Skill | Use it for |
|---|---|
| `.claude/skills/chimera-song/` | Writing a song file from a song's PDFs, writing its chord file, and getting either into the Chimera tab or the karaoke songbook. Read it before transcribing anything or touching anything in `songs/`. |

It carries `sheet.py`, which renders part of a sheet PDF big enough to read the notes. The sheet PDFs are
scans with no text inside, so that is the only way to read them.

`docs/pipeline.md` is how a song is made, end to end: the two halves it is made of, the steps in
order, and where the hand step sits. Read it before changing anything in `tools/`.

`docs/what-we-built.md` is the record of what was done to this repo and why: which files came with
it, which were changed, what has been checked in a browser and what has not, and the problems that
are known and still open. Read it before deciding something here is broken.

## Where a song comes from

Every song is one folder in `songs/`, named by the song's **id**, with two halves — what came from
outside, and what we made from it:

    songs/<id>/input/    info.txt, vocals.pdf, lyrics chords.pdf, the recording
    songs/<id>/output/   notes.txt, vocals.song, chords.txt, songbook.txt, heard.txt, text.png, places.json,
                         lyrics chords.png

The folder's name is the id, so nothing inside it repeats the id. `input/info.txt` is the song's note
about itself: the artist and title, then a line for each file that came in, so one short file says what
can be made for this song. `tools/make-song.py` writes it again from what is actually there and then does
whatever that allows — it is the one command to run after putting files in a song's folder.

The two halves know different things, and **neither is enough on its own**:

- **The sheets know the song.** Which syllable falls on which beat, how a word splits for singing, and
  what note it is sung on. `input/vocals.pdf` is transcribed by hand into `output/vocals.song`;
  `input/lyrics chords.pdf` is written out as `output/chords.txt`; `tools/song-to-songbook.py` puts the two
  together into `output/songbook.txt`. This is the only half that feeds the Chimera tab, and the only one
  whose timing is exact.
- **The recording knows the night.** The tempo the band actually played rather than the one the publisher
  printed, the key you *hear* rather than the key a capoed guitar is written in, and the chords as played
  rather than as a chord site simplified them. `tools/listen.py` writes these into `output/heard.txt`, and
  `song-to-songbook.py` uses them: the key falls back to what was heard before it is guessed from the
  chords, and a tempo that disagrees with the sheet is reported with how many seconds of drift it costs.
  Because what goes out to Logic *is* the key, the chords and the tempo, **a chart made from the sheets
  alone is not enough for the night.**
- **Where there is no vocals.pdf**, `tools/listen.py` makes the whole chart by listening — words included.
  That reaches only the karaoke player: it hears 40-88 % of the words, writes whole words with no syllable
  splits, and finds no melody, so it cannot feed Chimera. `tools/listen-radio.py` is the same script for
  songs pulled from Civil Radio, kept for the radio box and not used here.

Nothing found by listening outranks a person: a line in the head of `vocals.song` is a decision and beats
anything in `heard.txt`, which is only a measurement. Delete `heard.txt` and it is found again.

Backing-vocal sheets are listed in `info.txt` when they come in, but nothing reads them yet.

The karaoke player reads **one** file, `songs/karaoke-songs.txt`: every song's `output/songbook.txt`, one
after another. It is made again from the songs themselves by `tools/songbook.py`, which every script that
writes a song calls when it has finished. Never edit it by hand and never hunt inside it for a song to
replace — change the song's own files and let it be made again.

**Timing comes only from the sheet, never from a recording** — the user's rule. The one exception is
`track start:`, which the sheet cannot know: it is where bar 1 falls in the recording, and
`tools/find-start.py` finds it by listening. It moves the whole chart and changes no beat inside it. Use the
listening scripts only where there is no sheet.

Anything a person decided rather than read off the sheet belongs in the head of the song file, not in a
command line: `key: Gm` is there because the chords alone hear Dare as G major, and `beat: disco`
because that is what suits Dancing Queen. The chart is made again from the song's files
often, and a decision kept only in a command is lost the first time it is.

**What reaches Logic** is the key (channel 16), the chords (15) and the drum beat (10) — so `key:` and
`beat:` are the two head lines that change what the night sounds like. **Every song always has a beat** —
the user's rule, also when the record has drums of its own. Pick the one that suits the song; a song file
that names none gets `rock` in 4/4 and `waltz` in 3/4. Do not write `beat: none` unless the user asks for it.

The run says when it chose the beat rather than was told. `beat: none` in the song file still means no drums
at all. The beats are `rock`, `ballad`, `disco`, `shuffle`, `bossa` and `rumba` for 4/4, `waltz` and
`waltzrock` for 3/4. Which one a song wants is a musical judgement, so it belongs in the song file with a
comment saying why, not in a command line.

Pitch is required by `chimera/song.py` but read only by the Chimera tab, for the singing and the falling-note
guide. The songbook entry depends on the words, their syllable splits and their beats, and nothing else.

## Layout

Four folders, by what a file is for: `server/` starts it, `pages/` is what the browser sees, `tools/` makes
songs, `songs/` keeps them.

| | |
|---|---|
| `server/serve.py` | the server; `/api/song/<id>` is a song file as the page wants it, `/karaoke/track/<id>/music` its recording |
| `server/start.cmd` | double-click on Windows: starts the server and opens the page |
| `pages/index.html` | the two tabs |
| `pages/KaraokePlayer.html`, `pages/karaoke-form.js` | the karaoke player; its songbook is `songs/karaoke-songs.txt` |
| `pages/KaraokePlayer2.html` | the Chimera tab: the 3D singer, the scrolling words, the falling notes over a piano |
| `pages/KaraokeKeyFollow.js` | the Logic Scripter side, for the night itself |
| `tools/make-song.py` | **the pipeline**: reads a song's `info.txt` and makes everything that song allows |
| `tools/make_song.py` | the script from `TRANSCRIBE-SONGS.md`, unchanged: notes into a song file, refused unless every bar adds up. **Not** the same as `make-song.py` above |
| `tools/transcribe.py` | runs `make_song.py` on a song's `notes.txt` and writes its `vocals.song` and `chords.txt` |
| `tools/songbook.py` | the song store from the tools' side: `info.txt`, `heard.txt`, one song's chart, and the library of all of them |
| `tools/listen.py` | listens to a recording. `--no-lyrics --no-chart` writes only `heard.txt`, for a song whose words come from its sheets |
| `tools/listen-radio.py` | the same, for songs pulled from Civil Radio; installed alone on the radio box |
| `tools/song-to-songbook.py` | a song file plus its chords, into the karaoke chart |
| `tools/make-lyrics.py` | the sheet pictures: the scrolling words, and the page as one readable PNG |
| `tools/sheets.py` | the drawing behind that readable PNG, so both scripts make the same picture |
| `tools/pdf-to-png.py` | that PNG on its own, for a song with no song file yet |
| `tools/find-start.py` | listens for the tune to find where bar 1 falls in the recording (`track start:`) |
| `tools/make-standalone.py` | one HTML file with the songs baked in, needing no server |
| `songs/<id>/` | one song: `input/` what came in, `output/` what was made |
| `shelf/<id>/` | a song taken out of the songbook, kept whole. Move the folder back to `songs/` and run `tools/songbook.py` to bring it back |
| `songs/karaoke-songs.txt` | the library the player reads, made again from every song's chart |
| `chimera/song.py` | reads a `.song` file, refuses it unless every bar adds up, and knows where everything in the store lives |
| `chimera/web/` | Chimera itself, vendored: the wasm voice engine, the renderers, `chimera-view.js` |
| `chimera/web/lab-layer/` | Chimera's own song player, vendored: the clock, the voice, `drawKeys` |
| `docs/from-vision/` | six song files brought from the `vision` repo as examples; no sheets or recordings here, so the server does not offer them |

## Running Python here

`server/serve.py`, `tools/song-to-songbook.py`, `tools/songbook.py` and `chimera/song.py` are standard
library only — nothing to install.
The two listening scripts carry their dependencies inside them (PEP 723) and want `uv`, which installs them
into a throwaway environment and picks the CPU build of torch on Linux:

    uv run tools/listen.py "songs/my-way/input/Frank Sinatra - My Way - 2008 Remastered.mp3"

`requirements.txt` spells the same set out for pip, for when `uv` is not an option. Those two scripts want
Python 3.11 or 3.12. `pymupdf` is listed there too, for reading sheets.

Write throwaway files (rendered sheet crops, test output) into the session scratchpad, never into the repo.

## House style

Both the code and its prose are written to be read by someone who is not a programmer: plain words, full
sentences in comments and docstrings, and messages that say what to do about a problem rather than only
what went wrong. `tools/song-to-songbook.py` is the model — follow it rather than introducing a terser style.

Nothing is committed unless the user asks.
