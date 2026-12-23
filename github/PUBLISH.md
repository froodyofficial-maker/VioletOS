# Putting VioletOS online with GitHub

You need a GitHub account. Everything here is free for a public repository.

## 1. The repository

1. The repository exists: `froodyofficial-maker/VioletOS`, with this kit in it.
2. Put the finished website in it, next to the kit (the chat that builds it can push it).
3. **The app's source code does not belong here.** Only the website, the kit and the
   installer do.

## 2. The installer, as a Release

1. In the repository: **Releases → Draft a new release**.
2. Tag: `v1.5.0`. Title: `VioletOS 1.5.0`. Text: `github/RELEASE-NOTES-1.5.0.md`.
3. Attach both files from `download/`: `Violet-Shell-Setup-1.5.0.exe` and `SHA256SUMS.txt`.
4. **Publish release.** The installer is now at
   `https://github.com/froodyofficial-maker/VioletOS/releases/download/v1.5.0/Violet-Shell-Setup-1.5.0.exe`

## 3. Point the site at it

`content/version.json` points at the installer in `download/` for now. When the release exists,
put the address above in its `url` (that one file is all the download button reads), change
the download link in the repository's `README.md` to `../../releases/latest` and delete `download/` from the
repository: the release is then the one place the installer lives.

## 4. Turn on the site

1. The workflow is already in place: `.github/workflows/pages.yml`.
2. Repository **Settings → Pages → Source: GitHub Actions**.
3. **Actions → Deploy site → Run workflow**. A minute or two later the site is at
   `https://froodyofficial-maker.github.io/VioletOS/`. After that every push to `main`
   updates it.
   A domain of your own can be set on the same Settings page.

## For every new version

1. Draft a new release with the new tag and attach the new installer and its checksum.
2. Update `version.json` (version, file, size, sha256, url, date) and add an entry at the
   top of `changelog.json`. Push.

## Good to know

- **SmartScreen.** Until the installer is signed, Windows warns on first run and some
  browsers flag the download as uncommon. A code-signing certificate removes this over
  time. Do not tell visitors to turn their protection off; "More info →
  Run anyway" is the honest instruction.
- **Antivirus.** A program that replaces the desktop, watches keys for shortcuts and manages
  other windows can be flagged by mistake. If that happens, submit the installer to the
  vendor as a false positive (Microsoft has a form for Defender).
