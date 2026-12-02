# The 2017 Saturn Incident

A 16-bit style pixel game for phones. You play as astronaut Callum B. Cheese on a 7-day MASA mission to Saturn with Boyd O. Algo, Christopher T., Anthony Was and Ahmed A. Alamin. Something is tapping on the hull. Something is whispering "o algo"...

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
