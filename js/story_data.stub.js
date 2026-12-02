const SCHEMA_VERSION = 1;

const LABELS = {
  stats: { str: "Strength", int: "Intellect", cha: "Charisma", agi: "Agility" },
  items: {
    family_seal: "Family Seal",
    master_dagger: "Masterwork Dagger",
    gold_pouch: "Heavy Gold Pouch",
    hunter_cloak: "Scout's Cloak",
    secret_letter: "Treason Letter"
  }
};

const CREATION = {
  baseStat: 2,
  maxStartStat: 6,
  steps: []
};

const STORY = {
  start: "s1_01",
  nodes: {
    s1_01: {
      title: "Rainy Crossroads (Stub)",
      image: null,
      sound: "ambient",
      text: "Autumn rain turns the merchant road into mud. Shadows stir along the treeline ahead.",
      extraText: [],
      choices: [
        {
          id: "s1_01_a",
          label: "Scan the treeline for an ambush.",
          check: {
            stat: "int",
            threshold: 4,
            success: {
              text: "You spot steel glinting in the brush and warn your companions in time.",
              reward: { stats: { int: 1 } },
              setFlag: { ambush_spotted: true },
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
          label: "Put your shoulder to the wagon wheel and haul it clear.",
          reward: { stats: { str: 1 } },
          nextNode: "s1_02"
        }
      ]
    },
    s1_02: {
      title: "Bandit Ambush (Stub)",
      image: null,
      sound: "ambient",
      text: "Raiders step onto the road with notched bows and rusted blades.",
      extraText: [
        {
          when: { flag: "ambush_spotted" },
          text: "Because you spotted them early, your shield is already raised."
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
      text: "The high council reads the sealed proof in grim silence. The conspirators are seized before dawn."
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
  { id: "end_shadow", all: [{ stat: "int", min: 8 }, { flag: "treason_proof" }] },
  { id: "end_ashes", default: true }
];