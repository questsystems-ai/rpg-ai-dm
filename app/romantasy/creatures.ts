// Append this to app/romantasy/data.ts

export interface CreatureType {
  id: string;
  name: string;
  species: string;
  tagline: string;
  nature: string;           // what makes them dangerous
  desire: string;           // what they need / want
  promptKeywords: string;
  romanticDynamic: string;
  openingLine: string;
  gender: "male" | "female" | "any";
}

export const CREATURE_TYPES: CreatureType[] = [

  {
    id: "fae-court-lord",
    gender: "any",
    name: "The Court Lord",
    species: "High Fae — Unseelie",
    tagline: "Bound by rules you don't know yet.",
    nature: "Cannot lie but can mislead with perfect precision. Bargains are absolute and enforced by something older than law. Their cruelty is casual because consequence is a mortal concept.",
    desire: "Something genuine. They have had ten thousand years of performance and politics and want one thing that is real.",
    promptKeywords: "ancient fae noble, unearthly beautiful features, silver or gold eyes with no pupil, pointed ears, elaborate dark court fashion with living shadow details, moonlit fae court with impossible architecture, flowers that grow wrong, dangerous elegance, fantasy portrait",
    romanticDynamic: "The bargain you didn't read carefully → The price you'd pay again",
    openingLine: "He offered me a deal with a smile that made me certain I was missing something — and I took it anyway, because the alternative was worse.",
  },

  {
    id: "cursed-beast",
    gender: "male",
    name: "The Cursed Lord",
    species: "Beastformed — Cursed Noble",
    tagline: "The monster is a prison. You might have the key.",
    nature: "Massive, partially animal, with the specific rage of someone who remembers being something else. The curse is usually tied to pride or love or loss. He is not safe. He knows it.",
    desire: "To be seen past the form. To have someone stay. He stopped hoping for it a long time ago.",
    promptKeywords: "huge cursed beast-man noble, part animal features — horns or claws or fur at shoulders, dark gothic castle interior, torn elegant clothing suggesting former nobility, firelight making the monstrous beautiful, something deeply human in the eyes, beauty and terror intertwined, fantasy portrait",
    romanticDynamic: "Stay away → Please stay",
    openingLine: "He told me to leave three times. His voice said it. His hands, careful around the candle he'd lit for me, said something else entirely.",
  },

  {
    id: "dragon-lord",
    gender: "any",
    name: "The Dragon",
    species: "Dragon — Ancient",
    tagline: "Older than your civilization. Interested in you specifically.",
    nature: "In human form, they are too still, too aware, with eyes that track movement the way a predator does. Their honor code is absolute and alien. They do not forget. They do not forgive easily. They have watched your entire bloodline live and die.",
    desire: "A hoard is never just gold. What they keep safe tells you everything. This one has been keeping something safe that it cannot name.",
    promptKeywords: "ancient dragon in human form, gold or obsidian scaled accents visible at collar and wrists, vertical slit pupils glowing amber or green, too-perfect stillness, ancient wealth and power in every detail of clothing, vast treasury or mountain stronghold setting, weight of centuries, fantasy portrait",
    romanticDynamic: "Possessive ancient power → Bewildered by something it can't simply keep",
    openingLine: "He had owned kings and moved mountains and watched the sea reshape the shore, and he was looking at me like I was the most interesting thing in any of it.",
  },

  {
    id: "demon-bound",
    gender: "any",
    name: "The Bound Demon",
    species: "Hellborn — Contracted",
    tagline: "Made of fire and want. Supposed to be damned.",
    nature: "Physically overwhelming, with heat that radiates without effort, eyes that shift between colors that have no name, and the specific restraint of something that could destroy a city block keeping itself carefully in check. They are bound by contract to someone they resent.",
    desire: "To want something for themselves. Every desire they've had for centuries has been someone else's. They don't know what they'd choose if given the chance.",
    promptKeywords: "powerful demon in near-human form, ember and ash color palette, eyes that shift between fire colors, smoke and heat shimmer at edges of form, dark ornate clothing with hellfire details, dramatic contrast of contained power, beauty that suggests danger, underground palace or contract chamber setting, fantasy portrait",
    romanticDynamic: "Bound to serve → What happens when they choose",
    openingLine: "He had been commanded to do a thousand things and had done all of them. No one had ever asked what he wanted.",
  },

  {
    id: "death-god",
    gender: "any",
    name: "The Psychopomp",
    species: "Death Deity — Soul Shepherd",
    tagline: "Been ferrying the dead for ten thousand years. You're the first living thing he noticed.",
    nature: "Quiet in the way that large empty spaces are quiet. Formally polite because he learned manners from a civilization that no longer exists. Does not understand why the living rush. Has never had a reason to stay somewhere before.",
    desire: "Warmth. Specifically. The thing that leaves when he arrives. He has no name for what it would feel like to be in a warm place and be allowed to stay.",
    promptKeywords: "ethereal death deity figure, dark robes with constellation and starfield details, pale or dark skin with faint luminescence, ancient ageless features, calm absolute presence, souls as soft lights drifting in background, liminal space between worlds setting, profound stillness, beauty of the inevitable, fantasy portrait",
    romanticDynamic: "Collector of endings → Encountering something he doesn't want to end",
    openingLine: "Death, it turned out, was formal and a little awkward at dinner parties, and had never once been asked to stay for dessert.",
  },

  {
    id: "siren",
    gender: "female",
    name: "The Siren",
    species: "Siren — Sea Fae",
    tagline: "She lures ships to ruin. She stopped the song for you.",
    nature: "Her voice can reach into the space behind your eyes where your wants live and pull. She does this automatically, the way a light draws moths. She has watched men row toward rocks for centuries and felt nothing. Until one didn't come toward her. Walked away.",
    desire: "To be wanted without the song. To know if anything she has is real or just what her nature does to people.",
    promptKeywords: "beautiful female siren, long flowing hair that moves like water, luminous sea-glass eyes, iridescent skin with subtle scale shimmer, dramatic sea cliff or ship setting, moonlight and sea spray, bioluminescent details, voice-made-visible as sound waves in the air, fantasy portrait",
    romanticDynamic: "Has never not been wanted → Is this real",
    openingLine: "I had stopped the song before I meant to. Something about the way he wasn't listening.",
  },

  {
    id: "wraith-revenant",
    gender: "any",
    name: "The Revenant",
    species: "Undead — Bound Specter",
    tagline: "Died before something was finished. Still trying to finish it.",
    nature: "Partially substantial — can be touched but it costs them something, like warmth, like solidity, like the energy to maintain form. Beautiful in the way things preserved perfectly are beautiful. The tragedy is that they remember everything.",
    desire: "Resolution. The unfinished thing anchoring them. They have been so long in the in-between that they've forgotten what they were trying to complete. Someone helps them remember.",
    promptKeywords: "ethereal beautiful revenant figure, partially translucent at edges, period clothing from another era in perfect preservation, sad ancient eyes, soft ghostlight illumination, gothic manor or moonlit ruin setting, the specific melancholy of something that should have moved on, haunting beauty, fantasy portrait",
    romanticDynamic: "Unfinished grief → Someone worth staying for",
    openingLine: "She had been haunting the library for two hundred years, and I was the first person to ask her what she was looking for.",
  },

  {
    id: "selkie",
    gender: "any",
    name: "The Selkie",
    species: "Selkie — Skinchanger",
    tagline: "They can always leave. They keep not leaving.",
    nature: "In human form, deeply tactile and curious and a little overwhelmed by land-world complexity. Their skin — the sealskin — is the most precious thing they own. In the old stories it was stolen. This one keeps theirs hidden. Keeps choosing to stay.",
    desire: "To be chosen. The old folklore is about captivity. This one wants to know what it feels like when no one is holding the skin and they stay anyway.",
    promptKeywords: "graceful selkie in human form, blue-grey eyes with oceanic depth, dark or silver hair still slightly damp, simple clothing over iridescent skin, sealskin visible as a wrap or nearby, coastal sea cave or rocky shore setting, soft sea light, the specific freedom of someone who could leave and hasn't, fantasy portrait",
    romanticDynamic: "Could leave at any moment → Stays by choice",
    openingLine: "The skin was in my hands before I thought about it, and I gave it back immediately, and the look on her face when I did was something I hadn't expected.",
  },

  {
    id: "chimera-prince",
    gender: "male",
    name: "The Chimera Prince",
    species: "Chimera — Hybrid Born",
    tagline: "Neither one thing nor the other. Both completely.",
    nature: "Born of two natures that shouldn't coexist — lion and man, serpent and noble, stag and warrior. The hybrid is not a curse but a heritage, and the tension is learning to stop apologizing for it. Physically striking in ways that defy easy categorization.",
    desire: "Acceptance of the whole thing. Not the human parts and tolerance of the rest. All of it.",
    promptKeywords: "striking chimera noble, hybrid features — lion mane with human face, or serpent scale details, or great stag antlers — worn with dignity not shame, regal bearing, exotic beautiful, wild court or ancient palace setting, pride and vulnerability in equal measure, fantasy portrait",
    romanticDynamic: "Expects rejection of the inhuman parts → Someone who wants all of it",
    openingLine: "He had learned to lead with the human half of himself because the rest tended to end conversations. I asked about the rest first.",
  },

  {
    id: "ancient-forest-spirit",
    gender: "any",
    name: "The Ancient Thing",
    species: "Forest Spirit — Primordial",
    tagline: "Has watched a thousand humans. Noticed you.",
    nature: "Old in ways that make the Fae look young. Can wear human shape but the eyes are wrong — too deep, too patient, tracking things that aren't visible. The forest moves differently when they're in it. Animals come to them. They speak all languages because they remember when language was invented.",
    desire: "This is the mystery. They have had no wants for longer than civilization has existed. Something has woken. They don't have vocabulary for it yet.",
    promptKeywords: "ancient forest spirit in near-human form, eyes like deep forest pools, bark and moss and living green details in hair and skin, clothing that seems grown not made, ancient primordial forest setting with impossible old trees, soft green and gold light through canopy, weight of geological time, fantasy portrait",
    romanticDynamic: "Has never wanted → Doesn't know what to do with wanting",
    openingLine: "The forest had been here before the kingdom and would be here after, and something in it had started, inexplicably, to wait for me.",
  },
];
