<p align="center"><img src="brand/icon-256.png" width="96" alt=""></p>
<h1 align="center">VioletOS</h1>
<p align="center">Your Windows desktop, in violet glass.</p>

VioletOS gives Windows 10 and 11 a new desktop: a menu bar, a dock, search, notifications
and a lock screen, all in dark glass. It runs on top of Windows; your apps and games work as
before, and one shortcut (Ctrl+Alt+Shift+E) brings the normal desktop back.

**[Download Violet-Shell-Setup-1.5.0.exe](../../raw/main/download/Violet-Shell-Setup-1.5.0.exe)** · Free · Windows 10 and 11, 64-bit · 8.3 MB

![The VioletOS desktop](screenshots/desktop.jpg)

## Install

1. Download `Violet-Shell-Setup-1.5.0.exe` with the link above. It is also in the
   [`download`](download) folder, next to its SHA-256.
2. Open it. The installer is not signed yet, so Windows SmartScreen shows "Windows protected
   your PC": click **More info**, then **Run anyway**.
3. Done. It installs for your account only and starts.

To update, run the new installer over the old version. To remove it: Windows Settings →
Apps → Installed apps → Violet Shell → Uninstall.

## New in 1.5.0

- **Bloatware Removal**: take Copilot off, keep, restrict or uninstall Microsoft's apps, and
  pause their background tasks while you play. Everything can be put back.
- **App switcher**: Alt+Tab shows your open windows as large icons on a sheet of glass.
- The menu bar stays, Windows' own notification banners stay hidden while VioletOS shows its
  own, and the keyboard drawing lights up as you press keys.

All of it: [release notes](github/RELEASE-NOTES-1.5.0.md).

| | |
| --- | --- |
| ![Bloatware Removal](screenshots/bloatware-removal.jpg) | ![The app switcher](screenshots/app-switcher.jpg) |

## This repository

It holds the installer (`download/`), the website, and the kit the website was made from.

Report problems under **Issues**. In VioletOS, **Settings → About → Copy problem report**
puts what is needed on the clipboard: paste it into the issue.

## The website

A static site: `node build.mjs` turns the files below into plain HTML, CSS and pictures in
`dist/`, and `.github/workflows/pages.yml` publishes that folder with GitHub Pages on every
push to `main`.

| Where | What |
| --- | --- |
| `content/version.json` | Version, file name, size, SHA-256 and download address. The download button and every place that names the version read this file |
| `content/copy.json` | The words of the pages (hero, install help, privacy, footer) |
| `content/features.json` | The features of the home page, in order, with their pictures |
| `content/faq.json`, `content/changelog.json` | Questions and the changelog |
| `screenshots/`, `brand/` | Pictures, icon, wallpapers, the dock's icons. Keep the file names when replacing them |
| `src/styles.css`, `src/site.js` | Look and the few conveniences (the live Island and dock, copy buttons, picture viewer) |
| `build.mjs` | The page templates and the build |

```bash
npm install
```

```bash
npm run preview
```

The second command builds and serves the site at `http://localhost:4173/VioletOS/`, the way
GitHub Pages will.

**A new release** is two edits: `content/version.json` (version, file, size, sha256, url,
date) and a new entry at the top of `content/changelog.json`. See
[`github/PUBLISH.md`](github/PUBLISH.md).

The site loads nothing from other servers: no analytics, no cookies, fonts bundled
(Inter and Oxanium, both SIL Open Font License).

VioletOS is an independent project, not affiliated with Microsoft or Apple.
