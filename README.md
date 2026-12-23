# No Kitty!

A browser comedy about being a cat and getting away with it. One cat, one living room, two humans. Solve point-and-click puzzle chapters, or just be a cat in free play.

## Play

Open `index.html` in a browser, or run `npm start` and go to http://localhost:8000. There is nothing to install or build.

### Chapters

Four so far: The Warm Spot, Breakfast at Five, The Chicken and Fetching the Sunset. Every puzzle has to be solved to move on, and nothing gives a hint unless you ask. All the answers are in [docs/puzzles.md](docs/puzzles.md).

- Pick a move (**Sniff**, **Meow**, **Paw**, **Shove** or **Pounce**), then tap or click something in the room. The line above the moves says what is about to happen, and the cat walks there by itself. The move stays picked until you pick another.
- Drag to look around. On a phone the room is wider than the screen.
- Tap something in the bag, then tap where to use it (another thing in the bag counts), or press **Look closer**.
- **Find** outlines everything you can touch.
- **Hint** gives a nudge, then a bigger one, only when you press it.
- To aim a jump, pull back like a slingshot and let go.
- Words stay up long enough to read. Tap a bubble to clear it, or anywhere in the room (Enter or Space on a keyboard) to move a scene on sooner.
- With a keyboard, 1 to 5 pick a move, the left and right arrows step through the things in the room, and Enter does it. Tab moves through the buttons and Escape closes a close-up.

### Free play

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk | Arrows or A and D | Arrow buttons |
| Jump | Up, W or Space | Jump |
| Drop down | Down or S | Down arrow |
| Do the crime you're next to | Hold E | Hold the yellow button |
| Innocent face or slow blink | F | Innocent face |
| Meow | M | Meow |
| Crime list | L | Crimes |

Progress saves in the browser.

## Look

The room, eight things in it (the plant, vase, lantern, bird, food bowl, dates, rolled rug and box), both cats and the couple come from painted pictures in `art/`. So do the things in the bag and in the puzzle close-ups, from `art/props/`. Everything else, such as what they hold and whatever a puzzle has to be read from, is painted by code. If a picture doesn't load, the code paints that thing instead. The Home Screen icons are Snax's face from the same code. Each piece of scenery is painted once and kept, then the hour's light is laid over the top, so a morning, a sunset and 4 AM all come from the same painting. Pick Snax or Cuddlez on the title screen.

## Faces

The big moments get a close-up: being caught, being forgiven, a perfect crime, a nap photo and the 4 AM wake-up. The room holds still for most of them, and any new press cuts one short. They are off when the device asks for reduced motion.

## Files

| File | What it holds |
| --- | --- |
| `js/data.js` | The room and the crimes as plain tables: positions, timings, costs, words |
| `js/game.js` | The rules: cat, human, meters, day and night |
| `js/story.js` | The puzzle engine: things to tap, things to carry, goals, hints, walking there, scenes |
| `js/verbs.js` | The five moves, which chapter actions each one covers, and what the cat thinks when one does nothing |
| `js/chapter1.js` to `chapter4.js` | One chapter each: its puzzles, words and hints |
| `js/paint.js` | The brushes: a slow one for the room, a soft one for cats and people, a quick one for whatever moves |
| `js/scenery.js` | The room and everything in it, painted once and kept |
| `js/pictures.js` | The painted pictures in `art/`, and where each one goes |
| `js/cat-pictures.js` | The cats' painted heads and bodies, and how each pose and mood puts them together |
| `js/couple-pictures.js` | The couple's painted heads and body parts, and which face goes with which mood |
| `js/cats.js`, `couple.js` | Snax, Cuddlez and the couple: their painted parts, poses and faces |
| `js/looks.js` | Which cat is playing, and which of the couple is home |
| `js/light.js` | The hour of the day: the sky, and where its light falls |
| `js/draw.js` | Puts each frame together: poses, faces, props and light |
| `js/draw-story.js`, `draw-chapter2.js` to `draw-chapter4.js` | What the chapters add to the room, plus outlines and speech bubbles |
| `js/closeups.js`, `closeups2.js` to `closeups4.js` | The puzzles that open up in a window of their own |
| `js/closeup-pictures.js` | The painted pictures in `art/props/`, for the bag and the close-ups |
| `js/story-ui.js` | The controls: moves, bag, goals, hints and menu |
| `js/story-view.js` | Taps, dragging, aiming, camera and the chapter list |
| `js/audio.js` | Synthesised sounds |
| `js/main.js` | Keyboard, touch, camera and the pop-up screens |

## Putting it online

`.github/workflows/pages.yml` runs the tests and publishes the game to GitHub Pages every time `main` changes. It publishes only what the game needs, so the puzzle answers in `docs/` stay off the site. In the repository's settings, the Pages source has to be **GitHub Actions**.

Added to a phone's Home Screen, the game opens full screen (`manifest.json`, `icons/`). Every path is relative, so it works at any address.

## Moving to another engine

`data.js`, `game.js`, `story.js`, `verbs.js` and the chapter files never touch the browser. Each step, `game.update(dt, input)` reads the input, changes plain state and queues events such as `crash` or `sneeze`. It also names the animation to play (`cat.anim`, `owner.react`) and how far through it is. Close-ups work the same way: `game.shot` says whose face, for how long and with what words. A display that can show them sets `game.closeups = true`. A Godot version would load the tables, port `game.js` to GDScript and play its own animations by those names. The pictures in `art/` carry over as they are. The files that draw, play sound or read input would be replaced.

## Tests

`npm test` runs the rules in Node 20 or later. No packages needed.
