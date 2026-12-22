# Building the VioletOS website

Everything a chat needs to build the download website for VioletOS is in this repository.

## How to use it

1. Open a new chat that works on this repository.
2. Paste this:

   > Build the website for VioletOS in this repository. Read `BRIEF.md` first and follow it;
   > the words are in `content/`, the look in `brand/`, the pictures in `screenshots/`.
   > Make it a static site that is published with GitHub Pages from this repository.
   > Free download only: no prices, no checkout, no accounts.

3. When the site is built, follow `github/PUBLISH.md` to put it online and to upload the
   installer as a GitHub Release.

## What is here

| Path | What |
| --- | --- |
| `BRIEF.md` | The brief for the site: pages, order, rules, what must and must not be said |
| `content/copy.md` | Every word for the site: headlines, feature texts, install help, privacy |
| `content/features.json`, `faq.json`, `changelog.json` | The same content as data |
| `content/version.json` | Version, file name, size and SHA-256 of the installer; the download button reads this |
| `brand/` | Icon in all sizes, colours and glass as CSS (`tokens.css`), wallpapers, social card, `BRAND.md` |
| `screenshots/` | 21 pictures of the interface, with `README.md` saying what each shows |
| `download/` | `Violet-Shell-Setup-1.5.0.exe` and `SHA256SUMS.txt`: these go into the GitHub Release |
| `github/` | Release notes, a Pages workflow to adapt, `PUBLISH.md` |

## Three things to know

- **Only the website, this material and the installer belong here.** The app's source code
  is kept elsewhere.
- **The installer is not code-signed yet**, so Windows SmartScreen shows "Windows protected
  your PC" on first run. The site explains this honestly (`content/copy.md`, "Installing").
- **The pictures are rendered from the real interface with sample data**, not captured on a
  PC. Replace them with captures from your own machine when you can; keep the file names.
