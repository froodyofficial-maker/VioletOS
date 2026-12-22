# VioletOS: the words

Use these as written. Shorten where the layout needs it; do not add claims.
On the site the features are named **the Island**, **Search** and **Files**.

## Hero

**Headline (pick one)**
- Your Windows desktop, in violet glass.
- A calmer desktop for Windows.
- Windows underneath. Violet on top.

**Under it**
VioletOS gives Windows 10 and 11 a new desktop: a menu bar, a dock, search, notifications
and a lock screen, all in dark glass. Your apps and games run as before.

**Button**
Download for Windows · *version* · *size*

**Under the button**
Free. Windows 10 and Windows 11, 64-bit. No account.
The installer is not signed yet, so Windows asks once before it runs. [What you will see](/install/)

## What it is (three statements)

- **A desktop, not a theme.** A menu bar at the top, a dock at the bottom, search in the
  middle. The Windows taskbar and Start menu step aside while VioletOS runs.
- **Everything you have keeps working.** It runs on top of Windows. Every app, game, driver
  and file is exactly where it was.
- **One shortcut back.** Ctrl+Alt+Shift+E brings the normal Windows desktop back at any
  moment. Uninstalling leaves nothing changed.

## Features

### The menu bar and the Island  (dynamic-island.jpg, settings-island.jpg)
A slim bar at the top with the app's name, the clock, Wi-Fi, sound and battery. Under an
app it takes the colour of that app's title bar, so it reads as part of the window.
In its middle sits the Island: a small black pill that shows the song with its cover,
running timers and alarms, and speaks up briefly when something changes: the volume, the
charger, headphones, Caps Lock, a finished download, an app using the microphone.

### The dock  (desktop.jpg)
Your apps in a row of glass that magnifies under the pointer. With an app open it stays out
of the way: tap the Windows key or touch the bottom edge of the screen and it is there.
Its glass shows what is really behind it. Apps keep their own icons; drag to reorder, drop
one off to remove it, or give any app an icon of your own.

### Search  (spotlight.jpg)
Alt+Space, or simply start typing on the desktop. Apps, files, sums, unit conversions,
settings and commands on one sheet of frosted glass.

### Notifications  (notifications.jpg)
Messages, mail and reminders from your apps arrive as glass banners at the top right, with
the app's own icon. Click one to open its app, swipe it away, or let it go by itself.
Everything is still in Windows' notification centre.

### Mini player  (mini-player.jpg)
Leave a YouTube video and it follows you: a small card in the corner with the picture and
the controls. Back on the tab, it is gone. Works with Chrome, Edge, Firefox, Brave, Opera
and Vivaldi.

### Lock screen and idle screen  (lock.jpg, idle.jpg, settings-idle.jpg)
A lock screen with a passcode of your own. And when you step away, an idle screen: a large
clock, slow aurora, your photos, the song that is playing, or words you choose.

### Settings, for VioletOS and for Windows  (settings-windows.jpg, settings-appearance.jpg, settings-privacy.jpg)
One Settings app for both: display, sound, network, Bluetooth, accounts, privacy and
updates next to VioletOS's own options. Changes are listed, and can be undone.

### ObsidianSense  (sense.jpg)
Four power modes, from Minimal (cool, quiet, long battery) to Nitro (everything Windows
will give). Game Mode quiets background apps while you play, and one app of your choice
goes first in line for the processor. It tells you what Windows really granted. It decides
who goes first; it does not make the hardware stronger, and it says so.

### Bloatware Removal  (bloatware-removal.jpg)

Take Copilot off your PC with one button. For Microsoft's other apps (Teams, OneDrive,
Widgets, the new Outlook and more) choose for each one: keep it, hold it back so it cannot
run behind your back, or uninstall it. While you play, their background tasks are paused.
Everything can be put back.

### App switcher  (app-switcher.jpg)

Alt+Tab shows your open windows as large icons on one sheet of glass. Let go to switch.

### WidgetOS  (widgetos.jpg)
Design your own desktop widgets on a canvas: text, shapes, pictures and live values such as
the time, the weather, the battery or the song. Place them anywhere on the desktop.

### Pointers and trails  (settings-cursor.jpg)
Use your own pointers: pictures, GIFs, .cur and .ani files or whole packs. Add a trail
(26 to choose from, including comet, sparks, sakura and Pride flags), click effects, and a
pointer that grows when you shake the mouse to find it.

### A keyboard where any key opens anything  (settings-keyboard.jpg, settings-shortcuts.jpg)
Give any key a job: open an app, a file or a website, control music, type a text. That
includes keys you never use, like a Copilot key or a laptop maker's own button.

### Its own apps  (finder.jpg)
Files with a quick preview on the space bar, and small apps that each do one thing more
than the one they stand in for:

- **Text**: end a line with = and the answer appears beside it.
- **Calculator**: a sheet where every line is live. Name values and reuse them.
- **Clock**: timers and alarms that stay in the Island.
- **Calendar**: type "Dinner with Sam Friday 7pm" and it becomes an event.
- **Weather**: the best hours of the day to go out. No ads, no news.
- **Stickies**: pin a note to the desktop.
- **Photos**: pulls the colours out of a picture.
- **Paint**: mirror your strokes up to 16 ways. Layers included.
- **Snip**: puts a screenshot on a clean backdrop and blurs what is private.
- **Player**: a live visualiser and A-B loop.
- **Recorder**: plays a recording without the silences.
- **Camera**: a photo booth with live filters.
- **Activity**: says what a process is before you end it.
- **Terminal**: keeps the commands you reuse.
- **Characters**: find a symbol by what it means.

## Yours to change  (icons.jpg, settings-appearance.jpg)
The accent colour, how clear or frosted the glass is, the wallpaper (two come with it), the
size and behaviour of the dock, every shortcut, the icon of any app. All settings are plain
files you can read and back up.

## Light on the machine
- Written in Rust, drawing with the WebView2 that Windows already has. It is not built on
  Electron and does not ship its own browser.
- The installer is about *size* (from `version.json`).
- When a game or a film takes the whole screen, VioletOS pauses its animations and steps
  out of the way.
- Settings → Performance shows how much memory VioletOS is using on your machine, live.

(Do not state a memory figure: it depends on the graphics driver and the Windows version.)

## Safe to try
- **Back to the normal desktop at any time:** Ctrl+Alt+Shift+E, or Start menu → Violet
  Shell → Restore Windows Explorer.
- **Installs for your account only.** No administrator prompt. It goes into your own
  programs folder and adds one entry to start with Windows.
- **Uninstalling** brings back the taskbar and the Windows desktop and removes VioletOS.
  Your VioletOS settings are kept in case you return; delete the `VioletShell` folder in
  `%APPDATA%` to remove them too.
- **A watchdog** restores the Windows desktop by itself if VioletOS ever stops.
- This is a young project. Try it on a machine where a surprise would not hurt, and report
  what goes wrong.

## Installing  (the /install/ page, and a short version under the download button)

1. Download `Violet-Shell-Setup-<version>.exe`.
2. Open it. Because the installer is not yet signed with a publisher certificate, Windows
   SmartScreen shows a blue window: **"Windows protected your PC"**. Click **More info**,
   then **Run anyway**. Your browser may also ask whether to keep the file.
3. That is all: there are no pages to click through. VioletOS installs for your account,
   fetches Microsoft's WebView2 runtime if your PC does not have it, and starts.

**Checking the file.** The SHA-256 of the installer is shown next to the download button.
In PowerShell: `Get-FileHash .\Violet-Shell-Setup-<version>.exe` and compare.

**Updating.** Run the new installer over the old version, even while VioletOS is running.
Settings, widgets, notes and icons are kept.

**Uninstalling.** Windows Settings → Apps → Installed apps → Violet Shell → Uninstall.

**Needs.** Windows 10 (a current version) or Windows 11; 64-bit (x64). About 20 MB of
disk space.

## Privacy  (the /privacy/ page)

**The website** has no analytics, no cookies and no third-party scripts. Downloads are
served by GitHub, which sees your IP address as any web server does.

**The app** has no account, no telemetry and no advertising. It contacts the internet only
for these, and only when you use them:

- **Weather**: the place you choose is sent to Open-Meteo to get the forecast.
- **Mini player**: the video is played from YouTube, and if the browser's address cannot be
  read, the video's title is searched on YouTube once.
- **Installing**: if your PC lacks Microsoft's WebView2 runtime, the installer downloads it
  from Microsoft.
- **Web search** from Search opens your own browser with your search engine.

Your settings, notes and widgets stay in files on your PC. Notifications are read from
Windows to show them and are not stored or sent anywhere.

## Footer
VioletOS *version* · SHA-256 *checksum* · Changelog · Install help · Privacy · GitHub

VioletOS is an independent project. It is not affiliated with, endorsed by or sponsored by
Microsoft or Apple. Windows is a trademark of the Microsoft group of companies. YouTube is a
trademark of Google LLC.
