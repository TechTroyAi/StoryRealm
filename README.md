# StoryRealm

A small, playable **interactive-fiction library**. Pick a tale, make a choice at every scene, and find one of several endings. Your place is saved automatically, so you can close the tab and pick it up later. A quiet, synthesized soundscape is available from the speaker button (muted by default).

Nine stories ship today:

| Story | Setting | Endings |
| --- | --- | --- |
| **The Lantern of Eldermist** | A fog-bound northern fishing village and a keeper who never came home | 5 (3 serious, 2 FAIL) |
| **The Mangroves Remember** | Barangay Talikod on the Davao Gulf, where the tide has not come back in nine days | 7 (5 serious, 2 FAIL) |
| **The Datu's Refusal** | Mactan, April 1521. Three ships on the horizon and a datu who will not kneel | 8 (5 serious, 3 FAIL) |
| **The Babaylan's Omen** | Mactan, April 1521. A babaylan reads an impossible omen three days before the ships arrive | 8 (5 serious, 3 FAIL) |
| **Ang Kasabotan ni Humabon** | Mactan, April 1521. A rajah bets on strangers with crosses and cannons | 11 (7 serious, 4 FAIL) |
| **Ang Tigsulat: The Chronicler's Voyage** | Mactan, April 1521. The scholar who wrote it all down, and the saga's finale | 11 (7 serious, 4 FAIL) |
| **Ang Nanay Kong Manananggal** | A small Quezon town, September 1994. Four points of view, one family, one hunger | 12 (7 serious, 5 FAIL) |
| **Ang Babaeng Nakaputi** | A provincial Quezon road, October 1995. A jeepney driver, a ghost, and a buried truth | 10 (6 serious, 4 FAIL) |
| **Ang Isla: Gabi ng mga Aswang** | A small island off Capiz, present day. Five friends stranded where the maps stop | 12 (7 serious, 5 FAIL) |

Everything runs on **local content**. No external AI API is wired up, no backend, no secrets committed.

---

## Features

- 📚 Story library with cover art, taglines, and per-story theming
- 🗺️ **Saga sidebar** - for stories that belong to a multi-POV series (currently the Mactan saga), a hamburger in the top bar opens a chronicle-style drawer listing every perspective with a gold-framed portrait, Roman numeral, and endings progress. Jump between POVs, or unlock the saga's secret finale when all four roads are walked. Standalone stories don't show it
- 🌏 A growing library of Filipino tales - the complete four-POV Mactan saga (Lapu-Lapu, the babaylan, Rajah Humabon, and the chronicler Pigafetta, capped by a secret saga-finale ending) plus standalone horror entries (the manananggal, the White Lady, and the aswang island)
- 🔊 **Web Audio soundscape** - a gentle, synthesized ambient bed per story plus subtle choice / ending SFX (including a wingbeat, a ghost cue, and a splash). No audio files, no external requests, and it is muted by default. The speaker button in the top bar and on the picker toggles it, and your choice is remembered
- 🏆 **Endings journal** - a collectible leather-and-parchment trophy case. Found endings show art, a tone badge, a one-line recap, and the date you unlocked them. Undiscovered ones show only a silhouette and a cryptic hint
- 🖼️ **Key scene art** on the major turning points of each story
- 😅 **FAIL endings** - short joke endings with a one-tap Retry that drops you back at the choice that doomed you. They still count as collected
- 💾 Save and resume per story via `localStorage`, with Resume / Start over / Play again
- 🕯️ Inventory system - some items unlock choices that are otherwise hidden
- ⌨️ Keyboard play - number keys pick a choice, Escape closes the journal or returns to the library
- 📈 Progress bar and scene counter
- 📱 Mobile-first and responsive, reduced-motion aware, no framework and no build step

---

## Stack

- **HTML5** - screen markup
- **CSS3** - responsive themed UI, per-story accent colour via a CSS custom property
- **Vanilla JavaScript (IIFE)** - library rendering, scene graph traversal, state, persistence

No `npm install`, no bundler.

---

## Project structure

```
StoryRealm/
├── index.html          # Library screen + game screen markup
├── styles.css          # All styling (responsive, no CSS framework)
├── story.js            # Story library: all story graphs + registry
├── audio.js            # Web Audio ambient beds + SFX (window.SRAudio)
├── app.js              # Logic: library, rendering, choices, inventory, save/resume
├── covers/
│   ├── eldermist.jpg   # Cover art - The Lantern of Eldermist
│   ├── mangroves.jpg   # Cover art - The Mangroves Remember
│   ├── lapulapu.jpg    # Cover art - The Datu's Refusal
│   ├── babaylan.jpg    # Cover art - The Babaylan's Omen
│   ├── humabon.jpg     # Cover art - Ang Kasabotan ni Humabon
│   ├── pigafetta.jpg   # Cover art - Ang Tigsulat: The Chronicler's Voyage
│   ├── manananggal.jpg # Cover art - Ang Nanay Kong Manananggal
│   ├── whitelady.jpg   # Cover art - Ang Babaeng Nakaputi
│   ├── isla.jpg        # Cover art - Ang Isla: Gabi ng mga Aswang
│   ├── portraits/      # Saga-sidebar character portraits (oval gold frames)
│   ├── scenes/         # Key scene illustrations
│   └── endings/        # One illustration per ending
├── HANDOFF.md          # Current project state and next steps
├── PROMPTS.md          # Prompts and writing notes used to build the content
└── README.md
```

---

## Run it locally

A static server is recommended, because the cover images are loaded as normal
file requests.

```bash
# Python 3
python3 -m http.server 8000

# Node
npx serve .
```

Then visit <http://localhost:8000>.

Opening `index.html` directly by double-clicking also works in most browsers.

---

## How a story works

`story.js` exports an array of story objects on `window.STORIES`. Each story is a
directed graph of scenes:

```js
const MYSTORY = {
  id: "mystory",              // unique slug, also the save key
  title: "My Story",
  tagline: "One line under the title",
  blurb: "Short pitch for the library card.",
  cover: "covers/mystory.jpg",
  accent: "#63c9a4",          // tints buttons, markers, progress bar
  tags: ["Mystery", "3 endings"],
  start: "opening",
  nodes: {
    opening: {
      title: "The Opening Scene",
      chapter: "One - Arrival",
      paragraphs: ["Text. Supports *italic* and **bold**."],
      choices: [
        { text: "Go left", next: "left" },
        { text: "Go right", next: "right" },
      ],
    },
    // ...
  },
};
```

Add `art` to any node to show a full-width illustration above its title:

```js
art: "covers/scenes/eldermist-fog.jpg",
artAlt: "Description for screen readers",
```

Ending nodes have no `choices` and carry an `ending` block instead:

```js
ending: {
  tone: "hopeful",                                  // drives the journal badge
  label: "Ending - The Ordinary Flame",
  art: "covers/endings/eldermist-climax_bargain.jpg",
  recap: "One line shown in the endings journal.",
  hint: "Cryptic nudge shown while the ending is still locked.",
}
```

A FAIL ending is just an ending with `tone: "fail"` plus a `retry` pointing at
the scene to bounce back to:

```js
ending: {
  tone: "fail",
  label: "FAIL - The Bureaucrat",
  recap: "You filed a complaint with an ocean.",
  hint: "There is a strictly correct and entirely useless way to handle this.",
  retry: "lighthouse_door",
}
```

Available tones, in journal order: `hopeful`, `triumphant`, `bittersweet`,
`mysterious`, `sorrowful` or `tragic`, `bleak`, and `fail`. Any illustration
that is missing or fails to load falls back to a CSS gradient placeholder, so
art is never required to ship a story.

Choices may grant an `item`, and may be gated behind `requires`, which hides the
choice entirely unless the player already holds that item. A leading `!` inverts
the gate: the choice is hidden while the player *does* hold the item. Within a
`requires`, `,` means AND and `|` means OR. A choice may grant several items at
once by separating them with commas or spaces. Examples:

```js
{ text: "Take the ember and run", next: "lighthouse_door", item: "ember" }
{ text: "Bind the light to the tower", next: "climax_destroy", requires: "ember" }
{ text: "Call on whatever spirit answers", next: "fail_spirit", requires: "!diwata_bond" }
{ text: "Offer her the blessed sago", next: "ending", item: "sago_blessed, marta_tasted" }
{ text: "Offer her the blessed sago", next: "ending", requires: "sago_blessed, !marta_tasted" }
{ text: "Expose Clara publicly", next: "ending", requires: "clara_knows_albularyo | clara_saw_liza" }
```

To add a story: define the object, add it to the `STORIES` array at the bottom of
`story.js`, drop a cover in `covers/`, and add readable labels for any new items
to `ITEM_LABELS` in `app.js`. No changes to the rendering code are needed.

---

## Save data

Two independent keys are used. Progress is stored per story under
`storyrealm:save:<storyId>`:

```json
{
  "version": 1,
  "storyId": "mangroves",
  "currentId": "balete",
  "visited": 4,
  "inventory": ["asin"],
  "sceneTitle": "The Tree in the Middle Water",
  "finished": false,
  "updatedAt": 1755800000000
}
```

Discovered endings live separately under `storyrealm:endings:v1`, so starting a
story over never empties your trophy case:

```json
{
  "version": 1,
  "entries": {
    "eldermist:climax_destroy": { "at": 1755800000000, "seen": true }
  }
}
```

Saves are validated on read. A corrupt entry, an entry from an older
`version`, or one pointing at a scene that no longer exists is discarded
silently and the story simply starts fresh. If `localStorage` is unavailable
(private mode, blocked storage), the game still plays - it just will not
remember your place.

---

## Roadmap ideas (not yet built)

- More stories, and a filter or search once the library grows
- Mactan-adjacent spinoffs, now that the four main POVs are done (e.g. Enrique's route, Hara Humamay's route, the 1566 Legazpi return)
- An in-story back button using the recorded `history` array
- WebP art with JPEG fallback to halve the image payload
- Optional AI-generated scenes behind a **server-side** proxy, so API keys never ship to the browser
- Deeper accessibility pass (screen-reader testing, focus order audit)

> Adding any paid AI API is intentionally **opt-in** and will be discussed first. If and when it is added, calls must go through a backend or edge function with the key kept server-side.

---

## Security notes

- No API keys exist in this repository, and nothing here requires one.
- No analytics, trackers, or third-party network calls at runtime. Google Fonts is loaded for typography; the app is fully usable offline if that link is removed.
- All story text is HTML-escaped before rendering. The tiny inline formatter for `*italic*` and `**bold**` runs strictly *after* escaping, so story content cannot inject markup.
- `localStorage` access is wrapped in feature detection and try/catch, so blocked storage degrades gracefully instead of throwing.

---

## Credits

Cover art for all nine stories was AI-generated for this project. All ambient
sound is synthesized in the browser by `audio.js`; no files or external services
are used.

*The Datu's Refusal*, *The Babaylan's Omen*, *Ang Kasabotan ni Humabon*, and
*Ang Tigsulat: The Chronicler's Voyage* complete the four-POV Mactan saga,
following the same three days around 27 April 1521 from four points of view (and
capped by a secret saga-finale ending). They stay close to the historical record
on most routes, with optional paths into folklore. They are dramatizations, not
textbooks: dialogue, the council scene and the babaylan are invented, and the
Cebuano and Spanish / Latin lines are written to sit naturally beside the
English rather than to teach the language. Sources broadly follow Pigafetta's
account of the battle.

*The Mangroves Remember* draws on Philippine coastal folklore - the courtesy
phrase *tabi-tabi po*, santelmo lights, engkanto of the balete, and the idea of
land that is borrowed rather than owned. It is a work of fiction and not a
record of any specific community's beliefs or of any real barangay.

*Ang Nanay Kong Manananggal* is a standalone horror story set in 1994. It draws
on the manananggal of Philippine folklore but centres it on a family rather than
a monster, and it is a work of fiction. There are no cell phones, no internet
and no modern slang - it is deliberately period-appropriate.

---

## License

This project is licensed under the terms of the [MIT License](LICENSE). See the `LICENSE` file for details.
