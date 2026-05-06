import {
  createEntityForUser,
  createWorkspaceWithCampaign,
  ensureCoreEntityTypesForCampaign,
  getPrismaClient,
} from "../src";

const prisma = getPrismaClient();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type EntitySeed = {
  aliases?: string[];
  dmNotes?: string;
  fields?: Array<{ key: string; value: string }>;
  summary?: string;
  tags?: string[];
  title: string;
  typeKey: string;
};

async function seedEntities(campaignId: string, userId: string, entities: EntitySeed[]) {
  for (const entity of entities) {
    const existing = await prisma.entity.findUnique({
      where: {
        campaignId_lookupKey: {
          campaignId,
          lookupKey: entity.title.trim().toLowerCase(),
        },
      },
    });
    if (existing) continue;

    try {
      await createEntityForUser(
        {
          aliases: entity.aliases,
          campaignId,
          dmNotes: entity.dmNotes,
          fields: entity.fields,
          summary: entity.summary,
          tags: entity.tags,
          title: entity.title,
          typeKey: entity.typeKey,
          userId,
        },
        prisma,
      );
    } catch (err) {
      console.error(`Failed to seed entity "${entity.title}":`, err);
      throw err;
    }
  }
}

// ---------------------------------------------------------------------------
// BG3 Campaign Entities
// ---------------------------------------------------------------------------

const bg3Entities: EntitySeed[] = [
  // Characters
  {
    aliases: ["The Dark Urge", "Bhaalspawn"],
    dmNotes: "The player may discover Durge's Bhaal connection in Act 2.",
    fields: [
      { key: "role", value: "pc" },
      { key: "species", value: "Human" },
      { key: "occupation", value: "Adventurer" },
      { key: "attitude", value: "friendly" },
      { key: "appearance", value: "Pale skin, haunted eyes. Faint scars across the forearms." },
      { key: "personality", value: "Struggles between compassion and violent urges." },
      { key: "backstory", value: "Woke on the nautiloid with no memory and a tadpole behind the eye. Fragments of a bloody past surface unbidden." },
      { key: "location", value: "[[Emerald Grove]]" },
    ],
    summary: "An amnesiac adventurer with a dark past and an illithid tadpole.",
    tags: ["party", "bhaalspawn"],
    title: "Durge",
    typeKey: "character",
  },
  {
    aliases: ["Astarion Ancunín"],
    fields: [
      { key: "role", value: "companion" },
      { key: "species", value: "High Elf (Vampire Spawn)" },
      { key: "occupation", value: "Rogue" },
      { key: "attitude", value: "indifferent" },
      { key: "appearance", value: "Silver-white curly hair, pale skin, red eyes. Impeccably dressed even in the wild." },
      { key: "personality", value: "Sardonic, hedonistic, and deeply traumatized beneath the charm." },
      { key: "backstory", value: "Enslaved by the vampire lord [[Cazador Szarr]] for two centuries. Sees the tadpole as a chance at freedom — it lets him walk in sunlight." },
      { key: "location", value: "[[Emerald Grove]]" },
      { key: "currentHp", value: "28" },
      { key: "maxHp", value: "28" },
      { key: "armorClass", value: "15" },
      { key: "speed", value: "30 ft" },
      { key: "senses", value: "Darkvision 60 ft" },
    ],
    summary: "A charming vampire spawn rogue, recently freed from a nautiloid crash.",
    tags: ["party", "vampire", "undead"],
    title: "Astarion",
    typeKey: "character",
  },
  {
    aliases: ["Shadowheart of Shar"],
    fields: [
      { key: "role", value: "companion" },
      { key: "species", value: "Half-Elf" },
      { key: "occupation", value: "Cleric of Shar" },
      { key: "attitude", value: "indifferent" },
      { key: "appearance", value: "Dark hair in a high ponytail, angular features, Sharran tattoos on her wrists." },
      { key: "personality", value: "Guarded and devout, but questioning her faith more than she admits." },
      { key: "backstory", value: "A Dark Justiciar initiate carrying a mysterious artifact. Her memories have been magically suppressed." },
      { key: "secrets", value: "The artifact is a githyanki egg. Her parents are alive, imprisoned in Shar's Shadowfell domain." },
    ],
    summary: "A secretive half-elf cleric of Shar, guarding a mysterious artifact.",
    tags: ["party", "shar", "cleric"],
    title: "Shadowheart",
    typeKey: "character",
  },
  {
    aliases: ["The False God"],
    fields: [
      { key: "role", value: "villain" },
      { key: "species", value: "Illithid Elder Brain" },
      { key: "appearance", value: "A massive pulsing brain suspended in brine, threaded with Netherese magic." },
      { key: "backstory", value: "An elder brain enslaved by the Netherese Crown of Karsus, now controlled by the Dead Three's Chosen." },
      { key: "secrets", value: "The Absolute is not a god — it is an elder brain wearing the Crown of Karsus. The three Chosen (Orin, Gortash, Ketheric) use it to control the tadpoled thralls." },
    ],
    dmNotes: "Reveal the truth gradually. Act 1: rumor. Act 2: suspicion. Act 3: confrontation.",
    summary: "The false god worshipped by the cult — actually an enslaved elder brain.",
    tags: ["villain", "illithid", "dead-three"],
    title: "The Absolute",
    typeKey: "character",
  },
  {
    fields: [
      { key: "role", value: "villain" },
      { key: "species", value: "Human (Undead)" },
      { key: "occupation", value: "General of the Absolute's Army" },
      { key: "attitude", value: "hostile" },
      { key: "location", value: "[[Moonrise Towers]]" },
      { key: "currentHp", value: "200" },
      { key: "maxHp", value: "200" },
      { key: "armorClass", value: "18" },
      { key: "secrets", value: "Cannot truly die while Isobel lives and the Nightsong is imprisoned in the Shadowfell." },
    ],
    summary: "Immortal general of the Absolute's army, stationed at Moonrise Towers.",
    tags: ["villain", "undead", "boss"],
    title: "Ketheric Thorm",
    typeKey: "character",
  },
  {
    fields: [
      { key: "role", value: "villain" },
      { key: "species", value: "Human" },
      { key: "occupation", value: "Chosen of Bane, Archduke of Baldur's Gate" },
      { key: "attitude", value: "hostile" },
      { key: "location", value: "[[Baldurs Gate]]" },
    ],
    summary: "Tyrannical Archduke of Baldur's Gate and Chosen of Bane.",
    tags: ["villain", "boss", "bane"],
    title: "Enver Gortash",
    typeKey: "character",
  },
  {
    aliases: ["Cazador"],
    fields: [
      { key: "role", value: "villain" },
      { key: "species", value: "Elf (Vampire Lord)" },
      { key: "occupation", value: "Vampire Patriarch" },
      { key: "attitude", value: "hostile" },
      { key: "backstory", value: "Astarion's master. Plans to complete the Rite of Profane Ascension to become a vampire ascendant." },
      { key: "location", value: "[[Baldurs Gate]]" },
    ],
    summary: "Ancient vampire lord and Astarion's former master.",
    tags: ["villain", "vampire", "undead"],
    title: "Cazador Szarr",
    typeKey: "character",
  },

  // Locations
  {
    aliases: ["The Grove", "Druid Grove"],
    fields: [
      { key: "kind", value: "settlement" },
      { key: "description", value: "A druid grove sheltering tiefling refugees from Elturel. Under threat from a goblin army. The druids debate sealing the grove with a Rite of Thorns." },
      { key: "mood", value: "Tense, factional" },
      { key: "encounters", value: "Goblin raid, Kagha's snake, tiefling children training" },
      { key: "clues", value: "Halsin was taken by goblins to the Shattered Sanctum." },
    ],
    summary: "A druid grove sheltering tiefling refugees, threatened by goblin raiders.",
    tags: ["act-1", "druid", "tiefling"],
    title: "Emerald Grove",
    typeKey: "location",
  },
  {
    aliases: ["Moonrise"],
    fields: [
      { key: "kind", value: "stronghold" },
      { key: "region", value: "[[Shadow-Cursed Lands]]" },
      { key: "description", value: "A dark fortress on the edge of the Shadow-Cursed Lands. Headquarters of the Absolute's cult and General Ketheric Thorm." },
      { key: "mood", value: "Oppressive, cultish" },
      { key: "hazards", value: "Shadow curse (necrotic damage outside safe light). Requires moonlantern or Isobel's protection." },
      { key: "encounters", value: "Ketheric Thorm boss fight, Balthazar's undead lab, Oubliette prison cells" },
      { key: "secrets", value: "The Illithid colony and the Absolute's elder brain are deep beneath the towers." },
    ],
    summary: "Fortress headquarters of the Absolute's cult in the Shadow-Cursed Lands.",
    tags: ["act-2", "cult", "boss-location"],
    title: "Moonrise Towers",
    typeKey: "location",
  },
  {
    fields: [
      { key: "kind", value: "region" },
      { key: "description", value: "A vast region blighted by a supernatural curse of darkness. Undead roam, flora withers, and any creature without magical light protection takes necrotic damage." },
      { key: "mood", value: "Dread, desolation" },
      { key: "hazards", value: "Shadow curse: 2d6 necrotic per round without moonlantern or pixie blessing. Undead encounters at every rest." },
    ],
    summary: "A blighted region shrouded in supernatural darkness and undead.",
    tags: ["act-2", "shadow-curse"],
    title: "Shadow-Cursed Lands",
    typeKey: "location",
  },
  {
    aliases: ["BG", "The Gate"],
    fields: [
      { key: "kind", value: "city" },
      { key: "description", value: "The great city on the Sword Coast. Now under the grip of Archduke Gortash and threatened by an Absolute army from within. The Lower City hides both allies and the final confrontation." },
      { key: "mood", value: "Urban tension, martial law" },
      { key: "encounters", value: "Cazador's palace, Iron Throne underwater prison, Bhaal Temple, Elder Brain showdown" },
    ],
    summary: "The great Sword Coast city, now under Gortash's tyrannical rule.",
    tags: ["act-3", "city", "final"],
    title: "Baldurs Gate",
    typeKey: "location",
  },

  // Factions
  {
    fields: [
      { key: "description", value: "A fanatical cult worshipping the Absolute, a false god that is actually an enslaved elder brain. Members are implanted with illithid tadpoles that grant psionic powers but enable mind control." },
      { key: "goals", value: "Conquer the Sword Coast through the Absolute's army of thralls." },
      { key: "reputation", value: "Feared by all civilized peoples" },
      { key: "alliesEnemies", value: "Enemies: Harpers, Emerald Enclave, Baldur's Gate\nAllies: Goblin tribes, shadow-cursed undead" },
    ],
    summary: "The cult serving the false god known as the Absolute.",
    tags: ["antagonist", "cult"],
    title: "Cult of the Absolute",
    typeKey: "faction",
  },
  {
    fields: [
      { key: "description", value: "A secret network of spellcasters and spies dedicated to keeping the balance of power in Faerûn. Operating from Last Light Inn in the Shadow-Cursed Lands." },
      { key: "goals", value: "Infiltrate and destroy the Absolute's cult from within." },
      { key: "reputation", value: "Respected but secretive" },
      { key: "motto", value: "Down with tyranny. Fairness and equality for all." },
    ],
    summary: "A secret network opposing the Absolute from the shadows.",
    tags: ["ally", "act-2"],
    title: "The Harpers",
    typeKey: "faction",
  },

  // Items
  {
    fields: [
      { key: "kind", value: "Artifact (Helm)" },
      { key: "rarity", value: "legendary" },
      { key: "description", value: "A legendary Netherese artifact capable of reshaping reality. Currently fused to the elder brain beneath Moonrise Towers, granting the Chosen control over the Absolute." },
      { key: "effectSummary", value: "Grants dominion over an elder brain. Whoever wears it can command all creatures infected with modified illithid tadpoles." },
      { key: "attunement", value: "true" },
      { key: "curseSecret", value: "Destroys the wearer's free will if they lack the strength to master the crown." },
    ],
    dmNotes: "This is the campaign's MacGuffin. The final choice: destroy it, use it, or give it to the Emperor.",
    summary: "A Netherese artifact granting control over the elder brain.",
    tags: ["artifact", "netherese", "key-item"],
    title: "Crown of Karsus",
    typeKey: "item",
  },
  {
    fields: [
      { key: "kind", value: "Weapon (Trident)" },
      { key: "rarity", value: "very-rare" },
      { key: "description", value: "A golden trident crackling with divine energy. Wielded by the cleric Aylin, daughter of Selûne." },
      { key: "effectSummary", value: "+3 trident. Deals extra radiant damage. Once per long rest, cast Sunbeam." },
      { key: "attunement", value: "true" },
    ],
    summary: "Aylin's divine trident, radiating Selûne's power.",
    tags: ["weapon", "divine"],
    title: "The Blood of Lathander",
    typeKey: "item",
  },

  // Lore
  {
    fields: [
      { key: "topic", value: "Illithid Biology" },
      { key: "content", value: "Illithid tadpoles, when implanted in a humanoid host, begin the process of ceremorphosis — transforming the host into a mind flayer over days. The modified tadpoles used by the Absolute are different: they grant psionic powers and can be controlled through the elder brain, but ceremorphosis is delayed. Using tadpole powers accelerates the transformation." },
      { key: "relevance", value: "active" },
    ],
    summary: "How illithid tadpoles work and why the party's are different.",
    tags: ["illithid", "tadpole", "mechanic"],
    title: "Ceremorphosis and the Tadpole",
    typeKey: "lore",
  },
  {
    fields: [
      { key: "topic", value: "Shadow Curse" },
      { key: "source", value: "Art Cullagh's journal, Halsin" },
      { key: "content", value: "The Shadow Curse was created when Ketheric Thorm, grief-maddened by his daughter's death, turned to Shar and performed a dark ritual that cursed the land. It persists because the Nightsong — an immortal daughter of Selûne — is imprisoned in the Shadowfell beneath Moonrise Towers." },
      { key: "truth", value: "Freeing the Nightsong (Dame Aylin) will break the curse but also strip Ketheric of his immortality." },
    ],
    summary: "The origin and mechanism of the shadow curse blighting the land.",
    tags: ["shadow-curse", "act-2", "mystery"],
    title: "The Shadow Curse",
    typeKey: "lore",
  },

  // Notes
  {
    summary: "Key plot beats: Nautiloid crash → Emerald Grove → Goblin Camp → Underdark/Mountain Pass → Shadow-Cursed Lands → Moonrise Towers → Baldur's Gate → Elder Brain showdown.",
    tags: ["meta", "structure"],
    title: "Campaign Arc Overview",
    typeKey: "note",
  },
];

// ---------------------------------------------------------------------------
// ASOIAF Campaign Entities
// ---------------------------------------------------------------------------

const asoiafEntities: EntitySeed[] = [
  // Characters
  {
    aliases: ["Lord Snow", "The White Wolf", "Aegon Targaryen"],
    fields: [
      { key: "role", value: "pc" },
      { key: "species", value: "Human" },
      { key: "occupation", value: "Lord Commander of the Night's Watch" },
      { key: "attitude", value: "friendly" },
      { key: "appearance", value: "Long dark hair, grey Stark eyes, lean and solemn. Wears black Night's Watch garb." },
      { key: "personality", value: "Honor-bound to a fault. Brooding and dutiful, but capable of inspiring fierce loyalty." },
      { key: "backstory", value: "Raised as Ned Stark's bastard at [[Winterfell]]. Joined the Night's Watch and rose to Lord Commander. Knows the true threat lies beyond the Wall with the [[White Walkers]]." },
      { key: "location", value: "[[The Wall]]" },
      { key: "faction", value: "[[Night's Watch]]" },
      { key: "secrets", value: "True parentage: son of Rhaegar Targaryen and Lyanna Stark. Rightful heir to the Iron Throne." },
    ],
    dmNotes: "The R+L=J reveal should be a major campaign moment. Seed hints through Ned's memories and the Tower of Joy.",
    summary: "The bastard of Winterfell, now Lord Commander — hiding a royal secret.",
    tags: ["stark", "targaryen", "night's-watch"],
    title: "Jon Snow",
    typeKey: "character",
  },
  {
    aliases: ["Dany", "Mother of Dragons", "Khaleesi", "The Unburnt"],
    fields: [
      { key: "role", value: "ally" },
      { key: "species", value: "Human" },
      { key: "occupation", value: "Queen, Conqueror" },
      { key: "attitude", value: "friendly" },
      { key: "appearance", value: "Silver-white hair, violet eyes, slight build. Regal bearing even in exile." },
      { key: "personality", value: "Idealistic and fierce. Believes in breaking chains but can be ruthless when crossed." },
      { key: "backstory", value: "Last scion of House Targaryen (publicly). Hatched three dragons from stone eggs in Khal Drogo's funeral pyre. Conquered Slaver's Bay and now turns her eyes to Westeros." },
      { key: "secrets", value: "The dragons can be killed — but she may not survive without them either." },
    ],
    summary: "The last Targaryen queen, mother of three dragons, sailing for Westeros.",
    tags: ["targaryen", "dragon", "queen"],
    title: "Daenerys Targaryen",
    typeKey: "character",
  },
  {
    aliases: ["The Imp", "Halfman"],
    fields: [
      { key: "role", value: "companion" },
      { key: "species", value: "Human (Dwarf)" },
      { key: "occupation", value: "Advisor, Former Hand of the King" },
      { key: "attitude", value: "friendly" },
      { key: "appearance", value: "Mismatched eyes (green and black), stunted limbs, a sharp wit written on a scarred face." },
      { key: "personality", value: "Brilliant, cynical, and surprisingly compassionate. Uses humor as armor." },
      { key: "backstory", value: "Youngest son of Tywin Lannister. Killed his father after learning the truth about Tysha. Fled to Essos and joined [[Daenerys Targaryen]] as advisor." },
      { key: "location", value: "[[Meereen]]" },
    ],
    summary: "The exiled Lannister dwarf, now serving as Daenerys's Hand.",
    tags: ["lannister", "advisor", "exile"],
    title: "Tyrion Lannister",
    typeKey: "character",
  },
  {
    aliases: ["Littlefinger"],
    fields: [
      { key: "role", value: "villain" },
      { key: "species", value: "Human" },
      { key: "occupation", value: "Lord Protector of the Vale" },
      { key: "attitude", value: "indifferent" },
      { key: "appearance", value: "Slight build, pointed goatee, mocking grey-green eyes. Always impeccably dressed." },
      { key: "personality", value: "Calculating, patient, and utterly without scruple. Chaos is a ladder." },
      { key: "backstory", value: "A minor lord's son who rose through cunning and coin to become Master of Coin, then Lord Protector of the Vale. Orchestrated Jon Arryn's murder and set the War of the Five Kings in motion." },
      { key: "secrets", value: "Murdered Lysa Arryn. Betrayed Ned Stark. His ultimate goal is the Iron Throne with Sansa Stark at his side." },
    ],
    dmNotes: "Littlefinger should always have 2-3 schemes running. Never let the party feel safe around him.",
    summary: "The scheming Lord Protector of the Vale — chaos is a ladder.",
    tags: ["villain", "schemer", "vale"],
    title: "Petyr Baelish",
    typeKey: "character",
  },
  {
    aliases: ["King of the Dead"],
    fields: [
      { key: "role", value: "villain" },
      { key: "species", value: "Other (Created by Children of the Forest)" },
      { key: "occupation", value: "Leader of the White Walkers" },
      { key: "attitude", value: "hostile" },
      { key: "appearance", value: "Tall, gaunt, ice-blue skin with a crown of horns. Eyes like frozen stars." },
      { key: "backstory", value: "The first White Walker, created thousands of years ago by the Children of the Forest as a weapon against the First Men. Now commands an army of the dead." },
      { key: "currentHp", value: "999" },
      { key: "maxHp", value: "999" },
      { key: "armorClass", value: "22" },
    ],
    summary: "The ancient leader of the White Walkers, marching south with an army of the dead.",
    tags: ["villain", "white-walker", "boss", "undead"],
    title: "The Night King",
    typeKey: "character",
  },
  {
    aliases: ["Lady Stoneheart"],
    fields: [
      { key: "role", value: "quest-giver" },
      { key: "species", value: "Human (Undead)" },
      { key: "occupation", value: "Leader of the Brotherhood Without Banners" },
      { key: "attitude", value: "hostile" },
      { key: "appearance", value: "A waterlogged corpse with a slashed throat, wild red-grey hair. Her eyes burn with vengeance." },
      { key: "backstory", value: "Catelyn Stark, murdered at the Red Wedding, resurrected by Beric Dondarrion. Now leads the Brotherhood in a campaign of merciless revenge against anyone connected to the Freys, Boltons, or Lannisters." },
      { key: "secrets", value: "She retains fragments of Catelyn's memories but is driven purely by vengeance. Cannot truly speak — only rasp." },
    ],
    dmNotes: "A great mid-campaign reveal. The party hears rumors of a hooded woman hanging Freys, then finally meets her.",
    summary: "The undead Catelyn Stark, resurrected and consumed by vengeance.",
    tags: ["stark", "undead", "brotherhood", "secret"],
    title: "Catelyn Stark",
    typeKey: "character",
  },

  // Locations
  {
    aliases: ["Seat of House Stark"],
    fields: [
      { key: "kind", value: "stronghold" },
      { key: "region", value: "[[The North]]" },
      { key: "description", value: "The ancient seat of House Stark. A vast granite fortress with hot springs running through its walls, keeping it warm even in the deepest winter. The crypts below hold generations of Stark dead." },
      { key: "mood", value: "Cold, ancient, somber" },
      { key: "notableFeatures", value: "Hot springs, crypts, godswood with heart tree, broken tower" },
      { key: "hazards", value: "Currently occupied by Bolton forces after Theon's betrayal and sack." },
      { key: "secrets", value: "Lyanna Stark's tomb in the crypts may hold proof of Jon Snow's true parentage." },
    ],
    summary: "Ancient seat of House Stark, now occupied by the Boltons.",
    tags: ["stark", "castle", "north"],
    title: "Winterfell",
    typeKey: "location",
  },
  {
    aliases: ["Castle Black"],
    fields: [
      { key: "kind", value: "stronghold" },
      { key: "region", value: "[[The North]]" },
      { key: "description", value: "A massive wall of ice, 700 feet tall and 300 miles long, built by Brandon the Builder to keep the White Walkers at bay. Manned by the dwindling Night's Watch." },
      { key: "mood", value: "Bleak, desperate, duty-bound" },
      { key: "hazards", value: "Wildling raids, wight incursions, bitter cold. The magic woven into the Wall prevents the dead from crossing — for now." },
      { key: "encounters", value: "White Walker scouts, wildling diplomacy, Night's Watch mutiny" },
    ],
    summary: "The great ice wall defending the realms of men from the dead.",
    tags: ["night's-watch", "north", "defense"],
    title: "The Wall",
    typeKey: "location",
  },
  {
    fields: [
      { key: "kind", value: "region" },
      { key: "description", value: "The vast, cold kingdom stretching from the Neck to the Wall. Sparsely populated, fiercely independent, and loyal to the Starks — in principle." },
      { key: "mood", value: "Wild, harsh, proud" },
    ],
    summary: "The largest and coldest of the Seven Kingdoms, Stark territory.",
    tags: ["region", "stark"],
    title: "The North",
    typeKey: "location",
  },
  {
    aliases: ["The Red Keep"],
    fields: [
      { key: "kind", value: "city" },
      { key: "description", value: "Capital of the Seven Kingdoms. A teeming city of half a million souls, dominated by the Red Keep atop Aegon's Hill. The Iron Throne sits in the Great Hall." },
      { key: "mood", value: "Scheming, dangerous, magnificent" },
      { key: "notableFeatures", value: "Red Keep, Great Sept of Baelor (destroyed), Flea Bottom, Blackwater Bay" },
      { key: "encounters", value: "Court intrigue, smallfolk unrest, Sparrow militant patrols" },
    ],
    summary: "Capital of the Seven Kingdoms and seat of the Iron Throne.",
    tags: ["capital", "politics", "crown"],
    title: "King's Landing",
    typeKey: "location",
  },
  {
    fields: [
      { key: "kind", value: "city" },
      { key: "description", value: "A great pyramid city in Slaver's Bay, conquered by Daenerys Targaryen. She rules from the Great Pyramid while facing insurgency from the Sons of the Harpy." },
      { key: "mood", value: "Exotic, volatile, revolutionary" },
      { key: "hazards", value: "Sons of the Harpy insurgency, plague, besieging armies from Yunkai and Volantis" },
    ],
    summary: "Daenerys's conquered city in Slaver's Bay, beset by insurgency.",
    tags: ["essos", "targaryen", "slaver's-bay"],
    title: "Meereen",
    typeKey: "location",
  },

  // Factions
  {
    fields: [
      { key: "description", value: "An ancient order sworn to defend the realms of men from threats beyond the Wall. Once noble, now a shadow of its former self — manned by criminals, exiles, and the desperate few." },
      { key: "goals", value: "Hold the Wall. Warn the Seven Kingdoms of the White Walker threat. Survive." },
      { key: "reputation", value: "Respected in the North, ignored or mocked elsewhere" },
      { key: "motto", value: "Night gathers, and now my watch begins." },
      { key: "alliesEnemies", value: "Allies: Free Folk (uneasy), House Stark\nEnemies: White Walkers, internal mutineers" },
    ],
    summary: "The dwindling order guarding the Wall against the dead.",
    tags: ["north", "military", "honor"],
    title: "Night's Watch",
    typeKey: "faction",
  },
  {
    fields: [
      { key: "description", value: "The wealthiest house in Westeros. Their gold mines fund armies and buy loyalty. Currently hold the Iron Throne through Tommen Baratheon (actually a Lannister bastard)." },
      { key: "goals", value: "Maintain power. Crush rebellion. Ensure Lannister dominance for generations." },
      { key: "reputation", value: "Rich, ruthless, powerful" },
      { key: "motto", value: "Hear Me Roar! (unofficial: A Lannister always pays his debts)" },
      { key: "alliesEnemies", value: "Allies: House Tyrell (fragile), the Crown\nEnemies: House Stark (remnants), House Martell, House Greyjoy" },
    ],
    summary: "The richest and most powerful house, holding the Iron Throne through proxies.",
    tags: ["great-house", "crown", "politics"],
    title: "House Lannister",
    typeKey: "faction",
  },
  {
    fields: [
      { key: "description", value: "The army of the dead, led by the Night King and his White Walker lieutenants. Wights are reanimated corpses; White Walkers are ancient ice creatures of terrible power." },
      { key: "goals", value: "Breach the Wall. Extinguish all life. Bring the Long Night." },
      { key: "reputation", value: "Myth to most, existential terror to those who know" },
      { key: "alliesEnemies", value: "Enemies: All living things\nAllies: None (undead thralls)" },
    ],
    summary: "The ancient ice creatures and their army of reanimated dead.",
    tags: ["villain", "undead", "existential-threat"],
    title: "White Walkers",
    typeKey: "faction",
  },

  // Items
  {
    aliases: ["Stark Greatsword"],
    fields: [
      { key: "kind", value: "Weapon (Greatsword)" },
      { key: "rarity", value: "legendary" },
      { key: "description", value: "The Stark ancestral greatsword, forged from Valyrian steel. After Ned Stark's execution, Tywin Lannister had it melted down and reforged into two swords: Oathkeeper and Widow's Wail." },
      { key: "effectSummary", value: "Valyrian steel. Can kill White Walkers. Reforged into Oathkeeper (given to Brienne) and Widow's Wail (given to Joffrey, then Tommen)." },
    ],
    summary: "The lost Stark ancestral Valyrian steel greatsword, now reforged into two blades.",
    tags: ["valyrian-steel", "stark", "destroyed"],
    title: "Ice",
    typeKey: "item",
  },
  {
    fields: [
      { key: "kind", value: "Weapon (Bastard Sword)" },
      { key: "rarity", value: "very-rare" },
      { key: "owner", value: "[[Jon Snow]]" },
      { key: "description", value: "A Valyrian steel bastard sword with a white wolf pommel. Given to Jon Snow by Lord Commander Jeor Mormont." },
      { key: "effectSummary", value: "Valyrian steel. +2 bastard sword. Kills White Walkers on hit." },
      { key: "attunement", value: "true" },
    ],
    summary: "Jon Snow's Valyrian steel sword — one of the few weapons that can slay White Walkers.",
    tags: ["valyrian-steel", "stark", "key-item"],
    title: "Longclaw",
    typeKey: "item",
  },

  // Lore
  {
    fields: [
      { key: "topic", value: "Prophecy" },
      { key: "source", value: "Melisandre, ancient texts" },
      { key: "content", value: "The Prince That Was Promised, also called Azor Ahai reborn, will be born amidst salt and smoke and wake dragons from stone. They will wield Lightbringer and end the Long Night. Melisandre believes it is Stannis, then Jon Snow. It may be Daenerys. The prophecy is deliberately ambiguous." },
      { key: "relevance", value: "active" },
      { key: "truth", value: "The prophecy may refer to multiple people — or no one. It is a narrative lens, not a guarantee." },
    ],
    summary: "The ancient prophecy of a hero who will end the Long Night.",
    tags: ["prophecy", "mystery", "endgame"],
    title: "Azor Ahai / The Prince That Was Promised",
    typeKey: "lore",
  },
  {
    fields: [
      { key: "topic", value: "Secret History" },
      { key: "source", value: "Howland Reed (only living witness)" },
      { key: "content", value: "Rhaegar Targaryen did not kidnap Lyanna Stark — they eloped. Lyanna died in the Tower of Joy after giving birth to a son, whom Ned Stark raised as his own bastard: Jon Snow. Jon's true name is Aegon Targaryen." },
      { key: "relevance", value: "active" },
      { key: "truth", value: "This makes Jon the legitimate heir to the Iron Throne ahead of Daenerys." },
    ],
    dmNotes: "The biggest reveal in the campaign. Drop hints through dreams, visions at the heart tree, and Howland Reed.",
    summary: "The truth of Jon Snow's parentage — Rhaegar and Lyanna's secret son.",
    tags: ["secret", "parentage", "endgame", "targaryen", "stark"],
    title: "R + L = J",
    typeKey: "lore",
  },

  // Notes
  {
    summary: "Act 1: The North (Jon at the Wall, Bolton conflict). Act 2: Essos (Dany's campaign, Tyrion joins). Act 3: Convergence (Dany sails west, White Walkers breach the Wall). Climax: Battle for the Dawn + Iron Throne.",
    tags: ["meta", "structure"],
    title: "Campaign Arc Overview",
    typeKey: "note",
  },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("Seeding test user and campaigns...");

  // Find existing test user — sign up via the app first
  const user = await prisma.user.findUnique({
    where: { email: "test@test.test" },
  });
  if (!user) {
    console.error("User test@test.test not found. Sign up in the app first, then re-run the seed.");
    process.exit(1);
  }

  // -- Campaign 1: Baldur's Gate 3 --
  const bg3Campaign = await getOrCreateCampaign(
    user.id,
    "Descent into Avernus (BG3)",
    "A nautiloid crash, an illithid tadpole, and the fate of the Sword Coast. Baldur's Gate 3 flavored campaign.",
  );
  await ensureCoreEntityTypesForCampaign(bg3Campaign.id);
  console.log(`  BG3 campaign: ${bg3Campaign.id}`);
  await seedEntities(bg3Campaign.id, user.id, bg3Entities);
  console.log("  BG3 entities seeded.");

  // -- Campaign 2: ASOIAF --
  const asoiafCampaign = await getOrCreateCampaign(
    user.id,
    "A Song of Ice and Fire",
    "The game of thrones. The war for the dawn. Winter is coming.",
  );
  await ensureCoreEntityTypesForCampaign(asoiafCampaign.id);
  console.log(`  ASOIAF campaign: ${asoiafCampaign.id}`);
  await seedEntities(asoiafCampaign.id, user.id, asoiafEntities);
  console.log("  ASOIAF entities seeded.");

  console.log("\nDone! Seed data created for test@test.test.");
}

async function getOrCreateCampaign(userId: string, name: string, description: string) {
  // Check if user already has a campaign with this name
  const existing = await prisma.campaign.findFirst({
    where: {
      members: { some: { userId } },
      name,
    },
  });
  if (existing) return existing;

  const { campaign } = await createWorkspaceWithCampaign({
    campaignName: name,
    description,
    ownerUserId: userId,
    workspaceName: "Test Table",
  });
  return campaign;
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
