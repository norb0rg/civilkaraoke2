#!/usr/bin/env python3
"""Serve the pages and open them in the browser.

    python server/serve.py          (Windows)
    python3 server/serve.py         (macOS)

Opening pages/KaraokePlayer.html straight from the Finder or Explorer still works for the karaoke
player alone. Everything else needs a real http address, so start it this way.
Another port: set KARAOKE_PORT.

Addresses:
  /                    pages/index.html — the karaoke player and Chimera, one at a time
  /<page>              anything else in pages/: the players, the Chimera tab, their scripts
  /karaoke-songs.txt   the songbook the karaoke player reads, from songs/karaoke-songs.txt
  /karaoke/...         chimera/web/, where Chimera's modules and its wasm engine live
  /karaoke/api/shelved the songs taken out of the songbook, which wait in shelf/
  /api/songs           the prepared songs, as a list
  /api/song/<id>       one prepared song: words, notes and beats, from songs/<id>/output/vocals.song
  /karaoke/sheet/<id>/ the scrolling words: text.png and places.json, from songs/<id>/output/
  /karaoke/track/<id>/music   the song's own recording, from songs/<id>/input/
"""
import functools
import http.server
import json
import mimetypes
import os
import queue
import re
import socketserver
import sys
import threading
import webbrowser
from pathlib import Path
from urllib.parse import unquote

PORT = int(os.environ.get("KARAOKE_PORT", "8060"))
HERE = Path(__file__).resolve().parent.parent    # the repo: this script lives in server/
PAGES = HERE / "pages"                      # served at /: the players and the Chimera tab
WEB = HERE / "chimera" / "web"              # served under /karaoke/
STORE = HERE / "songs"                      # one folder per song
SONGBOOK = HERE / "songs" / "karaoke-songs.txt"     # every song's karaoke chart in one file
SHELF = HERE / "shelf"                      # songs taken out of the songbook, kept whole in case they are wanted


# Chimera's head: what can be set about how it looks and moves. The words, the ranges and which looks
# each one means anything for are the Pi dashboard's (dashboard/params.py in the vision repo); the
# values they start at are the drawing's own (the FX table at the top of chimera/web/chimera-3d.js),
# so the panel opens showing what is actually being drawn. "areas" is which looks a setting belongs
# to: the page hides the rest, which is why the panel is short for the 3D body and the side view.
def _head(key, label, info, areas, slide=None, keys=None, default=None):
    return {"key": key, "label": label, "info": info, "areas": areas, "slide": slide,
            "rec": f"{slide[0]:g}\u2013{slide[1]:g}" if slide else "",
            "min": slide[0] if slide else None, "max": slide[1] if slide else None,
            "step": slide[2] if slide else None,
            "choices": list(keys) if keys else None, "keys": keys, "default": default}


ROAM = ["roam"]                                  # only the roaming head wanders, so only it can be told how
HEAD = ["head", "roam"]                          # both the still head and the roaming one are the same drawing
ALL_LOOKS = ["head", "roam", "body", "flat"]
ON_OFF = {"on": "On", "off": "Off"}

HEAD_SETTINGS = [
    _head("size", "Size (%)", "How big the head is: 100 is the height of the picture.", ROAM, (30, 300, 5), default=100),
    _head("wander", "Wander (%)", "How far it wanders round the picture. 0 keeps it in the middle.", ROAM, (0, 250, 5), default=100),
    _head("speed", "Speed (%)", "How fast it wanders, turns and tilts.", ROAM, (10, 400, 5), default=100),
    _head("turn", "Turn (\u00b0)", "How far it turns to each side: 0 always from the same angle, 90 from the front to the side.", ROAM, (0, 120, 1), default=30),
    _head("tilt", "Tilt (\u00b0)", "How far it leans over sideways.", ROAM, (0, 45, 1), default=8),
    _head("nod", "Up and down (%)", "How far the view drifts above and below the head.", ROAM, (0, 150, 5), default=30),
    _head("pulse", "Pulse (%)", "How much it jumps nearer on each syllable, and a little on each beat.", ROAM, (0, 250, 5), default=40),
    _head("sing_zoom", "Nearer when singing (%)", "How much nearer it comes while it sings.", ROAM, (0, 250, 5), default=40),
    _head("jumps", "Quick moves (%)", "Now and then it moves quickly to another place, size and angle: how often. 0: never.", ROAM, (0, 100, 5), default=0),
    _head("shake", "Shake (%)", "It shakes on loud, high notes.", ROAM, (0, 150, 5), default=0),
    _head("inner", "Throat and tongue (%)", "How bright the inside is: throat, tongue, brain and spine.", HEAD, (0, 200, 5), default=100),
    _head("bone", "Skull and jaw (%)", "How bright the bones are.", HEAD, (0, 200, 5), default=100),
    _head("outline", "Side outline (%)", "How bright the outline of the face from the side is.", HEAD, (0, 200, 5), default=100),
    _head("shell", "Head lines (%)", "How bright the round lines of the head are.", HEAD, (0, 200, 5), default=100),
    _head("features", "Face (%)", "How bright the eyes, nose, ears and lips are. Over 100 they turn blue and wider.", HEAD, (0, 200, 5), default=100),
    _head("particles", "Air particles", "The air through the throat as moving particles.", HEAD, keys=ON_OFF, default="on"),
    _head("pressure", "Pressure colours", "The airway coloured by the air pressure in it.", HEAD, keys=ON_OFF, default="on"),
    _head("grid", "Airway grid", "The grid lines of the airway brighter.", HEAD, keys=ON_OFF, default="off"),
    _head("calipers", "Narrowest point", "The narrowest point of the throat measured, in cm.", HEAD, keys=ON_OFF, default="off"),
    _head("lip_skin", "Lip skin", "The skin round the lips.", HEAD, keys=ON_OFF, default="on"),
    _head("mouth_words", "Word at the mouth", "The sung syllable, coming out of the mouth.", HEAD, keys=ON_OFF, default="on"),
    _head("big_word", "Big word", "The sung syllable in big letters beside the head.", HEAD, keys=ON_OFF, default="off"),
    _head("readouts", "Readouts", "Chimera's numbers at the right: formants, note, and what the tongue, jaw, lips and soft palate do.", HEAD, keys=ON_OFF, default="off"),
    _head("colours", "Colours", "Chimera's own colours, or every line, word and number in shades of red.",
          ALL_LOOKS, keys={"chimera": "Chimera's own", "red": "Reds"}, default="chimera"),
]

sys.path.insert(0, str(HERE / "chimera"))
import song as songs                        # noqa: E402  (the .song reader and the song store)


class Keys:
    """Passes key presses from a page to Chimera's engine, which is listening for them.

    Chimera takes notes from one place only: a stream of MIDI messages at /karaoke/api/midi, which
    on the Pi carries whatever is plugged into the Pi. Its engine opens that stream as soon as it
    starts. Here there is no Pi, so the stream was missing and a page had no way to play a note
    except through a real MIDI keyboard.

    So this is the Pi's part, done here: a page posts a key press to /karaoke/api/key and it comes
    straight back out of /karaoke/api/midi, where the engine is already waiting. Nothing is stored
    and nothing is remembered; a message goes to whoever is listening at that moment, and no one
    else ever hears it."""

    def __init__(self):
        self.listeners = set()
        self.lock = threading.Lock()

    def listen(self):
        q = queue.Queue()
        with self.lock:
            self.listeners.add(q)
        return q

    def stop(self, q):
        with self.lock:
            self.listeners.discard(q)

    def send(self, message):
        with self.lock:
            for q in list(self.listeners):
                q.put(message)


KEYS = Keys()


def one(song_id):
    """A prepared song as the page wants it. Raises if the id is not a plain folder name."""
    if not song_id.replace("-", "").replace("_", "").isalnum():
        raise ValueError("bad song id")
    path = songs.song_file(song_id)
    if not path.is_file():
        raise FileNotFoundError(song_id)
    return songs.load(path)


recording = songs.recording            # the song's own recording, from songs/<id>/input/


def library():
    """Every prepared song: id, title, artist and how big it is. A song that does not add up is
    listed with its error rather than hiding the rest."""
    out = []
    for song_id in songs.ids():
        try:
            s = songs.load(songs.song_file(song_id))
        except Exception as e:
            out.append({"id": song_id, "title": song_id, "artist": "", "error": str(e)})
            continue
        try:
            track = recording(song_id) is not None
        except Exception:
            track = False
        out.append({"id": s["id"], "title": s["title"], "artist": s["artist"], "bpm": s["bpm"],
                    "beats": s["beats"], "low": s["low"], "high": s["high"],
                    "syllables": sum(len(l["syllables"]) for l in s["lines"]),
                    "sheet": (songs.sheet_folder(song_id) / "places.json").is_file(),  # made by make-lyrics.py
                    "track": track})                        # a recording in songs/<id>/input/
    return out


def key_comment(head_key):
    """The key, written the way the karaoke player reads it. Our song files say `key: C#m`, in the
    short form a person writes; the player wants `# key: C# minor` spelled out. Without this line it
    guesses the key from the melody, and says so on screen."""
    text = (head_key or "").strip()
    if not text:
        return None
    note = re.match(r"^([A-G][#b]?)", text)
    if not note:
        return None
    rest = text[len(note.group(1)):].strip().lower()
    minor = rest.startswith("m") and not rest.startswith("maj")
    return f"# key: {note.group(1)} {'minor' if minor else 'major'}"


def chord_comment(song_id, bar_count):
    """The song's chords, written the way the karaoke player reads them: `# chords, as bar=chord:
    1=Gm 9=Bb`, bars counted from 1, and `+` where a bar holds more than one. We keep them in
    songs/<id>/output/chords.txt, a bar between every | with `-` for "carry the last one on", so only
    the bars that change anything are named here. A song with no chord file simply has no line."""
    path = songs.chord_file(song_id) if hasattr(songs, "chord_file") else STORE / song_id / "output" / "chords.txt"
    if not Path(path).is_file():
        return None
    text = re.sub(r"(?m)^[ \t]*#[^\n]*", " ", Path(path).read_text(encoding="utf-8"))
    text = re.sub(r"\[[^\]\n]*\]", " ", text)             # section names are only there to read by
    bars = [b for b in (seg.split() for seg in text.split("|")) if b]
    if not bars or (bar_count and len(bars) != bar_count):
        return None                                        # it does not fit this song: leave it out
    pairs, last = [], None
    for n, bar in enumerate(bars, 1):
        # "-" in our chord file means "carry the last one on". The player's line has no such mark: a
        # bar it is not told about simply keeps the chord before it. So a bar that is all carry is
        # left out, and a carry that shares a bar with a real chord is written out as the chord it
        # carries — "| - D |" becomes "4=A+D", which is A for the first half and D for the second.
        named = [last if c == "-" else c for c in bar]
        if any(c is None for c in named):                  # nothing has been named yet
            continue
        last = named[-1]
        if all(c == "-" for c in bar):
            continue
        pairs.append(f"{n}={'+'.join(named)}")
    return "# chords, as bar=chord: " + " ".join(pairs) if pairs else None


def song_text(song_id):
    """A song file as the karaoke player wants to read it: our own file, with the key and the chords
    added as the two comment lines it looks for. Everything else it needs is already in the head."""
    raw = songs.song_file(song_id).read_text(encoding="utf-8")
    head = {}
    for line in raw.split("\n"):
        line = line.strip()
        if line.startswith("[") or (head and not line):
            break
        if not line.startswith("#") and ":" in line:
            name, _, value = line.partition(":")
            head[name.strip()] = value.strip()
    bars = int(head.get("bars", 0) or 0)
    extra = [c for c in (key_comment(head.get("key")), chord_comment(song_id, bars)) if c]
    return ("\n".join(extra) + "\n" + raw) if extra else raw


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_json(self, code, body):
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        """A key press from a page, on its way to Chimera's engine through /karaoke/api/midi."""
        path = self.path.split("?")[0]
        if path != "/karaoke/api/key":
            return self.send_error(404, "No such address")
        try:
            size = int(self.headers.get("Content-Length") or 0)
            message = json.loads(self.rfile.read(size) or b"{}")
        except (ValueError, TypeError):
            return self.send_json(400, {"error": "That was not a key press this server understands."})
        if not isinstance(message, dict):
            return self.send_json(400, {"error": "That was not a key press this server understands."})
        KEYS.send(message)
        return self.send_json(200, {"sent": True})

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in ("/api/songs", "/karaoke/api/songs"):
            return self.send_json(200, library())
        if path == "/karaoke-songs.txt":            # the songbook, which the karaoke player fetches
            if not SONGBOOK.is_file():
                return self.send_json(404, {"error": "no songbook yet: run tools/song-to-songbook.py"})
            return self.send_file(SONGBOOK)
        if path.startswith("/karaoke/song/"):        # what the lab-layer player asks for
            path = "/api/song/" + path[len("/karaoke/song/"):]
        if path == "/karaoke/api/files":            # every song file, for the karaoke player's songbook
            out = []
            for song_id in songs.ids():
                try:
                    # Where the song's melody came from. A melody read off a vocals.pdf by hand is
                    # the song as it is written; one a machine heard in a recording is a guess at the
                    # same thing. Both sing, so the player marks the first kind in its list, and it
                    # asks here rather than reading it out of a chart: a chart saved in the browser
                    # was made before this line existed and would never gain it.
                    sheet = STORE / song_id / "input" / "vocals.pdf"
                    out.append({"id": song_id, "text": song_text(song_id),
                                "from": "sheet" if sheet.exists() else "listening"})
                except Exception:                          # one song that cannot be read hides none of the rest
                    pass
            return self.send_json(200, out)
        if path == "/karaoke/api/shelved":          # the songs the karaoke player should take out of its songbook
            out = []
            for chart in sorted(SHELF.glob("*/output/songbook.txt")):
                text = chart.read_text(encoding="utf-8")
                # Only the title and the artist are sent: that is how the player tells songs apart.
                out.append({"id": chart.parent.parent.name,
                            "text": "\n".join(row for row in text.splitlines()
                                              if row.startswith(("{title:", "{artist:")))})
            return self.send_json(200, out)
        if path == "/karaoke/api/midi":
            # The stream Chimera's engine opens when it starts. It stays open for as long as the
            # page is there, so a comment is sent every now and then: without something going down
            # it, a quiet connection is closed by the machine in the middle and the page goes deaf.
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Connection", "keep-alive")
            self.end_headers()
            q = KEYS.listen()
            try:
                self.wfile.write(b": listening\n\n")
                self.wfile.flush()
                while True:
                    try:
                        message = q.get(timeout=15)
                    except queue.Empty:
                        self.wfile.write(b": still here\n\n")     # keeps the connection open
                        self.wfile.flush()
                        continue
                    self.wfile.write(b"data: " + json.dumps(message).encode() + b"\n\n")
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass                                   # the page went away, which is not a problem
            finally:
                KEYS.stop(q)
            return
        if path == "/karaoke/singer":               # Chimera's own page, which the player opens in a frame
            return self.send_file(WEB / "singer.html")
        if path == "/karaoke/api/videos":
            # The videos Chimera can put behind the singer, which on the Pi are files in its own
            # folder. There are none here, so the list is empty and the page offers no backdrop.
            # It asks for this before it says it is ready, so a 404 would stop it opening at all.
            return self.send_json(200, {"videos": []})
        if path == "/karaoke/api/show":             # the stage's own settings, only asked for with ?stream
            return self.send_json(200, {"set": {}})
        if path == "/api/config":
            # The settings for Chimera's head, which on the Pi come from the dashboard's Chimera box.
            # The page builds its own panel from this answer and keeps what you choose, so without it
            # there is nothing to set and no way to set it. The page waits for this answer before it
            # says it is ready, so the route has to be here whatever it returns.
            return self.send_json(200, {"singer": HEAD_SETTINGS})
        if path == "/karaoke/api/singer":                # it has no Pi to ask; it copes with nothing
            return self.send_json(200, {"trackStart": {}})
        if path.startswith("/karaoke/track/"):      # the recording the player keeps time by
            rest = path[len("/karaoke/track/"):].split("/")
            try:
                found = recording(unquote(rest[0]), rest[1] if len(rest) > 1 else "music")
            except (ValueError, FileNotFoundError, IndexError):
                found = None
            if found is None:
                return self.send_json(404, {"error": "no recording in songs/<folder> for this song"})
            return self.send_file(found)
        if path.startswith("/api/song/"):
            try:
                return self.send_json(200, one(path[len("/api/song/"):]))
            except (ValueError, FileNotFoundError):
                return self.send_json(404, {"error": "unknown song"})
            except Exception as e:                              # a song that does not add up: say which line
                return self.send_json(500, {"error": str(e)})
        return super().do_GET()

    def send_file(self, path):
        """Sends a file, and a piece of one when the page asks for a piece: a browser plays sound by
        asking for the bit it needs next, and cannot move through a song without that."""
        size, kind = path.stat().st_size, mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        start, end, code = 0, size - 1, 200
        asked = self.headers.get("Range", "")
        if asked.startswith("bytes="):
            first, _, last = asked[6:].partition("-")
            try:
                if first:
                    start, end, code = int(first), int(last) if last else size - 1, 206
                elif last:
                    start, end, code = max(0, size - int(last)), size - 1, 206
            except ValueError:
                start, end, code = 0, size - 1, 200
        start, end = max(0, start), min(end, size - 1)
        if start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        if code == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        try:
            with path.open("rb") as f:
                f.seek(start)
                left = end - start + 1
                while left > 0:
                    piece = f.read(min(64 * 1024, left))
                    if not piece:
                        break
                    self.wfile.write(piece)
                    left -= len(piece)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass            # the browser moved to another part of the song: nothing is wrong

    def translate_path(self, path):
        """/karaoke/sheet/<id>/... is the scrolling words made by make-lyrics.py, which live with the rest
        of that song's output; the rest of /karaoke/ comes from chimera/web/, and everything else is a page."""
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith("/karaoke/sheet/"):
            rest = clean[len("/karaoke/sheet/"):].split("/", 1)
            if len(rest) == 2:
                try:
                    inside = super().translate_path("/" + rest[1])
                    under = Path(inside).relative_to(Path(super().translate_path("/")))
                    return str(songs.sheet_folder(unquote(rest[0])) / under)
                except ValueError:
                    pass
        if clean.startswith("/karaoke/"):
            rest = super().translate_path(clean[len("/karaoke"):])
            return str(WEB / Path(rest).relative_to(Path(super().translate_path("/"))))
        return super().translate_path(path)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")       # always the page as it is on disk
        super().end_headers()

    def log_message(self, fmt, *args):                       # quiet: one line per start is enough
        pass


class Server(socketserver.ThreadingTCPServer):
    """Answers several requests at once. It has to: while a song plays, the browser holds one request
    open for the whole recording, and a server that answered one at a time would have nothing left
    for the words, the notes or anything else."""
    allow_reuse_address = True
    daemon_threads = True


def main():
    handler = functools.partial(Handler, directory=str(PAGES))
    with Server(("127.0.0.1", PORT), handler) as httpd:
        url = f"http://localhost:{PORT}/"
        print(f"Karaoke and Chimera on {url}  (Ctrl-C stops it; --open also opens a browser tab)")
        if "--open" in sys.argv:            # only when asked: a new tab every restart is a nuisance
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nstopped")


if __name__ == "__main__":
    main()
