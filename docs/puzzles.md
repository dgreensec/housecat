# The puzzles, and how they fit together

**This gives away every answer.** Play first.

Three chapters, all in the living room. Each has a few problems that can be solved in any order, so being stuck on one leaves others to try. They meet at one last step. Hints come in three sizes (a nudge, a bigger nudge, the answer) and only when the player presses Think.

One puzzle runs through all three: the locked cupboard under the TV. Its lock has three picture dials, and the human lets slip one picture per chapter.

| Chapter | What the human says | Picture |
| --- | --- | --- |
| 1 | "The first one's the thing Kitty screams at through the window." | Bird |
| 2 | "...second one's the reason nobody sleeps in this house..." | Moon |
| 3 | "The last one's what I get when you sit on me like this." | Heart |

Opened early, it is only a joke. After the theft in chapter 3 it ends the game.

## Chapter 1: The Warm Spot

The human will not leave the warm end of the sofa while they have tea, a TV show and a blanket.

```mermaid
flowchart LR
  post[Scratch the post] --> thread[Hook the blanket's thread] --> tie[Tie it to the vacuum] --> route[Vacuum route] --> blanket((Blanket))
  post --> box[Open the box: cushion] --> bounce[Cushion on the sofa] --> jump[Aimed jump] --> phone[Drop the phone] --> pattern[Unlock pattern] --> mum[Call Mum] --> tea((Tea))
  box --> hide[Hide in the box]
  cracker[Cracker on the open windowsill] --> hide --> feather[Feather] --> sneeze[Tickle] --> pin[Remote's PIN] --> show((Show))
  blanket --> spot{{Warm spot}}
  tea --> spot
  show --> spot
```

- **Vacuum route:** it drives until it bumps into something. Left, up, left, up, left, down, left, up, right, down, left.
- **Aimed jump:** only the windowsill is high enough. Up and right, bounce off the cushion, land on the top shelf.
- **Pattern:** the letter N, for the word the human says all day.
- **PIN:** 326. Count the vases, plants and socks in the album, but leave out the two photos the cat is innocent of.

## Chapter 2: Breakfast at Five

It is 4 AM. The human gets up when it is light, it is seven, the bowl is empty and the birds sing.

```mermaid
flowchart LR
  plug[First earplug] --> ears((Ears))
  lie[Lie on them] --> foot[A foot comes out] --> sock[Steal the sock: they roll over] --> plug2[Second earplug] --> ears
  sock --> scoop[Breakfast in the sock] --> hide[Hide it] --> bowl((Bowl))
  chart[Morning chart] -.-> hide
  sock --> jar[Dropped jar] --> melt[Warm it on the TV box] --> spoon[Shiny spoon] --> mirrors[Mirrors] --> light((Light))
  curtains[Curtains] --> mirrors
  clock[Clock buttons] --> seven((Seven))
  curtains --> birds[Birds on the wires] --> song
  ears --> song{{Play the birds' tune}}
  light --> song
  seven --> song
  bowl --> song
```

- **Clock:** the paw presses two buttons at once, so the pairs add 50, add 35 or take 25 minutes. Left pair twice, middle three times, right once.
- **Mirrors:** ones with the same mark turn together. Turn red, blue, green and the spoon once each.
- **Hiding place:** the gym bag, the only thing on the chart with no ticks. Anywhere else is found, and breakfast goes back in the bowl.
- **Tune:** five wires are five notes, high wire, high note. Less water sounds higher. Two glasses match, so drink once from one of them. The shoes on the wire are not a bird. Counting wires from the bottom: 3, 1, 4, 2, 5, 4, 1.

## Chapter 3: The Chicken

A roast chicken, behind a bell, a spray bottle and a lid.

```mermaid
flowchart LR
  sofa[Under the sofa] --> earplug[Earplug in the bell] --> bell((Bell))
  sofa --> mouse[Give the toy mouse] --> code[The human's code] --> nozzle[Turn the nozzle] --> bottle((Bottle))
  bell --> tie[Tie string to the lid]
  post[Unwind the post] --> tie --> weigh[Balance the lid] --> lid((Lid))
  bell --> theft
  bottle --> theft
  lid --> theft{{The theft}} --> cupboard{{The cupboard}}
```

- **Under the sofa:** a sliding puzzle, 18 slides at best. The answer hint gives the next slide from wherever things are now.
- **The human's code:** four of six moves in the right order, different every time the chapter starts.
- **The lid:** weighs the same as the book, the lemon and the shoe.
- **The theft:** the human looks left, up, down, up, right, right, and repeats, once per move. Shortest way: right, up, right five times, up, left, down, up, up, right, down, down, left three times, up, left, right, down, down, left three times.

The tests in `tests/` check that each chapter can be finished in every order and that these puzzles have only the answers above.
