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
        { text: "Ask Lola Ising about the beads first", next: "lola", item: "kwintas" },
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
   Registry
   ========================================================================== */

const STORIES = [ELDERMIST, MANGROVES];

// Expose for app.js
window.STORIES = STORIES;
window.STORY_BY_ID = STORIES.reduce(function (map, s) {
  map[s.id] = s;
  return map;
}, {});
