# StoryRealm - Handoff

Current project state, decisions, and what to pick up next.

**Last updated:** 2026-08-22 (Asia/Manila)
**Branch:** `arena/01a026b2-storyrealm`
**Phase:** 1 complete

---

## Where the project stands

StoryRealm is a static, dependency-free interactive-fiction site. Phase 0 (the
MVP) shipped a single story. Phase 1 turns it into a small **library** with a
second story, persistent progress, and cover art.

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

## Architecture

```
index.html   Two screens: #library and #game. Only one has .is-active.
story.js     Pure data. Exports window.STORIES + window.STORY_BY_ID.
app.js       One IIFE. Library render, scene render, state, persistence.
styles.css   Design tokens in :root; --accent is overridden per story at runtime.
covers/      Cover art, referenced by story.cover.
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

A throwaway jsdom harness (not committed - it lived in `/tmp`) exercised 53
assertions, all passing:

- Library renders both cards; cover files resolve on disk
- Full playthrough of both stories to an ending
- Save written mid-story; page reboot resumes at the right node without
  double-counting `visited`
- Item-gated choices hidden without the item, visible with it
- Start over clears the slot; two save slots coexist independently
- Number keys and Escape work
- Injected HTML in story text is escaped while `*italic*` / `**bold**` still render
- Corrupt JSON, wrong `version`, and missing-node saves are all discarded safely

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
3. **Cover art is heavy.** `mangroves.jpg` is ~390 KB. Convert to WebP with a
   JPEG fallback if load time on mobile data becomes a concern.
4. **`color-mix()` is used in CSS** for accent tinting. Fine in current
   browsers; add static fallbacks if you need older browser support.
5. **Library will not scale past a handful of stories** without filter or
   search.
6. **Accessibility.** Keyboard play and `aria-live` are in place, but there has
   been no real screen-reader pass.
7. **Fonts are loaded from Google Fonts.** Self-host if you want the app fully
   offline and request-free.

---

## Ground rules carried forward

- Never commit API keys or secrets. There are none in the repo today.
- No paid services without asking first.
- Any future AI generation must go through a server-side proxy so keys never
  reach the browser. This is noted in the README roadmap too.
- No em dashes in code, content, or docs - use hyphens.
- Work happens on the `arena/...-storyrealm` branch. Do not reset, force-push,
  or delete `main`.
- PRs are opened for review, not merged by the agent.
