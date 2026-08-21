# StoryRealm

A small, playable **interactive-fiction library**. Pick a tale, make a choice at every scene, and find one of several endings. Your place is saved automatically, so you can close the tab and pick it up later.

Two stories ship today:

| Story | Setting | Endings |
| --- | --- | --- |
| **The Lantern of Eldermist** | A fog-bound northern fishing village and a keeper who never came home | 3 |
| **The Mangroves Remember** | Barangay Talikod on the Davao Gulf, where the tide has not come back in nine days | 5 |

Everything runs on **local content**. No external AI API is wired up, no backend, no secrets committed.

---

## Features

- 📚 Story library with cover art, taglines, and per-story theming
- 🌏 A Filipino folklore tale set on the Davao Gulf, alongside the original gothic mystery
- 💾 Save and resume per story via `localStorage`, with Resume / Start over / Play again
- 🕯️ Inventory system - some items unlock choices that are otherwise hidden
- ⌨️ Keyboard play - number keys pick a choice, Escape returns to the library
- 📈 Progress bar and scene counter
- 📱 Responsive, reduced-motion aware, no framework and no build step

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
├── story.js            # Story library: both story graphs + registry
├── app.js              # Logic: library, rendering, choices, inventory, save/resume
├── covers/
│   ├── eldermist.jpg   # Cover art - The Lantern of Eldermist
│   └── mangroves.jpg   # Cover art - The Mangroves Remember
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

Ending nodes have no `choices` and carry an `ending` block instead:

```js
ending: { tone: "hopeful", label: "Ending - The Ordinary Flame" }
```

Choices may grant an `item`, and may be gated behind `requires`, which hides the
choice entirely unless the player already holds that item:

```js
{ text: "Take the ember and run", next: "lighthouse_door", item: "ember" }
{ text: "Bind the light to the tower", next: "climax_destroy", requires: "ember" }
```

To add a story: define the object, add it to the `STORIES` array at the bottom of
`story.js`, drop a cover in `covers/`, and add readable labels for any new items
to `ITEM_LABELS` in `app.js`. No changes to the rendering code are needed.

---

## Save data

Progress is stored per story under `storyrealm:save:<storyId>`:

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

Saves are validated on read. A corrupt entry, an entry from an older
`version`, or one pointing at a scene that no longer exists is discarded
silently and the story simply starts fresh. If `localStorage` is unavailable
(private mode, blocked storage), the game still plays - it just will not
remember your place.

---

## Roadmap ideas (not yet built)

- More stories, and a filter or search once the library grows
- An in-story back button using the recorded `history` array
- Ambient audio per story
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

Cover art for both stories was AI-generated for this project.

*The Mangroves Remember* draws on Philippine coastal folklore - the courtesy
phrase *tabi-tabi po*, santelmo lights, engkanto of the balete, and the idea of
land that is borrowed rather than owned. It is a work of fiction and not a
record of any specific community's beliefs or of any real barangay.

---

## License

This project is licensed under the terms of the [MIT License](LICENSE). See the `LICENSE` file for details.
