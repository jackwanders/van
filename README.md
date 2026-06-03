# Pacifica Movie Tags

QR keyring tags for the USB movie drives that play on the Pacifica's rear screens.
Scan a tag → see that drive's current movie list (works even with no signal).

The trick that makes this low-maintenance: **the QR code never changes.** It points
at a fixed URL. The movie list lives in `movies.json`, which you edit whenever the
drive contents change. Print the tags once; edit a text file forever.

```
movie-tags/
├─ index.html              the page each QR opens
├─ movies.json             the single source of truth (edit this)
├─ sw.js                   service worker → offline copy after first scan
└─ scripts/
   ├─ update-movies.mjs    scan a plugged-in drive → rewrite its list
   └─ make-qr.mjs          generate the two QR SVGs for printing
```

## One-time setup

1. Create a GitHub repo and turn on **Pages** (Settings → Pages → deploy from `main`).
   Use a **short** repo name (e.g. `m`) — short URL = cleaner, easier-to-scan QR.
   Your URLs become `https://YOURNAME.github.io/m/?d=a` and `…?d=b`.
2. Drop these files in the repo and push.
3. Generate the QR codes:
   ```
   npm install qrcode
   node scripts/make-qr.mjs https://YOURNAME.github.io/m/
   ```
   This writes `qr-a.svg` and `qr-b.svg`.

## Updating a movie list

Either edit `movies.json` by hand, or let the drive tell you what's on it:

```
# plug in the drive, then:
node scripts/update-movies.mjs --drive a --path /Volumes/MOVIES_A
git add movies.json && git commit -m "Update Drive A" && git push
```

Add `--recursive` if movies sit in subfolders. The script cleans up filenames
(`The.Lego_Movie (2014) [1080p].mp4` → `The Lego Movie`), de-dupes, and sorts.
Tip: name the USB volumes `MOVIES_A` / `MOVIES_B` so the path is predictable.

Offline note: the first time a phone opens a tag *with* signal, the list is cached.
After that it loads instantly and still works in dead zones (handy for the OBX trips).
When there's signal again it quietly refreshes to the latest list.

## Printing the tags on the H2D

Two paths — pick one.

### Fast path (no CAD)
Use a parametric QR keychain on MakerWorld, e.g. SnaKKo's "QR Code Generator"
or print3Dtv's "QR Code or Logo Keychain Generator with NFC." Paste the URL,
turn on the keyring hole, download the per-color parts, and assign filaments in
Bambu Studio. Do it twice (once per URL).

### Control path (your pipeline)
Import `qr-a.svg` / `qr-b.svg` into Fusion 360 or Bambu Studio, extrude as an inlay
on a base plate, add the keyring tab, and color the modules.

### Print recipe (either path)
- **Flat two-color, not embossed.** Dark modules flush with a light base scan far
  more reliably than raised modules — no shadows, no glare. Matte filament is ideal
  here (matte kills the reflections that confuse phone cameras), so your matte
  preference is the right call.
- **Use both H2D nozzles:** matte light on one, matte dark on the other. A two-color
  tag then prints with almost no purge waste vs. a single-nozzle AMS swap.
- **Size:** QR area ≥ 27 mm square. ~20 mm works with a short URL; 15 mm gets flaky.
- **Heights:** ~2.0–2.4 mm light base; dark module layer ~0.6–0.8 mm, flush on top.
- **Quiet zone:** keep a light border all around the QR (the SVG already includes a
  2-module margin) — the code won't scan without it.
- **Detail:** 0.4 mm nozzle at 0.1–0.2 mm layers is fine for a 27 mm QR with a short
  URL. Turn on **ironing** on the top surface for a smooth, glare-free scan face.
- **Tell the tags apart at a glance:** give A and B different base colors (blue/green,
  matching `hint` in movies.json) or print an "A"/"B" on the back.
- Print flat, QR face up. Keyring hole 3–4 mm, in the tab, away from the QR.

If you have the H2D's laser module, engraving the QR onto a printed light tile is an
even crisper alternative — but the two-color print scans great and needs no extra step.
