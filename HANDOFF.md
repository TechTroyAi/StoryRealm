# StoryRealm - Handoff

Current project state, decisions, and what to pick up next.

**Last updated:** 2026-08-22 (Asia/Manila)
**Branch:** `arena/01a026b2-storyrealm`
**Phase:** 1.5 complete

---

## Where the project stands

StoryRealm is a static, dependency-free interactive-fiction site. Phase 0 (the
MVP) shipped a single story. Phase 1 turned it into a small **library** with a
second story, persistent progress, and cover art. Phase 1.5 added a collectible
**endings journal**, illustrated key scenes, and four joke **FAIL endings**
with instant retry. A third story, *The Datu's Refusal*, opens the Mactan saga.

There is no build step, no package.json, no backend, and no API key anywhere in
the repo. Open `index.html` or serve the folder and it runs.

---

## What Phase 1 added

1. **Story library screen.** The old single-story welcome hero is replaced by a
   responsive grid of story cards. Each card shows cover art, title, tagline,
   blurb, tags, and save status.
2. **A second story - *The Mangroves Remember*.** A Filipino folklore tale set
   on the Davao Gulf: 18 scenes, 5 endings, 3 items.
3. **Save and resume.** Per-story `localStorage` slots, written after every
   scene. Cards show Resume / Start over / Play again as appropriate.
4. **Cover art.** Two AI-generated paintings in `covers/`.
5. **Per-story theming.** Each story carries an `accent` hex; the app sets it as
   the `--accent` custom property so buttons, choice markers, and the progress
   bar retint per story.
6. **Playability polish.** Progress bar, scene counter, inventory display,
   number-key choice selection, Escape to library, save toast.
7. **Docs.** This file, `PROMPTS.md`, and a rewritten `README.md`.

---

## What Phase 1.5 added

1. **Endings journal.** Every ending reached is recorded in `localStorage`
   under `storyrealm:endings:v1`. The journal is styled as a leather book with
   a parchment page, opened either from the trophy icon in the game top bar or
   from the "Endings: X / Y" link on each library card.
2. **Locked vs found entries.** Found entries show art, a tone badge, a
   one-line recap, and the date first unlocked. Locked entries show a dark
   silhouette card, `???`, and a single cryptic hint that points at the path
   without naming the ending or showing its art.
3. **Recap only, never the full text.** Tapping a found entry shows art plus
   recap and tells the player to replay to read it in full. This is
   deliberate: the journal is a trophy case, not a spoiler archive.
4. **Unlock toast.** A non-blocking toast ("New ending unlocked") appears for
   about 3 seconds. It is `pointer-events: none` so it can never intercept a
   tap or cover the text being read.
5. **Unread indicator.** The trophy shows a glowing green dot while any ending
   is unlocked but not yet viewed in the journal. Opening the journal marks
   that story's entries as seen.
6. **Key scene art.** Five turning-point scenes per story now render a
   full-width illustration above the title, with a fade-in. Ending nodes reuse
   their ending art as key art. Art is lazy-loaded and uses `aspect-ratio` to
   avoid layout shift.
7. **Four FAIL endings.** Two per story, written as jokes. A FAIL shows a
   smaller playful vignette, a dashed FAIL badge, a big **Retry** button that
   jumps straight back to the scene that offered the failing choice, and a
   **Back to Stories** button. FAILs still count as collected.
8. **Art fallback.** All 23 illustrations ship in the repo. Any that is missing or fails to load is
   replaced at runtime by a CSS gradient placeholder carrying the ending or
   scene title. Wired with an event listener rather than an inline `onerror`
   attribute, so it survives a strict Content-Security-Policy.

### Tone badges

Ordered by emotional weight; this is the grouping order in the journal.

| Tone id | Badge | Colour |
| --- | --- | --- |
| `hopeful` | Hopeful | green |
| `triumphant` | Triumphant | gold |
| `bittersweet` | Bittersweet | violet |
| `mysterious` | Mysterious | blue |
| `sorrowful` / `tragic` | Tragic | deep red |
| `bleak` | Bleak | desaturated slate |
| `fail` | FAIL | orange, dashed comic outline, tilted |

`mysterious` has no content using it yet; it is defined so new stories can use
it without touching CSS.

---

## Story three - *The Datu's Refusal* (the Mactan saga)

Added after Phase 1.5. Mactan, April 1521, played as Lapu-Lapu. 22 nodes,
8 endings, roughly 8 to 10 minutes per route. Accent `#a83232`, a deep
royal red chosen to read as pre-colonial nobility and to stay distinct
from Eldermist gold and Mangroves green.

It is the first entry in a planned four-POV saga, so the story object
carries two new optional metadata fields:

```js
saga:   "The Battle of Mactan, 1521",
series: "The Battle of Mactan, 1521",
```

Both hold the same string. `saga` is the intended name; `series` is a
duplicate alias so that whichever one a future picker groups on, it works
without touching the story files. Nothing reads these fields yet - the
picker is deliberately unchanged. They are metadata waiting for a UI.

**Endings.** Five serious, three FAIL:

| id | tone | ending |
|---|---|---|
| `end_victor` | triumphant | The Victor of Mactan (canon) |
| `end_pride` | tragic | The Price of Pride |
| `end_longgame` | bittersweet | The Long Game |
| `end_diwata` | mysterious | The Diwata's Bargain (secret) |
| `end_burned` | bleak | Mactan Burned |
| `fail_feast` | fail | The Feast of Friendship (retry -> `feint`) |
| `fail_arnis` | fail | Arnis vs Cannon (retry -> `battle`) |
| `fail_carlos` | fail | Don Carlos (retry -> `friar`) |

**The secret route.** `end_diwata` is gated with the existing item system
rather than any new mechanic. The babaylan at the balete shrine offers a
gourd (`item: "handog"`). Carrying it reveals a rite choice on `night` and
the offering choice on `battle`; without it neither option renders at all,
so the ending cannot be stumbled into. `handog` is the story's only item.

**History and licence taken.** The spine is faithful: Humabon's blood
compact and conversion, the ultimatum, the boats anchoring too far out,
armored men wading a reef at low tide, the attack on the legs, Magellan
covering the retreat. Invented: all dialogue, the council scene, the
babaylan, and every non-canon route. `end_diwata` is openly folkloric.
Cebuano and Spanish or Latin lines are short and always glossed by
surrounding English, so a reader who speaks neither never loses the
thread.

### Saga design note - adding the other POVs

Future POVs (Humabon, Pigafetta, the babaylan) should each be a **separate
story object** in `story.js`, not extra branches inside this one. Each one:

- gets its own `id`, cover, accent and node graph
- repeats the identical `saga` / `series` string so they group later
- keeps its own endings, journalled the same way with the same tone badges
- retells the same three days from a different angle, so the same events
  should stay factually consistent between stories even when the
  characters read them differently

The intended payoff is a fifth "true" ending unlocked only when all four
POVs have been completed. That unlock does not exist yet. When it is
built, the natural place is a check over the existing
`storyrealm:endings:v1` store, since it already records completion per
story and per ending, and a saga-level entry can be written into the same
structure without a schema bump.

## Architecture

```
index.html   Two screens: #library and #game. Only one has .is-active.
story.js     Pure data. Exports window.STORIES + window.STORY_BY_ID.
app.js       One IIFE. Library render, scene render, state, persistence.
styles.css   Design tokens in :root; --accent is overridden per story at runtime.
covers/      Cover art, referenced by story.cover.
covers/scenes/    Key scene art, referenced by node.art.
covers/endings/   Ending art, referenced by node.ending.art.
```

**State** lives in a single `state` object in `app.js`:
`{ story, currentId, visited, inventory: Set, history: [] }`.

**Rendering** is full innerHTML replacement per scene, then event listeners are
wired to the fresh nodes. Simple and fast enough at this size.

**Content is data, not code.** Adding a story means editing `story.js` only.
See the README section "How a story works".

---

## Save format

Key: `storyrealm:save:<storyId>`. One slot per story, so the two stories are
independent.

```json
{
  "version": 1,
  "storyId": "mangroves",
  "currentId": "balete",
  "visited": 4,
  "inventory": ["asin"],
  "history": ["lowtide", "lola", "santelmo", "balete"],
  "sceneTitle": "The Tree in the Middle Water",
  "finished": false,
  "updatedAt": 1755800000000
}
```

Reads are defensive. A save is discarded and treated as absent if it fails to
parse, has a `version` other than `1`, or points at a `currentId` that no longer
exists in the story graph. **If you change node ids in `story.js`, existing
saves for that story self-invalidate rather than crashing** - that is deliberate.
If you change the shape of the save object itself, bump `SAVE_VERSION`.

`history` is recorded but not yet used. It exists so a "go back one scene"
feature can be added without a save migration.

### Endings journal format

Separate key, so clearing story progress never clears the trophy case:

```json
{
  "version": 1,
  "entries": {
    "eldermist:climax_destroy": { "at": 1755800000000, "seen": true },
    "mangroves:fail_dinner":    { "at": 1755800500000, "seen": false }
  }
}
```

Keys are `<storyId>:<nodeId>`. `at` is the first-unlock timestamp, shown in the
entry. `seen` drives the unread dot on the trophy. Reads are defensive in the
same way as saves: bad JSON or a `version` other than `1` is discarded and
treated as an empty journal.

Ending nodes now carry extra metadata:

```js
ending: {
  tone: "bleak",                       // drives the badge
  label: "Ending - Legally Sound",
  art: "covers/endings/...jpg",        // also used as key art on the scene
  recap: "One line shown in the journal.",
  hint: "Cryptic nudge shown while locked.",
  retry: "lola",                       // FAIL only: scene to bounce back to
}
```

---

## Content notes on *The Mangroves Remember*

The story is deliberately grounded in everyday Philippine coastal belief rather
than monster-of-the-week folklore:

- **`tabi-tabi po`** - the courtesy said before disturbing ground that may
  belong to unseen dwellers. In the story, saying it is a real branch that
  grants the `galang` item.
- **santelmo** - the drifting flame-orbs, here used as guides rather than
  hazards.
- **engkanto / balete** - the well-dressed, scrupulously polite land-spirit and
  the tree it keeps. The antagonist is framed as a *landlord* with a ledger, not
  a demon. The horror is the accounting.
- **Do not eat, do not give your name** - standard protections, delivered as
  Lola Ising's practical instructions.

The five endings deliberately span the moral range: cooperative restoration
(`end_replant`), a mutually binding pact (`end_bind`), grief and repair
(`end_bend`), self-sacrifice (`end_taken`), and refusal with consequences
(`end_refuse`). The refusal ending is intentionally bleak and should stay that
way; it is the thematic counterweight.

The README carries a note that the story is fiction and not a record of any
real barangay's beliefs. Keep that if the content grows.

---

## Verification done

A throwaway jsdom harness (not committed - it lived in `/tmp`) exercised 97
assertions across Phase 1 and Phase 1.5, all passing:

- Library renders both cards; cover files resolve on disk
- Full playthrough of both stories to an ending
- Save written mid-story; page reboot resumes at the right node without
  double-counting `visited`
- Item-gated choices hidden without the item, visible with it
- Start over clears the slot; two save slots coexist independently
- Number keys and Escape work
- Injected HTML in story text is escaped while `*italic*` / `**bold**` still render
- Corrupt JSON, wrong `version`, and missing-node saves are all discarded safely
- Reaching an ending writes `storyrealm:endings:v1`, fires the toast, and lights
  the trophy dot; opening the journal clears the dot
- Locked entries never leak a title or art, and always show a hint
- Detail view shows recap only and never the full ending prose
- FAIL retry returns to the exact scene that offered the failing choice, and the
  FAIL is still recorded
- Library cards report the correct "Endings: X / Y" per story
- Badges group in the specified weight order with every ending unlocked
- Every referenced illustration resolves on disk; the gradient placeholder still
  swaps in correctly if one is ever removed
- Corrupt or wrong-version journal data resets to an empty journal

A static graph validator also confirmed: no dangling `next` targets, no
unreachable nodes, no dead ends, no ending node carrying choices, and no
`requires` referencing an item that is never granted. Worth re-running that
check whenever the story graph is edited.

---

## Known gaps / next steps

Rough priority order:

1. **No automated tests in the repo.** The jsdom harness was throwaway. If
   testing matters, add `tests/` plus a dev-only `package.json`; keep the
   runtime itself dependency-free.
2. **No back button in-story.** `history` is already persisted for this.
3. **Art is JPEG only.** All 33 images were resized and recompressed to sit
   under 200 KB each (about 5.4 MB total). WebP with a JPEG fallback would cut
   that roughly in half.
4. **No swipe gesture in the journal.** It is a vertical scroll list with a tap
   through to detail, which was the simplest thing that works well on mobile.
5. **`color-mix()` is used in CSS** for accent tinting. Fine in current
   browsers; add static fallbacks if you need older browser support.
6. **Library will not scale past a handful of stories** without filter or
   search.
7. **Accessibility.** Keyboard play and `aria-live` are in place, and the
   journal is a labelled modal dialog closed by Escape, but there has been no
   real screen-reader pass.
8. **Fonts are loaded from Google Fonts.** Self-host if you want the app fully
   offline and request-free.

---

### Outstanding art

Four illustrations for *The Datu's Refusal* are not in the repo yet, because the
image tool is capped at ten generations per turn and this story needs fourteen:

- `covers/endings/lapulapu-end_burned.jpg`
- `covers/endings/lapulapu-fail_feast.jpg`
- `covers/endings/lapulapu-fail_arnis.jpg`
- `covers/endings/lapulapu-fail_carlos.jpg`

`story.js` already points at all four paths. Until the files land, those four
endings render the gradient placeholder with the ending title, which is the same
fallback that covers any broken image. This is verified by test, not assumed.
Dropping the files in at those exact paths is the only step needed.

## Ground rules carried forward

- Never commit API keys or secrets. There are none in the repo today.
- No paid services without asking first.
- Any future AI generation must go through a server-side proxy so keys never
  reach the browser. This is noted in the README roadmap too.
- No em dashes in code, content, or docs - use hyphens.
- Work happens on the `arena/...-storyrealm` branch. Do not reset, force-push,
  or delete `main`.
- PRs are opened for review, not merged by the agent.
