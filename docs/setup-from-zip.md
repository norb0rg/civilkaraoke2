# Setting this repo up in VS Code, from a zip

You have been handed a zip of the whole repo rather than a git clone, so the song recordings and the
made files are inside it — things `.gitignore` keeps out of GitHub. Unpack it and nothing needs to be
fetched or rebuilt before the page will run.

Read `CLAUDE.md` when you are going to change anything. This file is only how to get it running.

## 1. Unpack it, and open the right folder

Unpack the zip somewhere of its own. Then look inside before opening it:

    ls

The folder you want in VS Code is the one that holds `CLAUDE.md`, `README.md`, and the folders
`server/ pages/ tools/ songs/ chimera/ docs/`. A zip often adds a wrapper folder, so the repo may be one
level down — `chimera-mac/chimera-mac/`. Open the inner one. **Everything here depends on it**:
`server/serve.py` works out the repo from its own location (`HERE = Path(__file__).resolve().parent.parent`),
so an extra level of folder makes it serve the wrong tree, and every `python tools/...` command in the
docs is written relative to the repo root.

    code .

### If it came from GitHub rather than a zip of the working folder

Check whether the recordings are there:

    find songs -name '*.mp3' | wc -l

The repo it was zipped from had **31 audio files, about 69 MB**. If that count is `0`, the zip was made
from the GitHub copy, where `.gitignore` excludes `*.mp3 *.wav *.m4a *.flac`. The page and the Chimera
tab still work — the words, the chords and the falling notes are all in `songs/<id>/output/` — but no
song will play its record, and nothing that listens can be run. Ask for the audio before going further.

## 2. Check Python, then start it

    python3 --version

**3.11 or newer.** Nothing needs installing for the page itself: `server/serve.py`,
`tools/song-to-songbook.py`, `tools/songbook.py` and `chimera/song.py` are standard library only. That is
deliberate, so the night does not depend on an environment.

    python3 server/serve.py

It opens <http://localhost:8060> itself. Ctrl-C stops it. Set `KARAOKE_PORT` for another port.

**Use Chrome.** Safari cannot send MIDI without an add-on, and MIDI is how the page reaches Logic.

## 3. Check it actually came through

Four things, in order — each one tells you something different, so do not skip to the last:

    curl -s localhost:8060/karaoke/api/files | python3 -c "import json,sys; print(len(json.load(sys.stdin)), 'songs offered')"

Songs with a `vocals.song` of their own — the ones the Chimera side can see. At the time of writing
there were **3**: `california-dreamin`, `clown`, `dare`.

    grep -c '^{title:' songs/karaoke-songs.txt

The karaoke library, which is larger: every song that has a chart at all, transcribed or merely heard.
**5** at the time of writing.

    python3 -c "import sys; sys.path.insert(0,'chimera'); import song; print(song.ids())"

The same three, read off disk rather than over http. If this and the first check disagree, the server is
serving a different folder than you are standing in — go back to step 1.

Then open the page in Chrome and play one song in each tab. That is the only check that covers the wasm
voice in `chimera/web/`, which no command-line test touches.

## 4. Only if you will make songs

The page needs nothing. Two jobs do:

**Pictures of the sheets** — `tools/make-lyrics.py`, `tools/pdf-to-png.py`, and the skill's `sheet.py`,
which is the only way to read a scanned sheet at all:

    python3 -m pip install pymupdf pillow

**Listening to a recording** — `tools/listen.py` carries its own dependencies inside it (PEP 723) and
wants `uv`, which builds a throwaway environment for it:

    brew install uv
    uv run tools/listen.py --help

That first run resolves and downloads torch, demucs and whisper — several minutes and a few GB, once.
It needs **Python 3.11 or 3.12**, not 3.13 or newer, and `uv` fetches a suitable one by itself rather
than using the system Python. `requirements.txt` spells the same set out for pip if `uv` is not an option.

The machine-learning model weights are a separate download again, fetched on the first real run rather
than by `--help`, so expect the first song to be slow.

## 5. What is likely to go wrong

| What you see | What it is |
|---|---|
| A picture in `songs/<id>/output/` looks blank | It is white ink on nothing, for a dark screen. Opened on white it is invisible. That is the picture being right. |
| A song plays but is silent | Its mp3 is missing — see the end of step 1. |
| Tuned, Chimera and Key Chimera are greyed out | That song's chart has no `{melody:}`, because it has no `vocals.song`. Only a transcribed song gets those modes. |
| The Chimera tab works, the karaoke tab's Chimera does not | A Permissions Policy problem in `pages/index.html`: a nested iframe only gets what its parent iframe was granted. |
| `python` not found | On macOS it is `python3`. Every command in the docs is written both ways for this reason. |

## 6. Do not commit anything

From `CLAUDE.md`: **nothing is committed unless the user asks.** Write throwaway files — rendered sheet
crops, test output — into the session scratchpad, never into the repo.

The GitHub copy is <https://github.com/norb0rg/civilkaraoke2>. It is public at the time of writing and
intended to be made private, and it holds scans of commercial sheet music and full lyrics for about
twenty-five songs. Do not push anything to it, or mirror it anywhere, without being asked.
