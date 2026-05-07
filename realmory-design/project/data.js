/* Sample data for the prototype */
window.RM_DATA = (function () {
  const entities = [
    { id: 'e1', type: 'character', title: 'Vaelith Nightwhisper', sub: 'Drow archmage · The Obsidian Spire',
      tags: ['antagonist', 'mage', 'arc-2'],
      summary: 'Once a Lloth-sworn matron mother. Now claims neutrality, but the party found her ledger of soul-debts.',
      hp: { cur: 84, max: 96 }, ac: 17, init: '+3', cr: '12',
      conditions: ['Mage Armor'],
      attitude: 'Hostile',
      location: 'Obsidian Spire, Floor 7' },
    { id: 'e2', type: 'character', title: 'Ironbeard Korrim', sub: 'Dwarven warden · Ally',
      tags: ['ally', 'arc-1'], summary: 'Lost his thane to the cult. Owes the party a forge-debt.',
      hp: { cur: 62, max: 62 }, ac: 18, init: '+1', attitude: 'Friendly', location: 'Anvilrest' },
    { id: 'e3', type: 'character', title: 'The Hollow Choir', sub: 'Faceless cult · Recurring',
      tags: ['cult', 'mystery'], summary: 'Veiled singers who appear after each blood moon.', attitude: 'Hostile' },
    { id: 'e4', type: 'location', title: 'Obsidian Spire',
      sub: 'Black-glass tower · 7 floors',
      tags: ['dungeon', 'arc-2'],
      summary: 'A spiral tower of cooled volcanic glass. Each floor sings a different chord at dusk.' },
    { id: 'e5', type: 'location', title: 'Anvilrest',
      sub: 'Mountain settlement · 600 souls',
      tags: ['safe-haven', 'arc-1'],
      summary: 'Carved into the side of Mount Thrune. Home to the dwarven smiths and the Rust Inn.' },
    { id: 'e6', type: 'location', title: 'The Sundered Bazaar',
      sub: 'Market plane · pocket dimension',
      tags: ['planar', 'merchant'],
      summary: 'A market that drifts between worlds at midnight. Coin must be paid in memories.' },
    { id: 'e7', type: 'item', title: 'Lantern of the Lost Hour',
      sub: 'Wondrous · Attuned to Mira',
      tags: ['arc-1', 'plot'], summary: 'Reveals the last face a person loved. Charges: 3/7.' },
    { id: 'e8', type: 'item', title: 'Pact-Iron Dagger',
      sub: 'Cursed · +1',
      tags: ['cursed'], summary: 'Hums when within 30ft of an unfulfilled oath.' },
    { id: 'e9', type: 'faction', title: 'The Brass Concord',
      sub: 'Merchant cabal · Neutral',
      tags: ['politics'], summary: 'Holds the ledgers for half the trade routes east of the Spine.' },
    { id: 'e10', type: 'lore', title: 'The Sundering of Vael',
      sub: '843 years ago',
      tags: ['history', 'cosmology'], summary: 'When the moon split, three goddesses fell silent.' },
    { id: 'e11', type: 'character', title: 'Mira Tallowe',
      sub: 'Halfling lantern-keeper',
      tags: ['ally'], summary: 'Keeper of the Lantern of the Lost Hour. Reluctant prophet.' },
    { id: 'e12', type: 'item', title: 'Ledger of Soul-Debts',
      sub: 'Artifact · Recovered',
      tags: ['plot', 'arc-2'], summary: 'Black bound book listing names and the hours they owe to the dark.' },
  ];

  const sessions = [
    { id: 's12', n: 12, title: 'Into the Spire', when: 'Friday · 7:30pm', status: 'prep', scenes: 4 },
    { id: 's11', n: 11, title: 'The Brass Concord\u2019s Ledger', when: 'Last Friday', status: 'done', scenes: 5 },
    { id: 's10', n: 10, title: 'Mira\u2019s Choice', when: '2 weeks ago', status: 'done', scenes: 3 },
    { id: 's09', n: 9, title: 'The Sundered Bazaar', when: '3 weeks ago', status: 'done', scenes: 6 },
  ];

  const initiative = [
    { name: 'Kael (PC)', init: 22, hp: 41, max: 41, ac: 16, you: false, pc: true,  status: ['Bless'] },
    { name: 'Vaelith Nightwhisper', init: 19, hp: 84, max: 96, ac: 17, you: true, pc: false, status: ['Mage Armor'] },
    { name: 'Sera (PC)', init: 17, hp: 28, max: 33, ac: 14, pc: true, status: ['Bless'] },
    { name: 'Choir Acolyte ×3', init: 14, hp: 22, max: 22, ac: 13, status: [] },
    { name: 'Bren (PC)', init: 12, hp: 36, max: 36, ac: 19, pc: true, status: [] },
    { name: 'Spire Guardian', init: 9, hp: 110, max: 110, ac: 18, status: ['Bloodied'] },
    { name: 'Tessa (PC)', init: 7, hp: 9, max: 26, ac: 12, pc: true, status: ['Concentrating', 'Below half'] },
  ];

  return { entities, sessions, initiative };
})();
