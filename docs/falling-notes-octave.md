# The falling notes land an octave away from the keys that play

When Chimera sings a song by itself, the guide above the piano shows the notes falling onto
the wrong keys. The singing is correct — it sounds right, and it is in the right octave — but
the key the guide points at is often an octave below the key that actually lights up and plays.
On some songs it alternates: the first half of a phrase is drawn correctly, the next note jumps
an octave, and it keeps swapping back and forth for the whole song.

Found on 2026-12-31 while playing Jolene. It affects **26 of the 67 songs here**, and it is in
the engine itself (`chimera/web/lab-layer/core-CzoLmV_9.js`, built from `src/layer/core.ts`),
not in the page that hosts it.

## What is wrong

A song is transposed to suit the voice. **Two places work that transposition out separately, from
different starting points, and they disagree.**

The voice starts from the voice's own base note:

    function aloneShift() {
      let e = I.getState();
      return In(Ln[Ke(Z.getState().body)], e.low, e.high);      // Ln = {male: 48, female: 57, child: 60}
    }

    function aloneKeys() {
      let e = $n(), t = B(e);
      return ALONE && t >= 0 && e < L.notes[t].end - .02 ? [L.notes[t].pitch + aloneShift()] : [];
    }

The drawing starts from the keyboard window instead. Inside `Cr` (`drawKeys`):

    let s = xr(), c = pr(), ...
    let e = In(s, g.low, g.high), n = $n() + t, r = u / Rn;     // the shift, from `s`, not from the voice
    ...
    let s = h.get(o.pitch + e);
    if (!s) continue;

`In` is the same function in both, but the first argument is not. `aloneShift` passes the voice's
base note, which never moves. `Cr` passes `xr()`, which is the base of the 25 keys currently drawn —
and that moves, because `xr()` re-centres the window on whatever keys are held down:

    function xr() {
      let e = pr(), t = br ?? Ln[Ke(Z.getState().body)];
      if (!e.length) return t;
      let n = Math.min(...e), r = Math.max(...e);
      return n >= t && r <= t + 24 ? t : (br = n < t ? 12 * Math.floor(n / 12) : 12 * Math.ceil((r - 24) / 12), br);
    }

When a person is playing, `pr()` is their hands and this is sensible: the window follows them.
When Chimera is singing by itself, `pr()` is **Chimera's own keys** — the ones `aloneKeys()` just
returned. So the window chases the notes, the shift is recomputed from the window, and the notes
are redrawn somewhere else. The guide is following itself.

`br` latches, so once it has moved it stays moved until a key falls outside it again.

## Why Jolene, and why it alternates

Jolene is written MIDI 59–75. The male base is 48, so `aloneShift()` is **−12** and the voice
plays **47–63**.

The lowest note lands on **47, one semitone below the base of 48**. That is outside the window
starting at 48, so `xr()` latches the window down to 36. But the highest note, 63, is above
36 + 24 = 60, so the next high note latches it back up to 48. It flips for the whole song:

| note sung | window `br` | shift used to draw | drawn key is off by |
|---|---|---|---|
| 59 | 36 | −24 | +12 semitones |
| 73 | 48 | −12 | 0 |
| 59 | 36 | −24 | +12 semitones |
| 73 | 48 | −12 | 0 |

One semitone of range causes a full octave of visual error.

There is a second symptom from the same cause. While the window sits at 36 it only covers 36–60,
so every note above 60 misses the lookup at `h.get(o.pitch + e)` and is skipped by `continue` —
those notes are not drawn at all, rather than drawn in the wrong place.

## Which songs

Any song whose transposed range does not sit inside the 25 keys starting at the voice's base note.
Of the 67 songs with a melody here, 41 are fine and **26 are not**:

    below the window   believe −6, cant-help-falling-in-love −3, fame-is-a-gun −4, in-the-midnight-hour −1,
                       instant-crush −2, into-the-groove −5, jackson −5, jolene −1, lovefool −1,
                       lush-life −5, my-way −3, party-4-u −4, reptilia −1, the-best −3, toxic −5,
                       what-makes-you-beautiful −1, even-flow −5, i-will-always-love-you −6,
                       sweet-caroline −6
    above the window   clown +6, come-together +2, dont-let-me-down +1, hotline-bling +4, song-2 +5,
                       dancing-queen +1
    both ends          heart-of-glass −1 and +1

The ones off by one semitone are the cruellest, because the song plainly fits on a keyboard and
the guide is still an octave out.

## The fix

The two jobs have been sharing one variable. They need separating:

1. **Place the notes with the voice's shift, not the window's.** In `Cr`, the shift must be the
   same number `aloneKeys()` used, so that the key drawn and the key played are the same key.
   In the built file that is `In(Ln[Ke(Z.getState().body)], g.low, g.high)` — which is exactly
   what `aloneShift()` already returns. `xr()` then only decides *which* keys are on screen,
   and no longer decides *where a note goes*.

2. **Choose the window from the song's transposed range, not from the keys held down.** Once the
   shift is fixed the notes stop moving, so the window can be worked out once per song:

       klo = song.low  + aloneShift()
       khi = song.high + aloneShift()

   and the window set to a 25-key span that contains `klo..khi`.

**The window cannot stay aligned to C.** Jolene proves it: 47–63 is 17 keys and fits easily, but
the C-aligned windows are 36–60, which misses the top, and 48–72, which misses the bottom. Allowing
any base fixes it. The octave labels are unaffected, because they are drawn per key —
`e % 12 == 0 && … fillText(\`C${e / 12 - 1}\`)` — rather than from the window's base.

**The base must be a white key, though.** The black keys are placed by reading the white key below
them:

    d.forEach((e) => { if (Sr(e)) { let t = h.get(e - 1); h.set(e, { x: t.x + p - m / 2, … }) } });

If the first key of the window is black, `h.get(e - 1)` is undefined and `t.x` throws. So the base
should be nudged to the nearest white key, or that lookup guarded.

### Checked against the whole library

A base chosen as the most centred white key that covers `klo..khi` was tried against all 67 songs
here, counting every note:

    notes in all songs                          25580
    notes that would still fall off-screen         77   (0.30 %)

and the remainder are six songs that genuinely span more than 25 keys, or exactly 25 starting on a
black note, so no 25-key window with a white base can hold them:

| song | keys | best window | notes off-screen |
|---|---|---|---|
| heart-of-glass | 47–73 | 48–72 | 54 of 435 |
| clown | 52–78 | 53–77 | 7 of 333 |
| jackson | 43–70 | 43–67 | 7 of 313 |
| i-will-always-love-you | 42–66 | 41–65 | 5 of 340 |
| dont-let-me-down | 49–73 | 48–72 | 2 of 225 |
| toxic | 43–68 | 43–67 | 2 of 372 |

Those are notes drawn off the end of a keyboard that is only 25 keys wide, which is a different and
much smaller problem than a note drawn an octave from the key that plays it. If it is worth solving,
the answer is a wider keyboard for wide songs, not a cleverer window.

## Where this came from

`singAlone`, `aloneKeys` and `aloneShift` are the newer singing-alone code. `xr` and `Cr` are older
and were written for a person's hands on the keys. The mismatch appears at the join: feeding
Chimera's own keys into the window chooser makes the guide follow itself.

Nothing is wrong with the singing, so this is a guide problem only, and no recording or song file
needs changing.

**The fix belongs in `src/layer/core.ts`, not here.** `core-CzoLmV_9.js` is built output with no
source map, so anything patched into it in this repo is undone by the next build.

## Patched here, on 2026-12-31

The two changes above were made to `chimera/web/lab-layer/core-CzoLmV_9.js` in this repo, so that the
guide is usable tonight:

- in `Cr`, `let e = In(s, g.low, g.high)` became `let e = aloneShift()` — the very number
  `aloneKeys()` presses;
- `xr()` now, while a song is loaded, returns the most centred white base whose 25 keys cover the
  song's transposed range, and falls back to its old behaviour when there is no song.

This is a stopgap in built output. **It is undone by the next build**, and the change still needs to
happen in `src/layer/core.ts`.
