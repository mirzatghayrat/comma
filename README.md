# Comma

Arslan's cat. A small black cat who lives on your Mac desktop.

![The same instant from eight sides: he walks, trots, gallops and slows down again, and now and then his bones are shown](media/angles.webp)

One cat, eight cameras, the same instant in all of them. Blue is the skeleton he is drawn from.

**[See him move, and meet Arslan](https://aralem.dev/comma/)**

**[Download for Mac](https://github.com/mirzatghayrat/comma/releases/latest)** · macOS 11 or later, Apple silicon and Intel, under 1 MB

Nothing here is a recording. He is drawn afresh in every frame, from a skeleton of a few dozen numbers, so he can stop half way through anything, look round at you, and think better of it.

- **He has his own day.** Long sleep at noon and in the small hours, wild at dusk. He washes, stretches, stares at nothing, hunts, gets the zoomies, and sits on the top edge of your windows.
- **He notices you.** The ears hear first, one at a time, also in his sleep. Come near with the pointer while he lies there and he may look, show his belly, or not bother. Tap his head and he may answer. Pick him up and he hangs from your hand.
- **He keeps to the edges.** Anything he brings along appears in a corner of the screen, never over what you are doing. When you have been working for a long time without a break, he comes and says so.
- **Three coats:** black, ink with gold, gold with ink.

<table>
<tr>
<td width="33%"><img src="media/stretch.webp" alt="A stretch, front and then back"><br>A stretch, front and then back</td>
<td width="33%"><img src="media/wash.webp" alt="A wash"><br>A wash</td>
<td width="33%"><img src="media/belly.webp" alt="Down on his side, and over"><br>Down on his side, and over</td>
</tr>
<tr>
<td width="33%"><img src="media/hunt.webp" alt="The hunt"><br>The hunt</td>
<td width="33%"><img src="media/jump.webp" alt="Up on a window, and down"><br>Up on a window, and down</td>
<td width="33%"><img src="media/hang.webp" alt="Picked up"><br>Picked up</td>
</tr>
</table>

## Install

Open the [disk image](https://github.com/mirzatghayrat/comma/releases/latest), drag Comma to Applications and open it. He walks in from the side. The cat in the menu bar has the switch, the coats and Quit.

The app is signed and notarized by Apple. The first time, macOS asks whether to open something from the internet: choose Open.

## How he learned to move

There is no motion capture in him, and no drawn frames. His gallop comes from a strip of photographs that Eadweard Muybridge took in 1887, of a cat running past a row of cameras.

![Left: the photographs. Middle: four points read off each of them. Right: the cat](media/from-photographs.webp)

1. **Read the photographs.** In each of the thirteen that make up one stride: where is the hip, the middle of the back, the shoulder, the head? That is 104 numbers. They are the table `STRIDE` in [`src/body.js`](src/body.js).
2. **Join them up.** A smooth curve runs through the thirteen poses and closes on itself, so he can gallop at any speed and be stopped at any point of the stride.
3. **Put a body on it.** The back is one curve through those points and each leg is another, down to a paw that stays where it was put until it lifts again.
4. **Give it weight.** Everything is on springs. The tail and the ears arrive late, the chest sinks when he lands, and he leans back to stop.

![Seven moments of one stride: the photograph with its points, the points alone, the cat](media/stride.webp)

The poses for lying, washing, stretching and the rest are written by hand as functions of time, and go through the same springs.

### Before and now

The same orders, given to an early version and to this one.

**Running and stopping.** He used to run like a stiff tube. Now he gathers, pushes off and is stretched out in the air.

![Running, before and now](media/then-now-run.webp)

**Jumping.** He crouches first, leaves the ground with straight hind legs, and lands on his front paws.

![Jumping, before and now](media/then-now-jump.webp)

**Lying down and rolling over.** He used to lie on his back in a heap, legs folded into the body. Now he settles on his side, stretches, and rolls over with his paws in the air.

![Rolling over, before and now](media/then-now-roll.webp)

## What he can see

He reads where the pointer is and whether its button is down, where windows are and how big they are, how long ago a key or the mouse was last used, which desktop is in front, and whether the Mac is in light or dark mode. He never reads what a window is called or what is in it, or which key it was. He asks for no permissions, has no network code, and writes only his own settings.

To know which desktop is in front he asks a private macOS framework (SkyLight), and to draw at the full rate of your screen he turns off a private WebKit setting. If either is missing he does without it.

## How it is made

| Where | What |
|---|---|
| `src/shader.js` | how he is drawn: one soft shape in WebGL2, the face flat on top so that it stays crisp |
| `src/poses.js`, `src/body.js` | every pose as a function of time, and the springs, weight, tail, ears and eyes that carry him from one to the next |
| `src/life.js` and the rest of `src/` | what he does and why, each behaviour a small generator function |
| `mac/main.swift` | a clear window over the desktop, screens and desktops, the menu |
| `build.sh` | puts the scripts into one page and the page into an app |
| `site/` | the web page; `site/build.sh` puts it together to look at here, and [aralem.dev/comma](https://aralem.dev/comma/) serves it |

The scripts have no dependencies and share one scope; `build.sh` lists them in order, and each file builds on the ones before it.

### Build it yourself

You need the Xcode command line tools (`xcode-select --install`).

```bash
git clone https://github.com/mirzatghayrat/comma.git
cd comma
./build.sh
open build/Comma.app
```

`release.sh` makes the disk image.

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

`coat` is `icon`, `ink` or `gold`. `"on": false` walks him off the screen, and then he quits. When stdin closes he quits at once. If he ends with an error, his page had stopped answering or could no longer draw: start him again.

## License

The code is under [Apache 2.0](LICENSE). Two small functions in `src/shader.js` are by [Inigo Quilez](https://iquilezles.org/articles/) under the MIT License; the notice is at the top of that file. The photographs and films of Arslan in `site/arslan` are not: they are private pictures, shown here with all rights reserved. The fonts in `site/fonts` are under the [SIL Open Font License](site/fonts/OFL.txt). The photographs of a running cat are from Eadweard Muybridge, *Animal Locomotion*, 1887, and are in the public domain; the scan is from the [Wellcome Collection](https://iiif.wellcomecollection.org/image/V0048771/full/1400,/0/default.jpg).
