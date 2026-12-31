"""Reads a .song file (words and note lengths from the sheet) and checks that every bar adds up.
It also knows the song store — where each song's own files live. The .song format is written out in
.claude/skills/chimera-song/SKILL.md."""
import re
import sys
from pathlib import Path

STORE = Path(__file__).resolve().parent.parent / "songs"    # the song store: one folder per song
NOTES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(name):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", name)
    if not m:
        raise ValueError(f"unknown note {name!r}")
    return NOTES[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * (int(m[3]) + 1)


def load(path):
    path = Path(path)
    head, lines, sections, bars = {}, [], [], []
    beat = bar_start = 0.0
    size = None          # quarter notes in a bar

    def fail(row, text):
        raise ValueError(f"{path.name} line {row}: {text}")

    for row, raw in enumerate(path.read_text().splitlines(), 1):
        text = raw.strip()
        if not text or text.startswith("#"):
            continue
        if text.startswith("["):
            sections.append({"name": text.strip("[]"), "start": round(beat, 3)})
            continue
        if not sections:
            key, _, value = text.partition(":")
            head[key.strip()] = value.strip()
            continue
        if size is None:
            top, low = map(int, head["time"].split("/"))
            size = top * 4 / low
        line = []
        for word in text.split():
            if word == "|":
                if abs(beat - bar_start - size) > 0.01:
                    fail(row, f"bar {len(bars) + 1} has {beat - bar_start:g} beats, not {size:g}")
                bars.append({"start": round(bar_start, 3), "beats": size})
                beat = bar_start = bar_start + size        # exact again after triplets
                continue
            if word.startswith("{"):
                top, low = map(int, word.strip("{}").split("/"))
                size = top * 4 / low
                continue
            part = word.split("/")
            length = float(part[1])
            if part[0] != "_":
                note = {"start": round(beat, 3), "len": length, "pitch": midi(part[2])}
                if part[0] == "~":
                    if not line:
                        fail(row, "a hold (~) needs a word before it on the same line")
                    line[-1]["notes"].append(note)
                    line[-1]["end"] = round(beat + length, 3)
                else:
                    joined = part[0].endswith("-")
                    line.append({"text": part[0][:-1] if joined else part[0], "joined": joined,
                                 "start": round(beat, 3), "end": round(beat + length, 3), "notes": [note]})
            beat += length
        if line:
            lines.append({"section": len(sections) - 1, "start": line[0]["start"], "end": line[-1]["end"], "syllables": line})
    if abs(beat - bar_start) > 0.01:
        fail(row, "the last bar is not closed with |")
    if len(bars) != int(head["bars"]):
        raise ValueError(f"{path.name}: {len(bars)} bars, but the sheet has {head['bars']}")
    pitches = [n["pitch"] for l in lines for s in l["syllables"] for n in s["notes"]]
    for i, s in enumerate(sections):
        s["end"] = sections[i + 1]["start"] if i + 1 < len(sections) else beat
    here = song_id(path)
    return {"id": here, "title": head["title"], "artist": head["artist"], "bpm": float(head["bpm"]),
            "key": head.get("key", ""), "beat": head.get("beat", ""), "beats": beat,
            "voice": head.get("voice", ""),
            "trackStart": float(head.get("track start", 0)), "low": min(pitches), "high": max(pitches), "bars": bars,
            "sheet": media(head["sheet"], here) if "sheet" in head else None, "sections": sections, "lines": lines,
            "tracks": {k: media(head[key], here) for k, key in (("music", "track"), ("vocals", "track vocals")) if key in head}}


# ---------- the song store ----------
# Every song is one folder in songs/, named by the song's id, with two halves:
#
#     songs/<id>/input/    what came from outside: info.txt, the sheets as PDFs, the recording
#     songs/<id>/output/   what this repo makes from them, and what the players read:
#                          vocals.song, chords.txt, songbook.txt, sheet/
#
# The id is the folder's name, so nothing inside a song's folder has to repeat it.


def song_id(path):
    """The id of a .song file: the name of its song folder, songs/<id>/output/vocals.song. A song file
    kept anywhere else — the ones in docs/from-vision, say — is known by its own file name instead."""
    path = Path(path).resolve()
    if path.parent.name == "output" and path.parent.parent.parent == STORE:
        return path.parent.parent.name
    return path.stem


def song_file(song_id):
    """The Chimera song file for an id."""
    return STORE / song_id / "output" / "vocals.song"


def find(name):
    """The song file a command line means: a song's id, such as dare, or a path to a song file
    kept outside the store, such as docs/from-vision/agony.song."""
    straight = Path(name)
    if straight.suffix == ".song" or straight.is_file():
        return straight
    return song_file(name)


def chord_file(song_id):
    """The chord bars for an id, written out from the "lyrics chords" PDF."""
    return STORE / song_id / "output" / "chords.txt"


def sheet_folder(song_id):
    """Where make-lyrics.py puts the sheet pictures. That is the song's output folder itself: everything
    made for a song sits together there, with no folder inside a folder."""
    return STORE / song_id / "output"


def input_folder(song_id):
    """Where the song's own PDFs and recording are kept."""
    return STORE / song_id / "input"


def recording(song_id, kind="music"):
    """The song's own recording, for playing along to. The player's clock is this file, so without it
    nothing moves. It is whatever sound file sits in songs/<id>/input/; kind "vocals" or "music" uses a
    separated part instead, if one has been made in songs/<id>/input/parts/."""
    folder = input_folder(song_id)
    if not folder.is_dir():
        return None
    part = {"vocals": "vocals.mp3", "music": "no_vocals.mp3"}.get(kind)
    apart = folder / "parts" / part if part else None
    if apart and apart.is_file():
        return apart
    whole = sorted(folder.glob("*.mp3"))
    return whole[0] if whole else None


def ids():
    """Every song in the store that has a song file, in order."""
    return sorted(p.parent.parent.name for p in STORE.glob("*/output/vocals.song"))


def text_lines(one):
    """The song's lyric lines as plain text, one string each."""
    return ["".join(s["text"] + ("" if s["joined"] else " ") for s in l["syllables"]).strip() for l in one["lines"]]


def media(name, song_id):
    """A sheet or recording named in the head of a .song file: a bare name is one of the song's own
    input files, songs/<id>/input/<name>. A full path is left as it is."""
    path = Path(name).expanduser()
    return str(path if path.is_absolute() else input_folder(song_id) / path)


if __name__ == "__main__":
    for p in [Path(a) for a in sys.argv[1:]] or [song_file(i) for i in ids()]:
        s = load(p)
        print(f"{s['id']}: OK. {len(s['bars'])} bars, {len(s['lines'])} lines, {sum(len(l['syllables']) for l in s['lines'])} syllables, "
              f"{s['beats'] * 60 / s['bpm']:.0f} seconds")
