# What lies in `link/` on Violet's site

- `index.html`, `icon.png`: the page the code in Violet's Phone app opens. It gives an Android phone Violet Link with the
  address of the PC already in it, and sends every other phone on to the PC. It sends nothing anywhere itself.
- `violet-link.apk`: the same file as in Violet's installer (`release/violet-link.apk`, made by `android/tools/pack.mjs`). The PC looks
  whether it is there before it shows a code that leads here.
- `android.json`: which Violet for Android the app installs with its button. Without it the button says that it isn't online yet.

      { "version": "0.2.0", "code": 6, "url": "https://…/link/Violet-0.2.0.apk", "size": 3280306, "sha256": "…" }

  The app takes only a package called `app.violet.launcher` that is signed with Violet's own key (its certificate is written in
  `Installer.kt`), whatever this file says.
