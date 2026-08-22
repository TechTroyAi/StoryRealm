# PROMPTS.md

A record of the generation prompts and writing briefs behind StoryRealm's
content, so the work is reproducible and the house style is documented.

---

## Cover art

Both covers were AI-generated as portrait paintings, then displayed in a 3:2
crop on the library cards (`object-position: center 35%`, so the top of the
image survives the crop). Both prompts explicitly forbid text, since generated
lettering is almost always garbled.

### `covers/eldermist.jpg`

> Moody painterly book cover illustration, portrait orientation: a lone stone
> lighthouse on a black cliff above a fog-drowned bay at night, a single warm
> gold lantern burning in its high window, thick blue-grey mist rolling off dark
> water, a faint ash-sailed ghost ship silhouette far out on the waves. Dark
> navy and deep teal palette with warm brass-gold light. Atmospheric gothic
> mystery, oil painting texture, cinematic, no text, no letters, no words.

Pairs with the story `accent` of `#e7b75f` (lantern gold).

### `covers/mangroves.jpg`

> Moody painterly book cover illustration, portrait orientation: a Philippine
> mangrove forest at low tide before a storm, tangled arching bakawan stilt
> roots rising from silver tidal mud, a narrow wooden outrigger banca canoe
> resting in a channel, pale green santelmo fire-orbs floating between the
> trunks, distant dark monsoon clouds over a tropical gulf. Deep emerald, teal
> and silver palette with soft moonlight. Southeast Asian folklore atmosphere,
> mysterious and enchanted, oil painting texture, cinematic, no text, no
> letters, no words.

Pairs with the story `accent` of `#63c9a4` (mangrove green).

**If you regenerate a cover:** keep portrait orientation, keep the "no text"
clause, and keep the palette aligned with the story's `accent` value in
`story.js` so the card theming does not clash.

---

## Phase 1.5 art

21 further images were generated: 5 key scene illustrations per story, one
illustration per serious ending, and small comic vignettes for the FAIL
endings. All were resized to a maximum of 1100 to 1200px on the long edge and
recompressed to sit under 200 KB each.

**Serious art** uses the same recipe as the covers, with this shared suffix:

> ...oil painting texture, cinematic, no text, no letters, no words.

Landscape framing rather than the portrait used for covers, since scene art is
rendered full-width at a 3:2 ratio above the scene title.

**FAIL vignettes** deliberately break style so a joke reads as a joke at a
glance:

> Playful cartoony vignette illustration, loose comic sketch style with soft
> watercolor washes, simple pale parchment background, centered composition:
> [subject]. Humorous, lighthearted, whimsical, no text, no letters, no words.

They are also rendered smaller, at 4:3, with a dashed border.

### FAIL vignette subjects

- `eldermist-fail_letter.jpg` - a quill over a formal letter, ink blots spreading,
  seawater creeping under the page.
- `eldermist-fail_sleep.jpg` - a figure asleep under a blanket while a cartoon
  wave rears up behind the headboard.
- `mangroves-fail_dinner.jpg` - a banquet plate of tropical food on a mangrove
  root over dark water, a googly-eyed fork and folded napkin beside it, green
  wisps hovering and one worried sweat-drop.
- `mangroves-fail_paperwork.jpg` - a toppling tower of stamped land titles and
  folders bound in red tape collapsing into muddy water, an unimpressed frog
  watching from the shallows.

---

## Writing brief - the FAIL endings

FAIL endings are Henry Stickmin style: a short comic beat, a distinct vignette,
and a Retry button that returns to the exact choice that caused it. They are
recorded in the journal like any other ending.

The two Eldermist fails use the owner's text verbatim. The two Mangroves fails
were rewritten to fit the engkanto land-debt setting rather than the aswang
premise they were originally written for, and were kept dry and observational
rather than meme-referential, because the host story is contemporary but not
internet-flavoured:

- **The Dinner Guest** (`balete`) - the engkanto's first line in the existing
  scene is already "Have you eaten?", and Lola Ising's parting instruction four
  scenes earlier is already "do not eat". Accepting the meal makes you
  household staff. The joke was sitting in the story waiting to be used.
- **The Paper Trail** (`lola`) - you treat a spiritual debt as a documentation
  problem and win, completely, on paper. This one deliberately rhymes with the
  serious `end_refuse` ending, where the same legalistic instinct plays as
  tragedy instead of farce.

---

## Writing brief - *The Mangroves Remember*

The brief the second story was written against.

**Premise.** The tide has not returned to a small Davao Gulf barangay in nine
days. The mangroves are holding it. The narrator's family owes a debt for land
their great-grandfather borrowed from the spirit that lives there.

**Rules the prose follows:**

- **Folklore as everyday practice, not exotica.** People in the story treat the
  unseen the way they treat a difficult neighbour: with courtesy, caution, and
  paperwork. Nobody is amazed that any of this is happening.
- **The antagonist is a landlord, not a monster.** The engkanto is unfailingly
  polite, keeps a notebook, and is genuinely fair. The dread comes from the
  accounting being correct.
- **Specific over generic.** Bakawan, bangus, banca, barangay, municipio, kape
  barako, propagules, Toril, Cotabato. Real place-texture, invented barangay.
- **Filipino used untranslated where context carries it.** `tabi-tabi po`,
  `pasensya na po`, `apo`, `Lola`, `asin`. Italicised on first significant use.
- **The environmental reading is the literal plot.** Two hundred and eleven cut
  trees is both the spiritual debt and the actual reason the coast is dying.
  The best ending is unglamorous volunteer reforestation.
- **No em dashes.** Hyphens only, per project style. Applies to prose too.

**Ending spread.** Five endings, deliberately covering the moral range so no
single "correct" path dominates:

| Node | Label | Tone |
| --- | --- | --- |
| `end_replant` | The Debt Made Green | hopeful |
| `end_bind` | Bound Both Ways | triumphant |
| `end_bend` | Where the Water Goes Slow | bittersweet |
| `end_taken` | The One Who Paid | sorrowful |
| `end_refuse` | Legally Sound | bleak |

`end_bind` is the "best" ending and is gated behind the `asin` item, so it
rewards having visited Lola Ising. `end_bend` is gated behind `kwintas`, which
requires having talked to Mang Doring - it is the only path that reveals the
engkanto's own loss.

**Cultural care.** The barangay, the family, and the spirit are invented. The
README carries an explicit note that the story is fiction and not a record of
any specific community's beliefs. Keep that note if the content grows.

---

## House style for new stories

- 2 to 3 choices per scene; occasionally 1 for a forced beat, 4 at a climax.
- Every choice should read as genuinely tempting. No obvious trap options.
- Scene length: 2 to 4 paragraphs. Endings may run to 4 or 5.
- Use `*italic*` for interior voice and emphasis, `**bold**` very sparingly for
  a single shock word. Both are rendered after HTML escaping.
- Items should change what the player can *do*, not just what they read.
- Give every ending a `label` beginning with `Ending - `, since it renders as
  the scene kicker.
- Set `chapter` on non-ending nodes; it drives the kicker text.
- Hyphens, never em dashes.

---

## Validating a new story

Before committing story changes, re-run a graph check for dangling `next`
targets, unreachable nodes, dead ends (a node with neither `choices` nor
`ending`), ending nodes that still carry choices, and `requires` values that no
choice ever grants. The Phase 1 content passes all of these.
