const SCHEMA_VERSION = 1;

const LABELS = {
  stats: { str: "Strength", int: "Intellect", cha: "Charisma", agi: "Agility" },
  items: {
    family_seal: "Family Seal",
    master_dagger: "Masterwork Dagger",
    gold_pouch: "Heavy Gold Pouch",
    hunter_cloak: "Scout's Cloak",
    secret_letter: "Treason Letter"
  },
  flags: {
    noble_blood: "Sworn House Heir",
    street_rat: "Raised in the Ashen Slums",
    ambush_spotted: "Spotted the Forest Ambush",
    treason_proof: "Secured the Council's Treason Proof"
  }
};

const CREATION = {
  baseStat: 2,
  maxStartStat: 6,
  steps: [
    {
      id: "origin",
      prompt: "Where were you raised?",
      options: [
        {
          id: "origin_noble",
          label: "The High Keep of Ironhold",
          description: "Trained in courtly diplomacy and heraldry.",
          stats: { cha: 2, int: 1 },
          items: ["family_seal"],
          setFlag: { noble_blood: true }
        },
        {
          id: "origin_slums",
          label: "The Ashen Slums",
          description: "Survived by quick reflexes and a hidden blade.",
          stats: { agi: 2, str: 1 },
          items: ["master_dagger"],
          setFlag: { street_rat: true }
        },
        {
          id: "origin_frontier",
          label: "The Northern Watchtower",
          description: "Hardened by winter patrols and iron discipline.",
          stats: { str: 2, agi: 1 },
          items: ["hunter_cloak"],
          setFlag: {}
        }
      ]
    },
    {
      id: "calling",
      prompt: "What skill kept you alive?",
      options: [
        {
          id: "call_scholar",
          label: "Deciphering Old Ciphers",
          description: "You read what others overlook.",
          stats: { int: 2 },
          items: [],
          setFlag: {}
        },
        {
          id: "call_duelist",
          label: "Steel in Close Quarters",
          description: "You never hesitate when blades are drawn.",
          stats: { str: 2 },
          items: [],
          setFlag: {}
        }
      ]
    }
  ]
};

const STORY = {
  start: "s1_01",
  nodes: {
    s1_01: {
      title: "Rainy Crossroads",
      image: null,
      sound: "ambient",
      text: "Autumn rain turns the merchant road into mud, {name}. Shadows stir along the treeline ahead.",
      extraText: [
        {
          when: { flag: "noble_blood" },
          text: "Your Family Seal weighs heavy beneath your cloak—bandits would ransom you twice over."
        }
      ],
      choices: [
        {
          id: "s1_01_a",
          label: "Scan the treeline for an ambush.",
          check: {
            stat: "int",
            threshold: 4,
            success: {
              text: "You spot steel glinting in the brush and warn the caravan in time.",
              reward: { stats: { int: 1 }, items: ["secret_letter"] },
              setFlag: { ambush_spotted: true, treason_proof: true },
              nextNode: "s1_02"
            },
            fail: {
              text: "The rain blinds your sight. Arrows whistle before you can draw steel.",
              reward: {},
              setFlag: {},
              nextNode: "s1_02"
            }
          }
        },
        {
          id: "s1_01_b",
          label: "Flash your Family Seal and demand safe passage.",
          requires: { item: "family_seal" },
          reward: { stats: { cha: 1 } },
          nextNode: "s1_02"
        },
        {
          id: "s1_01_c",
          label: "Put your shoulder to the wagon wheel and haul it clear.",
          reward: { stats: { str: 1 } },
          nextNode: "s1_02"
        }
      ]
    },
    s1_02: {
      title: "Bandit Ambush",
      image: null,
      sound: "ambient",
      text: "Raiders step onto the road with notched bows and rusted blades.",
      extraText: [
        {
          when: { flag: "ambush_spotted" },
          text: "Because you spotted them early, your guard is already raised."
        }
      ],
      choices: [
        {
          id: "s1_02_c",
          label: "Hold the line and push through to the keep.",
          nextNode: "__evaluate__"
        }
      ]
    },
    end_shadow: {
      ending: true,
      endingId: "end_shadow",
      badge: "Dagger in the Dark",
      title: "Justice from the Shadows",
      image: null,
      summaryReason: "You mastered Intellect and uncovered the treason from within.",
      text: "The high council reads the sealed proof in grim silence, {name}. The conspirators are seized before dawn."
    },
    end_ashes: {
      ending: true,
      endingId: "end_ashes",
      badge: "Ashes Beneath the Crown",
      title: "The Price of Doubt",
      image: null,
      summaryReason: "Without decisive leverage or strength, the realm fractured into ash.",
      text: "Smoke rises over Ironhold as rival banners tear the kingdom apart."
    }
  }
};

const ENDING_RULES = [
  { id: "end_shadow", all: [{ stat: "int", min: 5 }, { flag: "treason_proof" }] },
  { id: "end_ashes", default: true }
];