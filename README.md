# The 2017 Saturn Incident: 3D Edition

A first-person 3D game for phones and PCs. You are astronaut Callum B. Cheese on a ten-day MASA mission to Saturn with Boyd O. Algo, Christopher T., Anthony Was and Ahmed A. Alamin. Something is tapping on the hull. Something is whispering "o algo"...

The crew have their real faces, taken from the original 2017 Saturn Incident video, on blocky low-poly astronauts in white MASA suits.

## What's in it

- **The MASA-1, in 3D:** engine room, crew quarters, medbay, lab, pod bay, two long corridors, reactor core, mess hall, fuel storage, cargo hold, hangar, a maintenance tunnel, crawl-through vents, the bridge and an observation deck.
- **Ten days.** Each day has its own tasks and minigames, ship problems you fix by holding A (fires, a hull crack, coolant valves, breakers), and night scenes. If you skip a problem, the hull takes damage.
- **Scares and fights:** something in the vents, a body scan that shows a key inside Ahmed, an empty bunk and a figure in the doorway, wrench fights with the Keys at night, a blackout in the maintenance tunnel, and a Key nest in the cargo hold.
- **The last day:** the pod crash, Boyd and Christy's deaths, Anthony's last stand, the vent crawl, Ahmed turning, Anthony's guns, restarting the reactor to break into the bridge, a corridor full of Keys, then the three-phase Keys Ahmed boss.
- **Three endings:** good, alternate and bad.
- **Chapter Select** on the title screen jumps straight into any day or any part of the last day. Playing from there doesn't change your saved game.
- Crewmates walk around the ship and do their own thing while you work.

This edition is just the 2017 story. The classic 2D edition (with the 2019, 2021 and 2023 chapters) is kept at the git tag `classic-edition`, and its apps are the releases up to build 12. The two editions have different app IDs, so both can be installed at the same time.

## Getting the APK and IPA

Every time something is pushed to `main`, GitHub Actions builds both apps (about 5–10 minutes):

1. Open the **Releases** section of this repo (or the **Actions** tab → latest run → Artifacts).
2. **Android:** download `Saturn-Incident-3D.apk` on your phone and open it. Allow "install unknown apps" for your browser if asked.
3. **iPhone:** download `Saturn-Incident-3D.ipa`, open it in **Feather**, sign it with your certificate and install it.

You can also start a build by hand: **Actions → Build APK and IPA → Run workflow**.

## Controls

- **Phone:** left thumb = move, drag on the right half of the screen = look. **A** = use / talk / fire (hold it for fires, valves and breakers), **B** = pause. **RUN** = sprint, **LIGHT** = flashlight, **GUN** = gun wheel. Pause button in the top-right corner.
- **PC:** click the game to look with the mouse (if the browser won't lock the mouse, hold the button and drag to look). WASD to walk, Shift to sprint, left/right arrows to turn. E / Space / left click = use and fire (hold for fires, valves and breakers), F = flashlight, C / G / Tab = gun wheel, Esc or P = pause.

Sprinting uses stamina. When the bar runs out, Callum is out of breath until it refills.

## Settings

Music, sound effects, text speed, day length (5, 10 or 20 minutes), 3D quality (lower it if the game is slow on your phone), look speed, field of view, invert look, screen shake and monster voices.

## What's inside

| Folder | What it is |
|---|---|
| `www/index.html` | The whole game in one file. This is the file the apps run. |
| `game-src/` | The game's source code, split into parts. Run `python3 game-src/build.py` to rebuild `www/index.html`. |
| `android/` | Android app (a full-screen landscape WebView). |
| `ios/` | iPhone app (a full-screen landscape WKWebView), built with XcodeGen. |
| `.github/workflows/build.yml` | The automatic APK + IPA build. |
