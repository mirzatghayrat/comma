# Comma

Arslan's cat. A small black cat who lives on your Mac desktop.

![The cat walks, sits and listens, stalks something, and rolls over for a hand](media/comma.gif)

Nothing here is a recording. He is drawn afresh in every frame, from a skeleton of a few dozen numbers, so he can stop half way through anything, look round at you, and think better of it.

- **He has his own day.** Long sleep at noon and in the small hours, wild at dusk. He washes, stretches, stares at nothing, hunts, gets the zoomies, and sits on the top edge of your windows.
- **He notices you.** The ears hear first, one at a time, also in his sleep. Come near with the pointer while he lies there and he may look, show his belly, or not bother. Tap his head and he may answer. Pick him up and he hangs from your hand.
- **He keeps to the edges.** Anything he brings along appears in a corner of the screen, never over what you are doing. When you have been working for a long time without a break, he comes and says so.
- **Three coats:** black, ink with gold, gold with ink.

## Build and run

You need a Mac with macOS 11 or later and the Xcode command line tools (`xcode-select --install`).

```bash
git clone https://github.com/mirzatghayrat/comma.git
cd comma
./build.sh
open build/Comma.app
```

He walks in from the side. The cat in the menu bar has the switch, the coats and Quit. There is no ready-made download yet.

## What he can see

He reads four things: where the pointer is, where windows are and how big they are, how long ago a key or the mouse was last used, and which desktop is in front. He never reads what a window is called or what is in it, or which key it was. He asks for no permissions, has no network code, and writes only his own settings.

To know which desktop is in front he asks a private macOS framework (SkyLight), and to draw at the full rate of your screen he turns off a private WebKit setting. If either is missing he does without it.

## How it is made

| Where | What |
|---|---|
| `src/shader.js` | how he is drawn: one soft shape in WebGL2, the face flat on top so that it stays crisp |
| `src/poses.js`, `src/body.js` | every pose as a function of time, and the springs, weight, tail, ears and eyes that carry him from one to the next |
| `src/life.js` and the rest of `src/` | what he does and why, each behaviour a small generator function |
| `mac/main.swift` | a clear window over the desktop, screens and desktops, the menu |
| `build.sh` | puts the scripts into one page and the page into an app |

The scripts have no dependencies and share one scope; `build.sh` lists them in order, and each file builds on the ones before it.

### Test

```bash
npm install
npm test
```

This runs him for five minutes of his own time per seed in a headless Chrome, with windows moving, the pointer going wild and screens changing, and fails if he gets stuck, leaps, leaves something behind or breaks.

### Inside another app

Start `Comma.app/Contents/MacOS/Comma --embedded` and there is no menu-bar item. Write one JSON line to its stdin for every change:

```json
{"on": true, "coat": "icon", "note": "You've been at it for {m} min"}
```

`coat` is `icon`, `ink` or `gold`. `"on": false` walks him off the screen, and then he quits. When stdin closes he quits at once.

## License

[Apache 2.0](LICENSE)
