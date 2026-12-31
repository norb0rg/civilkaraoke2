# What we built, and what came with the box

This is the record of a working session on 2026-12-29 and 30. It says what this repo could do
before, what it can do now, which files are original and which were changed, and — just as
importantly — which claims have been checked in a real browser and which have not.

`CLAUDE.md` says how to work here. This file says what happened.

> **2026-12-30, later the same day: everything was moved.** The files that had been loose in the root
> are now in four folders — `server/` (the server and `start.cmd`), `pages/` (every page and the two
> player scripts), `tools/` (every script that makes a song), and `songs/`, which became a proper song
> store: one folder per song, named by the song's id, with `input/` for what came from outside and
> `output/` for everything made from it. The paths named further down this file are the old ones.
> `CLAUDE.md` and `README.md` have the new layout. What each piece *does* did not change, and the
> server was checked route by route afterwards: every page, the songbook, `/api/songs`, `/api/song/dare`,
> the vendored engine, the word strip, and byte-ranges on the recording.
>
> Three things changed in substance rather than place:
>
> - **The songbook is made, not appended to.** Each song keeps its own chart in
>   `songs/<id>/output/songbook.txt`, and `songs/karaoke-songs.txt` is all of them joined by
>   `tools/songbook.py`. Running a script twice on a song replaces that song instead of needing
>   `--again`, and nothing has to be found and edited inside the library.
> - **A song file can name its key.** Dare's chart said `Gm`, but the chords alone hear G major: that key
>   had been passed by hand on the command line and was silently lost the first time the chart was made
>   again. `key: Gm` now sits in the head of its song file, where it survives.
> - **The sheets are drawn as pictures too.** `tools/make-lyrics.py` already made the scrolling word
>   strip, which is vision's `chimera/video/sheet.py` ported to pymupdf and Pillow. It now also writes
>   `output/lyrics chords.png` — the PDF's pages trimmed of their margins and stacked into one tall
>   readable strip — so preparing a song fully never needs a separate command for it. The drawing lives in
>   `tools/sheets.py` so that `tools/pdf-to-png.py`, which does the same for a song that has no song file
>   yet, makes exactly the same picture.
> - **Twenty more songs went into the store.** Their recordings and sheets were filed by id, the sheets
>   renamed to `vocals.pdf`, `lyrics chords.pdf` and `backing vocals.pdf` after looking inside each one
>   rather than trusting its name. Eight have both sheets and can go the sheets route; one has only the
>   chords page; the rest have a recording alone.
> - **A song made from sheets was sending drums nobody asked for.** Comparing Dare's chart with the
>   kit's own Amazing Grace showed that the examples declare `{beat: waltz}` or `{beat: shuffle}` while
>   `song-to-songbook.py` never wrote a beat line at all — and the player, given none, quietly picks
>   `rock` for any 4/4 song. Dare was therefore sending a rock kit to Logic on channel 10 on top of its
>   own recording's drums. The song file can now say `beat:`, the chart always carries the line, and
>   Dare is set to `beat: none` with a comment in its head saying why, for the user to review.
>   **Reviewed and turned round the same day:** the user wants every song to have a beat, always. The five
>   songs in the library now name one, and a song file that names none gets `rock` in 4/4 or `waltz` in 3/4.
>   The player also takes a changed `beat:` into a song the browser has already saved, unless that song's
>   beat was changed by hand in the player. Checked in Chrome; not yet checked with Logic itself.
> - **Songs that have only a chart now reach the player.** It used to load only songs with a `vocals.song`;
>   now it also takes the rest from `songs/karaoke-songs.txt`. Seventeen came in that way, from a songbook
>   saved from the older player. Replacing the songbook no longer hides the songs in `songs/` for good.
>   Agony, American Boy, It Ain't Me Babe, New Light, O helga natt and Rock With You have no chords yet.
> - **Every song that has both its sheets is now transcribed.** Sixteen were done in one go with
>   `TRANSCRIBE-SONGS.md`: My Way, which had been given up earlier, is one of them. Even Flow's chart, which
>   had been made by listening, was replaced by one made from its sheets.
> - **A fourth mode in the player: Chimera.** It stands between Tuned and Key Chimera. Chimera sings the written
>   melody by himself, heard, and no keyboard is listened to. The vendored engine
>   (`chimera/web/lab-layer/core-CzoLmV_9.js`) got `singAlone` for this: it plans the syllables ahead as it
>   does when one key is held, but takes each pitch from the song and is quiet in the rests. Logic is told
>   mode 3 on controller 20, which the Scripter script already treats like Regular. The sound was recorded in
>   Chrome and measured on two songs: 67 of 71 notes were on the written pitch. Not yet tried with Logic.
> - **Two tabs, not three, and different keys.** The old Chimera tab (`pages/chimera.html`) was dropped and
>   the New player took its name, so the tabs are Karaoke and Chimera. `pages/stage.html` went with it: it
>   was an earlier try at the same screen and shared the same vendored pieces. The sixteen files under
>   `chimera/web/chimera/` that only those two used (the `audio/` voice path, `ui/singing.js`, `ui/words.js`,
>   `ui/speech.js`, `ui/skipped.js`, `song/fit.js`, `song/tunes.js`, `worklet/processor.js`, and the react
>   and zustand copies they pulled in) were deleted. The thirty-three files the player that remains needs
>   were worked out by following its imports, and every one was fetched over http afterwards to prove it is
>   still there. **Esc** now asks for full screen instead of `f`, and the **back arrow** goes back a step —
>   which is what Esc used to do inside the karaoke player.
> - **The listening scripts put songs in the store.** `tools/listen.py` makes the song's folder,
>   writes `input/info.txt` with the artist, the title and where the recording came from, copies the
>   recording in beside it, and writes the chart. `tools/listen-radio.py` does the same when it is run
>   here; installed alone on the radio box, where there is no store, it writes one flat file as before.


## The short version

The repo began as the karaoke player plus a Chimera tab that could sing a prepared song. It now
also has:

- **a way to get a song in from its sheets**, ending in both the karaoke chart and the Chimera tab;
- **a new player** that puts Chimera's own 3D singer, its scrolling words and its falling notes over
  a piano on one screen, playing along with the record;
- **a way to see the page as a user sees it** — a headless browser that loads the page, clicks it,
  reads out what the code is doing and takes a picture.

That last one matters more than it sounds. Three real bugs were found only by running the page,
and two of them would have been invisible to any amount of reading.


## What works today

Dare, by Gorillaz, goes all the way through:

    songs/gorillaz/vocals.pdf          the vocal melody, scanned
    songs/gorillaz/lyrics chords.pdf   the words with chords over them, scanned
            |
            |  transcribed by hand (the sheets are scans: no text inside them)
            v
    chimera/songs/dare.song            122 bars, 308 syllables, 120 bpm, Gm
    chords/dare.txt                    one chord line per bar
            |
            |  song-to-songbook.py
            v
    karaoke-songs.txt                  the karaoke chart
            |
            |  make-lyrics.py
            v
    sheets/dare/text.png + places.json the words as a strip, with every word's place on it

and the browser then shows it three ways: the old chart, the Chimera tab, and the new player.


## The new player

`KaraokePlayer2.html` is about 170 lines, and almost none of the work happens in it. It is glue
over three pieces of Chimera's own code, which were copied in from the `vision` repo unchanged:

| piece | what it does |
|---|---|
| `chimera/web/lab-layer/` | the song, the voice, the clock, and the falling notes over a real piano |
| `chimera/web/backdrop.js` | the words, scrolling, filling in green as they are sung |
| `chimera/web/chimera-3d.js` | the singer itself, in three dimensions, with its vocal tract moving |

The clock is the record. `lab-layer` plays the song's own mp3 through an `<audio>` element and
every screen reads its position, so the words cannot drift from the notes. Keys come in over Web
MIDI — an APC plugged into this computer works directly, with no Pi in between.

An earlier attempt drew the falling notes with `pitch()` from `chimera-view.js`. That was the
wrong function: it is the Voice lab's piano *roll*, which runs left to right with note names down
the side. The piano is `drawKeys`, inside `lab-layer`. Reading the screenshot of the mistake is
what found it.


## Original, changed, new

### Original, untouched

Everything under `chimera/web/chimera/` — the wasm voice engine, the renderers, the rig, three.js,
the fonts. `chimera/song.py`, `chimera/web/chimera-view.js`, `chimera.html`, `KaraokeKeyFollow.js`
(which is byte-for-byte the same as the `vision` repo's copy), `listen-radio.py`.

`chimera/songs/dare.song` is **also original** — it came with the repo. It was not written in this
session. It was checked against `songs/gorillaz/vocals.pdf` section by section instead, because
checking took fifteen minutes and retyping 122 bars would have taken hours. Every printed section
number matched, and an independent reading of bar 1 came out identical to it.

### Changed

**`serve.py`** — the most changed file, and the one where the worst bug lived.

- Was `socketserver.TCPServer`, which answers **one request at a time**. The moment a song started,
  the browser held that one connection open for the whole recording and everything else froze: the
  words, the song list, the sheet. Now a `ThreadingTCPServer`. This would have failed on the night.
- `/karaoke/track/<id>/music` serves the song's own recording from `songs/<folder>/`, found by the
  title in `info.txt`, with byte ranges so the browser can move through the song. Without this the
  player has no clock at all and nothing moves.
- `/karaoke/sheet/<id>/` serves the scrolling words that `make-lyrics.py` makes.
- `/karaoke/song/<id>` and `/karaoke/api/songs` are the names `lab-layer` asks for; they answer the
  same as `/api/song/<id>` and `/api/songs`.
- `/api/songs` now also says, per song, whether it has a recording and whether it has words, so a
  song that is not ready can say what it wants rather than quietly failing.

**`KaraokePlayer.html`** — songs used to arrive only through Settings and an "Add new songs"
button, so a freshly built song did not appear. It now brings in `karaoke-songs.txt` by itself,
adding only songs it does not already have, and leaving your own edits alone.

**`index.html`** — a third tab, **New player**. (It became the Chimera tab itself on 2026-12-30,
when the old one was dropped; see the note at the top of this file.)

**`chimera/songs/`** — six songs that came vendored from another repo (agony, american-boy,
it-aint-me-babe, new-light, o-helga-natt, rock-with-you) were moved out of the way. They are kept,
but were never offered by the server: only the user's own songs should appear. They are now in
`docs/from-vision/`, outside the song store altogether, because this repo has no sheets and no
recordings for them — they are there as examples of how a song file is written.

### New

| file | what it is |
|---|---|
| `KaraokePlayer2.html` | the new player described above |
| `song-to-songbook.py` | puts a `.song` file and a chord file together into a karaoke chart |
| `make-lyrics.py` | turns `lyrics chords.pdf` into the scrolling word strip |
| `make-standalone.py` | writes the songs into a copy of the chart player, to keep as one file |
| `listen.py` | listens to a recording and writes a chart, for songs with no sheet |
| `chords/dare.txt` | Dare's chords, one line per bar |
| `sheets/dare/` | Dare's word strip and the place of every word on it |
| `.claude/skills/chimera-song/` | how to read a sheet and write a song file; carries `sheet.py` |
| `CLAUDE.md` | how to work in this repo |
| `requirements.txt` | what the listening scripts need |
| `start.cmd` | starts the server and opens the page |
| `docs/transcription-notes.md` | notes taken while reading the sheets |

`chimera/web/lab-layer/core-CzoLmV_9.js` has one change of ours since: `TOPLINE`, which makes Chimera
listen to MIDI channel 1 only. Copying the file in from `vision` again would lose it.

Copied in from `vision`, otherwise unchanged: `chimera/web/lab-layer/`, `backdrop.js`, `chimera-3d.js`,
`live.js`, `singer.html`. `singer.html` is kept for reference only — it is bound to the Pi's API,
its pre-sung audio and its video stream, and is not reachable from the tabs.

`stage.html` was an earlier attempt at the same screen, kept but not on the tabs. It was dropped on
2026-12-30 along with the old Chimera tab, which it shared its vendored pieces with.


## Three bugs that only running it could find

**The server answered one request at a time.** Described above. Reading the code would not have
shown it, because nothing is wrong with the code until something holds a connection open.

**The player had no clock.** `lab-layer`'s position *is* the `<audio>` element's position, and the
recording was not being served, so `play()` was rejected and nothing moved. The symptom — words
piling up and ignoring the beat — looked like a timing bug in the drawing.

**A voice name was invented.** The engine knows `male` and `female`; the code asked for `alto`.
The 3D singer died with `engine model: body: data did not match any variant of untagged enum Wire`,
which says nothing about voices at all. There is a Woman/Man picker now.

Also: the 3D singer needs an import map for the bare name `three`, exactly as `singer.html` has.


## What has been checked, and what has not

**Checked in a real browser**, by loading the page, clicking Play and reading the state back:
the song loads; the clock runs (2.6 s, then 6.7 s, four seconds apart); the words scroll and fill
in green in time; the syllables fall onto the right keys; the 3D singer draws. A picture was taken
each time and looked at.

**Not checked at all:** anything to do with Logic. `KaraokeKeyFollow.js` was not opened this
session. Nothing has been played through Logic, and no claim is made that it works.

**Not checked:** sound. The browser was driven without a working audio device, so the voice was
never heard. Everything up to the moment of making a sound is known to work.


## Known problems, worst first

**Dancing on My Own has a sheet and a recording from two different performances, and its tempo is
provisional.** Both PDFs in `songs/dancing-on-my-own/input/` are the Calum Scott cover — the notation
is headed "OFFICIAL DANCING ON MY OWN CHORDS & TABS by Calum Scott" and the chords page says
"Capo: 1st fret, Key: Db" — while `input/Robyn - Dancing on My Own.mp3` is Robyn's original, which
listening measured at key B, 116.9 bpm, 136 bars. The sheet is 120 bars at 113. So the song file
describes one performance and the recording beside it is another: the falling notes and the words are
right for the sheet, and playing that mp3 underneath them will not line up.

Asked to decide, the user chose to go on with what is in the folder, and to **assume the recording's
tempo for now** — `bpm: 116.9` is written in the head of `output/vocals.song` in place of the sheet's
113, with a comment saying so. **That number is expected to need fixing.** Only the tempo was taken
from the recording; every beat position is still the sheet's, which is the project's rule.

Settling it properly means deciding which performance this song is for, and then either putting a
Calum Scott recording in `input/` and finding `track start:` against it, or finding Robyn sheets and
transcribing again. Until then the song is usable for a band playing live off the chart — the key and
the chords reach Logic and nothing depends on the record — and not usable for playing along to.

**Dare has no `track start:`.** The chart's bar 1 and the recording's bar 1 are not the same
moment, so the falling notes sit slightly ahead of or behind the record. Two attempts to find the
offset by measurement both failed, and the second one failed usefully: matching the chart's own
rhythm against the recording scores almost exactly the same at shifts one second apart, because
the intro chant repeats every bar. **It has to be set by ear.** Put `track start: <seconds>` in the
head of `chimera/songs/dare.song`; `chimera/song.py` already reads it. What is known: the recording
is 245.0 s, the chart is 243.0 s, and the record really is 120 bpm, so the offset is small — under
a second or two, not ten.

**Bar 78 is in 2/4 and the player cannot draw it.** `KaraokePlayer.html` works out one bar length
for the whole song. `song-to-songbook.py` fills the short bar out to 4/4 and says so, which keeps
the chart honest with itself but leaves it two beats behind the record from bar 78 to the end —
about one second. Free-running that is invisible. Against Logic it is not. Fixing it properly
means teaching the chart and the player per-bar lengths.

**The sixteen songs transcribed on 2026-12-30 have not been heard by anyone.** They were read off the
sheets by eye with the method in `TRANSCRIBE-SONGS.md`. Every bar adds up and every song opens in Chrome,
but that does not prove that a note or a word is the right one. What was guessed in a song is written at
the top of its `output/notes.txt`; listen to those bars first. Always on My Mind was brought in from
another chat and its sheets were not read again here. Even Flow and I Will Always Love You have short bars
that were filled out, so they fall behind the record; both are now in `shelf/`.

**Eight songs were taken out of the songbook on 2026-12-30**, after they were tried by people: Wuthering
Heights, Dancing Queen, Once in a Lifetime, I Will Always Love You, Baba O'Riley, Anemone, Sweet Caroline and
Even Flow. They are whole in `shelf/`. The server lists them at `/karaoke/api/shelved`, and the player takes
each one out of the browser's saved songbook once. To bring one back, move its folder to `songs/` and run
`python3 tools/songbook.py`. What worked was well-known songs with few chords, changing slowly, in one steady
metre; what failed had long instrumental parts, many chords or a metre that changes.

**Five more songs were transcribed late on 2026-12-30:** Let It Be, Come Together, 360, Baby One More Time and
What Makes You Beautiful. Nobody has heard them yet. What was guessed is at the top of each `output/notes.txt`.
From the same batch, Sweet Child O' Mine was left out (24 bars before the first word, 14 chords).

**Party 4 U and Take Me Out followed on the user's word**, also not heard yet. Party 4 U is complete. Take Me Out
is cut: a chart has one tempo and the song falls from 143 to 107, so the chart starts at bar 38 of the sheet, on
the main riff, and the opening ("So if you're lonely") is not in it. A full recording will therefore not line up
with bar 1 unless `track start:` is set to where that riff begins.

**Seven songs came on 2026-12-31** and nobody has heard them yet: Someday, Last Nite, Baby I Love You, Reptilia,
Suspicious Minds, I Wanna Be Adored and Song 2. Three are shortened: Reptilia and I Wanna Be Adored start eight bars
before the first word, and Suspicious Minds leaves out the slow part in the middle, where the tempo falls to 72.
Song 2's chords are a semitone lower than its chords page, which prints the shapes of a guitar tuned down. Can't Stop
was left out: its vocals.pdf is the guitar part with the words under it, so there is no melody to read.

**Eighteen more came the same day**, and nobody has heard these either. Every bar adds up, and all of them open in the
player with a melody and a beat. Each song's `output/notes.txt` says at the top what was decided by hand.

- **Whole, or as good as:** Valerie, Tears Dry On Their Own, Lovefool, Rocket Man, Murder On The Dancefloor, Lush Life,
  and Fame Is A Gun (without one half bar that only holds the end of a note).
- **Only bars without singing were left out:** Stronger, Believe, Can't Get You Out Of My Head, Instant Crush,
  There Is A Light That Never Goes Out, Judas (one shout went too) and Hotline Bling.
- **Shortened more than that:** Heaven Is A Place On Earth (fewer repeats at the end, and three half bars joined with the
  next bar, so "earth" is held two beats less there), SOS (a shorter intro), One More Time (whole eight-bar rounds, some with
  lines that are sung again elsewhere) and Heart Of Glass (shorter instrumental
  parts, and its "la da da" ending twice instead of seven times).
- **One tempo and one key for each song.** SOS starts at 116 on its sheet and is 122 here all the way. Lovefool's
  slow-down in the last two bars is not there. The last chorus of Heaven goes up a tone, and Lovefool's chorus is in
  A major, but the key sent to Logic stays the same.
- **Capo or another tuning:** Instant Crush, SOS and There Is A Light are printed for a guitar with a capo
  or another tuning. The chords and the tune are written here so that they fit each other.
- **Another key than the page says:** Instant Crush is in A# minor, not F, and One More Time is in D, not G.
- **Spoken and rapped parts have no pitch on the sheet**, so in Stronger, Judas and Tears Dry they were given one.

**A song can have a bass line instead of chords.** `{bass: start-end-note,...}` in a chart, in beats and MIDI
notes like `{melody:}`, goes to Logic on channel 15 one note at a time, and that song's chords are then only shown
on the screen. Twenty-six songs have it. The first six were Shadowman, Clown, Evolution, Vem ska ta hand om disken, Make up
Your Mind and Ängel i taket. Their charts were made by listening to the recordings, in another chat, so there is no
sheet behind them. The last five came in one file, `Bass batch 1 songbook.txt`. Clown also has a song file from an
earlier system. A song file cannot hold a bass line, so the player uses Clown's chart instead. Do not run
`tools/song-to-songbook.py clown`: it would write over that chart. The chart it had before is beside it.

**Twenty more bass-line songs came on 2026-12-31**, from the other chat's `All bass songs songbook.txt`: from (Jesus) Take
the Wheel to Work for Free. Each folder's `input/info.txt` says so. That file named no drum beats, so one was picked for
each here from its tempo and style: disco for the club songs, ballad for the slow ones and rock for the rest. Nobody has
listened to those choices. Digital Love and Dance With Somebody were transcribed from their sheets the same day; the long
parts without singing are cut, and their `notes.txt` says which.

**Songs without chords or a tune went to the shelf on 2026-12-31**, as the user asked: Agony, American Boy, New Light,
Rock With You, O helga natt, Oh! Susanna and Vem kan segla. It Ain't Me Babe got its chords instead, from the page in
`~/civilkaraoke`. Its three short bars now have rests in front of the words, so the drums stay in step. A saved song
that says only N.C. is replaced by the player once its file has chords.

**The tune is now moved along with the words after a short bar.** `tools/song-to-songbook.py` used to move only the words,
so the charts of Dare, Jolene and Dancing On My Own had the tune too early from there on. The player reads the song files
of those three, so it played them right all along.

**Chimera sings Swedish songs with his Finnish.** He has no Swedish, and his English skipped å, ä and ö. The player
knows a Swedish song by its words, so nothing has to be written in the chart. `chimera/web/swedish.js` spells some
words the way they sound first ("ljuset" is sung "juset"), and has a list, `WORDS`, for correcting one that sounds
wrong. The screen keeps the real spelling. It is used for Clown, Evolution, Vem ska ta hand om disken, Ängel i taket and
O helga natt. It has been checked in a browser that the words come in step, but nobody has listened yet.

**Dancing On My Own had its chords a semitone too high.** The chords page prints D shapes and the melody is in
D flat. The chords are now written as they sound, and the player moves them in a saved songbook too.

**`songs/ha-det-kul/` has only an mp3** (it was `songs/civilpolis/`) — no sheets, so only the listening
route could reach it, and that route cannot feed Chimera. An `input/info.txt` was written for it in the
move, since every song in the store needs one.

~~**`sheets/` is not in `.gitignore`** and each `text.png` is about a megabyte.~~ Settled the other way,
on 2026-12-30: the word strips are now `songs/<id>/output/` and everything a song's folder holds is
kept in Git, made things included, so that a clone has the whole songbook without running anything. Only
the recordings are left out. The readable pictures are drawn in sixteen greys instead of full colour,
which took them from 18.8 MB to 6.1 MB across the twenty songs.


**360 and Bad Lyfe were taken out on 2026-12-31**, on the user's word, and are whole in `shelf/`. Clown could be saved
twice in a browser, once as "Clown" and once as "Clown (bass)". The player now keeps one of such a pair: the one under
the name its file has, with the bass line. This was tried in a test browser holding both.

**Five more came from sheets later on 2026-12-31:** In The Midnight Hour, Dreams, The Best, I Want You Back and Don't Let
Me Down. Nobody has heard them yet. The waiting is cut in four of them, and each `output/notes.txt` says which bars. Two had bars
of another length: Don't Let Me Down has four 5/4 bars, whose extra beat is taken from the pause before the line, and I Want You
Back has two half bars, which are filled up. The beat is therefore 4/4 all the way, but a recording will not line up with either.
Somebody To Love was left out: only its chords page came, and no melody.

**The last eight Civil Polis songs came on 2026-12-31** from the other chat, made by listening, with tune, chords and bass
line: Mitten av allting, Spice Bar, Uffe sa, Duva lämna hasch, Ha det kul, PFAS, Så mycket pengar and Lagt kort ligger. Their beats
were chosen here without hearing the songs. In My Place, Shoreline and Yours to Keep were taken from `main`, with "young" and
"shouldn't" joined into one word. Varje dag and Love Will Tear Us Apart were left there: the first has guessed notes and almost
no chords, the second has no tune.

## Running it

    server/start.cmd              starts the server, opens http://localhost:8060
    python server/serve.py        the same thing by hand

Two tabs: the karaoke chart, and Chimera (what was **New player**).

Making a song, after writing `songs/<id>/output/vocals.song` and `songs/<id>/output/chords.txt`:

    python tools/song-to-songbook.py <id>                   the karaoke chart, and the library again
    python tools/make-lyrics.py <id>                        the scrolling words
    python tools/make-standalone.py --out "<somewhere>/Karaoke.html"    the chart as one file

**A single local file can only ever be the chart.** The 3D singer, the voice and the falling notes
load as modules and wasm over http, and a browser refuses both from a `file://` page. That is a
rule of the browser, not something that can be coded around. `tools/make-standalone.py` gives you the
chart with the songs baked in, and that is the limit.

**Web MIDI asks permission once per address.** Click Allow rather than dismissing it, or add
`http://localhost:8060` under Allowed at `chrome://settings/content/midiDevices`. Keep the port at
8060 and it will be remembered.
