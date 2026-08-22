/**
 * StoryRealm - story library
 * --------------------------
 * Local, branching story graphs. No AI API is called at runtime and no
 * secrets live here - every word below is authored content shipped with
 * the app.
 *
 * A story looks like:
 *   id:       unique slug, also the localStorage save key
 *   title:    display title
 *   tagline:  one line shown under the title on the library card
 *   blurb:    short pitch shown on the card and the welcome hero
 *   cover:    path to cover art
 *   accent:   hex colour used to tint that story's UI
 *   tags:     array of short labels
 *   start:    id of the opening node
 *   nodes:    map of nodeId -> node
 *
 * A node looks like:
 *   title:      scene heading
 *   paragraphs: array of strings (each becomes a <p>)
 *   chapter?:   optional chapter label shown as the kicker
 *   choices?:   array of { text, next, item?, requires? }
 *   ending?:    { tone, label } marks a terminal node
 *   sfx?:       optional event sound name (see audio.js SFX map) played
 *               once when this scene renders; at most one per scene
 *   mood?:      optional ambient mood tag (e.g. "battle", "drive",
 *               "feast", "decision", "tense") that retunes the running
 *               story bed; beds that do not use moods ignore it
 *
 * Choices may grant an `item`, and may be gated behind `requires`, which
 * hides the choice unless the player already holds that item.
 *
 * Inline emphasis: *italic* and **bold** are supported in paragraphs and
 * are rendered after HTML escaping, so story text can never inject markup.
 */

/* ==========================================================================
   Story one - The Lantern of Eldermist
   ========================================================================== */

const ELDERMIST = {
  id: "eldermist",
  title: "The Lantern of Eldermist",
  tagline: "A fog-bound village and a keeper who never came home",
  blurb:
    "A fog-bound village. A keeper who vanished. A brass key glowing faintly in your palm. Every choice you make lights a different path through the mist.",
  cover: "covers/eldermist.jpg",
  accent: "#e7b75f",
  tags: ["Gothic", "Mystery", "3 endings"],
  start: "fog",

  nodes: {
    /* ===================== ACT ONE ===================== */

    fog: {
      title: "The Whispering Fog",
      chapter: "One - The Fog",
      art: "covers/scenes/eldermist-fog.jpg",
      artAlt: "An open cottage door at night looking out on a fog-drowned village and a distant lit lighthouse",
      paragraphs: [
        "The fog comes to Eldermist on quiet feet, rolling up from the black water of the bay like something alive. Tonight it carries a sound you have not heard in three years: the toll of the old lighthouse bell.",
        "The lighthouse has been dark since Keeper Aldric vanished the night the lantern went out. But in your hand, the brass key he left you is warm - warmer than a thing of dead metal has any right to be.",
        "Three paths lead from your door. Each one hums, faintly, as if the mist itself is listening for your answer.",
      ],
      choices: [
        { text: "Walk the lantern road toward the lighthouse", next: "road" },
        { text: "Seek the old witch-woman, Mora, in her bog hut", next: "mora" },
        { text: "Go down to the harbor and question the fishermen", next: "harbor" },
        {
          text: "Close the door. Pull the blankets up. This is above your pay grade.",
          next: "fail_sleep",
        },
      ],
    },

    road: {
      title: "The Lantern Road",
      chapter: "Two - The Climb",
      paragraphs: [
        "The road climbs in switchbacks along the cliff. Salt wind pulls at your coat. Halfway up, you find a boot print in the mud - small, bare, impossibly fresh - and beside it a child's rag doll propped against a stone as if left for you.",
        "The doll's button eyes seem to follow you. Far above, the lighthouse bell tolls again, and a thread of gold light flickers in the highest window. It should not be possible.",
      ],
      choices: [
        { text: "Take the doll - it may be a clue", next: "doll" },
        { text: "Leave it and hurry up to the lighthouse", next: "lighthouse_door" },
      ],
    },

    mora: {
      title: "The Hut in the Bog",
      chapter: "Two - The Climb",
      art: "covers/scenes/eldermist-mora.jpg",
      artAlt: "The interior of a bog hut, herbs hanging from the rafters and a cold ember on a cloth",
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
      sfx: "waves",
      title: "The Last Fisherman",
      chapter: "Two - The Climb",
      paragraphs: [
        "The harbor is empty save for one boat. Old Tomlin mends his nets by a guttering fire and does not look up as you approach. 'You heard it too, then,' he says.",
        "He tells you that the night Aldric disappeared, a strange ship was seen on the water - a ship with no lanterns and no crew, its sails the color of ash. It has returned tonight. 'It comes for what was promised,' Tomlin says, and finally meets your eyes.",
      ],
      choices: [
        { text: "Row out to the ash-sailed ship", next: "ship" },
        { text: "Take the cliff path up to the lighthouse", next: "lighthouse_door" },
      ],
    },

    /* ===================== ACT TWO ===================== */

    doll: {
      title: "The Rag Doll",
      chapter: "Two - The Climb",
      paragraphs: [
        "The moment your fingers close around the doll, the fog goes utterly silent. No gulls. No bell. Even the sea seems to hold its breath.",
        "You feel, rather than hear, a child's voice inside your head: *He's still up there. He's been keeping it out. But he's so tired now.* The doll grows warm, then cold, and a single word is scratched into the clay of its foot where there was nothing before: **HURRY.**",
      ],
      choices: [{ text: "Sprint up the road to the lighthouse", next: "lighthouse_door" }],
    },

    mora_debt: {
      title: "The Owed Thing",
      chapter: "Two - The Climb",
      paragraphs: [
        "Mora stirs something dark in an iron pot. 'When the lighthouse was built, the bay demanded a keeper. Not a man who tends a light - a keeper who *is* the light. Aldric volunteered. For thirty years he burned, slowly, so the dead ships would stay under the water.'",
        "She looks at you. 'His time ran out three years ago. He stole three more years by hiding. Now the bay wants its keeper, or it wants what he loved most in the world.' Her eyes flick to the key in your hand. 'You.'",
      ],
      choices: [
        { text: "Accept the debt and go to the lighthouse", next: "lighthouse_door" },
        { text: "Refuse - find another way", next: "mora_ritual" },
      ],
    },

    mora_ritual: {
      title: "The Binding Ember",
      chapter: "Two - The Climb",
      paragraphs: [
        "Mora cuts a strip of cloth from her shawl and presses a single cold ember into it. 'There is another way, but it costs. If you can reach the lantern before the bay takes a new keeper, throw this in. It will bind the light to the *place*, not a person. No more keeper. No more debt.'",
        "She grips your wrist. 'But if you fail - if you are too late - the ember will bind it to *you* anyway, and you will burn in Aldric's place forever.'",
      ],
      choices: [
        {
          text: "Take the ember and run for the lighthouse",
          next: "lighthouse_door",
          item: "ember",
        },
      ],
    },

    ship: {
      title: "The Ash Ship",
      chapter: "Two - The Climb",
      art: "covers/scenes/eldermist-ship.jpg",
      artAlt: "A ghostly ash-sailed ship crowded with the silhouettes of the drowned",
      paragraphs: [
        "Your little boat cuts through black water. The ash-sailed ship looms closer, and you see now why it has no crew: its deck is crowded with the shapes of the drowned, standing silent, their faces turned toward the shore.",
        "At the helm stands a figure in a keeper's coat. It turns, and your stomach turns with it - it is Aldric, or what the bay has made of him. He is not dead. He is being *kept*, preserved like a fly in amber, a wick that will not finish burning.",
      ],
      choices: [
        { text: "Call out to Aldric", next: "ship_aldric" },
        { text: "Slip past the ship toward the lighthouse rocks", next: "lighthouse_door" },
      ],
    },

    ship_aldric: {
      sfx: "bell",
      title: "The Keeper Unlit",
      chapter: "Two - The Climb",
      paragraphs: [
        "'You shouldn't have come,' Aldric says, and his voice is the sound of water in a cracked bell. 'I held it as long as I could. The bay wanted a keeper, and I gave it myself - but a half-keeper isn't enough. It's been reaching for the village.'",
        "He presses something into your hand: a shard of glass from the old lantern, still glowing with a faint, stubborn gold. 'The light was never the fire. The light is what you choose to burn for. Take this. Climb. Decide.'",
      ],
      choices: [
        { text: "Row hard for the lighthouse", next: "lighthouse_door", item: "shard" },
      ],
    },

    /* ================ ACT THREE - THE LIGHTHOUSE ================ */

    lighthouse_door: {
      sfx: "door",
      title: "The Door at the Top",
      chapter: "Three - The Light",
      art: "covers/scenes/eldermist-lighthouse_door.jpg",
      artAlt: "A dark spiral stair inside a lighthouse with golden light pulsing at the top",
      paragraphs: [
        "The lighthouse door is ajar. Inside, the spiral stair climbs into darkness, but a warm gold pulse beats at the very top, like a slow heartbeat. The brass key in your hand throbs in time with it.",
        "Wind moves through the stairwell, and with it voices - the voices of everyone the bay has ever taken, whispering your name. The climb is long. At the top, the lamp room waits. The great lens is dark and cold. In its center is a keyhole shaped exactly like your key.",
      ],
      choices: [
        { text: "Turn the key and light the lantern yourself", next: "climax_burn" },
        { text: "Speak to the bay - offer a bargain instead", next: "climax_bargain" },
        {
          text: "Bind the light to the tower with Mora's ember",
          next: "climax_destroy",
          requires: "ember",
        },
        {
          text: "Write the bay a strongly-worded letter instead.",
          next: "fail_letter",
        },
      ],
    },

    climax_burn: {
      title: "The New Keeper",
      chapter: "Three - The Light",
      paragraphs: [
        "You turn the key. Gold light explodes outward, sweeping across the bay, and for one perfect, terrible moment you understand everything - every ship, every drowned soul, every debt the sea has ever been owed.",
        "The light settles into your bones. The ash-sailed ship groans and sinks beneath the waves, its crew finally at rest. Below, the village of Eldermist sleeps on, safe, unknowing.",
        "You will not go home again. Not ever. But on foggy nights, if fishermen look up, they say they can see a figure in the high window, tending the flame, watching over them with eyes that glow like warm brass.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The Keeper's Light",
        art: "covers/endings/eldermist-climax_burn.jpg",
        recap: "You turned the key yourself and became the light Eldermist needed.",
        hint: "The key was made for a lock. Someone has to be the one who turns it.",
      },
    },

    climax_bargain: {
      title: "The Bargain",
      chapter: "Three - The Light",
      paragraphs: [
        "You do not touch the keyhole. Instead you step to the railing and speak into the fog, naming the bay as Mora named it - old, hungry, owed.",
        "'Take the ship,' you tell it. 'Take the keeper you already have. He has served you long enough. Let the village go, and I will see that a light burns here every night without a keeper inside it - a flame of pitch and wick, no soul attached.'",
        "The fog considers. Bells toll beneath the water. At last the bay answers: *Done.* The ash ship dissolves. The lantern above you catches fire on its own, ordinary and warm, and will burn now for anyone who climbs the stair to tend it.",
        "You walk down the cliff as the sun comes up, tired and alive. No one in Eldermist will ever know what you traded for their morning.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - The Ordinary Flame",
        art: "covers/endings/eldermist-climax_bargain.jpg",
        recap: "You talked the bay down and left behind a flame that needs no soul inside it.",
        hint: "The hungry thing has never once been asked to negotiate. Try using words at the top of the stair.",
      },
    },

    climax_destroy: {
      title: "The Ember Bound",
      chapter: "Three - The Light",
      paragraphs: [
        "You remember Mora's cold ember. This is what it was for - not to burn a person, but to bind the light to the stone and glass of the lighthouse itself, forever.",
        "You hurl the ember into the dead lens. For a heartbeat nothing happens - then the whole tower sings. Gold fire races through iron and granite, and the lighthouse becomes its own keeper, awake and endless, needing no one.",
        "The bay recedes. The ash ship crumbles to light. The drowned voices go quiet at last. In the village below, curtains glow as families wake to a dawn they were never meant to see.",
        "You descend with empty hands and no key. Somewhere above, the tower burns on, patient as a star, and will burn long after every name in Eldermist is forgotten.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The Tower That Watches",
        art: "covers/endings/eldermist-climax_destroy.jpg",
        recap: "Mora's ember bound the light to the stone itself. The tower keeps its own watch now.",
        hint: "The witch in the bog offers more than advice, but only if you ask her for a way out.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_sleep: {
      title: "The Deep Sleeper",
      chapter: "One - The Fog",
      paragraphs: [
        "You pull the blankets up. The bell stops. The fog stops. For one beautiful moment you think it worked. In the morning the village is gone, the bay is two hundred meters closer to your house, and the brass key is the only thing left on your nightstand, gently humming.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Deep Sleeper",
        art: "covers/endings/eldermist-fail_sleep.jpg",
        recap: "You went back to bed. The bay did not.",
        hint: "Some doors are best left shut. Briefly. Very briefly.",
        retry: "fog",
      },
    },

    fail_letter: {
      title: "The Bureaucrat",
      chapter: "Three - The Light",
      paragraphs: [
        "You spend forty-five minutes drafting a formal complaint, carefully weighing \"Respectfully yours\" against \"Regards.\" The bay, unimpressed by correct punctuation, simply claims the village at high tide while you are deciding whether to sign in blue or black ink.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Bureaucrat",
        art: "covers/endings/eldermist-fail_letter.jpg",
        recap: "You filed a complaint with an ocean. The ocean did not read it.",
        hint: "At the top of the stair, there is a strictly correct and entirely useless way to handle this.",
        retry: "lighthouse_door",
      },
    },
  },
};

/* ==========================================================================
   Story two - The Mangroves Remember
   A Philippine folklore tale set on the Davao Gulf. Written with the
   everyday grammar of Filipino coastal belief: you greet what you cannot
   see, you pay what you borrow, and the land keeps its own ledger.
   ========================================================================== */

const MANGROVES = {
  id: "mangroves",
  title: "The Mangroves Remember",
  tagline: "A Davao Gulf tale of borrowed land and an unpaid promise",
  blurb:
    "The tide has not come back to Barangay Talikod in nine days. Your grandmother says the bakawan is holding it. She also says you are the one who owes.",
  cover: "covers/mangroves.jpg",
  accent: "#63c9a4",
  tags: ["Filipino folklore", "Davao Gulf", "5 endings"],
  start: "lowtide",

  nodes: {
    /* ===================== ACT ONE ===================== */

    lowtide: {
      title: "The Tide That Did Not Return",
      chapter: "One - Low Tide",
      art: "covers/scenes/mangroves-lowtide.jpg",
      artAlt: "Bancas tilted on cracked mud where the tide should be, bare fish pens beyond",
      paragraphs: [
        "Nine days now, and the sea has not come back up the channel. The bancas lie tilted in cracked mud. The fish pens stand in air like the ribs of something picked clean, and the whole of Barangay Talikod smells of hot salt and drying things.",
        "Your Lola Ising says it plainly, the way she says everything: *the bakawan is holding the water.* The mangroves. She says they are waiting to be paid, and that the debt has your family name on it.",
        "You were away in the city for six years. You came home for a funeral and stayed for this. Tonight the mud between the roots glows faintly green in places, small round lights drifting where no lamp should be - **santelmo**, the old people call them, and nobody in Talikod goes to look.",
      ],
      choices: [
        { text: "Follow the santelmo lights into the mangroves", next: "santelmo" },
        { text: "Sit down with Lola Ising and ask about the debt", next: "lola" },
        { text: "Walk out to the dead fish pens and find Mang Doring", next: "pens" },
      ],
    },

    santelmo: {
      sfx: "rustle",
      title: "The Lights Between the Roots",
      chapter: "Two - Bakawan",
      paragraphs: [
        "You take off your slippers and step into the mud, and the mud takes your feet with a soft, considering sound. The lights do not flee. They drift ahead at a walking pace, patient as a host showing you in.",
        "Deeper, the bakawan roots arch over the channel until the sky is only a bright seam overhead. You remember, too late, what your grandmother drilled into you as a child: you do not walk in a place like this without asking. You say it aloud anyway, feeling foolish and not foolish at all.",
        "'*Tabi-tabi po.*' Excuse me. Let me pass.",
        "Every light stops moving at once. Something that is not wind moves through the leaves, and the whole forest seems to turn its attention on you like a face lifting.",
      ],
      choices: [
        { text: "Keep walking toward the oldest tree", next: "balete" },
        { text: "Kneel and apologise properly before going on", next: "santelmo_bow" },
      ],
    },

    lola: {
      title: "Lola Ising's Kitchen",
      chapter: "Two - Bakawan",
      art: "covers/scenes/mangroves-lola.jpg",
      artAlt: "A provincial kitchen by lamplight with coffee, crabs, and salt and ginger on a cloth",
      paragraphs: [
        "The kitchen smells of coffee and wood smoke. Lola Ising does not stop shelling the small crabs while she talks, and she does not soften it.",
        "'Your great-grandfather borrowed this land,' she says. 'Not from the government. From the one who lives in the bakawan. He asked for one good harvest and promised the family would keep the trees. Then your uncles cut the bakawan for the fish pens, and for charcoal, and for the resort that never got built.'",
        "She sets down the crab and looks at you for the first time. 'You are the one who came back. In these things it does not matter who cut. It matters who is standing here when the ledger is opened.'",
        "She wraps coarse salt and a knot of ginger into a scrap of cloth and presses it into your hand. 'If it offers you food, do not eat. If it offers you a name, do not give yours.'",
      ],
      choices: [
        { text: "Take the salt and go into the mangroves", next: "santelmo", item: "asin" },
        { text: "Ask what her own father saw out there", next: "lola_story", item: "asin" },
        {
          text: "Tell her this is a land dispute. Drive to the municipio and pull the title.",
          next: "fail_paperwork",
        },
      ],
    },

    lola_story: {
      title: "What Her Father Saw",
      chapter: "Two - Bakawan",
      paragraphs: [
        "'He saw a man,' she says. 'That is all. A tall man standing in water up to his knees, in a place where the water was over your head. Very polite. Very well dressed. He asked my father how the fishing was, and my father answered, and afterward he could not remember what language they had spoken.'",
        "She turns the cup in her hands. 'That was the year of the good harvest. Ten thousand kilos of bangus, and every neighbour eating. My father died believing he had gotten the better of the bargain.'",
        "'He had not. He had only gotten it *first.*'",
      ],
      choices: [
        { text: "Go to the mangroves now, while the lights are up", next: "santelmo" },
        { text: "Find Mang Doring at the pens first", next: "pens" },
      ],
    },

    pens: {
      title: "The Dead Fish Pens",
      chapter: "Two - Bakawan",
      art: "covers/scenes/mangroves-pens.jpg",
      artAlt: "Empty bamboo fish pens standing in a dry cracked tidal flat at dusk",
      paragraphs: [
        "Mang Doring is sitting on the edge of pen number four with his feet hanging over dry mud, drinking kape barako gone cold. He does not seem surprised to see you.",
        "'Nine days,' he says. 'You know what is strange? The fish did not die.' He points down with his chin. 'No floaters. Fifteen thousand bangus in these pens and not one body. They went somewhere.'",
        "He tells you he has been dreaming of a woman standing in the channel, combing water out of her hair, counting. Always counting. 'Every night she is at a bigger number,' he says. 'Last night she reached the number of trees we cut. Two hundred and eleven.'",
        "He digs in his pocket and hands you a string of small green beads, dulled by salt. 'Found this in the net the morning the tide stopped. Nobody here owns it.'",
      ],
      choices: [
        { text: "Take the beads into the mangroves", next: "santelmo", item: "kwintas" },
        { text: "Carry the beads in and ask the lights themselves", next: "santelmo", item: "kwintas" },
      ],
    },

    /* ===================== ACT TWO ===================== */

    santelmo_bow: {
      title: "Tabi-tabi Po",
      chapter: "Two - Bakawan",
      paragraphs: [
        "You kneel in the mud, which is a humiliating thing to do in front of nothing, and you say it properly this time - not as a charm but as an apology, the way you would to a neighbour whose fence you had broken.",
        "'*Tabi-tabi po. Pasensya na po.* We took more than we asked for. I am here about it.'",
        "The mud under your knees goes suddenly cool, and the smell of the place changes - no longer hot rot but the clean green smell of a river after rain. One of the lights drifts down until it hovers level with your eyes.",
        "It is not fire. Up close it is a small, steady, patient green, and looking into it feels like being read.",
      ],
      choices: [
        { text: "Follow it to the oldest tree", next: "balete", item: "galang" },
      ],
    },

    balete: {
      sfx: "splash",
      title: "The Tree in the Middle Water",
      chapter: "Three - The Ledger",
      art: "covers/scenes/mangroves-balete.jpg",
      artAlt: "An enormous balete tree standing in a still black pool, green lights drifting among its roots",
      paragraphs: [
        "The channel opens into a still black pool, and in the middle of it stands a tree that does not belong to the bakawan at all - an old balete, enormous, its aerial roots hanging into the water like a curtain of ropes.",
        "Nobody in Talikod has ever mentioned a balete out here. You have fished this channel since you were seven.",
        "A man is standing in the pool at the base of it, in water to his knees, though you can see by the roots that the water there is four metres deep. He is tall and very well dressed, in a barong so white it hurts to look at, and he is holding a small notebook.",
        "'Apo,' he says warmly, as if to a grandchild. 'You came back. Sit, sit. Have you eaten?'",
      ],
      choices: [
        { text: "Refuse the food politely and stay standing", next: "engkanto_talk" },
        { text: "Ask him outright what your family owes", next: "engkanto_ledger" },
        {
          text: "Say yes po, actually you are starving, and sit down to eat.",
          next: "fail_dinner",
        },
      ],
    },

    engkanto_talk: {
      sfx: "whisper",
      title: "The Courtesy of the Engkanto",
      chapter: "Three - The Ledger",
      paragraphs: [
        "'No, po. Thank you, po. I have eaten,' you say, and his smile widens by exactly the width of the lie.",
        "'Good,' he says. 'Your great-grandfather ate. That is partly why we are still discussing this.' He turns a page. 'I am not a monster, apo. I am a *landlord*. There is a difference, though I admit it is small at low tide.'",
        "He gestures at the dry channel behind you with the notebook. 'I have not taken your water. I have simply stopped lending it. Everything in Talikod is borrowed. The fish, the mud, the shade. Your family signed for it.'",
      ],
      choices: [
        { text: "Ask to see the ledger", next: "engkanto_ledger" },
        { text: "Tell him the family will replant the bakawan", next: "offer_replant" },
      ],
    },

    engkanto_ledger: {
      title: "Two Hundred and Eleven",
      chapter: "Three - The Ledger",
      art: "covers/scenes/mangroves-engkanto_ledger.jpg",
      artAlt: "A tall figure in a white barong standing knee-deep in dark water, holding an open notebook",
      paragraphs: [
        "He holds the notebook open. You cannot read the script, but you understand it perfectly, the way you understand things in dreams.",
        "One good harvest, taken. Two hundred and eleven trees, taken. Nine hectares of root, taken. A channel dredged straight where it used to bend. And at the bottom, in a different hand, one line that is not a taking at all: *one girl, seven years old, pulled out of the drowning channel in 1998 and returned.*",
        "'That one is mine to you,' the engkanto says. 'I have never been sure why I did it. It has unbalanced my accounts for twenty-seven years.'",
        "You remember the water closing over your head. You remember hands. You were told all your life it was your uncle who pulled you out. Your uncle was in Cotabato that whole week.",
      ],
      choices: [
        { text: "Offer to replant the mangroves - the whole barangay", next: "offer_replant" },
        { text: "Offer yourself as the payment, as your great-grandfather did", next: "offer_self" },
        { text: "Refuse the debt entirely - the land was never his", next: "offer_refuse" },
        {
          text: "Return the beads you found in the net",
          next: "offer_beads",
          requires: "kwintas",
        },
      ],
    },

    offer_replant: {
      title: "The Counter-Offer",
      chapter: "Three - The Ledger",
      paragraphs: [
        "'Two hundred and eleven trees,' you say. 'We will put back four hundred. Propagules from the healthy stand at the point, planted at the right tide, with the nursery fenced against the goats. Not me alone - the whole barangay, and their children after them.'",
        "The engkanto's eyebrows rise very slightly. 'You are offering me *work*,' he says, 'in place of a life. That is a modern sort of answer.'",
        "'It is a bigger payment,' you say. 'A life you take once. Trees you have to keep.'",
        "He is quiet for a long moment. Somewhere far behind you, deep under the mud, something enormous shifts and begins - very slowly - to fill.",
      ],
      choices: [
        { text: "Hold his gaze and wait for the answer", next: "end_replant" },
        {
          text: "Seal it the old way, with salt and ginger",
          next: "end_bind",
          requires: "asin",
        },
      ],
    },

    offer_self: {
      title: "The Old Payment",
      chapter: "Three - The Ledger",
      paragraphs: [
        "'Take me,' you say. 'That is how it was done before. One from the family, and the water comes back.'",
        "For the first time the engkanto looks tired. He closes the notebook on his thumb.",
        "'Apo, I pulled you out of this channel when you were seven so that you could go and be a person. Not so you could come back at thirty-three and hand yourself to me like a debt notice.' He shakes his head slowly. 'Your great-grandfather offered me a life too. I took the harvest instead. Do you know why? Because a life is paid once and then there is nobody left to keep the promise.'",
      ],
      choices: [
        { text: "Ask him what he actually wants, then", next: "offer_replant" },
        { text: "Insist - stand your ground in the water", next: "end_taken" },
      ],
    },

    offer_refuse: {
      title: "The Modern Argument",
      chapter: "Three - The Ledger",
      paragraphs: [
        "'This is titled land,' you say. 'There is a certificate in a filing cabinet in the municipio with my family's name on it. You are not a landlord. You are a story people tell so children do not drown in the channel.'",
        "The engkanto listens with genuine interest, the way a man listens to a clever child.",
        "'That may be true,' he says. 'Suppose it is. Suppose I am only a story.' He spreads his hands at the dry, cracked, stinking channel, the tilted bancas, the pens full of nothing. 'Then explain the tide, apo. Go on. Explain it to your grandmother.'",
        "The green lights have gone out one by one while he spoke. It is very dark now, and the mud is beginning to make a sound like something drawing breath.",
      ],
      choices: [
        { text: "Back down and negotiate properly", next: "offer_replant" },
        { text: "Turn your back on him and walk out of the mangroves", next: "end_refuse" },
      ],
    },

    offer_beads: {
      title: "What Was Found in the Net",
      chapter: "Three - The Ledger",
      paragraphs: [
        "You hold out the string of small green beads. 'Mang Doring found this in his net the morning the tide stopped. Nobody in Talikod owns it. I think it is yours, po. I think you left it where somebody would have to bring it back.'",
        "The engkanto goes completely still. When he takes the beads his hand is not quite steady, and the beads are not dull anymore - in his fingers they are a fierce, wet green, like leaves underwater.",
        "'My daughter's,' he says. 'She went into the channel the year your uncles dredged it straight. The bend was hers. They took the bend.' He closes his fist around the beads. 'I have been counting trees because I could not bear to count her.'",
        "For a moment he is not tall, or well dressed, or a landlord. He is just somebody standing in water in the dark.",
      ],
      choices: [
        { text: "Promise to restore the bend in the channel", next: "end_bend" },
        { text: "Say nothing - just stand there with him", next: "end_bend" },
      ],
    },

    /* ===================== ENDINGS ===================== */

    end_replant: {
      title: "The Nursery at the Point",
      chapter: "Four - High Tide",
      paragraphs: [
        "'Agreed,' the engkanto says, and writes one line in the notebook. 'Four hundred. I will be counting, apo. I am very good at counting.'",
        "The water comes back at 4:40 in the morning, all at once, with a sound like a held breath let go. Half the barangay wakes and runs down to the channel in their shorts to watch it fill. Mang Doring stands in his pens up to his chest, laughing, surrounded by fifteen thousand bangus that were never anywhere and are now, somehow, here.",
        "The nursery goes in at the point that same month - bamboo frames, propagules bundled by the schoolchildren, a fence against the goats. It is unglamorous, muddy, endless work. Nobody gets paid.",
        "Twelve years later the stand at the point is a proper forest, and when a typhoon comes up the gulf in October it breaks on those trees instead of on the houses. The old people say the bakawan is holding. They are right, though not in the way the tourists think.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - The Debt Made Green",
        art: "covers/endings/mangroves-end_replant.jpg",
        recap: "You paid two hundred and eleven trees back with four hundred, and the whole barangay planted them.",
        hint: "He is a landlord, not a monster. Landlords can be offered terms.",
      },
    },

    end_bind: {
      title: "Salt and Ginger",
      chapter: "Four - High Tide",
      paragraphs: [
        "You untie Lola Ising's cloth and let the coarse salt and the knot of ginger fall into the black pool between you - the old way of sealing a thing so that both sides are bound, not only the one who is smaller.",
        "The engkanto watches the salt go down and does not stop you. 'Your grandmother's work,' he says. 'She was always careful. Very well, apo. Bound both ways. If Talikod keeps the trees, I keep the water. If I take the water again while the trees stand, I answer for it.'",
        "The pool turns over once, heavily, like something rolling in its sleep. Behind you, the tide comes up the channel in the dark, unhurried, businesslike, filling the fish pens and the bancas and the cracked flats until Talikod is a coastal village again instead of a dry socket.",
        "You walk home at dawn with salt drying on your forearms. On the porch, Lola Ising is already awake with two cups of coffee poured. She does not ask what happened. She looks at your empty hands, and at the water, and she nods once, and that is the whole conversation.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - Bound Both Ways",
        art: "covers/endings/mangroves-end_bind.jpg",
        recap: "Salt and ginger sealed the bargain so that both sides are bound, not only the smaller one.",
        hint: "Your grandmother put something in your hand before you left. It was never only a charm.",
      },
    },

    end_bend: {
      title: "The Bend Returned",
      chapter: "Four - High Tide",
      paragraphs: [
        "You stay. The mud cools. Eventually you say, because it is the only true thing you have, 'We will put the bend back. It will take years and the municipio will fight us and we will do it anyway.'",
        "The engkanto nods without looking up from his fist. 'She used to sit where the bend was,' he says. 'The water went slow there. Things could rest.'",
        "The tide returns quietly that night, no rush, no drama - it simply comes back the way a person comes back into a room they left something in. By morning the channel is full and the santelmo lights are gone from the roots, all of them.",
        "The bend takes nine years. It is put back by hand, by the barangay, with rock and root and stubbornness, against three engineers who say it cannot be done. When the water finally turns slow there again, the small green lights come back to that one stretch and nowhere else, and the fishermen leave that stretch alone, and everybody understands why without anybody having to say it.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - Where the Water Goes Slow",
        art: "covers/endings/mangroves-end_bend.jpg",
        recap: "You returned what was found in the net, and learned who the ledger was really counting.",
        hint: "Something came up in a fisherman's net the morning the tide stopped. It belongs to somebody.",
      },
    },

    end_taken: {
      title: "The Payment Accepted",
      chapter: "Four - High Tide",
      paragraphs: [
        "You do not move. You stand in the water and you make him take it, and after a long while the engkanto sighs and opens his notebook and writes the line he did not want to write.",
        "'As you insist,' he says. 'It is a waste, apo. But it is yours to waste.'",
        "The tide comes back before dawn. Talikod wakes to a full channel and a fleet of floating bancas and pens boiling with bangus, and there is a fiesta that goes for two days, and in the middle of it Lola Ising sits on her porch with two cups of coffee poured and one of them going cold.",
        "They never find you. In time the story settles into the shape all these stories take: the one who went into the bakawan and paid. Children are warned with it. Nobody cuts the trees at the point anymore, and the water has never once gone away again, and on some nights there is one green light out there that drifts differently from the others - lower, slower, close to the path, as if it is walking somebody home.",
      ],
      ending: {
        tone: "sorrowful",
        label: "Ending - The One Who Paid",
        art: "covers/endings/mangroves-end_taken.jpg",
        recap: "You insisted on the old payment. Talikod got its water. Nobody ever found you.",
        hint: "There is an older way to settle this, and he will tell you plainly that it is a waste.",
      },
    },

    end_refuse: {
      title: "The Long Walk Out",
      chapter: "Four - High Tide",
      paragraphs: [
        "You turn your back on him. It is the hardest physical act of your life; every animal part of you screams that you have just bared your neck.",
        "Nothing touches you. You walk out through the roots in total darkness, and the mud lets your feet go each time, and behind you there is no sound at all.",
        "The tide does not come back that night. Or that month. The fish pens are dismantled for their bamboo. Mang Doring goes to work as a security guard in Toril. By the end of the year, eleven families have left Talikod for the city, and the channel is a dry road that motorcycles use as a shortcut.",
        "You were probably right. There is a certificate in a filing cabinet in the municipio with your family's name on it, and it is legally sound, and nobody has ever contested it. You are the owner of nine hectares of cracked mud and two hundred and eleven stumps, and on quiet nights, lying in the house you grew up in, you can hear absolutely nothing out there at all.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - Legally Sound",
        art: "covers/endings/mangroves-end_refuse.jpg",
        recap: "You were right about the certificate. The tide never came back.",
        hint: "You could simply refuse. Ask him to explain the tide, then turn around and walk out.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_dinner: {
      title: "The Dinner Guest",
      chapter: "Three - The Ledger",
      paragraphs: [
        "Your grandmother gave you exactly two instructions and you are about to go two for two on ignoring them. The engkanto is delighted. A banana leaf appears across a tree root, weighted at the corners, and on it is every single thing you have missed since you left for the city.",
        "It is the best meal of your life. You tell him so. He writes that down.",
        "'Apo,' he says gently, tapping the notebook, 'a guest who has eaten is no longer a guest. He is *household*.' He turns the page to a fresh one and, for the first time all evening, looks genuinely pleased. 'Do not worry about the tide. Household eats first.'",
        "In Talikod they will say you moved back to the city. Your plate, out here, is always set.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Dinner Guest",
        art: "covers/endings/mangroves-fail_dinner.jpg",
        recap: "Lola Ising told you not to eat. You ate. You are staff now.",
        hint: "He will offer you something the moment you arrive. Your grandmother was very clear about this.",
        retry: "balete",
      },
    },

    fail_paperwork: {
      title: "The Paper Trail",
      chapter: "Two - Bakawan",
      paragraphs: [
        "You explain to your grandmother, in the patient voice of someone who has lived in a city, that this is a documentation problem. She keeps shelling crabs.",
        "The municipio is helpful in the way of all municipios. You are sent to the assessor, who sends you to the registry, who sends you to a man named Boyet who has the only working photocopier and is at lunch. You spend eleven days and one thousand four hundred pesos assembling a certified true copy of a title that says, in beautiful clear print, that the land is yours.",
        "You bring it home in a plastic envelope. It is genuinely, unarguably valid. Every stamp is correct.",
        "The channel is still dry. Nobody out there has a filing cabinet.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Paper Trail",
        art: "covers/endings/mangroves-fail_paperwork.jpg",
        recap: "Eleven days, one certified true copy, zero water.",
        hint: "There is a certificate in a filing cabinet in the municipio. You could go and get it. You could.",
        retry: "lola",
      },
    },
  },
};

/* ==========================================================================
   Story three - The Datu's Refusal
   First entry in the Mactan saga. Mostly faithful to the 1521 record, with
   one route that steps sideways into folklore.
   ========================================================================== */

const DATU = {
  id: "datu",
  title: "The Datu's Refusal",
  saga: "The Battle of Mactan, 1521",
  series: "The Battle of Mactan, 1521",
  seriesOrder: 1,
  sagaName: "Lapu-Lapu",
  portrait: "lapulapu",
  sagaInitials: "LL",
  tagline: "Three ships on the horizon and a datu who will not kneel",
  blurb:
    "April 1521. Rajah Humabon has taken the foreigners' god and their distant king, and now they want Mactan too. Refuse, pretend, bargain with the sea, or burn. Eight endings.",
  cover: "covers/lapulapu.jpg",
  accent: "#a83232",
  tags: ["Historical", "Filipino", "Mactan Saga", "8 endings", "9 min read"],
  start: "sails",

  nodes: {
    /* ===================== ACT ONE ===================== */

    sails: {
      title: "Three Sails",
      chapter: "One - Three Sails",
      art: "covers/scenes/lapulapu-sails.jpg",
      artAlt:
        "Three European galleons on a misty horizon seen from a palm-lined shore at dawn",
      paragraphs: [
        "The tide is out and the reef is bare, and you have walked this shore since you were small enough to fit in the shadow of your father's shield. So you know, before anyone says a word, that the three shapes on the horizon are wrong. They are too square for clouds. They are too still for birds. They sit on the water the way a house sits on a hill, as if the sea had agreed to hold them up.",
        "Behind you the village wakes slowly. A dog barks. Someone is pounding rice. Then a boy comes running down the sand with his arms going like paddles, and behind him, stepping out of a balangay with the careful face of a man delivering something heavy, comes a messenger wearing Cebu's colors.",
        "He does not look at you at first. That is how you know the message is bad.",
        "*Ang Rajah Humabon,* he says, *nagsandugo na.* The Rajah of Cebu has cut his arm and mixed his blood with their captain's. He has taken their god, and their water on his forehead, and a new name. And now he sends word to Mactan: do the same, swear to a king across the world, pay what is owed - or the foreigners and Cebu's warriors will come and ask you again, less politely.",
      ],
      choices: [
        { text: "Call the datus to council", next: "council" },
        { text: "Send the messenger back now, with your answer already given", next: "refuse" },
        { text: "Say nothing yet. Walk to the balete shrine first", next: "babaylan" },
      ],
    },

    council: {
      sfx: "gong",
      mood: "council",
      title: "The Voices of Mactan",
      chapter: "One - Three Sails",
      art: "covers/scenes/lapulapu-council.jpg",
      artAlt:
        "A messenger kneeling on the sand beside a wooden balangay while a datu and other chiefs look on",
      paragraphs: [
        "They come by afternoon: the chiefs of the fishing sitios, the old men who remember three wars, the young ones who remember none. They sit in the shade of the assembly house and the messenger kneels on the sand outside where everyone can see him, which is its own kind of answer.",
        "Datu Sula speaks first, and he speaks for bowing. He has counted the ships. He has heard what their thunder did to a stand of palms in Cebu, and he says the word *kanyon* carefully, like a man handling a fishhook. \"We are not cowards,\" he says. \"We are only few.\"",
        "Your brother-in-law wants blood immediately. An old woman at the back, who has no vote and does not need one, says only: \"Ask the smoke first.\" And Sula, quieter now, says there is a third road nobody has named yet, which is to smile at Cebu with all your teeth and let them think the smiling means yes.",
        "They stop talking. The whole house turns. This is the part where a datu is useful.",
      ],
      choices: [
        { text: "Refuse them openly. Let the answer be heard in Cebu", next: "refuse" },
        { text: "Smile. Let them think Mactan will kneel", next: "feint" },
        { text: "Go to the babaylan and ask the smoke", next: "babaylan" },
        { text: "Take a boat to Cebu and speak to Humabon yourself", next: "humabon" },
      ],
    },

    /* ===================== ACT TWO - THE FOUR ROADS ===================== */

    refuse: {
      mood: "tense",
      title: "The Answer",
      chapter: "Two - The Four Roads",
      paragraphs: [
        "You have the messenger brought in from the sand and given water first, because he is only a man carrying another man's words, and because what you are about to say should not be said to someone who is thirsty.",
        "\"Tell the Rajah this,\" you say. \"I have no quarrel with his blood or his new god. A man may take any god he likes. But I will not bow to a king I have never met, nor worship a god whose messengers arrive with cannon. If their king wants Mactan, let him come and see Mactan.\"",
        "The messenger writes nothing down. He will not need to. *Dili ko moyukbo,* you say once more, slowly, so the words survive the crossing. I will not bow.",
        "He leaves on the evening tide. Sula watches the boat go and says, without accusation, \"You have just made the whole island a promise.\" You had. The only question left is how many others will help you keep it.",
      ],
      choices: [
        { text: "Send runners to the other chiefs of the island", next: "unite" },
        { text: "Let the answer stand alone and begin preparing", next: "ultimatum" },
      ],
    },

    feint: {
      mood: "council",
      title: "The Open Hand",
      chapter: "Two - The Four Roads",
      paragraphs: [
        "So you smile. You send the messenger home with three pigs, a bundle of woven cloth, and words so warm they could be poured. Mactan is honored. Mactan is considering. Mactan asks only for a little time to speak with its elders, who are old, and slow, and very numerous.",
        "It buys eleven days. In eleven days a man can move rice inland, sink stakes in the shallows where boats want to land, and learn that armored men crossing a reef must walk, because a boat that size cannot follow them in.",
        "On the twelfth day a second boat comes, and this one carries an invitation written on paper. There will be a feast in Cebu. The captain wishes to meet the famous datu of Mactan in friendship. Humabon's own seal is on it, and under the seal, in a different hand, someone has added: *come unarmed, as brothers do.*",
        "Sula reads it twice and puts it face down on the mat, the way you cover a wound you do not want to look at.",
      ],
      choices: [
        { text: "Accept the invitation. Feasts are where things get settled", next: "fail_feast" },
        { text: "Decline, but keep pretending. Play this for years if you must", next: "longplan" },
        { text: "Drop the smile. Send them the truth instead", next: "refuse" },
      ],
    },

    longplan: {
      mood: "tense",
      title: "The Long Submission",
      chapter: "Two - The Four Roads",
      paragraphs: [
        "You call it strategy, and it is, and that does not make it taste better. You will kneel. You will let the water be poured. You will learn to answer to whatever name they choose for you, and you will smile at the friar, and you will send the tribute on time and in full, every single time, so that no one ever has a reason to look closely at Mactan.",
        "And underneath that, for as long as it takes, you will keep the other thing alive. Which boats can be reached in a night. Which chiefs are only pretending too. Where the powder is kept and how wet it can get before it is only sand.",
        "Sula does not like it. \"They will sing about the ones who fought,\" he says. \"Nobody sings about the ones who waited.\" You tell him that a song is a thing the living make, and he has no answer for that, which is not the same as agreeing.",
        "The oath is set for the following week, in Cebu, in front of everyone.",
      ],
      choices: [
        { text: "Swear the oath. Begin the long game", next: "end_longgame" },
        { text: "You cannot do it. Stand up and refuse after all", next: "ultimatum" },
      ],
    },

    babaylan: {
      title: "The Woman Who Reads the Smoke",
      chapter: "Two - The Four Roads",
      art: "covers/scenes/lapulapu-babaylan.jpg",
      artAlt:
        "An elderly babaylan priestess in trance before an offering bowl at a candlelit balete tree at twilight",
      paragraphs: [
        "The balete stands where it has always stood, a hundred trunks pretending to be one tree, its roots hanging down like rope from a ship you cannot see. The babaylan is older than the oldest thing anyone can remember and she does not stand up when a datu arrives, which you have always liked about her.",
        "She burns something in a shallow bowl and watches the smoke instead of you. It climbs, bends hard to the west, and lies flat.",
        "\"Three birds came from the sea,\" she says. \"Iron in their bellies. One will not go home.\" She is quiet a while. \"The water will decide it, not the land. Remember that when you are angry, because you will be angry, and anger walks forward.\" Her eyes come up. \"Ayaw pagdali. Do not hurry into it.\"",
        "Then she takes a small stoppered gourd from the roots behind her and sets it between you. Inside, she says, is salt from the first pan of the season, oil, and a strand of her own white hair. \"There is an older agreement than the one Humabon signed,\" she says. \"The sea kept us before any king did. If you are willing to owe, it can be asked. But *handog* is not a gift, apo. An offering is the front half of a debt.\"",
      ],
      choices: [
        {
          text: "Take the gourd. Some debts are worth carrying",
          next: "ultimatum",
          item: "handog",
        },
        { text: "Leave it. Keep the warning, refuse the debt", next: "ultimatum" },
      ],
    },

    humabon: {
      title: "The Rajah's Boat",
      chapter: "Two - The Four Roads",
      paragraphs: [
        "You go to Cebu with six men and no weapons anyone can see. Humabon receives you on the water rather than in his house, which tells you how much of his house is still his.",
        "He has not changed as much as you expected. He is still the shrewd, tired man who out-traded your father twice. There is a small silver cross at his throat now and he touches it when he is thinking, the way another man would touch a scar.",
        "\"You think I sold us,\" he says. \"I bought us. There are more of them behind these three, Lapu-Lapu. There will always be more behind. I would rather be the one who greets them than the one they make an example of.\" He looks at the water. \"Come inside the arrangement. There is room. I can make room.\"",
        "Behind him, a thin man in a brown robe has been listening the whole time with the patient look of someone waiting for his turn. He inclines his head. \"*Con permiso, señor,*\" he says. \"There is a matter your Rajah cannot explain to you, but I can.\"",
      ],
      choices: [
        { text: "Hear the friar out. Know what you are refusing", next: "friar" },
        { text: "Tell Humabon to break the compact while he still can", next: "ultimatum" },
        { text: "Get back in the boat. There is nothing here", next: "ultimatum" },
      ],
    },

    friar: {
      mood: "tense",
      title: "The Argument",
      chapter: "Two - The Four Roads",
      paragraphs: [
        "The friar is good. That is the part nobody warns you about. He does not begin with threats or with hell. He begins by asking what happens to your people when they die, and he listens to the whole answer, nodding, and then he asks a second question that fits neatly into the first one like a peg into a hole.",
        "He talks about a god who was also a man, who was executed by an empire and did not fight back. He says *humilitas* and explains it twice. He points out, gently, that your own babaylan speaks with the unseen, so surely you are not a man who thinks the unseen is nothing.",
        "It goes on a long time. He is patient in a way that feels less like kindness and more like weather. Somewhere in the third hour you realize he is not trying to convince you of anything today. He is only laying down the first plank, and he has laid down a great many first planks, and he has all the time in the world, and behind him, in the harbor, are three ships with iron in their bellies.",
        "\"There is no shame in it,\" he says softly. \"*Deo gratias.* Only water, and a name, and peace.\"",
      ],
      choices: [
        { text: "Take the water. Take the name", next: "fail_carlos" },
        { text: "Stand up in the middle of his sentence and walk out", next: "ultimatum" },
      ],
    },

    /* ===================== ACT THREE - THE TIGHTENING ===================== */

    ultimatum: {
      mood: "tense",
      title: "The Ultimatum",
      chapter: "Three - The Tightening",
      paragraphs: [
        "It arrives on the twenty-fifth of April, in the mouth of a Cebuano interpreter who is too frightened to enjoy the importance of his job. He recites it in pieces, glancing up between them.",
        "The captain, Fernão de Magalhães, offers this: recognize the King of Spain, accept the faith, pay the tribute owed, and Mactan will be treated as a friend. Refuse, and he will come himself, and Mactan will learn what Spanish lances are worth.",
        "There is a second message underneath the first, sent privately, and it is from Humabon. It is shorter. *I cannot protect you. Do not make me come with them. I will have to come with them.*",
        "You send the interpreter home with a full belly and no answer at all, because some answers are better delivered in person. That night you count what Mactan actually has: shallow water, a bad reef, a great many spears, and no iron worth the name.",
      ],
      choices: [
        { text: "Send runners to every chief on the island", next: "unite" },
        { text: "Do not beg for help. Prepare with what is yours", next: "night" },
      ],
    },

    unite: {
      mood: "council",
      title: "The Other Chiefs",
      chapter: "Three - The Tightening",
      paragraphs: [
        "They come in over two days and they come in suspicious, because you have taken fish from each other's waters for a generation and now you want to talk about brotherhood.",
        "Sula brings ninety men and a list of grievances. The chief of the northern sitio brings forty and wants to know who commands whom, and will not sit down until he has an answer. There is an argument about a boundary from before you were born. There is a longer argument about a woman.",
        "You watch it and you understand, with great clarity, that this is the actual battle. The Spanish are a problem you might survive. This room is a problem that has eaten islands.",
      ],
      choices: [
        { text: "Give Sula the right flank and the honor with it. Share the war", next: "night" },
        { text: "Tell them plainly: on Mactan, they follow you or they leave", next: "end_burned" },
      ],
    },

    night: {
      sfx: "drum",
      mood: "tense",
      title: "The Night Before",
      chapter: "Three - The Tightening",
      art: "covers/scenes/lapulapu-night.jpg",
      artAlt:
        "A datu addressing warriors around a bonfire on a beach at night, spears and shields lit by firelight",
      paragraphs: [
        "Nobody sleeps. The fires go up along the beach and the whole island seems to be awake and busy at once, sharpening, binding, praying, joking too loudly. Someone's grandmother is handing out rice cakes as though this were a wedding.",
        "You walk the shallows at the lowest point of the tide with a torch, counting your steps out to the place where the water stops being knee-deep, and you feel the coral grab at your feet. Twice you nearly go down. You are barefoot, and you know this reef, and you nearly go down.",
        "A man in a steel breastplate, you think, will not merely fall here. He will *stay* fallen.",
        "Then you go back up the sand and climb onto the rock where your father used to stand, and several hundred faces turn toward you out of the dark, orange on one side and black on the other.",
      ],
      choices: [
        { text: "Speak to them. Tell them exactly what the water will do", next: "battle" },
        {
          text: "Say the rite over the gourd first, alone, at the tideline",
          next: "battle",
          requires: "handog",
        },
        { text: "Say little. Let them see you sharpen your own blade", next: "battle" },
      ],
    },

    /* ===================== ACT FOUR - THE BATTLE ===================== */

    battle: {
      sfx: "drum",
      mood: "battle",
      title: "Low Tide, the Twenty-Seventh of April",
      chapter: "Four - Mactan",
      art: "covers/scenes/lapulapu-battle.jpg",
      artAlt:
        "Spanish soldiers in armor wading through shallow water while Visayan warriors charge to meet them",
      paragraphs: [
        "They come before dawn and they make their first mistake in the dark, which is to anchor where the water is deep enough for the boats and much too far from the beach for the men.",
        "You watch forty-nine of them go over the side into chest-high water. Not one turns back. They begin to wade, and the sun comes up on them doing it, and the whole thing takes so long that your warriors start calling out to them from the sand, offering advice, asking after their health.",
        "Their guns fire from the boats and fall short, splashing gouts of water and coral. Too far. They knew it was too far and they fired anyway, and that tells you something about the man in front.",
        "He is easy to pick out. Not the biggest, not the loudest. He is the one still walking straight while the water drags at him, and he is looking at you the way you are looking at him.",
      ],
      choices: [
        { text: "Hold the shallows. Let the water do the work", next: "shallows" },
        { text: "Give ground. Draw them into the mangrove roots", next: "inland" },
        { text: "Challenge their captain to single combat, as chiefs settle things", next: "fail_arnis" },
        {
          text: "Wade out alone and give the sea what the babaylan promised it",
          next: "end_diwata",
          requires: "handog",
        },
      ],
    },

    shallows: {
      sfx: "sword",
      mood: "battle",
      title: "Where the Water Fights",
      chapter: "Four - Mactan",
      paragraphs: [
        "You hold. It is the hardest order you have ever given, because holding looks like cowardice for the first hour and there is nothing to do but stand in the shallows and let them come to you, slowly, brilliantly, exhaustingly.",
        "And the water fights. It fights better than any of you. A man in three stone of steel who has waded four hundred paces at low tide is not a soldier any more, he is a tired man in a metal shirt, and his lance is heavy, and his footing is coral.",
        "Your people learn the trick within minutes, and it spreads down the line without anyone giving the order: not the chest, not the head. The legs. They have armored everything a man can see and nothing a man walks on.",
        "The captain understands what is happening. You can see him understand it. He shouts to fall back to the boats in good order and half of them run instead, and he stands his ground to cover them, which is either very stupid or the only honorable thing on this beach today.",
      ],
      choices: [
        { text: "Keep the line steady. Take him as the water gives him", next: "end_victor" },
        { text: "He is alone and yours. Go and take him yourself, now", next: "end_pride" },
      ],
    },

    inland: {
      sfx: "arrow",
      mood: "battle",
      title: "Among the Roots",
      chapter: "Four - Mactan",
      paragraphs: [
        "You give ground. It costs you something to do it in front of everyone, but you pull the line back off the sand and into the mangroves, where the roots come out of the mud like a thousand crossed spears and there is no such thing as a formation.",
        "They follow. Of course they follow, they have come nine thousand leagues to follow. And in among the roots their discipline stops meaning anything at all. Men who were a wall on the beach are individuals in here, and an individual can be surrounded.",
        "But it cuts both ways. In here you cannot see your own left hand, let alone Sula's flank, and every order you give dies about twenty paces from your mouth.",
      ],
      choices: [
        { text: "Hold the chiefs together by voice and drum, whatever it costs", next: "end_victor" },
        { text: "Let every chief hunt his own. Trust them to finish it", next: "end_burned" },
      ],
    },

    /* ===================== SERIOUS ENDINGS ===================== */

    end_victor: {
      title: "The Victor of Mactan",
      chapter: "Four - Mactan",
      art: "covers/endings/lapulapu-end_victor.jpg",
      artAlt:
        "A lone datu on a dawn beach with his kampilan planted in the sand, distant ships sailing away",
      paragraphs: [
        "It ends in the water, where it was always going to end.",
        "A bamboo lance takes him in the leg, below the armor, and he goes down onto one knee in the shallows and cannot get up again with all that steel on him. A poisoned arrow finds his other leg. He is still swinging when the first kampilan comes down, and a dozen men are on him at once, and the sea around them goes the color of the sky at sunset.",
        "The rest run for the boats. Some of them make it. The boats do not come back, and by afternoon the three ships are hauling anchor with fewer men aboard than they arrived with, and Cebu is very quiet, and Humabon sends no message at all, which is the loudest thing he has ever said.",
        "The next morning you walk out onto the beach alone at dawn. The tide has taken most of it away, as tides do. Out on the bright edge of the water the sails are getting smaller, and you stand and watch them go, and you plant your kampilan in the wet sand and lean on it because your hands have started shaking now that there is time for it.",
        "They will come back. Not these ones. Others, with more ships and better guns and more patience, and you may not be alive for it. But that is tomorrow's argument. *Buhi pa ang Mactan.* Today, Mactan stood.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The Victor of Mactan",
        art: "covers/endings/lapulapu-end_victor.jpg",
        recap:
          "You let the reef and the low tide fight for you, and the captain never made it back to his boat.",
        hint: "The water is the weapon. Do not go to them, and do not go alone.",
      },
    },

    end_pride: {
      title: "The Price of Pride",
      chapter: "Four - Mactan",
      art: "covers/endings/lapulapu-end_pride.jpg",
      artAlt:
        "A fallen chief's painted wooden shield lying on wet sand at sunset with fighting in the distance",
      paragraphs: [
        "There had been a warning. There is always a warning, and it is always some version of the same one: do not hurry into it. Anger walks forward.",
        "You go forward. He is alone, and he is yours, and the whole island is watching, and you cover the distance in the open water with your shield up and forty paces of bright shallow sea between you and the thing you want.",
        "You almost reach him. That is what they will argue about afterward, in the retelling, for years: how close. A crossbow bolt from the boats takes you high in the chest and turns you half around, and the second one is not needed but comes anyway, and you go into the water that you have known your whole life.",
        "Your warriors see it. And then there is no line, no plan, no clever business about legs and coral, only several hundred people who watched their datu die and have decided, all at once, without discussion, what the rest of the morning is going to be. They win. They win completely, and they are still killing men in the surf long after it has stopped being a battle.",
        "So Mactan holds. The ships leave. And in the songs that get made about this day there is a date, and a beach, and a great victory, and a strange gap in the middle of the story where a man's name should go.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - The Price of Pride",
        art: "covers/endings/lapulapu-end_pride.jpg",
        recap:
          "You broke the line to take him yourself. Mactan won the day and lost the man who planned it.",
        hint: "He will be alone and exposed at the end, and you will want him. Wanting him is the trap.",
      },
    },

    end_longgame: {
      title: "The Long Game",
      chapter: "Ending",
      art: "covers/endings/lapulapu-end_longgame.jpg",
      artAlt:
        "An elderly datu in Spanish colonial clothing on a veranda overlooking a harbor, a kampilan hidden at his side",
      paragraphs: [
        "You kneel in Cebu in front of everyone, and the water is warm, and it is over in less time than it takes to gut a fish. They give you a name. You use it. You use it for forty years.",
        "You pay the tribute early. You learn their language well enough to hear what they say when they think you cannot. You marry a daughter into the right family and another into the wrong one on purpose. When a village three days north refuses the tribute and is burned for it, you send the Spanish a letter regretting their stubbornness, and you send the survivors rice.",
        "Nothing you build ever becomes a war. That was the whole design. It becomes a hundred small failures of Spanish administration spread over four decades: shipments that spoil, guides who lose the trail, a garrison that never quite gets built at the mouth of the strait. Somewhere in there, quietly, the resistance stops being a thing you organize and becomes a thing that simply exists.",
        "You die old, in a bed, in a house with a veranda, wearing a doublet you have never once liked. And in the accounts they write of these islands your name appears exactly twice, both times in a list of loyal and useful native lords.",
        "There is a kampilan under the floor of that room. Nobody ever found it. Nobody ever needed to.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The Long Game",
        art: "covers/endings/lapulapu-end_longgame.jpg",
        recap:
          "You traded your name for forty years of quiet sabotage. History filed you under collaborator.",
        hint: "Smile at Cebu, then keep smiling. The road that costs the most is the one nobody sings about.",
      },
    },

    end_diwata: {
      title: "The Diwata's Bargain",
      chapter: "Ending",
      art: "covers/endings/lapulapu-end_diwata.jpg",
      artAlt:
        "A glowing sea diwata rising from black water with storm-scattered ships behind her",
      paragraphs: [
        "You walk out past your own front line, alone, with a small gourd in your hand, and nobody stops you because nobody can think of the words. The water comes to your waist. To your chest. You keep going until the reef drops away under your feet and there is nothing below you at all.",
        "Then you unstopper the gourd and pour, and you say the older name, the one that is not used, the one the babaylan made you repeat four times.",
        "The sea stops. Not the waves; the waves keep moving. The *sea* stops, the way a room stops when someone important comes in. And something rises in front of you that is made of water and is very tall and is looking at you with an attention so complete that you understand, immediately and permanently, that you are a small warm thing that will not last long.",
        "She does not speak so much as arrive in your understanding. Then the wind comes out of the north across a flat calm with no cloud behind it, and the reef the boats crossed at dawn is somehow not where it was, and out in the strait three ships begin to turn in a direction none of their sails chose. There is no battle. Not one man on either side dies within sight of Mactan, and the Spanish who survive the strait write in their logs about a storm that the Cebuanos, standing on their own shore in the sunshine, never saw.",
        "You are still standing chest-deep in the water when it finishes. And in the enormous quiet afterward, the last of her goes down into the dark, and leaves you the rest of the sentence: *Ang utang sa dagat, sa dagat gibayran.* A debt paid by sea is collected by sea.",
        "Your grandchildren's grandchildren will live on this island. You stand in the water a long time, doing arithmetic you have no way to finish.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - The Diwata's Bargain",
        art: "covers/endings/lapulapu-end_diwata.jpg",
        recap:
          "You paid the sea instead of fighting. The ships never landed, and the bill has not come due yet.",
        hint: "Someone at the old tree will offer you a debt in a gourd. Carry it to the water and pay it.",
      },
    },

    end_burned: {
      title: "Mactan Burned",
      chapter: "Ending",
      art: "covers/endings/lapulapu-end_burned.jpg",
      artAlt:
        "A datu in dark jungle at night watching distant burning houses along the coast",
      paragraphs: [
        "It comes apart for reasons that have nothing to do with courage.",
        "The northern chief takes his forty men home over a question of precedence. Sula fights, and fights well, and dies badly in the second hour because the flank that was supposed to be beside him is three hundred paces away pursuing a personal grudge. By noon there is no Mactan line, only pockets, and pockets can be taken one at a time by patient men in armor.",
        "And Humabon comes, as he said he would have to. That is the part that stays with you: not the Spanish, who are strangers and are only doing what strangers do, but the Cebuano boats coming in behind them with people you have eaten with.",
        "They burn the coastal sitios in the afternoon. You get perhaps a hundred and forty people into the interior, mostly by shouting, and you lose the rest.",
        "That night you stand on the ridge under the trees and watch your island burn in a long orange line along the shore, and the light of it moves on your face, and nobody near you is saying anything at all. You are alive. A hundred and forty people are alive. Somewhere below, a man is writing that Mactan has been pacified.",
        "Let him write it. Resistance is not dead tonight. It has only learned, expensively, to live where it cannot be seen.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - Mactan Burned",
        art: "covers/endings/lapulapu-end_burned.jpg",
        recap:
          "The chiefs would not hold together. The island burned and what was left of it went inland.",
        hint: "Pride in the council house costs more than pride on the beach. Someone else has to be given the honor.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_feast: {
      title: "The Feast of Friendship",
      chapter: "FAIL",
      art: "covers/endings/lapulapu-fail_feast.jpg",
      artAlt:
        "A comic vignette of a feast table with a spear tip poking through a banana leaf curtain",
      paragraphs: [
        "You go unarmed, as brothers do. The food is genuinely excellent.",
        "There is roast pig, and there is rice wine in a jar as tall as a child, and the friar blesses it in Latin and everyone waits politely for him to finish. Humabon seats you at his right hand. He keeps refilling your cup himself, which you take as an honor, and which is in fact him needing something to do with his hands.",
        "Around the seventh cup you notice that the musicians have stopped, and that the banana-leaf curtain behind the head of the table has a small bright triangle in it that was not there before, and that it is the shape of a spear.",
        "\"*Pasayloa ko,*\" Humabon says, not looking up from his plate. Forgive me.",
        "The last thing you hear is a Rajah apologizing, which is more than most men get, and the last thing you think is that you should have noticed when the music stopped.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Feast of Friendship",
        art: "covers/endings/lapulapu-fail_feast.jpg",
        recap: "You accepted the dinner invitation. The pig was excellent. You were the second course.",
        hint: "An invitation that specifies you should arrive unarmed has told you everything already.",
        retry: "feint",
      },
    },

    fail_arnis: {
      title: "Arnis vs Cannon",
      chapter: "FAIL",
      art: "covers/endings/lapulapu-fail_arnis.jpg",
      artAlt: "A comic vignette of a rattan arnis stick about to meet the muzzle of a cannon",
      paragraphs: [
        "It is, you feel, the correct way to settle this. Two leaders. One open stretch of sand. No more dead fishermen than strictly necessary. You send it across the water by a boy with a loud voice and a white cloth, and you go out to meet him with a rattan stick in each hand, because you do not intend to kill him, only to make the point publicly and at length.",
        "To his eternal credit, the captain accepts. He bows. It is a good bow, unhurried, correct, one professional acknowledging another across a gap of nine thousand leagues.",
        "Then he raises his hand, still bowing, and makes a small circular gesture at the ships behind him.",
        "You have just enough time to understand that his honor and your honor are two entirely different objects that merely share a name.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Arnis vs Cannon",
        art: "covers/endings/lapulapu-fail_arnis.jpg",
        recap: "You proposed an honorable duel. He honored it by signalling the gunners.",
        hint: "At the start of the battle, there is a very dignified way to lose in under a minute.",
        retry: "battle",
      },
    },

    fail_carlos: {
      title: "Don Carlos",
      chapter: "FAIL",
      art: "covers/endings/lapulapu-fail_carlos.jpg",
      artAlt:
        "A comic vignette of a cheap wooden crucifix and a friar's hand raised in blessing",
      paragraphs: [
        "He wins the argument. Not in the third hour. In the ninth, on the second day, when you are tired and he is not, because arguing is his whole profession and you have an island to run.",
        "They baptize you on a Sunday. You are given water, a blessing, a cheap wooden crucifix with one arm slightly shorter than the other, and the name Don Carlos, after somebody's uncle who is an emperor.",
        "Don Carlos turns out to be very useful. Don Carlos speaks three languages and can explain to a village why the tribute has gone up. Don Carlos is invited to things. Don Carlos is mentioned favorably in two letters that go to Spain and are read by nobody.",
        "Thirty years later a young man asks Don Carlos whether it is true that he was once a datu, and whether he ever met the foreigners' captain, and Don Carlos says yes, and yes, and then cannot for the life of him remember what he had planned to say next.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Don Carlos",
        art: "covers/endings/lapulapu-fail_carlos.jpg",
        recap:
          "You out-argued a professional arguer. You did not. You got a new name and a crooked crucifix.",
        hint: "The friar is not trying to win today. Do not give him the second day.",
        retry: "friar",
      },
    },
  },
};

/* ==========================================================================
   Story four - The Babaylan's Omen
   Second entry in the Mactan saga, played as Babaylang Sinag. Historical
   spine with one explicitly folkloric route into the sea.
   ========================================================================== */

const BABAYLAN = {
  id: "babaylan",
  title: "The Babaylan's Omen",
  saga: "The Battle of Mactan, 1521",
  series: "The Battle of Mactan, 1521",
  seriesOrder: 2,
  sagaName: "Sinag",
  portrait: "sinag",
  sagaInitials: "SI",
  tagline: "She saw fire walking on water.",
  blurb:
    "Three days before the ships arrive, Babaylang Sinag reads an impossible omen: fire walking on water, and a god nailed to a tree. No one listens. What she chooses to remember will outlive empires. Eight endings.",
  cover: "covers/babaylan.jpg",
  accent: "#6b5bd6",
  tags: ["Historical", "Filipino", "Mactan Saga", "8 endings", "9 min read"],
  start: "omen",

  nodes: {
    /* ===================== ACT ONE - THE OMEN ===================== */

    omen: {
      sfx: "chant",
      title: "The Omen in the Blood",
      chapter: "One - The Omen",
      art: "covers/scenes/babaylan-omen.jpg",
      artAlt:
        "A babaylan kneeling before a carved offering bowl at dusk, smoke rising straight, a distant fire on the horizon",
      paragraphs: [
        "On the third evening before the strange ships are due, Babaylang Sinag kneels in the sand at the edge of the village and lays out the offering bowl of carved coconut husk. The sun goes down behind the balete, and the smoke of the pagdiwata rises in a straight column, unbroken by wind, which is the first sign that something has already made up its mind about her.",
        "She has done this ritual so many times that her hands work without her. The rice, the betel, the ginger, a few drops of her own blood drawn from the heel of her palm. She reads what the entrails are not saying, which is the part of divination no one can be taught - and what she sees is impossible, twice over.",
        "Fire walking on water. Flame that does not burn the sea but strides across it, carried on legs of iron. And beneath the flame, a god nailed to a tree, the face of it turned toward her with a patience older than any of her ancestors. She rises, shaken, and her hands are not steady for the first time in fifty years.",
        "Her apprentice, a girl of about thirteen named Alon, touches her elbow. *Unsa?* she asks. What is it? *Nakita ba nimo ang dili...* Did you see the thing that cannot be? Sinag looks at the fire, then at the sea, and knows she cannot tell the girl the whole truth. She does not yet know it herself.",
      ],
      choices: [
        { text: "Sail to Mactan. Warn Lapu-Lapu at once", next: "warn_lapu" },
        { text: "Sail to Cebu. Warn Humabon - he has always listened", next: "warn_humabon" },
        { text: "Go to the shore alone and wait for whatever comes", next: "wait_shore" },
        {
          text: "Perform the deeper ritual. Open the way to the sea diwata",
          next: "deeper_ritual",
        },
      ],
    },

    warn_lapu: {
      title: "The Refusal",
      chapter: "Two - The Refusal",
      art: "covers/scenes/babaylan-warn_lapu.jpg",
      artAlt:
        "An elderly babaylan speaking urgently to a datu sharpening a kampilan at a forge, lit by firelight",
      paragraphs: [
        "She finds Lapu-Lapu at the forge in the last light, sharpening his kampilan along the whole of its length with a whetstone and water, the way a man might polish something he intends to keep for a very long time. He does not look up when she arrives; he knows the weight of her step.",
        "*Ngano mianhi ka, Nanay?* he says. Why have you come, Mother? He has called her that since she delivered him forty years ago, when his mother died in the birthing and there was nobody else to catch him. *Tatia,* she says. Listen. And she tells him what she saw: fire on the water, a god on a tree, ships that carry their own storm.",
        "He sets the whetstone down. That is how much it matters, and she notes it. *Mga pari ug mga kasabotan,* he says, and the word for omens is not unkind, only distant. Omens are for the priests and the treaties are for the chiefs. What he has, he says, is a reef, a low tide, and an island full of people who will not kneel because they have never had to. *Bisan unsa ang makita sa babaylan, ang makig-away sa Mactan.* Whatever the babaylan sees, Mactan will fight.",
        "He is respectful. That is what wounds her, more than if he had shouted. He was the baby she caught, and he will not mock her, and he will not believe her either. *Kon ang imong mga diwata makapugong sa ilang kanyon,* he says, *pugngi sila. Ako, ang baho sa asin akong kontra.* If your spirits can stop their cannon, stop them. Mine, I will fight in the salt.",
      ],
      choices: [
        { text: "Urge him to prepare for war. Push him to see it coming", next: "night_before" },
        { text: "Urge diplomacy - send an embassy, a treaty, anything", next: "night_before" },
        {
          text: "Give him an anting-anting",
          next: "night_before",
          item: "anting_anting",
        },
        { text: "Accept his decision. Let your feet carry you to Humabon", next: "warn_humabon" },
      ],
    },

    warn_humabon: {
      title: "The Curious Rajah",
      chapter: "Two - The Curious Rajah",
      paragraphs: [
        "Cebu is already busy with welcome. Gifts are being carried to the waterfront in baskets, and the Rajah's own wife, Hara Humamay, is having the younger women taught a song in a language no one in the room yet understands. She has begun asking, Sinag is told, about the foreign god - three persons in one, a mother who is a virgin, a son who is both dead and alive.",
        "Humabon receives her on the veranda with a small clay cup of tuba and the air of a man who has already done his arithmetic. He does not ask about the omen. He asks about the ships, about their cannons, about the distant king who cannot possibly count so far. *Unsa ang gusto nila?* he asks, and there is no fear in it. What do they want?",
        "Sinag understands she has brought the warning to the wrong man. Not because he is stupid; because he sees power, and power is the only thing in this world he has ever trusted, and he has decided that the wise thing to do is to stand close enough to the fire to touch it before it grows.",
        "Behind him, on the stairs, a thin friar in sandals waits with his hands folded - patient, correct, and glad of any interruption.",
      ],
      choices: [
        { text: "Argue the old gods are stronger than their single one", next: "night_before" },
        { text: "Ask him what the foreigners really want", next: "meet_friar" },
        { text: "Accept the invitation to meet their friar", next: "meet_friar" },
        { text: "Leave in disgust, before the arithmetic swallows you", next: "night_before" },
      ],
    },

    meet_friar: {
      title: "The Friar's Cross",
      chapter: "Three - The Friar's Cross",
      art: "covers/scenes/babaylan-meet_friar.jpg",
      artAlt:
        "A Spanish friar holding up a wooden crucifix before a babaylan in a forest clearing, two worlds facing each other",
      paragraphs: [
        "Father Valderrama sets the little wooden crucifix into the fork of a cut branch and folds his hands, and the clearing goes very quiet. It is a well-made thing, Sinag notices, and it has not been carved by a man who was bored. *La salvacion,* he says. Salvation. He speaks slowly, as he does to anyone he believes to be a soul unformed, and he is good at it, in the way a fisherman is good at reading water.",
        "She looks at the small carved figure on the wood and the omen blooms behind her eyes again: a god nailed to a tree. Always the tree. The smoke had shown her this, and now here it is in a clearing, three fingers tall, and the friar is asking her what she believes happens to the dead.",
        "She answers him plainly, in her own tongue and his, haltingly at the edges. The diwata of the sea, the anito of the balete, the dead who are not gone but only living in the other room. He listens, and nods, and then he offers the crucifix to her and says *amo,* and *sa Dios,* and she realizes they are both using the same word - and that the word means a different thing in each of their mouths.",
        "It is the closest two faiths can come to understanding each other, which is also the furthest two faiths can be. She takes the cross in her hands. It is warm in a way that has surprised her, and she is not sure whether she is holding a truth or a very well-made story.",
      ],
      choices: [
        { text: "Listen politely, and leave", next: "night_before" },
        { text: "Challenge him to a theological contest, one cup at a time", next: "fail_tuba" },
        { text: "Try to blend the teachings, to keep both alive", next: "aftermath_syncretist" },
        { text: "Declare him a fraud and walk out", next: "night_before" },
      ],
    },

    deeper_ritual: {
      sfx: "gong",
      title: "The Sea Diwata",
      chapter: "Two - The Deeper Ritual",
      art: "covers/scenes/babaylan-deeper_ritual.jpg",
      artAlt:
        "A babaylan waist-deep in dark sea water at midnight as a glowing diwata rises in front of her",
      paragraphs: [
        "At midnight Sinag wades into the water alone, past where the fishermen say the bottom drops, until the sea is at her waist and the moon is a coin she could reach if she really wanted a thing she does not want. She carries no bowl tonight. The sea does not want a bowl. She has never been this far out in her own life, and she has lived by the sea for fifty years.",
        "She speaks the older names, the ones that are not taught, the ones that have to be said with the mouth full of salt or not at all. The water around her goes from warm to cold to warm again, which is wrong, and the small waves stop moving in the particular way of a tide that is listening.",
        "Then the diwata of the Visayas Sea rises in front of her - not a woman, not a fish, not anything she could name for certain - and Sinag understands that she is being seen the way a person is seen by the ocean, and that she is terribly small, and that the ocean is being patient. She is shown a vision: a hundred years of crosses, churches, prayers in a tongue that is not hers, and underneath it all, humming, the old ways surviving in chants, in food, in the way a grandmother blesses a child's forehead with salt water.",
        "*Kini nga kanta dili mamatay,* the diwata says. This song will not die. *Panawag ka sa panahon sa gubat, ug ang dagat motubag.* Call me in the time of war, and the sea will answer. *Apan ang matag gasa sa dagat, ang dagat nagkolekta.* But every gift the sea gives, the sea collects. Sinag knows the bond is not a gift. It is a debt. *Akong dawaton,* she says. I will accept it.",
      ],
      choices: [
        {
          text: "Take the bond, and go warn Lapu-Lapu",
          next: "warn_lapu",
          item: "diwata_bond",
        },
        {
          text: "Take the bond, and go to Humabon in Cebu",
          next: "warn_humabon",
          item: "diwata_bond",
        },
        {
          text: "Take the bond, and wait on the shore",
          next: "wait_shore",
          item: "diwata_bond",
        },
        {
          text: "Take the bond, and prepare alone for what is coming",
          next: "night_before",
          item: "diwata_bond",
        },
      ],
    },

    wait_shore: {
      title: "The Shore",
      chapter: "Two - The Shore",
      paragraphs: [
        "Sinag waits on the Mactan shore for three days, and the sea, which has been her whole life, teaches her what waiting is. The island does not know it is about to enter a story. The children fish. The women pound rice. Nobody looks at the horizon the way she does.",
        "On the third morning the ships come over the lip of the world. They are closer now, and she can see the square shape of them, the color of them, the way they do not sail so much as advance. She waits to see the smaller boats, and then the men wading ashore through the shallows with a cross raised in front of them.",
        "A young Spanish sailor wades up the beach ahead of the others, boots full of water, and stops a respectful distance away. She has seen fear in enough men to know he is trying to hide it. He digs in his pouch and holds out a hard biscuit, and says something that might be an offer and might be a question, and looks at her as if she is the strangest thing he has met in nine thousand leagues.",
        "The bread is white. It is the color of the churches she has seen in her vision. She watches the sailor's hand, and the sea around her, and the future she has been promised.",
      ],
      choices: [
        { text: "Take the bread, and speak with him", next: "night_before" },
        { text: "Refuse, and walk away", next: "night_before" },
        { text: "Return to Lapu-Lapu, and tell him what has landed", next: "warn_lapu" },
        { text: "Throw the bread into the sea, as a gift to the water", next: "night_before" },
      ],
    },

    night_before: {
      sfx: "wind",
      title: "Night Visions",
      chapter: "Three - Night Visions",
      paragraphs: [
        "The night before the fighting, the island does not sleep. Fires burn along the beach, and the men are too loud and the women are too quiet, and someone is sharpening something over and over in the dark. Sinag sits apart, where the sand is cold and the waves are slow.",
        "She does not close her eyes. When she does, she sees them - the young men of Mactan, the ones who will not see the next sun, standing behind her like a line of her own grandchildren, patient, waiting. There is no fear in their faces. That is the worst part. They have already made their peace, and left her behind to carry it.",
        "Twice, she sees something move in the water just beyond the firelight - the glint of a coin, or the face of a woman, or only the moon on the tide. She cannot tell whether it is the sea diwata answering her, or only the sea being the sea, but she stands a little straighter all the same.",
        "And once, late, she feels a presence at her fire that is not a warrior: a shape she knew as a baby, sitting hunched and heavy with the weight of what he has chosen, not asking her for anything, only letting her see that he is afraid and will go forward anyway.",
      ],
      choices: [
        { text: "Sleep, and be ready in the dark", next: "battle_healer" },
        {
          text: "Call on the sea diwata one last time",
          next: "battle_healer",
          requires: "diwata_bond",
        },
        {
          text: "Let Lapu-Lapu find you at the fire",
          next: "battle_healer",
          requires: "anting_anting",
        },
        { text: "Whisper the friar's words as a curse", next: "fail_pronunciation" },
      ],
    },

    /* ===================== ACT FOUR - MACRAN ===================== */

    battle_healer: {
      sfx: "thunder",
      title: "The Battle From The Shore",
      chapter: "Four - Mactan",
      art: "covers/scenes/babaylan-battle_healer.jpg",
      artAlt:
        "A babaylan kneeling over a wounded warrior at the edge of the shallows as battle rages in the background",
      paragraphs: [
        "It begins at dawn, in the shallows, and it is worse than her vision and stranger than her hope. Sinag works at the edge of the water where the wounded are carried, binding spear wounds with clean cloth, singing the old chants over the boys whose eyes have gone far away. The chants are not magic. They are only what a grandmother does when there is nothing else to do.",
        "She sees Lapu-Lapu go in with the first line, and she watches him the way she has watched him all his life. He goes toward the man in the armor who is still walking straight in the dragging water, and for a while she cannot tell which of them will fall.",
        "The battle moves in a kind of terrible weather. The noise of it is mostly the water and the men, not the iron. And there at the shore, with a dying warrior's head in her lap and the sea coming to her knees, she understands that she is holding a choice, and that it is the last one she will get to make for herself.",
        "Behind her, the sacred balete stands where it has always stood. Ahead of her, the sea waits, with a debt still owed. And over the ridge she cannot see, the mountains keep their old silence.",
      ],
      choices: [
        { text: "Keep tending the wounded. Sing the old chants over them", next: "aftermath_witness" },
        { text: "Take up a spear and wade into the fight", next: "aftermath_last" },
        {
          text: "Call on the sea diwata",
          next: "aftermath_diwata",
          requires: "diwata_bond",
        },
        {
          text: "Call on whatever spirit answers",
          next: "fail_tikbalang",
          requires: "!diwata_bond",
        },
        { text: "Flee to the mountains before the killing reaches you", next: "aftermath_exile" },
      ],
    },

    /* ===================== SERIOUS ENDINGS ===================== */

    aftermath_witness: {
      title: "The Witness",
      chapter: "Ending",
      art: "covers/endings/babaylan-e1_witness.jpg",
      artAlt:
        "An old woman whispering to a child at dusk, a church visible far in the background",
      paragraphs: [
        "It is not that she does not grieve. She grieves the whole of it, in the years that follow, in the way of a person who has outlived her own village. But Babaylang Sinag understands, at the edge of the shallows, that the conquest is coming and that she cannot fight it by fighting. So she chooses to remember.",
        "For the rest of her life she teaches the old chants, and they come out sounding like lullabies, because that is the safest way to carry something that must not be overheard. The genealogies, the prayers, the true names of the diwata - all of it folded into songs a mother sings to a child who is almost asleep.",
        "Three hundred and thirty-three years later, in a Catholic school that has never heard of Mactan, a girl named Maria hums one of the old songs under her breath while her teacher's back is turned. She does not know what the words mean, not precisely. She only knows that when she hums them, the sea in her bones feels a little less far away.",
        "The diwata's promise was kept, in the only way a promise can be kept by a people who were told to stop being themselves. *Kini nga kanta dili mamatay.* This song will not die.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - The Witness",
        art: "covers/endings/babaylan-e1_witness.jpg",
        recap:
          "She chose to remember, and for three centuries the old names survived in lullabies.",
        hint:
          "Some people survive a war by being able to remember everything. The tending, the singing, the shore.",
      },
    },

    aftermath_last: {
      title: "The Last Babaylan",
      chapter: "Ending",
      art: "covers/endings/babaylan-e2_last.jpg",
      artAlt:
        "A babaylan's body at the foot of a burning balete tree at dawn",
      paragraphs: [
        "They come inland from the beach, the soldiers in their iron, and they reach the sacred balete where Sinag stands alone, because the wounded have been moved and the last of the boys have run and someone had to make the tree a stand. She has no weapon. She does not need one.",
        "She fights the only way she has ever fought: by continuing to sing. The old chant goes up into the branches, and it is not loud, and it does not threaten anyone, and it is the most dangerous thing on the island that morning, because it is the thing they came nine thousand leagues to end and it is still here.",
        "A soldier raises his arquebus. Everyone knows what happens next, except perhaps the soldier, who will spend the rest of his years trying to remember the pitch of the voice that went silent in the middle of a word.",
        "Her two youngest apprentices, hiding in the mangroves, carry every word of the chant up into the mountains, and they teach it, and their children's children teach it, and the song that took a woman's life outlives the powder that stopped it.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - The Last Babaylan",
        art: "covers/endings/babaylan-e2_last.jpg",
        recap:
          "She never stopped singing. Her apprentices carried the words into the mountains.",
        hint:
          "What can be carried in a voice cannot be taken by a sword. Choose the spear to see what a voice can do.",
      },
    },

    aftermath_syncretist: {
      title: "The Syncretist",
      chapter: "Ending",
      art: "covers/endings/babaylan-e3_syncretist.jpg",
      artAlt:
        "An old woman placing flowers at a Catholic altar while a small anito figure sits hidden behind a saint",
      paragraphs: [
        "Sinag survives. That is the strange, quiet victory of it, though in the years that follow she will wonder whether it was a victory or a longer kind of disappearance. She watches her neighbors be baptized in the river, and she watches the sacred trees come down for the churches, and she says nothing, because saying something is easier when it will not cost you the people you still love.",
        "She teaches her grandchildren another way. Leave rice at the door for the saints, she tells them, and the anito will find it, because the saints are only the old gods with new uniforms. Bless the sea as Mary once blessed it, and no one will ask you who else was there in the water with you. Keep the old feast days under new names, and the calendar will not know it is keeping them.",
        "They build a church on the ground where the balete stood, and the priest is kind, and the kneelers are worn smooth by the women who kneel there and whisper, in the same breath, a prayer to the saint and a greeting to the tree that used to be.",
        "The old ways do not die. Stories do not die like that, no matter who tells us they have. They dress in borrowed clothes and they live, and a grandmother watches from the door as her granddaughter crosses herself with salt water, and sees the whole sea in the gesture.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The Syncretist",
        art: "covers/endings/babaylan-e3_syncretist.jpg",
        recap:
          "The old ways did not die. They dressed in borrowed clothes and lived.",
        hint:
          "A faith can change its clothes and keep its heart. Blend the two teachings and walk away alive.",
      },
    },

    aftermath_diwata: {
      title: "The Diwata's Voice",
      chapter: "Ending",
      art: "covers/endings/babaylan-e4_diwata.jpg",
      artAlt:
        "A woman standing on stormy sea water under a crescent moon, glowing, Spanish ships dashed on reefs behind her",
      paragraphs: [
        "She walks into the sea singing, and the men who will live to tell it will argue about that for the rest of their lives, because it should not have worked, and it did. The water comes to her knees. To her waist. She is not a warrior. She is a woman calling in a debt she never meant to owe.",
        "The sky turns. It is not a storm anyone forecast - there are no clouds in the east, and the ships are riding on a calm sea - but the weather hears her, and the air goes thick, and the reef the captains did not chart rises under the hulls of the landing boats, and the shallows become deep and then shallow and then deep again, rearranging the world beneath their feet.",
        "Magellan's landing party is split now, confused, out of position, wading into water that will not hold still long enough to stand in. And from the sand, Lapu-Lapu's warriors charge the gap the sea has made, and the armored men who have come to conquer a little island discover that the island has allies.",
        "Some who survive will swear they saw a woman standing on the water, lit from below, not walking so much as being held by it. Sinag never speaks of what the sea took as payment, because a debt paid by the sea is collected by the sea, and she knows the bill is not finished. But it is not today's bill. *Ang utang sa dagat, sa dagat gibayran.* Today, Mactan stood, and the sea stood with it.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The Diwata's Voice",
        art: "covers/endings/babaylan-e4_diwata.jpg",
        recap:
          "She called the sea, and the sea answered, and the landing fell apart.",
        hint:
          "The sea keeps what it owes. Make the offering at midnight, and carry the bond into the water on the day of the battle.",
      },
    },

    aftermath_exile: {
      title: "The Exile",
      chapter: "Ending",
      art: "covers/endings/babaylan-e5_exile.jpg",
      artAlt:
        "An old woman alone on a mountain ridge at sunrise looking down at distant smoke on the coast",
      paragraphs: [
        "She flees to the mountains before the battle, and for the rest of her life she will tell herself she was not a coward, only a woman who chose to be the one who survived to remember. It is almost true. It is the kind of almost that keeps a person awake at night.",
        "From the ridge she watches Mactan burn, a long orange line along the coast, and the smoke goes up in a pillar exactly the way the smoke of her pagdiwata went up, except this one is not a sign. It is only a fire.",
        "She lives alone for decades. Three times she tries to take apprentices, and three times they leave - for the lowlands, for the churches, for the new world that does not need an old woman's gods. She is not angry at them. She is old enough to know that the world is heavier than any one person.",
        "She dies old, and the chants she memorized die with her, because that is the one thing you cannot pass on to someone who will not stay. A century later a scholar finds a single line of one written in a convent record as *an old woman's nonsense,* and files it away, and never knows that in another world, in another telling, that line kept the sea in the bones of a whole people.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - The Exile",
        art: "covers/endings/babaylan-e5_exile.jpg",
        recap:
          "She watched the island burn from the ridge. The chants she carried died with her.",
        hint:
          "There is a road that keeps you alive and out of the story. It is not the one you want, but it is open.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_pronunciation: {
      title: "The Wrong Pronunciation",
      chapter: "FAIL",
      art: "covers/endings/babaylan-f1_pronunciation.jpg",
      artAlt:
        "A confused friar sneezing as sparkles swirl around him",
      paragraphs: [
        "Sinag, having spent a little too long listening to Father Valderrama, decides that the most efficient way to end this is to curse the ships in the friar's own language. She has heard enough of it. She is a woman of great natural confidence. These are both true statements, and one of them is about to have consequences.",
        "She stands on the shore at dawn, raises her arms to the horizon, and delivers what she is certain is a devastating Latin malediction. She has, in fact, mispronounced every single word, and what she has actually done is bless the fleet, bless its voyage, bless its men, bless its cannons, and specifically ask for excellent weather all the way to Mactan.",
        "The landing goes shockingly well. The tide is kind. The sky is blue. The men are in high spirits, and even Magellan, who is not a man given to looking surprised, looks surprised, as if he had not expected the island to be this cooperative.",
        "Sinag watches the well-rested, beautifully blessed soldiers wade ashore, and says something in her own tongue that rhymes with a word for the sea, and for the first time in fifty years she cannot remember any of the proper words.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Wrong Pronunciation",
        art: "covers/endings/babaylan-f1_pronunciation.jpg",
        recap:
          "She tried to curse him in Latin. She blessed his voyage, his men, and the weather.",
        hint:
          "The friar's tongue is a trap for the uninitiated. If you insist on using it, say it very carefully.",
        retry: "night_before",
      },
    },

    fail_tuba: {
      title: "The Tuba Debate",
      chapter: "FAIL",
      art: "covers/endings/babaylan-f2_tuba.jpg",
      artAlt:
        "Two empty clay jars and a tuba cup lying on the ground",
      paragraphs: [
        "Sinag challenges Father Valderrama to a theological debate, and being a practical woman in a hot country, she suggests each speaker take a cup of tuba after each point, so that neither side, they agree, will be tempted to become too attached to its own cleverness. It is a terrible ruleset. Both of them will admit this later, poorly.",
        "By noon they have settled the nature of the soul. By mid-afternoon they have unsettled it, and then settled it again differently. By sundown neither of them remembers what they were arguing about, and both of them are very fond of each other, and the clearing smells like a good time.",
        "They hug. It is the only unambiguous decision of the entire debate. The friar is found the next morning asleep against the balete, one arm wrapped around a root, muttering in his sleep that the anito have *a strangely persuasive case.*",
        "The ships leave without converting anyone. The anito do not convert anyone either. But two perfectly good clay jars and a cup lie on the ground, and the cupped memory of the whole thing is so pleasant that on both sides, nobody is in a hurry to go to war about it.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Tuba Debate",
        art: "covers/endings/babaylan-f2_tuba.jpg",
        recap:
          "Two faiths, one cup of tuba, a great deal of hugging, no conclusions.",
        hint:
          "Theological contests are best held without refreshment. If there is a cup involved, the whole thing is already lost.",
        retry: "meet_friar",
      },
    },

    fail_tikbalang: {
      title: "The Mischievous Spirit",
      chapter: "FAIL",
      art: "covers/endings/babaylan-f3_tikbalang.jpg",
      artAlt:
        "A horse-headed tikbalang wearing a Spanish helmet upside down",
      paragraphs: [
        "During the battle, Sinag, watching matters go badly, decides to call on the sea diwata - the one she never actually met, because she never did the deeper ritual, because she had been busy - and she calls loudly and with great confidence, as one does when one is right on the edge of a battle and a little afraid.",
        "The sea does not answer. Something else does. It is enormous, horse-headed, and deeply, profoundly uninterested in the war, because the tikbalang is a forest creature and this is, in its opinion, entirely a water problem, and it has never once been consulted.",
        "It spends the entire battle stealing hats from the Spanish soldiers and hiding them in the mangroves. The soldiers, who have come nine thousand leagues to conquer an island, cannot charge in a disciplined fashion while their helmets keep vanishing, and both sides stop fighting to watch the horse-headed spirit of the jungle personally dismantle the military discipline of an armored empire.",
        "The battle ends in a draw, which is the strangest outcome in the history of the island, and Sinag is banished from her own tribe for embarrassment. She accepts this with grace, because a woman whose credibility has been eaten by a hat-stealing tikbalang has no real choice in the matter, and she walks off into the trees, which is where she should have been all along if she wanted to talk to a tikbalang.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Mischievous Spirit",
        art: "covers/endings/babaylan-f3_tikbalang.jpg",
        recap:
          "She got a tikbalang instead of a diwata. It stole the hats. The battle was a draw.",
        hint:
          "Do not call on powers you never properly introduced yourself to. The sea keeps strict books.",
        retry: "battle_healer",
      },
    },
  },
};

/* ==========================================================================
   Story five - Ang Nanay Kong Manananggal
   Standalone Philippine horror, September 1994, Quezon province. Not part
   of the Mactan saga. Four playable points of view across two nights,
   converging on a third night that the whole barrio cannot avoid.
   ========================================================================== */

const MANANANGGAL = {
  id: "manananggal",
  title: "Ang Nanay Kong Manananggal",
  tagline: "Three nights. One family. One hunger.",
  blurb:
    "It is September 1994 in a small Quezon province town. You wake up and see your mother split in two under the kamansi tree. There are three more manananggal in the barrio, and the hunt begins in three nights.",
  cover: "covers/manananggal.jpg",
  accent: "#8a1f3b",
  estimatedMinutes: 13,
  tags: ["Horror", "Filipino", "4 POV", "12 endings", "14 min read"],
  start: "the_split",

  nodes: {
    /* ===================== THE OPENING ===================== */

    the_split: {
      sfx: "heartbeat",
      title: "What the Kamansi Tree Saw",
      chapter: "One - The Split",
      art: "covers/scenes/manananggal-the_split.jpg",
      artAlt:
        "A teenage girl's view from a capiz-shell window out to a moonlit yard where a woman is mid-transformation",
      paragraphs: [
        "It is the fifth of September, 1994, and you are sixteen, and the night is wrong the way a song is wrong when somebody drops a note. The baby wakes at two in the morning, crying, and you get up for water, barefoot, not bothering with the lamp because you know this house with your eyes closed.",
        "At the kitchen window you stop. There is no moon overhead, only a bright haze of it, and in the yard under the kamansi tree your mother is standing with her back to you, rubbing dark oil into her arms. Aling Marta, who delivers half the babies in this town, who laughs loudest at the fiesta, whose hands your whole life have smelled of soap and calamansi.",
        "Then her torso separates at the waist, and it is not an accident and it is not a dream. The upper half lifts, bat wings unfurling from between her shoulder blades, long hair trailing, and the lower half stands where it was, still, in shadow. Your mother flies. Your mother is a manananggal.",
        "You do not make a sound. From the window you can see past the plaza three other winged shapes rising into the pale sky, and one of them - your Tita Clara, your mother's sister, who teaches catechism and brings you pastillas - turns, mid-air, and looks directly at your window. She is smiling.",
      ],
      choices: [
        { text: "Liza. Stay. Watch. Learn what your mother is.", next: "liza_night1" },
        { text: "Marta. Fly with her.", next: "marta_night1" },
        { text: "Clara. Follow the one who smiled.", next: "clara_night1" },
        { text: "The old man with the bolo at the edge of town.", next: "kardo_night1" },
      ],
    },

    /* ===================== POV A: LIZA ===================== */

    liza_night1: {
      sfx: "tsinelas",
      title: "Liza: The Lower Half",
      chapter: "Two - The Lower Half",
      paragraphs: [
        "You creep into the yard because staying in your room is not something your body will obey. The lower half of your mother stands under the kamansi tree with its arms folded, patient, a thing that has been left behind like a coat. You can see where it was separated, the wet glisten of it, and you do not look away because looking away is what a child does and you are done being a child tonight.",
        "You remember the lola's stories, the ones everyone half-laughs at after the lights are low. Salt at the stump. Ash. Crushed garlic. A sliver of ginger. If you salt the lower half now, does your mother die at sunrise, or does she just come home to a thing that will not fly again? And did you even see what is in those three other pairs of wings tonight?",
        "The salt shaker is in the kitchen, on the table by the tin of milk. The baby has stopped crying. Somewhere out over the plaza there is a sound like a sheet being shaken out, and then nothing.",
      ],
      choices: [
        { text: "Go to the kitchen for salt, and come back", next: "liza_albularyo", item: "has_salt" },
        { text: "Go wake your little brother instead, so he is not alone", next: "liza_albularyo" },
        { text: "Sneak out to find the albularyo, Nana Tansing", next: "liza_albularyo" },
        { text: "Sit with the lower half and wait", next: "fail_spilled_salt" },
      ],
    },

    liza_albularyo: {
      title: "Nana Tansing",
      chapter: "Three - Nana Tansing",
      art: "covers/scenes/manananggal-liza_albularyo.jpg",
      artAlt:
        "An old woman in a dark hut lit by an oil lamp handing a small woven pouch to a teenage girl, herbs hanging from the rafters",
      paragraphs: [
        "Nana Tansing lives two barangays away, in a house that leans against a mango tree, and she is already awake with the lamp lit and a cup of something steaming when you knock. The old albularyo is not surprised. She looks at your face the way you look at a wound you already knew about.",
        "*Umupo ka,* she says, and you sit. She tells you the curse runs in the women of your mother's line, handed from mother to daughter for as long as anyone remembers, that it does not fall on a woman until she has *tasted*, and that it can only ever be passed on by choice. She tells you something worse: it is Clara who has been killing. Marta has been fighting it for years, feeding on the blood of pigs and the placentas she buries after every birth she attends.",
        "She sets a small woven pouch in your hand. Inside is blessed sago - pounded, prayed over, offered to the saints and to the old ones in the same breath. *Sa ikatulong gabii,* she says. On the third night, make your mother choose. Give her this. If she eats it willingly, the curse sleeps for one more generation. If she refuses, then the salt is mercy.",
        "She grips your wrist, and her grip is old and strong. *Ayaw palahuna si Clara nga makakita nimo didto.* Do not let Clara find you coming here. You nod, and the whole town feels, suddenly, like a house with one locked door.",
      ],
      choices: [
        { text: "Take the pouch of blessed sago", next: "night_three", item: "sago_blessed" },
        {
          text: "Take the sago, and ask if Marta has ever tasted",
          next: "night_three",
          item: "sago_blessed, marta_tasted",
        },
        { text: "Refuse the sago. Salt is the only mercy", next: "night_three", item: "has_salt" },
      ],
    },

    /* ===================== POV B: MARTA ===================== */

    marta_night1: {
      sfx: "wingbeat",
      title: "Marta: The Hunger",
      chapter: "Two - The Hunger",
      art: "covers/scenes/manananggal-marta_night1.jpg",
      artAlt:
        "A winged woman's silhouette flying over a sleeping provincial town under a huge moon",
      paragraphs: [
        "You fly, and the flight is not a metaphor. It is the only time all day you are not holding a small life in your arms or a boiling pot off the fire. The wind goes past your open mouth. Your own house shrinks to a lit window, then a dot, and the pang in your chest is the same pang you feel at the smell of blood - the same hunger - and it is worse tonight, much worse, because the town is so full and so asleep.",
        "You have spent sixteen years feeding only on the blood of pigs and the afterbirth you bury, and you have told yourself that this is a virtue, that you are not like Clara. But the lie is wearing thin. Clara is already at the Reyes house; you can feel her there, the way you feel a hand when it is lifted. In that house a woman lies nine months gone.",
        "The hunger is a thing under your ribs with its own heartbeat. It is suggesting, gently, warmly, that one time would not make you a monster. It is suggesting that one time is what your mother before you did, and her mother before her, and that this is simply what the blood asks.",
        "You can feel yourself begin to turn. You have a few seconds before the hunger makes the choice for you.",
      ],
      choices: [
        { text: "Fly to the Reyes house and stop Clara", next: "marta_resists" },
        { text: "Fly to the forest and hunt a feral pig instead", next: "marta_resists" },
        { text: "Fly to the church and land on the bell tower, fighting it through prayer", next: "marta_resists" },
        { text: "Give in just once", next: "marta_resists", item: "marta_tasted" },
      ],
    },

    marta_resists: {
      title: "Marta: The Choice at Dawn",
      chapter: "Three - The Choice at Dawn",
      paragraphs: [
        "You come home before sunrise, or you manage to come home before sunrise - the details of whether you won the fight with yourself do not matter to the dawn, which is impartial. You land in the yard and you are still your mother, still the woman who can see her own daughter's bare footprints in the dust by the kamansi tree.",
        "You see the salt shaker lying on its side where it was dropped. You see the shape your daughter left, half-circles of small heels turning toward the house. *Alam niya,* you think. She knows. She has known, and she came out here, and she did not do the thing that would have ended you, which means she is trying to find another way, which means you have until the third night to give her one.",
        "Your daughter is asleep now, or pretending, with the baby warm against her. You are a mother who is also a monster, and both of those are true, and neither is the whole truth.",
        "You have until the third night to decide what you are going to be.",
      ],
      choices: [
        { text: "Run with Liza and the baby, now, before it is too late", next: "night_three", item: "marta_knows_liza_knows" },
        { text: "Turn yourself over to the old hunter Kardo", next: "night_three", item: "marta_knows_liza_knows" },
        { text: "Kill Clara yourself, and end the bloodline", next: "night_three", item: "marta_knows_liza_knows" },
      ],
    },

    /* ===================== POV C: CLARA ===================== */

    clara_night1: {
      title: "Clara: The Smile",
      chapter: "Two - The Smile",
      art: "covers/scenes/manananggal-clara_night1.jpg",
      artAlt:
        "A beautiful middle-aged Filipina woman smiling in a doorway in candlelight, but her shadow on the wall has wings",
      paragraphs: [
        "You are the one the children love. You are the one who brings the pastillas, who knows whose birthday it is, who can calm a screaming infant in the middle of Mass when even the mother cannot. You are Tita Clara, and when you smile at your niece Liza through the capiz window, you can tell she is trying to decide whether she saw what she saw.",
        "You are not a cackling villain. That was your grandmother, who handed this to you when you were sixteen, the same age Liza is now, while your little sister Marta stood in the doorway and was spared because she was the baby of the family. *Ikaw,* your grandmother said. You. Not her. You are strong enough. You are the one who will hold the line.",
        "You have held it for thirty years. You are good at it. You are beloved in this town for the same reason you are feared in it, and the two have never once felt like a contradiction to you. You are not sorry, and you have never had to be.",
        "Tonight there is a woman in the Reyes house nine months gone, and there is Marta, your sister, who has been pretending for sixteen years that she is not what she is. The moon is up. The town is asleep. You decide where you will spend the night.",
      ],
      choices: [
        { text: "Go to the Reyes house and feed", next: "clara_feeds" },
        { text: "Detour to taunt Liza through the window", next: "clara_taunt", item: "clara_saw_liza" },
        { text: "Fly to the mountains to meet the oldest aswang, Ama", next: "clara_ama" },
        { text: "Watch Marta struggle from a distance, conflicted", next: "clara_doubt" },
      ],
    },

    clara_feeds: {
      title: "Clara: The Reyes House",
      chapter: "Three - The Reyes House",
      paragraphs: [
        "The Reyes house is dark except for one window where a lamp has been left burning, because a pregnant woman in this town is never allowed to sleep in the dark - it is bad luck, they say, and they are more right than they know. You hang there in the air, and you are aware, with a small part of yourself that has not stopped being human, of how quiet the world is down there.",
        "You have done this before. You will tell yourself you have done this before, which is what you always tell yourself. But the part that is aware is also aware that the woman inside is someone's whole world, and that what you do tonight does not take a monster to do, only a hunger.",
        "It is very easy. It is always very easy, and that is the thing nobody tells you about being this - not that it is terrible, but that it is routine. The part of you that watches does not stop watching. It never does. That is the price of never being sorry.",
      ],
      choices: [
        { text: "Look away, and fly home", next: "clara_decision" },
        { text: "Stay, and make sure your work is finished", next: "clara_decision" },
      ],
    },

    clara_taunt: {
      sfx: "creak",
      title: "Clara: Through the Window",
      chapter: "Three - Through the Window",
      paragraphs: [
        "You decide the Reyes house can wait. Children are more fun to frighten than women, and your niece is so very sure she has grown up tonight. You drop onto the branch of the kamansi tree, close enough that she can see your face in the thin light, and you smile the way you smile at a child who has sneaked a piece of kakanin.",
        "You do not threaten her. You are not that kind. You just let her look at you, at the wings folded neat on your back, at the way the lower half of your sister stands in the yard behind her like a coat on a hook, and you say, in the gentlest voice: *May nakita ka ba, Liza?* Did you see something, Liza?",
        "You are going to enjoy this night. You are going to enjoy it so much that you almost miss the look on her face - which is not fear. It is not fear at all, and that unsettles you more than any scream would have.",
      ],
      choices: [
        { text: "Enjoy it, then go hunt", next: "clara_decision" },
        { text: "Something in her face stops you", next: "clara_decision" },
      ],
    },

    clara_ama: {
      title: "Clara: The Oldest Aswang",
      chapter: "Three - The Oldest Aswang",
      paragraphs: [
        "You go to the mountains because the Reyes house can wait and because, tonight, you are tired of the weight of being the one who holds the line. The oldest aswang sits on a rock above the fog line and does not look human any more than a landslide is human. They call him Ama, and he has been what he is longer than there has been a town below.",
        "*Ikaw pa rin,* he says, without turning. You are still the one. He remembers your grandmother, and her grandmother, and the ones before names. You ask him whether the curse ever ends, and he laughs the way a boulder laughs - everything shakes, and nothing is warm.",
        "*Mamamatay ka na bang nagsasawa?* he asks. You are going to die having grown tired? He tells you the curse does not end. It is only passed. Which makes you, in the arithmetic of it, a caretaker rather than a monster. He asks which you would rather be remembered as, and you do not answer, because you genuinely do not know.",
      ],
      choices: [
        { text: "Ask how the line began", next: "clara_decision" },
        { text: "Reject him, and return to the hunt", next: "clara_decision" },
      ],
    },

    clara_doubt: {
      title: "Clara: The Doubt",
      chapter: "Three - The Doubt",
      paragraphs: [
        "Instead of feeding, instead of taunting, you hang above the town and you watch your sister. Marta is not hunting. Marta is sitting on the roof of her own house with her head in her hands, and you can read her the way you read everyone, and you realize with something like a flinch that she is not fighting the hunger. She is sick of it.",
        "You have spent thirty years being the strong one, the one who held the line so that a soft person like Marta could pretend to be normal. You were never asked if you wanted the job. You were handed it, the way an heirloom is handed over, and you have worn it so long you no longer know if it is a coat or a skin.",
        "For the first time in thirty years you are not certain that what you are is the same as what you were handed. The hunger is still there, patient. But behind it there is a smaller, quieter thing that sounds suspiciously like a wish.",
        "You let the night go by without feeding. It is the first time in a generation that you have done that, and it makes you angry, and it makes you something else, and you do not yet know which is going to win.",
      ],
      choices: [
        { text: "Shake it off. The hunger is stronger", next: "clara_decision" },
        { text: "Let it grow. You might be tired of this", next: "clara_decision", item: "clara_doubt_seen" },
      ],
    },

    clara_decision: {
      title: "Clara: The Decision",
      chapter: "Four - The Decision",
      paragraphs: [
        "Near the end of the second night you learn where your niece went. Liza has been to see Nana Tansing, the albularyo, and she has come home carrying something - a small pouch, you can smell the sago and the prayer on it from a hundred paces. *Ah,* you think. The old woman has been busy.",
        "This changes everything. If Liza has the sago, then Marta might actually be given a choice on the third night, and a choice is the one thing the curse has never survived. And if Marta chooses it, then the line ends, and you - the one who held it - are left holding nothing.",
        "You hover above your own niece's window, and you consider. You can end it now: a girl who knows too much, at the window, with nobody looking. It would be the simplest thing you have done all week. Or you can do the thing nobody has ever done for you and offer her the truth instead of the knife.",
        "The town is asleep. The moon is high. You have one night to decide what kind of monster you are.",
      ],
      choices: [
        { text: "Kill Liza before the hunt", next: "night_three", item: "clara_knows_albularyo" },
        { text: "Try to convince Liza to join you", next: "night_three", item: "clara_knows_albularyo" },
      ],
    },

    /* ===================== POV D: KARDO ===================== */

    kardo_night1: {
      title: "Kardo: Thirty Years of Salt",
      chapter: "Two - Thirty Years of Salt",
      art: "covers/scenes/manananggal-kardo_night1.jpg",
      artAlt:
        "An old fisherman sharpening a bolo on a stone at night, a framed photograph of a young pregnant woman beside him",
      paragraphs: [
        "You are seventy-one, and you have been old since 1964. That was the year your wife Pilar was eight months gone and something came through the window of your nipa hut in the hour before dawn. You were out on the water with the nets. You came home to an empty house and an empty crib and thirty years of a question you have never stopped asking.",
        "You have spent those thirty years tracking it. You have watched families, learned the signs, blessed a bolo at every fiesta, marked the ones who never seem to be at Mass but are always at the fiesta. You know it is Marta. You know it is Clara. And you know it was their mother before them - the woman you tracked in 1964, the woman you thought you had stopped.",
        "You did not know she had daughters. That is the thing that has been gnawing at you for years. You killed the mother and the line kept going, which means the line is not a person. The line is a promise, and it does not care whose blood it is written in.",
        "You sharpen the bolo on the wet stone, and beside it on a shelf sits a faded photograph of Pilar, young and round with the baby, laughing at the camera. You are done waiting for a sign. Tonight there is a woman nine months gone in the Reyes house, and a third night coming.",
      ],
      choices: [
        { text: "Follow Clara to the Reyes house and interrupt her", next: "kardo_interrupt" },
        { text: "Go to the church to ask Father Sevilla for help", next: "fail_vhs" },
        { text: "Sit in his boat and wait. He has a plan", next: "kardo_plan" },
        { text: "Visit Marta's house unseen", next: "fail_vengeance" },
      ],
    },

    kardo_interrupt: {
      sfx: "wingbeat",
      title: "Kardo: The Interruption",
      chapter: "Three - The Interruption",
      paragraphs: [
        "You get to the Reyes house in time, which is more than you have managed in thirty years. You do not catch Clara - she is too fast and you are seventy-one - but you make enough noise at the window that the woman inside wakes and screams, and the whole house lights up, and Clara has to abandon her work and go.",
        "The woman inside is alive because of something you did. It is the first time in thirty years you have saved one, and it does not feel the way you thought it would feel. It feels like a debt down-payment.",
        "You stand in the yard of the Reyes house with your bolo drawn and watch Clara flee, and in the moment before she vanishes you see something you did not expect. Her wings catch the moonlight, but her face, for a heartbeat, looks like a face, and not like a thing wearing one.",
        "Somewhere in the dark, a girl is walking home from the albularyo's house. On the way back to your boat you will cross her path.",
      ],
      choices: [
        { text: "Watch Clara, and notice the flicker of hesitation", next: "kardo_next", item: "clara_doubt_seen" },
        { text: "Trust nothing. Clara is a monster", next: "kardo_next" },
      ],
    },

    kardo_plan: {
      title: "Kardo: The Plan",
      chapter: "Three - The Plan",
      paragraphs: [
        "You do not chase Clara tonight. A hunter who chases is a hunter who is being led. You go to your boat, the one you have kept at the edge of the mangroves for thirty years, and you sit and wait with the bolo across your knees and a pouch of salt at your belt.",
        "You know Marta will not hunt. She never has. You have watched her deliver babies for two decades and you have never once been able to hate her, which is the closest you have come to doubting the whole thing. Clara is the one. Clara was her mother's daughter.",
        "It is a plan the way a trap is a plan: you do nothing, and the third night arrives on its own, because the third night always arrives. Before long, a girl is walking past the boat on the path from the albularyo's house.",
      ],
      choices: [
        { text: "Every hunter watches. Let the night come", next: "kardo_next" },
        { text: "Prepare the salt and the bolo", next: "kardo_next" },
      ],
    },

    kardo_next: {
      title: "Kardo: The Bronze Pendant",
      chapter: "Four - The Bronze Pendant",
      paragraphs: [
        "On the path home, you cross paths with a girl carrying a small woven pouch, and you know what is in it before she answers you. You have seen the albularyo's work before. You look at the sago in her hand, and you understand, in a single clear moment, what she is planning to do with it.",
        "You tell her who you are. You tell her what you lost in 1964. You tell her the thing you have never told anyone: that you did not know the woman you killed that night had daughters, and that you have carried that like a stone ever since. *Kapag dumating ang ikatlong gabi,* you say. When the third night comes, do not look away. Whatever your mother chooses, you see it.",
        "You work a bronze pendant off the cord around your neck. It is a small, dull thing, old enough that the blessing on it has been said over it at every fiesta for thirty years. You press it into her hand.",
        "She is young. You are old. Between you there is a thing neither of you wants to be alone with, and for a moment you are not the hunter and she is not the daughter of the monster. You are two people deciding what the morning is going to be.",
      ],
      choices: [
        { text: "Take the pendant. Do not look away", next: "night_three", item: "kardo_pendant" },
        { text: "Hold his bolo instead. Two hunters are better", next: "night_three", item: "kardo_pendant" },
      ],
    },

    /* ===================== CONVERGENCE ===================== */

    night_three: {
      title: "The Third Night",
      chapter: "Five - The Third Night",
      art: "covers/scenes/manananggal-night_three.jpg",
      artAlt:
        "A town plaza at night with torches, a kneeling woman, a girl holding something small and bright, men with bolos",
      paragraphs: [
        "The town has caught on, or enough of it has. Torches move through the streets. The parish priest - God bless him and God help you both - has organized a prayer brigade, which is a lovely and thoroughly useless thing to do against something that can fly. Kardo stands at the edge of the plaza with three other men, a bolo and a pouch of salt in either hand, and he has not taken his eyes off the sky.",
        "You have seen more than any one person should have seen in three nights, and you are no longer sure which of the faces around you is the truth and which is the lie. In the house behind you, Marta sits with the baby, and the baby is the only thing in this town that is fully asleep. Clara is somewhere in the dark, and you keep feeling her attention on the back of your neck.",
        "Everything you have carried for three nights is gathered in one place: the salt, the sago, the pendant, the knowing. The choice is not about what they are. It is about what you do with them, and the night is not going to wait for the town to finish praying.",
        "You have one night to decide who you are going to be.",
      ],
      choices: [
        { text: "Confront Marta with the salt", next: "ending_salt", requires: "has_salt" },
        { text: "Offer her the blessed sago", next: "ending_daughter", requires: "sago_blessed, !marta_tasted" },
        { text: "Offer her the blessed sago", next: "ending_inheritance", requires: "sago_blessed, marta_tasted" },
        { text: "Help Marta flee with the baby", next: "ending_run", requires: "marta_knows_liza_knows" },
        { text: "Expose Clara publicly at the prayer brigade", next: "ending_revelation", requires: "clara_knows_albularyo | clara_saw_liza" },
        { text: "Kardo confronts Clara on the beach", next: "ending_hunter", requires: "kardo_pendant, clara_doubt_seen" },
        { text: "Kardo confronts Clara on the beach", next: "ending_sisters", requires: "kardo_pendant, !clara_doubt_seen" },
        { text: "Stay silent and hide", next: "ending_sisters", requires: "marta_tasted" },
        { text: "Join your aunt in the dark", next: "ending_sisters", requires: "clara_knows_albularyo" },
        { text: "Try to take a photo with the Kodak", next: "fail_kodak" },
        { text: "Try to find another albularyo at 3 AM", next: "fail_wrong_lola" },
      ],
    },

    /* ===================== SERIOUS ENDINGS ===================== */

    ending_salt: {
      title: "The Salt",
      chapter: "Ending",
      art: "covers/endings/manananggal-e1_salt.jpg",
      artAlt:
        "A teenage girl's hand sprinkling salt onto dark earth at dawn, a woman's empty daster folded on the ground nearby",
      paragraphs: [
        "You do it with the salt shaker from your own kitchen, because some things should be done with the tools of the house. You sprinkle it onto the lower half of your mother under the kamansi tree, and the salt takes hold, and the thing that stood there in the shadow goes very still.",
        "Marta is flying home - you can see her come over the plaza, having spent the last night doing the only thing she has ever done: saving one last family, feeding on nothing. She sees you in the yard. She sees the salt in your hand. And she understands, and she nods, and the nod is not anger. It is gratitude.",
        "At sunrise her upper half falls into the plaza, dissolving in the grey light, and the town finds only a woman's dress and a midwife's bag where a monster should have been. Kardo removes his hat. The prayer brigade is very quiet.",
        "You keep the salt shaker for the rest of your life. You will spend a long time knowing that you gave your mother the only mercy she could have been given, and you will never be sure it was not also the cruelest.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The Salt",
        art: "covers/endings/manananggal-e1_salt.jpg",
        recap: "You salted your mother's lower half and gave her the only mercy she could have had.",
        hint: "The kitchen shaker was always the answer, if you could bear to use it. You can.",
      },
    },

    ending_daughter: {
      title: "The Daughter's Curse",
      chapter: "Ending",
      art: "covers/endings/manananggal-e2_daughter.jpg",
      artAlt:
        "A mother holding her sleeping teenage daughter in her lap under a tree at night, one small wing beginning to show on the girl",
      paragraphs: [
        "You offer her the blessed sago, and Marta looks at it for a long time, and then she eats it. Willingly. You watch the prayer in it take hold, and for one bright moment you think the curse has gone to sleep, that Nana Tansing was right, that you have done the impossible thing and ended it.",
        "But Nana Tansing was only partly right. The line in the old woman's warning was the one you did not understand until it was too late: *the curse can only pass to one who has not chosen it.* Marta chose it - she took the sago, she chose to be free of it - and so it did not die. It moved. And the only one in this house who had not chosen anything was you.",
        "That night you feel wings beginning under your shoulder blades. Marta is free, alive, watching, and she understands what she has done, and there is no undoing it. She holds you in her lap under the kamansi tree while you sleep, and by morning you know, the way you know a heartbeat, that what she was, you are now.",
        "The curse is not broken. It was handed over, gentler than it had ever been handed before, which is its own kind of mercy, and its own kind of cruelty, and you will spend the rest of your life deciding which it was.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - The Daughter's Curse",
        art: "covers/endings/manananggal-e2_daughter.jpg",
        recap: "Marta ate the sago willingly. The curse moved to the one who had not chosen it - you.",
        hint: "The sago quiets a curse only if no one else is unwritten in the line. Ask the hard question first.",
      },
    },

    ending_sisters: {
      title: "The Sisters",
      chapter: "Ending",
      art: "covers/endings/manananggal-e3_sisters.jpg",
      artAlt:
        "Two winged women silhouettes flying together across a huge moon over a coastal town",
      paragraphs: [
        "Marta cannot resist anymore. That is the truth of it, and it is not a failure of love but the exact shape of the thing she has been fighting for sixteen years. On the third night she gives in, and Clara has been waiting for exactly that, and the two of them fly together above the plaza, sisters at last, the way they were always going to be.",
        "The barrio loses two children that night, and by morning not a single person can say what happened, though everyone knows. You watch from the window, holding the baby, and the baby is the only thing in town that did not grow up tonight.",
        "You know your mother is gone. You know the two women flying above the plaza are smiling, and you know it is not a smile for you. You hold the baby a little tighter.",
        "Kardo sharpens his bolo on the stone by the boat, slowly, the way a man sharpens something he knows he will need. There will be a fourth night, and a fifth. There is always another night.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - The Sisters",
        art: "covers/endings/manananggal-e3_sisters.jpg",
        recap: "Marta gave in. She and Clara fly together now, and the barrio will lose more before it ends.",
        hint: "If the hunger wins once, the line wins. The third night is where the line is decided.",
      },
    },

    ending_hunter: {
      title: "The Hunter's Mercy",
      chapter: "Ending",
      art: "covers/endings/manananggal-e4_hunter.jpg",
      artAlt:
        "An old man wading into the sea at dawn, holding his bolo down at his side",
      paragraphs: [
        "Kardo confronts Clara on the beach, and she does not run. That is the first thing that tells him this is not going to be like the others. She stands there in the first grey light, wings folded, and looks at him with something he has not seen on a monster's face in thirty years. Tiredness.",
        "*Pinatay mo rin ang nanay ko,* she says. You killed my mother too. Thirty years ago. Kardo freezes, because it is true, and because he never knew the woman he killed that night had daughters. *Pagod na ako,* Clara says. I am tired. Make it quick.",
        "He does. It was mercy, and it will weigh on him every day until he dies, which is the only kind of mercy that is actually worth anything. He leaves Marta alive because a girl shows him the blessed sago and asks, and he cannot say no to a child who has already buried half her family.",
        "He walks into the sea afterward and does not come back. The town calls him a hero. Liza, who knows better, says nothing. She knows what it cost to be kind to a monster.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The Hunter's Mercy",
        art: "covers/endings/manananggal-e4_hunter.jpg",
        recap: "Kardo gave Clara the quick end she asked for, and it cost him more than a kill.",
        hint: "On the Kardo road, if you see a flicker of the woman under the wings, offer her the quick mercy.",
      },
    },

    ending_revelation: {
      title: "The Revelation",
      chapter: "Ending",
      art: "covers/endings/manananggal-e5_revelation.jpg",
      artAlt:
        "A young woman standing in front of a crowd holding up a midwife's bag, sunlight breaking over the town",
      paragraphs: [
        "You walk into the prayer brigade carrying your mother's midwife bag, the old lola's camera left behind in the house where it belongs, and you tell the town everything. You name Clara as the killer. You name Marta as cursed but innocent, the woman who delivered half of them, who ate pig's blood and buried placentas so she would never have to hurt them.",
        "You bring Kardo as the witness, the old hunter who has carried the truth for thirty years. You produce the blessed sago. You hold it up in the torchlight and you let them see exactly how small and ordinary the whole impossible thing is.",
        "The town is shaken, but they have known Marta their whole lives. They have trusted her with their wives, their daughters, their own bodies on the worst nights of their lives. They believe you. Clara is caught trying to flee at dawn, and she is dealt with the old way, and there is not a person in the square who will say what was done, and there is not a person who will deny it either.",
        "Marta is exiled but allowed to live. A year later you receive a postcard from Mindanao with no signature, just a small drawing of a kamansi leaf. The curse may or may not be truly broken. You keep it anyway, and you let yourself hope.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The Revelation",
        art: "covers/endings/manananggal-e5_revelation.jpg",
        recap: "You named Clara and cleared Marta, and the whole town chose to believe you.",
        hint: "The town will forgive a woman they owe their children. Tell them the truth, with a witness, at the brigade.",
      },
    },

    ending_run: {
      title: "The Run",
      chapter: "Ending",
      art: "covers/endings/manananggal-e6_run.jpg",
      artAlt:
        "A mother, a teenage daughter, and a baby on the deck of a pump boat at golden hour, islands in the distance",
      paragraphs: [
        "You go before the third night is done. Marta, you, and the baby, with a bag of clothes and the blessed sago and a change of shoes, down the spur road before the town is awake, onto a bus to Mindanao, then a pump boat to an island where no one has ever heard of your family.",
        "Marta still has the hunger. You can hear her leave the house some nights, and you lie in the dark and wait for her to come back, and she always does, smelling of goat and salt water and the sea. There are no pregnant women on the island for her to want. There are only goats and the occasional wild pig.",
        "You grow old there. You never marry, and you never have children, and you decide, in the end, that that is a kindness - that you will be the one who lets the line die out in you rather than hand it on. It is the only way you can think of to win.",
        "The baby grows up and never knows what his mother is, and what his sister chose not to become, and he is happy, in the uncomplicated way of people who have never had to learn fear.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - The Run",
        art: "covers/endings/manananggal-e6_run.jpg",
        recap: "You ran before the third night, and built a life so the line could die in you.",
        hint: "You do not have to be there for the third night. The bus leaves before dawn.",
      },
    },

    ending_inheritance: {
      title: "The Inheritance",
      chapter: "Ending",
      art: "covers/endings/manananggal-e7_inheritance.jpg",
      artAlt:
        "A young girl's hands being anointed with dark oil by an older woman's shaking hands, candlelight, both crying",
      paragraphs: [
        "The sago does not work the way Nana Tansing said. It never had a chance to, because the curse has not been sleeping in the line waiting to be handed over. It has been in you for months - since your sixteenth birthday, three weeks before the story began.",
        "The wings you have been feeling under your skin are not metaphor. Marta was too ashamed to tell you, and Clara was going to use it, and your mother has been carrying the truth of it the way she carries everything, alone, with her hands over her mouth.",
        "You look at her, and you understand that this is not a curse that can be ended tonight. It is a birthright, and it is yours now, whether you want it or not. *Turo mo sa akin,* you say. Teach me.",
        "The final image is the two of you in the yard under the kamansi tree, Marta anointing your arms with oil, both of you crying, the baby crying inside, the town torches coming closer across the plaza. You are fourteen years older than you were three nights ago, and you are going to be a mother who is also a thing that flies, and you are going to be better at it than the line that made you, because you are going to choose it.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - The Inheritance",
        art: "covers/endings/manananggal-e7_inheritance.jpg",
        recap: "The curse was already in you. You chose to learn it, and to make the line your own.",
        hint: "Ask the old woman whether your mother has ever tasted. Some inheritances arrive before you receive them.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_spilled_salt: {
      title: "Spilled Salt",
      chapter: "FAIL",
      paragraphs: [
        "You sit beside your mother's lower half, the salt shaker in your hand, trying to work up the nerve. It is the hardest quiet you have ever sat inside. And then your little brother Kiko, seven years old, sleepwalks out of the house for a glass of water, sees you in the yard, and screams.",
        "You jump. The salt shaker leaps from your hand. It empties straight into a puddle from the kitchen sink that has been there since the tap dripped in the afternoon, all of it, every grain, disappearing into water.",
        "By the time you scrape it up with a spoon and your fingers it is wet and useless, a grey paste that will not salt anything but a soup you are not cooking. Marta's upper half returns early, sees the mess, and gives you a look that could curdle milk.",
        "The morning conversation - the one where your mother pretends nothing happened and you pretend nothing happened - is very awkward. Neither of you mentions the salt. Both of you know it was the closest either of you came to a decision.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Spilled Salt",
        art: "covers/endings/manananggal-f1_spilled_salt.jpg",
        recap: "Kiko screamed, you jumped, and the salt went into a puddle.",
        hint: "Do not sit and wait with the salt. Move. Get it where it belongs before the house wakes.",
        retry: "liza_night1",
      },
    },

    fail_vhs: {
      title: "The VHS of Father Sevilla",
      chapter: "FAIL",
      paragraphs: [
        "You run to the church and bang on the convent door until Father Sevilla wakes up. He is seventy-two, and he listens to you, and he does not laugh, which is more than you expected. He nods gravely and says he has heard of such things and there is a perfectly good way to deal with them.",
        "He goes to a cupboard and hands you a VHS copy of *The Exorcist* and a pamphlet titled *Is That Demon REALLY In Your House?* He tells you, sincerely, to watch the tape and that you will find the scene just past the half-hour most instructive. You hold the cassette in your hand and realize you have never been more alone in your life.",
        "By the time you walk him through what you actually saw - the splitting, the wings, Tita Clara - the sky has started to lighten, and the third night is essentially gone, and you have learned precisely nothing. He pats your shoulder and tells you the tape will explain everything.",
        "Clara walks you home through the grey morning. She is very polite about it, which is the worst part. She asks after your mother, and she is smiling, and you hold the pamphlet a little tighter.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The VHS of Father Sevilla",
        art: "covers/endings/manananggal-f2_vhs.jpg",
        recap: "The priest gave you a VHS and a pamphlet instead of answers, and the night slipped away.",
        hint: "The parish will not help. Asking the church for aid on a manananggal night wastes the only night you have.",
        retry: "kardo_night1",
      },
    },

    fail_kodak: {
      title: "Kodak Flash",
      chapter: "FAIL",
      paragraphs: [
        "You grab your lola's old Kodak camera from the cabinet - the 1982 one, brown and heavy and full of film you have been saving for the fiesta. You think: *I'll take a photo, I'll show them, nobody can deny a photograph.*",
        "You step into the yard, raise the camera, and aim it at the sky where your mother is coming in. There is exactly one problem with your plan, and it is that the flash lives on the front of the camera and the night is dark and the flash is bright.",
        "The flash fires - directly into the face of your returning mother mid-flight. Marta veers, shrieking, loses her balance, and crashes through the barangay hall roof, taking the barangay captain's favorite rooster with her in a chaos of feathers and broken roofing.",
        "The next day's headline in the town hand-written bulletin: *MULTONG KIDLAT SA BUBUNGAN!* Lightning victim on the roof! You are grounded for a month. The photographs in the roll come back with nothing but the inside of the barangay hall's roof and one blurry red thing you decide is a flower.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Kodak Flash",
        art: "covers/endings/manananggal-f3_kodak.jpg",
        recap: "The flash went off in your mother's face. The rooster did not make it.",
        hint: "A photograph needs the thing to sit still and the room to be dark. Neither is true on the third night.",
        retry: "night_three",
      },
    },

    fail_wrong_lola: {
      title: "The Wrong Lola",
      chapter: "FAIL",
      paragraphs: [
        "At three in the morning, with the prayer brigade singing less and less helpfully in the plaza, you decide you need somebody who actually knows something. You run for help and bang on the first old lady's house you can think of.",
        "Aling Puring answers, and she is not an albularyo. She is an eighty-two-year-old retired teacher with excellent aim and a walis tingting, and she has lived alone for thirty years and is not afraid to defend her house from what she assumes is a drunk teenager at three in the morning.",
        "You are beaten back down the steps and accused of being a thief. By the time the tanods come, awakened by the noise, you are being marched home with a broom-shaped bruise forming on your shoulder and a lecture about disturbing the elderly.",
        "The sky lightens as you are escorted past the plaza. The third night is not over and it is not over, but the crew of the old woman, the tanods, the prayer brigade - the whole town is awake and looking at you, and the moment, like the night, is bleeding away.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Wrong Lola",
        art: "covers/endings/manananggal-f4_wrong_lola.jpg",
        recap: "You knocked on the wrong old lady's door. Her broom was faster than you.",
        hint: "Help will not come at 3 AM, and it will not come from a stranger's house. The albularyo is the only one.",
        retry: "night_three",
      },
    },

    fail_vengeance: {
      title: "Vengeance, Interrupted",
      chapter: "FAIL",
      paragraphs: [
        "You go over the fence into Marta's yard with your bolo raised and your heart pounding and thirty years of hurt sitting in your chest. It is the night you have been moving toward for three decades. You take one step and your foot lands directly on a small plastic toy car.",
        "It skids. You go down hard. The bolo clatters across the dirt and slides under the house where nobody is ever getting it back without crawling.",
        "The family askal, Blackie, who has hated you since 1987 - you do not know why, you have never done anything to Blackie - comes tearing around the corner and chases you for twenty minutes through three backyards, biting at your heels, while every dog in the neighborhood joins in.",
        "By the time you get back to the boat, the moment is gone. So are your dignity, your bolo, and your trousers, which the thornbush claimed on the way through the third yard. The third night is still coming. You are not ready, and you are out of salt, and you have made this night about everything except the thing it was about.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Vengeance, Interrupted",
        art: "covers/endings/manananggal-f5_vengeance.jpg",
        recap: "You stepped on a toy car, lost the bolo, and got chased by Blackie for twenty minutes.",
        hint: "A hunter does not go to the monster's own yard on a wet impulse. Watch the house, not the rage.",
        retry: "kardo_night1",
      },
    },
  },
};

/* ==========================================================================
   Story six - Ang Babaeng Nakaputi
   Standalone Philippine horror, October 1995, a provincial road in Quezon.
   Three points of view - a jeepney driver in the present, a young teacher in
   a 1972 flashback, and a dying former mayor - one shared night. Not part of
   the Mactan saga. Carries a web of shared-universe easter eggs.
   ========================================================================== */

const WHITELADY = {
  id: "whitelady",
  title: "Ang Babaeng Nakaputi",
  tagline: "She has been trying to get home for twenty-three years.",
  blurb:
    "It is 11 PM, October 1995, on a provincial road in Quezon. A jeepney driver picks up a quiet woman in white and a passenger who gives directions from memory. Some rides do not end where they begin.",
  cover: "covers/whitelady.jpg",
  accent: "#b8c4d6",
  estimatedMinutes: 10,
  tags: ["Horror", "Filipino", "3 POV", "10 endings", "11 min read"],
  start: "last_trip",

  nodes: {
    /* ===================== OPENING ===================== */

    last_trip: {
      mood: "drive",
      title: "Ang Huling Biyahe",
      chapter: "One - The Last Trip",
      art: "covers/scenes/whitelady-last_trip.jpg",
      artAlt:
        "The rain-streaked interior of a jeepney at night, wipers moving, empty seats except a shadowy figure in white at the back",
      sfx: "ghost",
      paragraphs: [
        "It is eleven at night, October 1995, and Bebong is on the last trip of the jeepney route from the coastal barangay back to town. The jeepney is named SINAG, hand-painted on the front in bright yellow letters that his father put there and that no one has ever had the heart to repaint. It is raining, the kind of steady rain that does not argue with you, and the fare box has enough coins to cover half a tank.",
        "He has a six-month-old daughter asleep at home and an unpaid hospital bill folded in his wallet, and he has already decided that the trike fare is going home to the baby. At the halfway point, under the giant balete tree that arches over Balete Drive, a woman in white flags him down.",
        "She is quiet. She is dripping wet, as if she has been standing in the rain for a long time, though there is nowhere to stand in the dark that she came from. She does not look at him when she climbs into the back. She sits down on the middle bench, folds her hands, and says only, in a low voice with a faint smile: *Sa plasa. Pakiusap.* To the plaza, please.",
        "The rain keeps falling. The wipers beat. Somewhere behind him, in the mirror, he cannot quite see her face.",
      ],
      choices: [
        { text: "Drive her to the plaza. It is on the way", next: "bebong_drive" },
        { text: "Ask her who she is meeting", next: "bebong_ask" },
        { text: "Refuse - your wife warned you about that tree", next: "bebong_refuse" },
        { text: "Try to charge her fare", next: "fail_baryang" },
      ],
    },

    /* ===================== BEBONG ROUTE (present, 1995) ===================== */

    bebong_drive: {
      sfx: "jeepney",
      mood: "drive",
      title: "Bebong: The Ride",
      chapter: "Two - The Ride",
      paragraphs: [
        "He pulls away from the balete tree, and the rain does not let up. The woman in the back is completely still. He looks up at the mirror, and she is watching the window, not him, and the road unspools in the headlights.",
        "Then she speaks, and he almost stamps the brake. *Anong taon na?* she asks. What year is it? He tells her it is 1995, and she nods as if she already knew, as if she were asking to hear him say it. Then: *Mayor ba si Arcangel?* Is Arcangel still the mayor? He laughs, a little nervous. No, he says, Arcangel is old now, dying in that big house by the church. Nobody has voted for him in years.",
        "She nods again. *Doon pa rin.* Still there. He cannot tell if it is a statement or a question. The jeepney rounds the curve where the mangroves lean over the road, and the engine coughs once, twice, and dies.",
        "The jeepney rolls to a stop in the dark. The rain keeps falling. Behind him the woman has not moved.",
      ],
      choices: [
        { text: "Try the engine again", next: "bebong_curve" },
        { text: "Talk to her", next: "bebong_ask" },
        { text: "Look at her face in the mirror", next: "ending_kapalit" },
        { text: "Get out and push", next: "bebong_curve" },
      ],
    },

    bebong_ask: {
      mood: "drive",
      title: "Bebong: The Answers",
      chapter: "Two - The Answers",
      paragraphs: [
        "He does not know why he asks. Maybe it is the quiet. *Sino ka ba?* he says. Who are you? She gives him short answers, the way a person gives answers when they are very tired and have been tired for a long time.",
        "*Guro ako,* she says. I was a teacher. *Uuwi lang ako.* I was just going home. She does not finish her sentences. She lets the ends go, the way a person lets go of a rope they have been holding to. He asks her name and she looks out the window and does not answer.",
        "A black askal is standing on the shoulder of the road as they pass, watching them, not moving. Bebong has lived here his whole life and he has never seen a dog stand that still. It watches the jeepney go by, then it is gone.",
      ],
      choices: [
        { text: "Push her for more of the story", next: "carmela_1" },
        { text: "Let the silence be. Drive on", next: "bebong_curve" },
        { text: "Ask a few friendly questions", next: "fail_backseat" },
        { text: "Turn for the church and find the priest", next: "fail_sermon" },
      ],
    },

    bebong_refuse: {
      mood: "drive",
      title: "Bebong: The Refusal",
      chapter: "Two - The Refusal",
      paragraphs: [
        "His wife told him, the first year they were married, never to stop at Balete Drive at night. *May tumatawag doon,* she said. Something calls there. He only half believed her, but he is a man with a baby and a hospital bill and he has decided that tonight, no more.",
        "He shakes his head. *Hindi,* he says. No. *Saan ka ba talaga?* Where are you really going? The woman in white does not argue with him. She only looks at him, and there is no anger in it, only a patient disappointment, and she gets out of the jeepney and stands by the side of the road in the rain.",
        "He pulls away and does not look back. But the mirror is always there, and in it he can see her the whole time, standing under the balete tree, not trying to flag another ride, not walking, just watching him go.",
      ],
      choices: [
        { text: "Floor it. Outrun her", next: "fail_tricycle" },
        { text: "Stop. You cannot leave her there", next: "bebong_curve" },
      ],
    },

    bebong_curve: {
      sfx: "rain-heavy",
      mood: "drive",
      title: "Bebong: The Curve",
      chapter: "Three - The Curve",
      paragraphs: [
        "The curve by the mangroves is the place where the road leans too far and the water gathers. He knows it the way he knows the jeepney. It is the place his own father used to slow down, and never said why, and he never asked.",
        "The engine will not catch. The rain pounds the tin roof of the jeepney in a steady, deafening drum. In the mirror, the woman in white is very still, and for the first time since she got in, she is looking at him. Not at the window. At him.",
        "Somewhere on the shoulder of the road, half-hidden in the rain, there is a small child's tsinelas lying alone. Nobody picks it up. Nobody has picked it up in twenty-three years. And the strip of light in the mirror has not changed, is not changing, because the woman in white is no longer in the back seat. She is exactly where the driver's eyes land.",
      ],
      choices: [
        { text: "Look at her face in the mirror", next: "ending_kapalit" },
        { text: "Press the engine, get her to the plaza", next: "plaza_convergence" },
        { text: "Stop the jeepney and walk with her into town", next: "carmela_1" },
      ],
    },

    /* ===================== CARMELA FLASHBACK (1972) ===================== */

    carmela_1: {
      title: "Carmela: Bisperas",
      chapter: "Flashback - 1972",
      art: "covers/scenes/whitelady-carmela_1.jpg",
      artAlt:
        "A young 1970s Filipina schoolteacher in a modest dress walking with an umbrella down a muddy rural road at dusk",
      paragraphs: [
        "It is the eve of Undras, September 1972, and the rain has not stopped in a day and a half. Carmela Santarin is twenty-three, a schoolteacher, walking home from a late faculty meeting along Balete Drive in the last of the grey light. She is happy. That is the thing she will keep coming back to, in the only version of this moment that still exists: she was happy.",
        "She has a ring on her left hand now, and it is still so new it feels like a stranger. Her fiance is a doctor, young and serious, and he keeps telling her not to walk these roads alone after dark, and he is right, and she does it anyway because the meeting ran long and because she is twenty-three and happiness makes you careless.",
        "She is carrying a bundle of papers and a small bag of kakanin for her mother. It is raining and she has one umbrella and a patadyong pulled up over her skirt and about twenty minutes between her and home, and the balete tree looms ahead, black against the sky.",
        "Around the bend, headlights come too fast.",
      ],
      choices: [
        { text: "She steps back, off the road", next: "carmela_2" },
        { text: "Stay. You cannot know what you know", next: "carmela_2" },
      ],
    },

    carmela_2: {
      sfx: "thunder",
      title: "Carmela: The Headlights",
      chapter: "Flashback - 1972",
      art: "covers/scenes/whitelady-carmela_2.jpg",
      artAlt:
        "Headlights approaching on a wet road through rain, from a pedestrian's point of view, impressionistic",
      paragraphs: [
        "The headlights come around the bend too fast for the road, too fast for the rain, and she has time to see the car and the face behind the glass at the same moment. It is Arcangel. The young vice-mayor. Drunk at a fiesta, driving home, not looking at the road because he is looking for somewhere to go and there is nothing to look at but the rain.",
        "She has time to recognize him. That is the terrible part, the part that stays. She recognizes him, and he does not see her, and then she does not have time for anything else.",
        "The rain goes on, because rain does not care. The papers scatter. The small bag of kakanin, the one for her mother, bursts open in a ditch. And by the time anyone comes down Balete Drive the next morning, the road is empty and the rain has done what rain does, and Carmela Santarin is simply gone.",
        "The town files it under missing person. The file gathers dust. The balete tree, above it all, keeps its leaves.",
      ],
      choices: [
        { text: "What the dead do not forget", next: "arcangel_1" },
        { text: "Twenty-three years, and still waiting", next: "arcangel_1" },
      ],
    },

    /* ===================== MAYOR ARCANGEL ROUTE (present, 1995) ===================== */

    arcangel_1: {
      title: "Arcangel: The Confession",
      chapter: "Three - The Confession",
      art: "covers/scenes/whitelady-arcangel_1.jpg",
      artAlt:
        "An old dying man in a dark wood ancestral house sitting up in a capiz-windowed bedroom, a brass lighthouse key on his nightstand, a white figure visible through the window",
      paragraphs: [
        "In the big house by the church, Arcangel is dying of liver failure, and he knows it the way a man knows a fee that is already on the bill. He is seventy-four. The doctor comes three times a week. A younger mistress, who he will not marry because he is a coward and has always been a coward, nurses him with a cool cloth and a poorly hidden dread.",
        "The rain has kept him awake, and at some point in the night he looks out the capiz window and sees her. A white figure, standing at the gate, not moving, not coming in, just standing in the rain the way she has been standing in his memory for twenty-three years.",
        "He has confessed the 1972 killing to the priest three times, and three times the priest has given him absolution, and three times it has changed nothing, because absolution is not the same as the truth being said out loud where it can be heard. He has never said it publicly. He has never told them her name.",
        "On the nightstand, under a coil of brass, lies the lighthouse key his cousin gave him, the one that opened a light in the north that no one will ever see again. He reaches for it, and his hand is shaking.",
      ],
      choices: [
        { text: "Send the mistress away. This is for no one else", next: "arcangel_2" },
        { text: "Call the police", next: "arcangel_2" },
        { text: "Try to walk out to her", next: "arcangel_2" },
        { text: "Take the brass lighthouse key and wait", next: "arcangel_2", item: "brass_key" },
      ],
    },

    arcangel_2: {
      title: "Arcangel: The Gate",
      chapter: "Four - The Gate",
      paragraphs: [
        "The night moves at the pace of an old man who is not going to get faster. Arcangel stands, or tries to stand, at the window, and the white figure does not move. She has waited longer than this. She can wait until sunrise.",
        "The police he calls - if he calls them - take one look at him and decide he is delirious, and leave him an empty cup of water and a promise to check on him in the morning, and they do not see the woman in white at all, and he does not tell them, because he does not want them to see her, because then he would have to say the name.",
        "The mistress, if she is still there, cannot see the woman either. Only Arcangel can. That is the fairness of it. He made her, and he alone gets to look at her.",
        "The rain does not stop. The white figure stands at the gate. Whatever he does with the hours he has left, she is not leaving until the night ends and one of them has told the truth.",
      ],
      choices: [
        { text: "Walk out to the gate and speak to her", next: "ending_plaza" },
        { text: "Stay in the chair and wait for sunrise", next: "plaza_convergence" },
        { text: "Send for the priest to hear it again", next: "fail_sermon" },
      ],
    },

    /* ===================== CONVERGENCE ===================== */

    plaza_convergence: {
      sfx: "churchbell",
      title: "The Plaza",
      chapter: "Five - The Plaza",
      art: "covers/scenes/whitelady-plaza_convergence.jpg",
      artAlt:
        "A small town plaza at 3 AM in rain, a jeepney parked in front of a lit church, a woman in white standing between them",
      paragraphs: [
        "The town plaza at 3 AM on the first morning of Undras. The rain, for the first time all night, has stopped. The church is lit, because the novena is never fully dark during All Souls, and a few candles flicker behind the stained glass like the town holding its breath.",
        "The jeepney pulls up. The woman in white steps down, and the whole plaza seems to lean toward her. For the first time, you can see the shape of her clearly: a quiet woman in a white dress, wet to the skin, with a single pearl earring that does not match the other one.",
        "This is the second house of the story. The engine is still ticking. The market vendors are beginning to stir with the barrows down the street. Somewhere in the dark, a black askal sits at the edge of the plaza, and it is the same askal, or it was always the same askal, watching.",
        "Everything you have carried for three nights is here in the open between the jeepney and the church. What you do with it decides whether she gets home.",
      ],
      choices: [
        { text: "Walk with her to the municipal hall and open the case", next: "ending_paguuwi" },
        { text: "Bring her to the church, to the wake", next: "ending_paghatid" },
        { text: "Leave. Drive home and tell no one", next: "ending_lihim" },
        { text: "Look her in the face", next: "ending_kapalit" },
        {
          text: "Take the brass key and confront him in front of the town",
          next: "ending_plaza",
          requires: "brass_key",
        },
        {
          text: "Give her back to the deep quiet. Let the story pass on",
          next: "ending_kwento",
          requires: "brass_key",
        },
      ],
    },

    /* ===================== SERIOUS ENDINGS ===================== */

    ending_paguuwi: {
      title: "Ang Pag-Uuwi",
      chapter: "Ending",
      art: "covers/endings/whitelady-e1_paguuwi.jpg",
      artAlt:
        "A single pearl earring resting in a baby's open photo album, daylight through a window",
      paragraphs: [
        "Bebong walks with the woman in white to the municipal hall, and the overnight officer - old enough, surprisingly old enough - is sitting up with a coffee that has gone cold. He looks at the woman, then at Bebong, then at the woman again, and his face changes.",
        "*Ano'ng pangalan?* he asks. What name? The woman in white says it, and the word sits in the room like a key turning. Carmela Santarin. Last seen September 21, 1972. The officer is quiet a long moment, because he remembers, and because he has been carrying that file in his head for half a lifetime.",
        "She tells him where her body is. Under the new volleyball court at the school. It was a shallow grave, the kind dug in a hurry, and the school built a court over it in the eighties and no one ever knew. At first light they dig, and they find her, and the whole town slowly gathers, and the woman in white stands at the edge of the hole until she is the last mist to leave it.",
        "Bebong drives home in daylight. His daughter is still asleep. On the dashboard sits a single old earring, pearl, the kind a schoolteacher would have worn in 1972. He puts it in the baby book, under the first page, where the family keeps the things that are too important to lose.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - Ang Pag-Uuwi",
        art: "covers/endings/whitelady-e1_paguuwi.jpg",
        recap:
          "They opened the old missing-person file, dug up the volleyball court, and she finally went home.",
        hint: "Somebody in this town is old enough to remember a name. Take her to the place where records are kept.",
      },
    },

    ending_plaza: {
      title: "Ang Plaza",
      chapter: "Ending",
      art: "covers/endings/whitelady-e2_plaza.jpg",
      artAlt:
        "An old Filipino man in a barong standing in front of a church at sunrise, speaking to a small hushed crowd",
      paragraphs: [
        "He comes out of his house on his own two feet, in his barong, the barong he has not worn since the last fiesta. He crosses the yard and stands in front of the church as the town begins to wake for Undras, and the market vendors stop, and the police chief stops, and the priest stops, and the only sound is the rain stopping.",
        "He says her name. *Carmela Santarin.* He says he killed her, on a wet road, in 1972, and that he has been waiting for her ever since, and that the waiting is the only punishment that has ever worked on him.",
        "The town does not move. A few market vendors cross themselves. The priest comes forward. The police chief hesitates, because nothing in his training covers a dying man confessing to a twenty-three-year-old missing-person case at a novena. And the woman in white stands across the plaza the whole time, still, patient, and when he finishes, she is gone.",
        "He walks back into the house and dies in his chair before noon. The funeral is the largest the town has seen. At the grave, no one can agree on what to say, so they say nothing, and the rain starts again and washes the whole morning clean.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - Ang Plaza",
        art: "covers/endings/whitelady-e2_plaza.jpg",
        recap:
          "He walked out and confessed her name in front of the whole town, and then he was done.",
        hint: "The key on the nightstand is not for the church. It is for him to decide to go to her.",
      },
    },

    ending_lihim: {
      mood: "drive",
      title: "Ang Lihim",
      chapter: "Ending",
      art: "covers/endings/whitelady-e3_lihim.jpg",
      artAlt:
        "An empty wet road under a balete tree at night, a single jeepney tail light receding",
      paragraphs: [
        "Bebong gets scared. That is all it is, and it is enough. At the plaza he tells her to get out. *Lumabas ka,* he says. Please. She looks at him, quietly, without hurt, and she gets out and stands in the wet dark, and he does not look back as he drives away.",
        "He drives home fast. His wife is asleep with the baby. He tells her it was a dream, a long dream, the kind you wake from in a cold sweat, and she lets him believe it because she is tired and because people do this, they reach for the easiest version.",
        "The town never finds out. Arcangel dies in his bed six weeks later with a clean reputation, and the papers say nothing about 1972, and the big house by the church is sold and the new owners pull down the balete in the yard to make room for a garage.",
        "At his funeral an old woman in black sits at the back of the church and cries the whole Mass and leaves before anyone can ask who she was. And next October, on Balete Drive, a jeepney driver will see a woman in white flag him down again. She is still trying to get home.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - Ang Lihim",
        art: "covers/endings/whitelady-e3_lihim.jpg",
        recap:
          "You drove away and told no one. She is still at the balete tree, still flagging down jeeps.",
        hint: "There is a version of this where you keep driving and the town keeps its secret. It is not clean.",
      },
    },

    ending_paghatid: {
      title: "Ang Paghahatid",
      chapter: "Ending",
      art: "covers/endings/whitelady-e4_paghatid.jpg",
      artAlt:
        "A white mist-shape at the end of a wooden pier dissolving into rain over the sea",
      paragraphs: [
        "Bebong gets her to the plaza and learns, from the waking barbershop, that Arcangel died three hours before, peacefully, in his sleep. There was no confession. There is nothing left to extract from him. He is simply gone, and the truth went with him.",
        "The woman in white does not change. She walks into the wake, past the family who cannot see her, past the priest who feels the temperature drop, and stands at the casket for a long minute. She does not scream. She does not curse. She only looks at him, the way you look at a door you finally know will not open, and then she turns and walks down the street toward the sea.",
        "The last anyone sees of her is a white shape at the end of the pier, and the rain coming in off the water, and then nothing.",
        "The narrator, if there is a narrator, says softly that she has stopped flagging down jeeps. That is the mercy of it. After twenty-three years, she finally has nothing left to wait for.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - Ang Paghahatid",
        art: "covers/endings/whitelady-e4_paghatid.jpg",
        recap:
          "There was nobody left to confess. She looked at his coffin and walked into the sea.",
        hint: "If the man who owns the truth dies before you arrive, there is nothing to confront - only to let go.",
      },
    },

    ending_kapalit: {
      title: "Ang Kapalit",
      chapter: "Ending",
      art: "covers/endings/whitelady-e5_kapalit.jpg",
      artAlt:
        "A crumpled jeepney wrapped around a balete tree at night, rain, headlights still on, no body shown",
      sfx: "ghost",
      paragraphs: [
        "He looks at her face in the mirror. It is not grotesque. It is simply the face of a young woman, bruised and wet, who has been waiting a very long time and has begun, gently, to wonder if anyone is coming. The rain runs down the glass between them, and she looks back at him without accusation, and that is the worst of it, because he cannot bear to be understood by her.",
        "He does not scream. He does not die screaming. He drives, quietly, calmly, off the road at exactly the curve where she died, and the jeepney SINAG crumples against the balete tree, and the headlights stay on, pointing into the rain.",
        "At his funeral his widow tells the priest he had been exhausted with the new baby, and the priest believes her, and the town believes her, and there is nothing to investigate.",
        "That same night, a woman walking home sees a man in a driver's uniform flag down a passing tricycle on Balete Drive. He is not looking for a ride. He is looking for someone to take over, so that he can finally go home. Carmela is free.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - Ang Kapalit",
        art: "covers/endings/whitelady-e5_kapalit.jpg",
        recap:
          "You looked her in the face. The jeepney left the road at the same curve, and now he flags down rides too.",
        hint: "At the curve, the mirror shows exactly what you are afraid to see. Looking is the one thing that costs you.",
      },
    },

    ending_kwento: {
      title: "Ang Kwento Ng Lola",
      chapter: "Ending",
      art: "covers/endings/whitelady-e6_kwento.jpg",
      artAlt:
        "An old man's hands giving a pearl earring to a teenage girl's hands at a family gathering",
      paragraphs: [
        "Bebong survives the night. He will be the one who got away, the one who drove a ghost to the plaza and did not run, and the one who chose, at the last moment, not to finish it. That choice is a quiet thing. It is the kind of thing a man carries for the rest of his life without ever being able to explain.",
        "Years later - 2024, and he is old now, and the country has changed more times than he can count - he tells the story at a family gathering to his sixteen-year-old granddaughter. The girl is sharp and a little bit fearless, and she has a baby brother, and she is named Liza, though he never thinks twice about it.",
        "Outside the house there is a balete tree, and in the yard a kamansi tree, and the family askal growls at something nobody can see. The old man presses the single pearl earring into his granddaughter's hand. *Baybayin mo,* he says. Keep watch over it. Some stories do not end. They pass.",
        "The candle flickers. The family askal barks once, softly, at the dark. And the screen fades.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - Ang Kwento Ng Lola",
        art: "covers/endings/whitelady-e6_kwento.jpg",
        recap:
          "You chose not to end it. Decades later an old man told his granddaughter, and the story kept moving.",
        hint: "There is a way to survive the night and carry her with you instead of burying them. It asks for the key and for nothing else.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_tricycle: {
      mood: "drive",
      title: "The Tricycle Race",
      chapter: "FAIL",
      paragraphs: [
        "Bebong floors it. The old jeepney SINAG gives everything it has, which is not much, but it is enough to make the rain whip past and the engine scream. He is not looking back. He is very determinedly not looking back.",
        "She keeps pace. Ten feet behind, graceful, not hurrying, with the patience of a woman who has had twenty-three years to practice. The wipers beat. The rain comes down. She is not even breathing hard.",
        "He swerves around a tricycle that chooses that exact moment to turn, and the jeepney skids, and he hits a pile of palay sacks at the edge of the road and stalls, and the engine coughs and dies, and there is a very long, very wet silence.",
        "She catches up, opens the door, gets in the back, and says, in the same calm voice: *Sa plasa. Pakiusap.* To the plaza, please. As if he is the one being unreasonable.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - The Tricycle Race",
        art: "covers/endings/whitelady-f1_tricycle.jpg",
        recap: "You tried to outrun a ghost in a jeepney named SINAG. She was not impressed.",
        hint: "She is not in a hurry. She has been patient for twenty-three years. She will catch you.",
        retry: "bebong_refuse",
      },
    },

    fail_sermon: {
      title: "Ang Sermon ni Pari",
      chapter: "FAIL",
      paragraphs: [
        "Bebong brings the woman in white to the parish priest, thinking that is what you do with an impossible thing, and he finds Father Padilla, seventy-two, three glasses of tuba deep and in a very generous mood.",
        "The Father decides, on no evidence whatsoever, that this is a demonic possession, and he begins an exorcism in what he insists is Latin. It is not Latin. It is, Bebong realizes with growing horror, the recipe for adobo as recounted by a man who has lost count of the garlic.",
        "The woman in white waits politely for him to finish. She thanks him. She says it is the nicest thing anyone has done for her all night. Then she asks Bebong, very gently, if he cannot just drive her to the plaza after all.",
        "The FAIL is that nothing was solved, the night is now half-gone, and the Father will not remember any of this in the morning. He will wake up with a hangover and a strong suspicion that he has been cooking.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Sermon ni Pari",
        art: "covers/endings/whitelady-f2_sermon.jpg",
        recap: "The drunken priest tried to exorcise her with the adobo recipe. She was politely unimpressed.",
        hint: "A priest three cups into the tuba is not going to solve a twenty-three-year-old ghost. Keep driving.",
        retry: "arcangel_2",
      },
    },

    fail_backseat: {
      title: "Backseat Driver",
      chapter: "FAIL",
      paragraphs: [
        "Bebong, trying to be nice, asks a few more questions. *Saan ka nag-aaral?* Where do you study? *May asawa ka na ba?* Are you married? Just small talk. The way you make small talk with anyone at 11 PM in the rain.",
        "She begins answering. Literally. In increasing detail. She tells him where she went to school, and the street it was on, and the name of the professor who is now dead. She tells him about her fiance, and about the ring, and about what he said the last time he saw her.",
        "The passenger, a man by the door who has been silently trying to get to his own stop the whole ride, realizes what is happening before Bebong does. She gives directions to her own wake. She names the chapel. She names the street. Bebong only notices when she says the words *iyong sariling burol* - her own wake - and he looks in the mirror and she is not there.",
        "It is humiliating, not dangerous. He finally reaches the plaza with a passenger who no longer exists and a strong desire to just stop driving, forever.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Backseat Driver",
        art: "covers/endings/whitelady-f3_backseat.jpg",
        recap: "You asked a ghost about her love life. She gave you directions to her own wake.",
        hint: "Small talk with a passenger who has been dead for two decades will not go where you think.",
        retry: "bebong_ask",
      },
    },

    fail_baryang: {
      title: "Baryang Bago",
      chapter: "FAIL",
      paragraphs: [
        "Bebong holds out his hand. *Singil ko lang ng pamasahe,* he says. Just the fare. The woman in white looks at him for a long moment, and then, very softly, she reaches into her pocket and produces a single coin.",
        "It is a 1972 one-peso coin. It is worn smooth and it is cold in a way that a coin should not be. He pockets it without looking, because he is a man with a fare box and a hospital bill, and he drops her off at the plaza and drives home.",
        "In the morning he empties his pocket and finds the coin. It has not been legal tender since martial law. He has been carrying a piece of 1972 in his pocket all night and it has not aged a day.",
        "He also finds three long black hairs on the back seat, and a wet mark on the middle bench the exact size and shape of a woman sitting.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Baryang Bago",
        art: "covers/endings/whitelady-f4_baryang.jpg",
        recap: "You charged a ghost the fare. She paid in a coin from 1972, and left a wet shape behind.",
        hint: "Do not ask a ghost for the fare. There are some rides where the money is not real and neither is the passenger.",
        retry: "last_trip",
      },
    },
  },
};

/* ==========================================================================
   Story seven - Ang Isla: Gabi ng mga Aswang
   Standalone Capiz aswang survival horror, present day (2024). Five friends,
   one island that will not let them leave, and an old agreement the village
   was never going to break. Part of the shared folklore universe; carries an
   Eldermist crossover via an old stone lighthouse.
   ========================================================================== */

const ISLA = {
  id: "isla",
  title: "Ang Isla: Gabi ng mga Aswang",
  tagline: "The maps of Capiz do not show every island.",
  blurb:
    "Five friends on an island-hopping trip get stranded on a small island off Capiz. The village welcomes them. At midnight, they learn why.",
  cover: "covers/isla.jpg",
  accent: "#1f4d3a",
  estimatedMinutes: 13,
  tags: ["Horror", "Filipino", "5 POV", "12 endings", "13 min read"],
  start: "stranded",

  nodes: {
    /* ===================== OPENING ===================== */

    stranded: {
      sfx: "jungle-night",
      title: "Ang Isla Itom",
      chapter: "One - The Island",
      art: "covers/scenes/isla-stranded.jpg",
      artAlt:
        "A banka beached on white sand at dusk, five city friends in shorts looking relieved, a village of nipa huts behind them, smoke rising",
      paragraphs: [
        "The banka's engine dies at sunset, which is the exact wrong time for it to die, because the tide is going out and Berto, their bankero from Roxas, is the kind of man who does not panic but does not reassure either. He paddles them toward the nearest strip of dark that the map barely names, and the water goes from blue to black before the boat touches sand.",
        "Isla Itom. The village is thirty households of nipa and bamboo tucked against the jungle, and it meets them the way villages meet visitors they have decided to host: rice, kinilaw, tuba, and a smile. The kapitan, Tasyo, is an old man with yellow-stained teeth and the easy warmth of a man who has been the elected face of a barrio for thirty years. He says they are welcome to wait out the night.",
        "Berto does not eat. He stands by the banka with his back to the fire, and when Marco asks why, Berto says, low, so only the five of them can hear: *Didto sa Capiz, may mga isla nga gusto lang nila magpangita.* In Capiz, some islands prefer to be the ones doing the finding.",
        "The five of them - Marco, Ysay, Bok, Lia, and Berto - are due in Boracay in forty hours. Nobody says the obvious thing, which is that forty hours is a long time to be somewhere no one can find you.",
      ],
      choices: [
        { text: "Accept the hospitality. Sleep in the communal hut", next: "act1_hut" },
        { text: "Ask to sleep on the beach instead", next: "act1_beach" },
        { text: "Insist Berto fix the engine tonight", next: "act1_engine" },
        { text: "Wander off with Ysay to look around", next: "act1_wander" },
      ],
    },

    /* ===================== ACT 1 - THE WARNINGS ===================== */

    act1_hut: {
      sfx: "bone",
      title: "The Hut",
      chapter: "Two - The Warnings",
      art: "covers/scenes/isla-act1_hut.jpg",
      artAlt:
        "The interior of a communal nipa hut at night, banig laid out, a single oil lamp, four shadows outside the window where only three people should be",
      paragraphs: [
        "The communal hut is one big room with a low ceiling and a floor of woven banig, and it smells of bamboo and the sea and something faintly sweet under it that nobody can name. Marikit, the young pregnant woman who has been carrying the trays, sets down rolled mats for each of them. She is gentle and she will not meet anyone's eyes.",
        "Ysay, who was raised on her lola's stories in Iloilo, hears the women outside talking in Hiligaynon, fast, the way people talk when they think the listeners do not understand. She catches two phrases. *Lima ka tawo.* Five people. And *pili.* Choose. She does not say it aloud. She looks at the doorway.",
        "Lia, who has been trying to film the hut for a vlog the whole walk over, holds up her phone in the dim light and frowns. The front camera - selfie camera, the one that faces the room - shows the doorway empty. She looks back. Marikit is standing right there in the doorway. She looks at the phone again. Empty.",
        "Nobody notices the phone. The oil lamp flickers. Outside, the Hiligaynon stops, and then starts again, slower.",
      ],
      choices: [
        { text: "Confront the group with what Ysay heard", next: "act2_know" },
        { text: "Stay quiet and pretend to sleep", next: "act2_sleep" },
        { text: "Try to leave and find Berto", next: "act1_marikit" },
        { text: "Ask Marikit directly who they are choosing", next: "act1_marikit" },
        { text: "Film the whole hut to prove it for the vlog", next: "fail_vlog" },
      ],
    },

    act1_beach: {
      title: "The Beach",
      chapter: "Two - The Warnings",
      paragraphs: [
        "The four of them - Berto has vanished somewhere into the dark - pile their bags on the sand above the tide line and try to make a night of it. Bok, the barkada joker, is doing his best to keep morale up with jokes about the wifi and the tuba, and the jokes are bad, which is the whole point of them.",
        "Ysay is not laughing. She is standing at the water's edge, listening. *May mga cricket,* she says at last. There should be crickets. There are no crickets. *Dili man ganahan ang mga iring mo-uwang,* Bok starts, then stops. There is no sound of dogs either. No dogs, no crickets, no waves louder than a whisper.",
        "The sea is too quiet. And then, one by one, the small shadowy shapes begin to appear on the water - outrigger boats, silently, closing in a loose circle around the beach, far enough out to be invisible in the dark but close enough to be felt.",
        "Bok stops joking. Lia's phone shows no signal. Ysay says nothing, but she is already moving her slippers into her hand, the way someone does when they think they might need to run.",
      ],
      choices: [
        { text: "Run inland, into the jungle", next: "act2_beach" },
        { text: "Head for the village chapel and the main clearing", next: "act2_know" },
        { text: "Wait for Berto on the sand - he knows this island", next: "act2_berto" },
      ],
    },

    act1_engine: {
      title: "The Engine",
      chapter: "Two - The Warnings",
      paragraphs: [
        "Berto is already at the engine, a headlamp strapped to his forehead and his hands black with grease, and Bok is holding the flashlight like a man holding a grenade. The engine is a Yamaha outboard that has survived seventeen years of salt and hard use, and it has never, in Berto's memory, died on a calm sea.",
        "Berto works a moment, then goes very still. He lifts something out of the casing. It is a small carved bone - animal, or something that was once animal - wedged so precisely into the fuel line that no amount of repair will make it run. It was put there on purpose. He wraps it in a rag and does not say what it was.",
        "A villager appears at the edge of the lamplight, friendly, offering to help, and the offer is warm and completely wrong. He says *Tabi, tabi,* and holds out his hands, and Berto takes a step back from him, which is the first time any of them has seen Berto step back from anything.",
        "The villager is smiling. The flashlight catches something behind his ears. Bok lets the flashlight drop.",
      ],
      choices: [
        { text: "Accept the villager's help with the engine", next: "fail_lutong" },
        { text: "Refuse, and run back to the group", next: "act2_know" },
        { text: "Demand the villager explain the bone", next: "act2_beach" },
      ],
    },

    act1_wander: {
      title: "The Old Lighthouse",
      chapter: "Two - The Warnings",
      art: "covers/scenes/isla-act1_wander.jpg",
      artAlt:
        "An old stone lighthouse, half overgrown, at the top of a hill under a crescent moon",
      paragraphs: [
        "Ysay takes Marco's arm and pulls him away from the fire, into the dark between the huts, the way you pull someone away from a conversation you do not want them to hear. *Ayaw paminaw sa mga lalaki,* she says. Do not listen to the men. *Tanan dire, mga aswang.* All of them here, aswang.",
        "The village is small enough to walk in a few minutes, and the further they go the more it does not look like a place people live so much as a place people attend. The well is by a chapel that has no cross. The schoolhouse has one room and the alphabet painted on the wall with letters that are Hebrew in one row and nothing recognizable in the next.",
        "In an abandoned fisherman's hut, half swallowed by the roots of a banyan, they find a string with a brass key on it, heavy and old, and under it a postage stamp from a country called Eldermist that Marco is confident is not a real country, and a journal written in careful 1927 English by a keeper named Aldric. The last page says only: *If the light goes out, do not be the one to relight it.*",
        "Ysay takes the key. The journal she leaves, because some things you do not carry off an island that wants to keep you, but the key she tucks into the waist of her shorts. She does not know the word for what is building under her skin, but she knows it is not comfort.",
      ],
      choices: [
        { text: "Take the key and head for the lighthouse", next: "act2_lighthouse", item: "lighthouse_key" },
        { text: "Take the key and go back to the group", next: "act2_know", item: "lighthouse_key" },
        { text: "Take the key and find Berto at the boats", next: "act2_berto", item: "lighthouse_key" },
      ],
    },

    act1_marikit: {
      title: "Marikit",
      chapter: "Two - The Warnings",
      paragraphs: [
        "Marikit is standing by the well with the water bucket, the way a person stands when they have been waiting for you to come. Up close, she is younger than she looked, maybe twenty, and the pregnancy is the only part of her that is not afraid. She checks the dark around them before she speaks, and when she does it is quick and under her breath.",
        "*Pili may usa kaninyo nga mahimong usa kanamo.* They choose one of you to become one of us. *Ang uban, pagkaon.* The rest are food. She grips Marco's wrist. *Lakaw kamo sa dili pa tungang gabii.* Leave before midnight.",
        "Marco asks, in his stiff Tagalog, why she is telling them. She looks at him like he has asked an insulting question. *Ang bata,* she says, and brings a hand to her belly. *Dili ko gusto nga mahimong sama sa ilaha.* I do not want my child to become like them.",
        "She will not say any more. Across the clearing, one of the fishermen turns and looks at them, and Marikit drops her hand and becomes, instantly, just a pregnant girl fetching water at the well.",
      ],
      choices: [
        { text: "Return to the group and tell them everything", next: "act2_know" },
        { text: "Go to the boats and warn Berto", next: "act2_berto" },
        { text: "Hide in the jungle until dawn", next: "act2_sleep" },
        { text: "Go for the old lighthouse", next: "act2_lighthouse" },
      ],
    },

    /* ===================== ACT 2 - NIGHT FALLS ===================== */

    act2_know: {
      title: "The Knowing",
      chapter: "Three - Night Falls",
      art: "covers/scenes/isla-act2_know.jpg",
      artAlt:
        "Five friends in the jungle with flashlights and bolos, eyes shining in the trees around them",
      paragraphs: [
        "They put it together in the dark, in the low voices of people who have realized they are being watched and are trying to pretend they have not. Ysay translates what she heard; Marikit's warning gets told in the jumpy, half-finished way of people who cannot believe it and cannot not believe it. Lia shows them the phone, the empty doorway, and the four of them get very quiet.",
        "Berto is not with them, which means the only boat is untended. The village has gone, not to sleep, but to a kind of stillness. The fires are low. The windows are dark. And in the trees ahead, where the jungle begins, there is the soft, repetitive drip of something that is not water.",
        "They have to decide what they are doing, and they have to decide it now, before midnight, before the village decides for them.",
      ],
      choices: [
        { text: "Hide in the jungle until dawn", next: "act2_beach" },
        { text: "Go for the lighthouse", next: "act2_lighthouse", requires: "lighthouse_key" },
        { text: "Find Berto and take the boat", next: "act2_berto" },
        { text: "Try to reason with Tasyo", next: "ending_e2" },
        { text: "Split up to scatter", next: "fail_bark" },
      ],
    },

    act2_sleep: {
      title: "The Watch",
      chapter: "Three - Night Falls",
      art: "covers/scenes/isla-act2_sleep.jpg",
      artAlt:
        "The interior of the hut at midnight, one friend pretending to sleep, two yellow eyes reflected in the window",
      paragraphs: [
        "They pretend to sleep. It is the hardest acting any of them has ever done, because every sound outside the hut is a sentence, and every sentence is in a language only Ysay understands, and Ysay is not telling the others what they say because it is better if they do not know.",
        "At midnight a shadow passes the window. The person on watch - and it has to be someone, because somebody has to face the window - sees it, and for one held breath, Tasyo's eyes catch the oil lamp and go yellow, flat, like coins, and then the shadow is gone.",
        "In the morning, whether they sleep or do not, whether they watch or do not, one of them is missing. That is the part nobody can change. The only question is which one, and what they were carrying when they went.",
      ],
      choices: [
        { text: "Stay quiet and let dawn come", next: "act2_beach" },
        { text: "Go look for the missing friend in the dark", next: "act2_berto" },
        { text: "Bok decides to test the saltwater trick", next: "fail_float" },
      ],
    },

    act2_berto: {
      title: "Berto",
      chapter: "Three - Night Falls",
      art: "covers/scenes/isla-act2_berto.jpg",
      artAlt:
        "An old bankero in a hooded jacket on the shore at night, a lit cigarette, outrigger boats barely visible behind him",
      paragraphs: [
        "Berto is on the beach, exactly where he has been all along, and he is smoking with the calm of a man who has already exhausted his options. He does not look surprised to see them. He looks like he has been doing the math for thirty years and knows how it ends.",
        "*Gikan ako diri,* he says. I am from this island. He left at fourteen, when the village tried to make him one of them and he got out on a smugglers' boat instead. He has been bringing people here for years, because the island demands it, because the village has an agreement it will never break, and because if he does not bring them, it will send them anyway.",
        "He is not entirely on their side, and he is not entirely on the village's. He has one boat and he can take four, maybe five, if they trust him. What they do with that is up to them. He looks at each of them in turn, and his eyes are tired and careful, and he says, *Kamo ang mopili.* You choose.",
      ],
      choices: [
        { text: "Take the boat and trust Berto", next: "ending_e3" },
        { text: "Take the boat and go alone", next: "fail_outrigger" },
        { text: "Go back for the others", next: "act2_beach" },
        { text: "Stay with him and make it to open water", next: "ending_e1" },
      ],
    },

    act2_beach: {
      sfx: "outrigger",
      title: "The Shore",
      chapter: "Three - Night Falls",
      paragraphs: [
        "The outriggers are close now, close enough that the whisper of them is not water but the flex of wood under men who are being very patient. The four of them run along the shore, bags forgotten, the jungle a black wall on one side and the sea a black wall on the other.",
        "The village has finally left the huts. They are on the beach, a loose line of them, not hurrying, watching. Tasyo stands at the front with his hands folded, and he is not angry. He is a man who has seen this a hundred times and is simply waiting for it to resolve.",
        "Ahead, the old lighthouse rises on the hill, black against the moon. Behind them, the sea. Somewhere below, under the boat, under the sand, is the thing the island is really keeping.",
        "Midnight is minutes away.",
      ],
      choices: [
        { text: "Push a banka out and make for the open sea", next: "ending_e1" },
        { text: "Reach the mainland by dawn and expose the island", next: "ending_e4" },
        { text: "Swim for the next island", next: "ending_e7" },
        { text: "Climb to the lighthouse", next: "act2_lighthouse", requires: "lighthouse_key" },
      ],
    },

    act2_lighthouse: {
      sfx: "whisper",
      title: "The Lighthouse",
      chapter: "Four - The Seal",
      paragraphs: [
        "The lighthouse is bigger than it looked from the village, and older than he will ever know. The door is iron and rusted and the brass key turns in it without a sound, as if it has been waiting for exactly this key. Inside, the air is cold and dry and smells of lamp oil and paper.",
        "On the keeper's desk is the same 1927 journal, but not the same journal - it has been continued by many hands, many keepers, each writing in a different pen and a different language, and Marco finds the last entry before theirs. It is in his own handwriting, dated tonight, and it says: *I will come back when the light fails.* He has never written it. He is going to. He does not know how he knows.",
        "The lamp, the great brass lamp, sits dark at the centre of the tower, and the salt wind comes through the cracked glass and the island below waits for midnight, and there is a choice here, an old one, a keeper's one.",
        "Ysay says, very quietly, the only thing that has made sense all night: *Ang silaw dili makatabok.* The light cannot cross. They cannot cross it either.",
      ],
      choices: [
        { text: "Light the lamp. Seal the island", next: "ending_e6" },
        { text: "Light the lamp and signal for help", next: "ending_e5" },
        { text: "Leave the lamp dark and go back to the boats", next: "ending_e1" },
      ],
    },

    /* ===================== SERIOUS ENDINGS ===================== */

    ending_e1: {
      title: "Ang Dagat",
      chapter: "Ending",
      art: "covers/endings/isla-e1_dagat.jpg",
      artAlt:
        "A coast guard ship at dawn pulling a small banka alongside, exhausted friends",
      paragraphs: [
        "They push off at the last minute, and Berto stays behind, standing knee-deep in the surf, drawing the line of the village toward himself with a word Marco does not catch. The boat makes the open water, and the island goes small behind them, and the outriggers do not follow past the reef.",
        "A fishing vessel finds them at dawn, and it is not the island that sent it, only luck, only the ordinary sea. Two of the five are gone - one not on the boat, one who will not get off the boat when it docks. The three who make land are alive, which is not the same as being whole.",
        "They never go back. They do not talk about it. Ten years later, Ysay visits a grave in Roxas that has no body in it, and she leaves a single earring on the headstone, and she does not say anything over it either, because there are some thanks that only the sea can hear.",
        "She comes home and, for the first time in a decade, she tells her lola the whole story. Her lola listens, and nods, and says only: *Nakaligo ka sa tamang dagat.* You swam in the right sea.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - Ang Dagat",
        art: "covers/endings/isla-e1_dagat.jpg",
        recap:
          "They made the open sea and were found at dawn. Two were gone, and Berto stayed behind.",
        hint: "There is a way out of the island, but it costs the boat. Trust the man who talked the least.",
      },
    },

    ending_e2: {
      title: "Ang Sakripisyo",
      chapter: "Ending",
      art: "covers/endings/isla-e2_sakripisyo.jpg",
      artAlt:
        "A person sitting alone by a dying campfire on a beach at dawn, seen from behind",
      paragraphs: [
        "One of them makes the offer, and it is quiet, and it is the single bravest thing that happens on the island. *Akong ihatag,* they say. I will give myself. The village wants five, so it will take the one and let the other four go. That is the ledger. That is the agreement.",
        "They sit by the fire the rest of the night, with Tasyo, and Tasyo does not mock them and does not frighten them; he sits with them the way a fisherman sits with bait, patient, not eager. They refuse the kinilaw. They refuse the tuba. They wait for dawn the way you wait for a door to close.",
        "The other four get the boat at first light. They survive, and they never speak of the island again, and they carry it the way people carry a stone in their pocket that they will not put down.",
        "Years later, the lola of the one who stayed receives a small package with no return address. Inside is a single brass earring, old, from a pair, no note. The lola puts it on a chain and wears it every day, because there is no part of a grandchild that should be lost, even the part the sea keeps.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - Ang Sakripisyo",
        art: "covers/endings/isla-e2_sakripisyo.jpg",
        recap:
          "One stayed so the rest could go. A brass earring came home years later, with no note.",
        hint: "The village will trade five for one. Someone has to be the one who volunteers.",
      },
    },

    ending_e3: {
      title: "Ang Bagong Angkan",
      chapter: "Ending",
      art: "covers/endings/isla-e3_angkan.jpg",
      artAlt:
        "A bankero at the wheel of a small boat at golden hour, face in shadow, five distant tourists waving from the shore",
      paragraphs: [
        "You take Berto's deal. It is not a monster's deal, and that is the worst part of it - it is the deal a tired man makes, and you make the same deal, because after tonight you understand it. You become the new Berto. You are the one who knows the island brings its own work.",
        "The village lets you go. You are not one of them; you are their instrument. You have a boat, and a route, and an agreement, and a mouth full of words you do not use anymore.",
        "Five years later, the scene is the same and you are in it, older, silent, at the wheel. A different banka. A different group of five friends, young, laughing, holding up phones to a coast that has no signal. They have no idea. You do not tell them. You have not told anyone in five years.",
        "The cycle continues. You are not the thing you feared - you are the thing that made a deal to stop being afraid. That is worse. That is forever.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - Ang Bagong Angkan",
        art: "covers/endings/isla-e3_angkan.jpg",
        recap:
          "You took Berto's deal. Five years later you are at the wheel, and the new group has no idea.",
        hint: "The bankero's deal will save you, but it is a job, and the job never ends.",
      },
    },

    ending_e4: {
      title: "Ang Pagbunyag",
      chapter: "Ending",
      art: "covers/endings/isla-e4_pagbunyag.jpg",
      artAlt:
        "Five tired friends on a morning radio show with headsets, a photo of the island on a screen behind them",
      paragraphs: [
        "Then you remember Lia's phone. No signal, but it has been recording audio all night, the whole time, tucked into her pocket. The clan's voices, the Hiligaynon counting, the screams, Marikit's warning - all of it, on a device that does not know it has been the only witness.",
        "You reach the mainland by dawn, and you go straight to the police and then to a radio station, because the truth is the only weapon you have and you are not going to waste it. The recording goes viral before noon. That afternoon a raid lands on Isla Itom.",
        "The village is found empty, every hut, every fire, even the fish-racks - cleaned like a house that was never lived in. There is only Marikit, sitting against the well, with a newborn at her breast, alive because she helped you. They take her to the city, and she does not speak for a month, and when she does, the only word she can hold is *salamat.*",
        "The five of you are on a morning news show a week later, exhausted and clean, and the anchor leans in and asks, with the smile of a person asking a light question, *Pero totoo po ba ang aswang?* But were the aswang real? And none of you can answer, because the answer is the whole story, and the story is the thing you have agreed never to finish.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - Ang Pagbunyag",
        art: "covers/endings/isla-e4_pagbunyag.jpg",
        recap:
          "Lia's phone recorded all night. They exposed the island, and only Marikit was left to bring home.",
        hint: "The vlogger's dead phone still has everything, if you reach the mainland with it instead of running.",
      },
    },

    ending_e5: {
      title: "Ang Ligtas",
      chapter: "Ending",
      art: "covers/endings/isla-e5_ligtas.jpg",
      artAlt:
        "A coast guard plane over a green island at sunrise",
      paragraphs: [
        "You survive until dawn in the jungle, without fighting, because fighting is the one thing this island knows how to answer. You keep low. You keep quiet. You keep the fire out and the salt in your mouths and you wait, and the village waits too, because it is patient and it has all the time in the world.",
        "At sunrise a sound comes that changes everything: a plane. A coast guard plane, low and deliberate, and it is not a coincidence. Berto set an EPIRB before he even landed - a distress beacon, insurance, the thing you do if you are a man who has been to this island before. It was the only reason he came at all.",
        "The plane banks. The beat is loud and then the island is below you and you are in the air, and the village is still standing on the beach, small, watching, and none of them are looking up, because they do not need to - they are looking at you.",
        "The island is cordoned off. No villagers are found. One of you, interviewed later, says the thing nobody will print: the plane came not because you were saved, but because something on the island wanted you OUT. And under the island, under the black reef, there is something that has wanted company for a very long time.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - Ang Ligtas",
        art: "covers/endings/isla-e5_ligtas.jpg",
        recap:
          "Berto's distress beacon brought the plane at dawn. They got out - and the island let them go.",
        hint: "The bankero planned for this. He set a beacon before he landed, and he did not tell you.",
      },
    },

    ending_e6: {
      title: "Ang Parola",
      chapter: "Ending",
      art: "covers/endings/isla-e6_parola.jpg",
      artAlt:
        "Inside an old lighthouse, a brass lamp lit, an open journal on a wooden desk, a single hand reaching in",
      paragraphs: [
        "You light the lamp. It takes a moment - the wick, the oil, the flint - and then the brass fills with light and the beam swings out over the black water, and the island below goes still in a way that is not the same as quiet. It is the stillness of a boundary being held.",
        "The aswang cannot cross the beam. It is as simple as that, and as old. The village stops, mid-step, mid-hunt, and they stand in the dark where the light does not reach, and the light is a wall between you and the night, and you are the one holding it.",
        "Dawn comes. The coast guard finds you alive. The island is a ring of stone and a dead village and one lit lighthouse, and the villagers are gone, and they take you off and you do not look back.",
        "But the keeper's log, the one that has been continued by many hands, has a new line now, and it is in your own handwriting, the handwriting you have not yet learned: *I will come back when the light fails.* And when the light fails, and the sea is dark again, you will be there. That is not a threat. It is a promise, and the island will keep it, because the island always keeps its promises.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - Ang Parola",
        art: "covers/endings/isla-e6_parola.jpg",
        recap:
          "You lit the lamp and sealed the island. The keeper's log now has one new line, in your own hand.",
        hint: "The brass key is a keeper's key, and the keeper's promise outlives the night.",
      },
    },

    ending_e7: {
      title: "Ang Ikapito",
      chapter: "Ending",
      art: "covers/endings/isla-e7_ikapito.jpg",
      artAlt:
        "Underwater, looking up at five shapes on the surface, distorted light, humanoid figures swimming below",
      sfx: "splash",
      paragraphs: [
        "Only one of you makes it to the last stretch of water, and you swim, because it is the only thing left to do, because the shore behind you is full of shapes that are not your friends anymore. You swim for the next island, and the water is cold and the moon is up and you are going to make it -",
        "Halfway to the next island you look back, and the village is standing on the shore, and they are waving at you, and they are waving in the shapes of people you used to know. Your friends. Your friends are waving at you from the sand, and smiling, and you are not sure anymore which of them was ever human.",
        "You do not make it. You are under the water, and it is not cold here, and it is not dark, and there is a hand on your wrist that is steady and kind, and someone is teaching you how to breathe, the way a mother teaches a child, patiently, over and over, and you learn it. You learn it so well.",
        "When you are ready, the island has seven spirits now instead of six. That is the maths of it. The island is patient, and it always fills the seats.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - Ang Ikapito",
        art: "covers/endings/isla-e7_ikapito.jpg",
        recap:
          "You tried to swim it. The island has seven spirits now, and it always fills the seats.",
        hint: "The water is the one border the light does not guard. Do not trust the moon's road.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_vlog: {
      title: "Vlog It!",
      chapter: "FAIL",
      paragraphs: [
        "Lia, travel vlogger, does what Lia does: she decides the only way to handle this is to film it. *Okay,* she says, holding up her phone, *so there is no signal, but that has never stopped me.* She aims the front camera at the hut and starts talking, a smile fixed on her face, explaining to a livestream that has one viewer and that viewer is a starfish.",
        "There is no signal. There has never been a signal. This is the most off-grid vlog she has ever made, and she is proud of it, and she films the whole hut, the banig, the lamp, the doorway, and then she plays it back to check the light.",
        "The village is visible in the playback. The whole hut is visible. And standing right behind her, close enough to breathe on her neck, is something the camera saw and that she did not feel. She does not scream. She drops the phone. That is the last thing she does with her hands.",
        "The phone dies at 11:59. Permanently. Dead, bricked, not coming back, which is fine, because the person who would have wanted it back does not come back either. The village finds the phone the next morning, and Tasyo examines it, and he does not know what to do with it either.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Vlog It!",
        art: "covers/endings/isla-f1_vlog.jpg",
        recap:
          "Lia vlogged the hut to prove it. The camera saw something behind her that she did not feel.",
        hint: "Do not film what you are trying to survive. The camera sees more than you do.",
        retry: "act1_hut",
      },
    },

    fail_lutong: {
      title: "Lutong Aswang",
      chapter: "FAIL",
      paragraphs: [
        "You accept the villager's help, because what else are you going to do, the engine is a pile of metal and the tide is going out and this is exactly why you should not be stranded off Capiz. The villager is charming. He talks to Berto in a low, soothing tone, and he works on the engine with a humming song, and he invites you all to stay for a late supper.",
        "It is adobo. The villager calls it pork, and it smells wonderful, and there is a whole pot of it, and Bok, who has been hungry for four hours, eats two servings with rice and a smile. *Salamat, po,* he says, and the villager watches him eat with a warmth that is a little too complete.",
        "The adobo is not pork. That is all he gets time to realize. By midnight, Bok is no longer Bok, not exactly - Bok is still there, still smiling, still laughing, but the corners are wrong, and he is polite in a way that makes Marco's hair stand up, and he keeps saying *tabi, tabi* under his breath like a habit he is learning by heart.",
        "The rest of you do not survive the reveal. Bok is not sorry. He is honored, actually, and he tells you so, and he means it, and that is the part that will stay with you until the end, which is not long.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Lutong Aswang",
        art: "covers/endings/isla-f2_lutong.jpg",
        recap:
          "You let the villager help, ate the adobo, and Bok is no longer Bok. The rest did not make the reveal.",
        hint: "Do not eat what a stranger cooks on a night like this. There are reasons the boat's engine was jammed.",
        retry: "act1_engine",
      },
    },

    fail_float: {
      title: "Ang Float Test",
      chapter: "FAIL",
      paragraphs: [
        "Bok, who has been slowly losing it all night, gets what he insists is a genius idea. He has seen it on YouTube. He has seen a video about the saltwater test. *Kung aswang ka, hindi ka lulutang,* he says. If you are an aswang, you will not float. To test who is an aswang, you throw them in the sea.",
        "He throws Ysay first. Not because he suspects Ysay, but because Ysay is the lightest and the closest, and because Bok is panicking and has reached the point where he is doing the first load-bearing thing that comes into his head. She goes into the water with a scream that wakes the reef.",
        "The village, to a person, is delighted. They clap. They have been waiting for this entertainment all night. And as Ysay flounders in the shallows, soaked, furious, and very much alive, it becomes clear that the saltwater trick is not reliable - not for THIS kind of aswang, the one that got the island its name.",
        "Now Ysay is wet, angry, and the group has made a scene right in front of the whole barrio, and the embarrassment is so total that the village actually relaxes. Bok does not get to throw anyone else. He gets to apologize to a soaking Ysay while the whole island watches, which is, everyone agrees, the worst night of his life.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Float Test",
        art: "covers/endings/isla-f3_float.jpg",
        recap:
          "Bok tested who was an aswang by throwing everyone in the sea. It worked about as well as you think.",
        hint: "The saltwater trick is for a different kind of aswang. Do not test it on your own friends.",
        retry: "act2_sleep",
      },
    },

    fail_bark: {
      title: "Tahol",
      chapter: "FAIL",
      paragraphs: [
        "You split up. It is the classic horror mistake, and you all make it at once, because five people moving as one is a beacon and three people moving is a decoy and one person is - well, one person is Bok.",
        "Bok, alone in the jungle, decides the best way to intimidate whatever is following him is to bark. To bark at it, like a dog, to let it know that this human is a threat, a territorial, big-dog human. He barks. It is a good bark. He has always done a good bark.",
        "It works. Briefly. The following stops, and there is a moment of triumph, and then there is a sound from the dark that is a bark - a better bark, a deeper bark, a bark that has been doing this for a very long time - and it is getting closer, and it is very pleased to meet another dog.",
        "Bok does not stop barking. He does not stop walking. The thing in the jungle is delighted, and Bok realizes, too late, that he has been accepted into a pack he did not want, and that the pack has been waiting for a dog for a long time.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Tahol",
        art: "covers/endings/isla-f4_tahol.jpg",
        recap:
          "Bok barked at it, and it barked back, and it was very pleased to meet another dog.",
        hint: "Do not split up, and if you are in the jungle, do not make sounds that echo in the dark.",
        retry: "act2_know",
      },
    },

    fail_outrigger: {
      title: "Ang Bangka",
      chapter: "FAIL",
      sfx: "splash",
      paragraphs: [
        "You take Berto's boat without him. It is the smart thing to do - he is compromised, he is from the island, you cannot trust him, so you take the boat and you go. The engine starts. The boat is fast. And behind you, in the stern, the two outrigger pontoons are not wood.",
        "Two hundred meters out, you are cheering, and then you hear it - a soft, wet, deliberate sound, like a hand finding a grip, and then another, and another, and you look down and the outriggers are not attached to the boat anymore. They were never attached to the boat. They were attached to the boat because they are hands, and the hands are coming over the rail.",
        "The boat goes under quietly. That is the last thing you think about the boat, that it went under quietly, with no fuss, the way a boat goes under when it has been held down by something patient and strong and is finally done pretending.",
        "The village did not even follow. It did not have to. The boat was always the trap, and you walked straight into it, and you did not even take the man who could have told you.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Bangka",
        art: "covers/endings/isla-f5_outrigger.jpg",
        recap:
          "You took the boat without Berto. Two hundred meters out, the outriggers turned out to be hands.",
        hint: "The boat is Berto's setup as much as it is a way out. Do not take it without the man who reads the island.",
        retry: "act2_berto",
      },
    },
  },
};

/* ==========================================================================
   Story eight - Ang Kasabotan ni Humabon
   Third entry in the Mactan saga, played as Rajah Humabon of Cebu. 1521,
   six days from the arrival of three ships to the battle and its aftermath.
   Humabon is not a villain: he is a rational man who makes a rational bet
   and loses. Magellan is not a moustache-twirler. Lapu-Lapu is not a brute.
   The story is mostly Humabon's POV with two short Juana scenes.
   ========================================================================== */

const HUMABON = {
  id: "humabon",
  title: "Ang Kasabotan ni Humabon",
  saga: "The Battle of Mactan, 1521",
  series: "The Battle of Mactan, 1521",
  seriesOrder: 3,
  sagaName: "Humabon",
  portrait: "humabon",
  sagaInitials: "HU",
  tagline: "He bet on strangers with crosses and cannons.",
  blurb:
    "Rajah Humabon of Cebu made the most rational choice in the world: ally with Magellan, convert to his god, use his cannons against his rival. It worked. Then it did not.",
  cover: "covers/humabon.jpg",
  accent: "#1e3a6f",
  estimatedMinutes: 12,
  tags: ["Historical", "Filipino", "Mactan Saga", "11 endings", "12 min read"],
  start: "the_ships",

  nodes: {
    /* ===================== OPENING ===================== */

    the_ships: {
      sfx: "waves",
      title: "Tulo Ka Barko",
      chapter: "One - The Ships",
      art: "covers/scenes/humabon-the_ships.jpg",
      artAlt:
        "Three carracks anchored off a tropical beach, small boats coming ashore, Visayans watching from the tree line",
      paragraphs: [
        "Humabon stands on the beach at Cebu with his advisers, and the sea has never looked so crowded. Three ships sit on the horizon unlike anything in these waters - they are too tall, too square, too full of the wrong kind of quiet. Since dawn the whole coast has been watching them the way a village watches a storm that has not decided where to land.",
        "A small boat comes ashore, and the man who steps out is not the brown-robed figure Humabon expected. He is dark-skinned, lean, and he lifts his hands in the gesture of a man who has been sent to speak before he has been sent to be seen. *Salamat sa Dios,* he says, in Malay - a trade tongue Humabon knows well enough to catch three words in four. His name is Enrique. His captain wants friendship, trade, and an audience.",
        "Behind Humabon, his brother Rajah Kulambo - who has already met the strangers and come back with a head full of opinions - urges him to accept. *Gusto nila maki-igsoon,* Kulambo says. They want to be brothers. Humabon does not answer him. He is looking at the ships, doing arithmetic he has been waiting all his life to do.",
        "His wife Humamay stands apart on the beach, near the balangay, her hands folded and her eyes on the horizon. She does not say what she thinks. She has learned that the only way to be heard in this court is to wait until the men have finished being sure.",
      ],
      choices: [
        { text: "Meet their captain today on the shore", next: "sandugo" },
        { text: "Make them wait. Show them we are not eager", next: "make_wait" },
        { text: "Refuse. Send them away", next: "refuse" },
        { text: "Consult Sinag the babaylan first", next: "sinag" },
      ],
    },

    /* ===================== KEY SCENES ===================== */

    sandugo: {
      sfx: "crowd",
      mood: "feast",
      title: "Ang Blood Compact",
      chapter: "Two - The Compact",
      art: "covers/scenes/humabon-sandugo.jpg",
      artAlt:
        "Two men - Humabon in gold, Magellan in armor - seated across from each other, a drop of blood falling into a cup of wine",
      paragraphs: [
        "They meet on the shore at noon, and Ferdinand Magellan is not what Humabon expected. He is not a big man. He is precise, weathered, with the hands of a man who has hauled rope and the eyes of a man who has read a horizon and known it would not hold. He speaks through Enrique, but he watches Humabon directly the whole time, the way you watch a man you plan to use.",
        "Humabon is doing the same thing. These strangers have cannons. They have steel. They have a king across the world who has never seen this island and will never need to. And Lapu-Lapu of Mactan, that stubborn sablan who has defied Cebu's tribute for years, has no cannon and no steel and no god except the one in the balete tree. A useful man knows a useful tool.",
        "*Pacto de sangre,* Magellan says through Enrique, and offers his wrist. Blood to blood. Humabon cuts his own palm and presses it to Magellan's, and the two men drink from one cup of wine, and the whole beach is silent. It is the most honest thing Humabon has done in a year, and he knows, even as he does it, that it is also the most useful.",
        "Humamay is watching from the tree line, very still. She does not look impressed. She looks like a woman reading a contract that has too many lines in the wrong language.",
      ],
      choices: [
        { text: "Commit fully. This is the tool you have been waiting for", next: "the_baptism" },
        { text: "Commit, but keep your own counsel", next: "the_baptism" },
        { text: "Press him to prove the cannons work first", next: "fail_cannon" },
      ],
    },

    make_wait: {
      title: "The Wait",
      chapter: "Two - The Wait",
      paragraphs: [
        "Humabon makes them wait a day. It is the smallest kind of power, and a datu learns early that the smallest is the easiest to spend, so he spends it. The ships stay out on the water. The camp on the beach sends no messengers. The whole coast holds its breath, and Humabon is content to watch his own silence do the work.",
        "When they finally meet, Magellan is more guarded. The warmth he might have offered is now a careful courtesy, the courtesy of a man who has been made to wait and has decided to remember it. He is still gracious. He is still useful. But the door Humabon might have walked through on the first day is now a window, and Humabon will have to climb through it.",
        "Humabon notes it and files it away. A man who remembers being made to wait is a man who keeps a ledger, and there is room in such a man for a partner.",
      ],
      choices: [
        { text: "Warm him. Recover the ground you lost", next: "the_baptism", item: "cold_start" },
        { text: "Let the distance stand. You will not beg", next: "the_baptism", item: "cold_start" },
        { text: "Host a grand feast to win them back", next: "fail_feast" },
      ],
    },

    refuse: {
      mood: "decision",
      title: "The Refusal",
      chapter: "Two - The Refusal",
      paragraphs: [
        "Humabon sends it back plainly: no audience, no alliance, no trade. *Ang Cebu dili magpasakop sa usa ka hari nga wala pa gyud makakita sa atong baybayon,* he says. Cebu will not bow to a king who has never seen our shore. He does it because he is proud, and because the arithmetic of the day does not yet seem to require this, and because there is a satisfaction in refusing a thing that frightens you.",
        "The ships do not leave. That is the first thing that should have told him. They anchor a little closer, and a second boat comes ashore, and this time it is not Enrique but a soldier with a banner, and the message is colder. The captain is willing to be a friend, but he is unwilling to be refused.",
        "Humabon is old enough to know he has just traded a door for a wall. The question is whether the wall is his or theirs.",
      ],
      choices: [
        { text: "Reconsider. Meet them after all", next: "the_baptism", item: "cold_start" },
        { text: "Hold the refusal. See what they do", next: "the_ultimatum" },
      ],
    },

    sinag: {
      mood: "decision",
      title: "Sinag",
      chapter: "Two - The Babaylan",
      paragraphs: [
        "Sinag the babaylan does not come to him; he goes to her, up the rise to the balete where she burns something in a cupped shell and watches the smoke instead of him. She is old in the way of the sea that does not change, and she does not stand when a rajah arrives, and Humabon has never once minded it, because she is the only person in Cebu who has never needed his permission to be right.",
        "*Ang krus usa ka pako,* she says, and the smoke bends west, then lies flat. The cross is a wedge. *Ang kanyon usa ka baba.* The cannon is a mouth. *Ayaw sila intawn kasab-an.* Do not confuse the two. She sets down the shell and looks at him, and there is no fear in her, only the flat patience of someone who has seen the same man make the same mistake a hundred times in a hundred lifetimes.",
        "*Nagpakita ka sa ako aron mangutana,* she says. You came to ask. *Apan dili ko moingon unsa ang imong buhaton.* But I will not tell you what to do. She holds up the shell, with the smoke in it. *Mahadlok ka sa saging nga sama sa gubat, o sa gubat nga sama sa saging?* Are you afraid of the omen that looks like war, or the war that looks like an omen?",
        "He leaves without her blessing and without her curse, carrying a warning he does not know whether to spend. It is the most uncomfortable thing he has been given in years, and he suspects that is the point.",
      ],
      choices: [
        { text: "Heed her. Keep the old ways alive in secret", next: "the_baptism", item: "sinag_warning" },
        { text: "Politely set the warning aside. The ships are the future", next: "the_baptism", item: "sinag_warning" },
      ],
    },

    the_baptism: {
      sfx: "gong",
      mood: "feast",
      title: "Ang Pagbunyag",
      chapter: "Three - The Baptism",
      art: "covers/scenes/humabon-the_baptism.jpg",
      artAlt:
        "A Spanish friar holding up a small Santo Nino statue before a kneeling Humabon and Juana, candles, onlookers",
      paragraphs: [
        "The baptism is held on the festival day, and the whole of Cebu turns out to watch their rajah kneel before a strange god. The priest is a thin man with a gentle voice and the patient persistence of water on stone. He holds up a small wooden image - a dark child with a crown - and Humabon kneels beside Humamay, and the water is cool on his forehead.",
        "Humabon is given the name Carlos. Humamay is given Juana. The crowd murmurs, uncertain whether to clap, and the friar smiles, and the smell of beeswax and incense is the smell of a door that is not quite a door.",
        "Humamay is sincere. That is the thing Humabon notices, even as he performs his part. Her eyes are wet, and her hands are clasped tight around the small Santo Nino image the friar has given her, and she is not looking at him or at the crowd. She is looking at the little brown child, and she is weeping, and it is not the weeping of the stage.",
        "Humabon is performing. He knows it. Juana knows it. And after the ceremony, in the private quiet of the house, she turns to him and asks, simply, *Gituohan ba nimo?* Do you believe?",
      ],
      choices: [
        { text: "Be honest with her. You believe in power, not this god", next: "juana_night" },
        { text: "Tell her you believe, and try to mean it", next: "juana_believes" },
        { text: "Improvise the Latin responses to impress the priests", next: "fail_mass" },
      ],
    },

    juana_night: {
      mood: "decision",
      title: "Juana: The Night",
      chapter: "Juana - The Night",
      art: "covers/scenes/humabon-juana_night.jpg",
      artAlt:
        "Juana alone in a nipa hut at night, holding the Santo Nino, an oil lamp, a window to the sea behind her",
      paragraphs: [
        "Juana sits alone with the Santo Nino in the quiet of the nipa hut, the oil lamp low, the sea a long silver breath beyond the window. She does not cry now. She has done that. Now she is simply holding the small dark child in her lap and looking at it the way you look at something you have decided to keep.",
        "She knows her husband is using this faith. She has always known. Carlos-Humabon kneels when there are witnesses and calculates when there are not, and she loves him the way a woman loves a clever man, which is to say she loves him and she does not trust him in the same breath.",
        "But the new god has given her something real. She does not know the vocabulary for it. She only knows that when she holds this image, the fear in her chest loosens its grip, and that she has never once been given that by the old gods, who are older and much less kind to women.",
        "She is not naive. She is not a trophy. She is a woman deciding, in a room with no witnesses, what she believes, and it is the most dangerous thing she can do in this court, and she does it anyway.",
      ],
      choices: [
        { text: "Let the faith be real, and let it change your choices", next: "the_ultimatum", item: "juana_believes" },
        { text: "Keep the faith private, and keep your husband's counsel", next: "the_ultimatum" },
        { text: "Use it. Let the friar believe he has a convert", next: "the_ultimatum", item: "purposely_convert" },
      ],
    },

    juana_believes: {
      title: "Juana: The Believer",
      chapter: "Juana - The Believer",
      paragraphs: [
        "Juana nods at her husband's answer and does not press further. She has heard him say he believes, and she has heard it the way you hear a coin fall in a dry well, and she decides, this night, to take the faith on her own terms. That is the whole of it.",
        "She will not make him believe. She will not waste her life trying. But she will hold this courtyard the way she holds the Santo Nino, and she will let the small brown child teach her what the men around her have never been able to: how to be powerful without being cruel.",
        "When the men begin to speak of the expedition against Mactan, she is there, listening, and for the first time she is not a woman watching a contract - she is a woman deciding whether she will sign it.",
      ],
      choices: [
        { text: "Let the faith be real, and let it change your choices", next: "the_ultimatum", item: "juana_believes" },
        { text: "Keep it private. The court is not ready", next: "the_ultimatum" },
        { text: "Use it. Let the friar believe he has a convert", next: "the_ultimatum", item: "purposely_convert" },
      ],
    },

    the_ultimatum: {
      mood: "tense",
      title: "Ang Ultimatum",
      chapter: "Four - The Ultimatum",
      paragraphs: [
        "Magellan asks Humabon, in the careful voice of a man who has decided he is the one giving orders, to demand that Lapu-Lapu of Mactan submit. It is phrased as a favor. It is not a favor. *Ang Mactan kinahanglan mosunod,* Magellan says through Enrique. Mactan must kneel, and Cebu, having knelt, will be seen to make others kneel.",
        "Humabon sends the message across the strait. The reply comes back within a day, carried by a runner who will not meet anyone's eyes, and it is exactly the line Humabon had feared. *Dili ko moyukbo sa hari nga wala nako kaila, ni magsimba sa dios kansang mga mensahero moabot uban sa mga kanyon.* I will not bow to a king I have never met, nor worship a god whose messengers arrive with cannons.",
        "Humabon reads it twice. He has known Lapu-Lapu as a rival for years, has traded insults and tribute and occasionally fish with him, and he recognizes the voice. It is not the voice of a fool. It is the voice of a man who has done the same arithmetic and refused the answer.",
        "Now Humabon has to choose what kind of datu he is, with the ships behind him and the strait ahead and his own name on a contract he is not sure he wants to keep.",
      ],
      choices: [
        { text: "Push for war. The ships will handle Mactan", next: "the_night_before" },
        { text: "Negotiate quietly. Gain time", next: "the_night_before" },
        { text: "Warn Lapu-Lapu privately", next: "warn_lapu" },
        { text: "Dictate a long letter to the King of Spain", next: "fail_letter" },
      ],
    },

    warn_lapu: {
      mood: "decision",
      title: "The Warning",
      chapter: "Four - The Warning",
      paragraphs: [
        "Humabon sends his most trusted man across the strait at dusk, with no banner and no name, a quiet messenger to a rival he has decided he does not want to see dead. It is the riskiest thing he has done all week, and he does it because he has begun to suspect that he is not the one steering these ships.",
        "The messenger returns with a single line, old and carved like a warning set in stone. *Nan, ayaw pagbarug uban kaniya kung mohunong ang pagsulod sa dagat.* Then do not stand with him when the tide goes out. Humabon does not know what it means, and he knows, with the cold certainty of a man who has read too many omens, that he will find out.",
        "He has warned Lapu-Lapu. That is a fact now, and a fact is a thing you can spend. He only hopes he does not have to spend it against himself.",
      ],
      choices: [
        { text: "Turn to the feast, but keep the warning close", next: "the_night_before", item: "warned_lapulapu" },
        { text: "Send word to Mactan that you will not join the landing", next: "the_night_before", item: "warned_lapulapu" },
      ],
    },

    the_night_before: {
      sfx: "crowd",
      mood: "feast",
      title: "Ang Gabii Sa Wala Pa",
      chapter: "Five - The Night Before",
      art: "covers/scenes/humabon-the_night_before.jpg",
      artAlt:
        "A beach feast at dusk, Spanish and Visayan figures around a fire, Magellan gesturing confidently, Humabon watching carefully",
      paragraphs: [
        "The feast is on the beach, and the fire is high, and for one long evening Cebu and the strangers are the same people sharing the same tuba. Magellan is in high spirits, confident the way only a man who has never been wrong about a horizon can be. He will land at dawn, he says, with a small force, and demonstrate what European power means. He does not need Cebu's warriors. He asks Humabon only to watch from the boats.",
        "Humabon's advisers split like the two halves of a coconut. Some smell humiliation coming - a small force, a reef, a low tide, and the most stubborn datu in the Visayas waiting on the sand. Some want to join the fight and take their share of the glory. Some want to sail away now, tonight, before the name of this day is written.",
        "Juana is at his elbow, and she does not speak of faith or of ships. She speaks of him. *Unsay imong buhaton?* she asks. What will you do? It is the only question that matters, and the fire crackles, and Magellan raises a cup, and the strait waits.",
      ],
      choices: [
        { text: "Join the fight. Take your share of what comes", next: "the_battle", item: "humabon_joins" },
        { text: "Hold back. Watch from the boats", next: "the_battle", item: "humabon_watches" },
        { text: "Sail away now. Preserve your people", next: "the_battle", item: "humabon_flees" },
        { text: "Send warriors to help, but stay on the shore", next: "the_battle", item: "humabon_helps" },
      ],
    },

    the_battle: {
      sfx: "arrow",
      mood: "battle",
      title: "April 27, 1521",
      chapter: "Six - The Battle",
      art: "covers/scenes/humabon-the_battle.jpg",
      artAlt:
        "A chaos of armored men wading through shallow surf, spears and kampilan, warships in the background, seen from a distance in Humabon's boat",
      paragraphs: [
        "From the boats, or from the shore, or from further out if he has chosen to flee, Humabon watches the morning happen the way a man watches a hinge he knew would break. The Spanish go over the side into chest-high water. The sun comes up. They wade, and the tide goes out, and the water that was deep enough to float a ship is now shallow enough to let a man stand and be surrounded.",
        "He watches them bog down in the shallows, the armor that made them invincible on a deck become the thing that makes them helpless in the sand. He watches the bamboo lances find the legs that have no armor. And he watches the man in the center, Magellan, the one who was so confident last night, go down under a press of spears.",
        "The fight is over in a way no one predicted. The smoke drifts. The boats that were to carry them out are too far, and the men who were to win are dying in knee-deep water in front of a man who is still calculating, still deciding, still holding his answer.",
        "Humabon has a few minutes. Then it is morning, and the name of this day is fixed, and he has to choose with the blood still warm.",
      ],
      choices: [
        { text: "Send warriors to rescue the Spanish", next: "aftermath", item: "humabon_helped_landing" },
        { text: "Hold position and watch", next: "aftermath", item: "humabon_held" },
        { text: "Flee with your household before it spreads", next: "aftermath" },
        { text: "Use the chaos to attack Lapu-Lapu", next: "aftermath" },
      ],
    },

    /* ===================== ENDINGS ===================== */

    aftermath: {
      title: "Aftermath",
      chapter: "Ending",
      paragraphs: [
        "The survivors of the Spanish landing drag themselves out of the shallows onto the beach, armor dented, pride shattered. Some of them cannot stand. Some of them are already watching the sea. The interpreter Enrique, the man who speaks every language and belongs to none, is free now, and he walks to the water's edge and does not look back.",
        "The surviving captains - Barbosa, Serrano - are trying to take control of the expedition, and neither of them has the presence to do it. The ships are out there. The strait is quiet. And Humabon stands on the shore of a Cebu that is no longer quite his, holding the name Carlos and a loyalty he has not yet decided how to spend.",
        "Juana has come down to the beach, and she is watching him with the Santo Nino held to her chest, and the fire behind them is going out.",
      ],
      choices: [
        { text: "Absorb the survivors, take the goods, become the strongest datu", next: "ending_victor" },
        { text: "Keep the faith, build the church, rule with the cross", next: "ending_convert" },
        { text: "Load the household and sail south", next: "ending_survivor" },
        { text: "Take your warriors and try to save Magellan", next: "ending_widower" },
        { text: "Hold to Sinag's oath and rule as the hidden old way", next: "ending_oath", requires: "sinag_warning" },
        { text: "Land between the forces and offer the Spanish safe conduct", next: "ending_warning", requires: "warned_lapulapu" },
        { text: "Attack Lapu-Lapu's flank yourself", next: "ending_last_datu" },
      ],
    },

    ending_victor: {
      title: "Ang Nagdaug",
      chapter: "Ending",
      art: "covers/endings/humabon-e1_victor.jpg",
      artAlt:
        "An old datu alone on a throne-like chair on a veranda, looking out at a busy harbor under his control",
      paragraphs: [
        "Humabon holds back. It is not cowardice; it is the clearest calculation he has made in his life. Magellan dies in the shallows, and the surviving Spanish, kingless and leaderless and a long way from home, have nowhere to go but into Cebu's protection. Humabon absorbs their trade goods, takes the survivors under his roof as advisers, and within a year is the most powerful datu in the Visayas.",
        "He wins. The harbor fills. The tribute from the lesser datus flows in. The Spanish who remain know they exist at his pleasure, and they are grateful, and grateful men are useful men.",
        "And in the private quiet of his veranda, alone, watching the mast-tops of the ships he now half-owns, he knows the one thing he will never say. He sent a man to his death after sharing blood with him. He shared a cup with Magellan and then let the water take him, and he did it because it was the useful thing, and it was.",
        "The Santo Nino stays on Juana's altar. He does not pray to it. He keeps it, because you do not throw away a tool that still works, and because some debts are better paid by keeping the evidence of them.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The Victor",
        art: "covers/endings/humabon-e1_victor.jpg",
        recap: "Humabon held back, let Magellan die, and became the strongest datu in the Visayas.",
        hint: "Sometimes the winning move is to not be the one on the beach. Let the tide do the work.",
      },
    },

    ending_convert: {
      title: "Ang Kinabig",
      chapter: "Ending",
      art: "covers/endings/humabon-e2_convert.jpg",
      artAlt:
        "A small wooden church in a Visayan village, Juana lighting a candle, Humabon standing behind her in the doorway",
      paragraphs: [
        "It is Juana who does it, in the end. She does not argue, she does not persuade, she only keeps praying, and Humabon watches her, and over the weeks that follow, the faith she holds begins to look less like a thing she borrowed and more like a thing she was always going to find.",
        "He tries to save Magellan at the last moment. It is the one gesture he makes that is not calculated, and it fails, because Magellan is already beyond it when Humabon's warriors reach the shallows. He holds the body for a moment, and then he lets it go, and something in him goes with it.",
        "After the battle he keeps the faith, builds the first church in Cebu, and rules with the cross more than the cannon. The Spanish histories will call him the good king, a footnote, a convert, a man who was useful.",
        "And the traditional datus, the ones who never knelt, the ones who kept the old gods in the balete, look at him and see a puppet. He loses their loyalty to keep a loyalty he is not sure he has. Juana stays. They live out their lives in a Cebu that is no longer fully theirs, in a church that is, and that is the whole of it.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The Convert",
        art: "covers/endings/humabon-e2_convert.jpg",
        recap: "Through Juana, Humabon truly converted. He built a church and lost the old datus.",
        hint: "Juana's faith is real. If you let it change you, it costs you something worth knowing.",
      },
    },

    ending_survivor: {
      title: "Ang Naluwas",
      chapter: "Ending",
      art: "covers/endings/humabon-e3_survivor.jpg",
      artAlt:
        "A small outrigger sailing away from a burning coastal village at sunrise",
      paragraphs: [
        "Humabon sees the battle turning the way a man sees a tide turn - too late, and all at once. He makes the only calculation left: he loads Juana and his household onto a boat and sails south before the final charge. It is the one decision he makes as a father and a husband rather than a datu, and he lives to regret it, because the two have never been separable in his position.",
        "He survives. That is what he gets. He loses Cebu, loses the alliance, loses face, and the datus who stay elect a new leader by the time the smoke clears. The Spanish who survive the beach are as much strangers to him now as they were on the first day.",
        "He dies years later on a small island, unknown, telling his grandchildren a story about three ships. They do not believe him. Of course they do not. He is an old man on a small island, and the story is too big for the room he tells it in.",
        "He keeps a stopwatch in his head for the rest of his life: the six days, the one miscalculation, the tide going out. He will tell it to his grandchildren exactly a hundred times, and none of them will believe it, and he will love them for not believing it, because it is the only mercy he has left.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - The Survivor",
        art: "covers/endings/humabon-e3_survivor.jpg",
        recap: "Humabon fled before the end and lost everything but his life.",
        hint: "There is a road that preserves your people and costs you your name. It is open at the feast.",
      },
    },

    ending_widower: {
      title: "Ang Balo",
      chapter: "Ending",
      art: "covers/endings/humabon-e4_widower.jpg",
      artAlt:
        "Humabon kneeling in the rain over a woman's body on a beach, a Santo Nino figure half-buried in the sand nearby",
      paragraphs: [
        "Humabon commits his warriors to save Magellan. It almost works - they pull the body out of the shallows, but Magellan is already gone, and the arm that Humabon had clasped in the blood compact is cold and still. He did not save the man. He saved the corpse.",
        "In the retreat, the chaos, the arrows that are no one's and everyone's, Juana comes down to the beach to watch, as she always did, and a stray arrow takes her. She does not cry out. She simply folds, and Humabon is there, and he holds her, and the Santo Nino falls from her hands into the sand.",
        "The Spanish sail away. Humabon keeps Cebu, as he always would, and builds the church, as he had promised, and places the Santo Nino on Juana's grave. He rules fifteen more years. He never smiles again. It is not that he cannot; it is that he has decided there is no longer anything worth smiling at.",
        "He has become the most powerful datu in the Visayas and the poorest man on the island at the same moment, and he does not know which one the histories will remember. He only knows he would trade all of it to have her ask him once more, *Gituohan ba nimo?*",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - The Widower",
        art: "covers/endings/humabon-e4_widower.jpg",
        recap: "He tried to save Magellan and lost Juana to a stray arrow.",
        hint: "Committing to the rescue buys Magellan's corpse and costs you what the ships cannot give back.",
      },
    },

    ending_oath: {
      title: "Ang Panumpa",
      chapter: "Ending",
      art: "covers/endings/humabon-e5_oath.jpg",
      artAlt:
        "A dim room with an anito figure half-hidden behind a wooden cross, candlelight, a child listening in the shadows",
      paragraphs: [
        "Humabon heeds Sinag. It is the one thing he does all week that is not a calculation, which is precisely why it is the one that lasts. He is baptized publicly - that is the door, and he needs the door - but he swears privately, on the old anito in the back room, that he will keep the old ways alive. It is not a lie. It is the first oath he has taken in his own name since he was a boy.",
        "During the battle he does not intervene for either side. He watches the whole sorry act unfold from his boat, and he lets it happen, and he is not proud of it, and he is alive because of it.",
        "Afterward he rules Cebu for decades, playing successive Spanish expeditions against each other, learning their languages and their feuds and their weaknesses, the way the old datus learned the tides. And in a back room of his house, behind a hanging, the old chants are taught to chosen children. The chants are not for the Spanish. They are for after.",
        "Three hundred and thirty-three years later, the same chants survive as lullabies sung by mothers who do not know what the words mean. Sinag's warning, kept. The diwata's promise, passed on. Humabon, who bet on the cross and lost, kept the old thing alive, and that is the only bet he ever won.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - The Oath",
        art: "covers/endings/humabon-e5_oath.jpg",
        recap: "Humabon kept Sinag's oath, and the old chants survived for three centuries.",
        hint: "The babaylan's warning is a door, not a wall. Heed it and you may keep what the ships would take.",
      },
    },

    ending_warning: {
      title: "Ang Pasidaan",
      chapter: "Ending",
      art: "covers/endings/humabon-e6_warning.jpg",
      artAlt:
        "Two datus - one in gold Visayan regalia, one in simpler Mactan dress - sharing a coconut cup on the beach, a single galleon sailing away on the horizon",
      paragraphs: [
        "Humabon warned Lapu-Lapu. That is the fact he carries into the morning like a stone in his pocket, and when the tide goes out and the battle turns exactly as the warning promised, he does the thing that will be the only thing he is remembered for: he lands between the two forces with his warriors and offers the surviving Spanish safe conduct to their ships, in exchange for their immediate departure and a promise that no more ships return to Mactan.",
        "The Spanish agree. They have no captains left to argue, and the water is still shallow, and the men who are alive are the ones who know better than to argue with a man holding a beach and a strait. They sail away. Mactan stands. The promise holds.",
        "Humabon does not become the most powerful datu. That is the other thing he discovers: by warning Lapu-Lapu and letting fire decide the morning, he has spent the thing that made him powerful, and in its place he has bought something no datu has had in a generation. He has bought the trust of the other datus.",
        "Years later, Humabon and Lapu-Lapu sit on the beach together and share tuba, and a single Spanish galleon sails past on the horizon without stopping. Neither of them says anything about it. They do not have to. The strait is theirs again.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - The Warning",
        art: "covers/endings/humabon-e6_warning.jpg",
        recap: "Humabon warned Lapu-Lapu and brokered safe conduct. He won trust instead of power.",
        hint: "The reply from Mactan is a key. Use it at the shore and you may become the datu the others trust.",
      },
    },

    ending_last_datu: {
      title: "Ang Ulahing Datu",
      chapter: "Ending",
      art: "covers/endings/humabon-e7_last_datu.jpg",
      artAlt:
        "A fallen kampilan on wet sand at dawn, the tide coming in",
      paragraphs: [
        "Humabon makes the desperate move. He has decided that Magellan's death is his opening, that he can take Lapu-Lapu's flank in the confusion and settle two accounts with one tide. It is the gamble of a man who has forgotten that the tide belongs to no one.",
        "It fails catastrophically. The confusion is not his to shape. Lapu-Lapu's warriors are not where he predicted, the strait is not where he predicted, and by the time the sun is high, both Magellan and Humabon lie on the same beach, the victor and the man who bet on him, side by side in the sand.",
        "Cebu collapses into a succession crisis within the month. Juana takes her children into the mountains, where she teaches them the chants and the names and the old ways, the only inheritance that will not be burned. The Spanish come back forty-four years later with Legazpi, and they find no one who remembers Rajah Humabon except as a cautionary tale told to children who do not believe it.",
        "The Santo Nino survives in a farmer's hut, wrapped in cloth, because the farmer does not know what it is and knows only that a woman gave it to him once and told him to keep it. The image outlives the kingdom. It always does. It is the small, dark, patient thing that does not need a throne to be worshipped.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - The Last Datu",
        art: "covers/endings/humabon-e7_last_datu.jpg",
        recap: "Humabon attacked Lapu-Lapu's flank and died on the same beach as Magellan.",
        hint: "A desperate flank attack after a climactic battle is the move of a man who has run out of other ones.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_cannon: {
      sfx: "cannon",
      title: "Ang Cannon Salute",
      chapter: "FAIL",
      paragraphs: [
        "Humabon, deciding to impress the captain on the first day, orders a salute from every bronze cannon in the barangay. It is a sound idea. There are three bronze cannons. They were cast by his grandfather, they have not been fired in a generation, and the men who man them have watched the strangers fire their own guns all morning and are eager to match it.",
        "The gunners overcharge. The first cannon rings out, the second follows, and the third - the grandest - takes the muzzle off clean, and the village palisade of bamboo catches fire in a single bright sheet. The Spanish, alarmed, scramble for their firearms. The beach goes from a diplomatic meeting to a field of panic in about four seconds.",
        "Magellan, to his credit, does not open fire. He gives his men the sharp command to stand down, and he looks at the burning palisade, and he looks at Humabon, and then he looks back at the fire. He does not say anything. He does not need to.",
        "For the rest of the negotiations, Magellan speaks slowly, and uses small words, and points at things with an open palm, the way you speak to a child or to a man who has just set his own house on fire in front of a visitor.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Cannon Salute",
        art: "covers/endings/humabon-f1_cannon.jpg",
        recap: "Humabon saluted with cannons and burned his own palisade. Magellan used small words after.",
        hint: "Do not show off the cannons before you have checked the powder. Some first impressions are irreversible.",
        retry: "sandugo",
      },
    },

    fail_feast: {
      title: "Ang Pist",
      chapter: "FAIL",
      paragraphs: [
        "Humabon hosts a massive feast to impress the visitors, and the visitors are impressed. The tuba flows. The kinilaw is excellent. By the third hour somebody has brought out a gong and somebody else has brought out a kudyapi, and the whole camp is in that particular mood where nothing is a problem yet and everything is about to be.",
        "Then one of Magellan's captains, red-faced and cheerful, challenges Lapu-Lapu's envoy - who happens to be present, because Cebu and Mactan have traded insults and fish for years and a feast is a good place to do both - to a fistfight. The envoy accepts. It is a short, confused, and entirely undignified affair. Someone's cousin loses a tooth.",
        "The alliance is delayed by three days. The captain who threw the punch spends most of them apologizing to Magellan in the rain. And Magellan, in his journal, writes that the Cebuanos are, quote, 'cheerful but ungovernable,' which Humabon will find out later only because a Spanish clerk tells him, and only because the clerk thinks it is a compliment.",
        "It is not a fatal incident. It is simply humiliating, and humiliation is the currency Humabon has been spending all week.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Pist",
        art: "covers/endings/humabon-f2_feast.jpg",
        recap: "The feast was great until a fistfight cost a tooth and three days.",
        hint: "A feast with both your rival's envoy and the visiting captains under the same roof of tuba is a calculation.",
        retry: "make_wait",
      },
    },

    fail_mass: {
      title: "Ang Latin Mass",
      chapter: "FAIL",
      paragraphs: [
        "At the baptism, Humabon decides he will not be outdone. The priest is a stranger, the prayers are in a tongue no one in Cebu can follow, and Humabon intends to respond in the same words, to show that he is as clever as the brown-robed man who has been talking about souls all day. He has not practiced. He has only overheard.",
        "What he overheard, in Pigafetta's phrasebook, was the wedding ceremony - the vows a man says to a bride, the only Latin in the book that comes with a clear sense of commitment. Humabon, standing before the priest and the whole of Cebu and the entire Spanish fleet, delivers the marriage vows. To Magellan. Who is standing beside him.",
        "The priest goes very still. Juana, behind Humabon, makes a sound that could be weeping or laughter. It is mostly laughter. The bishop is not amused. Magellan, to his endless credit, says nothing, though he does spend the rest of the ceremony looking at Humabon the way a man looks at a gift he has been given and is not sure he wants.",
        "The alliance proceeds. But Humabon's Spanish nickname, for the rest of the voyage, is 'Carlos la Esposa.' Carlos the Wife. He does not know why the Spanish keep snickering. He is too proud to ask.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Latin Mass",
        art: "covers/endings/humabon-f3_mass.jpg",
        recap: "Humabon recited the marriage vows to Magellan at the baptism. Juana mostly laughed.",
        hint: "Do not improvise Latin you have only overheard. The wedding vows are in the phrasebook.",
        retry: "the_baptism",
      },
    },

    fail_letter: {
      title: "Ang Taas Nga Sulat",
      chapter: "FAIL",
      paragraphs: [
        "Humabon, deciding he will not be outdone in diplomacy, dictates a letter to the King of Spain. This is, in itself, a reasonable ambition. The execution is where it goes wrong.",
        "He dictates, through Pigafetta, a ten-page letter. A full genealogy of Cebu's datus, going back to a great-grandfather whose name he is not entirely sure of. The exact terms of trade he will accept, down to the number of bolts of cloth per ton of beeswax. A recipe for kinilaw, because he was proud of it and because he thought the king might enjoy it. And, in the margin, a brief note asking whether the King of Spain would like to buy a pearl.",
        "It takes two days. Two days out of a six-day window, spent on parchment and ink and a genealogy that only he cares about.",
        "Magellan dies before it is sent. Pigafetta loses it on the voyage home - it goes overboard with a chest, or it is left in a harbor, or it is simply forgotten, and no one ever reads it. And Humabon spends two days of the only six he had on a letter to a king who will never know he wrote it.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Taas Nga Sulat",
        art: "covers/endings/humabon-f4_letter.jpg",
        recap: "Humabon spent two days on a ten-page letter to a king who never read it.",
        hint: "Do not write to the king when you have a window of six days. The window is the thing that matters.",
        retry: "the_ultimatum",
      },
    },
  },
};

/* ==========================================================================
   Story nine - Ang Tigsulat: The Chronicler's Voyage
   Fourth and final POV of the Mactan saga, played as Antonio Pigafetta, the
   Venetian scholar who wrote it all down. 1521, aboard the armada and on the
   beach at Mactan. Uses the same saga / series string so it groups with the
   other three Mactan stories. Carries a secret saga-finale ending (E7).
   ========================================================================== */

const PIGAFETTA = {
  id: "pigafetta",
  title: "Ang Tigsulat: The Chronicler's Voyage",
  saga: "The Battle of Mactan, 1521",
  series: "The Battle of Mactan, 1521",
  seriesOrder: 4,
  sagaName: "Antonio Pigafetta",
  portrait: "pigafetta",
  sagaInitials: "AP",
  tagline: "He was the only one who wrote it all down.",
  blurb:
    "Antonio Pigafetta, a young Venetian scholar, sails with Magellan to the edge of the known world. He watches a battle he cannot stop and writes the story that will outlive every king, datu, and captain on the beach.",
  cover: "covers/pigafetta.jpg",
  accent: "#c9a876",
  estimatedMinutes: 12,
  tags: ["Historical", "Filipino", "Mactan Saga", "11 endings", "12 min read"],
  start: "landfall",

  nodes: {
    /* ===================== OPENING ===================== */

    landfall: {
      sfx: "quill",
      title: "The Known World's Edge",
      chapter: "One - The Edge",
      art: "covers/scenes/pigafetta-landfall.jpg",
      artAlt:
        "Three carracks at anchor off a green tropical coast at dawn, small boats approaching the shore",
      paragraphs: [
        "Pigafetta stands on the deck of the Trinidad and writes, because that is what he does, that is what he is: *After so many months of water, mountains. Men the color of our own Venetian sun.* The Pacific has been crossed. The world has not ended, and that is the strangest thing of all, because everyone aboard was certain it would.",
        "They sighted Samar, then Limasawa, then Cebu, and now the ships ride at anchor off a green coast that smells of fruit and woodsmoke and a warmth he had forgotten the sea could hide. It is the first land in months that is not the deck under his feet.",
        "Enrique, the interpreter, finds him at the rail. The captain wants Pigafetta present at the first meeting with the local rajah - because, Enrique says, with a flicker of a smile, *the man who writes everything should see everything.* Enrique is from these regions, Pigafetta has come to suspect, though he was taken young and will not speak of it.",
        "Pigafetta fingers his journal. He has a choice, and he has been at sea long enough to know that the small choices are the ones that shape what you become.",
      ],
      choices: [
        { text: "Attend the meeting in your finest clothes", next: "first_contact" },
        { text: "Bring your journal - write everything", next: "first_contact", item: "journal" },
        { text: "Walk among the local people first, alone", next: "wander" },
        { text: "Stay aboard and sketch the coast", next: "sketch" },
      ],
    },

    /* ===================== KEY SCENES ===================== */

    first_contact: {
      title: "The Sandugo",
      chapter: "Two - First Contact",
      art: "covers/scenes/pigafetta-first_contact.jpg",
      artAlt:
        "Two groups on a beach - Visayan datus in gold and Spanish soldiers in partial armor - facing each other with gifts laid out",
      paragraphs: [
        "The beach at Cebu is a stage, and everyone on it knows it. The Visayan datus are in gold and woven cloth, and their faces are not the faces of people who have never seen strangers. They have seen strangers. They are deciding what these ones are worth. Magellan, in polished armor that must be misery in this heat, presents himself with the gravity of a man who intends to be remembered.",
        "Through Enrique, the meeting proceeds. Pigafetta watches Rajah Humabon - *a king who weighs every gift for its weight in power.* Magellan offers friendship and a god. Humabon offers an alliance and a harbor. Each of them is smiling with eyes that are not smiling, and Pigafetta writes all of it down. The two men cut their palms and drink from a single cup of wine, and the beach is silent, and Pigafetta thinks, *this is the hinge.*",
        "At the edge of the crowd, separate from the court, stands an old woman in a dark robe. She is not looking at Magellan. She is looking at Pigafetta, and she has been looking at him the whole time.",
        "The blood compact is done. The wine is passed. The next hours are his to spend.",
      ],
      choices: [
        { text: "Drink the blood compact fully", next: "the_baptism" },
        { text: "Hesitate, and let yourself be seen hesitating", next: "the_baptism" },
        { text: "Ask to see the babaylan at the edge of the crowd", next: "sinag_meeting" },
        { text: "Ask Enrique about Humabon, quietly", next: "the_baptism" },
        { text: "Greet the court with your handwritten phrasebook", next: "fail_phrasebook" },
      ],
    },

    sinag_meeting: {
      title: "Sinag",
      chapter: "Two - The Babaylan",
      art: "covers/scenes/pigafetta-sinag_meeting.jpg",
      artAlt:
        "An elderly babaylan in a dark robe pressing a small carved figure into a young European scholar's hand under a balete tree at twilight",
      paragraphs: [
        "Pigafetta breaks away from the court and walks to the edge of the crowd, and the old woman in the dark robe does not move to meet him; she lets him come. She is older than anything he has language for, and she is watching him the way a person watches a bird that has flown to the wrong window.",
        "She speaks in Visayan, and Enrique, summoned reluctantly, translates only part of it. *You are the only one here who will remember,* she says, and then, lower, *Write it true.* She presses a small carved figure - an anito, he will learn, a little guardian - into his palm. It is worn smooth and warm, and it is not a gift he knows how to hold.",
        "She says more - a whole sentence, urgent - and Enrique does not translate it. *She will not say it,* Enrique says flatly. *It is not for me to say.* Pigafetta takes out his journal and writes the sounds down phonetically, the way you catch a bird in your hand, uncertain whether you have it.",
        "She watches him write, and when he looks up she is gone, leaving only the cool carved figure and a sentence in his notebook in a language he cannot read, in a hand that is not his, and the certainty that he was meant to keep both.",
      ],
      choices: [
        { text: "Keep the anito, and copy the words into the journal", next: "the_baptism", item: "anito_charm, sinag_words" },
        { text: "Politely return the anito, but keep the words", next: "the_baptism", item: "sinag_words" },
      ],
    },

    wander: {
      title: "The Barangay",
      chapter: "Two - The Walk",
      paragraphs: [
        "Pigafetta walks through the barangay alone, and it is the first time in months he has been a man rather than a member of an expedition. Children follow him, bold and laughing, tugging at his sleeve and his beard. He has been feared and studied and stared at; he has not, in a very long time, been *tugged.*",
        "He sees a great balete tree at the heart of the village, its roots like ropes from a ship he cannot see. He sees a paraw being built, the frame curving in a way that would make a Venetian shipwright weep. He sees women weaving, their hands moving with a precision that makes him think, *there is a mathematics here, and no one has written it down.*",
        "A girl asks him, in broken Spanish, why the men wear so much metal in such heat. He opens his mouth to answer - and finds he has no good answer. The armor is for a kind of war he cannot explain to a girl who lives in a place where the sea is the only wall.",
        "He has been here an afternoon, and he knows, with a certainty that will not leave him, that he has never seen anything that good. It will not be the last time he thinks this.",
      ],
      choices: [
        { text: "Sketch the balete and the paraw, to keep for always", next: "the_baptism", item: "cartographer_eye" },
        { text: "Just sit and be a person among them for a while", next: "the_baptism" },
      ],
    },

    sketch: {
      title: "The Cartographer's Eye",
      chapter: "Two - The Sketch",
      paragraphs: [
        "Pigafetta goes ashore to draw the coast, the boats, the plants, and for a few hours he is not a courtier or a chronicler or a frightened man on a ship he does not fully trust. He is a hand on paper, and the paper is the only country he has ever truly belonged to.",
        "He draws the curve of the beach, the outriggers, the fronds he does not know the names of. He is so absorbed that a Spanish landing party comes looking for him and finds him crouched by a rock with a charcoal stick, and they assume he is lost. He is not lost. He has been found, which is worse.",
        "They march him back to the beach. He ignores them. In his mind he is already labeling the leaves, the tides, the way the land lies against the water. It is the closest he will come all voyage to the thing he actually wanted, which is to understand the shape of the world.",
        "The captain does not speak to him for a day, but the drawing survives, and it will survive longer than the captain.",
      ],
      choices: [
        { text: "Keep drawing everything you can, and keep the sketches", next: "the_baptism", item: "cartographer_eye" },
        { text: "Finish the sketch and rejoin the expedition properly", next: "the_baptism" },
        { text: "Stay to sketch a new species of banana", next: "fail_sketch_banana" },
      ],
    },

    the_baptism: {
      title: "The Baptism",
      chapter: "Three - The Baptism",
      art: "covers/scenes/pigafetta-the_baptism.jpg",
      artAlt:
        "A friar holding up the Santo Nino before kneeling Humabon and Juana, candlelight, onlookers",
      paragraphs: [
        "The baptism of Humabon and Humamay - now Carlos and Juana - is held before the whole court, and Pigafetta is there with his journal, sketching the moment. The friar holds up a little dark image, the Santo Nino, and Juana receives it with what looks, to Pigafetta's eye, like genuine devotion. He has seen a hundred conversions. He has never seen a woman weep over a piece of painted wood and mean it.",
        "Magellan weeps. It is a thing Pigafetta will write down and then cross out and then write again, because it is true and because no one will believe it. The captain who has sailed through a mutiny and a strait and a sea the size of a world is crying at a baptism.",
        "But Humabon is not weeping. Pigafetta watches him through the candle smoke, and Humabon is not even pretending to weep. He is doing arithmetic. He is weighing, and there is no cruelty in it, only the habit of a man who has spent a lifetime counting.",
        "Pigafetta has a pen in his hand and the whole day in front of him, and he must decide what to hold on to.",
      ],
      choices: [
        { text: "Record it honestly - the weeping and the arithmetic both", next: "journal_night" },
        { text: "Sketch the ceremony, and let the record be kind", next: "journal_night" },
      ],
    },

    journal_night: {
      sfx: "page",
      title: "The Journal, by Lantern",
      chapter: "Four - The Chronicler",
      paragraphs: [
        "Pigafetta sits alone in the cabin by lantern light, the ink-stained pages of his journal spread before him, and he reads back over everything he has written: the mutiny, the strait, the months of water, and now the beach, the blood compact, the weeping captain and the calculating rajah and the old woman in the dark robe who told him to write it true.",
        "He has spent his whole life wanting to be the man who remembers. Now that he is here, at the edge of the world, he understands that remembering is not the same as choosing. Anyone can remember. The question is what you do with what you remember.",
        "He sits in the rocking lantern light, a young man from Vicenza, a Knight of Rhodes, a Catholic who takes his faith seriously and who has, in the past few weeks, trembled to call it the only truth. He has a decision to make, and it will be the one the rest of his life is built on.",
        "He dips the pen. He is ready to write.",
      ],
      choices: [
        { text: "Be faithful to the Crown", next: "the_ultimatum", item: "chronicle_crown" },
        { text: "Be faithful to the truth", next: "the_ultimatum", item: "chronicle_truth" },
        { text: "Be faithful to the people you have met", next: "the_ultimatum", item: "chronicle_people" },
        { text: "Be faithful to God", next: "the_ultimatum", item: "chronicle_god" },
        { text: "Write the whole journal in Venetian dialect", next: "fail_venetian" },
      ],
    },

    the_ultimatum: {
      title: "The Ultimatum",
      chapter: "Five - The Ultimatum",
      paragraphs: [
        "Magellan, emboldened by the conversion of Cebu, sends word to Lapu-Lapu of Mactan demanding submission. Pigafetta is present, the scribe and the witness, when the reply comes back across the water, and it is carried by a runner whose face gives nothing away.",
        "*Dili ko moyukbo sa hari nga wala nako kaila, ni magsimba sa dios kansang mga mensahero moabot uban sa mga kanyon.* I will not bow to a king I have never met, nor worship a god whose messengers arrive with cannons. The line is read, and the room is quiet, and Magellan laughs. A short, dismissive laugh. The laugh of a man who has never been wrong about a horizon.",
        "Pigafetta does not laugh. He has read the line twice in his head, and he understands that the man who wrote it has made the same calculation Magellan has, and arrived at the opposite answer. That is not defiance. That is a mirror.",
        "The room waits. Pigafetta is only a scholar, and what he says next may cost him everything, or nothing, or the thing he cannot yet name.",
      ],
      choices: [
        { text: "Say nothing. You are a scribe, not a voice", next: "the_night_before" },
        { text: "Warn Magellan quietly, in private", next: "the_night_before" },
        { text: "Speak against the expedition publicly", next: "the_night_before" },
        { text: "Try to send a warning to Mactan over the water", next: "warn_mactan" },
      ],
    },

    warn_mactan: {
      title: "The Second Warning",
      chapter: "Five - The Warning to Mactan",
      paragraphs: [
        "Pigafetta does what no member of the expedition will do: he finds a trusted Cebuano fisherman and asks him to row a message to Mactan. It is treason, or mercy, and he cannot tell which, and he does it anyway because the man who wrote the reply to Magellan deserves to know what is coming.",
        "The message is simple: the captain will land by force at dawn. There will be sixty men. The boats will pound the shore. He writes it in the few words of Cebuano he has so painstakingly collected, and the fisherman reads it, and nods, and goes.",
        "The fisherman returns before dawn with no reply, only a gesture - a flat hand, pressed down, palm to the sand, as if settling something. Pigafetta does not know what it means. He writes it down anyway. He writes down everything he does not understand.",
        "Whatever happens tomorrow, it will not be a surprise now.",
      ],
      choices: [
        { text: "Sleep uneasily. You have done what you could", next: "the_night_before", item: "warned_mactan" },
        { text: "Go to the deck and watch the shore", next: "the_night_before", item: "warned_mactan" },
      ],
    },

    the_night_before: {
      sfx: "ship-creak",
      title: "The Night Before",
      chapter: "Six - The Night Before",
      art: "covers/scenes/pigafetta-the_night_before.jpg",
      artAlt:
        "Magellan in armor kneeling in prayer on a ship's deck at night, lantern, Pigafetta watching from the shadows",
      paragraphs: [
        "The eve of the battle, and Pigafetta cannot sleep. He goes to the deck and finds Magellan alone, in armor, kneeling at the rail in the lantern light. The captain is not a man who prays publicly. That he is praying at all, and here, tells Pigafetta more than any report.",
        "Magellan sees him and does not rise. *I have seen omens,* he says, quietly. He does not say what they were. Pigafetta does not ask. *Write well of me,* the captain says, and it is not a command. It is a request, and it is the first time Pigafetta has heard him make one.",
        "Tomorrow the captain will take only sixty men, and the boats will barrage the shore with cannon, and Humabon's warriors will watch from their own boats and learn what happens to those who resist. It is a plan that depends on the tide, and the tide, Pigafetta has noticed, is not on the schedule.",
        "The lantern rocks. The sea is black. Magellan waits for an answer, and Pigafetta has one to give.",
      ],
      choices: [
        { text: "Promise to write well of him", next: "the_battle" },
        { text: "Say nothing", next: "the_battle" },
        { text: "Ask him not to land", next: "the_battle" },
        { text: "Offer to come ashore with him - he gently refuses", next: "the_battle" },
      ],
    },

    the_battle: {
      sfx: "cannon",
      mood: "battle",
      title: "April 27, 1521",
      chapter: "Seven - The Battle",
      art: "covers/scenes/pigafetta-the_battle.jpg",
      artAlt:
        "A skirmish in shallow surf at low tide, armored men with crossbows and swords vs Visayan warriors with spears and kampilan, boats in the background, smoke",
      paragraphs: [
        "The boats carry the landing party toward Mactan at dawn, and Pigafetta watches from the water as the world tips over. The tide is wrong. It is a thing he has known since the night before, and now he watches it happen in front of him, in real time, in a way no one who has never seen it will ever fully believe.",
        "The cannon cannot reach the shore. The shot falls short into the surf. The armored men go over the side into chest-high water and wade, and the shallows are not deep enough for the boats to follow, and the armor that made them invincible on a deck is now the thing anchoring them in the sand.",
        "He sees Magellan go down - a poisoned arrow in the leg, then a kampilan - and he sees Humabon's boats do nothing, and he sees the warriors of the island, who were supposed to be barbarians, fight with a precision the armored men cannot match. He has a journal in his hand and the whole sea in front of him.",
        "He is not a soldier. He is the man who writes it down. And the pen is waiting.",
      ],
      choices: [
        { text: "Keep writing. This is why you are here", next: "aftermath" },
        { text: "Shout a warning across the water", next: "aftermath" },
        { text: "Try to wade ashore with the wounded", next: "ending_intervention" },
        { text: "Look away. You cannot bear it", next: "ending_survivor" },
        { text: "I have walked every road to this beach. I see all of it", next: "ending_saw", requires: "saga_complete" },
      ],
    },

    aftermath: {
      title: "Aftermath",
      chapter: "Eight - Aftermath",
      paragraphs: [
        "The Spanish retreat. Magellan's body is not recovered, and the beach that was to be a lesson is now a grave, and no one in the fleet can bring themselves to say the captain's name. Back in Cebu, Enrique is freed in Magellan's will, and the new captains - Barbosa, Serrano - refuse to honor it. They think Enrique is only a slave. They do not understand that he has watched more of the world than either of them.",
        "Enrique, humiliated, goes to Humabon. Pigafetta sees the meeting from the shore and knows, with the cold certainty of a man who has spent a year reading the arch of events, what is coming. It will be a feast. There will be a toast, and then there will be knives.",
        "Pigafetta has been wounded by a poisoned arrow in the days since the battle, and a fever is taking hold of him. He is the man who writes everything, and he is about to be given a choice about whether he will be allowed to keep writing.",
        "The feast is being prepared. The boats are still at anchor. And he is burning up, and the world is about to turn again.",
      ],
      choices: [
        { text: "Attend the feast, as the court expects", next: "fail_astrology" },
        { text: "Stay aboard with the fever", next: "the_return" },
        { text: "Warn Barbosa. He will not listen", next: "the_return" },
        { text: "Try to warn Enrique before it is too late", next: "the_return" },
      ],
    },

    the_return: {
      sfx: "ship-bell",
      title: "The Return",
      chapter: "Nine - The Return",
      paragraphs: [
        "The surviving ships - now just the Victoria, under Sebastian Elcano - sail for home, and Pigafetta is alive, and he is the only one still writing. The fever broke. The months of water resumed. He finishes his journal on the last page of a voyage no one else will be able to describe.",
        "He holds the whole world in his hands now: the mutiny, the strait, the crossing, the beach at Mactan, the weeping captain and the calculating rajah and the old woman in the dark robe who pressed a carved figure into his palm and told him, *Write it true.*",
        "He is a Venetian, not a Spaniard, and he has no reason to show this to the Crown and every reason to decide for himself what becomes of it. The ink is still wet. The lantern is low. There is one decision left.",
        "He is the chronicler. He has always known what he would do. He only needed to reach this moment to admit it.",
      ],
      choices: [
        { text: "Present it as the Crown expects", next: "ending_chronicler" },
        { text: "Publish the unvarnished truth", next: "ending_true_writing" },
        { text: "Write a private letter to the King of Spain", next: "ending_letter" },
        { text: "Draw the maps, and the balete, and the names you heard", next: "ending_cartographer", requires: "cartographer_eye" },
      ],
    },

    /* ===================== SERIOUS ENDINGS ===================== */

    ending_chronicler: {
      title: "Ang Tigsulat",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e1_chronicler.jpg",
      artAlt:
        "An old man alone in a wood-paneled Italian library, a printed book open in front of him, light through a high window",
      paragraphs: [
        "Pigafetta survives. He returns to Spain in 1522 with Elcano and seventeen other men, the handful of the two hundred and forty who set out. He is not a captain and not a hero. He is the man who wrote it down, and that, it turns out, is the thing that mattered.",
        "He presents his Relazione to the Grand Master of Rhodes, and it is published, and it travels further than any ship of the armada did. The book outlives Magellan, outlives Humabon, outlives Lapu-Lapu, outlives every king and emperor who was alive on the day the boats went over the side at Mactan.",
        "In the years that follow he becomes an old man in a library in Vicenza, and one day a messenger brings him the first printed copy. He holds it, and he knows that no one will ever read the names in it correctly - the names of the datus, the babaylan, the warriors, the woman who wept over a little dark image - and he wrote them down anyway.",
        "That is the whole of the thing, and it is enough. He wrote them down. For a while, because he wrote them down, they were alive.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The Chronicler",
        art: "covers/endings/pigafetta-e1_chronicler.jpg",
        recap: "Pigafetta returned and published the account. The book outlived every name on the beach.",
        hint: "The Crown will read it if you give it to them. It is a safe ending, and it is the historical one.",
      },
    },

    ending_true_writing: {
      title: "Ang Tinuod Nga Gisulat",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e2_true_writing.jpg",
      artAlt:
        "A handwritten manuscript with censored lines, a separate uncensored page beneath it",
      paragraphs: [
        "Pigafetta writes the unvarnished truth: Magellan's hubris, the poison-arrow wound, Humabon's calculations, Lapu-Lapu's courage, Sinag's warning. He writes the weeping captain and the crying queen and the man on the beach who would not bow. It is the truest thing anyone will write about the age, and the Spanish court censors parts of it, and the published version is tamer, and he lets them cut it.",
        "But he keeps the original manuscript, hidden, and it survives him, and it is preserved in a Venetian archive, and it is found centuries later - the uncensored page, the unedited account.",
        "A modern Filipino historian reads it in a library in 2024, and it is not the first time she has opened the book, but it is the first time she has read the sentence where the old woman tells the young scholar to write it true, and she says, aloud, in the empty reading room, *He saw us.*",
        "The published account made his name. The hidden one made it true, and that is the rarer thing.",
      ],
      ending: {
        tone: "bittersweet",
        label: "Ending - The True Writing",
        art: "covers/endings/pigafetta-e2_true_writing.jpg",
        recap: "He published the censored account and kept the truth hidden. Centuries later, someone read it and said, He saw us.",
        hint: "The truth and the record are not the same thing. Keep the record, and keep the truth beneath it.",
      },
    },

    ending_intervention: {
      title: "Ang Interbensyon",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e3_intervention.jpg",
      artAlt:
        "Two fallen men on a wet beach, one in armor and one in scholar's clothes, the tide coming in",
      paragraphs: [
        "Pigafetta wades ashore at Mactan, not to fight but to stop it, and the water is cold and the sand is wrong and he is the only man on the beach without a weapon and without a purpose that the tide will respect.",
        "He is not a soldier. He is a scholar, and he is hit by a poisoned arrow meant for a man in armor, and he dies on the wet sand beside Magellan - two men who came to the end of the world for very different reasons, side by side in the shallows.",
        "Enrique survives, and carries Pigafetta's journal back to the boats. It is published in Spain, but the Crown cuts the passages about Pigafetta's death, because a scholar dying on the beach does not fit the heroic narrative, and because it is easier to tell the story of a captain than the story of a man who tried to stop the captain.",
        "He was not a hero. He was the one who tried, and he wrote it all down, and he is the reason the world remembers any of them. That is the only thing he asked to be, and it is the thing he became.",
      ],
      ending: {
        tone: "tragic",
        label: "Ending - The Intervention",
        art: "covers/endings/pigafetta-e3_intervention.jpg",
        recap: "He waded ashore to stop the fighting and died beside Magellan.",
        hint: "A scholar on a beach with the wounded is not going to save the day. It is the bravest, and the most fatal.",
      },
    },

    ending_survivor: {
      title: "Ang Nakalahutay",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e5_survivor.jpg",
      artAlt:
        "A man alone at a small desk in a cold room, a closed book in front of him",
      paragraphs: [
        "Pigafetta looks away at the crucial moment. That is the thing he will carry for the rest of his life, the thing no one will know: the exact second the pen left the page and the page lost the truth. He survives because he looked away.",
        "He returns to Europe a broken man, convinced the expedition was a crime in which he was complicit, and he writes a flat, official, lifeless account - the version the Crown wants - and he dies in obscurity in 1534.",
        "The last lines of his private journal, never published, read: *I was there. I wrote. It was not enough.* He writes it in his own hand, and it is the truest sentence he ever wrote, and it is the one that will never be read by anyone who needs it.",
        "A scholar in 2024 reads the private journal in an archive and weeps, because the whole of a voyage, and the whole of a man, reduced to three lines that nobody was meant to see.",
      ],
      ending: {
        tone: "bleak",
        label: "Ending - The Survivor",
        art: "covers/endings/pigafetta-e5_survivor.jpg",
        recap: "He looked away at the crucial moment and died in obscurity, having written the safe version.",
        hint: "Looking away is survivable and it is the end of you. Only the writing saves what you witnessed.",
      },
    },

    ending_letter: {
      title: "Ang Sulat Sa Hari",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e4_letter.jpg",
      artAlt:
        "A sealed letter on a dark wood desk beside a crown, candlelight",
      paragraphs: [
        "Pigafetta survives, and he does a strange and careful thing: he writes two documents. The first is the official Relazione, the one the Crown will publish, the one that will make his name. The second is a private letter to King Charles, in plain language, describing exactly how and why Magellan died.",
        "He writes the truth of the battle, and Humabon's role in the calculations that shaped it, and the warning that future expeditions should treat the datus as equals, not vassals. It is the kind of letter that could have changed how an empire swallowed a sea, and it disappears into the archives of Seville for three hundred years.",
        "When it is finally found, it changes the scholarship about the voyage. Not the legend - the scholarship. It replaces the heroic narrative with the human one, the one where a man makes a rational bet and the tide takes it.",
        "And somewhere in the last page of it, almost as an afterthought, is a string of phonetic syllables in a language no Spanish clerk recognizes. Pigafetta never translates them. He only writes them, and the ending suggests, without confirming, that they were the seed of the letter.",
      ],
      ending: {
        tone: "mysterious",
        label: "Ending - The Letter to the King",
        art: "covers/endings/pigafetta-e4_letter.jpg",
        recap: "He published the official account and hid the truth in a private letter that surfaced three centuries later.",
        hint: "You can go home with two documents. The one that changes everything is the one no one reads for three hundred years.",
      },
    },

    ending_cartographer: {
      title: "Ang Kartograpo",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e6_cartographer.jpg",
      artAlt:
        "An aged map of the Pacific on parchment, the Philippine islands drawn in ink, a small balete tree sketched beside Mactan",
      paragraphs: [
        "Pigafetta survives, and in the years after the voyage he does more than write the account. He draws. He produces some of the first accurate maps of the Pacific, with the Philippine islands drawn for the first time by a European hand - measured, named, placed in the world.",
        "He never returns to the islands he cannot stop describing. He lays out the charts in a quiet room, and in the margin beside Cebu and Mactan, in small careful letters, he writes the names Humabon and Lapu-Lapu, spelled as he heard them.",
        "And on Mactan he draws a tiny balete tree, and beside it a small figure in a robe, because the old woman asked him to remember, and because he is the only one who can. It is not for the readers. It is for the two of them, and for the record.",
        "He signs it, and the map goes into the world, and for the first time the islands of the Visayas have a place in the European mind, and the man who put them there is the one who loved them enough to get them right.",
      ],
      ending: {
        tone: "hopeful",
        label: "Ending - The Cartographer",
        art: "covers/endings/pigafetta-e6_cartographer.jpg",
        recap: "He drew the islands into the world, and put the names and a balete tree where they belonged.",
        hint: "The maps outlast the account. If you drew the coast, you can draw what you found there.",
      },
    },

    ending_saw: {
      title: "Ang Nakakita",
      chapter: "Ending",
      art: "covers/endings/pigafetta-e7_saw.jpg",
      artAlt:
        "Four small figures around a single beach - a datu with a kampilan, an old woman in a robe with an offering bowl, a rajah in gold, and a young man with a book - all connected by a single beam of light",
      paragraphs: [
        "Pigafetta, in a single sustained moment, sees through every point of view at once. Each of them is standing on the same beach, in the same shallows, at the same hinge of history, and he is the only one holding a pen.",
        "He sees Lapu-Lapu on the shore, a man who would not bow, who has done the arithmetic and refused the answer. He sees Sinag in the water, the keeper of an older promise, the woman who told him to write it true. He sees Humabon in his boat, a rational man watching a rational bet go under the tide. And he sees his own hand writing, and understands that the battle is not victory or defeat but the moment a world turns, and that he is the one who gets to say what it was.",
        "He writes all of it - every perspective, every contradiction. Not the safe version, not the heroic version, but the whole thing, the thing that can never be fully true because it is too many truths at once.",
        "His journal is the only reason the world remembers any of their names. And an old man in a Venetian library closes a finished book, and on the shelf beside it, visible only for a moment, is a small carved anito. This is the saga's true ending. He saw them. He wrote it down. It was enough.",
      ],
      ending: {
        tone: "triumphant",
        label: "Ending - The One Who Saw",
        art: "covers/endings/pigafetta-e7_saw.jpg",
        recap: "He saw every road to the beach at once, and wrote the whole truth. The saga's true ending.",
        hint: "Only a chronicler who has walked every road to this beach can see the whole hinge of history.",
      },
    },

    /* ===================== FAIL ENDINGS ===================== */

    fail_phrasebook: {
      title: "Ang Phrasebook",
      chapter: "FAIL",
      paragraphs: [
        "At the first meeting, Pigafetta decides to prove his diligence by using the handwritten Visayan phrasebook he has been compiling since Samar. He has been very proud of it. He bends over the notebook, finds the line he thinks means *we come in friendship,* and says it aloud, with feeling, to the assembled court.",
        "He has mis-remembered the phrase. It is not the phrase for friendship. It is the phrase for a marriage proposal, and he has just, with the full gravity of a young Venetian scholar in his finest clothes, asked Rajah Kulambo - Humabon's brother, a serious man with a serious face - to marry him.",
        "The court is briefly, spectacularly delighted. Kulambo is a remarkably good sport about it, and even Humabon has to look away. Enrique declines entirely to translate his way out of it, because Enrique has been waiting a very long time for an opportunity to watch a European dig a hole in a language he does not speak.",
        "The alliance is delayed a day while the confusion is sorted. And Pigafetta, for the rest of the voyage, is known to the entire fleet as *the Italian groom.* He writes it all down, because that is what he does. He does not write it fondly.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Phrasebook",
        art: "covers/endings/pigafetta-f1_phrasebook.jpg",
        recap: "Pigafetta used his phrasebook to propose to Rajah Kulambo instead of greeting him.",
        hint: "Do not improvise a language you have only collected. The word for friendship is not the word for marriage.",
        retry: "first_contact",
      },
    },

    fail_sketch_banana: {
      title: "Ang Sketch Sa Saging",
      chapter: "FAIL",
      paragraphs: [
        "Pigafetta goes ashore to sketch a new species of banana, and it is, objectively, a magnificent banana. He has never seen one like it. It is the kind of banana a man measures and labels and draws from three angles, because that is what a serious scholar does with a banana that is trying.",
        "He becomes so absorbed in botanical illustration that he does not notice the sun moving, and the landing party returns to the ship without him, and the boats leave him behind. He is found four hours later, still crouched by the banana, by a group of Visayan children.",
        "They feed him grilled fish and laugh at his beard, which they appear to find deeply entertaining, and they are warm and generous and they do not let him go until he has eaten. It is a much better afternoon than he deserved, and a much worse one than he was prepared for.",
        "He is rowed back at sunset, and Magellan does not speak to him for two days. The banana sketch is, he will prove later, entirely accurate. He is not sure it was worth it.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Sketch Sa Saging",
        art: "covers/endings/pigafetta-f2_sketch.jpg",
        recap: "Pigafetta got lost sketching a banana and was rescued by laughing children.",
        hint: "There is a strict line between natural science and getting left behind on the shore.",
        retry: "sketch",
      },
    },

    fail_venetian: {
      title: "Ang Venetian",
      chapter: "FAIL",
      paragraphs: [
        "After being mocked by the Spanish captains for being Italian rather than Castilian, Pigafetta makes a decision that is defiant, dignified, and catastrophically impractical: he writes the rest of his journal in Venetian dialect.",
        "It is a beautiful, musical, furious thing. It is also comprehensible to almost no one on the expedition. The captains cannot read it. The priests cannot read it. Even the few men who speak Italian can only understand about half of it, and pretend to understand less.",
        "When he publishes it in Italy it is a sensation, because it is his own voice and his own tongue and it is gloriously unapologetic. In Spain it is ignored for fifty years, because no one in Spain is going to translate a Venetian dialect to find out what happened to Magellan.",
        "He has the last laugh historically, to be fair. But in the moment, on the ship, he is very, very lonely, and the only person who reads his journal is him.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Venetian",
        art: "covers/endings/pigafetta-f3_venetian.jpg",
        recap: "Pigafetta wrote the journal in Venetian dialect. It was a sensation in Italy and ignored in Spain.",
        hint: "Your audience is the people who will read it. Writing in a dialect only you love makes the record private.",
        retry: "journal_night",
      },
    },

    fail_astrology: {
      title: "Ang Astrolohiya",
      chapter: "FAIL",
      paragraphs: [
        "At the feast - the one where Humabon is weighing everything and the knives are being sharpened - Pigafetta decides to win the court's confidence with knowledge. He will predict an eclipse using European astronomical tables. It will awe them. It will secure the alliance.",
        "The math is right. The date is wrong. The tables are for a different longitude, and the eclipse does not happen that night, and Pigafetta stands in front of the assembled court of Cebu pointing at an empty sky with total and complete conviction. Nothing happens. Nothing continues not to happen.",
        "Humabon, politely, suggests the Italian scholar get some sleep. He is kind about it, which is the worst part, because Humabon is kind the way a man is kind to a child who has explained the sea to a fisherman.",
        "And across the fire, the babaylan Sinag catches Pigafetta's eye, and she smiles. He is not sure whether it is warm or terrible. He is not sure he wants to find out. He writes in his journal that next time he will check the longitude.",
      ],
      ending: {
        tone: "fail",
        label: "FAIL - Ang Astrolohiya",
        art: "covers/endings/pigafetta-f4_astrology.jpg",
        recap: "Pigafetta tried to predict an eclipse with the wrong date. Sinag smiled across the fire.",
        hint: "Do not promise the celestial bodies to a court that has been reading the sky longer than your country has had a calendar.",
        retry: "aftermath",
      },
    },
  },
};

/* ==========================================================================
   Registry
   ========================================================================== */

const STORIES = [ELDERMIST, MANGROVES, DATU, BABAYLAN, MANANANGGAL, WHITELADY, ISLA, HUMABON, PIGAFETTA];

// Expose for app.js
window.STORIES = STORIES;
window.STORY_BY_ID = STORIES.reduce(function (map, s) {
  map[s.id] = s;
  return map;
}, {});
