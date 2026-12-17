# THE KESTREL POSTAL

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm45-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm45-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Cross in 2.4s or lose the $1,240 Crown Pouch.** Wren, the night
sorter, lifts the registered pouch from the Sorting Car of the
1937 night mail train before the dawn terminus — past a crew whose
every state is named and timed in the CONDUCTOR'S WATCH panel.
No free safe move: [1] DASH THE LAMPLIGHT −$62 (cross in 1.1s,
seen 82% to 97%, near miss), [2] DOUSE THE LAMP −$48 (dark 6s,
Tomas relights), or [3] WAIT IN THE MAIL SACK −$96 (toll $4/s
while Marta cools). The prices talk: waiting tolls grow by the
second, a pouch seen in a cone loses $18/s of value, and the lamp
you douse is the lamp Tomas comes to relight.

Four named crew, each one silhouette, colour, hat and tool: Marta
Voss, Chief Inspector (?82% LOSING INTEREST, cools 82% to 16% in
6s hidden), Elias Crowe, Brakeman (?12% NODS OFF in 0.8s, wakes if
a board creaks), June Harrow, Parcel Clerk (?34% LOOKS AWAY in
1.4s), Tomas Rill, Lampman (?47% TURNS in 3.8s, relights in 6s).
Peaking at 70–99% is a near miss: Marta goes WARY for 6s and a
ghost marks where she thinks you are. Loose floorboards and the
rattling cage floor are noise tiles (heard 3–4 tiles); Q throws a
brass sorting token (noise 3 tiles, heads turn 2.6s, 5 carried).
The FORECAST rail prints the next turn and the tunnel dark before
they happen, and the SORTING TRICKS almanac prices all 12 tricks.

**378 levels (42 stops × 9 cars), 1,134 medals, 18 cover kinds,
14 inspector kinds, 12 sorting tricks** — every count summed from
the campaign data by `tools/verify.mjs`, which also rides a
patience bot (wait in the sack, cross on June's look-away, never
dash, never step on a board) through **all 378 levels unseen**,
worst peak 58.5%.

Play: WASD/arrows move, Shift dash, Space wait (toll $4/s), Q
throw a brass token, F douse the lamp, E lift the pouch, R retry,
N next level after a grade. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build.
Verify with `node tools/verify.mjs`; re-render screenshots with
`python3 tools/render-screenshots.py`. Screens: live near-miss
cover at level 164/378, mail-sack recovery with ghost, the sorting
tricks almanac, graded UNSEEN S results. Sound (rail clack, lamp
hiss, floorboard creak, token ping, near-miss hush) is synthesized,
with on-screen labels for silent play.
