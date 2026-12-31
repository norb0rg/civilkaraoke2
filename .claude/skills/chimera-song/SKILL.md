---
name: chimera-song
description: Write a Chimera song file from a song's vocals PDF and "lyrics chords" PDF, and turn it into an entry in the karaoke songbook. Use when the user asks to add, transcribe, prepare or convert a song, to write a chord file, or asks why a song will not load in the Chimera tab or the karaoke player.
argument-hint: "<song-id>"
---

Two pages read the same songs, and a song file feeds both:

- the **Chimera tab** (`pages/KaraokePlayer2.html`) reads `songs/<id>/output/vocals.song` through
  `server/serve.py` and sings it, alongside the song's own recording;
- the **karaoke player** (`pages/KaraokePlayer.html`) reads `songs/karaoke-songs.txt`, the library, which is
  every song's `output/songbook.txt` one after another; `tools/song-to-songbook.py` writes a song's chart
  from its song file plus its chord file, then makes the library again.

`tools/listen.py` and `tools/listen-radio.py` are the other way in: they listen to a recording.
They reach only the karaoke player, they hear 40-88 % of the words, and they write whole words with no
syllables, so they can never feed Chimera. Use them only when there is no sheet.

**Timing comes only from the sheet, never from a recording** — the user's rule.

**How to transcribe is settled by `TRANSCRIBE-SONGS.md` at the root of the repo** — the user's rule. Read it
first and follow it. Write `songs/<id>/output/notes.txt` in its format, then run

    python3 tools/transcribe.py <id>

which checks every bar and writes `vocals.song` and `chords.txt`. Steps 1 and 2 below describe those two
files, which is still useful for reading them and for the older songs that have no `notes.txt`; they are no
longer how a new song is written. Steps 3 and 4 are unchanged.

## The song's folder

One folder per song under `songs/`, named by the song's **id** — lowercase with dashes (`dare`, `my-way`,
`ha-det-kul`). The folder's name *is* the id, so nothing inside it repeats the id. Two halves: `input/` is
what came from outside, `output/` is everything written here.

| File | What it is | Needed |
|---|---|---|
| `input/info.txt` | `artist:` and `title:`, one per line | yes |
| `input/vocals.pdf` | the sung melody in notes, lyrics underneath (Ultimate Guitar "chords vocals") | to write the song file |
| `input/lyrics chords.pdf` | chord names above the words, in typewriter text (Ultimate Guitar "karaoke" page) | to write the chord file |
| `input/<anything>.mp3` | the recording | optional, and only for listening by ear |
| `output/notes.txt` | the transcription, written by hand from both PDFs | for a new song |
| `output/vocals.song` | the song file, made from `notes.txt` (by hand in older songs) | for the Chimera tab |
| `output/chords.txt` | the chord bars, made from `notes.txt` (by hand in older songs) | for the karaoke chart |
| `output/songbook.txt` | the karaoke chart, made by `tools/song-to-songbook.py` | made, never written by hand |
| `output/text.png` + `places.json` | the scrolling words, made by `tools/make-lyrics.py` | optional |
| `output/lyrics chords.png` | the whole chords page as one tall picture | optional |

Both pictures are **white ink on nothing**, to sit on the dark screen everything here is shown on. Opened
in a viewer that puts them on white they look blank. That is the picture being right, not broken.

A song that has no folder yet needs one: `input/` and `output/`, with `input/info.txt` written first, so
that the id is settled before anything is transcribed.

**Check what each PDF really is before trusting its name.** The user's downloads are often labelled the
wrong way round — in `songs/dare/input/` the file called "(chords)" was the notation and "(karaoke)" was the
lyrics page. Go by what is inside, rename to the names above, and tell the user what was renamed.

## Reading the sheets

The PDFs are scans: pictures, with no fonts and no text inside. Nothing can be extracted; they have to be
looked at.

**Start with the whole chords page in one picture**, which saves rendering it a piece at a time while
writing the chord file:

    python tools/pdf-to-png.py <id>              songs/<id>/output/lyrics chords.png

It trims the margins and stacks the pages, so three sheets of mostly nothing become one readable strip.
It needs nothing but the PDF, so it works before a song has been transcribed at all. (Once the song has a
song file, `make-lyrics.py` makes this same picture as part of its own run — see step 4.)

For the notation, which has to be read a bar at a time, `sheet.py` beside this file renders any part of a
page as big as needed:

    python .claude/skills/chimera-song/sheet.py songs/my-way/input/vocals.pdf 0 --y .15 .27 --zoom 4.5 --out sys1.png
    python .claude/skills/chimera-song/sheet.py songs/my-way/input/vocals.pdf 0 --x .25 .46 --y .16 .26 --zoom 18 --out bar2.png

One staff system at `--zoom 4.5` shows the bar numbers, the lyrics and the rhythm. A pitch, or an eighth
rest (one hook) against a sixteenth rest (two), needs one bar at `--zoom 12` or more. Expect two or three
crops per bar. Write the picture into the scratchpad, not the repo.

Read the lyrics by their **x position**, not by their order: a note with no syllable above it is a hold
(`~`), and a syllable can belong to the bar after the one it looks nearest to.

## 1. Write the song file

`songs/<id>/output/vocals.song`, note by note from `input/vocals.pdf`.

- Head first: `title`, `artist`, `bpm` (the sheet's tempo mark), `time`, `bars` (the sheet's own bar count).
  Then sections in `[ ]`.
- `key:` if the key is known, such as `key: Gm`. The chart is made again from this file whenever anything
  changes, so a key the chords alone would get wrong belongs here and not in a `--key` on the command line.
- `beat:` the drum beat the karaoke player sends to Logic on channel 10. **Every song has one**, also
  when its record has drums already, so choose what suits the song: `rock`, `ballad`, `disco`, `shuffle`,
  `bossa`, `rumba` for 4/4, `waltz` and `waltzrock` for 3/4. Left out, it is `rock` in 4/4 and `waltz`
  in 3/4. Do not write `none` unless the user asks for it.
- `word/beats/note` is a syllable, its length in quarter notes, and its note: `Take/.5/D#3`.
- `cur-/.5/D4` joins to the next syllable. `~/.5/B3` holds the syllable before on a new note. `_/1` is a
  rest. `|` ends **every** bar. `{3/4}` changes the time signature from that bar on.
- **Ultimate Guitar vocal sheets are guitar notation: they sound an octave lower than written.** Write every
  note an octave down, and say so in a `#` comment on the first line, as the other songs do. Checked on
  2026-12-30 against Dare: bar 1 is written on the middle line, B flat 4, and the song file that was made
  from that sheet has it as B flat 3. Still worth a sanity check against the recording on a new sheet —
  a whole song an octave out is an easy mistake and a quiet one.
- Words the sheet hides or cuts off come from `lyrics chords.pdf`, and are spelled the way that page spells
  them. Say what was done in `#` comments.
- `track:`, `track vocals:` and `sheet:` only if those files are there. `track start:` is the second in the
  recording where bar 1 falls: work it out and write it in, and say how it was arrived at. The user corrects
  it by ear only if something sounds off, so an estimate that is close is better than leaving it out.

It is refused unless every bar adds up, which catches arithmetic but not a wrong pitch:

    python -c "import sys; sys.path.insert(0,'chimera'); import song; print(song.load(song.song_file('<id>'))['beats'])"

Pitch feeds only Chimera's singing and its falling-note guide. `tools/song-to-songbook.py` never reads it — the
songbook entry depends on the words, their syllable splits and their beats, and on nothing else.

## 2. Write the chord file

`songs/<id>/output/chords.txt`, from `input/lyrics chords.pdf`, bar by bar, as many bars as the song file
has:

    # My Way, from lyrics chords.pdf
    [Verse 1] | D | D | Dmaj7 | D/C |
              | B7 | Em | Em A7 | - |     two chords share a bar; - carries the one before on

`[sections]` and `#` comments are ignored and are only there to read by. `N.C.` is a bar meant to have no
chord. The reader says which bar is wrong and how many it counted, so fix the count against the sheet's
bar numbers rather than guessing.

## 3. Into the songbook, and into the browser

    python tools/song-to-songbook.py <id>
    python server/serve.py

The song is named by its id alone: its song file and its chord file are both found in its own folder. It
writes `songs/<id>/output/songbook.txt` and then makes the library, `songs/karaoke-songs.txt`, again from
every song's chart — so running it twice on the same song simply replaces that song, and nothing has to be
found and edited inside the library. `server/serve.py` opens the page: the karaoke player for the songbook
(Open songbook, then Add new songs), and the Chimera tab for the song file itself.

The key is taken from the song file's `key:` line, or worked out from the chords when there is none. If it
comes out wrong, put the right one in the song file rather than passing `--key`, so that it survives the
next time the chart is made.

## 4. The sheet pictures

    python tools/make-lyrics.py <id>

One command, three files in `songs/<id>/output/`: `text.png` and `places.json`, the words white on
nothing with the place of every word, which the stage scrolls behind the singer; and `lyrics chords.png`,
the page itself, trimmed and stacked, to read. The PDF it uses is the one named in the song file's
`sheet:` line, so no path has to be given. `--no-page` leaves the readable picture out; `--no-pdf` sets the
words in type instead of reading the PDF, and then no readable picture is made, because a picture of
type set from the song file would say nothing the song file does not already say.

So preparing a song fully is two commands — the chart, then the pictures — and neither has to be told
where anything is.

## What it refuses, and why

- **"N bars, but the song file has M"** — the chord file's `|` count. Every bar needs one, even an empty
  bar written `| - |`.
- **"bar N has X beats, not Y"** — the song file's arithmetic, with the line number.
- **"The bars are not all the same length"** — `tools/song-to-songbook.py` needs one time signature for the whole
  song. A song with a `{2/4}` bar in it (Dare has one at bar 78) cannot go through as it is; the user has to
  decide what to do about that bar.

Nothing is committed unless the user asks.
