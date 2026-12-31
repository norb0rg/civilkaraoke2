#!/usr/bin/env python3
"""Turns a Chimera song file into a song for the karaoke player.

    python tools/song-to-songbook.py dare

Name the song by its id — the name of its folder in songs/ — and it reads that song's two
written-out files, songs/<id>/output/vocals.song and songs/<id>/output/chords.txt. A path to a
song file works too, for a song file kept outside the store.

The sheet path: the words, their syllables and the beat each one falls on all come from the
song file, which was read from the vocals PDF. Nothing is listened to and nothing is guessed,
so the lyrics are right and their timing is exact. The chords come from a chord file you write
beside it, bar by bar, from the "lyrics chords" PDF.

The chart is written to songs/<id>/output/songbook.txt, and the library the player reads,
songs/karaoke-songs.txt, is then made again from every song's chart. In the player:
Open songbook, Add new songs.

For a recording with no sheets, use listen-radio.py instead: it listens and works everything
out, at the cost of hearing 40-88 % of the words right.

The chord file is bars between | bars, as many as the song file says:

    # Agony, from lyrics chords.pdf
    [Intro]   | C#m | A | E | B |
    [Verse 1] | C#m | A | E | B |
              | C#m A | E | - | B |      two chords share a bar; - carries the last one on

Section names in [brackets] and # comments are ignored; they are only there to read by.
Write N.C. for a bar that is deliberately without a chord.
"""
import argparse
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent             # the repo: this script lives in tools/
sys.path.insert(0, str(HERE / "tools"))
import songbook                                           # noqa: E402  the song's own chart, and the library
songs = songbook.songs                                    # the .song reader, which checks every bar

NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
TONES = {"": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11],
         "dim": [0, 3, 6], "aug": [0, 4, 8], "sus4": [0, 5, 7], "sus2": [0, 2, 7],
         "5": [0, 7]}                                     # a power chord: neither major nor minor


def say(text):
    print("  " + text, flush=True)


# ---------- the chords ----------
def pc(name):
    return (STEP[name[0]] + name.count("#") - name.count("b")) % 12


def kind_of(q):
    """The chord's quality, kept to the few kinds that are quick to read on stage."""
    q = q.strip()
    low = q.lower()
    if q == "5":                                          # G5 has no third, and must not be given one
        return "5"
    if low.startswith(("maj7", "maj9", "ma7", "m7+")) or q.startswith("M7"):
        return "maj7"
    if low.startswith(("min", "m")) and not low.startswith("maj"):
        return "m7" if "7" in low else "m"
    if low.startswith(("dim", "°", "o")):
        return "dim"
    if low.startswith(("aug", "+")):
        return "aug"
    if low.startswith("sus2"):
        return "sus2"
    if low.startswith("sus"):
        return "sus4"
    if (low[:1] and low[:1] in "79") or low[:2] in ("11", "13"):
        return "7"
    return ""


CARRY = object()                                          # "-": the bar keeps the chord before it


def read_chord(token):
    if token in ("-", "..", "--"):
        return CARRY
    if re.fullmatch(r"[Nn]\.?[Cc]\.?", token):
        return None
    m = re.fullmatch(r"([A-G][#b]?)([^/]*)(?:/[A-G][#b]?)?", token)
    if not m:
        raise ValueError(f'"{token}" is not a chord I can read')
    return pc(m[1]), kind_of(m[2])


def read_chord_file(path, bar_count, per_bar):
    """One chord per beat, from a file of bars between | bars."""
    # a comment is a whole line: # is part of chord names like C#m
    text = re.sub(r"(?m)^[ \t]*#[^\n]*", " ", path.read_text(encoding="utf-8"))
    text = re.sub(r"\[[^\]\n]*\]", " ", text)             # section names are only there to read by
    bars = [b for b in (seg.split() for seg in text.split("|")) if b]
    if len(bars) != bar_count:
        raise SystemExit(f"{path.name}: {len(bars)} bars, but the song file has {bar_count}. "
                         f"Count the | bars: every bar of the song needs one, even an empty one written | - |.")
    line, last = [], None
    for n, bar in enumerate(bars, 1):
        try:
            got = [read_chord(t) for t in bar]
        except ValueError as e:
            raise SystemExit(f"{path.name}, bar {n}: {e}")
        got = [last if c is CARRY else c for c in got]
        if len(got) > per_bar:
            raise SystemExit(f"{path.name}, bar {n}: {len(got)} chords in a bar of {per_bar} beats")
        share = per_bar // len(got)
        for i, c in enumerate(got):                       # chords share the bar evenly
            line += [c] * (share + (per_bar - share * len(got) if i == len(got) - 1 else 0))
        last = got[-1]
    return line


def corr(a, b):
    n = len(a)
    ma, mb = sum(a) / n, sum(b) / n
    da, db = [x - ma for x in a], [y - mb for y in b]
    bottom = (sum(x * x for x in da) * sum(y * y for y in db)) ** 0.5
    return sum(x * y for x, y in zip(da, db)) / bottom if bottom else 0.0


def find_key(line):
    """The key the chords are in, as (tonic, minor)."""
    h, on = [0.0] * 12, [[0.0, 0.0] for _ in range(12)]
    for ch in line:
        if ch:
            for t in TONES[ch[1]]:
                h[(ch[0] + t) % 12] += 1
            h[ch[0]] += 1
            on[ch[0]][int(ch[1].startswith("m") and ch[1] != "maj7")] += 1
    if not any(h):
        raise SystemExit("the chord file has no chords in it")
    total = sum(sum(r) for r in on) or 1
    known = [c for c in line if c]
    best = []
    for tonic in range(12):
        for minor, prof in enumerate((MAJ, MIN)):
            rolled = h[tonic:] + h[:tonic]
            s = corr(rolled, prof) + 0.8 * on[tonic][minor] / total
            s += 0.08 * sum(c[0] == tonic and (c[1].startswith("m") and c[1] != "maj7") == bool(minor)
                            for c in (known[0], known[-1]))
            best.append((s, tonic, minor))
    return max(best)[1:]


def read_key(text):
    m = re.fullmatch(r"\s*([A-G][#b]?)\s*(m|min|minor)?\s*", text or "")
    if not m:
        raise SystemExit(f'--key "{text}": write it like C, F#m or Bb')
    return pc(m[1]), bool(m[2])


# The drum beats the karaoke player knows, and the time signature each one is written for. The player
# sends them to Logic on channel 10. "none" means the player sends no drums at all, which is what a song
# played along to its own recording wants: the record already has drums of its own.
BEATS = {"rock": 4, "ballad": 4, "disco": 4, "shuffle": 4, "bossa": 4, "rumba": 4,
         "waltz": 3, "waltzrock": 3, "none": None}


# What a song gets when its song file says nothing. A silent "none" used to be the default, on the
# grounds that a song played along to its own record wants no drums of its own. But a night is played
# live as often as not, and a chart with no beat left the player quietly choosing rock for every 4/4
# song anyway — so the choice is made here instead, where it is written into the chart and can be seen.
# Write a  beat:  line in the song file to say otherwise; beat: none still means no drums at all.
def guess_beat(per_bar):
    """The beat a song gets when nobody has said which one it should have."""
    return "waltz" if per_bar == 3 else "rock"


def read_beat(told, per_bar, path):
    """The drum beat for the chart, which the player sends to Logic on channel 10. A song file with no
    beat: line of its own gets the plain beat for its time signature, and the run says so, so that the
    choice is visible rather than silently made by the player."""
    beat = (told or guess_beat(per_bar)).strip().lower()
    if beat not in BEATS:
        names = ", ".join(b for b in BEATS if b != "none")
        raise SystemExit(f'{path.name}: there is no drum beat called "{beat}". '
                         f"Write one of {names}, or none.")
    if BEATS[beat] and BEATS[beat] != per_bar:
        raise SystemExit(f'{path.name}: the {beat} beat is for {BEATS[beat]}/4 songs, and this one is '
                         f"{per_bar}/4. Pick another beat, or none.")
    return beat


def even_bars(one, per_bar):
    """The karaoke player gives every bar the same number of beats, so a song with a short bar in it
    (Dare has a single 2/4 bar before its last chorus) cannot be written down as it stands. Rather than
    refuse the song, the short bar is filled out to the song's own time signature and everything after it
    moves along by the beats that were added. The chart then agrees with itself, but from that bar on it
    sits a little later than the record does. Returns the bars that were padded, so the user is told."""
    pads = []
    for bar in one["bars"]:
        if bar["beats"] < per_bar:
            pads.append((round(bar["start"] + bar["beats"], 3), per_bar - bar["beats"]))
    if not pads:
        return []
    moved = lambda t: t + sum(n for where, n in pads if where <= t + 0.001)
    for bar in one["bars"]:
        bar["start"], bar["beats"] = round(moved(bar["start"]), 3), per_bar
    for sec in one["sections"]:
        sec["start"], sec["end"] = round(moved(sec["start"]), 3), round(moved(sec["end"]), 3)
    for ln in one["lines"]:
        ln["start"], ln["end"] = round(moved(ln["start"]), 3), round(moved(ln["end"]), 3)
        for syl in ln["syllables"]:
            syl["start"], syl["end"] = round(moved(syl["start"]), 3), round(moved(syl["end"]), 3)
            for note in syl["notes"]:                         # the tune moves along with its words
                note["start"] = round(moved(note["start"]), 3)
    one["beats"] = round(moved(one["beats"]), 3)
    return pads


# ---------- writing the song ----------
def write_song(one, line, key, per_bar, drums):
    """The karaoke player's own format: chords in brackets over the words, one cell per beat,
    and a {timing:} list that gives every syllable the beat the sheet puts it on."""
    tonic, minor = key
    flat = ((tonic + 3) % 12 if minor else tonic) in (5, 10, 3, 8, 1)
    names = FLAT if flat else SHARP
    chord = lambda c: names[c[0]] + c[1] if c else "N.C."
    total = len(line)

    at = [[] for _ in range(total)]
    for ln in one["lines"]:
        # "chas-" in the song file means the next syllable follows it without a space, which the player writes "~"
        glued = [False] + [s["joined"] for s in ln["syllables"][:-1]]
        for i, syl in enumerate(ln["syllables"]):
            beat = min(total - 1, max(0, int(syl["start"] + 0.12)))   # a syllable just ahead of the beat belongs to it
            at[beat].append({"text": syl["text"], "join": glued[i],
                             "start": syl["start"], "end": syl["end"], "line": i == 0})

    out, timing, prev, sung_until = [], [], "start", None
    for b in range(0, total, per_bar):
        beats = range(b, b + per_bar)
        most = max(1, max(len(at[i]) for i in beats))
        cells = []
        for i in beats:
            for k in range(most):
                c = ""
                if k == 0 and line[i] != prev:
                    if not (prev == "start" and line[i] is None):
                        c = f"[{chord(line[i])}]"
                    prev = line[i]
                if k < len(at[i]):
                    w = at[i][k]
                    cells.append(("\n" if w["line"] else "") + c + ("~" if w["join"] else "") + w["text"])
                    timing.append((w["start"], w["end"]))
                    sung_until = w["end"]
                else:
                    brk = sung_until is not None and i >= sung_until + 1
                    if brk:
                        sung_until = None
                    cells.append(("\n" if brk else "") + c + ".")
        if most == 1 and not any(at[i] for i in beats):               # a bar with no words: only the chord changes
            changes = [i for i, c in enumerate(cells) if "[" in c]
            if changes in ([], [0]):
                cells = [cells[0]]
            elif per_bar == 4 and set(changes) <= {0, 2}:
                cells = [cells[0], cells[2]]
        out.append(" ".join(cells))

    text = re.sub(r" *\n", "\n", "|" + " |".join(out))
    head = [f"{{title: {one['title']}}}"]
    if one["artist"]:
        head.append(f"{{artist: {one['artist']}}}")
    head += [f"{{key: {NAMES[tonic]}{'m' if minor else ''}}}", f"{{bpm: {round(one['bpm'])}}}", f"{{time: {per_bar}/4}}"]
    head.append(f"{{beat: {drums}}}")     # always written: left out, the player picks a beat of its own
    head.append("{timing: " + ",".join(f"{max(0, a):.2f}-{max(0.05, z):.2f}" for a, z in timing) + "}")
    # The sung notes, which is what lets the player offer Tuned and Key Chimera: without this line it
    # has words and chords but no melody, so those two modes are greyed out and only Regular is left.
    # start-end-note, in beats from the first bar and in MIDI numbers, the same as {timing:} above.
    notes = sorted((n["start"], n["start"] + n["len"], n["pitch"])
                   for ln in one["lines"] for syl in ln["syllables"] for n in syl["notes"])
    if notes:
        head.append("{melody: " + ",".join(
            f"{max(0, a):g}-{max(a + 0.05, z):g}-{int(round(m))}" for a, z, m in notes) + "}")
        # Where that melody came from. A melody read off a vocals.pdf by hand is the song as it is
        # written: every syllable on the note and the beat the sheet gives it. A melody a machine
        # heard in a recording is a guess at the same thing, close in places and wrong in others.
        # Both play, so both get a {melody:} line, but only the first is worth telling a singer
        # about, and the player puts a mark beside those songs in its list. The test is whether the
        # song has a notation sheet at all: with no vocals.pdf there was nothing to read it from.
        sheet = songbook.STORE / one["id"] / "input" / "vocals.pdf"
        head.append("{melody-from: " + ("sheet" if sheet.exists() else "listening") + "}")
    # Which voice sings it. Left out, Chimera picks the octave that suits a man; a song sung by a
    # woman says so here, and is sung and drawn where it was actually sung.
    if one.get("voice"):
        head.append("{voice: " + one["voice"] + "}")
    # The song's own recording, so the player can offer to play it under the chart. {track:} is the
    # song's folder name, which is what the server's /karaoke/track/<id>/music wants; {start:} is the
    # second of that recording where bar 1 falls, from the song file's  track start:  line. A song
    # with no recording gets neither line, and the player then offers no backing track for it.
    if one.get("tracks", {}).get("music"):
        head.append(f"{{track: {one['id']}}}")
        head.append(f"{{start: {one.get('trackStart', 0):g}}}")
    return "\n".join(head) + "\n" + text + "\n", len(timing)



def main():
    ap = argparse.ArgumentParser(description="Turns a Chimera song file into a song for the karaoke player.")
    ap.add_argument("songs", nargs="+", help="the song's id, such as dare, or a path to a .song file")
    ap.add_argument("--chords", type=Path,
                    help="the chord file for it (default: the song's own songs/<id>/output/chords.txt)")
    ap.add_argument("--key", help="the key, such as C or F#m (default: the song file's own key: line, "
                                  "or worked out from the chords)")
    ap.add_argument("-o", "--out", type=Path,
                    help="where the library goes (default: songs/karaoke-songs.txt)")
    args = ap.parse_args()
    if args.chords and len(args.songs) > 1:
        raise SystemExit("--chords is for one song at a time; otherwise each song's own chords.txt is used.")

    done = 0
    for name in args.songs:
        path = songs.find(name)
        print(name, flush=True)
        if not path.exists():
            say(f"There is no song file at {path}."); continue
        try:
            one = songs.load(path)                        # refuses the song if a bar doesn't add up
        except (ValueError, KeyError) as e:
            say(f"The song file was refused: {e}"); continue

        sizes = {}
        for bar in one["bars"]:
            sizes[bar["beats"]] = sizes.get(bar["beats"], 0) + 1
        per_bar = int(max(sizes, key=sizes.get))          # the length nearly every bar has
        if any(bar["beats"] > per_bar for bar in one["bars"]):
            say(f"Some bars are longer than {per_bar}/4, which the karaoke player cannot show. It gives every "
                "bar the same number of beats, so a song like this has to be written by hand.")
            continue
        pads = even_bars(one, per_bar)
        if pads:
            say(f"{len(pads)} short {'bar was' if len(pads) == 1 else 'bars were'} filled out to {per_bar}/4. "
                f"The chart agrees with itself, but from there on it runs "
                f"{sum(n for _, n in pads):g} beat(s) behind the record.")

        chords = args.chords or songs.chord_file(one["id"])
        if not chords.exists():
            say(f"No chord file: write the bars from the lyrics chords PDF into {chords}, "
                f"{len(one['bars'])} bars between | bars.")
            continue
        line = read_chord_file(chords, len(one["bars"]), per_bar)
        # Where the key comes from, best first. A person's decision beats a measurement, a measurement
        # beats a guess: the chords alone cannot tell G major from G minor, and a capoed guitar is
        # written in a different key from the one the record sounds in.
        heard = songbook.read_heard(one["id"])
        told = args.key or one["key"] or heard.get("key")
        whence = ("you asked for it" if args.key else "the song file says so" if one["key"]
                  else "heard in the recording" if heard.get("key") else "worked out from the chords")
        key = read_key(told) if told else find_key(line)

        beat = read_beat(one["beat"], per_bar, path)
        song, n = write_song(one, line, key, per_bar, beat)
        songbook.put(one["id"], song)
        say(f"{one['title']}: {NAMES[key[0]]}{'m' if key[1] else ''} ({whence}), {one['bpm']:g} bpm, "
            f"{per_bar}/4, {len(one['bars'])} bars, {n} syllables, timing from the sheet")
        # The sheet's tempo mark is what the publisher meant; the recording is what the band played.
        # Nothing is changed here, because the tempo in the head is a decision: it is only reported.
        if heard.get("bpm"):
            try:
                real = float(heard["bpm"])
            except ValueError:
                real = None
            if real and abs(real - one["bpm"]) >= 0.5:
                say(f"The recording runs at {real:g} bpm, not the {one['bpm']:g} on the sheet. To play "
                    f"along with the record, write  bpm: {real:g}  in the head of {path.name}; over "
                    f"{len(one['bars'])} bars that difference is {abs(real - one['bpm']) * len(one['bars']) * per_bar / (one['bpm'] / 60) / 60:.1f} seconds of drift.")
        if beat == "none":
            say("No drums from the player: the song file asks for none, so the recording brings its own. "
                f"To have the player send a beat to Logic on channel 10 instead, put a line such as "
                f"beat: rock  in the head of {path.name}.")
        elif not one["beat"]:
            say(f"No beat: line in {path.name}, so the chart gets the plain {beat} beat for a "
                f"{per_bar}/4 song, sent to Logic on channel 10. Write a beat: line to pick another — "
                f"{', '.join(b for b in BEATS if b != 'none' and BEATS[b] == per_bar)} — or beat: none "
                "for no drums at all, which is what a song played along to its own record wants.")
        else:
            say(f"The player sends the {beat} beat to Logic on channel 10, on top of whatever the "
                "recording already plays.")
        if not told:
            say(f"The key was worked out from the chords. If {NAMES[key[0]]}{'m' if key[1] else ''} is wrong, "
                f"put a line reading  key: {NAMES[key[0]]}m  in the head of {path.name}, so it is not "
                f"worked out again the next time. Listening to the recording settles it: "
                f"python tools/listen.py --no-lyrics --no-chart {one['id']}")
        elif whence == "heard in the recording":
            say(f"The key came from the recording rather than the sheet, which is what Logic wants: a "
                f"capo makes a sheet's written key differ from the key you hear. To settle it by hand, "
                f"put  key: {NAMES[key[0]]}{'m' if key[1] else ''}  in the head of {path.name}.")
        done += 1

    if done:
        out = args.out or songbook.LIBRARY
        made = songbook.rebuild(out)
        print(f"\n{done} {'song' if done == 1 else 'songs'} written. The library is now "
              f"{len(made)} {'song' if len(made) == 1 else 'songs'}: {', '.join(made)}\n"
              f"  {out.resolve()}\n"
              f"Reload the karaoke player's page and it is there: it fetches the library itself.")
    sys.exit(0 if done else 1)


if __name__ == "__main__":
    main()
