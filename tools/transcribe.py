#!/usr/bin/env python3
"""Turns a song's hand-written notes into the two files the rest of this repo reads.

    python tools/transcribe.py toxic

The method is the one in TRANSCRIBE-SONGS.md: somebody looks at the two PDFs and writes every bar
down in songs/<id>/output/notes.txt. This script hands those notes to tools/make_song.py, which
refuses them unless every bar adds up, and then puts what comes out where it belongs here:

    songs/<id>/output/vocals.song     the words, notes and lengths
    songs/<id>/output/chords.txt      the chords, one bar between every |

Both files are made again on every run, so put corrections in notes.txt and never in them.
A line starting with // in notes.txt is a remark, and is copied to the top of vocals.song.

Afterwards make the chart and the pictures:

    python tools/song-to-songbook.py <id>
    python tools/make-lyrics.py <id>
"""
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent             # the repo: this script lives in tools/


def chord_file(title, bars):
    """The chords as chords.txt wants them, eight bars to a row. C+D in the notes is two chords in a bar."""
    out = [f"# {title}'s chords, made from notes.txt by tools/transcribe.py. Correct them there, not here.",
           "# One bar between every |, and - carries the last chord on.", ""]
    last = None
    for first in range(0, len(bars), 8):
        row = []
        for bar in bars[first:first + 8]:
            chords = bar.split("+")
            row.append("-" if chords == [last] else " ".join(chords))
            last = chords[-1]
        out += [f"# bars {first + 1}-{first + len(row)}", "| " + " | ".join(row) + " |"]
    return "\n".join(out) + "\n"


def transcribe(song_id):
    folder = HERE / "songs" / song_id
    notes = folder / "output" / "notes.txt"
    if not notes.exists():
        sys.exit(f"There are no notes at {notes}. Write them first, the way TRANSCRIBE-SONGS.md says.")
    text = notes.read_text(encoding="utf-8")

    with tempfile.TemporaryDirectory() as tmp:
        made = Path(tmp) / "out.song"
        if subprocess.run([sys.executable, str(HERE / "tools" / "make_song.py"), str(notes), str(made)]).returncode:
            sys.exit(f"{song_id}: nothing was written. Look at those bars on the page again.")
        song = made.read_text(encoding="utf-8")

    # make_song.py leaves the key and the chords as remarks. Here the key is a line of the head,
    # because the chart reads it, and the chords have a file of their own.
    key = re.search(r"(?m)^# key: (.*)$", song)[1].strip()
    long_name = re.fullmatch(r"([A-G][#b]?) (major|minor)", key)
    if long_name:
        key = long_name[1] + ("m" if long_name[2] == "minor" else "")
    head_end = f"key: {key}\n"
    if (folder / "input" / "lyrics chords.pdf").exists():
        head_end += "sheet: lyrics chords.pdf\n"
    song = re.sub(r"(?m)^\n# key: .*\n# chords, as bar=chord: .*\n", lambda _: head_end, song, count=1)
    remarks = ["# Made from notes.txt by tools/transcribe.py. Correct it there, not here."]
    remarks += ["# " + line.strip()[2:].strip() for line in text.splitlines() if line.strip().startswith("//")]
    (folder / "output" / "vocals.song").write_text("\n".join(remarks) + "\n" + song, encoding="utf-8")

    title = re.search(r"(?m)^title: (.*)$", song)[1]
    bars = " ".join(re.findall(r"(?m)^\s*chords:(.*)$", text)).replace("|", " ").split()
    (folder / "output" / "chords.txt").write_text(chord_file(title, bars), encoding="utf-8")
    print(f"{song_id}: vocals.song and chords.txt are written. "
          f"Next: python tools/song-to-songbook.py {song_id}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("Name the song by its folder in songs/, such as: python tools/transcribe.py toxic")
    for name in sys.argv[1:]:
        transcribe(name)
