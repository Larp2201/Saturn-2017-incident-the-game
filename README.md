# The 2017 Saturn Incident

A 16-bit style pixel game for phones. You play as astronaut Callum B. Cheese on a 10-day MASA mission to Saturn with Boyd O. Algo, Christopher T., Anthony Was and Ahmed A. Alamin. Something is tapping on the hull. Something is whispering "o algo"...

## Chapters

One game, with every chapter on the **New Game** screen:

- **2017: The Saturn Incident** - the original story, rebuilt in **first-person 3D**. A bigger MASA-1 (vents, medbay, reactor core, fuel storage, cargo hold, hangar, maintenance tunnel and an observation deck), ten days instead of seven, a flashlight for blackouts, wrench fights with the Keys at night, scares in the vents, and a much longer last day: Anthony's last stand, crawling through the vents, restarting the reactor to break into the bridge, and the three-phase Keys Ahmed boss. Crew anger meters and hull damage from skipped problems are still in.
- **2019: The Retrieval Mission** - the sequel. Callum goes back to Saturn on the MASA Two with Thommas M. and Marcus K. to get the 2017 ship's flight recorder. Crew anger, your own guns, ship problems, flying, planet stops, Key attacks, sneaking through the frozen 2017 ship, and Meshach. Four endings, including the secret one.
- **2021: Callum Resurrection** - the tether snapped and Callum died out in space. The Keys brought him back. Pick a side:
  - **Junior Tf.**, the new astronaut on the MASA Three's 7-day trip to Pluto (with Thommas, Marcus and Meshach). The route passes Saturn. Something taps on the window with a key. Beat Zombie Callum, then go after the Keys or fly on to Pluto.
  - **Zombie Callum**, the villain. Work the Key city on Saturn, give speeches, hand out gold, win elections, rise through the ranks and take revenge with super strength. Beat Lord Keyth to become King of Saturn, or end up a worker in the mines.
  - Four endings.
- **2023: The Mercury Mission** - Thommas, Junior and two new recruits off the high street (Ollie and Blake) fly the MASA Four to Mercury, where the Keys have a secret base and have been sneaking Keys to Earth. Recruit your crew, survive three days on the ship, then fight through the caves under Mercury with your crew backing you up, stop the ritual, and face the Key Abomination.
- **Endless Drift** - fly alone for as long as you can. Build your own astronaut first: name, suit, hair colour and style, skin tone and visor. The top 5 runs are saved with names.

**Test mode** (on the New Game screen) lets you jump straight into any day, boss fight or ending path of any chapter. Test runs don't touch your saved games.

On every ship, your crewmates walk around and do their own thing while you work.

Every chapter has its own set of tasks, a gun wheel (tap **GUN**, or press C) when you have more than one gun, and close-up views when you inspect objects.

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

- **Phone:** left thumb = joystick, **A** = talk / use / fire, **B** = pause menu. Pause button in the top-right corner. In the 3D 2017 chapter, drag on the right half of the screen to look around and tap **LIGHT** for the flashlight.
- **Keyboard:** arrows or WASD to move, Z / Space / Enter = A, X / Esc = B, C / G / Tab = gun wheel, P = pause. In the 3D 2017 chapter, click the game to look with the mouse (left click = A), WASD to walk, left/right arrows to turn, F = flashlight.

## Settings

Music, sound effects, text speed, monster voices, screen shake, **day length** (5, 10 or 20 minutes per day), **3D quality** (lower it if the 2017 chapter is slow on your phone) and **look speed**.
