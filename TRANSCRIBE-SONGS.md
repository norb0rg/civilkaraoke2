# How to transcribe a song from Ultimate Guitar PDFs

Use this method for every song from now on. It replaces any OCR or image-recognition pipeline: **look at the pages and write the notes down by hand**, then let the script check the arithmetic. It is faster, and it makes fewer mistakes.

Input: two PDFs per song, the vocal part (tab or sheet music) and the lyrics with chords.
Output: one `.song` file.

## Steps

1. **Read both PDFs as images.** If notes or lyrics are too small, render that part larger (`pdftoppm -r 230 -png`) and look again. Don't guess.
2. **Write `notes.txt`** in the format below, bar by bar: word, pitch and length for each note.
3. **Run** `python3 make_song.py notes.txt song-name.song`. The script is at the end of this file; save it once as `make_song.py`.
4. **Fix every bar it reports** by looking at the page again. Never change a length only to make the sum right.
5. **Check in the player** that the song opens without errors and that Tuned can be chosen.
6. Tell the user what you were unsure of. Nobody has heard the song yet, so say that too.

## Format of notes.txt

```
title: Oh! Susanna
artist: Stephen Foster, 1848
bpm: 108
key: D major
beat: shuffle
chords: D D D A
1 #Verse_1 r:3 I:D4:1/2 ~:E4:1/2
2 come:F#4:1 from:A4:1 A-:A4:1.5 la-:B4:1/2
3 ba-:A4:1 ma:F#4:1 with:D4:1.5 my:E4:1/2 /
4 ban-:F#4:1 jo:F#4:1 on:E4:1 my:D4:1
```

Each line is a bar number followed by its notes.

| Write | Meaning |
|---|---|
| `word:F#4:1.5` | word, pitch, length in beats (quarter note = 1; fractions like `1/3` work) |
| `word:s2f3:1` | the same from tab: string 2 (1 is the thinnest), fret 3 |
| `ba-` | the word continues in the next syllable |
| `~:B4:1` | the previous syllable is held on a new note |
| `r:1` | rest |
| `/` | new lyric line on the screen |
| `#Verse_1` | section heading, `_` for a space |
| `6 2/4 ...` | this bar has 2 beats instead of the usual number |
| `59-66 = 37-44` | copy bars that are exactly the same |

Header lines: `time: 3/4` if it isn't 4/4. `capo: 4` raises notes written as tab. `octave: -1` lowers everything an octave. `beat:` is one of rock, ballad, disco, shuffle, bossa, rumba, waltz, waltzrock, none.

`chords:` has **one entry for every bar**, including the rests and the intro. `C+D` splits the bar in two equal parts, and `D+D+Am+G` in four. Repeat a chord to place a change: `Bm+Bm+Bm+E` puts E on beat 4.

## Easy to get wrong

- **Tied notes** are one long note: add the lengths together. A tie over the bar line becomes `~` with the same pitch in the next bar.
- **Tab lengths:** full stem = 1, short stem = 2, no stem = 4, one beam or flag = 0.5, two = 0.25. A dot adds half. A short stub on one note of a beam makes only that note 0.25.
- **Capo:** the vocal tab may leave it out. If the chord sheet has a capo, the tab is probably written relative to it. Test it: the melody must fit the chords. If it doesn't, add `capo:`.
- **Octave:** sheet music for guitar is written an octave higher than it sounds. If the singer would have to go far above C5, use `octave: -1`. Always compare with how high the original singer sings.
- **Bars of 2 beats** are often not marked. If a bar has no rests and only adds up to 2, it's a 2/4 bar.
- **Lyrics cut off** at the edge of the PDF image are complete in the chords PDF.
- **Chord position:** a chord stands above the syllable where it changes. Count which beat that syllable is on.
- **Repeats:** compare every repeated chorus with the first one before copying it. Words and the last bar often differ.
- **Notes without words** (an "ooh"): use `ooh` as the word, and tell the user you added it.
- The `.song` files hold other people's lyrics. Don't put them in a public repository.

## make_song.py

```python
#!/usr/bin/env python3
"""make_song.py notes.txt out.song   -- turns a hand transcription into a karaoke .song file, checking every bar."""
import re, sys
from fractions import Fraction as F

NAMES = "C C# D D# E F F# G G# A A# B".split()
FLAT = {"Db": "C#", "Eb": "D#", "Gb": "F#", "Ab": "G#", "Bb": "A#", "Cb": "B", "Fb": "E", "E#": "F", "B#": "C"}
STRINGS = {1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40}   # standard tuning, thinnest string first

def die(m): sys.exit("ERROR: " + m)

def pitch(p, capo, shift, bar):
    t = re.fullmatch(r"s([1-6])f(\d+)", p)              # tab: string and fret
    if t: m = STRINGS[int(t[1])] + int(t[2]) + capo
    else:
        n = re.fullmatch(r"([A-G][#b]?)(-?\d)", p)      # note name, e.g. C#4 (middle C = C4)
        if not n: die(f"bar {bar}: can't read the pitch '{p}'")
        a = FLAT.get(n[1], n[1]); m = NAMES.index(a) + 12 * (int(n[2]) + 1)
        if n[1] == "Cb": m -= 12
        if n[1] == "B#": m += 12
    m += shift
    return m, f"{NAMES[m % 12]}{m // 12 - 1}"

def num(x):
    s = f"{float(x):.3f}".rstrip("0").rstrip(".")
    return s[1:] if s.startswith("0.") else s

def main(src, dst):
    head, bars, size = {}, {}, {}
    for line in open(src, encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("//"): continue
        h = re.match(r"(title|artist|bpm|time|key|beat|capo|octave|chords):\s*(.*)", line)
        if h: head[h[1]] = (head.get(h[1], "") + " " + h[2]).strip(); continue
        c = re.fullmatch(r"(\d+)-(\d+)\s*=\s*(\d+)-(\d+)", line)   # copy bars: 37-46 = 5-14
        if c:
            a, b, x, y = map(int, c.groups())
            if b - a != y - x: die(f"'{line}': the two ranges differ in length")
            for i in range(b - a + 1):
                if x + i not in bars: die(f"'{line}': bar {x+i} isn't written yet")
                bars[a + i] = bars[x + i]; size[a + i] = size.get(x + i)
            continue
        b = re.match(r"(\d+)\s+(?:(\d)/4\s+)?(.*)", line)
        if not b: die(f"can't read the line: {line}")
        n = int(b[1])
        if n in bars: die(f"bar {n} is written twice")
        bars[n] = b[3].split(); size[n] = int(b[2]) if b[2] else None
    for k in ("title", "artist", "bpm", "key", "chords"):
        if not head.get(k): die(f"'{k}:' is missing")
    end = max(bars); miss = [i for i in range(1, end + 1) if i not in bars]
    if miss: die(f"missing bars: {miss}")
    beats = int(head.get("time", "4/4")[0]); capo = int(head.get("capo", 0)); shift = 12 * int(head.get("octave", 0))
    chords = head["chords"].replace("|", " ").split()
    if len(chords) != end: die(f"{len(chords)} chord entries for {end} bars (one entry per bar, no gaps)")
    out, cur, now, lo, hi = [], [], beats, (999, ""), (0, "")
    def nl():
        if cur: out.append(" ".join(cur)); cur.clear()
    if not any(t.startswith("#") for t in bars[1][:1]): out.append("[Intro]")
    wrong = []
    for n in range(1, end + 1):
        want, tot = size[n] or beats, F(0)
        if want != now: cur.append("{%d/4}" % want); now = want
        for t in bars[n]:
            if t == "/": nl(); continue
            if t[0] == "#" : nl(); out += (["" ] if out else []) + ["[" + t[1:].replace("_", " ") + "]"]; continue
            p = t.split(":")
            if p[0] == "r" and len(p) == 2: d = F(p[1]); cur.append("_/" + num(d))
            elif len(p) == 3:
                d = F(p[2]); m, name = pitch(p[1], capo, shift, n)
                lo, hi = min(lo, (m, name)), max(hi, (m, name)); cur.append(f"{p[0]}/{num(d)}/{name}")
            else: die(f"bar {n}: can't read '{t}'")
            tot += d
        if tot != want: wrong.append(f"bar {n} adds up to {num(tot)} beats, should be {want}")
        cur.append("|")
    nl()
    if wrong: die("look at these bars again:\n  " + "\n  ".join(wrong))
    marks = [f"{i}={c}" for i, c in enumerate(chords, 1) if i == 1 or chords[i - 2] != c or "+" in c]
    t = f"title: {head['title']}\nartist: {head['artist']}\nbpm: {head['bpm']}\ntime: {beats}/4\nbars: {end}\n"
    if head.get("beat"): t += f"beat: {head['beat']}\n"
    t += f"\n# key: {head['key']}\n# chords, as bar=chord: {' '.join(marks)}\n\n" + "\n".join(out) + "\n"
    open(dst, "w", encoding="utf-8").write(t)
    print(f"{dst}: {end} bars, all add up. Sung range {lo[1]} to {hi[1]}.")
    if lo[0] < 40 or hi[0] > 79: print("WARNING: unusual vocal range. Check the capo and the octave.")

if __name__ == "__main__":
    if len(sys.argv) != 3: die("use: python3 make_song.py notes.txt out.song")
    main(*sys.argv[1:])
```
