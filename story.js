/**
 * StoryRealm — "The Lantern of Eldermist"
 * ---------------------------------------
 * A branching, mock/local story graph. No AI API is used.
 *
 * Each node:
 *   id:       unique string
 *   title:    scene heading
 *   paragraphs: array of strings (each becomes a <p>)
 *   choices:  array of { text, next }  (absent on endings)
 *   ending?:  { tone, label } marks an ending node
 *
 * The story starts at `START`.
 */

const START = "fog";

const STORY = {
  start: START,

  nodes: {
    /* ===================== ACT ONE ===================== */

    fog: {
      title: "The Whispering Fog",
      paragraphs: [
        "The fog comes to Eldermist on quiet feet, rolling up from the black water of the bay like something alive. Tonight it carries a sound you have not heard in three years: the toll of the old lighthouse bell.",
        "The lighthouse has been dark since Keeper Aldric vanished the night the lantern went out. But in your hand, the brass key he left you is warm — warmer than a thing of dead metal has any right to be.",
        "Three paths lead from your door. Each one hums, faintly, as if the mist itself is listening for your answer.",
      ],
      choices: [
        { text: "Walk the lantern road toward the lighthouse", next: "road" },
        { text: "Seek the old witch-woman, Mora, in her bog hut", next: "mora" },
        { text: "Go down to the harbor and question the fishermen", next: "harbor" },
      ],
    },

    road: {
      title: "The Lantern Road",
      paragraphs: [
        "The road climbs in switchbacks along the cliff. Salt wind pulls at your coat. Halfway up, you find a boot print in the mud — small, bare, impossibly fresh — and beside it a child's rag doll propped against a stone as if left for you.",
        "The doll's button eyes seem to follow you. Far above, the lighthouse bell tolls again, and a thread of gold light flickers in the highest window. It should not be possible.",
      ],
      choices: [
        { text: "Take the doll — it may be a clue", next: "doll" },
        { text: "Leave it and hurry up to the lighthouse", next: "lighthouse_door" },
      ],
    },

    mora: {
      title: "The Hut in the Bog",
      paragraphs: [
        "Mora's hut leans like a tired old horse, its roof grown over with moss and bone-white mushrooms. She is already at the door, as though she has been waiting. 'You've come about the light,' she says, not a question.",
        "Inside, herbs hang in dark bundles. She studies the brass key in your palm and her smile fades. 'Aldric didn't vanish, child. He held something back. That key doesn't open a door. It opens a debt.'",
      ],
      choices: [
        { text: "Ask her what the debt is owed to", next: "mora_debt" },
        { text: "Demand she help you relight the lantern", next: "mora_ritual" },
      ],
    },

    harbor: {
      title: "The Last Fisherman",
      paragraphs: [
        "The harbor is empty save for one boat. Old Tomlin mends his nets by a guttering fire and does not look up as you approach. 'You heard it too, then,' he says.",
        "He tells you that the night Aldric disappeared, a strange ship was seen on the water — a ship with no lanterns and no crew, its sails the color of ash. It has returned tonight. 'It comes for what was promised,' Tomlin says, and finally meets your eyes.",
      ],
      choices: [
        { text: "Row out to the ash-sailed ship", next: "ship" },
        { text: "Take the cliff path up to the lighthouse", next: "lighthouse_door" },
      ],
    },

    /* ===================== ACT TWO ===================== */

    doll: {
      title: "The Rag Doll",
      paragraphs: [
        "The moment your fingers close around the doll, the fog goes utterly silent. No gulls. No bell. Even the sea seems to hold its breath.",
        "You feel, rather than hear, a child's voice inside your head: *'He's still up there. He's been keeping it out. But he's so tired now.'* The doll grows warm, then cold, and a single word is scratched into the clay of its foot where there was nothing before: **HURRY.**",
      ],
      choices: [
        { text: "Sprint up the road to the lighthouse", next: "lighthouse_door" },
      ],
    },

    mora_debt: {
      title: "The Owed Thing",
      paragraphs: [
        "Mora stirs something dark in an iron pot. 'When the lighthouse was built, the bay demanded a keeper. Not a man who tends a light — a keeper who *is* the light. Aldric volunteered. For thirty years he burned, slowly, so the dead ships would stay under the water.'",
        "She looks at you. 'His time ran out three years ago. He stole three more years by hiding. Now the bay wants its keeper, or it wants what he loved most in the world.' Her eyes flick to the key in your hand. 'You.',",
      ],
      choices: [
        { text: "Accept the debt and go to the lighthouse", next: "lighthouse_door" },
        { text: "Refuse — find another way", next: "mora_ritual" },
      ],
    },

    mora_ritual: {
      title: "The Binding Ember",
      paragraphs: [
        "Mora cuts a strip of cloth from her shawl and presses a single cold ember into it. 'There is another way, but it costs. If you can reach the lantern before the bay takes a new keeper, throw this in. It will bind the light to the *place*, not a person. No more keeper. No more debt.'",
        "She grips your wrist. 'But if you fail — if you are too late — the ember will bind it to *you* anyway, and you will burn in Aldric's place forever.'",
      ],
      choices: [
        { text: "Take the ember and run for the lighthouse", next: "lighthouse_door", item: "ember" },
      ],
    },

    ship: {
      title: "The Ash Ship",
      paragraphs: [
        "Your little boat cuts through black water. The ash-sailed ship looms closer, and you see now why it has no crew: its deck is crowded with the shapes of the drowned, standing silent, their faces turned toward the shore.",
        "At the helm stands a figure in a keeper's coat. It turns, and your stomach turns with it — it is Aldric, or what the bay has made of him. He is not dead. He is being *kept*, preserved like a fly in amber, a wick that will not finish burning.",
      ],
      choices: [
        { text: "Call out to Aldric", next: "ship_aldric" },
        { text: "Slip past the ship toward the lighthouse rocks", next: "lighthouse_door" },
      ],
    },

    ship_aldric: {
      title: "The Keeper Unlit",
      paragraphs: [
        "'You shouldn't have come,' Aldric says, and his voice is the sound of water in a cracked bell. 'I held it as long as I could. The bay wanted a keeper, and I gave it myself — but a half-keeper isn't enough. It's been reaching for the village.'",
        "He presses something into your hand: a shard of glass from the old lantern, still glowing with a faint, stubborn gold. 'The light was never the fire. The light is what you choose to burn for. Take this. Climb. Decide.'",
      ],
      choices: [
        { text: "Row hard for the lighthouse", next: "lighthouse_door", item: "shard" },
      ],
    },

    /* ===================== ACT THREE — THE LIGHTHOUSE ===================== */

    lighthouse_door: {
      title: "The Door at the Top",
      paragraphs: [
        "The lighthouse door is ajar. Inside, the spiral stair climbs into darkness, but a warm gold pulse beats at the very top, like a slow heartbeat. The brass key in your hand throbs in time with it.",
        "Wind moves through the stairwell, and with it voices — the voices of everyone the bay has ever taken, whispering your name. The climb is long. At the top, the lamp room waits. The great lens is dark and cold. In its center is a keyhole shaped exactly like your key.",
      ],
      choices: [
        { text: "Turn the key and light the lantern yourself", next: "climax_burn" },
        { text: "Speak to the bay — offer a bargain instead", next: "climax_bargain" },
        { text: "Look for another way to end this for good", next: "climax_destroy", requires: "ember" },
      ],
    },

    climax_burn: {
      title: "The New Keeper",
      paragraphs: [
        "You turn the key. Gold light explodes outward, sweeping across the bay, and for one perfect, terrible moment you understand everything — every ship, every drowned soul, every debt the sea has ever been owed.",
        "The light settles into your bones. The ash-sailed ship groans and sinks beneath the waves, its crew finally at rest. Below, the village of Eldermist sleeps on, safe, unknowing.",
        "You will not go home again. Not ever. But on foggy nights, if fishermen look up, they say they can see a figure in the high window, tending the flame, watching over them with eyes that glow like warm brass.",
      ],
      ending: { tone: "bittersweet", label: "Ending — The Keeper's Light" },
    },

    climax_bargain: {
      title: "The Bargain",
      paragraphs: [
        "You do not touch the keyhole. Instead you step to the railing and speak into the fog, naming the bay as Mora named it — old, hungry, owed.",
        "'Take the ship,' you tell it. 'Take the keeper you already have. He has served you long enough. Let the village go, and I will see that a light burns here every night without a keeper inside it — a flame of pitch and wick, no soul attached.'",
        "The fog considers. Bells toll beneath the water. At last the bay answers: *Done.* The ash ship dissolves. The lantern above you catches fire on its own, ordinary and warm, and will burn now for anyone who climbs the stair to tend it.",
        "You walk down the cliff as the sun comes up, tired and alive. No one in Eldermist will ever know what you traded for their morning.",
      ],
      ending: { tone: "hopeful", label: "Ending — The Ordinary Flame" },
    },

    climax_destroy: {
      title: "The Ember Bound",
      paragraphs: [
        "You remember Mora's cold ember. This is what it was for — not to burn a person, but to bind the light to the stone and glass of the lighthouse itself, forever.",
        "You hurl the ember into the dead lens. For a heartbeat nothing happens — then the whole tower sings. Gold fire races through iron and granite, and the lighthouse becomes its own keeper, awake and endless, needing no one.",
        "The bay recedes. The ash ship crumbles to light. The drowned voices go quiet at last. In the village below, curtains glow as families wake to a dawn they were never meant to see.",
        "You descend with empty hands and no key. Somewhere above, the tower burns on, patient as a star, and will burn long after every name in Eldermist is forgotten.",
      ],
      ending: { tone: "triumphant", label: "Ending — The Tower That Watches" },
    },
  },
};

// Expose for app.js
window.STORY = STORY;
