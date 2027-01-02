# Bug Ward

A learning game for someone who has never programmed. The first edition is in Hungarian, where the game is called "Gépkórház". Broken machines lie in a hospital. Their illness is a bug, the X-ray film is the code, and the player is the one who heals them.

It follows the chapters of the second course book ("Az első programod"). One floor is one chapter.

## Play

**https://f3kt0r.github.io/bug-ward/** works on a phone and on a laptop. Open it once online and it also works offline. To keep it like an app, choose "Add to Home screen" in the browser menu.

### On your own computer

Node.js 24 or newer is needed.

```
npm start
```

- **Laptop:** open `http://localhost:8080`.
- **Phone:** use the same Wi-Fi and open the address that `npm start` prints under "Telefonon". The laptop has to stay on. Windows may ask once whether Node may use the network: allow it on private networks.

There is nothing to build and nothing to install for playing.

## What is in it

- **7 floors, 28 machines.** One machine takes about 2 to 4 minutes. Floors: what a program is, files and editor, HTML, CSS, variables, conditions, loops. Chapters 8 to 12 are shown as floors under construction.
- **Eight kinds of step:** explanation, choice, missing word, putting lines in order, finding the faulty line, following a variable, steering the medicine cart, and writing real code that really runs.
- **A floor opens** when three of the four machines below it are healed, so one hard case never blocks the way.
- **Help:** "Csavar súg" gives a hint. After two misses it offers the solution.
- **Vizit:** at most three quick questions about earlier machines, after 1, 3, 7, 16, 35 and 90 days. What was easy comes back less often.
- **Zsebkönyv:** every healed machine leaves a term in Hungarian, English and German, with space for her own notes.
- **Nővérszoba:** one mug for each day she looked in. Mugs are never lost and there is no streak. The page also lists what was hardest, as a topic for the weekly lesson.

There is no sound and no time limit. The game saves after every step, so it can be put down at any moment.

## Saved progress

Progress is stored in the browser, on that device and for that address only. To move it, open Nővérszoba, copy the transfer code and paste it on the other device. The two are merged: nothing already healed is lost.

Clearing the browser's data deletes the progress. The transfer code is also the backup.

## Hosting

The game is a folder of static files, so any static host works, GitHub Pages included. Every merge to `main` updates the address above. Over HTTPS it can also be added to the home screen and played offline. Over plain Wi-Fi (`http://192.168…`) browsers do not allow offline use.

## Tests

```
npm ci
npm test        # rules, every exercise and its solution, texts
npm run e2e     # plays every floor by hand in Chrome, at phone size
```

`npm run e2e` needs Google Chrome. To use Edge, set `BROWSER_CHANNEL=msedge`. Screenshots are written to `test/e2e/shots/`.

## Adding a floor

Read [docs/AUTHORING.md](docs/AUTHORING.md). In short: one new file in `js/wards/`, one line in `js/wards/index.js`, one line in `sw.js`. The tests check the new exercises by themselves.
