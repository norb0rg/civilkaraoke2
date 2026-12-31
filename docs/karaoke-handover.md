# Karaoke night: handover

Written 30 December 2026 for norb0rg, and for a Claude chat helping him. The night is 31 December 2026.
Gustaf runs it on a MacBook with Logic Pro. This file says what exists, how to try it without Logic, and how to get
the Pi's camera behind the lyrics. More detail: `pc/README.md`, `docs/roadmap.md`, `docs/mac.md`.

## What it is

One web page, `pc/karaoke/player.html`, served by `pc/serve.py`. The host picks a song and one of four modes:

| Mode | On screen | Sound from Chrome | For the singer |
|---|---|---|---|
| Regular | Big lyrics, chords above, chord bars below | None | The mic is autotuned to the song's key |
| Tuned | Chimera, falling notes, lyrics | None | The mic is tuned to the written melody |
| Chimera | The same | Chimera's voice | Chimera sings the written melody by himself; no keyboard is needed or listened to. The mic is autotuned to the song's key |
| Key Chimera | The same | Chimera's voice | Someone plays the melody on a keyboard and Chimera sings it. Wrong key, wrong note; no key, mouth shut |

Tuned, Chimera and Key Chimera need a song with a vocal melody. Otherwise they are greyed out. The player keeps the time for
everything and sends drums, chords and key to Logic by MIDI.

## Install

The update holds only new and changed files. Commit or copy your own work first, because it overwrites files of the same name.

1. Unzip the package.
2. Copy everything inside `civilkaraoke-update` into the repo folder (on the PC: `Documents\repos\vision`), merging folders.
3. In the repo folder run `python pc/serve.py` (Mac: `python3 pc/serve.py`).
4. Open http://localhost:8070/karaoke/player.html in Chrome. The songs in `chimera/songs` come into the list by themselves.

It was made on top of commit `2a3edcd`.

## Try it without Logic

1. In the player: **Settings**, tick **Play preview sound in the browser**. Drums and chords now sound in Chrome, and the melody in Tuned.
2. Pick a song, for example *Dancing in the Moonlight*, and press **Regular**.
3. Go back with Esc and press **Key Chimera**. Play the falling notes on a MIDI keyboard, or on the computer keys
   A to K (black keys W E T Y U, octave with Z and X).

The autotuned mic and the note correction for the audience instruments live in Logic, so they can't be tried without it.

## The camera behind the lyrics

The player can show any of the Pi's streams behind all four modes. It has been tested with a stand-in for the Pi that speaks
the same protocol, **not with the real Pi**. That test is the most useful thing to do now.

1. Connect the computer to the Pi with the Ethernet cable, as usual (the Pi is `192.168.0.10`).
2. Open http://192.168.0.10:8889/aw-e600/ in Chrome. If the camera shows there, the stream works. If not, run
   `ssh norb0rg@192.168.0.10 "~/vision/vis status"` and start the feed.
3. In the player's **Settings**, set **Video behind the song** to **Camera** and check **The Pi's address**.
4. Wait for "The video is coming in", then start a song.
5. Set **Darken the video** so the lyrics are easy to read on the projector.

| Choice | Stream | Shows something when |
|---|---|---|
| Camera | `aw-e600` | the camera feed runs |
| Person effects | `aw-person` | an effect such as `vis start trail` runs |
| Source | `aw-source` | a saved video or YouTube plays |
| VHS | `aw-vhs` | the VHS look is on |

Please check: does the picture arrive, is it smooth beside Chimera's 3D head, does it come back after the effect is changed,
and can the text be read over a bright picture?

**On the night** the page must run on the Mac, because Logic is there. So the Mac has to reach the Pi: an Ethernet adapter,
address `192.168.0.76`, mask `255.255.255.0`, router empty (steps in `docs/mac.md`). If the PC must reach the Pi at the
same time, a small network switch is needed.

How it is built: `camera()`, `watch()` and `under()` in `player.html`. WHEP to `http://<pi>:8889/<stream>/whep`, tried again
every 1.5 s when it fails or stands still. In Tuned, Chimera and Key Chimera the same picture goes to `<video id="under">` in
`chimera/web/singer.html`.

## MIDI

| Channel | What |
|---|---|
| 1 | Topline synth (audience). The only channel that plays Chimera in the browser |
| 2 to 7 | Hex guitar, one channel per string (audience) |
| 8 | Chord synth (musician). Heard in Logic only |
| 9 | Bass and rhythm synth (musician) |
| 10 | Drums, from the player |
| 14 | Vocal melody, from the player, only in Tuned |
| 15 | Chords, from the player |
| 16 | Song key, from the player. Controller 20 is the mode: 0 Regular, 1 Tuned, 2 Key Chimera, 3 Chimera |

The player reaches Logic through a virtual MIDI port: IAC on the Mac, loopMIDI on Windows. Two Logic Scripter scripts use it:

- `pc/karaoke/KaraokeKeyFollow.js` on the topline, guitar and mic tracks: moves every note to one that fits the key and chord.
- `pc/karaoke/KaraokeMelodyMic.js` on the melody mic track: sends the written melody to Waves Tune Real-Time.

Chimera's voice goes to the output chosen under **Settings** in its picture, for example BlackHole 2ch, which Logic listens to.

## Songs

`chimera/songs/*.song`, in the format described in `chimera/README.md`. New: extra lines the player understands and `song.py` ignores.

- `# key: E minor`
- `# chords, as bar=chord: 1=F 2=Am 41=D+G` (`+` splits a bar evenly)
- `beat: disco` in the head: rock, ballad, disco, shuffle, bossa, rumba, waltz, waltzrock or none

New songs, read from Ultimate Guitar PDFs (vocal tab and chords): Anemone, Baba O'Riley, Common People, Dancing in the
Moonlight, I Want You, Once in a Lifetime, Sympathy for the Devil, Unchained Melody. All pass `song.py`, but nobody has checked them by ear yet.

- Once in a Lifetime and parts of Common People are spoken, so those pitches are made up.
- I Want You has a half bar before verse 3. Drums and bar strip are two beats off after it.
- Unchained Melody has uneven bars and no drums. The bar strip drifts.
- Common People and Baba O'Riley change tempo on the record, but the player keeps one tempo.

**The GitHub repository is public.** These song files, and the backing tracks for *Agony* and *It Ain't Me Babe* already in it,
contain other people's songs. Consider making it private before pushing.

## Changed files

`pc/karaoke/player.html`, `pc/karaoke/KaraokeKeyFollow.js`, `pc/karaoke/KaraokeMelodyMic.js` (new), `pc/serve.py`, `pc/index.html`,
`pc/README.md`, `chimera/web/singer.html`, `chimera/web/kit.js` (new), `chimera/web/backdrop.js`, `docs/roadmap.md`, this file, and the eight songs.

`player.html` is built from a source file Gustaf's chat has. If you edit it, tell him, so the next build doesn't undo it.

## Tested, and not

- Gustaf's Mac with Logic: drums, sync, key, note correction, hex guitar and the melody mic with Waves Tune work, he says.
- Automatic tests: all three modes, note timing (within about 2 ms), Chimera in step with the player (within about 10 ms), every lyric line at four screen sizes.
- Not tested: the real Pi, this update on Windows, a whole evening of songs in a row.
