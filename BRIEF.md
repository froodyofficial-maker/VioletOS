# Brief: the VioletOS website

## Goal

One job: a visitor understands in ten seconds what VioletOS is, sees that it is beautiful,
trusts it enough to download it, and gets the installer in one click. Free version only.

## What VioletOS is (say this, in these terms)

VioletOS is a desktop for Windows 10 and 11: a menu bar, a dock, search, notifications, a
lock screen, settings and a set of small apps, all in dark violet glass. It runs on top of
Windows and takes the place of the taskbar and Start menu. Every Windows app keeps working.
One shortcut (Ctrl+Alt+Shift+E) or the uninstaller brings the normal Windows desktop back.

It is **not** a separate operating system and does not replace Windows. The name is
VioletOS; the first screen must still make clear that it installs on Windows. Do not write
"new OS", "replaces Windows" or "Windows alternative".

## Hard rules

1. **Free download only.** No prices, no checkout, no "Buy", no licence keys, no accounts,
   no email capture, no waiting list. Do not mention Pro at all.
2. **No tracking.** No analytics scripts, no cookies, no third-party embeds, no fonts or
   scripts from other servers. Everything is served from the site itself.
3. **Honest claims only.** Use the wording in `content/copy.md`. Do not add numbers,
   benchmarks, user counts, reviews, awards, press logos or testimonials: there are none.
   Do not promise that it makes games faster.
4. **Trademarks.** Not affiliated with Microsoft or Apple; say so in the footer. No Windows
   logo, no Apple logo, no macOS screenshots, no "like macOS". "for Windows 10 and 11" as
   plain text is fine. On the site the features are called **the Island**, **Search** and
   **Files** (not the names another company uses for its own products), exactly as in
   `content/`.
5. **The download button reads `version.json`** (version, file name, size, SHA-256, URL).
   Nothing about the version is hard-coded elsewhere, so a new release is one file edit.
6. **Say plainly that the installer is unsigned** and what Windows will show (see "Installing"
   in the copy). This goes right under the download button, not hidden in a FAQ.
7. **Accessible and fast.** Real text, not text in images. Alt text on every picture (the
   screenshots' `README.md` has them). Contrast at least 4.5:1. Keyboard reachable.
   `prefers-reduced-motion` turns animation off. Images lazy-loaded and served in modern
   formats at sensible sizes (the largest screenshots are 2880 px wide: resize them). No
   layout shift. Works without JavaScript for reading and downloading.
8. **Works on a phone**, where the download button becomes "Download on your PC" with a
   way to send oneself the link (a plain `mailto:` or copy-link button; no forms).

## Technology

A static site, built so that the output is plain files: GitHub Pages serves it from the
repository `VioletOS` (project site, so every path must work under `/VioletOS/`; use
relative URLs or a configurable base path). Any static generator or plain HTML/CSS is fine;
keep dependencies few. `github/pages.yml` deploys a `dist/` folder; adapt it to the build.

## Pages

**Home** (one long page; this is nearly the whole site)

1. *Hero.* Mark, name, one-line statement, download button with version, size and
   "Windows 10 and 11, 64-bit" under it, and the SmartScreen note. Behind it: the silk
   wallpaper with the `desktop.jpg` screenshot on a glass frame.
2. *What it is* in three short statements (from the copy).
3. *Features*, each with its picture: the bar and the Island, the dock, Search,
   notifications, mini player, lock and idle screens, Settings, ObsidianSense, WidgetOS,
   pointers and trails, the keyboard, the apps. Alternate picture left and right; glass
   cards; let the pictures be large.
4. *Yours to change*: accent colour, glass, wallpapers, icons, dock, shortcuts.
5. *Light on the machine*: the measured facts from the copy, with their caveats.
6. *Safe to try*: how to get Windows' desktop back, what the installer touches, uninstall.
7. *Questions* (`faq.json`).
8. Download again, then the footer: version, checksum, changelog link, privacy link, the
   not-affiliated line, link to the GitHub repository.

**Download / install help** (`/install/`): step by step with what SmartScreen shows,
checksum verification, updating (run the new installer over the old one), uninstalling.

**Changelog** (`/changelog/`): from `changelog.json`.

**Privacy** (`/privacy/`): the text in the copy. Short and exact.

**404.**

## Look

Follow `brand/BRAND.md` and `brand/tokens.css`. The site should feel like the product:
dark violet, real glass (blurred backdrops over the wallpaper, lit top edges), big soft
radii, calm motion. The obsidian look (cut corners, the Oxanium typeface, glowing veins) is
used in the product only for ObsidianSense; on the site use it only in that one section.
Do not make it look like a template: no gradient blobs, no emoji as icons, no stock art.

## Done means

- Lighthouse (mobile): performance, accessibility, best practices and SEO all 95 or above.
- The download button works from `version.json`, and shows version, size and checksum.
- No request leaves the site's own origin (except the download itself, to GitHub Releases).
- Every statement on the site is in `content/` or follows from it.
- Open Graph and Twitter card tags with `brand/social-card.jpg`; favicon set; a sitemap.
