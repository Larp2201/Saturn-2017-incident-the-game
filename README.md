# The 2017 Saturn Incident

A 16-bit style pixel game for phones. You play as astronaut Callum B. Cheese on a 7-day MASA mission to Saturn with Boyd O. Algo, Christopher T., Anthony Was and Ahmed A. Alamin. Something is tapping on the hull. Something is whispering "o algo"...

## Three ways to play

- **2017: The Saturn Incident** - the original story.
- **2019: The Retrieval Mission** - the sequel. Callum goes back to Saturn on the MASA Two with Thommas M. and Marcus K. to get the 2017 ship's flight recorder. Crew status and anger meters (yes, you can punch Thommas), your own blaster with limited ammo, ship problems that wreck the hull if you ignore them, flying sections, planet stops (Mars, Rock 19, Io), Key attacks, sneaking through the frozen 2017 ship, and Meshach. Four endings, including a secret one.
- **Endless Drift** - fly alone for as long as you can. Your best runs are saved.

## Getting the APK and IPA

Every time something is pushed to `main`, GitHub Actions builds both apps (about 5–10 minutes):

1. Open the **Releases** section of this repo (or the **Actions** tab → latest run → Artifacts).
2. **Android:** download `Saturn-Incident.apk` on your phone and open it. Allow "install unknown apps" for your browser if asked.
3. **iPhone:** download `Saturn-Incident.ipa`, open it in **Feather**, sign it with your certificate and install it.

You can also start a build by hand: **Actions → Build APK and IPA → Run workflow**.

## What's inside

| Folder | What it is |
|---|---|
| `www/index.html` | The whole game in one file. This is the file the apps run. |
| `game-src/` | The game's source code, split into parts. Run `python3 game-src/build.py` to rebuild `www/index.html`. |
| `android/` | Android app (a full-screen landscape WebView). |
| `ios/` | iPhone app (a full-screen landscape WKWebView), built with XcodeGen. |
| `.github/workflows/build.yml` | The automatic APK + IPA build. |

## Controls

- **Phone:** left thumb = joystick, **A** = talk / use / fire, **B** = pause menu. Pause button in the top-right corner.
- **Keyboard:** arrows or WASD to move, Z / Space / Enter = A, X / Esc = B, P = pause.

## Settings

Music, sound effects, text speed, monster voices, screen shake and **day length** (5, 10 or 20 minutes per day).
