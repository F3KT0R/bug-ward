# Writing a ward

A ward is one file: `js/wards/NN-name.js`. `js/wards/01-felvetel.js` is the model for shape, tone and difficulty. Add the file to the list in `js/wards/index.js`, then run `npm test`.

## Who plays

One adult with no programming background: a nurse of ten years, fluent in German, mother of a baby. She plays on a phone, with one hand, often tired, in 2-4 minute gaps. She is an expert in care, not a child. She has found programming steep so far.

## Tone (Hungarian, informal "te")

- Natural, warm, dry-humoured Hungarian, as a good colleague would speak. Not translated English. Check every accent, suffix and definite article (a/az), including before code words.
- The machine's `complaint` is a small joke that IS the bug of the lesson. `cured` is its relieved one-liner.
- Never "ez könnyű", never guilt, never baby-talk. A wrong answer explains what the machine would do and why the guess was sensible.
- Hospital comparisons only where they make the idea clearer. No medical advice, no dosing.
- No real person names from the family, no em dashes, no emoji.
- Explain every new English word the first time: meaning, and pronunciation if it is odd.

## Teaching rules

- One new idea per patient. Use only ideas from earlier patients and wards.
- 5 steps (4-6 allowed). Usual arc: `info` (one short idea), predict, arrange or fill, find the bug, then `type` or a harder one. At most 2 `info`. Vary the types; do not use `pick` more than twice per patient.
- Wrong options must be real beginner misconceptions.
- Output, not trivia. Prefer code that runs.
- Variable names in English, output texts in Hungarian (as in the books). Gloss each new English name in `say`.
- Code lines: 36 characters or less. At most 9 lines.
- Use `let`, `const`, `console.log`, `if`, `for...of`, counting `for`. Nothing fancier.

## Markup in texts

`` `code` `` and `**bold**` only.

## Step types

All except `info` need `say`, `hint` (a nudge, not the answer) and `why` (shown after success).
`lang` is `'js'` (default), `'html'`, `'css'` or `'plain'`.

| t | Fields |
|---|---|
| `info` | `say`, optional `code`, `lang` |
| `pick` | `ok`, `bad: [[option, why it is wrong], ...]` (2-3), optional `code`. Add `runs: true` if `ok` is exactly what the code prints |
| `fill` | `code` with gaps written `[[right]]`, `extra: [wrong tokens]`, `out` (js only, exact printed text). For css add `html` (the markup being styled). html/css are shown in a live preview |
| `order` | `lines` in the right order, optional `extra` decoys, `out` for js. Non-js must have exactly one sensible order |
| `tap` | `code`, `bug: [0-based line numbers]`, `fix` (the whole corrected code), optional `out` (js: what the fixed code prints, and the broken one does not) |
| `type` | `start`, `want` (exact output), `sample` (a solution), optional `must: [[regex source, message if missing], ...]`. With `lang: 'html'` use `must` and no `want` |
| `trace` | `code`, `watch: 'variable'`, `at: [0-based lines]`. After each of these lines runs, she types what is in the variable. Answers come from the real program. 2-6 stops in total. The line must be a full statement |
| `cart` | `maps` (1-2 grids), `cmds`, `max`, `sol`, optional `rep` (the program runs this many times and she picks the number) |

Cart grid: `#` wall, `.` floor, `S` start, `B` bed. Commands `R L U D` move, `G` gives medicine. `'wR:D'` means "if there is a wall on the right, go down". With two `maps` the same program must work in both corridors: this is how to teach conditions. 8 columns by 7 rows at most.

## Patient fields

`id`, `name`, `what`, `kind` (from `js/machine-kinds.js`, each used once), `complaint`, `cured`, `card: { term, en, de, text, code? }` (`de` is the German word with its article), `steps`.

`test/content.test.js` enforces the lengths and runs every program.
