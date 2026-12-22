# No Kitty!

A browser comedy about being a cat and getting away with it. This is the Phase 1 prototype: one cat, one living room, one human, two meters and eleven crimes.

## Play

Open `index.html` in a browser, or run `npm start` and go to http://localhost:8000. There is nothing to install or build.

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

## Faces

The big moments get a close-up: being caught, being forgiven, a perfect crime, a nap photo and the 4 AM wake-up. The room holds still for most of them, and any new press cuts one short. They are off when the device asks for reduced motion.

## Files

| File | What it holds |
| --- | --- |
| `js/data.js` | The room and the crimes as plain tables: positions, timings, costs, words |
| `js/game.js` | The rules: cat, human, meters, day and night |
| `js/draw.js` | All the artwork and animation, drawn on a canvas |
| `js/audio.js` | Synthesised sounds |
| `js/main.js` | Keyboard, touch, camera and the pop-up screens |

## Moving to another engine

`data.js` and `game.js` never touch the browser. Each step, `game.update(dt, input)` reads the input, changes plain state and queues events such as `crash` or `sneeze`. It also names the animation to play (`cat.anim`, `owner.react`) and how far through it is. Close-ups work the same way: `game.shot` says whose face, for how long and with what words. A display that can show them sets `game.closeups = true`. A Godot version would load the tables, port `game.js` to GDScript and play its own animations by those names. The other three files would be replaced.

## Tests

`npm test` runs the rules in Node 20 or later. No packages needed.
