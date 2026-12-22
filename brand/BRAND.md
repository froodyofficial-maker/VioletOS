# VioletOS: brand notes

**Name.** VioletOS (one word, capital V, capital OS). The app inside the installer is still
called "Violet Shell" in version 1.5.0; near the download button the site may say
"VioletOS 1.5.0 (installs as Violet Shell)".

**What it is, in one line.** A calm, glassy desktop for Windows 10 and 11.

**The mark.** A block of obsidian with violet light in its veins (`icon-512.png`). It is an
original drawing. Use it on dark backgrounds, never stretched, recoloured or boxed in.

**Look.** Dark, deep violet (not neon), real glass: blurred backdrops, a faint white tint, a
lit top edge, large soft radii (20 to 28 px). Generous space, little decoration. Motion is
springy and short (0.2 to 0.5 s, ease `cubic-bezier(0.22, 1, 0.36, 1)`), and off under
`prefers-reduced-motion`. See `tokens.css`.

**Type.** Inter (SIL Open Font License; bundle it with the site, for example from the
`@fontsource-variable/inter` package, do not hot-link). Headlines semibold with tight
tracking (-0.025em), body 16 to 18 px at 1.6 line height. Do not use Apple's San Francisco
fonts on the site: they may not be redistributed.

**Voice.** Plain and specific. Say what a thing does. No superlatives ("revolutionary",
"blazing"), no claims that were not measured, no exclamation marks.

**Files here.**
- `icon-512.png`, `icon-256.png`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`
- `social-card.jpg` (1200 x 630, for link previews)
- `wallpaper-silk.jpg`, `wallpaper-obsidian.jpg` (2560 x 1600; the app's own wallpapers, good
  as hero backgrounds behind glass)
- `tokens.css`
