// Complete 12 Sunlight Skills, 7 Multi-Act Story Campaign Levels (7,400+ px each!), Dungeon Puzzles, Ambush Waves & Lore

window.SKILLS_DATA = {
  elf: [
    {
      id: 'nova_rain',
      key: '1',
      name: 'Nova Rain',
      cost: 35,
      icon: '🌧️',
      tags: ['AOE RAIN', 'CROWD CLEAR'],
      art: 'assets/art/melith_skills.jpg',
      desc: 'Rains 16 violet sun-shards down in front of you.'
    },
    {
      id: 'helios_snare',
      key: '2',
      name: 'Helios Snare',
      cost: 25,
      icon: '⛓️',
      tags: ['ROOT 4.5s', 'BOSS LOCK'],
      art: 'assets/art/melith_skills.jpg',
      desc: 'Chains enemies and bosses in place for 4.5 seconds.'
    },
    {
      id: 'solar_flare',
      key: '3',
      name: 'Solar Flare',
      cost: 30,
      icon: '☀️',
      tags: ['STUN', 'IGNITES'],
      art: 'assets/art/melith_skills.jpg',
      desc: 'Stuns nearby foes and ignites flammable hazards.'
    },
    {
      id: 'prism_mirror',
      key: '4',
      name: 'Prism Mirror',
      cost: 30,
      icon: '💎',
      tags: ['SHIELD', '3X ARROWS'],
      art: 'assets/art/melith_skills.jpg',
      desc: 'Blocks enemy shots and splits your arrows into 3.'
    },
    {
      id: 'sun_mark',
      key: '5',
      name: "Tracker's Mark",
      cost: 25,
      icon: '🎯',
      tags: ['+45% DMG', 'MARK 8s'],
      art: 'assets/art/melith_skills.jpg',
      desc: 'Marks a target so every hit deals +45% bonus damage.'
    },
    {
      id: 'dawns_embrace',
      key: '6',
      name: "Dawn's Embrace",
      cost: 60,
      icon: '💛',
      tags: ['+40 HP', 'HASTE 8s'],
      art: 'assets/art/melith_skills.jpg',
      desc: 'Restores 40 HP and boosts speed for 8 seconds.'
    }
  ],
  kid: [
    {
      id: 'trashcan_rocket',
      key: '1',
      name: 'Trashcan Rocket',
      cost: 30,
      icon: '🚀',
      tags: ['INVINCIBLE', 'SMASH WALLS'],
      art: 'assets/art/skill_rocket.jpg',
      desc: 'Rockets forward invincible, smashing foes and barricades.'
    },
    {
      id: 'recess_rumble',
      key: '2',
      name: 'Recess Rumble',
      cost: 25,
      icon: '🐰',
      tags: ['BUNNY STUN', 'SCALES UP'],
      art: 'assets/art/skill_rabbits.jpg',
      desc: 'Summons rescued Sun-Bunnies to trip and stun foes.'
    },
    {
      id: 'static_skateboard',
      key: '3',
      name: 'Static Skate',
      cost: 30,
      icon: '🛹',
      tags: ['+35% SPEED', 'ZAP TRAIL'],
      art: 'assets/art/dawn_sheet.jpg',
      desc: 'Boosts run speed with a crackling shockwave trail.'
    },
    {
      id: 'cardboard_shield',
      key: '4',
      name: 'Cardboard Shield',
      cost: 0,
      icon: '🛡️',
      tags: ['FREE PARRY', '+25 SUN'],
      art: 'assets/art/dawn_sheet.jpg',
      desc: 'Reflects hits back for double damage and +25 Sunlight.'
    },
    {
      id: 'glitter_bomb',
      key: '5',
      name: 'Glitter Bomb',
      cost: 25,
      icon: '✨',
      tags: ['CONFUSE', 'CROWD'],
      art: 'assets/art/dawn_sheet.jpg',
      desc: 'Dazzles enemies so they stumble and lose focus.'
    },
    {
      id: 'big_league_hr',
      key: '6',
      name: 'Big League HR',
      cost: 75,
      icon: '⚾',
      tags: ['MEGA SLAM', 'FINISHER'],
      art: 'assets/art/skill_homerun.jpg',
      desc: 'Unleashes a giant golden bat swing that shatters walls.'
    }
  ]
};

window.SHOP_ITEMS = [
  {
    id: 'pizza_slice',
    name: 'Hot Pepperoni Slice',
    cost: 20,
    costScale: 0,
    maxStacks: 99,
    category: 'Heal',
    icon: '🍕',
    desc: 'Restores +50 HP right away.'
  },
  {
    id: 'summon_shredder',
    name: 'Tip Shredder (Boss Assist)',
    cost: 40,
    costScale: 0,
    maxStacks: 1,
    category: 'Companion',
    icon: '🦝',
    desc: 'Skates into boss fights tossing 60-dmg slices.'
  },
  {
    id: 'lucky_sneakers',
    name: 'Lucky High-Tops',
    cost: 55,
    costScale: 25,
    maxStacks: 3,
    category: 'Speed Gear',
    icon: '👟',
    desc: '+25% run speed and sharper air control.'
  },
  {
    id: 'sun_battery',
    name: 'Overclocked Cereal Prize',
    cost: 65,
    costScale: 25,
    maxStacks: 3,
    category: 'Sun Meter',
    icon: '⚡',
    desc: '+35% Sunlight gain and wider Sweet-Spot timing.'
  },
  {
    id: 'extra_ember_life',
    name: 'Sacred Ember Heart',
    cost: 75,
    costScale: 20,
    maxStacks: 3,
    category: 'Life Spark',
    icon: '🔥',
    desc: 'Adds +1 Ember Life to keep your run going.'
  },
  {
    id: 'amber_charm',
    name: 'Juniper Ember Charm',
    cost: 85,
    costScale: 35,
    maxStacks: 3,
    category: 'Attack Gear',
    icon: '🗡️',
    desc: '+25% attack damage and ignites flammable foes.'
  },
  {
    id: 'juniper_blessing',
    name: "Juniper's Star-Crown",
    cost: 220,
    costScale: 0,
    maxStacks: 1,
    category: 'Legendary',
    icon: '👑',
    desc: '+60 Max HP, all 12 skills, and Junie the Bunny.'
  }
];

window.BESTIARY_DATA = [
  {
    name: 'Melith, Guardian of the Juniper Grove',
    tag: 'Protagonist (Fantasy Form)',
    art: 'assets/sprites/portrait_melith.png',
    desc: 'High-elf Sun Tracker sworn to protect the Sacred Juniper Tree. Double-jump, 800 px/s air dash, and a 3-hit piercing bow combo that activates distant Sun-Crystal Orbs.'
  },
  {
    name: 'Dawn, The Cul-de-Sac Scrapper',
    tag: 'Protagonist (Suburbs Form)',
    art: 'assets/sprites/portrait_dawn.png',
    desc: 'Wakes up on Juniper Lane in a purple hoodie wielding a fallen Juniper branch glowing with the memory of the sun! Her 3rd-hit Grand Slam shatters Cracked Barricades.'
  },
  {
    name: 'Junie, The Legendary Star-Bunny',
    tag: "Juniper's Secret Companion",
    art: 'assets/art/skill_rabbits.jpg',
    desc: 'Type J-U-N-I-P-E-R during gameplay (or unlock Juniper’s Star-Crown at Shredder’s Ramp) to summon Junie, who fires homing starlight bolts!'
  },
  {
    name: 'Boss 1: Kimmy Gobliner & Moss-Spider',
    tag: 'Chapter 1 Boss',
    art: 'assets/sprites/portrait_kimmy.png',
    desc: 'A goblin with a Napoleon complex riding a giant Moss-Spider. Sprays purple webs that ground your double-jump, tosses dynamite sticks, and charges when enraged!'
  },
  {
    name: "Boss 2 & 7: Troll King Gax'nar",
    tag: 'Castle of Lore / Reality Breaker',
    art: 'assets/sprites/portrait_gaxnar.png',
    desc: 'Stole the Eternal Ember from the Sacred Juniper Tree! In the Finale, he tears reality mid-fight between the Forest and the Suburbs.'
  },
  {
    name: 'Boss 3 & 4: Door Salesman & Sue Her (Karen Mom)',
    tag: 'Suburban Mini-Bosses',
    art: 'assets/sprites/portrait_salesman.png',
    desc: 'The Door Salesman blocks frontal attacks with dual oak doors until you Dash behind him! Sue Her sprays flammable hairspray clouds that explode when hit by Melith’s sunlight!'
  },
  {
    name: 'Shredder the Skateboarding Raccoon',
    tag: 'Rad Helper & Pizza Merchant',
    art: 'assets/sprites/portrait_raccoon.png',
    desc: 'Waits in Act III of every chapter by his skate ramp. Spend Gems from Ambush Waves to buy upgrades, extra Ember Lives, or Boss Assists!'
  }
];

window.LEVELS_DATA = [
  // =========================================================================
  // CHAPTER 1-1: WHISPERING WOODS — CANOPY TRAIL (5,600 PX, NON-BOSS STAGE!)
  // =========================================================================
  {
    id: 1,
    noBoss: true,
    title: 'Ch.1-1: Whispering Woods (Canopy Trail)',
    subtitle: 'The Sunless Canopy — Exploration & Sun-Shrine Trail',
    reality: 'fantasy',
    defaultForm: 'elf',
    bgKey: 'woods',
    music: 'fantasy',
    width: 5600,
    windX: 0,
    sludge: false,
    introDialogue: [],
    decorations: [
      { sprite: 'prop_stump_glow', x: 240, y: 540, h: 95 },
      { sprite: 'prop_stump', x: 1180, y: 540, h: 90 },
      { sprite: 'prop_arch', x: 2180, y: 540, h: 135 },
      { sprite: 'prop_stump_glow', x: 3260, y: 540, h: 95 },
      { sprite: 'prop_arch', x: 5260, y: 540, h: 140 }
    ],
    platforms: [
      // ACT I: Treetop Canopy & Briar Alcoves (0 .. 1520)
      { x: 0, y: 540, w: 880, h: 140, style: 'grass' },
      { x: 260, y: 420, w: 210, h: 22, style: 'wood' },
      { x: 520, y: 320, w: 220, h: 22, style: 'wood' },
      { x: 760, y: 220, w: 200, h: 22, style: 'wood' },
      // Small creek gap (880..1040)
      { x: 1040, y: 540, w: 460, h: 140, style: 'grass' },
      { x: 1140, y: 400, w: 220, h: 22, style: 'wood' },

      // ACT II: Sun-Orb Chasm #1 & Hollow Glade Ambush (1800 .. 3280)
      // Gap (1500..1800 — bridged by Sun-Crystal Orb #1!)
      { x: 1800, y: 540, w: 1480, h: 140, style: 'grass' },
      { x: 1960, y: 410, w: 210, h: 22, style: 'wood' },
      { x: 2380, y: 340, w: 250, h: 22, style: 'stone' },
      { x: 2800, y: 410, w: 210, h: 22, style: 'wood' },

      // ACT III: Canopy Gliders & Ancient Sun-Shrine (3560 .. 4120)
      // Gap (3280..3560 — crossed via Moving Canopy Lift!)
      { x: 3560, y: 540, w: 560, h: 140, style: 'grass' },
      { x: 3620, y: 400, w: 200, h: 22, style: 'stone' },
      { x: 3740, y: 290, w: 280, h: 22, style: 'stone' },

      // ACT IV: Sun-Orb Chasm #2 & The Sunlit Sanctuary Clearing (4400 .. 5600)
      // Gap (4120..4400 — bridged by Sun-Crystal Orb #2!)
      { x: 4400, y: 540, w: 1200, h: 140, style: 'grass' },
      { x: 4580, y: 410, w: 220, h: 22, style: 'wood' },
      { x: 4920, y: 320, w: 240, h: 22, style: 'stone' }
    ],
    movingPlatforms: [
      { x: 3310, y: 460, w: 150, h: 22, dx: 120, dy: -30, speed: 1.9, style: 'wood' }
    ],
    bouncers: [
      { x: 480, y: 540, jumpVy: -760 },
      { x: 1880, y: 540, jumpVy: -760 },
      { x: 3600, y: 540, jumpVy: -790 }
    ],
    orbs: [
      {
        x: 1650,
        y: 310,
        activated: false,
        bridgePlatform: { x: 1490, y: 520, w: 320, h: 24, style: 'stone' }
      },
      {
        x: 4260,
        y: 300,
        activated: false,
        bridgePlatform: { x: 4110, y: 520, w: 300, h: 24, style: 'stone' }
      }
    ],
    barricades: [
      { x: 1360, y: 540, h: 115, broken: false },
      { x: 4520, y: 540, h: 115, broken: false }
    ],
    ambushes: [
      {
        triggerX: 2460,
        lockMinX: 2040,
        lockMaxX: 3020,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'goblin', x: 2140, y: 540, hp: 55, maxHp: 55, atk: 11, w: 32, h: 48 },
            { type: 'mushroom', x: 2860, y: 540, hp: 50, maxHp: 50, atk: 10, w: 32, h: 36 }
          ],
          [
            { type: 'spider', x: 2180, y: 540, hp: 55, maxHp: 55, atk: 11, w: 36, h: 28 },
            { type: 'goblin', x: 2500, y: 340, hp: 60, maxHp: 60, atk: 12, w: 32, h: 48 },
            { type: 'goblin', x: 2880, y: 540, hp: 60, maxHp: 60, atk: 12, w: 32, h: 48 }
          ]
        ]
      },
      {
        triggerX: 4820,
        lockMinX: 4460,
        lockMaxX: 5240,
        cleared: false,
        dropKey: false,
        isSanctuaryGuard: true,
        waves: [
          [
            { type: 'goblin', x: 4560, y: 540, hp: 65, maxHp: 65, atk: 12, w: 32, h: 48 },
            { type: 'spider', x: 5020, y: 320, hp: 60, maxHp: 60, atk: 12, w: 36, h: 28 },
            { type: 'mushroom', x: 5120, y: 540, hp: 60, maxHp: 60, atk: 11, w: 32, h: 36 }
          ]
        ]
      }
    ],
    gates: [
      { x: 3160, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 1860, y: 540, active: false },
      { x: 4460, y: 540, active: false }
    ],
    shrines: [
      {
        x: 3880,
        y: 290,
        rewardSkillId: 'nova_rain',
        rewardName: '🌧️ NOVA RAIN',
        claimed: false
      }
    ],
    raccoonX: null,
    enemies: [
      { type: 'mushroom', x: 420, y: 540, hp: 45, maxHp: 45, atk: 10, w: 32, h: 36 },
      { type: 'goblin', x: 720, y: 540, hp: 55, maxHp: 55, atk: 11, w: 32, h: 48 },
      { type: 'spider', x: 1220, y: 540, hp: 50, maxHp: 50, atk: 10, w: 36, h: 28 },
      { type: 'goblin', x: 2020, y: 410, hp: 55, maxHp: 55, atk: 11, w: 32, h: 48 },
      { type: 'mushroom', x: 3720, y: 540, hp: 55, maxHp: 55, atk: 11, w: 32, h: 36 }
    ],
    boss: null
  },

  // =========================================================================
  // CHAPTER 1-2: DEEP WHISPERING WOODS — SPIDER'S HOLLOW (7,400 PX, WORLD 1 BOSS)
  // =========================================================================
  {
    id: 1.5,
    title: "Ch.1-2: Whispering Woods (Spider's Hollow)",
    subtitle: 'Lair of Kimmy Gobliner & Giant Moss-Spider',
    reality: 'fantasy',
    defaultForm: 'elf',
    bgKey: 'woods',
    music: 'fantasy',
    width: 7400,
    windX: 0,
    sludge: false,
    introDialogue: [
      {
        speaker: 'MELITH (GUARDIAN OF THE JUNIPER GROVE)',
        portrait: 'assets/sprites/portrait_melith.png',
        text: 'Troll King Gax’nar has stolen the Eternal Ember from the Sacred Juniper Tree! Without its golden spark, the sun will never rise again.'
      },
      {
        speaker: 'DAWN (ECHO ACROSS REALITY)',
        portrait: 'assets/sprites/portrait_dawn.png',
        text: 'Press [C] or [R] anytime to shift between MELITH (Bow, Double-Jump, Sun-Orb Switches) and DAWN (Sun-Bat Melee, Shield Parry, Barricade Smasher)!'
      },
      {
        speaker: 'KIMMY GOBLINER',
        portrait: 'assets/sprites/portrait_kimmy.png',
        text: 'HALT, ELF! I’ve locked the Iron Dungeon Gate, raised the Briar Chasm Bridges, and stationed Goblin Ambush Squads across all four acts of the Woods!'
      }
    ],
    decorations: [
      { sprite: 'prop_stump', x: 220, y: 540, h: 90 },
      { sprite: 'prop_stump_glow', x: 1050, y: 540, h: 95 },
      { sprite: 'prop_stump', x: 2620, y: 540, h: 90 },
      { sprite: 'prop_arch', x: 3580, y: 540, h: 135 },
      { sprite: 'prop_stump_glow', x: 5250, y: 540, h: 95 }
    ],
    platforms: [
      // ACT I: Canopy & Briar Chasms (0 .. 1850)
      { x: 0, y: 540, w: 920, h: 140, style: 'grass' },
      // Gap 1 (920..1140)
      { x: 960, y: 440, w: 140, h: 22, style: 'wood' },
      { x: 1140, y: 540, w: 720, h: 140, style: 'grass' },
      { x: 340, y: 420, w: 200, h: 22, style: 'wood' },
      { x: 600, y: 330, w: 220, h: 22, style: 'wood' },
      { x: 1300, y: 410, w: 210, h: 22, style: 'wood' },
      { x: 1560, y: 310, w: 220, h: 22, style: 'stone' },

      // ACT II: Sun-Orb Chasm & Goblin Ambush Glade (2120 .. 3950)
      // Gap 2 (1860..2180 — bridged by Sun-Crystal Orb #1!)
      { x: 2180, y: 540, w: 1780, h: 140, style: 'grass' },
      { x: 2350, y: 415, w: 200, h: 22, style: 'wood' },
      { x: 2780, y: 350, w: 240, h: 22, style: 'stone' },
      { x: 3200, y: 415, w: 200, h: 22, style: 'wood' },

      // ACT III: Moving Platforms, Ancient Shrine & Shredder's Outpost (4350 .. 5950)
      // Gap 3 (3960..4420 — crossed via Moving Platforms!)
      { x: 4420, y: 540, w: 1520, h: 140, style: 'grass' },
      { x: 4580, y: 410, w: 230, h: 22, style: 'stone' },
      { x: 4880, y: 300, w: 260, h: 22, style: 'stone' },
      { x: 5480, y: 410, w: 220, h: 22, style: 'wood' },

      // ACT IV: Boss Arena — Kimmy Gobliner's Web Hollow (6080 .. 7400)
      { x: 6080, y: 540, w: 1320, h: 140, style: 'grass' },
      { x: 6320, y: 410, w: 200, h: 22, style: 'wood' },
      { x: 6680, y: 330, w: 220, h: 22, style: 'stone' },
      { x: 7020, y: 410, w: 200, h: 22, style: 'wood' }
    ],
    movingPlatforms: [
      { x: 4020, y: 470, w: 150, h: 22, dx: 180, dy: 0, speed: 1.8, style: 'wood' },
      { x: 5950, y: 490, w: 120, h: 22, dx: 0, dy: -90, speed: 2.0, style: 'stone' }
    ],
    bouncers: [
      { x: 1240, y: 540, jumpVy: -760 },
      { x: 4520, y: 540, jumpVy: -780 }
    ],
    orbs: [
      {
        x: 2020,
        y: 320,
        activated: false,
        bridgePlatform: { x: 1850, y: 520, w: 340, h: 24, style: 'stone' }
      }
    ],
    barricades: [
      { x: 1740, y: 540, h: 115, broken: false },
      { x: 4780, y: 540, h: 115, broken: false }
    ],
    ambushes: [
      {
        triggerX: 2950,
        lockMinX: 2550,
        lockMaxX: 3520,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'goblin', x: 2660, y: 540, hp: 65, maxHp: 65, atk: 12, w: 32, h: 48 },
            { type: 'spider', x: 3340, y: 540, hp: 55, maxHp: 55, atk: 11, w: 36, h: 28 },
            { type: 'goblin', x: 3420, y: 540, hp: 65, maxHp: 65, atk: 12, w: 32, h: 48 }
          ],
          [
            { type: 'mushroom', x: 2680, y: 540, hp: 60, maxHp: 60, atk: 12, w: 32, h: 36 },
            { type: 'goblin', x: 3020, y: 350, hp: 75, maxHp: 75, atk: 14, w: 32, h: 48 },
            { type: 'spider', x: 3380, y: 540, hp: 60, maxHp: 60, atk: 12, w: 36, h: 28 }
          ]
        ]
      }
    ],
    gates: [
      { x: 3780, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2260, y: 540, active: false },
      { x: 5820, y: 540, active: false }
    ],
    shrines: [
      {
        x: 5010,
        y: 300,
        rewardSkillId: 'trashcan_rocket',
        rewardName: '🚀 TRASHCAN ROCKET & ⛓️ HELIOS SNARE',
        extraSkillId: 'helios_snare',
        claimed: false
      }
    ],
    raccoonX: 5560,
    enemies: [
      { type: 'spider', x: 480, y: 540, hp: 50, maxHp: 50, atk: 10, w: 36, h: 28 },
      { type: 'goblin', x: 760, y: 540, hp: 60, maxHp: 60, atk: 12, w: 32, h: 48 },
      { type: 'mushroom', x: 1380, y: 540, hp: 55, maxHp: 55, atk: 11, w: 32, h: 36 },
      { type: 'goblin', x: 1620, y: 310, hp: 65, maxHp: 65, atk: 12, w: 32, h: 48 },
      { type: 'spider', x: 2450, y: 540, hp: 55, maxHp: 55, atk: 12, w: 36, h: 28 },
      { type: 'goblin', x: 4680, y: 540, hp: 70, maxHp: 70, atk: 14, w: 32, h: 48 },
      { type: 'mushroom', x: 5180, y: 540, hp: 65, maxHp: 65, atk: 13, w: 32, h: 36 },
      { type: 'spider', x: 5380, y: 540, hp: 65, maxHp: 65, atk: 13, w: 36, h: 28 }
    ],
    boss: {
      type: 'boss_kimmy',
      name: 'BOSS: KIMMY GOBLINER & GIANT MOSS-SPIDER',
      x: 6880,
      y: 540,
      hp: 650,
      maxHp: 650,
      atk: 16,
      w: 84,
      h: 92,
      rewardSkillId: 'solar_flare',
      rewardName: '☀️ SOLAR FLARE'
    }
  },

  // =========================================================================
  // CHAPTER 2: THE CASTLE OF LORE (7,600 PX, 4 ACTS)
  // =========================================================================
  {
    id: 2,
    title: 'Ch.2: The Castle of Lore',
    subtitle: 'The Stained-Glass Spiral Archive — 4-Act Ascent',
    reality: 'fantasy',
    defaultForm: 'elf',
    bgKey: 'castle',
    music: 'fantasy',
    width: 7600,
    windX: 0,
    sludge: false,
    introDialogue: [
      {
        speaker: 'MELITH',
        portrait: 'assets/sprites/portrait_melith.png',
        text: 'We broke through Kimmy’s web blockade! Ahead lies the Castle of Lore—floating spellbooks, Void Chasms, and Gax’nar’s clockwork sanctum!'
      },
      {
        speaker: "TROLL KING GAX'NAR",
        portrait: 'assets/sprites/portrait_gaxnar.png',
        text: 'FOOLISH ELF! Watch what happens when I press the Eternal Ember into my DARK VOID RING at the top of the library!'
      }
    ],
    decorations: [
      { sprite: 'prop_arch', x: 320, y: 540, h: 140 },
      { sprite: 'prop_arch', x: 2520, y: 540, h: 140 },
      { sprite: 'prop_arch', x: 5420, y: 540, h: 140 }
    ],
    platforms: [
      // ACT I: Outer Library Battlements
      { x: 0, y: 540, w: 1050, h: 140, style: 'stone' },
      { x: 320, y: 420, w: 200, h: 22, style: 'stone' },
      { x: 640, y: 320, w: 220, h: 22, style: 'stone' },
      // Gap (1050..1320)
      { x: 1320, y: 540, w: 820, h: 140, style: 'stone' },
      { x: 1480, y: 410, w: 220, h: 22, style: 'stone' },
      { x: 1800, y: 310, w: 220, h: 22, style: 'stone' },

      // ACT II: The Pendulum Bridge & Ambush Sanctum
      // Gap (2140..2480 — bridged by Sun-Orb!)
      { x: 2480, y: 540, w: 1680, h: 140, style: 'stone' },
      { x: 2700, y: 410, w: 220, h: 22, style: 'stone' },
      { x: 3120, y: 330, w: 260, h: 22, style: 'stone' },
      { x: 3560, y: 410, w: 220, h: 22, style: 'stone' },

      // ACT III: Floating Spell-Platforms & Ancient Shrine
      // Gap (4160..4620 — Moving Platforms!)
      { x: 4620, y: 540, w: 1480, h: 140, style: 'stone' },
      { x: 4820, y: 400, w: 240, h: 22, style: 'stone' },
      { x: 5140, y: 290, w: 260, h: 22, style: 'stone' },

      // ACT IV: Gax'nar's Clockwork Altar
      { x: 6220, y: 540, w: 1380, h: 140, style: 'stone' },
      { x: 6480, y: 400, w: 210, h: 22, style: 'stone' },
      { x: 6860, y: 320, w: 240, h: 22, style: 'stone' }
    ],
    movingPlatforms: [
      { x: 1100, y: 460, w: 140, h: 22, dx: 110, dy: 0, speed: 2.1, style: 'stone' },
      { x: 4220, y: 450, w: 160, h: 22, dx: 220, dy: -40, speed: 2.0, style: 'stone' }
    ],
    bouncers: [
      { x: 1400, y: 540, jumpVy: -780 },
      { x: 4740, y: 540, jumpVy: -790 }
    ],
    orbs: [
      {
        x: 2310,
        y: 300,
        activated: false,
        bridgePlatform: { x: 2130, y: 520, w: 360, h: 24, style: 'stone' }
      }
    ],
    barricades: [
      { x: 1980, y: 540, h: 120, broken: false },
      { x: 5020, y: 540, h: 120, broken: false }
    ],
    ambushes: [
      {
        triggerX: 3220,
        lockMinX: 2760,
        lockMaxX: 3780,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'goblin', x: 2860, y: 540, hp: 75, maxHp: 75, atk: 14, w: 32, h: 48 },
            { type: 'spider', x: 3250, y: 330, hp: 65, maxHp: 65, atk: 14, w: 36, h: 28 },
            { type: 'goblin', x: 3640, y: 540, hp: 75, maxHp: 75, atk: 14, w: 32, h: 48 }
          ],
          [
            { type: 'goblin', x: 2900, y: 540, hp: 80, maxHp: 80, atk: 15, w: 32, h: 48 },
            { type: 'mushroom', x: 3300, y: 540, hp: 70, maxHp: 70, atk: 14, w: 32, h: 36 },
            { type: 'goblin', x: 3660, y: 540, hp: 80, maxHp: 80, atk: 15, w: 32, h: 48 }
          ]
        ]
      }
    ],
    gates: [
      { x: 3980, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2560, y: 540, active: false },
      { x: 5980, y: 540, active: false }
    ],
    shrines: [
      {
        x: 5270,
        y: 290,
        rewardSkillId: 'recess_rumble',
        rewardName: '🐰 RECESS RUMBLE & 💎 PRISM MIRROR',
        extraSkillId: 'prism_mirror',
        claimed: false
      }
    ],
    raccoonX: 5720,
    enemies: [
      { type: 'goblin', x: 520, y: 540, hp: 70, maxHp: 70, atk: 14, w: 32, h: 48 },
      { type: 'spider', x: 880, y: 540, hp: 65, maxHp: 65, atk: 14, w: 36, h: 28 },
      { type: 'mushroom', x: 1580, y: 540, hp: 65, maxHp: 65, atk: 14, w: 32, h: 36 },
      { type: 'goblin', x: 1860, y: 310, hp: 75, maxHp: 75, atk: 15, w: 32, h: 48 },
      { type: 'spider', x: 4880, y: 540, hp: 70, maxHp: 70, atk: 15, w: 36, h: 28 },
      { type: 'goblin', x: 5420, y: 540, hp: 80, maxHp: 80, atk: 15, w: 32, h: 48 }
    ],
    boss: {
      type: 'boss_gaxnar_shadow',
      name: "BOSS: TROLL KING GAX'NAR (SHADOW SANCTUM)",
      x: 7050,
      y: 540,
      hp: 820,
      maxHp: 820,
      atk: 18,
      w: 96,
      h: 145
    }
  },

  // =========================================================================
  // CHAPTER 3: THE SUBURBS — JUNIPER LANE (7,600 PX, 4 ACTS)
  // =========================================================================
  {
    id: 3,
    title: 'Ch.3: The Suburbs (Juniper Lane)',
    subtitle: 'The Rude Awakening — Cul-de-Sac Gauntlet',
    reality: 'suburbs',
    defaultForm: 'kid',
    bgKey: 'suburbs',
    music: 'suburbs',
    width: 7600,
    windX: 0,
    sludge: false,
    introDialogue: [
      {
        speaker: 'DAWN (WAKING UP ON JUNIPER LANE)',
        portrait: 'assets/sprites/portrait_dawn.png',
        text: '...Wait. Where is my elven bow?! Why am I wearing a purple hoodie and sneakers on Juniper Lane?! At least this fallen Juniper branch glows like a Sun-Bat!'
      },
      {
        speaker: 'THE DOOR-TO-DOOR SALESMAN (DAD)',
        portrait: 'assets/sprites/portrait_salesman.png',
        text: 'Well HELLO neighbor! You CANNOT leave this cul-de-sac without inspecting my SOLID OAK STORM DOORS! Dual-wielded! Guaranteed 30-year warranty!'
      }
    ],
    platforms: [
      // ACT I: Morning Sidewalks & Picket Fences
      { x: 0, y: 540, w: 1120, h: 140, style: 'concrete' },
      { x: 300, y: 430, w: 200, h: 22, style: 'fence' },
      { x: 620, y: 330, w: 230, h: 22, style: 'roof' },
      // Cul-de-sac storm drain gap (1120..1380)
      { x: 1380, y: 540, w: 860, h: 140, style: 'concrete' },
      { x: 1540, y: 420, w: 210, h: 22, style: 'fence' },
      { x: 1860, y: 320, w: 230, h: 22, style: 'roof' },

      // ACT II: HOA Ambush Blockade
      // Gap (2240..2580 — Sun-Orb Bridge!)
      { x: 2580, y: 540, w: 1650, h: 140, style: 'concrete' },
      { x: 2800, y: 420, w: 220, h: 22, style: 'fence' },
      { x: 3200, y: 330, w: 260, h: 22, style: 'roof' },
      { x: 3640, y: 420, w: 220, h: 22, style: 'fence' },

      // ACT III: Rooftop Hopping & Shredder's Skate Ramp
      // Gap (4230..4680)
      { x: 4680, y: 540, w: 1480, h: 140, style: 'concrete' },
      { x: 4860, y: 410, w: 230, h: 22, style: 'fence' },
      { x: 5180, y: 300, w: 260, h: 22, style: 'roof' },

      // ACT IV: Salesman's Showroom Arena
      { x: 6280, y: 540, w: 1320, h: 140, style: 'concrete' },
      { x: 6520, y: 415, w: 210, h: 22, style: 'fence' },
      { x: 6900, y: 330, w: 230, h: 22, style: 'roof' }
    ],
    movingPlatforms: [
      { x: 1160, y: 460, w: 140, h: 22, dx: 110, dy: 0, speed: 2.0, style: 'fence' },
      { x: 4280, y: 450, w: 160, h: 22, dx: 220, dy: -30, speed: 2.2, style: 'roof' }
    ],
    bouncers: [
      { x: 1460, y: 540, jumpVy: -780, style: 'velvet' },
      { x: 4780, y: 540, jumpVy: -790, style: 'velvet' }
    ],
    orbs: [
      {
        x: 2410,
        y: 310,
        activated: false,
        bridgePlatform: { x: 2230, y: 520, w: 360, h: 24, style: 'fence' }
      }
    ],
    barricades: [
      { x: 980, y: 540, h: 115, broken: false },
      { x: 2080, y: 540, h: 115, broken: false },
      { x: 5080, y: 540, h: 115, broken: false }
    ],
    ambushes: [
      {
        triggerX: 3250,
        lockMinX: 2780,
        lockMaxX: 3820,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'rabbit', x: 2880, y: 540, hp: 65, maxHp: 65, atk: 13, w: 28, h: 28 },
            { type: 'trashcan', x: 3350, y: 540, hp: 90, maxHp: 90, atk: 16, w: 34, h: 44 },
            { type: 'mailman', x: 3680, y: 540, hp: 75, maxHp: 75, atk: 15, w: 30, h: 48 }
          ],
          [
            { type: 'joggers', x: 2920, y: 540, hp: 85, maxHp: 85, atk: 16, w: 40, h: 48 },
            { type: 'rabbit', x: 3300, y: 330, hp: 65, maxHp: 65, atk: 14, w: 28, h: 28 },
            { type: 'trashcan', x: 3700, y: 540, hp: 90, maxHp: 90, atk: 16, w: 34, h: 44 }
          ]
        ]
      }
    ],
    gates: [
      { x: 4060, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2660, y: 540, active: false },
      { x: 6020, y: 540, active: false }
    ],
    shrines: [
      {
        x: 5310,
        y: 300,
        rewardSkillId: 'static_skateboard',
        rewardName: '🛹 STATIC SKATEBOARD & 🎯 TRACKER MARK',
        extraSkillId: 'sun_mark',
        claimed: false
      }
    ],
    raccoonX: 5760,
    enemies: [
      { type: 'rabbit', x: 480, y: 540, hp: 60, maxHp: 60, atk: 12, w: 28, h: 28 },
      { type: 'trashcan', x: 820, y: 540, hp: 85, maxHp: 85, atk: 15, w: 34, h: 44 },
      { type: 'mailman', x: 1680, y: 540, hp: 75, maxHp: 75, atk: 14, w: 30, h: 48 },
      { type: 'joggers', x: 1960, y: 540, hp: 85, maxHp: 85, atk: 16, w: 40, h: 48 },
      { type: 'rabbit', x: 4920, y: 540, hp: 65, maxHp: 65, atk: 14, w: 28, h: 28 },
      { type: 'mailman', x: 5480, y: 540, hp: 80, maxHp: 80, atk: 15, w: 30, h: 48 }
    ],
    boss: {
      type: 'boss_salesman',
      name: 'BOSS: THE DOOR-TO-DOOR SALESMAN (DUAL OAK DOORS)',
      x: 7060,
      y: 540,
      hp: 880,
      maxHp: 880,
      atk: 19,
      w: 68,
      h: 92
    }
  },

  // =========================================================================
  // CHAPTER 4: THE SEWER COMMUTE (7,600 PX, 4 ACTS)
  // =========================================================================
  {
    id: 4,
    title: 'Ch.4: The Sewer Commute',
    subtitle: 'Sludge Canals & Flammable Hairspray',
    reality: 'suburbs',
    defaultForm: 'kid',
    bgKey: 'sewer',
    music: 'suburbs',
    width: 7600,
    windX: 0,
    sludge: true,
    introDialogue: [
      {
        speaker: 'DAWN',
        portrait: 'assets/sprites/portrait_dawn.png',
        text: 'Ugh, the Sewer Commute! Stay up on the catwalk pipes or use Melith’s Double-Jump and my Static Skateboard to stay out of the toxic sludge!'
      },
      {
        speaker: 'SUE HER (THE KAREN MOM)',
        portrait: 'assets/sprites/portrait_karen.png',
        text: 'EXCUSE ME?! Do you have an HOA permit for that glowing stick?! I WANT TO SPEAK TO YOUR MANAGER! (Hint: Ignite her hairspray with Melith’s arrows!)'
      }
    ],
    platforms: [
      { x: 0, y: 540, w: 1080, h: 140, style: 'sewer' },
      { x: 280, y: 420, w: 220, h: 22, style: 'pipe' },
      { x: 600, y: 320, w: 240, h: 22, style: 'pipe' },
      { x: 880, y: 360, w: 210, h: 22, style: 'pipe' },
      { x: 1360, y: 540, w: 840, h: 140, style: 'sewer' },
      { x: 1520, y: 410, w: 220, h: 22, style: 'pipe' },
      { x: 1840, y: 310, w: 220, h: 22, style: 'pipe' },
      { x: 2120, y: 360, w: 220, h: 22, style: 'pipe' },
      { x: 2560, y: 540, w: 1680, h: 140, style: 'sewer' },
      { x: 2780, y: 410, w: 230, h: 22, style: 'pipe' },
      { x: 3180, y: 320, w: 260, h: 22, style: 'pipe' },
      { x: 3620, y: 410, w: 230, h: 22, style: 'pipe' },
      { x: 4680, y: 540, w: 1480, h: 140, style: 'sewer' },
      { x: 4880, y: 400, w: 240, h: 22, style: 'pipe' },
      { x: 5200, y: 290, w: 260, h: 22, style: 'pipe' },
      { x: 5540, y: 350, w: 240, h: 22, style: 'pipe' },
      { x: 6280, y: 540, w: 1320, h: 140, style: 'sewer' },
      { x: 6520, y: 410, w: 220, h: 22, style: 'pipe' },
      { x: 6900, y: 330, w: 240, h: 22, style: 'pipe' }
    ],
    movingPlatforms: [
      { x: 1120, y: 450, w: 150, h: 22, dx: 120, dy: 0, speed: 2.1, style: 'pipe' },
      { x: 4280, y: 440, w: 160, h: 22, dx: 220, dy: 0, speed: 2.3, style: 'pipe' }
    ],
    bouncers: [
      { x: 1440, y: 540, jumpVy: -790, style: 'steam' },
      { x: 4780, y: 540, jumpVy: -790, style: 'steam' }
    ],
    acidDrips: [
      { x: 420, y: 120, period: 2.5, phase: 0.2, damage: 12 },
      { x: 920, y: 120, period: 2.8, phase: 1.1, damage: 12 },
      { x: 1740, y: 120, period: 2.6, phase: 0.5, damage: 12 },
      { x: 3040, y: 120, period: 3.0, phase: 1.4, damage: 13 },
      { x: 5020, y: 120, period: 2.4, phase: 0.8, damage: 13 },
      { x: 5600, y: 120, period: 2.9, phase: 1.7, damage: 13 }
    ],
    orbs: [
      {
        x: 2380,
        y: 300,
        activated: false,
        bridgePlatform: { x: 2190, y: 520, w: 380, h: 24, style: 'pipe' }
      }
    ],
    barricades: [
      { x: 2040, y: 540, h: 115, broken: false },
      { x: 5060, y: 540, h: 115, broken: false }
    ],
    ambushes: [
      {
        triggerX: 3250,
        lockMinX: 2780,
        lockMaxX: 3820,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'slime', x: 2880, y: 540, hp: 75, maxHp: 75, atk: 15, w: 36, h: 28 },
            { type: 'rat', x: 3120, y: 540, hp: 70, maxHp: 70, atk: 15, w: 28, h: 28 },
            { type: 'trashcan', x: 3340, y: 540, hp: 95, maxHp: 95, atk: 16, w: 34, h: 44 },
            { type: 'joggers', x: 3680, y: 540, hp: 90, maxHp: 90, atk: 16, w: 40, h: 48 }
          ],
          [
            { type: 'rat', x: 2920, y: 540, hp: 70, maxHp: 70, atk: 15, w: 28, h: 28 },
            { type: 'slime', x: 3460, y: 540, hp: 78, maxHp: 78, atk: 15, w: 36, h: 28 },
            { type: 'mailman', x: 3300, y: 320, hp: 85, maxHp: 85, atk: 16, w: 30, h: 48 },
            { type: 'trashcan', x: 3700, y: 540, hp: 95, maxHp: 95, atk: 17, w: 34, h: 44 }
          ]
        ]
      }
    ],
    gates: [
      { x: 4080, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2640, y: 540, active: false },
      { x: 6020, y: 540, active: false }
    ],
    shrines: [
      {
        x: 5330,
        y: 290,
        rewardSkillId: 'glitter_bomb',
        rewardName: '✨ GLITTER BOMB & 💛 DAWN’S EMBRACE',
        extraSkillId: 'dawns_embrace',
        claimed: false
      }
    ],
    raccoonX: 5760,
    enemies: [
      { type: 'slime', x: 500, y: 540, hp: 70, maxHp: 70, atk: 14, w: 36, h: 28 },
      { type: 'rat', x: 760, y: 540, hp: 68, maxHp: 68, atk: 14, w: 28, h: 28 },
      { type: 'trashcan', x: 840, y: 540, hp: 90, maxHp: 90, atk: 16, w: 34, h: 44 },
      { type: 'rat', x: 1680, y: 540, hp: 70, maxHp: 70, atk: 14, w: 28, h: 28 },
      { type: 'slime', x: 1920, y: 540, hp: 74, maxHp: 74, atk: 15, w: 36, h: 28 },
      { type: 'joggers', x: 4960, y: 540, hp: 90, maxHp: 90, atk: 16, w: 40, h: 48 },
      { type: 'slime', x: 5280, y: 540, hp: 76, maxHp: 76, atk: 15, w: 36, h: 28 },
      { type: 'mailman', x: 5480, y: 540, hp: 85, maxHp: 85, atk: 16, w: 30, h: 48 }
    ],
    boss: {
      type: 'boss_karen',
      name: 'BOSS: SUE HER (THE KAREN MOM)',
      x: 7060,
      y: 540,
      hp: 940,
      maxHp: 940,
      atk: 20,
      w: 58,
      h: 105
    }
  },

  // =========================================================================
  // CHAPTER 5: THE 5:15 TRAIN TO DARKNESS (7,800 PX, 4 ACTS)
  // =========================================================================
  {
    id: 5,
    title: 'Ch.5: The 5:15 Train to Darkness',
    subtitle: 'High-Speed Commuter Roof & Gale-Force Winds',
    reality: 'suburbs',
    defaultForm: 'kid',
    bgKey: 'train',
    bgScrollSpeed: 195,
    windGusts: true,
    music: 'boss',
    width: 7800,
    windX: -95,
    sludge: false,
    introDialogue: [
      {
        speaker: 'MELITH',
        portrait: 'assets/sprites/portrait_melith.png',
        text: 'We leaped onto the roof of the 5:15 Express Train! Watch the gaps between train cars—the headwind pushes us back, so Dash [Shift] across the couplings!'
      },
      {
        speaker: 'THE PYRAMID SCHEME FAMILY',
        portrait: 'assets/sprites/portrait_pyramid.png',
        text: 'Join our downline, kids! We’ve locked the Luxury Caboose and we’ll revive with ESSENTIAL OILS unless Dawn finishes us with a Sweet Spot Grand Slam!'
      }
    ],
    platforms: [
      // Commuter Car 1 (0..720) + HVAC
      { x: 0, y: 540, w: 720, h: 140, style: 'train' },
      { x: 240, y: 420, w: 220, h: 22, style: 'train' },
      // Coupling Gap 1 (720..910 — 190px) -> Commuter Car 2 (910..1570)
      { x: 910, y: 540, w: 660, h: 140, style: 'train' },
      { x: 1100, y: 410, w: 220, h: 22, style: 'train' },
      // Coupling Gap 2 (1570..1760 — 190px) -> Commuter Car 3 (1760..2220)
      { x: 1760, y: 540, w: 460, h: 140, style: 'train' },
      { x: 1850, y: 320, w: 220, h: 22, style: 'train' },
      // Coupling Chasm (2220..2540 — Sun-Orb Bridge!) -> Dining Ambush Car 4 (2540..3980)
      { x: 2540, y: 540, w: 1440, h: 140, style: 'train' },
      { x: 2780, y: 410, w: 240, h: 22, style: 'train' },
      { x: 3200, y: 320, w: 260, h: 22, style: 'train' },
      { x: 3560, y: 410, w: 220, h: 22, style: 'train' },
      // Moving Signal Flatcar Gap (3980..4480) -> Steam Engine Car 5 (4480..5400)
      { x: 4480, y: 540, w: 920, h: 140, style: 'train' },
      { x: 4720, y: 400, w: 230, h: 22, style: 'train' },
      { x: 5060, y: 290, w: 260, h: 22, style: 'train' },
      // Coupling Gap 4 (5400..5590 — 190px) -> Passenger Shop Car 6 (5590..6190)
      { x: 5590, y: 540, w: 600, h: 140, style: 'train' },
      // Coupling Gap 5 (6190..6360 — 170px) -> Luxury Caboose Boss Arena (6360..7800)
      { x: 6360, y: 540, w: 1440, h: 140, style: 'train' },
      { x: 6620, y: 410, w: 220, h: 22, style: 'train' },
      { x: 7020, y: 330, w: 240, h: 22, style: 'train' }
    ],
    movingPlatforms: [
      { x: 4040, y: 460, w: 170, h: 22, dx: 220, dy: 0, speed: 2.3, style: 'train' }
    ],
    bouncers: [
      { x: 640, y: 540, jumpVy: -780, style: 'steam' },
      { x: 4640, y: 540, jumpVy: -800, style: 'steam' }
    ],
    orbs: [
      {
        x: 2370,
        y: 300,
        activated: false,
        bridgePlatform: { x: 2200, y: 520, w: 360, h: 24, style: 'train' }
      }
    ],
    barricades: [
      { x: 2040, y: 540, h: 115, broken: false },
      { x: 5060, y: 540, h: 115, broken: false }
    ],
    ambushes: [
      {
        triggerX: 3280,
        lockMinX: 2800,
        lockMaxX: 3860,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'luggage', x: 2900, y: 540, hp: 85, maxHp: 85, atk: 16, w: 32, h: 48 },
            { type: 'joggers', x: 3350, y: 540, hp: 95, maxHp: 95, atk: 17, w: 40, h: 48 },
            { type: 'trashcan', x: 3720, y: 540, hp: 100, maxHp: 100, atk: 18, w: 34, h: 44 }
          ],
          [
            { type: 'mailman', x: 2940, y: 540, hp: 85, maxHp: 85, atk: 17, w: 30, h: 48 },
            { type: 'rabbit', x: 3320, y: 320, hp: 75, maxHp: 75, atk: 16, w: 28, h: 28 },
            { type: 'joggers', x: 3740, y: 540, hp: 95, maxHp: 95, atk: 18, w: 40, h: 48 }
          ]
        ]
      }
    ],
    gates: [
      { x: 3920, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2620, y: 540, active: false },
      { x: 6100, y: 540, active: false }
    ],
    shrines: [
      {
        x: 5190,
        y: 290,
        rewardSkillId: 'big_league_hr',
        rewardName: '⚾ BIG LEAGUE HOMERUN (ULTIMATE!)',
        claimed: false
      }
    ],
    raccoonX: 5860,
    enemies: [
      { type: 'luggage', x: 480, y: 540, hp: 80, maxHp: 80, atk: 16, w: 32, h: 48 },
      { type: 'mailman', x: 1120, y: 540, hp: 80, maxHp: 80, atk: 16, w: 30, h: 48 },
      { type: 'luggage', x: 1420, y: 540, hp: 85, maxHp: 85, atk: 16, w: 32, h: 48 },
      { type: 'joggers', x: 1920, y: 540, hp: 90, maxHp: 90, atk: 17, w: 40, h: 48 },
      { type: 'trashcan', x: 4920, y: 540, hp: 100, maxHp: 100, atk: 18, w: 34, h: 44 },
      { type: 'luggage', x: 5720, y: 540, hp: 90, maxHp: 90, atk: 17, w: 32, h: 48 },
      { type: 'mailman', x: 5980, y: 540, hp: 85, maxHp: 85, atk: 17, w: 30, h: 48 }
    ],
    boss: {
      type: 'boss_pyramid',
      name: 'BOSS: THE PYRAMID SCHEME FAMILY TRIO',
      x: 7180,
      y: 540,
      hp: 1020,
      maxHp: 1020,
      atk: 21,
      w: 76,
      h: 92
    }
  },

  // =========================================================================
  // CHAPTER 6: THE MCMANSION — SUBURBAN CASTLE (7,800 PX, 4 ACTS)
  // =========================================================================
  {
    id: 6,
    title: 'Ch.6: The McMansion (Suburban Castle)',
    subtitle: 'Rival Clash — Suzanna the Dark Mirror',
    reality: 'suburbs',
    defaultForm: 'kid',
    bgKey: 'mcmansion',
    music: 'boss',
    width: 7800,
    windX: 0,
    sludge: false,
    introDialogue: [
      {
        speaker: 'SUZANNA (THE DARK MIRROR RIVAL)',
        portrait: 'assets/sprites/portrait_suzanna.png',
        text: 'You’re not the only one who can shift between two worlds, Dawn! Welcome to my Twilight Fortress—let’s see if your Juniper Sun-Bat can match my Shadow Sorcery!'
      }
    ],
    platforms: [
      { x: 0, y: 540, w: 1080, h: 140, style: 'marble' },
      { x: 300, y: 420, w: 220, h: 22, style: 'chandelier' },
      { x: 640, y: 320, w: 230, h: 22, style: 'chandelier' },
      { x: 1340, y: 540, w: 880, h: 140, style: 'marble' },
      { x: 1520, y: 410, w: 220, h: 22, style: 'chandelier' },
      { x: 1860, y: 310, w: 220, h: 22, style: 'chandelier' },
      { x: 2560, y: 540, w: 1680, h: 140, style: 'marble' },
      { x: 2800, y: 410, w: 240, h: 22, style: 'chandelier' },
      { x: 3220, y: 320, w: 260, h: 22, style: 'chandelier' },
      { x: 3680, y: 410, w: 240, h: 22, style: 'chandelier' },
      { x: 4700, y: 540, w: 1520, h: 140, style: 'marble' },
      { x: 4920, y: 400, w: 240, h: 22, style: 'chandelier' },
      { x: 5260, y: 290, w: 260, h: 22, style: 'chandelier' },
      { x: 6360, y: 540, w: 1440, h: 140, style: 'marble' },
      { x: 6620, y: 410, w: 220, h: 22, style: 'chandelier' },
      { x: 7020, y: 330, w: 240, h: 22, style: 'chandelier' }
    ],
    movingPlatforms: [
      { x: 1130, y: 430, w: 160, h: 22, dx: 120, dy: -20, speed: 2.2, style: 'chandelier' },
      { x: 2240, y: 360, w: 160, h: 22, dx: 150, dy: 25, speed: 2.1, style: 'chandelier' },
      { x: 4280, y: 420, w: 170, h: 22, dx: 210, dy: -35, speed: 2.4, style: 'chandelier' }
    ],
    bouncers: [
      { x: 1420, y: 540, jumpVy: -790, style: 'velvet' },
      { x: 4820, y: 540, jumpVy: -800, style: 'velvet' }
    ],
    updrafts: [
      { x: 1140, y: 560, w: 150, h: 270, color: 'amethyst', lift: 1180 },
      { x: 4320, y: 560, w: 170, h: 290, color: 'amethyst', lift: 1200 }
    ],
    orbs: [
      {
        x: 2390,
        y: 300,
        activated: false,
        bridgePlatform: { x: 2210, y: 520, w: 360, h: 24, style: 'marble' }
      }
    ],
    barricades: [
      { x: 2060, y: 540, h: 115, broken: false },
      { x: 5140, y: 540, h: 115, broken: false }
    ],
    ambushes: [
      {
        triggerX: 3300,
        lockMinX: 2800,
        lockMaxX: 3880,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'cerealbox', x: 2900, y: 540, hp: 90, maxHp: 90, atk: 17, w: 36, h: 48 },
            { type: 'goblin', x: 3350, y: 540, hp: 85, maxHp: 85, atk: 17, w: 32, h: 48 },
            { type: 'joggers', x: 3740, y: 540, hp: 95, maxHp: 95, atk: 18, w: 40, h: 48 }
          ],
          [
            { type: 'trashcan', x: 2940, y: 540, hp: 100, maxHp: 100, atk: 18, w: 34, h: 44 },
            { type: 'mailman', x: 3340, y: 320, hp: 85, maxHp: 85, atk: 17, w: 30, h: 48 },
            { type: 'cerealbox', x: 3760, y: 540, hp: 95, maxHp: 95, atk: 18, w: 36, h: 48 }
          ]
        ]
      }
    ],
    gates: [
      { x: 4140, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2640, y: 540, active: false },
      { x: 6140, y: 540, active: false }
    ],
    raccoonX: 5860,
    enemies: [
      { type: 'cerealbox', x: 520, y: 540, hp: 85, maxHp: 85, atk: 17, w: 36, h: 48 },
      { type: 'mailman', x: 880, y: 540, hp: 85, maxHp: 85, atk: 17, w: 30, h: 48 },
      { type: 'goblin', x: 1680, y: 540, hp: 85, maxHp: 85, atk: 17, w: 32, h: 48 },
      { type: 'joggers', x: 5000, y: 540, hp: 95, maxHp: 95, atk: 18, w: 40, h: 48 },
      { type: 'trashcan', x: 5560, y: 540, hp: 100, maxHp: 100, atk: 18, w: 34, h: 44 }
    ],
    boss: {
      type: 'boss_suzanna',
      name: 'RIVAL BOSS: SUZANNA (THE DARK MIRROR)',
      x: 7180,
      y: 540,
      hp: 1120,
      maxHp: 1120,
      atk: 22,
      w: 58,
      h: 88
    }
  },

  // =========================================================================
  // CHAPTER 7: THE DAWN — ROOFTOP FINALE (8,200 PX, 4 ACTS)
  // =========================================================================
  {
    id: 7,
    title: 'Ch.7: The Dawn (Rooftop Finale)',
    subtitle: 'The Golden Juniper Tree — Reality Breaker Showdown',
    reality: 'merged',
    defaultForm: 'elf',
    bgKey: 'boss_gaxnar',
    music: 'boss',
    width: 8200,
    windX: 0,
    sludge: false,
    introDialogue: [
      {
        speaker: "TROLL KING GAX'NAR (REALITY BREAKER)",
        portrait: 'assets/sprites/portrait_gaxnar.png',
        text: 'I FEED ON THE CHAOS OF BROKEN REALITIES! Watch me tear this sky apart and seal both of your worlds in endless darkness!'
      },
      {
        speaker: 'MELITH & DAWN',
        portrait: 'assets/sprites/portrait_melith.png',
        text: 'For the Sacred Juniper Tree and for Juniper Lane! We’ll cross your shattered sky-bridges, defeat your Void Guard, and bring back THE DAWN!'
      }
    ],
    decorations: [
      { sprite: 'prop_stump_glow', x: 360, y: 540, h: 95 },
      { sprite: 'prop_arch', x: 2660, y: 540, h: 140 },
      { sprite: 'prop_stump_glow', x: 6520, y: 540, h: 100 }
    ],
    platforms: [
      { x: 0, y: 540, w: 1120, h: 140, style: 'roof' },
      { x: 300, y: 420, w: 220, h: 22, style: 'sky_shard' },
      { x: 660, y: 320, w: 240, h: 22, style: 'sky_shard' },
      { x: 1400, y: 540, w: 920, h: 140, style: 'grass' },
      { x: 1580, y: 410, w: 230, h: 22, style: 'sky_shard' },
      { x: 1920, y: 310, w: 230, h: 22, style: 'sky_shard' },
      { x: 2660, y: 540, w: 1760, h: 140, style: 'roof' },
      { x: 2900, y: 410, w: 240, h: 22, style: 'sky_shard' },
      { x: 3340, y: 320, w: 280, h: 22, style: 'sky_shard' },
      { x: 3820, y: 410, w: 240, h: 22, style: 'sky_shard' },
      { x: 4880, y: 540, w: 1580, h: 140, style: 'grass' },
      { x: 5100, y: 400, w: 240, h: 22, style: 'sky_shard' },
      { x: 5460, y: 290, w: 260, h: 22, style: 'sky_shard' },
      { x: 6620, y: 540, w: 1580, h: 140, style: 'roof' },
      { x: 6900, y: 410, w: 230, h: 22, style: 'sky_shard' },
      { x: 7300, y: 320, w: 260, h: 22, style: 'sky_shard' },
      { x: 7720, y: 410, w: 220, h: 22, style: 'sky_shard' }
    ],
    movingPlatforms: [
      { x: 1160, y: 450, w: 160, h: 22, dx: 130, dy: 0, speed: 2.2, style: 'sky_shard' },
      { x: 4480, y: 440, w: 170, h: 22, dx: 220, dy: -40, speed: 2.4, style: 'sky_shard' }
    ],
    bouncers: [
      { x: 1480, y: 540, jumpVy: -800, style: 'rift' },
      { x: 4980, y: 540, jumpVy: -800, style: 'rift' }
    ],
    updrafts: [
      { x: 1160, y: 560, w: 190, h: 290, color: 'gold', lift: 1200 },
      { x: 2380, y: 560, w: 200, h: 310, color: 'gold', lift: 1220 },
      { x: 4480, y: 560, w: 210, h: 310, color: 'gold', lift: 1220 },
      { x: 6440, y: 560, w: 190, h: 280, color: 'gold', lift: 1200 }
    ],
    orbs: [
      {
        x: 2490,
        y: 300,
        activated: false,
        bridgePlatform: { x: 2310, y: 520, w: 360, h: 24, style: 'sky_shard' }
      }
    ],
    barricades: [
      { x: 2160, y: 540, h: 120, broken: false },
      { x: 5340, y: 540, h: 120, broken: false }
    ],
    ambushes: [
      {
        triggerX: 3420,
        lockMinX: 2920,
        lockMaxX: 4020,
        cleared: false,
        dropKey: true,
        waves: [
          [
            { type: 'goblin', x: 3020, y: 540, hp: 95, maxHp: 95, atk: 18, w: 32, h: 48 },
            { type: 'trashcan', x: 3480, y: 540, hp: 110, maxHp: 110, atk: 19, w: 34, h: 44 },
            { type: 'joggers', x: 3880, y: 540, hp: 100, maxHp: 100, atk: 19, w: 40, h: 48 }
          ],
          [
            { type: 'cerealbox', x: 3060, y: 540, hp: 100, maxHp: 100, atk: 19, w: 36, h: 48 },
            { type: 'spider', x: 3480, y: 320, hp: 85, maxHp: 85, atk: 18, w: 36, h: 28 },
            { type: 'mailman', x: 3900, y: 540, hp: 95, maxHp: 95, atk: 19, w: 30, h: 48 }
          ]
        ]
      }
    ],
    gates: [
      { x: 4280, y: 540, h: 125, opened: false }
    ],
    checkpoints: [
      { x: 2740, y: 540, active: false },
      { x: 6360, y: 540, active: false }
    ],
    raccoonX: 6080,
    enemies: [
      { type: 'goblin', x: 520, y: 540, hp: 90, maxHp: 90, atk: 18, w: 32, h: 48 },
      { type: 'trashcan', x: 920, y: 540, hp: 105, maxHp: 105, atk: 18, w: 34, h: 44 },
      { type: 'rabbit', x: 1740, y: 540, hp: 80, maxHp: 80, atk: 17, w: 28, h: 28 },
      { type: 'cerealbox', x: 5200, y: 540, hp: 100, maxHp: 100, atk: 19, w: 36, h: 48 },
      { type: 'joggers', x: 5760, y: 540, hp: 100, maxHp: 100, atk: 19, w: 40, h: 48 }
    ],
    boss: {
      type: 'boss_gaxnar_final',
      name: "FINAL BOSS: TROLL KING GAX'NAR, REALITY BREAKER",
      x: 7520,
      y: 540,
      hp: 1450,
      maxHp: 1450,
      atk: 23,
      w: 104,
      h: 155
    }
  },

  // =========================================================================
  // BONUS MODE: BOSS RUSH GAUNTLET (3,800 PX)
  // =========================================================================
  {
    id: 8,
    title: 'Boss Rush: Cul-de-Sac Gauntlet!',
    subtitle: 'All 5 Major Bosses in One Epic Colosseum!',
    reality: 'merged',
    defaultForm: 'kid',
    bgKey: 'boss_gaxnar',
    music: 'boss',
    width: 3800,
    windX: 0,
    sludge: false,
    introDialogue: [
      {
        speaker: 'SHREDDER THE SKATEBOARDING RACCOON',
        portrait: 'assets/sprites/portrait_raccoon.png',
        text: 'WELCOME TO THE BOSS RUSH GAUNTLET! All 12 Skills are unlocked here! Defeat Kimmy, The Door Salesman, Sue Her, Suzanna, and Troll King Gax’nar back-to-back!'
      }
    ],
    platforms: [
      { x: 0, y: 540, w: 3800, h: 140, style: 'stone' },
      { x: 360, y: 400, w: 240, h: 22, style: 'wood' },
      { x: 960, y: 340, w: 260, h: 22, style: 'stone' },
      { x: 1620, y: 400, w: 260, h: 22, style: 'wood' },
      { x: 2320, y: 340, w: 260, h: 22, style: 'stone' },
      { x: 3020, y: 400, w: 260, h: 22, style: 'wood' }
    ],
    raccoonX: 240,
    enemies: [
      { type: 'boss_kimmy', isBoss: true, name: 'GAUNTLET 1: KIMMY GOBLINER', x: 860, y: 540, hp: 520, maxHp: 520, atk: 16, w: 84, h: 92 },
      { type: 'boss_salesman', isBoss: true, name: 'GAUNTLET 2: THE DOOR SALESMAN', x: 1540, y: 540, hp: 580, maxHp: 580, atk: 18, w: 68, h: 92 },
      { type: 'boss_karen', isBoss: true, name: 'GAUNTLET 3: SUE HER (KAREN MOM)', x: 2220, y: 540, hp: 620, maxHp: 620, atk: 19, w: 58, h: 105 },
      { type: 'boss_suzanna', isBoss: true, name: 'GAUNTLET 4: SUZANNA (DARK MIRROR)', x: 2860, y: 540, hp: 680, maxHp: 680, atk: 20, w: 58, h: 88 }
    ],
    boss: {
      type: 'boss_gaxnar_final',
      name: "GAUNTLET FINALE: TROLL KING GAX'NAR",
      x: 3460,
      y: 540,
      hp: 1050,
      maxHp: 1050,
      atk: 22,
      w: 104,
      h: 155
    }
  }
];


// =========================================================================
// BOSS SHOWDOWN METADATA — Title cards, tactics hints & beefed-up HP so every
// Chapter Boss is a real 3-phase duel (Phase 2 @ 60% HP, Phase 3 @ 30% HP).
// =========================================================================
window.BOSS_META = {
  boss_kimmy: {
    hp: 1150,
    portrait: 'assets/sprites/portrait_kimmy.png?v=3',
    titleCardSub: 'SCOURGE OF THE WHISPERING WOODS',
    mechanicHint: 'Webs ground your double-jump! Jump her shockwaves • Arrows or Skills [K] crack her Solar Armor.',
    minions: ['spider', 'goblin']
  },
  boss_gaxnar_shadow: {
    hp: 1350,
    portrait: 'assets/sprites/portrait_gaxnar.png?v=3',
    titleCardSub: 'THIEF OF THE ETERNAL EMBER',
    mechanicHint: 'Void bolts come in threes — Dash [L/F] through them • Swing Dawn’s bat to reflect them back!',
    minions: ['goblin', 'mushroom']
  },
  boss_salesman: {
    hp: 1450,
    portrait: 'assets/sprites/portrait_salesman.png',
    titleCardSub: 'PEDDLER OF SOLID OAK DOORS',
    mechanicHint: 'Doors block weak hits! Strike when his Oak Doors swing OPEN, or use Dawn’s 3rd-hit Grand Slam.',
    minions: ['mailman', 'trashcan']
  },
  boss_karen: {
    hp: 1550,
    portrait: 'assets/sprites/portrait_karen.png',
    titleCardSub: 'TYRANT OF THE STORM-DRAIN SEWERS',
    mechanicHint: 'Her Aqua-Net hairspray is FLAMMABLE — Melith’s arrows & Solar Flare set her ablaze for bonus damage!',
    minions: ['slime', 'rat']
  },
  boss_pyramid: {
    hp: 1650,
    portrait: 'assets/sprites/portrait_pyramid.png',
    titleCardSub: 'THE DOWNLINE NEVER ENDS',
    mechanicHint: 'Watch out for Dad’s Golden Pyramid Lasers, Mom’s Herbal Shakers, and the Kid’s Scooter Blitz!',
    minions: ['luggage', 'mailman']
  },
  boss_suzanna: {
    hp: 1750,
    portrait: 'assets/sprites/portrait_suzanna.png',
    titleCardSub: 'THE DARK MIRROR RIVAL',
    mechanicHint: 'She mirrors your form when you swap [C]! Dawn vs. Shadow Scrapper • Melith vs. Shadow Archer!',
    minions: ['cerealbox', 'goblin']
  },
  boss_gaxnar_final: {
    hp: 2200,
    portrait: 'assets/sprites/portrait_gaxnar.png?v=3',
    titleCardSub: 'REALITY BREAKER — THE FINAL ECLIPSE',
    mechanicHint: 'He tears reality between worlds! Use EVERYTHING: swap forms, skills, parries & Shredder!',
    minions: ['goblin', 'trashcan']
  }
};

// Apply metadata to every story-chapter boss (Boss Rush keeps its shorter HP pools)
window.LEVELS_DATA.forEach((lvl) => {
  if (!lvl.boss) return;
  const meta = window.BOSS_META[lvl.boss.type];
  if (!meta) return;
  const isStory = lvl.id <= 7;
  Object.assign(lvl.boss, {
    portrait: meta.portrait,
    titleCardSub: meta.titleCardSub,
    mechanicHint: meta.mechanicHint,
    minions: meta.minions
  });
  if (isStory) {
    lvl.boss.hp = meta.hp;
    lvl.boss.maxHp = meta.hp;
  }
});

// =========================================================================
// SKILL FIELD NOTES — plain-language "what it does / when to use it" for the
// Shrine Blessing screen & Skill HUD so specials are easy to understand.
// =========================================================================
window.SKILL_TIPS = {
  nova_rain: { does: 'Rains 16 sun-shards down in front of you.', when: 'Crowds or stationary bosses.' },
  helios_snare: { does: 'Chains enemies and bosses in place for 4.5s.', when: 'Hold a boss still for combo hits.' },
  solar_flare: { does: 'Stuns nearby foes and ignites flammable hazards.', when: 'Webs, crowds, or Sue Her.' },
  prism_mirror: { does: 'Blocks enemy shots and splits your arrows into 3.', when: 'Shield and counter projectile bosses.' },
  sun_mark: { does: 'Marks a target so every hit deals +45% damage.', when: 'Start of a boss phase.' },
  dawns_embrace: { does: 'Restores 40 HP and boosts speed for 8 seconds.', when: 'Low health or repositioning.' },
  trashcan_rocket: { does: 'Rockets forward invincible, smashing foes and walls.', when: 'Wide gaps or Cracked Barricades.' },
  recess_rumble: { does: 'Summons rescued Sun-Bunnies to stun nearby foes.', when: 'Close-range stun & damage.' },
  static_skateboard: { does: 'Boosts run speed with an electric shock trail.', when: 'Fast chases and kiting bosses.' },
  cardboard_shield: { does: 'Reflects attacks back for double damage and +25 Sun.', when: 'Parry incoming boss shots.' },
  glitter_bomb: { does: 'Dazzles enemies so they stumble and lose track of you.', when: 'Breaking up tough waves.' },
  big_league_hr: { does: 'Unleashes a massive golden bat swing that shatters walls.', when: 'Punish a staggered boss.' }
};

// =========================================================================
// STORY STRUCTURE — who is playable, which Specials unlock where, where
// Shredder sets up shop, and plot-only dialogue for every chapter.
//   Ch.1–2: Melith only (Dawn doesn't exist yet)
//   Ch.3:   Dawn only (rude awakening) -> reflection cutscene unlocks swapping
//   Ch.4+:  Both forms
// =========================================================================
window.STORY = {
  1: {
    forms: ['elf'],
    shop: false,
    shrine: ['nova_rain'],
    shrineName: 'NOVA RAIN',
    dialogue: [
      { speaker: 'MELITH', portrait: 'assets/sprites/portrait_melith.png', text: 'The Sacred Juniper Tree has gone dark. With the Eternal Ember stolen from its heart, the dawn never broke.' },
      { speaker: 'MELITH', portrait: 'assets/sprites/portrait_melith.png', text: 'Goblin tracks climb toward the High Canopy. If I relight the Sun-Crystals along the trail, I can trace where the Ember went.' }
    ]
  },
  1.5: {
    forms: ['elf'],
    shop: false,
    startSkills: ['nova_rain'],
    shrine: ['helios_snare'],
    shrineName: 'HELIOS SNARE',
    bossReward: ['solar_flare', 'SOLAR FLARE'],
    dialogue: [
      { speaker: 'MELITH', portrait: 'assets/sprites/portrait_melith.png', text: 'Thick violet silk coats every bough ahead. The canopy trail leads straight into Kimmy Gobliner’s hollow.' },
      { speaker: 'KIMMY GOBLINER', portrait: 'assets/sprites/portrait_kimmy.png', text: 'Not one step closer, elf! The Troll King paid top coin for these woods, and nobody leaves the hollow!' }
    ]
  },
  2: {
    forms: ['elf'],
    shop: false,
    shrine: ['sun_mark'],
    shrineName: "TRACKER'S MARK",
    bossReward: ['prism_mirror', 'PRISM MIRROR'],
    dialogue: [
      { speaker: 'MELITH', portrait: 'assets/sprites/portrait_melith.png', text: 'Kimmy yielded the truth before fleeing: the Ember burns atop the Castle of Lore. I can feel its warmth from the lower archives.' },
      { speaker: "TROLL KING GAX'NAR", portrait: 'assets/sprites/portrait_gaxnar.png', text: 'So the little Sun-Tracker followed me here. Come watch me cleave the Eternal Ember and fracture your realm in two!' }
    ]
  },
  3: {
    forms: ['kid'],
    shop: true,
    unlocksSwapOnClear: true,
    startSkills: ['cardboard_shield'],
    shrine: ['trashcan_rocket'],
    shrineName: 'TRASHCAN ROCKET',
    bossReward: ['static_skateboard', 'STATIC SKATE'],
    dialogue: [
      { speaker: '???', portrait: 'assets/sprites/portrait_dawn.png', text: 'Pavement? Streetlights? How did I end up in a purple hoodie and sneakers on a quiet cul-de-sac?' },
      { speaker: 'DAWN', portrait: 'assets/sprites/portrait_dawn.png', text: 'People call me Dawn, yet I remember only one thing: an ancient silver-green tree. This branch even hums with its light.' },
      { speaker: 'THE DOOR-TO-DOOR SALESMAN', portrait: 'assets/sprites/portrait_salesman.png', text: 'Good evening, neighbor! Care to inspect TWO solid oak storm doors—one on each arm? Nobody walks past my pitch!' }
    ],
    outro: [
      { speaker: 'DAWN', portrait: 'assets/sprites/portrait_dawn.png', text: 'Hold on. That dark storefront window isn’t showing my reflection.', actorLeft: 'assets/sprites/dawn_idle.png', actorRight: 'assets/sprites/melith_idle.png', reflection: true },
      { speaker: 'MELITH (IN THE REFLECTION)', portrait: 'assets/sprites/portrait_melith.png', text: 'Look closer, Dawn. When Gax’nar shattered the Ember, our soul split across two worlds. You are me, walking on the other side of the glass.', actorLeft: 'assets/sprites/dawn_idle.png', actorRight: 'assets/sprites/melith_idle.png', reflection: true },
      { speaker: 'DAWN', portrait: 'assets/sprites/portrait_dawn.png', text: 'Wait—if we’re two halves of one spark, can I switch back to you?', actorLeft: 'assets/sprites/dawn_idle.png', actorRight: 'assets/sprites/melith_idle.png', reflection: true },
      { speaker: 'MELITH (IN THE REFLECTION)', portrait: 'assets/sprites/portrait_melith.png', text: 'Call on the Ember anytime, and we’ll trade places in a heartbeat. Together, we bring back the dawn.', actorLeft: 'assets/sprites/dawn_idle.png', actorRight: 'assets/sprites/melith_bow.png', reflection: true }
    ]
  },
  4: {
    forms: ['elf', 'kid'],
    shop: true,
    shrine: ['recess_rumble', 'glitter_bomb'],
    shrineName: 'RECESS RUMBLE & GLITTER BOMB',
    bossReward: ['dawns_embrace', "DAWN'S EMBRACE"],
    dialogue: [
      { speaker: 'MELITH', portrait: 'assets/sprites/portrait_melith.png', text: 'Can you sense that warmth underground? Ember shards have seeped down through the cul-de-sac storm drains.' },
      { speaker: 'DAWN', portrait: 'assets/sprites/portrait_dawn.png', text: 'Into the sewers, huh? My favorite sneakers are definitely not surviving this trip.' },
      { speaker: 'SUE HER', portrait: 'assets/sprites/portrait_karen.png', text: 'Excuse me! I spotted that glowing crystal first! Step away from my prize before I call the city inspector!' }
    ]
  },
  5: {
    forms: ['elf', 'kid'],
    shop: true,
    shrine: ['big_league_hr'],
    shrineName: 'BIG LEAGUE HR',
    dialogue: [
      { speaker: 'DAWN', portrait: 'assets/sprites/portrait_dawn.png', text: 'That final Ember shard is riding the 5:15 commuter express! If it reaches downtown, the rift locks shut.' },
      { speaker: 'THE PYRAMID SCHEME FAMILY', portrait: 'assets/sprites/portrait_pyramid.png', text: 'Step aboard the caboose, kids! Before you take that shiny rock, let our family pitch you an unbeatable three-tier opportunity!' }
    ]
  },
  6: {
    forms: ['elf', 'kid'],
    shop: true,
    dialogue: [
      { speaker: 'SUZANNA', portrait: 'assets/sprites/portrait_suzanna.png', text: 'You weren’t the only one split in two when the Ember cracked. The shadow got a reflection too. Hello, Dawn.' },
      { speaker: 'DAWN', portrait: 'assets/sprites/portrait_dawn.png', text: 'Whoa—you copy every stance I take! Ready to test your mirror against both of us, Melith?' }
    ]
  },
  7: {
    forms: ['elf', 'kid'],
    shop: true,
    isFinale: true,
    dialogue: [
      { speaker: "TROLL KING GAX'NAR", portrait: 'assets/sprites/portrait_gaxnar.png', text: 'So you mended your torn reflection! No matter—I will rip this rooftop between forest and cul-de-sac and claim both skies!' },
      { speaker: 'MELITH & DAWN', portrait: 'assets/sprites/portrait_melith.png', text: 'For the Sacred Juniper Tree, and for Juniper Lane. Light meets dawn right here!' }
    ]
  }
};

// Apply story rules onto the level data
window.LEVELS_DATA.forEach((lvl) => {
  if (lvl.id === 8) lvl.isBossRush = true;
  const s = window.STORY[lvl.id];
  if (!s) {
    lvl.forms = ['elf', 'kid'];
    return;
  }
  lvl.forms = s.forms;
  lvl.unlocksSwapOnClear = Boolean(s.unlocksSwapOnClear);
  lvl.isFinale = Boolean(s.isFinale);
  lvl.startSkills = s.startSkills || [];
  if (!lvl.forms.includes(lvl.defaultForm)) lvl.defaultForm = lvl.forms[0];
  if (!s.shop) lvl.raccoonX = null;
  if (s.dialogue) lvl.introDialogue = s.dialogue;
  if (s.outro) lvl.outroDialogue = s.outro;
  if (lvl.shrines && lvl.shrines[0]) {
    if (s.shrine) {
      lvl.shrines[0].rewardSkillId = s.shrine[0];
      lvl.shrines[0].extraSkillId = s.shrine[1] || null;
      lvl.shrines[0].rewardName = s.shrineName;
    } else {
      lvl.shrines = [];
    }
  }
  if (lvl.boss) {
    lvl.boss.rewardSkillId = s.bossReward ? s.bossReward[0] : null;
    lvl.boss.rewardName = s.bossReward ? s.bossReward[1] : null;
  }
  // Melith-only chapters: barricades become briar walls burned by arrows.
  // Dawn-only chapter: Sun-Orbs become Sun-Bells rung with the bat (lowered to reach).
  const solo = lvl.forms.length === 1 ? lvl.forms[0] : null;
  lvl.soloForm = solo;
  if (solo === 'kid' && lvl.orbs) {
    lvl.orbs.forEach((o) => {
      o.y = Math.max(o.y, 395);
      o.bell = true;
    });
  }
  if (solo === 'elf' && lvl.barricades) {
    lvl.barricades.forEach((b) => {
      b.briar = true;
    });
  }
});

// Every Special earned before a given chapter (used when warping via Chapter Select)
window.storySkillsBefore = (levelId) => {
  const out = [];
  Object.keys(window.STORY).forEach((k) => {
    const id = Number(k);
    const s = window.STORY[id];
    if (id < levelId) {
      (s.startSkills || []).forEach((x) => out.push(x));
      (s.shrine || []).forEach((x) => out.push(x));
      if (s.bossReward) out.push(s.bossReward[0]);
    }
  });
  return out;
};
