# How a song is made

One command does everything that can be done for a song:

    python tools/make-song.py jolene          one song
    python tools/make-song.py dare jolene     a few
    python tools/make-song.py --all           every song in the store

It looks at what the song actually has, does whatever that allows, and says what it did and what is
still missing. Everything below is what it is doing underneath, and why.

## Two halves, and neither is enough

A song is made out of two kinds of knowledge. They come from different places and they cannot stand in
for each other.

**The sheets know the song.** Which syllable falls on which beat, how a word is split for singing, and
what note it is sung on. No machine hears those reliably, so they are read off the paper by hand. This
is the only half that can feed the Chimera voice, and the only half whose timing is exact.

**The recording knows the night.** The tempo the band actually played, as against the tempo the
publisher printed. The key you *hear*, which on a capoed guitar is not the key the sheet is written in —
Jolene is written in C#m with a capo at the 4th fret, and sounds in F minor. And the chords as they were
really played, rather than as a chord site simplified them.

That second half matters because of where it goes. What reaches Logic is the **key** on channel 16, the
**chords** on channel 15 and the **drum beat** on channel 10, and the tempo drives the clock. So a chart
made from the sheets alone is not enough for the night, and a chart made by listening alone can never
sing.

Nothing found by listening outranks a person. A line in the head of `vocals.song` is a decision and beats
anything that was measured. Delete a measurement and it is found again; a decision, once lost, is gone.

## What a song's folder holds

    songs/<id>/input/     what came from outside
        info.txt              the artist and title, and a line for each file that is here
        vocals.pdf            the sung melody in notes          -> output/vocals.song
        lyrics chords.pdf     the chords over the words         -> output/chords.txt
        backing vocals.pdf    kept, but nothing reads it yet
        <anything>.mp3        the recording

    songs/<id>/output/    everything made from that
        vocals.song           the song file, written BY HAND from vocals.pdf
        chords.txt            the chord bars, written BY HAND from lyrics chords.pdf
        heard.txt             what the recording says: key, tempo, time, bars, chords
        songbook.txt          this song's karaoke chart
        text.png + places.json    the words to scroll behind the singer
        lyrics chords.png     the whole chords page as one tall picture, to read

The folder's name is the id, so nothing inside it repeats the id. `input/info.txt` is the song's note
about itself: `make-song.py` writes it again from what is actually in the folder, so one short file says
what can be made for this song.

## The steps, in order

**1. The note.** `info.txt` is written again from what is in `input/`. Anything typed in by hand — a
corrected artist or title — is kept.

**2. Listening**, if there is a recording. What it listens for depends on whether the sheet has been
read yet:

| | what runs | what it writes |
|---|---|---|
| the sheet has been written out | beat and chords only | `heard.txt` |
| it has not | beat, chords, **and the words** | `heard.txt` and a placeholder chart |

The first is quick and needs two small models. The second separates the vocal and transcribes it, which
needs about 3 GB of model weights and takes minutes a song. It hears 40-88 % of the words, writes whole
words with no syllable splits, and finds no melody — so that chart can be sung from tonight, but it
cannot reach Chimera and it is meant to be replaced.

**3. The hand step, and nothing here can do it.** If `vocals.pdf` is there but `vocals.song` is not, the
run stops and says so. The notation has to be looked at and written out a bar at a time; no reader turns
a scan of music into notes, and a guess would break the rule that timing comes only from the sheet.

    /chimera-song jolene          ask Claude to read the sheets and write the two files
    python tools/make-song.py jolene    then this finishes the song

The method is the one in `TRANSCRIBE-SONGS.md`: the pages are looked at and written out as
`output/notes.txt`, and `tools/transcribe.py <id>` turns that into `output/vocals.song` and
`output/chords.txt`. It is refused unless every bar adds up.

**4. The chart.** `song-to-songbook.py` puts the song file and the chord file together into
`output/songbook.txt`.

This is where the sheet enters, and it is easy to miss. There is no step in the pipeline that *reads* a
sheet, because reading it is the hand step above. For a song already transcribed, the reading happened
once, perhaps months ago, and all the pipeline ever sees is the two files that came out of it. So the run
names them as it goes — how many bars and syllables the song file holds, and which PDF each came from —
rather than letting the sheet half pass by unmentioned. The key comes from the first of these that exists:

    --key on the command line  >  the song file's own  key:  line  >  heard.txt  >  worked out from the chords

The last is a guess and is often wrong: the chords of Dare are G and B flat, which spell G major on their
own, though the song is in G minor. That is why a key belongs in the song file's head, where making the
chart again cannot lose it. If the recording disagrees with the sheet about the tempo, the run says so
and says how many seconds of drift it costs — but changes nothing, because the tempo in the head is a
decision too.

**5. The pictures.** `make-lyrics.py` draws the words to scroll and the page to read. A song with no song
file yet gets only the readable page, from `pdf-to-png.py`.

**6. The library.** `songs/karaoke-songs.txt` is every song's chart, one after another, made again from
the song folders. Never edit it by hand. Reload the karaoke player's page and the new songs are there: it
fetches the library itself.

## Where it all ends up

| | reads | needs |
|---|---|---|
| the karaoke player | `songs/karaoke-songs.txt` | a chart, however it was made |
| the Chimera tab | `songs/<id>/output/vocals.song` | the sheet, read by hand |
| Logic | the player's MIDI: key on 16, chords on 15, drums on 10 | the key and tempo, which the recording knows best |

## Running it

Making a song from its sheets needs nothing but Python 3.11 or newer. Drawing the pictures needs
`pymupdf` and `pillow`. Only the listening needs more: it carries its dependencies inside it and wants
`uv`, which installs them into a throwaway environment and fetches its own Python 3.12, because the
models it uses have no builds for newer ones.

    winget install astral-sh.uv        # Windows
    brew install uv                    # macOS

Nothing is installed into the system Python, and nothing lands in the repo.

## Where the store stands

44 songs. Every song with both sheets, 23 of them, has been transcribed and can be sung by Chimera.
Two have a chords page only (Jag ska fånga en ängel and Livet är en fest) and are waiting for a
`vocals.pdf`. Two have a recording alone. The rest have only a chart, brought in from the older player,
and reach only the karaoke player.
