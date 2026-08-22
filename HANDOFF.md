# StoryRealm - Handoff

Current project state, decisions, and what to pick up next.

**Last updated:** 2026-08-22 (Asia/Manila)
**Branch:** `arena/01a02981-storyrealm`
**Phase:** 1.6 in progress - Web Audio system, Story four (Babaylan), Story five (Manananggal), Story six (White Lady), Story seven (Isla), Story eight (Humabon), Story nine (Pigafetta). Latest pass: per-story audio identity (ambient moods + event SFX), mobile access to the saga sidebar, and the infinite scene-cycle fix (data reroutes + runtime loop guard).

---

## Where the project stands

StoryRealm is a static, dependency-free interactive-fiction site. Phase 0 (the
MVP) shipped a single story. Phase 1 turned it into a small **library** with a
second story, persistent progress, and cover art. Phase 1.5 added a collectible
**endings journal**, illustrated key scenes, and four joke **FAIL endings**
with instant retry. A third story, *The Datu's Refusal*, opens the Mactan saga.
Phase 1.6 adds a Web Audio **ambient/SFX system** and a fourth story, *The
Babaylan's Omen* (second in the Mactan saga). A fifth story, *Ang Nanay Kong
Manananggal*, is the first standalone horror entry, told from four points of
view. A sixth story, *Ang Babaeng Nakaputi* (the White Lady), is a second
standalone horror, set in 1995 with 1972 flashbacks. A seventh story, *Ang Isla:
Gabi ng mga Aswang*, is a present-day Capiz aswang survival horror with five
friends and an Eldermist crossover. An eighth story, *Ang Kasabotan ni Humabon*,
is the third Mactan POV (Rajah Humabon of Cebu). A ninth story, *Ang Tigsulat:
The Chronicler's Voyage*, is the fourth and final Mactan POV (the chronicler
Antonio Pigafetta) and carries the saga's secret finale ending.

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

`mysterious` is now used by both Mactan stories (the diwata secret endings); it
was defined ahead of time so new stories can use it without touching CSS.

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

### Saga design note - POVs and the saga finale

All four POVs now exist: Lapu-Lapu (*The Datu's Refusal*), the babaylan (*The
Babaylan's Omen*), Rajah Humabon (*Ang Kasabotan ni Humabon*), and the chronicler
Antonio Pigafetta (*Ang Tigsulat: The Chronicler's Voyage*). Each is a
**separate story object** in `story.js`, carrying the identical `saga` / `series`
string so they group together. Each one:

- gets its own `id`, cover, accent and node graph
- repeats the identical `saga` / `series` string so they group later
- keeps its own endings, journalled the same way with the same tone badges
- retells the same three days from a different angle, so the same events
  should stay factually consistent between stories even when the
  characters read them differently

The saga-completion payoff now exists as Pigafetta's secret E7 ending ("Ang
Nakakita" / The One Who Saw). `app.js` reads the existing `storyrealm:endings:v1`
store via `mactanSagaComplete()`, which returns true when the journal contains at
least one ending from each of `datu`, `babaylan`, and `humabon`. When a player
starts the Pigafetta story with that flag, `grantSagaFlag()` adds `saga_complete`
to the inventory, which reveals the E7 choice on `the_battle`. The unlock is a
read of existing journal data - no schema bump needed.

Mactan-adjacent stories (e.g. Enrique's route, Hara Humamay's route, the 1566
Legazpi return) can be spinoffs set in the same world without being main POVs.

## Audio system (Phase 1.6)

A brand-new `audio.js` (loaded before `app.js`) exposes `window.SRAudio` and
synthesizes everything in-browser through the Web Audio API. No audio files and
no external services; if `AudioContext` is unavailable or throws, the game plays
silently.

- **init()** - called on the first user gesture (mobile autoplay rule). Creates
  the `AudioContext`, a master gain (mute bus), an ambient gain (~0.2), an
  event SFX gain (~0.15), and a UI gain (~0.1).
- **setMuted(bool) / isMuted()** - mute/unmute, persisted to `localStorage` under
  `storyrealm:audio:v1` as `{ muted: bool }`. Defaults to **muted on first visit**.
- **playAmbient(storyId)** - starts a looping bed for the story id and crossfades
  between beds (about 1.4 s) when the player switches stories. **stopAmbient()**
  fades out when the player returns to the picker.
- **setMood(mood)** - tells the running bed which scene mood is active. app.js
  calls it on every scene render with the optional node `mood` field from
  story.js (default `""`). Only some beds listen (see the table below).
- **playSfx(name)** - one of the UI cues (`choice`, `unlock`, `fail`, `secret`,
  routed through the quiet UI bus) or the event one-shots listed below
  (routed through the event bus).
- **setTheme(name)** - alias for `playAmbient`, kept for the spec.

Each story defines its own bed in `audio.js` (the `THEMES` map) from simple
oscillators, filtered brown/pink noise buffers, and slow LFOs so nothing sounds
robotic. Every one-shot uses a short attack/release envelope and beds crossfade
over about 1.4 seconds. `prefers-reduced-motion` skips the pulsing drum and
heartbeat trains entirely (a steady quiet layer remains) and shallows the LFOs.

| story id | bed | moods it listens to |
| --- | --- | --- |
| `eldermist` | low fog wind (filtered brown noise), pink-noise water laps at the cliff foot, a sub-60 Hz drone (54 Hz) that breathes, a distant lighthouse bell every 18-25 s | - |
| `mangroves` | night-insect chirps, slow water lapping (pink noise + slow LFO), a soft gong every ~30 s, a sparse bamboo wind-chime cluster every 14-22 s, one gong on start | - |
| `datu` | ocean waves (brown noise + slow LFO), a scheduled lub-dub war-drum heartbeat that starts at ~60 BPM, a bamboo click on stronger beats, low horn swells | `council` (~72 BPM), `tense` (~82), `battle` (~96 BPM, heavier, horns closer); heartbeat train skipped under reduced motion |
| `babaylan` | a detuned pad/drone (three detuned sines through a lowpass), a low wind layer under it, a swelling gong every ~20-30 s, a whispered attack/decay chime | - |
| `manananggal` | dry night wind (filtered brown noise, thinner than eldemist), an occasional creak/wood squeak, a distant dog howl every ~20-30 s, a slow heartbeat that drifts on its own between 50-70 BPM | - |
| `whitelady` | rain on a tin roof (pink noise + slow LFO), distant thunder every ~25-40 s, a soft 3-note pentatonic kalimba motif every ~15-20 s, a faint engine hum | `drive` - the engine hum fades up only in vehicle scenes, silent on foot |
| `isla` | night jungle insects (scattered high chirps), distant ocean (brown noise + slow LFO), a ~45 Hz sub-bass drone that swells every 30-45 s, off-rhythm wooden ticks every 12-20 s, an occasional two-note night bird | - |
| `humabon` | low calm ocean waves, a continuous distant crowd-chatter layer, a rhythmic gong pulse (sine + triangle, long decay), sparse bamboo-flute pentatonic tones with vibrato | `feast` - crowd swells (sandugo, baptism, night-before feast); `decision` - one flute tone on entry; `tense` - gong tightens to 5-7 s; `battle` - gong 3-4.5 s + one low horn swell |
| `pigafetta` | a distant calm ocean (brown noise + slow LFO), ship creaks every 10-20 s, quill-on-parchment scratches, a church-bell FM tone (carrier + inharmonic modulator) every 30-40 s | `battle` - a battle layer fades in over ~8 s: a quiet timpani pulse (skipped under reduced motion) plus a slowly rising dissonant pad (detuned saws a semitone apart) |

**Event SFX per scene.** A node in story.js may declare an optional `sfx`
field (one event sound, played when the scene renders; silence is valid and
most scenes stay silent). A node may also declare an optional `mood` field
that drives `setMood` above. The event sounds registered in `audio.js`:

- shared: `bell`, `waves`, `door`, `rustle`, `whisper`, `splash`, `drum`,
  `gong`, `sword`, `arrow`, `chant`, `thunder`, `wind`, `wingbeat`,
  `heartbeat`, `creak`, `tsinelas`, `cannon`, `quill`, `page`
- whitelady: `rain-heavy`, `jeepney`, `churchbell`
- isla: `outrigger`, `jungle-night`, `bone`
- humabon: `crowd`
- pigafetta: `ship-creak`, `ship-bell`

Current wiring (grep `sfx:` in story.js for the truth): eldemist - harbor
`waves`, lighthouse_door `door`, ship_aldric `bell`; mangroves - santelmo
`rustle`, balete `splash`, engkanto_talk `whisper`; datu - council `gong`,
night + battle `drum`, shallows `sword`, inland `arrow`; babaylan - omen
`chant`, deeper_ritual `gong`, night_before `wind`, battle_healer `thunder`;
manananggal - the_split `heartbeat`, marta_night1 + kardo_interrupt
`wingbeat`, liza_night1 `tsinelas`, clara_taunt `creak`; whitelady -
last_trip + ending_kapalit `ghost`, bebong_drive `jeepney`, bebong_curve
`rain-heavy`, carmela_2 `thunder`, plaza_convergence `churchbell`; isla -
stranded `jungle-night`, act1_hut `bone`, act2_beach `outrigger`,
act2_lighthouse `whisper`, ending_e7 + fail_outrigger `splash`; humabon -
the_ships `waves`, sandugo + the_night_before `crowd`, the_baptism `gong`,
the_battle `arrow`, fail_cannon `cannon`; pigafetta - landfall `quill`,
journal_night `page`, the_night_before `ship-creak`, the_battle `cannon`,
the_return `ship-bell`.

Choice clicks fire `playSfx("choice")`; a new ending fires `unlock` (or
`fail` / `secret` for FAIL / mythic endings), unless the node carries its
own `sfx` cue, which overrides the default ending sound.

**Speaker UI.** A speaker icon button (`🔊`/`🔇`) appears in the game top bar and
floating top-right on the picker. It toggles `setMuted`, reflects state, shows a
tiny one-time "Sound on" / "Sound off" toast, and starts ambient when a story is
unmuted (it fades to 0 on return to the picker).

## Story four - *The Babaylan's Omen* (Mactan saga, second POV)

The second entry in the Mactan saga, played as **Babaylang Sinag**. It reuse the
same `saga` / `series` string (`"The Battle of Mactan, 1521"`) as *The Datu's
Refusal* so they group together; nothing reads the field yet, but the metadata is
in place. 16 nodes, 8 endings (5 serious, 3 FAIL). Accent `#6b5bd6`, a deep
spiritual indigo/violet chosen to stay distinct from the other stories.

| id | tone | ending |
|---|---|---|
| `aftermath_witness` | mysterious | Ending - The Witness |
| `aftermath_last` | tragic | Ending - The Last Babaylan |
| `aftermath_syncretist` | bittersweet | Ending - The Syncretist |
| `aftermath_diwata` | triumphant | Ending - The Diwata's Voice (secret) |
| `aftermath_exile` | bleak | Ending - The Exile |
| `fail_pronunciation` | fail | FAIL - The Wrong Pronunciation (retry -> `night_before`) |
| `fail_tuba` | fail | FAIL - The Tuba Debate (retry -> `meet_friar`) |
| `fail_tikbalang` | fail | FAIL - The Mischievous Spirit (retry -> `battle_healer`) |

**Items.** Two, both granted by choices: `diwata_bond` (granted on every exit of
`deeper_ritual`) and `anting_anting` (granted at `warn_lapu`). `aftermath_diwata`
requires `diwata_bond`; `fail_tikbalang` uses the new **negated gate** syntax
`requires: "!diwata_bond"`, which renders the choice only when the player does
NOT hold the item. `app.js` was extended to treat a leading `!` as "must not
have", a backwards-compatible change.

## Story five - *Ang Nanay Kong Manananggal* (standalone horror)

The first **standalone** horror story - not part of the Mactan saga, so it does
NOT carry `saga` / `series`. September 1994, a small Quezon province town, told
in second person. 28 nodes, 12 endings (7 serious, 5 FAIL). Accent `#8a1f3b`
(deep blood-red with a hint of purple). Two nights of setup per chosen POV,
then one shared convergence on the third night.

**Structure.** One common opening (`the_split`) that picks a point of view, two
scenes per POV, and a single shared `night_three` node whose choices depend on
the items accumulated on the route:

| POV | scenes | items granted |
| --- | --- | --- |
| Liza | `liza_night1`, `liza_albularyo` | `has_salt`, `sago_blessed`, `marta_tasted` (optional) |
| Marta | `marta_night1`, `marta_resists` | `marta_tasted` (optional), `marta_knows_liza_knows` |
| Clara | `clara_night1` -> `clara_taunt/feeds/ama/doubt` -> `clara_decision` | `clara_saw_liza`, `clara_doubt_seen` (optional), `clara_knows_albularyo` |
| Kardo | `kardo_night1` -> `kardo_interrupt/plan` -> `kardo_next` | `clara_doubt_seen` (optional), `kardo_pendant` |

**Endings.** Seven serious, five FAIL:

| id | tone | ending |
|---|---|---|
| `ending_salt` | bittersweet | Ending - The Salt (requires `has_salt`) |
| `ending_daughter` | tragic | Ending - The Daughter's Curse (requires `sago_blessed`, NOT `marta_tasted`) |
| `ending_inheritance` | mysterious | Ending - The Inheritance (requires `sago_blessed` AND `marta_tasted`) |
| `ending_sisters` | bleak | Ending - The Sisters (multiple routes) |
| `ending_hunter` | bittersweet | Ending - The Hunter's Mercy (Kardo route + doubt) |
| `ending_revelation` | triumphant | Ending - The Revelation (Clara route, OR gate) |
| `ending_run` | hopeful | Ending - The Run (requires `marta_knows_liza_knows`) |
| `fail_spilled_salt` | fail | FAIL - Spilled Salt (retry -> `liza_night1`) |
| `fail_vhs` | fail | FAIL - The VHS of Father Sevilla (retry -> `kardo_night1`) |
| `fail_kodak` | fail | FAIL - Kodak Flash (retry -> `night_three`) |
| `fail_wrong_lola` | fail | FAIL - The Wrong Lola (retry -> `night_three`) |
| `fail_vengeance` | fail | FAIL - Vengeance, Interrupted (retry -> `kardo_night1`) |

**Gate / item extensions.** This story needed two small, backward-compatible
additions to `app.js`:

- **Multi-item grants.** A choice may carry several items separated by commas or
  spaces (e.g. `item: "sago_blessed, marta_tasted"`). `grantItems()` splits on
  those and adds each.
- **AND / OR gates.** `requires` now understands `,` as AND and `|` as OR, in
  addition to the existing `!` negation. Examples: `requires: "sago_blessed,
  !marta_tasted"` (has blessed sago AND did not taste) and `requires:
  "clara_knows_albularyo | clara_saw_liza"` (either). This lets the convergence
  branch cleanly without touching the rendering loop.

## Story six - *Ang Babaeng Nakaputi* (standalone horror, White Lady)

A second **standalone** horror - not part of the Mactan saga, so it does NOT
carry `saga` / `series`. October 1995, a provincial road in Quezon, with 1972
flashbacks. 20 nodes, 10 endings (6 serious, 4 FAIL). Accent `#b8c4d6` (pale
moonlight silver). Three points of view converge in one shared night.

**Structure.** One opening (`last_trip`) that starts as the jeepney driver
Bebong, with branches into three threads that converge at `plaza_convergence`:

| POV | scenes |
| --- | --- |
| Bebong (present) | `last_trip`, `bebong_drive`, `bebong_ask`, `bebong_refuse`, `bebong_curve` |
| Carmela (1972 flashback) | `carmela_1`, `carmela_2` |
| Arcangel (present) | `arcangel_1`, `arcangel_2` |
| Shared convergence | `plaza_convergence` |

**Endings.** Six serious, four FAIL:

| id | tone | ending |
|---|---|---|
| `ending_paguuwi` | hopeful | Ang Pag-Uuwi (the missing-person case opened) |
| `ending_plaza` | triumphant | Ang Plaza (requires `brass_key`) |
| `ending_lihim` | bleak | Ang Lihim (he drives away and tells no one) |
| `ending_paghatid` | bittersweet | Ang Paghahatid (Arcangel already dead) |
| `ending_kapalit` | tragic | Ang Kapalit (looked in the mirror, E5) |
| `ending_kwento` | mysterious | Ang Kwento Ng Lola (requires `brass_key`, shared-universe) |
| `fail_tricycle` | fail | The Tricycle Race (retry -> `bebong_refuse`) |
| `fail_sermon` | fail | Ang Sermon ni Pari (retry -> `arcangel_2`) |
| `fail_backseat` | fail | Backseat Driver (retry -> `bebong_ask`) |
| `fail_baryang` | fail | Baryang Bago (retry -> `last_trip`) |

**Item.** One: `brass_key` (granted at `arcangel_1` if the player takes the old
lighthouse key). It gates `ending_plaza` and `ending_kwento` at the plaza.

**Shared-universe easter eggs.** Woven in without over-explaining: the balete
tree (Mangroves / Babaylan), the jeepney named SINAG (after the babaylan), a
brass lighthouse key (Eldermist), a newspaper item about the 1521 Mactan
anniversary (Datu / Babaylan), a child's tsinelas on the shoulder, three
sightings of a black askal, and a protagonist's granddaughter named Liza who has
a baby brother and a kamansi tree out back (Manananggal). Future stories should
keep these threads alive.

**Node-level SFX cue.** `app.js` gained a small, backward-compatible hook: a node
may declare `sfx: "name"` to override the default ending sound for a specific
beat. Used on the White Lady's first appearance (`last_trip`) and on the E5
ending (`ending_kapalit`) with `sfx: "ghost"`.

## Story seven - *Ang Isla: Gabi ng mga Aswang* (standalone Capiz aswang)

A third **standalone** horror - not part of the Mactan saga, so it does NOT
carry `saga` / `series`. Present day (2024), a small island off Capiz. 23 nodes,
12 endings (7 serious, 5 FAIL). Accent `#1f4d3a` (a sickly deep green). Five
friends (Marco, Ysay, Bok, Lia, Berto) and one village that already knows.

**Structure.** One opening (`stranded`) with a four-way split into Act 1
(`act1_hut`, `act1_beach`, `act1_engine`, `act1_wander`, `act1_marikit`), then
Act 2 (`act2_know`, `act2_sleep`, `act2_berto`, `act2_beach`,
`act2_lighthouse`), then the endings.

**Endings.** Seven serious, five FAIL:

| id | tone | ending |
| --- | --- | --- |
| `ending_e1` | hopeful | Ang Dagat (the open sea) |
| `ending_e2` | bittersweet | Ang Sakripisyo (one gives themselves up) |
| `ending_e3` | bleak | Ang Bagong Angkan (takes Berto's deal) |
| `ending_e4` | triumphant | Ang Pagbunyag (Lia's recording exposed the island) |
| `ending_e5` | hopeful | Ang Ligtas (Berto's distress beacon brings the plane) |
| `ending_e6` | mysterious | Ang Parola (requires `lighthouse_key` - Eldermist crossover) |
| `ending_e7` | tragic | Ang Ikapito (the seventh spirit) |
| `fail_vlog` | fail | Vlog It! (retry -> `act1_hut`) |
| `fail_lutong` | fail | Lutong Aswang (retry -> `act1_engine`) |
| `fail_float` | fail | Ang Float Test (retry -> `act2_sleep`) |
| `fail_bark` | fail | Tahol (retry -> `act2_know`) |
| `fail_outrigger` | fail | Ang Bangka (retry -> `act2_berto`) |

**Item.** One: `lighthouse_key` (granted at `act1_wander` by taking the brass
key). It gates the lighthouse path in `act2_know` / `act2_beach` and the E6
ending.

**Shared-universe.** The isla carries an Eldermist crossover: the abandoned
stone lighthouse, an Eldermist postage stamp, a 1927 keeper's journal signed
"Aldric," and a brass key. The journal's last entry appears in the player's own
handwriting. The isla also stands in the wider folklore web (aswang, balete).

**Audio.** A new `isla` ambient bed plus a `splash` SFX (registered in `audio.js`).

## Story eight - *Ang Kasabotan ni Humabon* (Mactan saga, third POV)

The third POV in the Mactan saga, played as **Rajah Humabon of Cebu**. Uses the
same `saga` / `series` string (`"The Battle of Mactan, 1521"`) so it groups with
*The Datu's Refusal* and *The Babaylan's Omen*. 24 nodes, 11 endings (7 serious,
4 FAIL). Accent `#1e3a6f` (deep royal navy / indigo with gold trim). Six days
from the arrival of the ships to the battle and its aftermath.

**Structure.** One opening (`the_ships`) that branches to `sandugo`,
`make_wait`, `refuse`, or `sinag` (the babaylan crossover). The middle is
Humabon's POV with two short Juana scenes (`juana_night`,
`juana_believes`), the ultimatum to Lapu-Lapu, the secret `warn_lapu` path, and
the night-before feast, then `the_battle` and `aftermath`.

**Endings.** Seven serious, four FAIL:

| id | tone | ending |
| --- | --- | --- |
| `ending_victor` | triumphant | Ang Nagdaug (The Victor) |
| `ending_convert` | bittersweet | Ang Kinabig (The Convert) |
| `ending_survivor` | bleak | Ang Naluwas (The Survivor) |
| `ending_widower` | tragic | Ang Balo (The Widower) |
| `ending_oath` | mysterious | Ang Panumpa (The Oath - requires `sinag_warning`) |
| `ending_warning` | hopeful | Ang Pasidaan (The Warning - requires `warned_lapulapu`) |
| `ending_last_datu` | tragic | Ang Ulahing Datu (The Last Datu) |
| `fail_cannon` | fail | Ang Cannon Salute (retry -> `sandugo`) |
| `fail_feast` | fail | Ang Pist (retry -> `make_wait`) |
| `fail_mass` | fail | Ang Latin Mass (retry -> `the_baptism`) |
| `fail_letter` | fail | Ang Taas Nga Sulat (retry -> `the_ultimatum`) |

**Items.** Several, all granted by choices: `sinag_warning` (at `sinag`),
`cold_start` (at `make_wait` / `refuse`), `juana_believes` and
`purposely_convert` (at `juana_night` / `juana_believes`), `warned_lapulapu`
(at `warn_lapu`), and `humabon_joins` / `humabon_watches` / `humabon_flees` /
`humabon_helps` (at `the_night_before`). `ending_oath` and `ending_warning` use
the item gates.

**Crossover / connectivity.** The babaylan Sinag appears in `sinag` with the
same voice as her own route. Lapu-Lapu's reply reuses the "I will not bow to a
king I have never met" line from *The Datu's Refusal*. The Santo Nino image
Juana receives is the actual Santo Nino de Cebu. Enrique of Malacca appears (the
first person to circumnavigate). `ending_oath` directly mirrors *The Babaylan's
Omen*'s "The Witness" ending. The story works standalone - crossovers are
rewards, not required reading.

**Audio.** A new `humabon` ambient bed (registered in `audio.js`); reuses the
existing `choice`, `unlock`, `fail`, and `ghost` SFX.

## Story nine - *Ang Tigsulat: The Chronicler's Voyage* (Mactan saga, 4th and final POV)

The fourth and final POV in the Mactan saga, played as **Antonio Pigafetta**, the
Venetian scholar who wrote it all down. Uses the same `saga` / `series` string
so it groups with the other three. 24 nodes, 11 endings (7 serious, 4 FAIL).
Accent `#c9a876` (aged-parchment sepia with ink-blue). A young scholar, not a
fighter, keeping a journal at the edge of the known world.

**Structure.** One opening (`landfall`) branching to `first_contact`, `wander`,
or `sketch` (plus a `sinag_meeting` crossover), then the baptism, the journal
decision (`journal_night`), the ultimatum, a secret `warn_mactan` path, the
night before, the battle, `aftermath`, and `the_return`.

**Endings.** Seven serious, four FAIL:

| id | tone | ending |
| --- | --- | --- |
| `ending_chronicler` | triumphant | Ang Tigsulat (The Chronicler - canon) |
| `ending_true_writing` | bittersweet | Ang Tinuod Nga Gisulat (The True Writing) |
| `ending_intervention` | tragic | Ang Interbensyon (The Intervention) |
| `ending_survivor` | bleak | Ang Nakalahutay (The Survivor) |
| `ending_letter` | mysterious | Ang Sulat Sa Hari (The Letter to the King) |
| `ending_cartographer` | hopeful | Ang Kartograpo (The Cartographer - requires `cartographer_eye`) |
| `ending_saw` | triumphant | Ang Nakakita (The One Who Saw - saga finale, requires `saga_complete`) |
| `fail_phrasebook` | fail | Ang Phrasebook (retry -> `first_contact`) |
| `fail_sketch_banana` | fail | Ang Sketch Sa Saging (retry -> `sketch`) |
| `fail_venetian` | fail | Ang Venetian (retry -> `journal_night`) |
| `fail_astrology` | fail | Ang Astrolohiya (retry -> `aftermath`) |

**Items.** `journal`, `anito_charm`, `sinag_words` (at the Sinag crossover),
`cartographer_eye` (at wander / sketch), `warned_mactan` (at the warning),
`chronicle_crown` / `chronicle_truth` / `chronicle_people` / `chronicle_god`,
and `saga_complete` (granted at start by `app.js` when the other three Mactan
POVs are complete). `ending_cartographer` requires `cartographer_eye`;
`ending_saw` requires `saga_complete`.

**The saga finale (E7).** `mactanSagaComplete()` in app.js returns true when the
`storyrealm:endings:v1` journal contains at least one ending from each of `datu`,
`babaylan`, and `humabon`. `grantSagaFlag()` adds `saga_complete` to the Pigafetta
inventory at start, revealing the E7 choice on `the_battle`. The E7 ending
"Ang Nakakita" shows Pigafetta seeing every POV at once and writing the whole
truth - the saga's true ending.

**Crossover / connectivity.** The babaylan Sinag appears in `sinag_meeting`
(the exact voice from her own route), the Visayan reply reuses the callback line,
and `ending_saw` is the culmination of all four POVs. Enrique of Malacca is
treated with dignity and intelligence.

**Audio.** A new `pigafetta` ambient bed plus a `quill` SFX (registered in
`audio.js`).

## Saga sidebar - multi-POV navigation

A reusable drawer that groups any stories sharing the same `series` field (an
old journal / chronicle look, not a modern menu). Built generically so any
future multi-POV saga can use it - currently it groups the four Mactan stories
on `"The Battle of Mactan, 1521"`.

**How a story opts in.** A series story gets a `series` string (already present
for the four Mactan stories) plus three optional metadata fields used to render
the drawer entry:

```js
series:     "The Battle of Mactan, 1521",  // required to appear in a sidebar
seriesOrder: 1,                            // ordering within the series
sagaName:   "Lapu-Lapu",                   // character name shown in the entry
portrait:   "lapulapu",                    // -> covers/portraits/<portrait>.jpg
sagaInitials: "LL",                        // fallback initials if art is missing
```

**What it does.** When a player opens a story that has a `series`, a hamburger
button appears in the game top bar (hidden for standalone stories like
Eldermist, Mangroves, Manananggal, White Lady, Isla). Tapping it slides a left
drawer over the game. The drawer shows the series title, then one entry per
story in `seriesOrder`: a Roman numeral, an oval gold-framed portrait (from
`covers/portraits/`), the character name, the story title, and an endings
progress count read from the existing `storyrealm:endings:v1` journal. The
currently-playing story is highlighted. Tapping an entry closes the drawer and
starts that story (resuming its save if present). Clicking the backdrop,
pressing Escape, or tapping the close button closes it.

**Mobile access (three ways to open).** The hamburger is visible on every
viewport and keeps a 40x40px (2.5rem) tap target even inside the 560px
media query, with `aria-label` / `aria-expanded` toggling between "Open
story menu" and "Close story menu"; the button toggles the drawer. On touch
devices an edge-swipe also works: swiping right from the left ~30px of the
screen opens the drawer, and swiping left (or tapping the backdrop) closes
it. The gesture is vanilla `touchstart` / `touchmove` / `touchend` on
passive listeners and needs ~60px of horizontal travel with under ~40px of
vertical travel, so ordinary scrolling never triggers it. Escape closes the
drawer on desktop. The first-time pulse hint plays on the hamburger on
mobile too (still disabled under `prefers-reduced-motion`). Standalone
stories show no hamburger at all.

**Locked fifth frame.** Below a divider sits the saga finale lock: a dark oval
silhouette with a `?` and "Walk all four roads." Before the player has completed
the other three Mactan POVs it stays locked (tapping it does a tiny shake); once
`mactanSagaComplete()` is true it unlocks and navigates to the Pigafetta E7 saga
finale. It reuses the same journal-derived unlock the E7 ending itself uses.

**First-time hint.** The first time any Mactan story is opened, the hamburger
pulses twice (a CSS animation) to hint that more perspectives exist. The
dismissal is stored under `storyrealm:saga-hint:v1` and it never pulses again.

**Picker is unchanged.** No saga button or section is added to the story picker;
it remains a simple grid of all story cards. The sidebar is the only place the
series grouping appears, per the spec.

**Files touched.** `index.html` (the hamburger button + `#sagaDrawer` markup),
`styles.css` (the `.sagadrawer*` / `.sagaentry*` block), `app.js` (DOM refs,
`seriesStories`, `updateSagaButton`, `openSagaDrawer`, `closeSagaDrawer`,
`reflectSagaAria`, the passive edge-swipe listeners, the saga hint key, and
the event wiring), and `story.js` (the four `seriesOrder` / `sagaName` /
`portrait` / `sagaInitials` fields plus the four portrait images in
`covers/portraits/`). Should future stories need this, they only add the
`series` + `seriesOrder` + `sagaName` + `portrait` fields.

## Scene-graph loop guard

Two stories shipped with a soft cycle: a choice could return the player to a
scene already on their current path (mangroves had a lola -> lola_story ->
pens -> lola triangle, babaylan a warn_lapu -> warn_humabon -> wait_shore ->
warn_lapu triangle), so a player could loop forever. Both were fixed in the
data by rerouting one backward edge per triangle so every path moves forward:

- mangroves: the pens scene's "Ask Lola Ising about the beads first" (back to
  lola) became "Carry the beads in and ask the lights themselves" (forward to
  santelmo). Trade-off, noted in PR #5: the pens-first route no longer picks
  up the salt item, so the salt-and-ginger ending is reached from the Lola
  route or a replay instead.
- babaylan: warn_humabon's "Leave in disgust, before the arithmetic swallows
  you" now goes to night_before instead of wait_shore (text unchanged). Every
  route keeps full ending access; the shore scene is still reachable from
  omen and deeper_ritual.

**Runtime safety net (app.js).** While rendering a non-ending scene, if every
available choice (after `requires` filtering) points at a node already in the
current playthrough `history`, the trap is not rendered. Instead the scene
shows a small notice, "This path loops back - try a different direction.",
with "Restart story" and "Back to stories" fallback buttons, and a
`console.warn` logs the exact cycle (easy to catch in devtools if future
story data regresses). Endings, FAIL retries, and item gates are unaffected;
the shipped graphs should never trip the net (the validation harness checks
for cycles structurally).

**Validation.** The graph validator now includes a path-tracked DFS cycle
check (a non-ending choice edge back onto the current path is a cycle) and a
gate-aware playthrough explorer (item states included, `saga_complete` seeded
as a possible pigafetta entry state) that also asserts no reachable state has
zero visible choices. Current state: 0 cycles found across 9 stories, 0 dead
ends, all endings playable on every story.

## Architecture

```
index.html   Two screens: #library and #game. Only one has .is-active.
story.js     Pure data. Exports window.STORIES + window.STORY_BY_ID.
audio.js     Web Audio ambient + SFX synth. Exposes window.SRAudio.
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

`history` is recorded and is read by the scene-graph loop guard (see the
"Scene-graph loop guard" section below). It also still exists so a "go back
one scene" feature can be added without a save migration.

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
check whenever the story graph is edited. It now also includes the
path-tracked cycle check and the gate-aware playthrough explorer described
in the "Scene-graph loop guard" section (current output: 0 cycles found
across 9 stories).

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

### Art status

Every referenced image across all nine stories is now in. **Every referenced
image resolves on disk (141 / 141).** The cover, all key scenes, and all endings
for *The Datu's Refusal*, *The Babaylan's Omen*, *Ang Nanay Kong Manananggal*,
*Ang Babaeng Nakaputi*, *Ang Isla: Gabi ng mga Aswang*, *Ang Kasabotan ni
Humabon*, and *Ang Tigsulat: The Chronicler's Voyage* are complete. No runtime
gradient placeholders are needed for any ending or scene. The four Mactan
character portraits for the saga sidebar are in `covers/portraits/`
(`lapulapu.jpg`, `sinag.jpg`, `humabon.jpg`, `pigafetta.jpg`); each sidebar
entry also has an `sagaInitials` fallback if a portrait is ever removed. The
image tool caps at ten generations per turn, so future art batches should be
split across turns as needed. The four main Mactan POVs are complete; any future
Mactan-adjacent stories are spinoffs.

## Ground rules carried forward

- Never commit API keys or secrets. There are none in the repo today.
- No paid services without asking first.
- Any future AI generation must go through a server-side proxy so keys never
  reach the browser. This is noted in the README roadmap too.
- No em dashes in code, content, or docs - use hyphens.
- Work happens on the `arena/...-storyrealm` branch. Do not reset, force-push,
  or delete `main`.
- PRs are opened for review, not merged by the agent.
