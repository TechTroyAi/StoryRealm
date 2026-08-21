# StoryRealm

A tiny, playable **interactive-story** prototype. The player reads a short fantasy/mystery tale - *The Lantern of Eldermist* - and chooses what happens next at every scene, with multiple endings.

This first version is intentionally small:

- 🏰 One polished, branching test story
- 🛤️ 2–3 choices after each scene
- 🕯️ A light inventory system (some paths unlock new choices)
- 🔁 Restart / Play again
- 📱 Clean, responsive interface
- 🚫 No framework, no build step, no API keys

The story currently runs on **local mock logic**. No external AI API is wired up and no secrets are committed.

---

## Stack

- **HTML5** - page structure and screens
- **CSS3** - responsive, themed UI (dark "lantern fog" aesthetic)
- **Vanilla JavaScript (ES modules-free, IIFE)** - scene rendering, branching, and state

No `npm install`, no bundler. Just open the files.

---

## Project structure

```
StoryRealm/
├── index.html      # Welcome screen + game screen markup
├── styles.css      # All styling (responsive, no CSS framework)
├── story.js        # The branching story graph (mock data)
├── app.js          # Game logic: rendering, choices, inventory, restart
└── README.md
```

---

## Run it locally

### Option A - open directly
Simply double-click `index.html` to open it in your browser.

### Option B - any static server (recommended)
From the project folder:

```bash
# Python 3
python3 -m http.server 8000

# Node (if you have it)
npx serve .
```

Then visit <http://localhost:8000>.

---

## How the story works

The story is a directed graph defined in `story.js`. Each node looks like:

```js
fog: {
  title: "The Whispering Fog",
  paragraphs: [ "...", "..." ],
  choices: [
    { text: "Walk the lantern road", next: "road" },
    { text: "Seek the witch Mora",  next: "mora" },
    { text: "Go to the harbor",     next: "harbor" },
  ],
}
```

Ending nodes have no `choices` and instead include an `ending` block.
Choices may grant an `item`, which can unlock additional choices later:

```js
{ text: "Take the ember and run", next: "lighthouse_door", item: "ember" }
// ...elsewhere, a choice only appears if the player has the ember:
{ text: "Bind the light to the tower", next: "climax_destroy", requires: "ember" }
```

This makes it easy to extend the story or add new branches without touching `app.js`.

---

## Roadmap ideas (not yet built)

- More stories / a story picker
- Save / resume progress (localStorage)
- Optional AI-generated scenes behind a **server-side** proxy (so API keys never ship to the browser)
- Soundtrack and subtle ambient effects
- Accessibility pass (key-first navigation, screen-reader testing)

> Adding any paid AI API is intentionally **opt-in** and will be discussed first. If/when added, calls must go through a backend/edge function with the key kept server-side.

---

## Security notes

- No API keys exist in this repository.
- No analytics, trackers, or third-party network calls at runtime (Google Fonts is loaded for typography; the app is fully usable offline if fonts are removed).
- All story content is rendered with HTML escaping to prevent injection.

---

## License

This project is licensed under the terms of the [MIT License](LICENSE). See the `LICENSE` file for details.
