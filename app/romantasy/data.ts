// app/romantasy/data.ts
// Romantasy character archetypes — composite characters inspired by genre conventions.
// Not based on any specific copyrighted characters.

export interface Archetype {
  id: string;
  gender: "male" | "female";
  name: string;
  species: string;
  tagline: string;
  physicalDescription: string;
  promptKeywords: string;
  romanticDynamic: string;
  openingLine: string;
}

export const ARCHETYPES: Archetype[] = [

  // ─── MALE ARCHETYPES ────────────────────────────────────────────────────────

  {
    id: "fae-high-lord",
    gender: "male",
    name: "Caelindra's Lord",
    species: "High Fae",
    tagline: "Ancient. Merciless. Breathtaking.",
    physicalDescription: "Impossibly tall with silver-white hair, violet-silver eyes that hold centuries of cold amusement, pointed ears, and shadows that seem to move of their own accord. His cheekbones could cut glass. He dresses in midnight and starlight.",
    promptKeywords: "tall elegant fae male, silver white hair, violet glowing eyes, pointed ears, sharp aristocratic features, dark court attire with silver embroidery, shadows swirling around him, ancient forest throne room, ethereal otherworldly lighting, fantasy oil painting style",
    romanticDynamic: "Controlling & Obsessive → Possessive protector",
    openingLine: "He watched me from across the court as though he had all the time in the world — and he did.",
  },

  {
    id: "half-dragon-prince",
    gender: "male",
    name: "Vaeltharion",
    species: "Half-Dragon Prince",
    tagline: "He runs hot. In every sense.",
    physicalDescription: "Massive frame with golden scales tracing his jaw and shoulders, amber eyes with vertical slit pupils that glow faintly in the dark, bronze-gold skin, and hands large enough to span your waist. An exiled prince of a dying dynasty who smells faintly of smoke.",
    promptKeywords: "muscular half-dragon male warrior, golden dragon scales on jaw and shoulders, amber slit-pupil eyes with inner fire glow, bronze skin, dark prince armor with gold accents, dramatic volcanic landscape background, fire light illuminating sharp features, epic fantasy portrait",
    romanticDynamic: "Feral honor-bound → Would burn the world for you",
    openingLine: "He hadn't meant to catch me when I fell — but his hands had moved before his mind could tell them not to.",
  },

  {
    id: "fallen-angel",
    gender: "male",
    name: "Azareth",
    species: "Fallen Seraphim",
    tagline: "Millennia of war. One reason left to care.",
    physicalDescription: "Enormous black-feathered wings scarred at the edges, a warrior's body carved from centuries of battle, pale skin crossed with old silver scars, and grey eyes that have watched empires crumble. Beautiful in the way a thunderstorm is beautiful.",
    promptKeywords: "tall male fallen angel warrior, massive black feathered wings with silver scars, pale skin, grey stormy eyes, ancient battle-worn silver armor, dramatic storm-light background, dark feathers framing face, brooding powerful presence, cinematic fantasy portrait",
    romanticDynamic: "Ancient & Untouchable → Undone by something small",
    openingLine: "He had not spoken to anyone in three hundred years. Then I asked him if he was alright.",
  },

  {
    id: "assassin-king",
    gender: "male",
    name: "Draveth",
    species: "Human — Shadowborn",
    tagline: "He owns the night. He doesn't know what to do with you.",
    physicalDescription: "Lean predatory build, dark hair, eyes the color of old amber that never quite stop scanning the room, and a stillness that makes everyone else's motion seem loud. He moves like every step is a choice. Usually in black. Always armed.",
    promptKeywords: "lean dark-haired male assassin, amber eyes with calculating gaze, dark fitted leather armor, multiple daggers, dramatic shadow and candlelight, underground court setting, dangerous elegant posture, master of shadows aesthetic, dark fantasy portrait",
    romanticDynamic: "Untouchable criminal lord → Destroyed by being seen",
    openingLine: "I had been warned about him by everyone who wanted to stay alive. I listened to none of them.",
  },

  {
    id: "enemies-general",
    gender: "male",
    name: "Kael Sorvane",
    species: "Human — Conquerer",
    tagline: "He destroyed your homeland. You're the only one he can't defeat.",
    physicalDescription: "Built like a siege weapon, with a jaw-length scar across his left cheek, dark gold hair worn severe, and grey eyes that have looked at battlefields without flinching. Formal military bearing that somehow looks more dangerous than armor.",
    promptKeywords: "tall powerful male military general, jaw scar, dark gold hair, steel grey eyes, ornate conqueror's armor with campaign medals, formal war tent setting, dramatic torchlight, commanding authority in every line of his body, fantasy portrait",
    romanticDynamic: "Rigid conqueror → Humbled by the one he couldn't break",
    openingLine: "He looked at me across the treaty table like I was the only variable his strategists had failed to account for.",
  },

  {
    id: "berserker-prince",
    gender: "male",
    name: "Torven",
    species: "Human — Northern Clans",
    tagline: "Uncivilized, they said. They were right.",
    physicalDescription: "Enormous — a full head taller than most men — with ritual tattoos covering both arms and neck, red-brown hair worn loose, dark eyes that are startlingly gentle when he's not in battle, and hands that are careful with breakable things.",
    promptKeywords: "huge tattooed male warrior, intricate northern tribal tattoos on arms and neck, auburn hair loose, dark gentle eyes, fur-lined leather armor, rugged wilderness mountain setting, firelight, powerful but surprisingly soft expression, fantasy character portrait",
    romanticDynamic: "Feared barbarian → Gentle giant who asks permission",
    openingLine: "He had a reputation for tearing men apart with his bare hands. He had a habit of picking up injured animals on the road.",
  },

  {
    id: "vampire-lord",
    gender: "male",
    name: "Evren Voss",
    species: "Vampire — Old Blood",
    tagline: "Five centuries of perfect manners over absolute hunger.",
    physicalDescription: "Aristocratic features of almost painful precision, dark hair always immaculate, pale skin, and dark eyes that catch light like a predator's — warm and interested on the surface, ancient calculation beneath. He makes everything feel like a negotiation.",
    promptKeywords: "elegant male vampire aristocrat, dark immaculate hair, pale aristocratic features, dark eyes with faint red inner light, ornate Victorian-gothic formal wear, candlelit palatial interior, old-world sophistication, predatory stillness, dark romantic fantasy portrait",
    romanticDynamic: "Civilized predator → The seduction is the power game",
    openingLine: "He offered me wine I shouldn't drink, in a house I shouldn't have entered, and I understood for the first time why people throughout history had said yes anyway.",
  },

  {
    id: "storm-god",
    gender: "male",
    name: "Calyr",
    species: "Elemental Deity",
    tagline: "You weren't supposed to look directly at him. You did.",
    physicalDescription: "Presence that changes the air pressure, storm-grey eyes with lightning moving in the depths, silver-streaked dark hair, and a form that seems almost too large for the space he occupies. He smells like rain before it falls. He has been alone since before your civilization existed.",
    promptKeywords: "divine storm god male, lightning in storm-grey eyes, dark hair with silver streaks, lightning crackling around hands and shoulders, dramatic storm clouds and lightning background, divine scale and presence, ethereal glow, awe-inspiring ancient deity, epic fantasy portrait",
    romanticDynamic: "Unknowable deity → Bewildered by being wanted",
    openingLine: "He had been called by a thousand names across a thousand years, and no one had ever asked him which one he preferred.",
  },

  {
    id: "redemption-villain",
    gender: "male",
    name: "Sorin Ashvale",
    species: "Human — Warlock",
    tagline: "The monster you understand is the most dangerous kind.",
    physicalDescription: "Dark circles under haunted dark eyes, high cheekbones gone a little gaunt, black hair that falls forward when he forgets himself, and a mouth that looks like it used to smile more. He carries the specific exhaustion of someone who has done unforgivable things and knows it.",
    promptKeywords: "dark haunted male warlock, sharp gaunt features, dark haunted eyes, black hair falling forward, worn dark robes with arcane sigils, crumbling dark tower setting, pale dramatic lighting, complex emotional expression caught between darkness and something else, character portrait",
    romanticDynamic: "Architect of your suffering → The only one who understands you",
    openingLine: "He handed me back the thing he'd taken from me and said nothing — as if words could address what he'd done, and he knew better than to try.",
  },

  {
    id: "scholar-mage",
    gender: "male",
    name: "Eleian",
    species: "Half-Elven — Arcanist",
    tagline: "Mild. Careful. The most dangerous person in the room.",
    physicalDescription: "Lean and bookish with ink-stained fingers, soft brown hair that's always slightly disheveled, warm amber eyes behind wire-rimmed glasses, and a quiet focused presence that people consistently underestimate until it's too late.",
    promptKeywords: "lean scholarly half-elf male mage, soft brown hair disheveled, warm amber eyes with glasses, ink-stained fingers, elegant academic robes with arcane details, vast magical library setting, warm lamp and candlelight, deceptive gentleness in expression, power held carefully in check, fantasy portrait",
    romanticDynamic: "Underestimated academic → Terrifyingly powerful when it matters",
    openingLine: "Everyone in the room was watching the general. I was watching the quiet man in the corner who hadn't turned a page in twenty minutes.",
  },

  // ─── FEMALE ARCHETYPES ──────────────────────────────────────────────────────

  {
    id: "fae-assassin",
    gender: "female",
    name: "Sylvara",
    species: "High Fae — Bladeborn",
    tagline: "Weaponized since childhood. Wants something real.",
    physicalDescription: "Lethal elegance — small and deceptively delicate, with night-black hair, silver eyes that miss nothing, pointed ears, and a stillness that predators recognize in each other. She moves through rooms like she's already mapped every exit. She's never let anyone past the first wall.",
    promptKeywords: "deadly elegant female fae assassin, black hair, silver piercing eyes, pointed ears, form-fitting dark leather armor with silver details, twin blades, moonlit rooftop or shadow-filled court setting, graceful lethal posture, beauty that's also a weapon, fantasy portrait",
    romanticDynamic: "Closed off weapon → First person she can't read",
    openingLine: "I had been trained to feel nothing. I had been very good at it, until him.",
  },

  {
    id: "ancient-power-mortal",
    gender: "female",
    name: "Mira Ashfen",
    species: "Human — Latent Power",
    tagline: "She thought she was ordinary. She was catastrophically wrong.",
    physicalDescription: "Brown-haired and seemingly unremarkable, with warm hazel eyes that are starting to show flecks of gold, and a growing awareness that the world has been reacting to her strangely for reasons she's only beginning to understand. Power looks like ordinary until it doesn't.",
    promptKeywords: "young woman with awakening power, brown hair, hazel eyes beginning to glow gold, simple practical clothing beginning to be touched by magic light, ancient power manifesting around her hands, dramatic discovery lighting, mixture of fear and awe on her face, fantasy portrait",
    romanticDynamic: "Underestimated ordinary → Discovers she was never that",
    openingLine: "The thing they never tell you about power is that it arrives like a memory — like you always knew, and only now are you allowed to.",
  },

  {
    id: "pirate-queen",
    gender: "female",
    name: "Ressa Blacktide",
    species: "Human — Sea Blessed",
    tagline: "She doesn't need rescuing. She does the rescuing.",
    physicalDescription: "Sun-bronzed, salt-weathered, and magnificent — dark curly hair worn loose and wild, dark eyes that challenge everything, a captain's coat that's been everywhere, and the bearing of someone who has never waited for permission. Three scars she's proud of. Laughs too loud.",
    promptKeywords: "fierce female pirate captain, wild dark curly hair, sun-bronzed skin, dark challenging eyes, ornate weathered captain's coat, cutlass at hip, dramatic ocean and ship setting, salt air and sunset light, joy and wildness in expression, fantasy portrait",
    romanticDynamic: "Needs no one → Chooses someone anyway",
    openingLine: "She had built her freedom from nothing, piece by piece, and she was not about to let anyone take it — which made the way she kept looking at him a problem.",
  },

  {
    id: "death-necromancer",
    gender: "female",
    name: "Ysabel Vorne",
    species: "Human — Deathmarked",
    tagline: "Everyone fears her. No one touches her. He didn't get the message.",
    physicalDescription: "Pale as winter with dark circles she was born with, jet black hair, and eyes that are almost colorless — pale grey with a faint silver luminescence. She smells faintly of cold earth and old ink. People move away from her without knowing why. Animals and children don't.",
    promptKeywords: "ethereal female necromancer, porcelain pale skin, jet black hair, pale silver luminescent eyes, dark robes with bone and silver details, spectral spirits drifting around her, mausoleum or moonlit graveyard setting, eerie beautiful otherworldly presence, fantasy portrait",
    romanticDynamic: "Untouched by design → Undone by being touched gently",
    openingLine: "He sat down beside me at the edge of the graveyard like proximity to death didn't bother him, and I didn't know what to do with that.",
  },

  {
    id: "exiled-princess-warrior",
    gender: "female",
    name: "Thessaly Vayne",
    species: "Human — Deposed Royalty",
    tagline: "She lost a kingdom. She's building something better.",
    physicalDescription: "All sharp angles and controlled fury — auburn hair worn in a severe braid, green eyes with the permanent calculation of someone who has been betrayed and learned from it, the posture of royalty that has nothing left to prove, and callused hands that tell a different story than the crown she no longer wears.",
    promptKeywords: "fierce female exiled warrior princess, auburn hair in battle braid, sharp green eyes with banked fire, battered but regal armor, sword worn and beloved, ruined castle or wilderness setting, dusk lighting, dignity in exile, beauty forged through adversity, fantasy portrait",
    romanticDynamic: "Trusts no one → Learns to let one person in",
    openingLine: "I had stopped thinking of myself as a princess the day I buried my own crown. I had started thinking of myself as something harder.",
  },

  {
    id: "battle-mage-scholar",
    gender: "female",
    name: "Lyra Ashcroft",
    species: "Human — Warmage",
    tagline: "She read every book about it. Then she did it anyway.",
    physicalDescription: "Practical and precise with dark skin, close-cropped natural hair, warm brown eyes behind cracked spectacles she hasn't fixed because it doesn't affect her aim, and an intensity that makes people feel both seen and slightly nervous. War-mage calluses on her staff hand. A librarian's love of quiet.",
    promptKeywords: "brilliant female battle mage scholar, dark skin, natural close-cropped hair, warm brown eyes, cracked spectacles, elegant battle robes combining academic and warrior aesthetics, arcane staff, library or academy setting with magical effects, focused brilliant expression, fantasy portrait",
    romanticDynamic: "Has theorized everything → Not prepared for this",
    openingLine: "I had read extensively on falling in love. None of the texts had mentioned that it was specifically this inconvenient.",
  },

  {
    id: "sea-witch",
    gender: "female",
    name: "Coralline",
    species: "Sea Fae — Tidecaller",
    tagline: "She makes bargains. She keeps them. Read the fine print.",
    physicalDescription: "Salt-silver hair that moves as though always underwater, sea-green eyes with an oceanic depth that makes you feel you're already sinking, skin with a faint iridescent shimmer, and a smile that closes deals. She lives in the spaces between worlds and charges accordingly.",
    promptKeywords: "mysterious sea witch female, silver hair flowing like underwater, sea green iridescent eyes, pearl and coral adorned robes, glowing bioluminescent details, sea cave or underwater palace setting, ethereal oceanic lighting, knowing dangerous smile, beauty with teeth, fantasy portrait",
    romanticDynamic: "The deal-maker → The deal she didn't account for",
    openingLine: "She had offered me exactly what I wanted, with terms so reasonable I should have been suspicious. I was, eventually.",
  },

  {
    id: "shapeshifter-spy",
    gender: "female",
    name: "Kessa",
    species: "Skinchanger",
    tagline: "She's been everyone. She doesn't know who she is.",
    physicalDescription: "Her default form is unremarkable by design — medium everything, forgettable features, until she decides to stop hiding. Then: bronze skin, amber-gold shifting eyes that can't quite stay one color, and an awareness behind her face like someone watching from a window. She is most herself when she stops performing.",
    promptKeywords: "shapeshifter female spy, bronze skin, amber shifting iridescent eyes, form-fitting dark practical attire, magical shifting light effects suggesting multiple forms barely contained, dramatic spy setting, mixture of vulnerability and performance in expression, glimpse of true self, fantasy portrait",
    romanticDynamic: "Perfect masks → Seen through every single one",
    openingLine: "He had watched me be six different people in one evening, and at the end he asked me which one was actually me. No one had ever asked that before.",
  },

  {
    id: "cursed-oracle",
    gender: "female",
    name: "Velanthis",
    species: "Half-Elven — Seer",
    tagline: "She sees every ending. She didn't see him coming.",
    physicalDescription: "Slight and otherworldly with white-silver hair and eyes gone almost entirely pale — the gods took the color when they took her sight in this world and gave her sight in others. She dresses in layered white and grey. She speaks in the present tense about things that haven't happened yet.",
    promptKeywords: "ethereal female oracle seer, silver white hair, pale almost white eyes with divine glow, layered white and grey robes, floating visions and prophecy light surrounding her, ancient oracle temple setting, tragedy and beauty intertwined in expression, divine light, fantasy portrait",
    romanticDynamic: "Has seen every possible future → One she can't see",
    openingLine: "I had seen ten thousand futures and not one of them had included someone who would sit with me in the dark and not ask me for anything.",
  },

  {
    id: "shadow-dancer",
    gender: "female",
    name: "Nyx Ravelle",
    species: "Human — Shadowborn",
    tagline: "She fights like she's dancing. You can't look away.",
    physicalDescription: "Compact and ferociously graceful, with warm dark skin, close-shaved hair with a single braid, dark eyes that dance with something close to joy when she fights, and a laugh that comes from someone who has decided, consciously, to love being alive. She has scars she shows off. She wins fast.",
    promptKeywords: "graceful female shadow warrior dancer, dark skin, close-shaved hair with braid, joyful dark eyes, dark form-fitting combat attire with silver accents, shadow magic trails from her movement, mid-combat dynamic pose, joy in motion, fighting as art, fantasy portrait",
    romanticDynamic: "Alive in the fight → Softer than she looks in quiet moments",
    openingLine: "She had the audacity to be having fun — actual fun — in the middle of a battle, and I found that terrifying in a way none of the danger was.",
  },
];
